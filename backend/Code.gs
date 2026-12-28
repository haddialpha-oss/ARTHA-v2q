/**
 * ARTHA v.2 â€” Code.gs (inti: doGet+favicon, setup, helper, getBuildInfo)
 * â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
 * LOG (3 entri terakhir; riwayat lengkap: git log)
 * v5.6.5 28-12-2026: saveSekolah merge-preserving (logo/field lama tak terhapus) + logo URL lh3 + brand sidebar logo + kolom Logo tabel.
 * v5.6.4 28-12-2026: FIX global border form/modal (--border didefinisikan di :root; akar = blok .form-input v5.5.5 memakai var tak terdefinisi) + view gambar TTD 2:1 (dashed revert).
 * v5.6.3 28-12-2026: Profil Guru — hide banner Status Periode + preview TTD 2:1 (polish runtime).
 * v5.6.2 28-12-2026: tabel pemilih sekolah + border + icon building.
 * v5.4.46 27-12-2026: paralel pindah ke Data Kurikuler (blok kpar* mandiri + RPC getParalelContext) + ikon sidebar unik.
 * v5.4.45 27-12-2026: FIX — ambilTPDariAnalisis generate KodeTP (TP-NoElemen.No) bila PerencanaanTP kosong; kode manual tidak ditimpa.
 * v5.4.44 27-12-2026: tulis ke semua header /kode/i.
 * v5.4.43 27-12-2026: semester halaman + tulis langsung sheet.
 * v5.4.42 27-12-2026: mapping multi-field (diganti solusi server-side).
 * v5.4.41 27-12-2026: ambilTPDariAnalisis read-only (return rows); penulisan lewat saveTPIntrakurikuler lama.
 * v5.4.40 27-12-2026: tulis blok utuh (masih kena izin).
 * v5.4.39 27-12-2026: ambilTPDariAnalisis — hapus batch (no deleteRow-loop), tulis sekali, label langkah di pesan error.
 * v5.4.38 26-12-2026: ambilTPDariAnalisis — ATP per mapel (bila valid) + fallback split TP (tingkat, urutTP, separuh GANJIL); toast tanpa dobel "Error:".
 * v5.4.37 26-12-2026: FIX R4.5 — PerencanaanATP header-safe (bug kolom bergeser), ambilTPDariAnalisis via ID-prefix + error bertahap, tombol Ambil↔Simpan ditukar.
 * v5.4.36 26-12-2026: R4.5 — ambilTPDariAnalisis (per-rombel, via ATP tingkat+semester) + tombol di Kelengkapan Intrakurikuler.
 * v5.4.35 26-12-2026: R4.5 RPC sinkronTPKeKelengkapan (fase->rombel TP) + menu Kelengkapan ke PERENCANAAN.
 * v5.4.34 26-12-2026: FIX — saveKKTP filter terima skala per TP; rencSkalaSimpan reset skala custom semua TP ke default.
 * v5.4.33 26-12-2026: KKTP No|Elemen, interval ramping, min-otomatis.
 * v5.4.32 26-12-2026: KKTP interval per TP + header teks deskripsi.
 * v5.4.31 26-12-2026: KKTP rowspan + IntervalJson + ikon target.
 * v5.4.30 26-12-2026: R4.4 KKTP dual-mode awal.
 * v5.4.26 26-12-2026: prmAuto sinkron minggu ATP (regresi: kolom 0 sebelum Auto).
 * v5.4.23 25-12-2026: Prota card alokasi otomatis + editable + Hitung Ulang.
 */
const STAMP_CODE = 'CODE v5.6.5 · 28-12-2026';

const APP_NAME = 'ARTHA v.2';
const PARENT_FOLDER_NAME = 'ðŸ’_WISNU_untuk_GURU_INDONESIA';
const APP_FOLDER_NAME = 'ARTHA';
const DB_NAME = 'Artha_database';

// Sheet names (shared across all modules)
const SHEET_NAMES = {
  SETTINGS: 'Settings',
  SEKOLAH: 'Sekolah',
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
  RAPOR_MURID: 'RaporMurid',
  MAPEL_MURID: 'MapelMurid',
  PERENCANAAN_CP: 'PerencanaanCP',
  PERENCANAAN_TP: 'PerencanaanTP',
  PERENCANAAN_ATP: 'PerencanaanATP',
  PERENCANAAN_PROTA: 'PerencanaanProta',
  PERENCANAAN_PROMES: 'PerencanaanPromes',
  KKTP_PER_TP: 'KKTPPerTP'
};

/**
 * Favicon: logo sekolah. Setelah folder REFERENSI_ARTHA ter-push ke GitHub,
 * ganti baris pertama dengan URL ARTHA (komentar sudah disediakan).
 */
const FAVICON_URL_ = 'https://raw.githubusercontent.com/haddialpha-oss/ARTHA-v2q/main/REFERENSI_ARTHA/ARTHA_logo.png';
const FAVICON_FALLBACK_ = 'https://raw.githubusercontent.com/haddialpha-oss/angula-assets/main/logo.png';

function doGet() {
  const out = HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('ARTHA v.2 | Memuliakan Guru, Mencerdaskan Generasi')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  // GAS tidak bisa cek HTTP 404 secara murah di sini: pakai fallback statis.
  // Setelah REFERENSI_ARTHA/logo.png ter-push, tukar nilai di bawah bila perlu.
  const url = FAVICON_URL_;
  try { out.setFaviconUrl(url); }
  catch (e) {
    try { out.setFaviconUrl(FAVICON_FALLBACK_); } catch (e2) {}
    Logger.log('Favicon gagal: ' + e.message);
  }
  return out;
}

/** Helper: include file HTML dengan cache untuk mengurangi evaluasi template per page load. */
function include(filename) {
  const cache = CacheService.getScriptCache();
  const key = 'ARTHA_INC_v2_' + filename;
  let html = cache.get(key);
  if (!html) {
    html = HtmlService.createTemplateFromFile(filename).evaluate().getContent();
    cache.put(key, html, 3600);
  }
  return html;
}

/** Helper: cari subfolder dengan nama tsb, buat jika belum ada. */
function _ensureFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

/** Helper: pastikan folder ðŸ’_WISNU.../ARTHA ada di Drive guru ini. */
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
 * DIAGNOSTIK â€” laporkan versi tiap file backend yang TERPASANG di GAS.
 * Panggil dari Console browser:
 *   google.script.run.withSuccessHandler(console.log).getBuildInfo();
 */
function getBuildInfo() {
  return {
    app: APP_NAME,
    dicekPada: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss'),
    code:          (typeof STAMP_CODE !== 'undefined')          ? STAMP_CODE          : 'âŒ TIDAK TERPUSH',
    wisnuLib:      (typeof STAMP_WISNULIB !== 'undefined')      ? STAMP_WISNULIB      : 'âŒ TIDAK TERPUSH',
    angulaCore:    (typeof STAMP_ANGULACORE !== 'undefined')    ? STAMP_ANGULACORE    : 'âŒ TIDAK TERPUSH',
    dashboard:     (typeof STAMP_DASHBOARD !== 'undefined')     ? STAMP_DASHBOARD     : 'âŒ TIDAK TERPUSH',
    arundaModules: (typeof STAMP_ARUNDAMODULES !== 'undefined') ? STAMP_ARUNDAMODULES : 'âŒ TIDAK TERPUSH',
    backup:        (typeof STAMP_BACKUP !== 'undefined')        ? STAMP_BACKUP        : 'âŒ TIDAK TERPUSH'
  };
}
