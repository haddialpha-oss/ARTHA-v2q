        const baru = ss.insertSheet(nm);
        baru.getRange(1, 1, 1, hdrNew.length).setValues([hdrNew]);
        Logger.log('✅ ' + nm + ': sheet baru fase-based dibuat.');
      }
    } catch (e) { Logger.log('⚠ migrasi ' + nm + ' gagal: ' + e.message); }
  });
  _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_ATP, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID', 'ATPJson', 'UpdatedAt', 'Fase', 'SekolahID'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROTA, [
    'ID', 'KelasID', 'TahunAjaran', 'KurikulerID', 'ProtaJson', 'UpdatedAt', 'Fase', 'SekolahID'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROMES, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID', 'PromesJson', 'UpdatedAt', 'SekolahID'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.KKTP_PER_TP, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID', 'TP_ID', 'KKTP', 'UpdatedAt', 'Fase', 'IntervalJson', 'SekolahID'
  ]);

  // ===== MULTI-SEKOLAH: tambah kolom SekolahID ke semua sheet multi-sekolah =====
  _addSekolahIDCols_(ss);
  _autoMigrasiSekolahID_(ss);

  try {
    CacheService.getUserCache().put(schemaKey, '1', 21600);
  } catch (e) { Logger.log('⚠ cache skema: ' + e.message); }
  } finally {
    globalThis.__ARTHA_INIT__ = false;
  }
}

function readSheetObjects_(ss, sheetName, headers) {
  const sh = _getOrCreateSheet_(ss, sheetName, headers);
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
  } catch (e) { Logger.log('⚠ hapus media lama: ' + e.message); }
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
  // Proyeksi baris sekolah aktif ke keys profil sekolah (satu sumber kebenaran: sheet Sekolah).
  const st = _applySekolahAktifSync_(ss, getSettingsMap_(ss));
  return hydrateSettingsMedia_(st);
}

function saveSettings(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const current = getSettingsMap_(ss);
    // Data sekolah dikelola lewat sheet Sekolah (laman Profil Sekolah); periode lewat menu Tahun Ajaran.
    const allowedKeys = [
      'NamaGuru', 'NIP', 'NUPTK', 'JenisKelaminGuru', 'Penugasan',
      'EmailGuru', 'NoHPGuru', 'Sosmed',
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

/* ================= KURIKULER & MASTER MAPEL (M3.4) ================= */
/** Naikkan angka ini bila daftar getDefaultMapelList_() berubah → semua guru ikut ter-update otomatis. */
const MAPEL_SEED_VERSION_ = 1;

/*
 * Database mapel dari ARUNDA (lebih lengkap, mencakup SLB)
 * Struktur kurikuler dari ANGULA (Fase, Tingkat, JP, KKTP)
 */

/** Database mapel fresh ARTHA (bukan dari ARUNDA). Dipakai untuk seed awal. */
function getDefaultMapelList_() {
  return [
    // === AGAMA & BUDI PEKERTI ===
    'Pendidikan Agama Islam dan Budi Pekerti',
    'Pendidikan Agama Kristen dan Budi Pekerti',
    'Pendidikan Agama Katolik dan Budi Pekerti',
    'Pendidikan Agama Buddha dan Budi Pekerti',
    'Pendidikan Agama Hindu dan Budi Pekerti',
    'Pendidikan Agama Konghucu dan Budi Pekerti',
    'Pendidikan Agama dan Budi Pekerti',
    'Pendidikan Pancasila',
    'Bahasa Indonesia',
    'Matematika',
    'Matematika (Wajib)',
    'Ilmu Pengetahuan Alam dan Sosial',
    'Ilmu Pengetahuan Alam',
    'Ilmu Pengetahuan Sosial',
    'Ilmu Pengetahuan Alam (Fisika, Kimia, Biologi)',
    'Ilmu Pengetahuan Sosial (Sosiologi, Ekonomi, Sejarah, Geografi)',
    'Bahasa Inggris',
    'Pendidikan Jasmani Olahraga dan Kesehatan',
    'Sejarah',
    'Sejarah (Wajib)',
    'Sejarah Tingkat Lanjut',
    'Informatika',
    // === SENI & BUDAYA ===
    'Seni dan Budaya',
    'Seni Musik',
    'Seni Rupa',
    'Seni Teater',
    'Seni Tari',
    'Seni dan Budaya: Seni Musik',
    'Seni dan Budaya: Seni Rupa',
    'Seni dan Budaya: Seni Teater',
    'Seni dan Budaya: Seni Tari',
    // === PRAKARYA ===
    'Prakarya Budi Daya',
    'Prakarya Kerajinan',
    'Prakarya Rekayasa',
    'Prakarya Pengolahan',
    'Prakarya (pilih salah satu cabang: Rekayasa/Kerajinan/Budidaya/Pengolahan)',
    'Prakarya dan Kewirausahaan (budi daya, kerajinan, rekayasa, atau pengolahan)',
    // === LANJUTAN / PEMINATAN ===
    'Koding dan Kecerdasan Artifisial',
    'Koding dan Kecerdasan Artifisial (pilihan)',
    'Matematika Tingkat Lanjut',
    'Fisika',
    'Kimia',
    'Biologi',
    'Geografi',
    'Sosiologi',
    'Ekonomi',
    'Antropologi',
    'Bahasa Indonesia Tingkat Lanjut',
    'Bahasa Inggris Tingkat Lanjut',
    'Bahasa Arab',
    'Bahasa Jepang',
    'Bahasa Jerman',
    'Bahasa Korea',
    'Bahasa Mandarin',
    'Bahasa Prancis',
    // === KELOMPOK PEMINATAN SMA ===
    'Mata Pelajaran Peminatan / Pendalaman (pilih satu kelompok saja)',
    'Kelompok MIPA (Matematika Lanjut, Fisika, Kimia, Biologi)',
    'Kelompok IPS (Ekonomi, Geografi, Sosiologi, Antropologi)',
    'Kelompok Bahasa & Budaya (Bahasa & Sastra Indonesia Lanjut, Bahasa & Sastra Inggris, Bahasa Asing Lain, Antropologi)',
    // === SMK ===
    'Konsentrasi Keahlian',
    'Kreativitas, Inovasi, dan Kewirausahaan',
    'Mata Pelajaran Pilihan',
    'Praktik Kerja Lapangan',
    // === MUATAN LOKAL & KHUSUS ===
    'Muatan Lokal (pilihan)',
    'Muatan Lokal: Keminangkabauan',
    'Program Kebutuhan Khusus',
    'Pengembangan orientasi, mobilitas, sosial, dan komunikasi (penyandang disabilitas netra)',
    'Pengembangan komunikasi, persepsi bunyi, dan irama (penyandang disabilitas rungu)',
    'Pengembangan diri (penyandang disabilitas intelektual)',
    'Pengembangan diri dan pengembangan gerak (penyandang disabilitas fisik)',
    'Pengembangan komunikasi, interaksi sosial, dan perilaku (penyandang disabilitas mental)',
    // === KELOMPOK KETERAMPILAN SMK ===
    'Kelompok Keterampilan',
    'Kelompok Keterampilan: Tata Busana',
    'Kelompok Keterampilan: Tata Boga',
    'Kelompok Keterampilan: Tata Kecantikan',
    'Kelompok Keterampilan: Tata Gerha',
    'Kelompok Keterampilan: Teknologi Informasi Komunikasi',
    'Kelompok Keterampilan: Perbengkelan Sepeda Motor',
    'Kelompok Keterampilan: Cetak Saring/Sablon',
    'Kelompok Keterampilan: Seni Membatik',
    'Kelompok Keterampilan: Suvenir',
    'Kelompok Keterampilan: Budidaya Tanaman Hortikultura',
    'Kelompok Keterampilan: Pijat/Akupresur',
    'Kelompok Keterampilan: Teknik Penyiaran Radio',
    'Kelompok Keterampilan: Seni Musik',
    'Kelompok Keterampilan: Fotografi',
    'Kelompok Keterampilan: Desain Grafis',
    'Kelompok Keterampilan: Seni Tari',
    'Kelompok Keterampilan: Seni Lukis',
    'Kelompok Keterampilan: Elektronika Alat Rumah Tangga',
    'Kelompok Keterampilan: Budidaya Perikanan',
    'Kelompok Keterampilan: Budidaya Peternakan',
    'Kelompok Keterampilan: Koding dan Kecerdasan Artifisial'
  ];
}

/** Ambil daftar kurikuler untuk rombel tertentu */
function getKurikulerData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  const items = getKurikulerItemsMapped_(ss, rombelList);
  const masterMapel = getMasterMapelList_(ss);
  return {
    success: true,
    items: items,
    masterMapel: masterMapel,
    rombelList: rombelList
  };
}

/** Simpan kurikuler baru atau update */
function saveKurikuler(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'Jenis', 'Fase', 'Tingkat', 'NamaKurikuler', 'Kode',
      'GuruMapel', 'AlokasiIntra', 'AlokasiKoku', 'TotalJP', 'KKTP',
      'RombelTerkait', 'Kelompok', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KURIKULER, headers);
    const nCol = Math.max(sh.getLastColumn(), headers.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const kelIdx = hdrs.indexOf('Kelompok');
    const current = getKurikulerItemsMapped_(ss);
    const id = String(payload.id || '').trim() || ('KRK-' + Date.now());
    const idx = current.findIndex(x => x.id === id);
    const rawExisting = readSheetObjects_(ss, SHEET_NAMES.KURIKULER).find(x => String(x.ID || '') === id);
    const sekolahId = String((rawExisting && rawExisting.SekolahID) || payload.sekolahId || _sekolahAktif_(ss)).trim();
    const intra = Number(payload.alokasiIntra || 0);
    const koku = Number(payload.alokasiKoku || 0);
    let kelompokVal = '';
    if (payload.kelompok !== undefined) {
      kelompokVal = String(payload.kelompok || '').trim().toUpperCase();
    } else if (idx >= 0 && kelIdx >= 0) {
      const row = _findRowById_(sh, id);
      if (row > 0) kelompokVal = String(sh.getRange(row, kelIdx + 1).getValue() || '').trim().toUpperCase();
    }
    const rowObj = {
      ID: id,
      SekolahID: sekolahId,
      Jenis: String(payload.jenis || 'Intrakurikuler').trim(),
      Fase: String(payload.fase || '').trim(),
      Tingkat: String(payload.tingkat || '').trim(),
      NamaKurikuler: String(payload.namaKurikuler || '').trim(),
