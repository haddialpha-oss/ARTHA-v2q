/**
 * BACKUP & RESTORE — Backup/restore data ARTHA v.2
 * ════════════════════════════════════════════════════════════
 * LOG (3 entri terakhir)
 * v5.9.40 01-01-2027: Implementasi Backup/Restore — backup database ke Drive (folder .../ARTHA/Backup), daftar/hapus backup, pulihkan dari Drive, unduh & pulihkan file .json semua sheet, backup pengaman otomatis sebelum restore, invalidasi cache skema & ringkasan dashboard.
 * v3.0-placeholder (17/12/2026) M2.3: Placeholder untuk backup/restore.
 * ════════════════════════════════════════════════════════════
 * Bergantung pada: Code.gs (_getSpreadsheet_, _getAppFolder_, _ensureFolder_, _withLock_),
 * AngulaCore.gs (ensureSheetsInitialized_, SHEET_NAMES).
 */
const STAMP_BACKUP = 'BACKUP v5.9.40 · 01-01-2027';

const BACKUP_FOLDER_NAME_ = 'Backup';
const BACKUP_PREFIX_ = 'Artha_database_backup_';
const BACKUP_FILE_FORMAT_ = 'ARTHA_BACKUP';
const BACKUP_FILE_VERSION_ = 1;

/** Pastikan ruang kerja sudah aktif dan kembalikan spreadsheet database. */
function _backupPastikanSiap_() {
  const ssId = PropertiesService.getUserProperties().getProperty('ARTHA_SS_ID');
  if (!ssId) throw new Error('Ruang kerja ARTHA belum aktif. Aktifkan dulu di halaman awal.');
  return SpreadsheetApp.openById(ssId);
}

/** Folder backup: .../ARTHA/Backup (dibuat otomatis bila belum ada). */
function getBackupFolder_() {
  return _ensureFolder_(_getAppFolder_(), BACKUP_FOLDER_NAME_);
}

/** Hapus cache ringkasan backup agar kartu dashboard membaca data terbaru. */
function _backupKosongkanCacheDashboard_() {
  try {
    const ss = _getSpreadsheet_();
    CacheService.getUserCache().remove('artha_dsh_bk_' + ss.getId());
  } catch (e) { /* cache opsional */ }
}

/** Daftar backup di folder Backup (terbaru dulu), hanya file spreadsheet berprefix ARTHA. */
function backupDaftar_() {
  const it = getBackupFolder_().getFiles();
  const out = [];
  while (it.hasNext()) {
    const f = it.next();
    if (f.isTrashed()) continue;
    let mime = '';
    try { mime = f.getMimeType(); } catch (e) { /* file tanpa akses: lewati */ }
    if (mime !== MimeType.GOOGLE_SHEETS) continue;
    const nama = f.getName();
    if (nama.indexOf(BACKUP_PREFIX_) !== 0) continue;
    out.push({
      id: f.getId(),
      name: nama,
      created: f.getDateCreated().getTime(),
      url: f.getUrl(),
      otomatis: nama.indexOf('sebelum_restore') !== -1
    });
  }
  out.sort(function (a, b) { return b.created - a.created; });
  return out;
}

/** Salin spreadsheet database ke folder Backup. Label dibersihkan ke [a-zA-Z0-9_-]. */
function backupBuatInternal_(label) {
  const ss = _backupPastikanSiap_();
  try { SpreadsheetApp.flush(); } catch (e) { /* abaikan */ }
  const stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd_HHmmss');
  const bersih = String(label || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const nama = BACKUP_PREFIX_ + stamp + (bersih ? '_' + bersih : '');
  const file = DriveApp.getFileById(ss.getId()).makeCopy(nama, getBackupFolder_());
  try { CacheService.getUserCache().remove('artha_dsh_bk_' + ss.getId()); } catch (e) { /* cache opsional */ }
  return { id: file.getId(), name: nama, created: file.getDateCreated().getTime() };
}

/** Ringkasan backup untuk kartu Dashboard (di-cache 30 menit). */
function backupRingkas_() {
  try {
    const ss = _getSpreadsheet_();
    const key = 'artha_dsh_bk_' + ss.getId();
    try {
      const raw = CacheService.getUserCache().get(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) { /* cache rusak: hitung ulang */ }
    const list = backupDaftar_();
    const manual = list.filter(function (b) { return !b.otomatis; });
    const top = manual.length ? manual[0] : (list[0] || null);
    const hasil = {
      terakhir: top ? top.created : null,
      nama: top ? top.name : '',
      jumlah: list.length,
      otomatis: top ? !!top.otomatis : false,
      gagal: false
    };
    try { CacheService.getUserCache().put(key, JSON.stringify(hasil), 1800); } catch (e) { /* cache opsional */ }
    return hasil;
  } catch (e) {
    return { terakhir: null, nama: '', jumlah: 0, otomatis: false, gagal: true, pesan: String((e && e.message) || e) };
  }
}

/* ---------- API publik (dipanggil frontend via rpc) ---------- */

function getDaftarBackup() {
  _backupPastikanSiap_();
  return backupDaftar_();
}

function buatBackupData() {
  return _withLock_(function () {
    const b = backupBuatInternal_('');
    return { ok: true, id: b.id, name: b.name, created: b.created };
  });
}

function hapusBackupData(backupId) {
  return _withLock_(function () {
    const id = String(backupId || '');
    const ada = backupDaftar_().some(function (b) { return b.id === id; });
    if (!id || !ada) throw new Error('Backup tidak ditemukan di folder Backup Anda.');
    DriveApp.getFileById(id).setTrashed(true);
    _backupKosongkanCacheDashboard_();
    return backupDaftar_();
  });
}

/**
 * Pulihkan seluruh database dari backup di Drive.
 * 1) Backup pengaman otomatis "..._sebelum_restore".
 * 2) Salin tiap sheet dari file backup (copyTo) menggantikan sheet lama.
 * 3) Sheet yang tidak ada di backup dibuang, lalu struktur baru dipulihkan ensureSheetsInitialized_().
 */
function restoreDataDariBackup(backupId) {
  return _withLock_(function () {
    const id = String(backupId || '');
    const ada = backupDaftar_().some(function (b) { return b.id === id; });
    if (!id || !ada) throw new Error('Backup tidak ditemukan di folder Backup Anda.');
    const src = SpreadsheetApp.openById(id);
    if (!src.getSheetByName(SHEET_NAMES.SETTINGS) || !src.getSheetByName(SHEET_NAMES.ROMBEL)) {
      throw new Error('File ini bukan backup ARTHA yang valid.');
    }
    const ss = _backupPastikanSiap_();
    const pengaman = backupBuatInternal_('sebelum_restore');

    const srcSheets = src.getSheets();
    const adaDiBackup = {};
    srcSheets.forEach(function (s) { adaDiBackup[s.getName()] = true; });

    srcSheets.forEach(function (s) {
      const nama = s.getName();
      const lama = ss.getSheetByName(nama);
      const posisi = lama ? lama.getIndex() : ss.getSheets().length + 1;
      const salin = s.copyTo(ss);
      if (lama) ss.deleteSheet(lama);
      salin.setName(nama);
      try { ss.setActiveSheet(salin); ss.moveActiveSheet(Math.min(posisi, ss.getSheets().length)); } catch (e) { /* urutan sheet opsional */ }
    });

    ss.getSheets().forEach(function (s) {
      if (!adaDiBackup[s.getName()] && ss.getSheets().length > 1) {
        try { ss.deleteSheet(s); } catch (e) { /* lewati sheet yang gagal dihapus */ }
      }
    });

    _backupSetelahPulih_(ss);
    return { ok: true, pengaman: pengaman.name, jumlahSheet: srcSheets.length };
  });
}

/* ---------- Backup file: unduh ke komputer & pulihkan dari file ---------- */

function backupSerialisasi_(ss) {
  const sheets = ss.getSheets().map(function (sh) {
    const lr = sh.getLastRow(), lc = sh.getLastColumn();
    if (lr < 1 || lc < 1) return { name: sh.getName(), values: [], formats: [] };
    const rng = sh.getRange(1, 1, lr, lc);
    return {
      name: sh.getName(),
      values: rng.getValues().map(function (row) {
        return row.map(function (v) { return (v instanceof Date) ? { __date: v.getTime() } : v; });
      }),
      formats: rng.getNumberFormats()
    };
  });
  return {
    format: BACKUP_FILE_FORMAT_,
    versiFile: BACKUP_FILE_VERSION_,
    appVersion: (typeof STAMP_CODE !== 'undefined') ? STAMP_CODE : '',
    dibuat: new Date().toISOString(),
    sheets: sheets
  };
}

/** Unduh backup (backupId kosong = database saat ini) sebagai JSON. */
function unduhBackupData(backupId) {
  _backupPastikanSiap_();
  const id = String(backupId || '');
  let ss, label = '';
  if (id) {
    const ada = backupDaftar_().some(function (b) { return b.id === id; });
    if (!ada) throw new Error('Backup tidak ditemukan di folder Backup Anda.');
    ss = SpreadsheetApp.openById(id);
    label = '_dari_drive';
  } else {
    try { SpreadsheetApp.flush(); } catch (e) { /* abaikan */ }
    ss = _getSpreadsheet_();
  }
  const stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd_HHmmss');
  return {
    filename: BACKUP_PREFIX_ + stamp + label + '.json',
    json: JSON.stringify(backupSerialisasi_(ss))
  };
}

/** Pulihkan database dari teks JSON hasil unduhan backup ARTHA. */
function restoreDataDariFile(jsonText) {
  return _withLock_(function () {
    let data;
    try { data = JSON.parse(String(jsonText || '')); }
    catch (e) { throw new Error('File tidak terbaca. Pastikan Anda memilih file .json hasil unduhan backup ARTHA.'); }

    if (!data || data.format !== BACKUP_FILE_FORMAT_ || !Array.isArray(data.sheets)) {
      throw new Error('File ini bukan backup ARTHA yang valid.');
    }
    const ada = {};
    data.sheets.forEach(function (s) { if (s && s.name) ada[s.name] = true; });
    if (!ada[SHEET_NAMES.SETTINGS] || !ada[SHEET_NAMES.ROMBEL]) {
      throw new Error('File ini bukan backup ARTHA yang valid (sheet inti tidak ditemukan).');
    }
    data.sheets.forEach(function (s) {
      if (!s || !s.name || !Array.isArray(s.values)) throw new Error('Isi sheet ' + ((s && s.name) || '?') + ' rusak.');
      const lebar = s.values.length ? s.values[0].length : 0;
      s.values.forEach(function (r) {
        if (!Array.isArray(r) || r.length !== lebar) throw new Error('Isi sheet ' + s.name + ' rusak.');
      });
    });

    const ss = _backupPastikanSiap_();
    const pengaman = backupBuatInternal_('sebelum_restore');

    data.sheets.forEach(function (s) {
      let sh = ss.getSheetByName(s.name);
      if (!sh) {
        try { sh = ss.insertSheet(s.name); }
        catch (e) { throw new Error('Nama sheet tidak valid: ' + s.name); }
      }
      sh.clearContents();
      const nr = s.values.length;
      const nc = nr ? s.values[0].length : 0;
      if (!nr || !nc) return;
      if (sh.getMaxRows() < nr) sh.insertRowsAfter(sh.getMaxRows(), nr - sh.getMaxRows());
      if (sh.getMaxColumns() < nc) sh.insertColumnsAfter(sh.getMaxColumns(), nc - sh.getMaxColumns());
      const rng = sh.getRange(1, 1, nr, nc);
      if (Array.isArray(s.formats) && s.formats.length === nr && Array.isArray(s.formats[0]) && s.formats[0].length === nc) {
        try { rng.setNumberFormats(s.formats); } catch (e) { /* format opsional */ }
      }
      rng.setValues(s.values.map(function (row) {
        return row.map(function (v) {
          return (v && typeof v === 'object' && v.__date !== undefined) ? new Date(v.__date) : v;
        });
      }));
    });

    ss.getSheets().forEach(function (sh) {
      if (!ada[sh.getName()] && ss.getSheets().length > 1) {
        try { ss.deleteSheet(sh); } catch (e) { /* lewati */ }
      }
    });

    _backupSetelahPulih_(ss);
    return { ok: true, pengaman: pengaman.name, jumlahSheet: data.sheets.length };
  });
}

/** Setelah restore: segarkan skema & cache, lalu pastikan semua sheet/header standar ada. */
function _backupSetelahPulih_(ss) {
  try { SpreadsheetApp.flush(); } catch (e) { /* abaikan */ }
  try {
    const cache = CacheService.getUserCache();
    cache.remove('artha_schema_v11_' + ss.getId());
    cache.remove('artha_dsh_bk_' + ss.getId());
  } catch (e) { /* cache opsional */ }
  try {
    globalThis.__ARTHA_INIT__ = false;
    ensureSheetsInitialized_();
  } catch (e) { Logger.log('ensureSheetsInitialized_ setelah restore: ' + ((e && e.message) || e)); }
  try { SpreadsheetApp.flush(); } catch (e) { /* abaikan */ }
}
