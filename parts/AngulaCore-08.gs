      const src = Array.isArray(e.k) ? e.k : [];
      const k = [];
      for (let i = 0; i < 7; i++) k.push(kaihNormCell_(src[i]));
      const catatan = String(e.catatan || '').trim().slice(0, 500);
      if (k.every(v => v === '') && !catatan) return;
      const id = 'KAIH-' + kelasId + '-' + tanggal + '-' + muridId;
      const rowObj = {
        ID: id, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
        Tanggal: tanggal, MuridID: muridId,
        SekolahID: String(getSettingsMap_(ss).SekolahAktif || 'SCH-001'),
        K1: k[0], K2: k[1], K3: k[2], K4: k[3], K5: k[4], K6: k[5], K7: k[6],
        Catatan: catatan, UpdatedAt: nowIso
      };
      const values = hdrs.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
      tersimpan++;
      const lama = periodeRows[id];
      if (lama) {
        dipakai[id] = true;
        if (barisBerbeda_(lama.values, values, col('UpdatedAt'), kolTanggal)) {
          const rng = sh.getRange(lama.row, 1, 1, nCol);
          rng.setNumberFormat('@');
          rng.setValues([values]);
        }
      } else {
        tambahan.push(values);
      }
    });
    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      const butuh = start + tambahan.length - 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      const rng = sh.getRange(start, 1, tambahan.length, nCol);
      rng.setNumberFormat('@');
      rng.setValues(tambahan);
    }
    return {
      success: true,
      kelasId: kelasId,
      tanggal: tanggal,
      jumlahTersimpan: tersimpan,
      kaihList: getKaihRowsMapped_(ss, kelasId)
    };
  });
}

/** DIAGNOSTIK 7KAIH — jalankan dari editor GAS (bukan browser). Pilih ujiKaihBackend → Run. */
function ujiKaihBackend() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombel = getRombelList()[0];
  if (!rombel) { Logger.log('❌ Tidak ada rombel.'); return; }
  const murid = getMuridListMapped_(ss, true).find(m => m.kelasId === rombel.id);
  if (!murid) { Logger.log('❌ Tidak ada murid di rombel ' + rombel.namaKelas); return; }
  const tgl = formatDateYMD_(new Date());
  const res = saveKaihHarian({
    kelasId: rombel.id,
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
    tanggal: tgl,
    entries: { [murid.id]: { k: [1,1,0,'','','',''], catatan: 'TEST UJI' } }
  });
  Logger.log('✅ SAVE OK → jumlahTersimpan: ' + res.jumlahTersimpan);
  const baca = getKaihRowsMapped_(ss, rombel.id).filter(r => r.tanggal === tgl);
  Logger.log('📖 BACA ULANG (' + baca.length + ' baris): ' + JSON.stringify(baca));
}

/* ================= PENGORGANISASIAN (M5.1) — pola ANGULA ================= */
function getDefaultMingguEfektif(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const rm = getRombelList().find(r => r.id === kelasId) || {};
  const t = String(rm.tingkat || '').trim().toUpperCase();
  const js = String(rm.jenisSekolah || settings.JenisSekolah || '').trim().toLowerCase();
  const isSLB = js.indexOf('luar biasa') !== -1 || js.indexOf('slb') !== -1;
  const isKelasAkhir = (t === 'VI' || t === '6' || t === 'IX' || t === '9' || t === 'XII' || t === '12');
  const isTingkatAtas = (
    t === 'VII' || t === '7' || t === 'VIII' || t === '8' || t === 'IX' || t === '9' ||
    t === 'X' || t === '10' || t === 'XI' || t === '11' || t === 'XII' || t === '12'
  );
  const mingguSem1 = 20;
  const mingguSem2 = isKelasAkhir ? 12 : 16;
  const intraSem1 = (isSLB && isTingkatAtas) ? 15 : mingguSem1;
  const intraSem2 = (isSLB && isTingkatAtas) ? (isKelasAkhir ? 9 : 12) : mingguSem2;
  return { mingguSem1: mingguSem1, mingguSem2: mingguSem2, intraSem1: intraSem1, intraSem2: intraSem2 };
}

/** Array aman untuk JSON matriks/ekskul (schema corrupt / bukan array -> []). */
function _orgJsonArray_(raw) {
  const v = parseJsonSafe_(raw, []);
  return Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && !Array.isArray(x)) : [];
}

/** Mapping satu baris Pengorganisasian; JSON hanya di-parse bila diminta (hemat payload load awal). */
function _orgMapRow_(r, opts) {
  const o = opts || {};
  const wantData = o.data !== false;
  const wantMatrix = wantData && o.matrix !== false;
  const wantEkskul = wantData && o.ekskul !== false;
  const row = {
    id: String((r && r.ID) || ''),
    kelasId: String((r && r.KelasID) || ''),
    tahunAjaran: _normTAStr_(r && r.TahunAjaran) || String((r && r.TahunAjaran) || '').trim(),
    mingguSem1: _numOr_(r && r.MingguSem1, 20),
    mingguSem2: _numOr_(r && r.MingguSem2, 16),
    intraSem1: _numOr_(r && r.IntraSem1, 20),
    intraSem2: _numOr_(r && r.IntraSem2, 16),
    catatan: String((r && r.Catatan) || ''),
    updatedAt: String((r && r.UpdatedAt) || '')
  };
  if (wantMatrix) row.matrixRows = _orgJsonArray_(r && r.MatrixJson);
  if (wantEkskul) row.ekskulRows = _orgJsonArray_(r && r.EkskulJson);
  return row;
}

function getPengorganisasianListMapped_(ss, opts) {
  return _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN)).map(r => _orgMapRow_(r, opts));
}

function getPengorganisasianIndex_(ss) {
  return getPengorganisasianListMapped_(ss, { data: false });
}

/** Entry lengkap satu (rombel + TA) - lazy load untuk frontend Pengorganisasian. */
function getPengorganisasianEntry(kelasId, tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const kid = String(kelasId || '').trim();
  const ta = _normTAStr_(tahunAjaran) || String(tahunAjaran || '').trim();
  if (!kid || !ta) return null;
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN));
  const r = rows.find(x => String(x.KelasID || '').trim() === kid &&
    (_normTAStr_(x.TahunAjaran) || String(x.TahunAjaran || '').trim()) === ta);
  return r ? _orgMapRow_(r) : null;
}

function getPengorganisasianData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: getRombelList(),
    kurikulerItems: getKurikulerItemsMapped_(ss),
    mapelKelompok: getMapelKelompokLangsung_(ss),
    // Compact index saja; matriks/ekskul diambil lazy via getPengorganisasianEntry(kelasId, TA).
    savedList: getPengorganisasianIndex_(ss)
  };
}

function savePengorganisasian(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'MingguSem1', 'MingguSem2',
      'IntraSem1', 'IntraSem2', 'MatrixJson', 'EkskulJson', 'Catatan', 'UpdatedAt', 'SekolahID'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PENGORGANISASIAN, headers);
    _ensureSheetHeaders_(sh, headers, headers);
    const list = getPengorganisasianIndex_(ss);

    const kelasId = String(p.kelasId || '').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const rombel = getRombelList().find(r => String(r.id) === kelasId);
    if (!rombel) throw new Error('Rombel tidak ditemukan.');

    const tahunAjaran = _normTAStr_(p.tahunAjaran);
    if (!tahunAjaran) throw new Error('Format Tahun Ajaran tidak valid. Gunakan YYYY/YYYY, contoh 2026/2027.');

    const numInt = (v, label, min, max) => {
      const n = Number(v);
      if (!isFinite(n) || Math.floor(n) !== n) throw new Error(label + ' harus berupa bilangan bulat.');
      if (n < min || n > max) throw new Error(label + ' harus antara ' + min + ' dan ' + max + '.');
      return n;
    };
    const mingguSem1 = numInt(p.mingguSem1, 'Minggu Efektif Semester 1', 1, 20);
    const mingguSem2 = numInt(p.mingguSem2, 'Minggu Efektif Semester 2', 1, 20);
    const intraSem1 = numInt(p.intraSem1, 'Minggu Intra Semester 1', 1, mingguSem1);
    const intraSem2 = numInt(p.intraSem2, 'Minggu Intra Semester 2', 1, mingguSem2);

    if (!Array.isArray(p.matrixRows)) throw new Error('Data matriks JP tidak valid.');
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
function getPenjadwalanData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: getRombelList(),
    kurikulerItems: getKurikulerItemsMapped_(ss),
    mapelKelompok: getMapelKelompokLangsung_(ss),
    orgList: getPengorganisasianListMapped_(ss),
    jadwalList: getPenjadwalanListMapped_(ss)
  };
}

/** Upsert jadwal per (rombel + TA + semester + pola). */
function savePenjadwalan(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'PolaJadwal', 'ConfigJson', 'GridJson', 'UpdatedAt', 'SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PENJADWALAN, headers);
    const list = getPenjadwalanListMapped_(ss);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const pola = String(payload.polaJadwal || 'POLA_1').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const idx = list.findIndex(x => x.kelasId === kelasId && x.tahunAjaran === tahunAjaran && x.semester === semester && x.polaJadwal === pola);
    const id = idx >= 0 ? list[idx].id : ('JDW-' + Date.now());
    const rowObj = {
      ID: id, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester, PolaJadwal: pola,
      SekolahID: String(getSettingsMap_(ss).SekolahAktif || 'SCH-001'),
      ConfigJson: JSON.stringify(payload.config || {}),
      GridJson: JSON.stringify(payload.grid || {}),
      UpdatedAt: new Date().toISOString()
    };
    if (idx >= 0) sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => rowObj[h])]);
    else sh.appendRow(headers.map(h => rowObj[h]));
    return { success: true, id: id, jadwalList: getPenjadwalanListMapped_(ss) };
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
