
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
      'ID', 'Jenis', 'Fase', 'Tingkat', 'NamaKurikuler', 'Kode',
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
      Jenis: String(payload.jenis || 'Intrakurikuler').trim(),
      Fase: String(payload.fase || '').trim(),
      Tingkat: String(payload.tingkat || '').trim(),
      NamaKurikuler: String(payload.namaKurikuler || '').trim(),
      Kode: String(payload.kode || '').trim(),
      GuruMapel: String(payload.guruMapel || '').trim(),
      AlokasiIntra: intra,
      AlokasiKoku: koku,
      TotalJP: intra + koku,
      KKTP: String(payload.kktp || '').trim(),
      RombelTerkait: String(payload.rombelTerkait || '').trim(),
      Kelompok: kelompokVal,
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };
    if (idx >= 0) {
      sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => rowObj[h])]);
    } else {
      sh.appendRow(headers.map(h => rowObj[h]));
    }
    return { items: getKurikulerItemsMapped_(ss), masterMapel: getMasterMapelList_(ss) };
  });
}

/** Hapus kurikuler */
function deleteKurikuler(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'Jenis', 'Fase', 'Tingkat', 'NamaKurikuler', 'Kode',
      'GuruMapel', 'AlokasiIntra', 'AlokasiKoku', 'TotalJP', 'KKTP',
      'RombelTerkait', 'Kelompok', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KURIKULER, headers);
    const row = _findRowById_(sh, id);
    if (row > 1) sh.deleteRow(row);
    return {
      success: true,
      items: getKurikulerItemsMapped_(ss)
    };
  });
}

/** Tambah mapel baru ke database master */
function addMasterMapel(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'NamaMapel', 'Kategori', 'Sumber'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, headers);
    const namaMapel = String(payload.namaMapel || '').trim();
    if (!namaMapel) throw new Error('Nama mata pelajaran wajib diisi.');
    const existing = getMasterMapelList_(ss);
    const dup = existing.find(m => m.namaMapel.toLowerCase() === namaMapel.toLowerCase());
    if (!dup) {
      sh.appendRow([
        'MP-CST-' + Date.now(),
        namaMapel,
        String(payload.kategori || 'Muatan Lokal').trim(),
        'Custom'
      ]);
    }
    return {
      success: true,
      masterMapel: getMasterMapelList_(ss)
    };
  });
}

/** Hapus mapel custom dari database master */
function deleteMasterMapel(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'NamaMapel', 'Kategori', 'Sumber'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, headers);
    const item = getMasterMapelList_(ss).find(m => m.id === id);
    if (item && item.sumber === 'Custom') {
      const row = _findRowById_(sh, id);
      if (row > 1) sh.deleteRow(row);
    }
    return {
      success: true,
      masterMapel: getMasterMapelList_(ss)
    };
  });
}

/** Helper: mapping kurikuler dengan rombel */
function getKurikulerItemsMapped_(ss, rombelList) {
  const rombels = rombelList || getRombelList();
  const rows = readSheetObjects_(ss, SHEET_NAMES.KURIKULER);
  return rows.map(r => {
    const fase = String(r.Fase || '');
    const tingkat = String(r.Tingkat || '');
    let rombelTerkait = String(r.RombelTerkait || '');
    if (!rombelTerkait && (fase || tingkat)) {
      const fNorm = fase.trim().toLowerCase();
      const tNorm = tingkat.trim().toLowerCase();
      rombelTerkait = rombels
        .filter(rm => {
          const rf = String(rm.fase || '').trim().toLowerCase();
          const rt = String(rm.tingkat || '').trim().toLowerCase();
          if (fNorm && tNorm) return rf === fNorm && rt === tNorm;
          if (tNorm) return rt === tNorm;
          return rf === fNorm;
        })
        .map(rm => rm.namaKelas)
        .join(', ');
    }
    const intra = Number(r.AlokasiIntra || 0);
    const koku = Number(r.AlokasiKoku || 0);
    const totalJP = r.TotalJP !== '' && r.TotalJP !== undefined ? Number(r.TotalJP) : (intra + koku);
    return {
      id: String(r.ID || ''),
      jenis: String(r.Jenis || 'Intrakurikuler'),
      fase: fase,
      tingkat: tingkat,
      namaKurikuler: String(r.NamaKurikuler || ''),
      kode: String(r.Kode || ''),
      guruMapel: String(r.GuruMapel || ''),
      alokasiIntra: intra,
      alokasiKoku: koku,
      totalJP: totalJP,
      kktp: String(r.KKTP || ''),
      rombelTerkait: rombelTerkait,
      kelompok: String(r.Kelompok || ''),
