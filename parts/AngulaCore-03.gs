      ]);
    }
    
    return {
      success: true,
      muridList: getMuridListMapped_(ss),
      riwayatList: getRiwayatMuridMapped_(ss)
    };
  });
}

function mutasiMurid(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'NamaPesertaDidik', 'NIPD', 'NISN', 'JenisKelamin', 'Agama',
      'TempatLahir', 'TanggalLahir', 'JenisKebutuhanKhusus', 'PendidikanSebelumnya',
      'AlamatPesertaDidik', 'KelasID', 'StatusMurid', 'TahunAjaran', 'Semester',
      'NamaAyah', 'PekerjaanAyah', 'NoHPAyah', 'NamaIbu', 'PekerjaanIbu', 'NoHPIbu',
      'AlamatOrangTua', 'NamaWali', 'PekerjaanWali', 'NoHPWali', 'AlamatWali',
      'FotoUrl', 'FotoFileId', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MURID, headers);
    const currentList = getMuridListMapped_(ss, true);
    const idx = currentList.findIndex(x => x.id === payload.muridId);
    if (idx < 0) throw new Error('Data murid tidak ditemukan.');
    
    const m = currentList[idx];
    const statusBaru = String(payload.statusMurid || m.statusMurid || 'Aktif').trim();
    const targetKelasId = statusBaru === 'Aktif' ? String(payload.targetKelasId || m.kelasId || '').trim() : '';
    const rombels = getRombelList();
    const rm = rombels.find(r => r.id === targetKelasId);
    
    const rowObj = {
      ID: m.id,
      NamaPesertaDidik: m.namaPesertaDidik,
      NIPD: m.nipd,
      NISN: m.nisn,
      JenisKelamin: m.jenisKelamin,
      Agama: m.agama,
      TempatLahir: m.tempatLahir,
      TanggalLahir: m.tanggalLahir,
      JenisKebutuhanKhusus: m.jenisKebutuhanKhusus,
      PendidikanSebelumnya: m.pendidikanSebelumnya,
      AlamatPesertaDidik: m.alamatPesertaDidik,
      KelasID: targetKelasId,
      StatusMurid: statusBaru,
      TahunAjaran: String(payload.tahunAjaran || m.tahunAjaran || '').trim(),
      Semester: String(payload.semester || m.semester || 'Ganjil').trim(),
      NamaAyah: m.namaAyah,
      PekerjaanAyah: m.pekerjaanAyah,
      NoHPAyah: m.noHPAyah,
      NamaIbu: m.namaIbu,
      PekerjaanIbu: m.pekerjaanIbu,
      NoHPIbu: m.noHPIbu,
      AlamatOrangTua: m.alamatOrangTua,
      NamaWali: m.namaWali,
      PekerjaanWali: m.pekerjaanWali,
      NoHPWali: m.noHPWali,
      AlamatWali: m.alamatWali,
      FotoUrl: '',
      FotoFileId: m.fotoFileId,
      Catatan: m.catatan,
      UpdatedAt: new Date().toISOString()
    };
    
    sh.getRange(_findRowById_(sh, m.id), 1, 1, headers.length).setValues([headers.map(h => rowObj[h])]);
    
    const shRiw = _getOrCreateSheet_(ss, SHEET_NAMES.RIWAYAT_MURID, [
      'ID', 'MuridID', 'JenisPeristiwa', 'KelasID', 'NamaKelas',
      'TahunAjaran', 'Semester', 'TanggalMulai', 'Status', 'Catatan', 'CreatedAt'
    ]);
    shRiw.appendRow([
      'RWY-' + Date.now(),
      m.id,
      String(payload.jenisAksi || 'Mutasi').trim(),
      targetKelasId,
      rm ? rm.namaKelas : '',
      rowObj.TahunAjaran,
      rowObj.Semester,
      formatDateYMD_(payload.tanggal || new Date()),
      statusBaru,
      String(payload.catatan || '').trim(),
      new Date().toISOString()
    ]);
    
    return {
      success: true,
      muridList: getMuridListMapped_(ss),
      riwayatList: getRiwayatMuridMapped_(ss)
    };
  });
}

function deleteMurid(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'NamaPesertaDidik', 'NIPD', 'NISN', 'JenisKelamin', 'Agama',
      'TempatLahir', 'TanggalLahir', 'JenisKebutuhanKhusus', 'PendidikanSebelumnya',
      'AlamatPesertaDidik', 'KelasID', 'StatusMurid', 'TahunAjaran', 'Semester',
      'NamaAyah', 'PekerjaanAyah', 'NoHPAyah', 'NamaIbu', 'PekerjaanIbu', 'NoHPIbu',
      'AlamatOrangTua', 'NamaWali', 'PekerjaanWali', 'NoHPWali', 'AlamatWali',
      'FotoUrl', 'FotoFileId', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MURID, headers);
    const target = getMuridListMapped_(ss, true).find(x => x.id === id);
    if (target && target.fotoFileId) {
      deleteDriveFileSafe_(target.fotoFileId);
    }
    const row = _findRowById_(sh, id);
    if (row > 1) sh.deleteRow(row);
    return {
      success: true,
      muridList: getMuridListMapped_(ss),
      riwayatList: getRiwayatMuridMapped_(ss)
    };
  });
}

// === HELPER FUNCTIONS (Ported from ANGULA) ===
function ensureSheetsInitialized_() {
  if (globalThis.__ARTHA_INIT__) return;
  globalThis.__ARTHA_INIT__ = true;
  try {
    const ss = _getSpreadsheet_();
    const schemaKey = 'artha_schema_v6_' + ss.getId();
  
  try {
    const ada = {};
    ss.getSheets().forEach(s => { ada[s.getName()] = true; });
  const required = [
    SHEET_NAMES.SETTINGS, SHEET_NAMES.TAHUN_AJARAN, SHEET_NAMES.ROMBEL, SHEET_NAMES.MURID,
    SHEET_NAMES.RIWAYAT_MURID, SHEET_NAMES.KURIKULER, SHEET_NAMES.MASTER_MAPEL,
    SHEET_NAMES.PENGORGANISASIAN, SHEET_NAMES.PENJADWALAN, SHEET_NAMES.PRESENSI,
    SHEET_NAMES.KAIH, SHEET_NAMES.JURNAL, SHEET_NAMES.TP_INTRA, SHEET_NAMES.DPL_KOKU,
    SHEET_NAMES.KOMP_EKSKUL, SHEET_NAMES.RAPOR_MURID, SHEET_NAMES.MAPEL_MURID,
    SHEET_NAMES.NILAI_INTRA, SHEET_NAMES.NILAI_KOKU, SHEET_NAMES.NILAI_EKSKUL,
    SHEET_NAMES.PERENCANAAN_CP, SHEET_NAMES.PERENCANAAN_TP,
    SHEET_NAMES.PERENCANAAN_ATP, SHEET_NAMES.PERENCANAAN_PROTA,
    SHEET_NAMES.PERENCANAAN_PROMES, SHEET_NAMES.KKTP_PER_TP
  ];
    if (required.every(n => ada[n]) && CacheService.getUserCache().get(schemaKey)) return;
  } catch (e) {}
  
  const shSet = _getOrCreateSheet_(ss, SHEET_NAMES.SETTINGS, ['Key', 'Value']);
  if (shSet.getLastRow() <= 1) {
    const defaults = [
      ['NamaSekolah', ''],
      ['NPSN', ''],
      ['NSS', ''],
      ['Jenjang', ''],
      ['JenisSekolah', 'Sekolah Reguler'],
      ['AlamatSekolah', ''],
      ['Desa', ''],
      ['Kecamatan', ''],
      ['Kabupaten', ''],
      ['Provinsi', ''],
      ['KodePos', ''],
      ['EmailSekolah', ''],
      ['NamaKepsek', ''],
      ['NIPKepsek', ''],
      ['NamaGuru', ''],
      ['NIP', ''],
      ['NUPTK', ''],
      ['JenisKelaminGuru', ''],
      ['Penugasan', 'Guru Kelas'],
      ['NoHPGuru', ''],
      ['Sosmed', ''],
      ['TahunAjaranAktif', '2026/2027'],
      ['SemesterAktif', 'Ganjil'],
      ['KelasAktif', ''],
      ['LogoUrl', ''],
      ['LogoFileId', ''],
      ['FotoGuruUrl', ''],
      ['FotoGuruFileId', ''],
      ['TtdGuruUrl', ''],
      ['TtdGuruFileId', ''],
      ['LogoDinasUrl', ''],
      ['LogoDinasFileId', ''],
      ['LogoTutWuriUrl', ''],
      ['LogoTutWuriFileId', '']
    ];
    shSet.getRange(2, 1, defaults.length, 2).setValues(defaults);
  }
  
  _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, [
    'ID', 'Tahun', 'Semester', 'TglMulai', 'TglSelesai', 'Status', 'Catatan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.ROMBEL, [
    'ID', 'NamaKelas', 'Fase', 'Tingkat', 'Jenjang', 'JenisSekolah',
    'TahunAjaran', 'Semester', 'WaliKelas', 'Catatan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.MURID, [
    'ID', 'NamaPesertaDidik', 'NIPD', 'NISN', 'JenisKelamin', 'Agama',
    'TempatLahir', 'TanggalLahir', 'JenisKebutuhanKhusus', 'PendidikanSebelumnya',
    'AlamatPesertaDidik', 'KelasID', 'StatusMurid', 'TahunAjaran', 'Semester',
    'NamaAyah', 'PekerjaanAyah', 'NoHPAyah', 'NamaIbu', 'PekerjaanIbu', 'NoHPIbu',
