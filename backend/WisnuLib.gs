/**
 * WISNULIB — Folder management untuk ARTHA v.2
 * Port dari ANGULA (WisnuLib.js)
 * 
 * ════════════════════════════════════════════════════════════
 * LOG KEGIATAN
 * ════════════════════════════════════════════════════════════
 * v3.0 (17/12/2026) M2.3: Port dari ANGULA
 *        - wisnuEnsureParentFolder()
 *        - wisnuEnsureSubFolder()
 *        - wisnuEnsureAppFolder()
 *        - wisnuFolderAktif()
 * ════════════════════════════════════════════════════════════
 */
const STAMP_WISNULIB = 'WISNULIB v3.0 · 17-12-2026';

const WISNU_PARENT_NAME = '💝_WISNU_untuk_GURU_INDONESIA';
const WISNU_PARENT_PROP = 'WISNU_PARENT_FOLDER_ID';

/** Cek folder aktif by ID. */
function wisnuFolderAktif(id) {
  if (!id) return null;
  try {
    const f = DriveApp.getFolderById(id);
    return f.isTrashed() ? null : f;
  } catch (e) {
    return null;
  }
}

/** Folder induk: cek ID tersimpan -> cari di My Drive -> cari milik sendiri -> buat baru. */
function wisnuEnsureParentFolder() {
  const props = PropertiesService.getUserProperties();
  const tersimpan = wisnuFolderAktif(props.getProperty(WISNU_PARENT_PROP));
  if (tersimpan) return tersimpan;
  
  let folder = null;
  const diRoot = DriveApp.getRootFolder().getFoldersByName(WISNU_PARENT_NAME);
  if (diRoot.hasNext()) folder = diRoot.next();
  
  if (!folder) {
    const saya = String(Session.getEffectiveUser().getEmail() || '').toLowerCase();
    const semua = DriveApp.getFoldersByName(WISNU_PARENT_NAME);
    while (semua.hasNext()) {
      const f = semua.next();
      let pemilik = '';
      try { pemilik = String(f.getOwner().getEmail() || '').toLowerCase(); } catch (e) { /* pemilik tidak terbaca (Shared Drive): lewati file */ }
      if (!f.isTrashed() && pemilik && pemilik === saya) { folder = f; break; }
    }
  }
  
  if (!folder) folder = DriveApp.createFolder(WISNU_PARENT_NAME);
  props.setProperty(WISNU_PARENT_PROP, folder.getId());
  return folder;
}

/** Subfolder langsung di dalam `parent`; dibuat jika belum ada. */
function wisnuEnsureSubFolder(parent, nama) {
  const it = parent.getFoldersByName(nama);
  return it.hasNext() ? it.next() : parent.createFolder(nama);
}

/** Folder aplikasi di bawah folder induk. */
function wisnuEnsureAppFolder(namaApp) {
  return wisnuEnsureSubFolder(wisnuEnsureParentFolder(), namaApp);
}