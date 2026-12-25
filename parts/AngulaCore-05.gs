  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return [];
  const lastCol = sh.getLastColumn();
  const hdrs = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  const data = sh.getRange(2, 1, lastRow - 1, lastCol).getValues();
  return data
    .filter(row => row.some(cell => String(cell || '').trim() !== ''))
    .map(row => {
      const obj = {};
      hdrs.forEach((h, idx) => {
        if (!h) return;
        let v = row[idx];
        if (Object.prototype.toString.call(v) === '[object Date]') {
          v = isNaN(v.getTime()) ? '' : Utilities.formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd');
        }
        obj[h] = v === undefined || v === null ? '' : v;
      });
      return obj;
    });
}

function getSettingsMap_(ss) {
  const sh = _getOrCreateSheet_(ss, SHEET_NAMES.SETTINGS, ['Key', 'Value']);
  const map = {};
  if (sh.getLastRow() > 1) {
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
    rows.forEach(r => {
      const k = String(r[0] || '').trim();
      if (k) map[k] = r[1] === undefined || r[1] === null ? '' : String(r[1]);
    });
  }
  return map;
}

function saveSettingsMap_(ss, map) {
  const sh = _getOrCreateSheet_(ss, SHEET_NAMES.SETTINGS, ['Key', 'Value']);
  const keys = Object.keys(map);
  const rows = keys.map(k => {
    let v = map[k] === undefined || map[k] === null ? '' : String(map[k]);
    if (v.length > 45000 || v.indexOf('data:') === 0) v = '';
    return [k, v];
  });
  const oldLast = sh.getLastRow();
  if (rows.length > 0) {
    sh.getRange(2, 1, rows.length, 2).setValues(rows);
  }
  if (oldLast > rows.length + 1) {
    sh.getRange(rows.length + 2, 1, oldLast - rows.length - 1, 2).clearContent();
  }
}

function formatDateYMD_(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  return s;
}

function deleteDriveFileSafe_(fileId) {
  if (!fileId) return;
  try {
    DriveApp.getFileById(fileId).setTrashed(true);
  } catch (e) {}
}

function saveBase64Media_(ss, prefix, fileName, mimeType, dataBase64, oldFileId) {
  // Strip prefix data URL + whitespace: yang di-decode harus base64 murni
  const raw = String(dataBase64 || '')
    .replace(/^data:[^;]+;base64,/, '')
    .replace(/\s+/g, '');
  if (!raw) throw new Error('File kosong.');
  const bytes = Utilities.base64Decode(raw);

  const ext = (mimeType && mimeType.indexOf('png') !== -1) ? '.png'
    : (mimeType && mimeType.indexOf('webp') !== -1) ? '.webp' : '.jpg';
  const cleanName = prefix + '_' + Date.now() + ext;
  const blob = Utilities.newBlob(bytes, mimeType || 'image/png', cleanName);
  const file = getOrCreateDriveFolder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  if (oldFileId) deleteDriveFileSafe_(oldFileId);

  const fileId = file.getId();
  return {
    fileId: fileId,
    url: 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w400'
  };
}

/* ================= PROFIL SEKOLAH & GURU (port dari ANGULA) ================= */
const MEDIA_TARGETS_ = {
  logo:        { id: 'LogoFileId',        url: 'LogoUrl',        mime: 'image/png'  },
  logoDinas:   { id: 'LogoDinasFileId',   url: 'LogoDinasUrl',   mime: 'image/png'  },
  logoTutWuri: { id: 'LogoTutWuriFileId', url: 'LogoTutWuriUrl', mime: 'image/png'  },
  fotoGuru:    { id: 'FotoGuruFileId',    url: 'FotoGuruUrl',    mime: 'image/jpeg' },
  ttdGuru:     { id: 'TtdGuruFileId',     url: 'TtdGuruUrl',     mime: 'image/png'  }
};
const ARTHA_MEDIA_FOLDER_PROP_ = 'ARTHA_MEDIA_FOLDER_ID';
const MEDIA_FOLDER_NAME_ = 'Folder foto';

function getOrCreateDriveFolder_() {
  const props = PropertiesService.getUserProperties();
  const tersimpan = wisnuFolderAktif(props.getProperty(ARTHA_MEDIA_FOLDER_PROP_));
  if (tersimpan) return tersimpan;
  const folder = wisnuEnsureSubFolder(_getAppFolder_(), MEDIA_FOLDER_NAME_);
  props.setProperty(ARTHA_MEDIA_FOLDER_PROP_, folder.getId());
  return folder;
}

function hydrateSettingsMedia_(settings) {
  Object.keys(MEDIA_TARGETS_).forEach(t => {
    const m = MEDIA_TARGETS_[t];
    if (settings[m.id]) {
      const u = driveFileToDataUrl_(settings[m.id], m.mime);
      if (u) settings[m.url] = u;
    }
  });
  return settings;
}

function getProfilSettings() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return hydrateSettingsMedia_(getSettingsMap_(ss));
}

function saveSettings(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const current = getSettingsMap_(ss);
    const allowedKeys = [
      'NamaSekolah', 'NPSN', 'NSS', 'Jenjang', 'JenisSekolah',
      'AlamatSekolah', 'Desa', 'Kecamatan', 'Kabupaten', 'Provinsi',
      'KodePos', 'EmailSekolah', 'NamaKepsek', 'NIPKepsek',
      'NamaGuru', 'NIP', 'NUPTK', 'JenisKelaminGuru', 'Penugasan',
      'EmailGuru', 'NoHPGuru', 'Sosmed', 'TahunAjaranAktif', 'SemesterAktif',
      'KelasAktif', 'TempatTTD', 'TanggalTTD'
    ];
    allowedKeys.forEach(k => {
      if (payload && Object.prototype.hasOwnProperty.call(payload, k)) {
        current[k] = String(payload[k] || '').trim();
      }
    });
    saveSettingsMap_(ss, current);
    return hydrateSettingsMedia_(current);
  });
}

function uploadFile(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const current = getSettingsMap_(ss);
    const m = MEDIA_TARGETS_[payload && payload.target];
    if (!m) throw new Error('Target unggahan tidak valid.');
    if (!payload.dataBase64) throw new Error('File kosong.');
    const saved = saveBase64Media_(ss, payload.target, payload.fileName,
      payload.mimeType, payload.dataBase64, current[m.id]);
    current[m.id] = saved.fileId;
    current[m.url] = '';
    saveSettingsMap_(ss, current);
    return { url: saved.url, fileId: saved.fileId };
  });
}

function hapusFile(target) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const current = getSettingsMap_(ss);
    const m = MEDIA_TARGETS_[target];
    if (m) {
      deleteDriveFileSafe_(current[m.id]);
      current[m.id] = '';
      current[m.url] = '';
    }
    saveSettingsMap_(ss, current);
    return hydrateSettingsMedia_(current);
  });
}

function driveFileToDataUrl_(fileId, fallbackMime) {
  if (!fileId) return '';
  try {
    const file = DriveApp.getFileById(fileId);
    const blob = file.getBlob();
    const mime = blob.getContentType() || fallbackMime || 'image/png';
    return 'data:' + mime + ';base64,' + Utilities.base64Encode(blob.getBytes());
  } catch (e) {
    return '';
  }
}
