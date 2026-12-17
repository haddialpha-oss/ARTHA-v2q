/**
 * ARTHA v.2 - All-Round Teacher's Assistant
 * Backend Google Apps Script
 * Memuliakan Guru, Mencerdaskan Generasi
 * 
 * ════════════════════════════════════════════════════════════════
 * LOG KEGIATAN
 * ════════════════════════════════════════════════════════════════
 * v3.4 (18/12/2026) M3.4: Tambah menu Kurikuler & Master Mapel
 *        (port dari ANGULA: getKurikulerData, saveKurikuler, 
 *        deleteKurikuler, addMasterMapel, deleteMasterMapel)
 * v3.2-fix (17/12/2026) Fix bug getDashboardData is not a function
 *        (fungsi hilang saat refactor M2.3, dipulihkan di Dashboard.gs)
 * v3.2 (17/12/2026) M3.2: Profil Sekolah & Guru (port ANGULA)
 *        - 5 upload media (logo, logoDinas, logoTutWuri, fotoGuru, ttdGuru)
 *        - Form 2 tab (Profil Sekolah + Profil Guru)
 *        - Widget kelengkapan profil di sidebar
 * v3.1 (17/12/2026) M3.1: Porting fitur inti ANGULA
 *        - Tahun Ajaran CRUD
 *        - Rombel CRUD
 *        - Murid CRUD + Foto + Mutasi
 *        - Helper: ensureSheetsInitialized_, readSheetObjects_, dll
 * v3.0 (17/12/2026) M2.3: Refactor - pecah backend jadi 6 file
 *        - Code.gs, WisnuLib.gs, AngulaCore.gs, ArundaModules.gs, 
 *          Backup.gs, Dashboard.gs
 * v2.2 (16/12/2026) M2.2: Edit murid + upload foto
 * v2.1 (16/12/2026) M2.1: Navigasi + Dashboard + CRUD murid sederhana
 * v2.0 (16/12/2026) M1: Fondasi multi-tenant (folder + database per guru)
 * v1.0 (16/12/2026) M0: Setup VSC + Git + GitHub + Clasp
 * ════════════════════════════════════════════════════════════════
 */
const STAMP_CODE = 'CODE v3.4 · 18-12-2026';

const APP_NAME = 'ARTHA v.2';
const PARENT_FOLDER_NAME = '💝_WISNU_untuk_GURU_INDONESIA';
const APP_FOLDER_NAME = 'ARTHA';
const DB_NAME = 'Artha_database';

// Sheet names (shared across all modules)
const SHEET_NAMES = {
  SETTINGS: 'Settings',
  TAHUN_AJARAN: 'TahunAjaran',
  ROMBEL: 'Rombel',
  MURID: 'Murid',
  RIWAYAT_MURID: 'RiwayatMurid',
  KURIKULER: 'Kurikuler',
  MASTER_MAPEL: 'MasterMapel',
  PENGORGANISASIAN: 'Pengorganisasian',
  PENJADWALAN: 'Penjadwalan',
  PRESENSI: 'Presensi',
  KAIH: 'KAIH7',
  JURNAL: 'JurnalKelas',
  TP_INTRA: 'TPIntrakurikuler',
  DPL_KOKU: 'DPLKokurikuler',
  KOMP_EKSKUL: 'KompetensiEkskul',
  NILAI_INTRA: 'NilaiIntrakurikuler',
  NILAI_KOKU: 'NilaiKokurikuler',
  NILAI_EKSKUL: 'NilaiEkstrakurikuler',
  RAPOR_MURID: 'RaporMurid'
};

/** Serve halaman utama. */
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle(APP_NAME + ' | Memuliakan Guru, Mencerdaskan Generasi')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Helper: include file HTML (untuk multi-page jika diperlukan). */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/** Helper: cari subfolder dengan nama tsb, buat jika belum ada. */
function _ensureFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

/** Helper: pastikan folder 💝_WISNU.../ARTHA ada di Drive guru ini. */
function _getAppFolder_() {
  const root = DriveApp.getRootFolder();
  const master = _ensureFolder_(root, PARENT_FOLDER_NAME);
  return _ensureFolder_(master, APP_FOLDER_NAME);
}

/**
 * Dipanggil frontend saat halaman dibuka.
 * Mengembalikan { isSetup, email }.
 */
function getSetupStatus() {
  const props = PropertiesService.getUserProperties();
  const ssId = props.getProperty('ARTHA_SS_ID');
  const email = Session.getActiveUser().getEmail() || '';
  let ok = false;
  if (ssId) {
    try { DriveApp.getFileById(ssId); ok = true; } catch (e) { ok = false; }
  }
  return { isSetup: ok, email: email };
}

/**
 * Tombol "Aktifkan Ruang Kerja".
 * Idempotent: aman diklik berulang. Membuat folder + database + sheet Settings.
 */
function setupWorkspace() {
  const props = PropertiesService.getUserProperties();
  const appFolder = _getAppFolder_();

  // Cari database lama di folder; kalau tidak ada, buat baru.
  let ss = null;
  const it = appFolder.getFilesByName(DB_NAME);
  while (it.hasNext()) {
    const f = it.next();
    if (f.getMimeType() === MimeType.GOOGLE_SHEETS && !f.isTrashed()) {
      ss = SpreadsheetApp.openById(f.getId());
      break;
    }
  }
  let baru = false;
  if (!ss) {
    ss = SpreadsheetApp.create(DB_NAME);
    DriveApp.getFileById(ss.getId()).moveTo(appFolder);
    try { ss.setSpreadsheetTimeZone('Asia/Jakarta'); } catch (e) {}
    baru = true;
  }

  // Pastikan sheet Settings ada (fondasi semua fitur nanti).
  let sh = ss.getSheetByName('Settings');
  if (!sh) sh = ss.insertSheet('Settings');
  if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, 2).setValues([['Key', 'Value']]);

  // Buang sheet kosong bawaan "Sheet1" hanya saat database baru dibuat.
  if (baru) {
    const s1 = ss.getSheetByName('Sheet1');
    if (s1 && ss.getSheets().length > 1) { try { ss.deleteSheet(s1); } catch (e) {} }
  }

  // Simpan pointer ke UserProperties (terpisah per guru).
  props.setProperty('ARTHA_SS_ID', ss.getId());
  props.setProperty('ARTHA_FOLDER_ID', appFolder.getId());

  return {
    success: true,
    message: 'Ruang kerja ARTHA siap di Google Drive Anda!',
    folderUrl: appFolder.getUrl(),
    databaseUrl: ss.getUrl(),
    baru: baru
  };
}

/** Helper: dapatkan spreadsheet dari UserProperties. */
function _getSpreadsheet_() {
  const ssId = PropertiesService.getUserProperties().getProperty('ARTHA_SS_ID');
  if (!ssId) throw new Error('WORKSPACE_BELUM_SIAP');
  return SpreadsheetApp.openById(ssId);
}

/** Helper: buat sheet jika belum ada, dengan header. */
function _getOrCreateSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (headers && headers.length > 0 && sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return sh;
}

/** Helper: format tanggal ke yyyy-MM-dd. */
function _formatDate_(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  return String(val).trim();
}

/** Helper: angka atau default. */
function _numOr_(v, d) {
  const n = Number(v);
  return (v === '' || v === null || v === undefined || isNaN(n)) ? d : n;
}

/** Helper: normalisasi string (lowercase, trim, single space). */
function _normStr_(s) {
  if (s == null) return '';
  return String(s).toLowerCase().trim().replace(/\s+/g, ' ');
}

/** Helper: bandingkan string (case-insensitive). */
function _eqNorm_(a, b) {
  return _normStr_(a) === _normStr_(b);
}

/** Helper: dengan lock (mencegah race condition). */
function _withLock_(fn) {
  const lock = LockService.getUserLock();
  lock.waitLock(30000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

/** Helper: cari baris by ID. */
function _findRowById_(sh, id) {
  const last = sh.getLastRow();
  if (last < 2) return -1;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return -1;
}

/**
 * DIAGNOSTIK — laporkan versi tiap file backend yang TERPASANG di GAS.
 * Panggil dari Console browser:
 *   google.script.run.withSuccessHandler(console.log).getBuildInfo();
 */
function getBuildInfo() {
  return {
    app: APP_NAME,
    dicekPada: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss'),
    code:          (typeof STAMP_CODE !== 'undefined')          ? STAMP_CODE          : '❌ TIDAK TERPUSH',
    wisnuLib:      (typeof STAMP_WISNULIB !== 'undefined')      ? STAMP_WISNULIB      : '❌ TIDAK TERPUSH',
    angulaCore:    (typeof STAMP_ANGULACORE !== 'undefined')    ? STAMP_ANGULACORE    : '❌ TIDAK TERPUSH',
    dashboard:     (typeof STAMP_DASHBOARD !== 'undefined')     ? STAMP_DASHBOARD     : '❌ TIDAK TERPUSH',
    arundaModules: (typeof STAMP_ARUNDAMODULES !== 'undefined') ? STAMP_ARUNDAMODULES : '❌ TIDAK TERPUSH',
    backup:        (typeof STAMP_BACKUP !== 'undefined')        ? STAMP_BACKUP        : '❌ TIDAK TERPUSH'
  };
}