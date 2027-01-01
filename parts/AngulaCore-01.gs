/**
 * ANGULA CORE — TA, Rombel, Murid, Kurikuler, Kelengkapan, Presensi, Profil
 * ════════════════════════════════════════════════════
 * LOG (3 entri terakhir; riwayat lengkap: git log)
 * v5.9.49 01-01-2027: VERIFIKASI DEPLOY — Rombel Tahunan (entitas tahunan per TA, tanpa Semester), migrasi otomatis gabung per SekolahID+TA+Nama kelas + remap semua KelasID + kosongkan kolom Semester Rombel, saveRombel guard duplikat Nama+TA.
 * v5.9.23 31-12-2026: FIX Asesmen Kesiapan Fase — Rombel dropdown hitung murid dari rombelList & filter murid by kelasId agar tabel asesmen tampil.
 * v5.9.22 31-12-2026: FIX pengkodean TP di Indikator TP (Opsi C) — ganti kode manual dengan penomoran urut otomatis (elemen.tp) yang seragam.
 * v5.9.17 31-12-2026: FIX dropdown Mata Pelajaran di Perangkat SLB — getKelengkapanKurikulerData dipakai utk isi pr-*-mapel; normalisasi filter intrakurikuler inline (tanpa _normStr_).
 * v5.9.16 31-12-2026: Push ulang Suite SLB (perbaikan sintaks ArundaModules.gs) - versi sinkron 5.9.16.
 * v5.9.15 31-12-2026: Sprint C Suite SLB — getRPMDataSLB kini memuat asesmenPerMurid (ketunaan/gaya belajar/IAP/akademik kesiapan) untuk RPM SLB & preview identifikasi murid.
 * v5.9.14 31-12-2026: Penilaian per SekolahID — baca Nilai Intra/Koku/Ekskul terfilter sekolah aktif, batchAssign & simpan nilai stempel SekolahID (edit preservasi pemilik), enrollment MapelMurid di getPenilaianData terfilter sekolah.
 * v5.9.13 31-12-2026: Audit Perencanaan per SekolahID — PerencanaanCP/TP/ATP/Prota/Promes/KKTPPerTP terfilter per sekolah aktif, stempel SekolahID saat simpan & preservasi saat edit, ambilTPDariAnalisis menulis SekolahID ke TPIntrakurikuler, migrasi v2 (flag MigrasiSekolahIDv2) untuk data lama, RaporMurid siap SekolahID.
 */
const STAMP_ANGULACORE = 'ANGULACORE v5.9.49 · 01-01-2027';

/* ================= MIGRASI ROMBEL TAHUNAN ================= */
function migrasiRombelTahunan() {
  return _migrasiRombelTahunan_();
}
let __migrasiRombelTahunanSelesai__ = false;

/* ================= MULTI-SEKOLAH: FILTER & STEMPEL SEKOLAHID ================= */
const MULTI_SHEET_ = [
  'Rombel', 'Murid', 'Kurikuler', 'DPLKokurikuler', 'KompetensiEkskul',
  'Pengorganisasian', 'Penjadwalan', 'Presensi', 'KAIH7', 'JurnalKelas',
  'TPIntrakurikuler', 'NilaiIntrakurikuler', 'NilaiKokurikuler', 'NilaiEkstrakurikuler',
  'RaporMurid', 'MapelMurid',
  'PerencanaanCP', 'PerencanaanTP', 'PerencanaanATP', 'PerencanaanProta',
  'PerencanaanPromes', 'KKTPPerTP'
];
const SEKOLAH_DEFAULT_ = 'SCH-001';

/** Pastikan header sheet punya semua kolom yang diminta; kolom baru ditambah di kanan. */
function _ensureSheetHeaders_(sh, required, defaults) {
  let hdrs = [];
  if (sh.getLastRow() >= 1 && sh.getLastColumn() >= 1) {
    hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
  }
  if (!hdrs.length || hdrs.every(x => !x)) {
    hdrs = (defaults || required || []).slice();
    if (hdrs.length) sh.getRange(1, 1, 1, hdrs.length).setValues([hdrs]);
  }
  const missing = (required || []).filter(k => hdrs.indexOf(k) === -1);
  if (missing.length) {
    sh.getRange(1, hdrs.length + 1, 1, missing.length).setValues([missing]);
    hdrs = hdrs.concat(missing);
  }
  return hdrs;
}

/** Tulis 1 baris berdasar NAMA header (aman walau urutan kolom berbeda).
 *  rowIndex > 0 = update baris; 0/null = append baris baru. */
function _writeRowObjByHeader_(sh, rowIndex, rowObj, defaultHeaders) {
  const hdrs = _ensureSheetHeaders_(sh, Object.keys(rowObj), defaultHeaders || Object.keys(rowObj));
  const vals = hdrs.map(h => (rowObj[h] !== undefined ? rowObj[h] : ''));
  if (rowIndex > 0) {
    sh.getRange(rowIndex, 1, 1, vals.length).setValues([vals]);
  } else {
    sh.appendRow(vals);
  }
}

/** Tambah kolom SekolahID ke semua sheet multi-sekolah (aditif, aman) */
function _addSekolahIDCols_(ss) {
  MULTI_SHEET_.forEach(nm => {
    try {
      const sh = ss.getSheetByName(nm);
      if (!sh || sh.getLastRow() < 1) return;
      const h = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      if (h.indexOf('SekolahID') === -1) {
        sh.getRange(1, h.length + 1).setValue('SekolahID').setFontWeight('bold');
      }
    } catch (e) { Logger.log('_addSekolahIDCols_: ' + e.message); }
  });
}

/** Isi SekolahID kosong pada semua sheet multi-sekolah dengan sekolah asal default (SCH-001). */
function _migrasiSekolahIDInti_(ss, def) {
  const target = String(def || SEKOLAH_DEFAULT_);
  let totalTouched = 0;
  _addSekolahIDCols_(ss);
  MULTI_SHEET_.forEach(nm => {
    try {
      const sh = ss.getSheetByName(nm);
      if (!sh || sh.getLastRow() < 2) return;
      const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      const c = h.indexOf('SekolahID');
      if (c === -1) return;
      const data = sh.getRange(2, c + 1, sh.getLastRow() - 1, 1).getValues();
      let touched = 0;
      const out = data.map(r => {
        if (String(r[0]).trim() === '') { touched++; return [target]; }
        return [r[0]];
      });
      if (touched) {
        sh.getRange(2, c + 1, out.length, 1).setValues(out);
        Logger.log(nm + ': ' + touched + ' baris diisi ' + target);
      }
      totalTouched += touched;
    } catch (e) { Logger.log('_migrasiSekolahIDInti_ ' + nm + ': ' + e.message); }
  });
  return totalTouched;
}

/** Migrasi manual (dari editor): isi SekolahID kosong dengan sekolah default. */
function migrasiSekolahID() {
  const ss = _getSpreadsheet_();
  const total = _migrasiSekolahIDInti_(ss, SEKOLAH_DEFAULT_);
  Logger.log('Total: ' + total + ' baris dimigrasi ke ' + SEKOLAH_DEFAULT_);
}

/** Auto-migrasi sekali jalan (flag Settings.MigrasiSekolahIDv2). */
function _autoMigrasiSekolahID_(ss) {
  try {
    const st = getSettingsMap_(ss);
    if (String(st.MigrasiSekolahIDv2 || '') === '1') return st;
    const total = _migrasiSekolahIDInti_(ss, SEKOLAH_DEFAULT_);
    st.MigrasiSekolahIDv2 = '1';
    if (!st.SekolahAktif) st.SekolahAktif = SEKOLAH_DEFAULT_;
    saveSettingsMap_(ss, st);
    Logger.log('Auto-migrasi SekolahID selesai: ' + total + ' baris -> ' + SEKOLAH_DEFAULT_);
    return st;
  } catch (e) {
    Logger.log('_autoMigrasiSekolahID_: ' + e.message);
    return getSettingsMap_(ss);
  }
}

/** Helper generik: filter rows by SekolahAktif (backward-compat: include yang kosong) */
function _filterSekolahAktif_(rows) {
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const aktif = String(st.SekolahAktif || SEKOLAH_DEFAULT_);
  return rows.filter(r => {
    const sid = String(r.SekolahID || '').trim();
    return sid === aktif || sid === '';  // backward-compat: baris lama (kosong) ikut tampil
  });
}

/** Ambil sekolah aktif dari settings. */
function _sekolahAktif_(ss) {
  return String(getSettingsMap_(ss).SekolahAktif || SEKOLAH_DEFAULT_);
}

// === TAHUN AJARAN ===
/** Normalisasi string TA ke bentuk kanonik YYYY/YYYY; kembalikan '' bila tak valid. */
function _normTAStr_(v) {
  const s = String(v || '').trim().replace(/\s+/g, '');
  let m = /^(\d{4})[-/](\d{4})$/.exec(s);
  if (m) return (Number(m[2]) === Number(m[1]) + 1) ? (m[1] + '/' + m[2]) : '';
  m = /^(\d{4})[-/](\d{2})$/.exec(s);
  if (m) { const b = Number(m[1]) + 1; return (Number(m[2]) === Number(String(b).slice(-2))) ? (m[1] + '/' + b) : ''; }
  return '';
}
function getTahunAjaranList() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rows = readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN).map(r => ({
    id: String(r.ID || ''),
    tahun: _normTAStr_(r.Tahun) || String(r.Tahun || '').trim(),
    semester: (String(r.Semester || 'Ganjil').toLowerCase() === 'genap') ? 'Genap' : 'Ganjil',
    tglMulai: formatDateYMD_(r.TglMulai),
    tglSelesai: formatDateYMD_(r.TglSelesai),
    status: String(r.Status || 'Nonaktif'),
    catatan: String(r.Catatan || '')
  }));
  rows.sort((a, b) =>
    ((a.status === 'Aktif') ? 0 : 1) - ((b.status === 'Aktif') ? 0 : 1) ||
    String(b.tahun).localeCompare(String(a.tahun)) ||
    (a.semester === 'Ganjil' ? -1 : 1));
  return rows;
}

function saveTahunAjaran(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'Tahun', 'Semester', 'TglMulai', 'TglSelesai', 'Status', 'Catatan', 'UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, headers);
    const list = getTahunAjaranList();
    const id = String(payload.id || '').trim() || ('TA-' + Date.now());
    const tahun = _normTAStr_(payload.tahun);
    if (!tahun) throw new Error('Format Tahun Ajaran tidak valid. Gunakan YYYY/YYYY, contoh 2026/2027.');
    const semester = (String(payload.semester || 'Ganjil').toLowerCase() === 'genap') ? 'Genap' : 'Ganjil';
    const existingIdx = list.findIndex(x => x.id === id);
    if (list.some(x => x.id !== id && _eqNorm_(x.tahun, tahun) &&
      ((x.semester === 'Genap') === (semester === 'Genap'))))
      throw new Error('TA ' + tahun + ' semester ' + semester + ' sudah ada.');
    const tglMulai = formatDateYMD_(payload.tglMulai);
    const tglSelesai = formatDateYMD_(payload.tglSelesai);
    if (tglMulai && tglSelesai && String(tglSelesai) < String(tglMulai))
      throw new Error('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.');
    const statusVal = existingIdx >= 0 ? list[existingIdx].status : (list.length === 0 ? 'Aktif' : 'Nonaktif');
    
    const item = {
      ID: id,
      Tahun: tahun,
      Semester: semester,
      TglMulai: tglMulai,
      TglSelesai: tglSelesai,
      Status: statusVal,
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };
    
    if (existingIdx >= 0) {
      sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => item[h])]);
    } else {
      sh.appendRow(headers.map(h => item[h]));
    }
    
    if (statusVal === 'Aktif') {
      const settings = getSettingsMap_(ss);
      settings.TahunAjaranAktif = item.Tahun;
      settings.SemesterAktif = item.Semester;
      saveSettingsMap_(ss, settings);
    }
    
    return getTahunAjaranList();
  });
}

/** Jadikan satu TA+semester sebagai aktif; semua baris lain jadi Nonaktif. Sinkron ke Settings. */
function setAktifTahunAjaran(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'Tahun', 'Semester', 'TglMulai', 'TglSelesai', 'Status', 'Catatan', 'UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, headers);
    const list = getTahunAjaranList();
    let selected = null;
    const rows = list.map(item => {
      const isTarget = item.id === id;
      if (isTarget) selected = item;
      return [item.id, item.tahun, item.semester, item.tglMulai, item.tglSelesai,
        isTarget ? 'Aktif' : 'Nonaktif', item.catatan, new Date().toISOString()];
    });
    if (rows.length > 0) sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
    if (selected) {
      const settings = getSettingsMap_(ss);
      settings.TahunAjaranAktif = selected.tahun;
      settings.SemesterAktif = selected.semester;
      saveSettingsMap_(ss, settings);
    }
    return getTahunAjaranList();
  });
}

/* ===== ROLLOVER TA ===== */
function gandakanSemesterTA(id) {
  const list = getTahunAjaranList();
  const x = list.find(t => String(t.id) === String(id));
  if (!x) throw new Error('Tahun ajaran tidak ditemukan.');
  const tahun = _normTAStr_(x.tahun) || x.tahun;
  const lain = x.semester === 'Ganjil' ? 'Genap' : 'Ganjil';
  if (list.some(t => _eqNorm_(t.tahun, tahun) && t.semester === lain))
    throw new Error('Semester ' + lain + ' untuk TA ' + tahun + ' sudah ada.');
  const parts = String(tahun).split('/');
  const y1 = Number(parts[0]) || new Date().getFullYear(), y2 = Number(parts[1]) || (y1 + 1);
  const tgl = lain === 'Genap' ? [y2 + '-01-01', y2 + '-06-30'] : [y1 + '-07-01', y1 + '-12-31'];
  return saveTahunAjaran({ tahun: tahun, semester: lain, tglMulai: tgl[0], tglSelesai: tgl[1],
    catatan: 'Pasangan ' + x.semester + ' ' + tahun });
}
function tambahTahunAjaranBerikutnya() {
  const list = getTahunAjaranList();
  let maks = 0;
  list.forEach(t => { const n = _normTAStr_(t.tahun); if (n) maks = Math.max(maks, Number(n.split('/')[0])); });
  const y = maks ? maks + 1 : new Date().getFullYear();
  return saveTahunAjaran({ tahun: y + '/' + (y + 1), semester: 'Ganjil',
    tglMulai: y + '-07-01', tglSelesai: y + '-12-31', catatan: 'Rollover otomatis' });
}

function deleteTahunAjaran(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'Tahun', 'Semester', 'TglMulai', 'TglSelesai', 'Status', 'Catatan', 'UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, headers);
    const list = getTahunAjaranList();
    const target = list.find(x => x.id === id);
    const row = _findRowById_(sh, id);
    if (target) {
      const terikat = readSheetObjects_(ss, SHEET_NAMES.ROMBEL)
        .filter(r => _eqNorm_(r.TahunAjaran, target.tahun)).length;
      if (terikat > 0) throw new Error('Tidak bisa hapus: masih ada ' + terikat + ' rombel terikat TA ' + target.tahun + '. Hapus atau pindahkan rombel tersebut dahulu.');
    }
    if (row > 1) sh.deleteRow(row);
    
    const remaining = list.filter(x => x.id !== id);
    const settings = getSettingsMap_(ss);
    const aktifTerhapus = !!(target && (target.status === 'Aktif' ||
      (_eqNorm_(settings.TahunAjaranAktif, target.tahun) && _eqNorm_(settings.SemesterAktif, target.semester))));
    
    if (aktifTerhapus) {
      const pengganti = remaining.find(x => x.status === 'Aktif') || remaining[0] || null;
      if (!pengganti) {
        settings.TahunAjaranAktif = '';
        settings.SemesterAktif = '';
      } else {
        if (pengganti.status !== 'Aktif') {
          const rRow = _findRowById_(sh, pengganti.id);
          if (rRow > 1) {
            sh.getRange(rRow, 1, 1, headers.length).setValues([[
              pengganti.id, pengganti.tahun, pengganti.semester, pengganti.tglMulai,
              pengganti.tglSelesai, 'Aktif', pengganti.catatan, new Date().toISOString()
            ]]);
          }
        }
        settings.TahunAjaranAktif = pengganti.tahun;
        settings.SemesterAktif = pengganti.semester;
      }
      saveSettingsMap_(ss, settings);
    }
    
    return getTahunAjaranList();
  });
}

// === ROMBEL ===
function _jenisSekolahNorm_(v) {
  const s = String(v || '').trim().toLowerCase();
  if (/luar biasa|^slb$/.test(s)) return 'Sekolah Luar Biasa';
  if (/^smk$/.test(s)) return 'SMK';
  if (/madrasah/.test(s)) return 'Madrasah';
  if (/reguler/.test(s) || s) return 'Sekolah Reguler';
  return 'Sekolah Reguler';
}
function _jenisToJenjangRombel_(jenis) {
  const j = _jenisSekolahNorm_(jenis);
  if (j === 'Sekolah Luar Biasa') return 'SLB';
  if (j === 'SMK') return 'SMK';
  if (j === 'Madrasah') return 'Madrasah';
  return 'Reguler';
}
function getRombelList() {
  ensureSheetsInitialized_();
  if (!__migrasiRombelTahunanSelesai__) {
    _migrasiRombelTahunan_();
    __migrasiRombelTahunanSelesai__ = true;
  }
  const ss = _getSpreadsheet_();
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.ROMBEL));
  const muridRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID));
  const muridPerKelas = {};
  muridRows.forEach(m => {
    const k = String(m.KelasID || '');
    if (!k) return;
    if (String(m.StatusMurid || 'Aktif') !== 'Aktif') return;
    muridPerKelas[k] = (muridPerKelas[k] || 0) + 1;
  });
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    namaKelas: String(r.NamaKelas || ''),
    fase: String(r.Fase || ''),
    tingkat: String(r.Tingkat || ''),
    jenjang: String(r.Jenjang || ''),
    jenisSekolah: _jenisSekolahNorm_(r.JenisSekolah),
    tahunAjaran: _normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim(),
    waliKelas: String(r.WaliKelas || ''),
    catatan: String(r.Catatan || ''),
    jmlMurid: muridPerKelas[String(r.ID || '')] || 0
  }));
}

function saveRombel(payload) {
  return _withLock_(() => {
    // baris lama tanpa SekolahID sudah dimigrasi otomatis di ensureSheetsInitialized_.
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'NamaKelas', 'Fase', 'Tingkat', 'Jenjang', 'JenisSekolah',
      'TahunAjaran', 'Semester', 'WaliKelas', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.ROMBEL, headers);
    const list = getRombelList();
    const id = String(payload.id || '').trim() || ('RMB-' + Date.now());
    const existingIdx = list.findIndex(x => x.id === id);
    const rawExisting = readSheetObjects_(ss, SHEET_NAMES.ROMBEL).find(x => String(x.ID || '') === id);
    const sekolahId = String((rawExisting && rawExisting.SekolahID) || payload.sekolahId || _sekolahAktif_(ss)).trim();
    const namaKelas = String(payload.namaKelas || '').trim();
    if (!namaKelas) throw new Error('Nama kelas / rombel wajib diisi.');
    
    // TA wajib terdaftar di daftar Tahun Ajaran (fallback: TA aktif).
    const taList = getTahunAjaranList();
    let tahunAjaran = _normTAStr_(payload.tahunAjaran);
    const taAktif = String(getSettingsMap_(ss).TahunAjaranAktif || '').trim();
    if (!tahunAjaran) tahunAjaran = _normTAStr_(taAktif) || taAktif;
    if (!tahunAjaran || !taList.some(t => _eqNorm_(t.tahun, tahunAjaran)))
      throw new Error('Tahun ajaran "' + String(payload.tahunAjaran || '-') + '" belum terdaftar di menu Tahun Ajaran.');
    const jenisSekolah = _jenisSekolahNorm_(payload.jenisSekolah);
    const jenjang = String(payload.jenjang || '').trim() || _jenisToJenjangRombel_(jenisSekolah);
    
    const bentrok = list.find(x => x.id !== id && _eqNorm_(x.namaKelas, namaKelas) &&
      _eqNorm_(x.tahunAjaran, tahunAjaran));
    if (bentrok) {
      throw new Error('Rombel "' + namaKelas + '" pada tahun ajaran ' + tahunAjaran + ' sudah ada.');
