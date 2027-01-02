    if (p.matrixRows.length > 500) throw new Error('Jumlah baris matriks melebihi batas.');
    const matrixRows = p.matrixRows.map((r, idx) => {
      if (!r || typeof r !== 'object' || Array.isArray(r)) throw new Error('Baris matriks ke-' + (idx + 1) + ' tidak valid.');
      const nama = String(r.nama || '').trim();
      if (!nama) throw new Error('Baris matriks ke-' + (idx + 1) + ' belum memiliki nama mapel.');
      const nonNeg = (v, label) => {
        const n = Number(v === undefined || v === null || v === '' ? 0 : v);
        if (!isFinite(n) || n < 0) throw new Error(label + ' pada baris "' + nama + '" tidak valid.');
        return Math.round(n);
      };
      const weekArr = (arr, label) => {
        if (arr === undefined || arr === null) return Array(20).fill(0);
        if (!Array.isArray(arr)) throw new Error('Sebaran ' + label + ' pada baris "' + nama + '" tidak valid.');
        if (arr.length > 20) throw new Error('Sebaran ' + label + ' pada baris "' + nama + '" melebihi 20 minggu.');
        const out = Array(20).fill(0);
        for (let i = 0; i < 20; i++) out[i] = nonNeg(arr[i], 'Minggu ke-' + (i + 1) + ' ' + label);
        return out;
      };
      return Object.assign({}, r, {
        kurikulerId: String(r.kurikulerId || '').trim(),
        jenis: String(r.jenis || 'Intrakurikuler'),
        nama: nama,
        kode: String(r.kode || ''),
        jpIntraTahun: nonNeg(r.jpIntraTahun, 'JP Intra'),
        jpKoTahun: nonNeg(r.jpKoTahun, 'JP Koku'),
        w1: weekArr(r.w1, 'Semester 1'),
        w2: weekArr(r.w2, 'Semester 2')
      });
    });

    if (!Array.isArray(p.ekskulRows)) throw new Error('Data ekstrakurikuler tidak valid.');
    if (p.ekskulRows.length > 200) throw new Error('Jumlah baris ekstrakurikuler melebihi batas.');
    const _orgNormEks_ = v => String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, ' ');
    const eksById = {};
    const eksByName = {};
    getKurikulerItemsMapped_(ss).forEach(it => {
      const kid = String((it && it.id) || '').trim();
      if (!kid) return;
      if (_orgNormEks_(it.jenis) === 'ekstrakurikuler') {
        eksById[kid] = it;
        const nk = _orgNormEks_(it.namaKurikuler);
        if (nk && !eksByName[nk]) eksByName[nk] = it;
      }
    });
    const ekskulRows = p.ekskulRows.map((r, idx) => {
      if (!r || typeof r !== 'object' || Array.isArray(r)) throw new Error('Baris ekstrakurikuler ke-' + (idx + 1) + ' tidak valid.');
      let kid = String(r.kurikulerId || '').trim();
      let nama = String(r.nama || '').trim();
      let kode = String(r.kode || '').trim();
      if (!nama) throw new Error('Baris ekstrakurikuler ke-' + (idx + 1) + ' belum memiliki nama.');
      const nk0 = _orgNormEks_(nama);
      let master = kid ? eksById[kid] : (nk0 ? eksByName[nk0] : null);
      if (kid && !master) {
        throw new Error('Ekstrakurikuler "' + nama + '" tidak ditemukan di Data Kurikuler. Pilih ulang atau hapus barisnya.');
      }
      if (master) {
        kid = String(master.id || '').trim();
        const mn = String(master.namaKurikuler || '').trim();
        if (mn) nama = mn;
        kode = String(master.kode || '').trim();
      }
      return {
        kurikulerId: kid,
        nama: nama,
        kode: kode,
        pembina: String(r.pembina || '').trim(),
        jadwal: String(r.jadwal || '').trim(),
        catatan: String(r.catatan || '').trim()
      };
    });
    const seenEkskul = {};
    const seenEkskulName = {};
    ekskulRows.forEach(r => {
      if (r.kurikulerId) {
        if (seenEkskul[r.kurikulerId]) throw new Error('Ekstrakurikuler "' + r.nama + '" dipilih lebih dari satu kali.');
        seenEkskul[r.kurikulerId] = true;
      }
      const nk = _orgNormEks_(r.nama);
      if (nk) {
        if (seenEkskulName[nk]) throw new Error('Ekstrakurikuler "' + r.nama + '" muncul lebih dari satu kali.');
        seenEkskulName[nk] = true;
      }
    });

    const existingIdx = list.findIndex(x => x.kelasId === kelasId && x.tahunAjaran === tahunAjaran);
    let id = existingIdx >= 0 ? String(list[existingIdx].id || '').trim() : '';
    if (!id) {
      do {
        id = 'ORG-' + Date.now() + '-' + String(Utilities.getUuid() || Math.random().toString(36).slice(2)).slice(0, 8);
      } while (list.some(x => String(x.id) === id));
    }
    const rowObj = {
      ID: id,
      KelasID: kelasId,
      TahunAjaran: tahunAjaran,
      SekolahID: _sekolahAktif_(ss),
      MingguSem1: mingguSem1,
      MingguSem2: mingguSem2,
      IntraSem1: intraSem1,
      IntraSem2: intraSem2,
      MatrixJson: JSON.stringify(matrixRows),
      EkskulJson: JSON.stringify(ekskulRows),
      Catatan: String(p.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };

    const rowNo = _findRowById_(sh, id);
    if (rowNo > 1) {
      _writeRowObjByHeader_(sh, rowNo, rowObj, headers);
    } else {
      _writeRowObjByHeader_(sh, 0, rowObj, headers);
    }

    return {
      success: true,
      id: id,
      kelasId: kelasId,
      tahunAjaran: tahunAjaran,
      updatedAt: rowObj.UpdatedAt
    };
  });
}

function kkNorm_(s) {
  return String(s == null ? '' : s).toLowerCase().trim().replace(/\s+/g, ' ');
}

/* ================= PENJADWALAN (M5.2 — port ANGULA) ================= */
/**
 * Data Penjadwalan. Payload dikecilkan: kurikulerItems tidak dikirim (tidak dipakai),
 * dan konteks (orgList + jadwalList) difilter per kelas/TA bila parameter diberikan.
 */
function getPenjadwalanData(kelasId, tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  const kidReq = String(kelasId || '').trim();
  const kid = (kidReq && rombelList.some(r => String(r.id) === kidReq)) ? kidReq : '';
  const ta = _normTAStr_(tahunAjaran) || String(tahunAjaran || '').trim();
  let orgList = [];
  if (kid) {
    const orgRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN)).filter(r =>
      String(r.KelasID || '').trim() === kid &&
      (!ta || (_normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim()) === ta));
    orgList = orgRows.map(r => _orgMapRow_(r, { ekskul: false }));
  }
  const jadwalList = kid
    ? getPenjadwalanListMapped_(ss, { kelasId: kid, tahunAjaran: ta })
    : [];
  return {
    success: true,
    konteksKelasId: kid,
    settings: getSettingsMap_(ss),
    rombelList: rombelList,
    mapelKelompok: getMapelKelompokLangsung_(ss),
    orgList: orgList,
    jadwalList: jadwalList
  };
}

/** Upsert jadwal per (rombel + TA + semester + pola). Wajib ada Pengorganisasian rombel+TA. */
function savePenjadwalan(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const headers = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'PolaJadwal', 'ConfigJson', 'GridJson', 'UpdatedAt', 'SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PENJADWALAN, headers);
    _ensureSheetHeaders_(sh, headers, headers);

    const kelasId = String(p.kelasId || '').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    if (!getRombelList().some(r => String(r.id) === kelasId)) throw new Error('Rombel tidak ditemukan.');

    const tahunAjaran = _normTAStr_(p.tahunAjaran);
    if (!tahunAjaran) throw new Error('Format Tahun Ajaran tidak valid. Gunakan YYYY/YYYY, contoh 2026/2027.');

    const smtRaw = String(p.semester || '').trim().toLowerCase();
    const semester = smtRaw === 'ganjil' ? 'Ganjil' : (smtRaw === 'genap' ? 'Genap' : '');
    if (!semester) throw new Error('Semester harus Ganjil atau Genap.');
    const polaRaw = String(p.polaJadwal || '').trim().toUpperCase();
    const pola = polaRaw === 'POLA_2' ? 'POLA_2' : (polaRaw === 'POLA_1' ? 'POLA_1' : '');
    if (!pola) throw new Error('Pola jadwal tidak valid (POLA_1/POLA_2).');

    if (!p.config || typeof p.config !== 'object' || Array.isArray(p.config)) throw new Error('Konfigurasi jadwal tidak valid.');
    if (!p.grid || typeof p.grid !== 'object' || Array.isArray(p.grid)) throw new Error('Data grid jadwal tidak valid.');
    const gridClean = _jdwSanitizeGrid_(p.grid);

    // Kontrak relasi: Jadwal terikat ke Pengorganisasian (sumber target JP/minggu).
    const orgRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN));
    const org = orgRows.find(x => String(x.KelasID || '').trim() === kelasId &&
      (_normTAStr_(x.TahunAjaran) || String(x.TahunAjaran || '').trim()) === tahunAjaran);
    if (!org) {
      throw new Error('Pengorganisasian rombel ini untuk TA ' + tahunAjaran + ' belum dibuat. Buka menu Pengorganisasian terlebih dahulu.');
    }
    if (!_orgJsonArray_(org.MatrixJson).length) {
      throw new Error('Pengorganisasian rombel ini belum memiliki baris mapel. Lengkapi & simpan Pengorganisasian terlebih dahulu.');
    }

    const config = _jdwSanitizeConfig_(p.config);
    config.sourceOrgId = String(org.ID || '').trim();
    config.sourceOrgUpdatedAt = String(org.UpdatedAt || '');
    if (!config.sourceTargetSig) delete config.sourceTargetSig;

    const cfgJson = JSON.stringify(config);
    const gridJson = JSON.stringify(gridClean);
    if (cfgJson.length > 49000) throw new Error('Konfigurasi jadwal terlalu besar untuk disimpan.');
    if (gridJson.length > 49000) throw new Error('Data grid jadwal terlalu besar untuk disimpan.');

    const rawRows = readSheetObjects_(ss, SHEET_NAMES.PENJADWALAN);
    const usedIds = {};
    rawRows.forEach(r => { const rid = String(r.ID || '').trim(); if (rid) usedIds[rid] = true; });

    // Cari semua baris fisik untuk kunci (kelas+TA+semester+pola). Baris kanonik =
    // UpdatedAt terbaru (seri: baris lebih bawah), selaras dengan getPenjadwalanListMapped_.
    // Duplikat dibersihkan setelah baris kanonik ditulis.
    const lastRow = sh.getLastRow();
    const nCol = Math.max(1, sh.getLastColumn());
    const hdr = sh.getRange(1, 1, 1, nCol).getValues()[0].map(v => String(v == null ? '' : v).trim());
    const iId = hdr.indexOf('ID'), iKelas = hdr.indexOf('KelasID'), iTa = hdr.indexOf('TahunAjaran'),
      iSem = hdr.indexOf('Semester'), iPola = hdr.indexOf('PolaJadwal'), iUpd = hdr.indexOf('UpdatedAt');
    const rowsPhys = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, nCol).getValues() : [];
    let canonRow = -1, canonUpd = '', canonId = '';
    const dupRows = [];
    rowsPhys.forEach((row, ri) => {
      if (String(row[iKelas] == null ? '' : row[iKelas]).trim() !== kelasId) return;
      const rTa = _normTAStr_(row[iTa]) || String(row[iTa] == null ? '' : row[iTa]).trim();
      if (rTa !== tahunAjaran) return;
      if (_jdwNormSemester_(row[iSem]) !== semester) return;
      if (_jdwNormPola_(row[iPola]) !== pola) return;
      const rowNo = ri + 2;
      const rid = String(iId >= 0 && row[iId] != null ? row[iId] : '').trim();
      const upd = String(iUpd >= 0 && row[iUpd] != null ? row[iUpd] : '').trim();
      if (canonRow < 0 || upd >= canonUpd) {
        canonRow = rowNo;
        canonUpd = upd;
        canonId = rid;
      }
      dupRows.push(rowNo);
    });

    let id = canonId;
    if (!id) {
      const base = 'JDW-' + Date.now();
      id = base;
      let n = 1;
      while (usedIds[id]) id = base + '-' + (n++);
    }
    const rowObj = {
      ID: id, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester, PolaJadwal: pola,
      SekolahID: _sekolahAktif_(ss),
      ConfigJson: cfgJson,
      GridJson: gridJson,
      UpdatedAt: new Date().toISOString()
    };
    _writeRowObjByHeader_(sh, canonRow > 1 ? canonRow : 0, rowObj, headers);
    dupRows.filter(r => r !== canonRow).sort((a, b) => b - a).forEach(r => sh.deleteRow(r));
    if (typeof _dashCacheClear_ === 'function') _dashCacheClear_();
    return {
      success: true, id: id,
      jadwalList: getPenjadwalanListMapped_(ss, { kelasId: kelasId, tahunAjaran: tahunAjaran })
    };
  });
}

/** Idempoten: hapus SEMUA baris Sumber=Sistem, lalu tulis ulang fresh. Aman diklik berulang. */
function isiUlangDatabaseMapelFresh() {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, ['ID','NamaMapel','Kategori','Sumber']);
    const last = sh.getLastRow();
    if (last > 1) {
      const rows = sh.getRange(2, 1, last - 1, 4).getValues();
      for (let i = rows.length; i >= 1; i--) {
        if (String(rows[i - 1][3] || '').trim().toLowerCase() === 'sistem') sh.deleteRow(i + 1);
      }
    }
    const fresh = getDefaultMapelList_().map((nama, i) => {
      const isML  = /muatan lokal|keminangkabauan/i.test(nama);
      const isKtr = /kelompok keterampilan/i.test(nama);
      const isPem = /peminatan|kelompok mipa|kelompok ips|kelompok bahasa/i.test(nama);
      const isKhs = /program kebutuhan khusus|pengembangan (orientasi|komunikasi|diri)/i.test(nama);
      const kategori = isML ? 'Muatan Lokal' : isKtr ? 'Pilihan Keterampilan SLB' : isPem ? 'Peminatan SMA' : isKhs ? 'Kebutuhan Khusus' : 'Standar';
      return ['MP-FR-' + String(i + 1).padStart(3, '0'), String(nama).replace(/\s+/g, ' ').trim(), kategori, 'Sistem'];
    });
    if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);
    Logger.log('Selesai: ' + fresh.length + ' mapel fresh ditulis ke MasterMapel.');
    return fresh.length;
  });
}

/** Dibungkus dengan lock + kembalikan jumlah, aman dipanggil dari UI aplikasi (google.script.run = akun pengguna). */
function isiUlangDatabaseMapelDariApp() {
  return _withLock_(function() {
    isiUlangDatabaseMapelFresh();
    const ss = _getSpreadsheet_();
    const sh = ss.getSheetByName(SHEET_NAMES.MASTER_MAPEL);
    return { success: true, jumlah: sh ? Math.max(sh.getLastRow() - 1, 0) : 0 };
  });
}

/* ================= R3 PENILAIAN — MAPEL PER MURID ================= */

const NILAI_HEADERS_INTRA_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID', 'KurikulerID',
  'KKTP', 'NilaiTPJson', 'STS', 'SAS', 'DeskripsiTP', 'NilaiMapel', 'DeskripsiMapel', 'UpdatedAt',
  'SekolahID'
];

function getNilaiIntraRows_(ss, kelasId, tahunAjaran, semester) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_));
  const taN = _normStr_(tahunAjaran || '');
  const smN = _normStr_(semester || '');
  return rows.filter(r => {
    if (kelasId && String(r.KelasID || '') !== String(kelasId)) return false;
    if (taN && _normStr_(r.TahunAjaran || '') !== taN) return false;
    if (smN && _normStr_(r.Semester || '') !== smN) return false;
    return true;
  });
}

/** Baca kolom Kelompok LANGSUNG dari sheet Kurikuler (tidak bergantung mapper). */
function getMapelKelompokLangsung_(ss) {
  const out = [];
  try {
    const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
    if (!shK || shK.getLastRow() < 2) return out;
    const hK = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const c = n => hK.indexOf(n);
    const iId = c('ID'), iNm = c('NamaKurikuler'), iKd = c('Kode'), iJn = c('Jenis'),
          iFl = c('Fase'), iTg = c('Tingkat'), iRb = c('RombelTerkait'), iKk = c('Kelompok'),
          iSid = c('SekolahID');
    if (iId === -1 || iKk === -1) return out;
    const aktif = _sekolahAktif_(ss);
    shK.getRange(2, 1, shK.getLastRow() - 1, shK.getLastColumn()).getValues().forEach(r => {
      const sid = iSid >= 0 ? String(r[iSid] || '').trim() : '';
      if (sid && sid !== aktif) return;
      const kel = String(r[iKk] || '').trim().toUpperCase();
      if (!kel) return;
      out.push({
        id: String(r[iId] || ''), namaKurikuler: String(r[iNm] || ''), kode: String(r[iKd] || ''),
        jenis: String(r[iJn] || 'Intrakurikuler'), fase: String(r[iFl] || ''), tingkat: String(r[iTg] || ''),
        rombelTerkait: String(r[iRb] || ''), kelompok: kel
      });
    });
  } catch (e) { Logger.log('⚠ getMapelKelompokLangsung_: ' + e.message); }
  return out;
}

/** Daftar mapel untuk rombel: reguler (Kurikuler) + khusus (dari baris nilai) + flag isPilihan. */
function getMapelTersediaUntukRombel(kelasId) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const rombelList = getRombelList();
    const rm = rombelList.find(r => r.id === kelasId);
    if (!rm) return { reguler: [], khusus: [], semua: [] };
    const kurikulerItems = getKurikulerItemsMapped_(ss, rombelList);
    const reguler = kurikulerItems.filter(it => {
      if (_normStr_(it.jenis) !== 'intrakurikuler') return false;
      const rt = _normStr_(it.rombelTerkait);
      const kelasNorm = _normStr_(rm.namaKelas);
      const idNorm = _normStr_(rm.id);
      const rombelOk = !it.rombelTerkait || rt.indexOf(kelasNorm) !== -1 || rt.indexOf(idNorm) !== -1;
      const tingkatOk = !it.tingkat || _normStr_(it.tingkat) === _normStr_(rm.tingkat);
      const faseOk = !it.fase || _normStr_(it.fase) === _normStr_(rm.fase);
      return rombelOk && (tingkatOk || faseOk);
    });
    const nilaiRows = getNilaiIntraRows_(ss, kelasId, '', '');
    const khususMap = {};
    nilaiRows.forEach(r => {
      if (String(r.KelasID || '') !== String(kelasId)) return;
      const kid = String(r.KurikulerID || '');
      if (!kid || reguler.some(m => m.id === kid)) return;
      if (!khususMap[kid]) {
        const found = kurikulerItems.find(m => m.id === kid);
        khususMap[kid] = found ? {
          id: found.id, namaKurikuler: found.namaKurikuler, kode: found.kode,
          jenis: found.jenis, alokasiIntra: found.alokasiIntra, alokasiKoku: found.alokasiKoku,
          kktp: found.kktp, rombelTerkait: found.rombelTerkait, isKhusus: true
        } : {
          id: kid, namaKurikuler: 'Mapel Khusus #' + kid.slice(-6),
          kode: '', jenis: 'Intrakurikuler', alokasiIntra: 0, alokasiKoku: 0,
          kktp: '', rombelTerkait: '', isKhusus: true
        };
      }
    });
    const khusus = Object.values(khususMap);
    const semua = reguler.concat(khusus).map(m => {
      const nama = _normStr_(m.namaKurikuler);
      const isPilihan = /agama|seni|keterampilan|muatan lokal|mulok|pilihan|khusus/i.test(nama);
      return Object.assign({}, m, { isPilihan: isPilihan });
    });
    return { reguler: reguler, khusus: khusus, semua: semua };
  });
}

/** Daftar mapel Intrakurikuler untuk satu FASE (Perencanaan fase-based, tanpa rombel). */
