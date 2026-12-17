/**
 * ARTHA v.2 — Backend (Milestone 1: fondasi multi-tenant)
 * All-Round Teacher's Assistant
 * Memuliakan Guru, Mencerdaskan Generasi
 *
 * File ini MANDIRI: tidak memanggil fungsi dari file lain.
 */

const APP_NAME = 'ARTHA v.2';
const PARENT_FOLDER_NAME = '💝_WISNU_untuk_GURU_INDONESIA';
const APP_FOLDER_NAME = 'ARTHA';
const DB_NAME = 'Artha_database';

/** Serve halaman utama. */
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle(APP_NAME + ' | Memuliakan Guru, Mencerdaskan Generasi')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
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