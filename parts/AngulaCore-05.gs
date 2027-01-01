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
    const rowNoKur = _findRowById_(sh, id);
    _writeRowObjByHeader_(sh, rowNoKur > 1 ? rowNoKur : 0, rowObj, headers);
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
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KURIKULER));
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
      sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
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
      catatan: String(r.Catatan || '')
    };
  });
}

/** Helper: mapping master mapel */
function getMasterMapelList_(ss) {
  const rows = readSheetObjects_(ss, SHEET_NAMES.MASTER_MAPEL);
  return rows.map(r => ({
    id: String(r.ID || ''),
    namaMapel: String(r.NamaMapel || ''),
    kategori: String(r.Kategori || 'Standar'),
    sumber: String(r.Sumber || 'Sistem')
  }));
}


/* ================= KELENGKAPAN KURIKULER (M3.5) ================= */
/*
 * Port dari ANGULA: TP Intra, DPL Koku, Kompetensi Ekskul
 * Setiap fungsi menerima payload per (kelasId + tahunAjaran + semester)
 * dan menulis hanya baris periode itu (baris lain tidak disentuh).
 */

function getTPListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.TP_INTRA));
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    kurikulerId: String(r.KurikulerID || ''),
    kodeTP: String(r.KodeTP || ''),
    deskripsiTP: String(r.DeskripsiTP || ''),
    urutan: Number(r.Urutan || 0)
  }));
}

function getDPLListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.DPL_KOKU));
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    dplItems: parseJsonSafe_(r.DplJson, [])
  }));
}

function getEkskulKompListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KOMP_EKSKUL));
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    namaEkskul: String(r.NamaEkskul || ''),
    kompetensiList: parseJsonSafe_(r.KompetensiJson, [])
  }));
}

function getKelengkapanKurikulerData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: rombelList,
    kurikulerItems: getKurikulerItemsMapped_(ss, rombelList),
    tpList: getTPListMapped_(ss),
    dplList: getDPLListMapped_(ss),
    ekskulKompList: getEkskulKompListMapped_(ss)
  };
}

function parseJsonSafe_(str, fallback) {
  if (!str) return fallback;
  try { return JSON.parse(String(str)); } catch (e) { return fallback; }
}

/**
 * Simpan TP satu periode (kelas + TA + semester).
 * Baris yang isinya sama dibiarkan, baris yang berubah ditimpa,
 * baris baru di-append, baris periode yang tidak lagi dikirim dihapus.
 */
function saveTPIntrakurikuler(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sekolahId = _sekolahAktif_(ss);
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID',
      'KodeTP', 'DeskripsiTP', 'Urutan', 'UpdatedAt', 'SekolahID'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TP_INTRA, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = n => hdrs.indexOf(n);
    const iId = col('ID'), iKelas = col('KelasID'), iTa = col('TahunAjaran'), iSem = col('Semester');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const items = Array.isArray(payload.items) ? payload.items : [];
    const nowIso = new Date().toISOString();

    const lastRow = sh.getLastRow();
    const periodeRows = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, hdrs.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[iKelas]) !== kelasId) return;
        if (String(row[iTa]) !== tahunAjaran) return;
        if (String(row[iSem]) !== semester) return;
        periodeRows[String(row[iId])] = { row: i + 2, values: row };
      });
    }

    const dipakai = {};
    const tambahan = [];
    items.forEach((it, i) => {
      const id = String(it.id || '').trim() || ('TP-' + Date.now() + '-' + i);
      const rowObj = {
        ID: id,
        KelasID: kelasId,
        TahunAjaran: tahunAjaran,
        Semester: semester,
        KurikulerID: String(it.kurikulerId || '').trim(),
        KodeTP: String(it.kodeTP || ('TP-' + (i + 1))).trim(),
        DeskripsiTP: String(it.deskripsiTP || '').trim(),
        Urutan: Number(it.urutan || (i + 1)),
        UpdatedAt: nowIso,
        SekolahID: sekolahId
