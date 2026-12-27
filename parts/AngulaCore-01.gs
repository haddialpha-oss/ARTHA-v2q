/**
 * ANGULA CORE â€” TA, Rombel, Murid, Kurikuler, Kelengkapan, Presensi, Profil
 * â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
 * LOG (3 entri terakhir; riwayat lengkap: git log)
 * v5.4.44 27-12-2026: kodeIdx fuzzy (/kode/i) + auto-add kolom KodeTP + kolomKode di response.
 * v5.4.43 27-12-2026: param semester + tulis langsung.
 * v5.4.41 27-12-2026: ambilTPDariAnalisis read-only (return rows, tanpa tulis).
 * v5.4.40 27-12-2026: tulis blok utuh (masih kena izin) + ujiIzinTPIntra.
 * v5.4.39 27-12-2026: label langkah.
 * v5.4.38 26-12-2026: fallback ATP→split TP.
 * v5.4.37 26-12-2026: savePerencanaanATP/getPerencanaanATP header-safe + aditif Fase di PerencanaanATP (schema v9); ambilTPDariAnalisis id-prefix + pesan error bertahap.
 * v5.4.36 26-12-2026: ambilTPDariAnalisis — baca ATP (tingkat+semester) → filter TP → replace TPIntrakurikuler rombel.
 * v5.4.35 26-12-2026: R4.5 RPC sinkronTPKeKelengkapan (fase->rombel TP) + menu Kelengkapan ke PERENCANAAN.
 * v5.4.34 26-12-2026: saveKKTP filter || Array.isArray(o.skala) — skala per TP tidak lagi terbuang.
 * v5.4.33 26-12-2026: (tanpa perubahan — fix frontend 15).
 * v5.4.32 26-12-2026: getKKTPData/saveKKTP skala per TP.
 * v5.4.31 26-12-2026: IntervalJson + saveKKTPSkala.
 * v5.4.30 26-12-2026: getKKTPData/saveKKTP dual-mode.
 * v5.4.16 25-12-2026: Promes acts tersimpan.
 * v5.4.14 25-12-2026: 4 RPC Prota/Promes.
 */
const STAMP_ANGULACORE = 'ANGULACORE v5.4.44 · 27-12-2026';

// === TAHUN AJARAN ===
function getTahunAjaranList() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rows = readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN);
  return rows.map(r => ({
    id: String(r.ID || ''),
    tahun: String(r.Tahun || ''),
    semester: String(r.Semester || 'Ganjil'),
    tglMulai: formatDateYMD_(r.TglMulai),
    tglSelesai: formatDateYMD_(r.TglSelesai),
    status: String(r.Status || 'Nonaktif'),
    catatan: String(r.Catatan || '')
  }));
}

function saveTahunAjaran(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'Tahun', 'Semester', 'TglMulai', 'TglSelesai', 'Status', 'Catatan', 'UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, headers);
    const list = getTahunAjaranList();
    const id = String(payload.id || '').trim() || ('TA-' + Date.now());
    const existingIdx = list.findIndex(x => x.id === id);
    const statusVal = existingIdx >= 0 ? list[existingIdx].status : (list.length === 0 ? 'Aktif' : 'Nonaktif');
    
    const item = {
      ID: id,
      Tahun: String(payload.tahun || '').trim(),
      Semester: String(payload.semester || 'Ganjil').trim(),
      TglMulai: formatDateYMD_(payload.tglMulai),
      TglSelesai: formatDateYMD_(payload.tglSelesai),
      Status: statusVal,
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };
    
    if (existingIdx >= 0) {
      sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => item[h])]);
    } else {
      sh.appendRow(headers.map(h => item[h]));
    }
    
    if (statusVal === 'Aktif') {
      const settings = getSettingsMap_(ss);
      settings.TahunAjaranAktif = item.Tahun;
      settings.SemesterAktif = item.Semester;
      saveSettingsMap_(ss, settings);
    }
    
    return getTahunAjaranList();
  });
}

/** Jadikan satu TA+semester sebagai aktif; semua baris lain jadi Nonaktif. Sinkron ke Settings. */
function setAktifTahunAjaran(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'Tahun', 'Semester', 'TglMulai', 'TglSelesai', 'Status', 'Catatan', 'UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, headers);
    const list = getTahunAjaranList();
    let selected = null;
    const rows = list.map(item => {
      const isTarget = item.id === id;
      if (isTarget) selected = item;
      return [item.id, item.tahun, item.semester, item.tglMulai, item.tglSelesai,
        isTarget ? 'Aktif' : 'Nonaktif', item.catatan, new Date().toISOString()];
    });
    if (rows.length > 0) sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
    if (selected) {
      const settings = getSettingsMap_(ss);
      settings.TahunAjaranAktif = selected.tahun;
      settings.SemesterAktif = selected.semester;
      saveSettingsMap_(ss, settings);
    }
    return getTahunAjaranList();
  });
}

function deleteTahunAjaran(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'Tahun', 'Semester', 'TglMulai', 'TglSelesai', 'Status', 'Catatan', 'UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, headers);
    const list = getTahunAjaranList();
    const target = list.find(x => x.id === id);
    const row = _findRowById_(sh, id);
    if (row > 1) sh.deleteRow(row);
    
    const remaining = list.filter(x => x.id !== id);
    const settings = getSettingsMap_(ss);
    const aktifTerhapus = !!(target && (target.status === 'Aktif' ||
      (_eqNorm_(settings.TahunAjaranAktif, target.tahun) && _eqNorm_(settings.SemesterAktif, target.semester))));
    
    if (aktifTerhapus) {
      const pengganti = remaining.find(x => x.status === 'Aktif') || remaining[0] || null;
      if (!pengganti) {
        settings.TahunAjaranAktif = '';
        settings.SemesterAktif = '';
      } else {
        if (pengganti.status !== 'Aktif') {
          const rRow = _findRowById_(sh, pengganti.id);
          if (rRow > 1) {
            sh.getRange(rRow, 1, 1, headers.length).setValues([[
              pengganti.id, pengganti.tahun, pengganti.semester, pengganti.tglMulai,
              pengganti.tglSelesai, 'Aktif', pengganti.catatan, new Date().toISOString()
            ]]);
          }
        }
        settings.TahunAjaranAktif = pengganti.tahun;
        settings.SemesterAktif = pengganti.semester;
      }
      saveSettingsMap_(ss, settings);
    }
    
    return getTahunAjaranList();
  });
}

// === ROMBEL ===
function getRombelList() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rows = readSheetObjects_(ss, SHEET_NAMES.ROMBEL);
  return rows.map(r => ({
    id: String(r.ID || ''),
    namaKelas: String(r.NamaKelas || ''),
    fase: String(r.Fase || ''),
    tingkat: String(r.Tingkat || ''),
    jenjang: String(r.Jenjang || ''),
    jenisSekolah: String(r.JenisSekolah || 'Sekolah Reguler'),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    waliKelas: String(r.WaliKelas || ''),
    catatan: String(r.Catatan || '')
  }));
}

function saveRombel(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'NamaKelas', 'Fase', 'Tingkat', 'Jenjang', 'JenisSekolah',
      'TahunAjaran', 'Semester', 'WaliKelas', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.ROMBEL, headers);
    const list = getRombelList();
    const id = String(payload.id || '').trim() || ('RMB-' + Date.now());
    const existingIdx = list.findIndex(x => x.id === id);
    const namaKelas = String(payload.namaKelas || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    
    if (!namaKelas) throw new Error('Nama kelas / rombel wajib diisi.');
    
    const bentrok = list.find(x => x.id !== id && _eqNorm_(x.namaKelas, namaKelas) &&
      _eqNorm_(x.tahunAjaran, tahunAjaran) && _eqNorm_(x.semester, semester));
    if (bentrok) {
      throw new Error('Rombel "' + namaKelas + '" pada tahun ajaran ' + (tahunAjaran || '-') +
        ' semester ' + semester + ' sudah ada.');
    }
    
    const rowObj = {
      ID: id,
      NamaKelas: namaKelas,
      Fase: String(payload.fase || '').trim(),
      Tingkat: String(payload.tingkat || '').trim(),
      Jenjang: String(payload.jenjang || '').trim(),
      JenisSekolah: String(payload.jenisSekolah || 'Sekolah Reguler').trim(),
      TahunAjaran: tahunAjaran,
      Semester: semester,
      WaliKelas: String(payload.waliKelas || '').trim(),
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };
    
    if (existingIdx >= 0) {
      sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => rowObj[h])]);
    } else {
      sh.appendRow(headers.map(h => rowObj[h]));
    }
    
    return getRombelList();
  });
}

function deleteRombel(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'NamaKelas', 'Fase', 'Tingkat', 'Jenjang', 'JenisSekolah',
      'TahunAjaran', 'Semester', 'WaliKelas', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.ROMBEL, headers);
    if (getRombelList().some(x => x.id === id)) {
      const masihAda = readSheetObjects_(ss, SHEET_NAMES.MURID)
        .filter(m => String(m.KelasID || '') === String(id));
      if (masihAda.length > 0) {
        throw new Error('Rombel ini masih memiliki ' + masihAda.length +
          ' murid. Pindahkan atau hapus murid terlebih dahulu.');
      }
      const row = _findRowById_(sh, id);
      if (row > 1) sh.deleteRow(row);
    }
    return getRombelList();
  });
}

// === MURID ===
function getMuridListMapped_(ss, skipFoto, rombelList) {
  const rombels = rombelList || getRombelList();
  const rombelMap = {};
  rombels.forEach(r => { rombelMap[r.id] = r.namaKelas; });
  const rows = readSheetObjects_(ss, SHEET_NAMES.MURID);
  return rows.map(r => {
    const kelasId = String(r.KelasID || '');
    let fotoUrl = String(r.FotoUrl || '');
    if (fotoUrl.indexOf('data:') === 0 && skipFoto) fotoUrl = '';
    const fotoFileId = String(r.FotoFileId || '');
    if (fotoFileId && !skipFoto) {
      const fresh = driveFileToDataUrl_(fotoFileId, 'image/jpeg');
      if (fresh) fotoUrl = fresh;
    }
    return {
      id: String(r.ID || ''),
      namaPesertaDidik: String(r.NamaPesertaDidik || ''),
      nipd: String(r.NIPD || ''),
      nisn: String(r.NISN || ''),
      jenisKelamin: String(r.JenisKelamin || ''),
      agama: String(r.Agama || ''),
      tempatLahir: String(r.TempatLahir || ''),
      tanggalLahir: formatDateYMD_(r.TanggalLahir),
      jenisKebutuhanKhusus: String(r.JenisKebutuhanKhusus || 'Tidak Ada'),
      pendidikanSebelumnya: String(r.PendidikanSebelumnya || ''),
      alamatPesertaDidik: String(r.AlamatPesertaDidik || ''),
      kelasId: kelasId,
      namaKelas: rombelMap[kelasId] || '',
      statusMurid: String(r.StatusMurid || 'Aktif'),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || 'Ganjil'),
      namaAyah: String(r.NamaAyah || ''),
      pekerjaanAyah: String(r.PekerjaanAyah || ''),
      noHPAyah: String(r.NoHPAyah || ''),
      namaIbu: String(r.NamaIbu || ''),
      pekerjaanIbu: String(r.PekerjaanIbu || ''),
      noHPIbu: String(r.NoHPIbu || ''),
      alamatOrangTua: String(r.AlamatOrangTua || ''),
      namaWali: String(r.NamaWali || ''),
      pekerjaanWali: String(r.PekerjaanWali || ''),
      noHPWali: String(r.NoHPWali || ''),
      alamatWali: String(r.AlamatWali || ''),
      fotoUrl: fotoUrl,
      fotoFileId: fotoFileId,
      catatan: String(r.Catatan || '')
    };
  });
}

function getRiwayatMuridMapped_(ss) {
  const rows = readSheetObjects_(ss, SHEET_NAMES.RIWAYAT_MURID);
  return rows.map(r => ({
    id: String(r.ID || ''),
    muridId: String(r.MuridID || ''),
    jenisPeristiwa: String(r.JenisPeristiwa || ''),
    kelasId: String(r.KelasID || ''),
    namaKelas: String(r.NamaKelas || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || ''),
    tanggalMulai: formatDateYMD_(r.TanggalMulai),
    status: String(r.Status || ''),
    catatan: String(r.Catatan || '')
  }));
}

function getMuridData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  return {
    success: true,
    muridList: getMuridListMapped_(ss, false, rombelList),
    riwayatList: getRiwayatMuridMapped_(ss),
    rombelList: rombelList
  };
}

function saveMurid(payload) {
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
    const id = String(payload.id || '').trim() || ('MRD-' + Date.now());
    const existing = currentList.find(x => x.id === id);
    const namaMurid = String(payload.namaPesertaDidik || '').trim();
    const nipd = String(payload.nipd || '').trim();
    const nisn = String(payload.nisn || '').trim();
    
    if (!namaMurid) throw new Error('Nama peserta didik wajib diisi.');
    
    const lain = currentList.filter(x => x.id !== id);
    if (nipd && lain.some(x => _eqNorm_(x.nipd, nipd))) {
      throw new Error('NIPD ' + nipd + ' sudah dipakai murid lain.');
    }
    if (nisn && lain.some(x => _eqNorm_(x.nisn, nisn))) {
      throw new Error('NISN ' + nisn + ' sudah dipakai murid lain.');
    }
    
    let fotoUrl = existing ? existing.fotoUrl : '';
    let fotoFileId = existing ? existing.fotoFileId : '';
    
    if (payload.hapusFoto) {
      deleteDriveFileSafe_(fotoFileId);
      fotoUrl = '';
      fotoFileId = '';
    } else if (payload.fotoData && payload.fotoData.dataBase64) {
      const up = saveBase64Media_(
        ss,
        'murid_' + id,
        payload.fotoData.fileName,
        payload.fotoData.mimeType,
        payload.fotoData.dataBase64,
        fotoFileId
      );
      fotoUrl = up.url;
      fotoFileId = up.fileId;
    }
    
    const rowObj = {
      ID: id,
      NamaPesertaDidik: namaMurid,
      NIPD: nipd,
      NISN: nisn,
      JenisKelamin: String(payload.jenisKelamin || '').trim(),
      Agama: String(payload.agama || '').trim(),
      TempatLahir: String(payload.tempatLahir || '').trim(),
      TanggalLahir: formatDateYMD_(payload.tanggalLahir),
      JenisKebutuhanKhusus: String(payload.jenisKebutuhanKhusus || 'Tidak Ada').trim(),
      PendidikanSebelumnya: String(payload.pendidikanSebelumnya || '').trim(),
      AlamatPesertaDidik: String(payload.alamatPesertaDidik || '').trim(),
      KelasID: String(payload.kelasId || '').trim(),
      StatusMurid: String(payload.statusMurid || 'Aktif').trim(),
      TahunAjaran: String(payload.tahunAjaran || '').trim(),
      Semester: String(payload.semester || 'Ganjil').trim(),
      NamaAyah: String(payload.namaAyah || '').trim(),
      PekerjaanAyah: String(payload.pekerjaanAyah || '').trim(),
      NoHPAyah: String(payload.noHPAyah || '').trim(),
      NamaIbu: String(payload.namaIbu || '').trim(),
      PekerjaanIbu: String(payload.pekerjaanIbu || '').trim(),
      NoHPIbu: String(payload.noHPIbu || '').trim(),
      AlamatOrangTua: String(payload.alamatOrangTua || '').trim(),
      NamaWali: String(payload.namaWali || '').trim(),
      PekerjaanWali: String(payload.pekerjaanWali || '').trim(),
      NoHPWali: String(payload.noHPWali || '').trim(),
      AlamatWali: String(payload.alamatWali || '').trim(),
      FotoUrl: '',
      FotoFileId: fotoFileId,
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };
    
    const existingIdx = currentList.findIndex(x => x.id === id);
    if (existingIdx >= 0) {
      sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => rowObj[h])]);
