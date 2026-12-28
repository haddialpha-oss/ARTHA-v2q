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

/* ================= R3 PENILAIAN â€” MAPEL PER MURID ================= */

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
          iFl = c('Fase'), iTg = c('Tingkat'), iRb = c('RombelTerkait'), iKk = c('Kelompok');
    if (iId === -1 || iKk === -1) return out;
    shK.getRange(2, 1, shK.getLastRow() - 1, shK.getLastColumn()).getValues().forEach(r => {
      const kel = String(r[iKk] || '').trim().toUpperCase();
      if (!kel) return;
      out.push({
        id: String(r[iId] || ''), namaKurikuler: String(r[iNm] || ''), kode: String(r[iKd] || ''),
        jenis: String(r[iJn] || 'Intrakurikuler'), fase: String(r[iFl] || ''), tingkat: String(r[iTg] || ''),
        rombelTerkait: String(r[iRb] || ''), kelompok: kel
      });
    });
  } catch (e) {}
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
function getMapelTersediaUntukFase(fase) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const f = String(fase || '').trim().toUpperCase();
  const items = getKurikulerItemsMapped_(ss, getRombelList());
  const kelBy = {}; getMapelKelompokLangsung_(ss).forEach(k => { kelBy[k.id] = k.kelompok; });
  return items.filter(it => {
    if (_normStr_(it.jenis) !== 'intrakurikuler') return false;
    const itF = String(it.fase || '').trim().toUpperCase();
    return !f || !itF || itF === f;
  }).map(m => Object.assign({}, m, {
    kelompok: kelBy[m.id] || '',
    isPilihan: /agama|seni|keterampilan|muatan lokal|mulok|pilihan|khusus/i.test(String(m.namaKurikuler || ''))
  }));
}

/** Batch assign mapel ke semua murid aktif di rombel (baris baru hanya yang belum ada). */
function batchAssignMapelKeMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const kurikulerIds = Array.isArray(payload.kurikulerIds) ? payload.kurikulerIds : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    if (!kurikulerIds.length) throw new Error('Tidak ada mapel yang dipilih.');
    const muridList = getMuridListMapped_(ss, true).filter(m =>
      String(m.kelasId) === kelasId && (m.statusMurid || 'Aktif') === 'Aktif'
    );
    if (!muridList.length) throw new Error('Tidak ada murid aktif di rombel ini.');
    const existing = getNilaiIntraRows_(ss, kelasId, tahunAjaran, semester);
    const existingMap = {};
    existing.forEach(r => { existingMap[r.muridId + '|' + r.kurikulerId] = true; });
    const headers = NILAI_HEADERS_INTRA_;
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_INTRA, headers);
    const nowIso = new Date().toISOString();
    const tambahan = [];
    let count = 0;
    muridList.forEach(m => {
      kurikulerIds.forEach(kid => {
        const key = m.id + '|' + kid;
        if (existingMap[key]) return;
        const rowObj = {
          ID: ['N', 'intra', kelasId, tahunAjaran, semester, kid, m.id].join('|'),
          KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
          MuridID: m.id, KurikulerID: kid, KKTP: '', NilaiTPJson: '{}',
          STS: '', SAS: '', DeskripsiTP: '', NilaiMapel: '', DeskripsiMapel: '', UpdatedAt: nowIso
        };
        tambahan.push(headers.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h]))));
        count++;
      });
    });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      const butuh = start + tambahan.length - 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      const rng = sh.getRange(start, 1, tambahan.length, headers.length);
      rng.setNumberFormat('@');
      rng.setValues(tambahan);
    }
    return { success: true, count: count, muridCount: muridList.length, mapelCount: kurikulerIds.length };
  });
}

/** Hapus assignment mapel dari murid (tolak jika sudah ada nilai). */
function unassignMapelDariMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const muridId = String(payload.muridId || '').trim();
    const kurikulerId = String(payload.kurikulerId || '').trim();
    if (!kelasId || !muridId || !kurikulerId) throw new Error('Parameter tidak lengkap.');
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_);
    const lastRow = sh.getLastRow();
    if (lastRow < 2) return { success: true, deleted: false };
    const nCol = Math.max(sh.getLastColumn(), NILAI_HEADERS_INTRA_.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(h => String(h || '').trim());
    const col = name => hdrs.indexOf(name);
    const allData = sh.getRange(2, 1, lastRow - 1, nCol).getValues();
    let targetRowIdx = -1;
    allData.forEach((row, i) => {
      if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
      if (String(row[col('KelasID')]) !== kelasId) return;
      if (_normStr_(String(row[col('TahunAjaran')])) !== _normStr_(tahunAjaran)) return;
      if (_normStr_(String(row[col('Semester')])) !== _normStr_(semester)) return;
      if (String(row[col('MuridID')]) !== muridId) return;
      if (String(row[col('KurikulerID')]) !== kurikulerId) return;
      targetRowIdx = i;
    });
    if (targetRowIdx < 0) return { success: true, deleted: false };
    const row = allData[targetRowIdx];
    const sts = row[col('STS')];
    const sas = row[col('SAS')];
    const nilaiMapel = row[col('NilaiMapel')];
    const tpJson = row[col('NilaiTPJson')];
    let tpAda = false;
    try { tpAda = Object.keys(JSON.parse(tpJson || '{}')).length > 0; } catch (e) {}
    if (sts !== '' || sas !== '' || nilaiMapel !== '' || tpAda) {
      throw new Error('Mapel ini sudah memiliki nilai. Hapus manual dari menu Nilai Intrakurikuler.');
    }
    sh.deleteRow(targetRowIdx + 2);
    return { success: true, deleted: true };
  });
}

/** Save nilai intrakurikuler. Kunci unik: ID = N|intra|kelasId|TA|semester|kurikulerId|muridId.
 *  Upsert via kecocokan ID (kolom A) â€” tidak pernah duplikat baris. */
function saveNilaiIntraV2(payload) {
  const kurikulerId = String((payload && payload.kurikulerId) || '').trim();
  if (!kurikulerId) throw new Error('Mata pelajaran belum dipilih.');
  const kelasId = String(payload.kelasId || '').trim();
  const tahunAjaran = String(payload.tahunAjaran || '').trim();
  const semester = String(payload.semester || 'Ganjil').trim();
  const muridId = String(payload.muridId || '').trim();
  if (!kelasId || !muridId) throw new Error('Rombel/murid belum dipilih.');
  const idUnik = ['N', 'intra', kelasId, tahunAjaran, semester, kurikulerId, muridId].join('|');
  const angka = v => {
    if (v === '' || v === null || v === undefined) return '';
    const n = Number(String(v).replace(',', '.'));
    return (isNaN(n) || n < 0 || n > 100) ? '' : Math.round(n * 100) / 100;
  };
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = NILAI_HEADERS_INTRA_;
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_INTRA, headers);
    const tp = {};
    Object.keys(payload.tp || {}).forEach(k => { const n = angka(payload.tp[k]); if (n !== '') tp[k] = n; });
    const data = {
      KKTP: angka(payload.kktp),
      NilaiTPJson: JSON.stringify(tp),
      STS: angka(payload.sts),
      SAS: angka(payload.sas),
      DeskripsiTP: String(payload.deskripsiTP || '').trim().slice(0, 2000),
      NilaiMapel: angka(payload.nilaiMapel),
      DeskripsiMapel: String(payload.deskripsiMapel || '').trim().slice(0, 2000),
      UpdatedAt: new Date().toISOString()
    };
    const kosong = !Object.keys(tp).length && data.STS === '' && data.SAS === '' && !data.DeskripsiTP &&
                   data.NilaiMapel === '' && !data.DeskripsiMapel && data.KKTP === '';
    // Cari baris via kolom ID (A) â€” bukan indeks kolom data yang rawan bergeser
    const lastRow = sh.getLastRow();
    let targetRow = -1;
    if (lastRow > 1) {
      const ids = sh.getRange(2, 1, lastRow - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === idUnik) { targetRow = i + 2; break; }
      }
    }
    const values = [idUnik, kelasId, tahunAjaran, semester, muridId, kurikulerId,
      data.KKTP, data.NilaiTPJson, data.STS, data.SAS, data.DeskripsiTP,
      data.NilaiMapel, data.DeskripsiMapel, data.UpdatedAt,
      String(getSettingsMap_(ss).SekolahAktif || 'SCH-001')];
    if (kosong) {
      if (targetRow > 0) sh.deleteRow(targetRow);
      return { success: true, id: idUnik, tersimpan: false };
    }
    if (targetRow > 0) {
      const rng = sh.getRange(targetRow, 1, 1, headers.length);
      rng.setNumberFormat('@'); rng.setValues([values]);
    } else {
      sh.appendRow(values);
    }
    return { success: true, id: idUnik, tersimpan: true };
  });
}

/** Sekali-jalan: pastikan 3 sheet Penilaian terbentuk dengan header lengkap. Aman dijalankan berulang. */
function siapkanSheetPenilaian() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  _getOrCreateSheet_(ss, 'NilaiIntrakurikuler', NILAI_HEADERS_INTRA_);
  _getOrCreateSheet_(ss, 'NilaiKokurikuler', ['ID','KelasID','TahunAjaran','Semester','MuridID','CapaianJson','UpdatedAt']);
  _getOrCreateSheet_(ss, 'NilaiEkstrakurikuler', ['ID','KelasID','TahunAjaran','Semester','MuridID','NilaiJson','UpdatedAt']);
  Logger.log('OK: 3 sheet Penilaian siap.');
}

/* ---------- R3 PENILAIAN: agregator read + save Koku/Ekskul (v5.3.2) ---------- */

function readNilaiIntraV2Rows_(ss, kelasId) {
  const rows = readSheetObjects_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_);
  return rows.filter(r => String(r.KelasID || '') === String(kelasId)).map(r => ({
    id: r.ID, kelasId: r.KelasID, tahunAjaran: r.TahunAjaran, semester: r.Semester,
    muridId: r.MuridID, kurikulerId: r.KurikulerID, kktp: r.KKTP,
    tp: parseJsonSafe_(r.NilaiTPJson, {}),
    sts: r.STS, sas: r.SAS, deskripsiTP: r.DeskripsiTP,
    nilaiMapel: r.NilaiMapel, deskripsiMapel: r.DeskripsiMapel, updatedAt: r.UpdatedAt
  }));
}
function readNilaiKokuRows_(ss, kelasId) {
  const headers = ['ID','KelasID','TahunAjaran','Semester','MuridID','CapaianJson','UpdatedAt'];
  const rows = readSheetObjects_(ss, SHEET_NAMES.NILAI_KOKU, headers);
  return rows.filter(r => String(r.KelasID || '') === String(kelasId)).map(r => ({
    id: r.ID, kelasId: r.KelasID, tahunAjaran: r.TahunAjaran, semester: r.Semester,
    muridId: r.MuridID, capaian: parseJsonSafe_(r.CapaianJson, {}), updatedAt: r.UpdatedAt
  }));
}
function readNilaiEkskulRows_(ss, kelasId) {
  const headers = ['ID','KelasID','TahunAjaran','Semester','MuridID','NilaiJson','UpdatedAt'];
  const rows = readSheetObjects_(ss, SHEET_NAMES.NILAI_EKSKUL, headers);
  return rows.filter(r => String(r.KelasID || '') === String(kelasId)).map(r => ({
    id: r.ID, kelasId: r.KelasID, tahunAjaran: r.TahunAjaran, semester: r.Semester,
    muridId: r.MuridID, nilai: parseJsonSafe_(r.NilaiJson, {}), updatedAt: r.UpdatedAt
  }));
}

/** Aggregator frontend Penilaian: kurikulum (via kelengkapan) + nilai 3 sheet (parsed) + mapel tersedia. */
function getPenilaianData(kelasId) {
  const ss = _getSpreadsheet_();
  const kelasIdN = String(kelasId || '').trim();
  const kk = getKelengkapanKurikulerData();
  const byKelas = arr => (arr || []).filter(x => String(x.kelasId || '') === kelasIdN);
  const settings = kk.settings || {};
  const ta = String(settings.TahunAjaranAktif || '').trim();
  const sem = String(settings.SemesterAktif || 'Ganjil').trim();
  const enrMap = {};
  try {
    const shEnr = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
    if (shEnr && shEnr.getLastRow() > 1) {
      const eHeaders = shEnr.getRange(1, 1, 1, shEnr.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      shEnr.getRange(2, 1, shEnr.getLastRow() - 1, eHeaders.length).getValues().forEach(r => {
        const o = {}; eHeaders.forEach((h, i) => { o[h] = r[i]; });
        if (String(o.KelasID || '') !== kelasIdN) return;
        if (String(o.TahunAjaran || '') !== ta) return;
        if (String(o.Semester || '') !== sem) return;
        const mid = String(o.MuridID || '');
        if (!mid) return;
        if (!enrMap[mid]) enrMap[mid] = [];
        enrMap[mid].push(String(o.KurikulerID || ''));
      });
    }
  } catch (e) {}
  return {
    success: true,
    settings: kk.settings || {},
    rombelList: kk.rombelList || [],
    kurikulerItems: kk.kurikulerItems || [],
    tpList: byKelas(kk.tpList),
    dplList: byKelas(kk.dplList),
    ekskulKompList: byKelas(kk.ekskulKompList),
    muridList: getMuridListMapped_(ss, true, kk.rombelList),
    nilaiIntra: readNilaiIntraV2Rows_(ss, kelasIdN),
    nilaiKoku: readNilaiKokuRows_(ss, kelasIdN),
    nilaiEkskul: readNilaiEkskulRows_(ss, kelasIdN),
    mapelTersedia: getMapelTersediaUntukRombel(kelasIdN),
    enrollment: enrMap
  };
}
function getPenilaianDataV2(kelasId) { return getPenilaianData(kelasId); }

/** Save Kelompok (paralel group) per mapel in Kurikuler sheet. */
function saveKelompokMapel(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const items = Array.isArray(payload && payload.items) ? payload.items : [];
    const sh = ss.getSheetByName(SHEET_NAMES.KURIKULER);
    if (!sh || sh.getLastRow() < 2) return { success: true, updated: 0 };
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const idIdx = headers.indexOf('ID');
    const kelIdx = headers.indexOf('Kelompok');
    if (idIdx === -1 || kelIdx === -1) throw new Error('Kolom ID/Kelompok tidak ditemukan.');
    const uaIdx = headers.indexOf('UpdatedAt');
    const ids = sh.getRange(2, idIdx + 1, sh.getLastRow() - 1, 1).getValues().map(r => String(r[0] || '').trim());
    const nowIso = new Date().toISOString();
    let updated = 0;
    items.forEach(it => {
      const id = String(it.id || '').trim();
      const kel = String(it.kelompok || '').trim();
      const row = ids.indexOf(id);
      if (row === -1) return;
      sh.getRange(row + 2, kelIdx + 1).setValue(kel);
      if (uaIdx >= 0) sh.getRange(row + 2, uaIdx + 1).setValue(nowIso);
      updated++;
    });
    return { success: true, updated: updated };
  });
}
