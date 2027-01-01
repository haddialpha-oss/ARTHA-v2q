      Jenjang: jenjang,
      JenisSekolah: jenisSekolah,
      TahunAjaran: tahunAjaran,
      Semester: semester,
      WaliKelas: String(payload.waliKelas || '').trim(),
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };
    
    const rowNo = _findRowById_(sh, id);
    _writeRowObjByHeader_(sh, rowNo > 1 ? rowNo : 0, rowObj, headers);
    
    return getRombelList();
  });
}

function deleteRombel(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'NamaKelas', 'Fase', 'Tingkat', 'Jenjang', 'JenisSekolah',
      'TahunAjaran', 'Semester', 'WaliKelas', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.ROMBEL, headers);
    if (getRombelList().some(x => x.id === id)) {
      const bagian = [];
      const hitung = (sheetName, label, kolom) => {
        try {
          const n = readSheetObjects_(ss, sheetName)
            .filter(r => String(r[kolom || 'KelasID'] || '') === String(id)).length;
          if (n > 0) bagian.push(n + ' ' + label);
        } catch (e) { /* sheet opsional */ }
      };
      hitung(SHEET_NAMES.MURID, 'murid', 'KelasID');
      hitung(SHEET_NAMES.NILAI_INTRA, 'nilai intrakurikuler');
      hitung(SHEET_NAMES.NILAI_KOKU, 'nilai kokurikuler');
      hitung(SHEET_NAMES.NILAI_EKSKUL, 'nilai ekstrakurikuler');
      hitung(SHEET_NAMES.PRESENSI, 'presensi');
      hitung(SHEET_NAMES.JURNAL, 'jurnal');
      hitung(SHEET_NAMES.PENJADWALAN, 'penjadwalan');
      hitung(SHEET_NAMES.TP_INTRA, 'tujuan pembelajaran');
      if (bagian.length > 0) {
        throw new Error('Rombel ini masih memiliki data terikat: ' + bagian.join(', ') +
          '. Pindahkan atau hapus data tersebut terlebih dahulu.');
      }
      const row = _findRowById_(sh, id);
      if (row > 1) sh.deleteRow(row);
    }
    return getRombelList();
  });
}

/** Jadikan rombel ini sebagai KelasAktif (nama kelas) di Settings. */
function setKelasAktif(rombelId) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const rm = getRombelList().find(x => String(x.id) === String(rombelId));
    if (!rm) throw new Error('Rombel tidak ditemukan.');
    const st = getSettingsMap_(ss);
    st.KelasAktif = rm.namaKelas;
    saveSettingsMap_(ss, st);
    _dashCacheClear_();
    return { success: true, kelasAktif: st.KelasAktif };
  });
}

/** Rollover rombel: duplikat ke semester pasangan pada TA yang sama. */
function gandakanRombelSemester(rombelId) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const list = getRombelList();
    const x = list.find(r => String(r.id) === String(rombelId));
    if (!x) throw new Error('Rombel tidak ditemukan.');
    const lain = x.semester === 'Ganjil' ? 'Genap' : 'Ganjil';
    if (list.some(r => r !== x && _eqNorm_(r.namaKelas, x.namaKelas) &&
      _eqNorm_(r.tahunAjaran, x.tahunAjaran) && r.semester === lain))
      throw new Error('Rombel ' + x.namaKelas + ' semester ' + lain + ' TA ' + x.tahunAjaran + ' sudah ada.');
    return saveRombel({ sekolahId: x.sekolahId, namaKelas: x.namaKelas, fase: x.fase,
      tingkat: x.tingkat, jenjang: x.jenjang, jenisSekolah: x.jenisSekolah,
      tahunAjaran: x.tahunAjaran, semester: lain, waliKelas: x.waliKelas,
      catatan: 'Pasangan ' + x.semester + ' ' + x.tahunAjaran });
  });
}

/** Rollover massal: salin semua rombel TA aktif ke TA berikutnya yang terdaftar. */
function duplikatRombelTABerikutnya() {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const st = getSettingsMap_(ss);
    const taAktif = _normTAStr_(st.TahunAjaranAktif) || String(st.TahunAjaranAktif || '').trim();
    if (!taAktif) throw new Error('Belum ada periode aktif.');
    const taList = getTahunAjaranList();
    const kandidat = taList.filter(t => _normTAStr_(t.tahun) && String(t.tahun) > taAktif)
      .sort((a, b) => String(a.tahun).localeCompare(String(b.tahun)));
    const target = kandidat[0];
    if (!target) throw new Error('Belum ada tahun ajaran berikutnya di daftar. Gunakan "Naik Tahun Ajaran" di menu Tahun Ajaran dahulu.');
    const list = getRombelList();
    const sumber = list.filter(r => _eqNorm_(r.tahunAjaran, taAktif));
    if (!sumber.length) throw new Error('Tidak ada rombel pada TA aktif ' + taAktif + '.');
    let dibuat = 0;
    sumber.forEach(x => {
      const ada = list.some(r => _eqNorm_(r.namaKelas, x.namaKelas) &&
        _eqNorm_(r.tahunAjaran, target.tahun) && r.semester === x.semester);
      if (ada) return;
      saveRombel({ sekolahId: x.sekolahId, namaKelas: x.namaKelas, fase: x.fase,
        tingkat: x.tingkat, jenjang: x.jenjang, jenisSekolah: x.jenisSekolah,
        tahunAjaran: target.tahun, semester: x.semester, waliKelas: x.waliKelas,
        catatan: 'Duplikat dari ' + taAktif });
      dibuat++;
    });
    return { success: true, dibuat: dibuat, ta: target.tahun, list: getRombelList() };
  });
}

// === MURID ===
function getMuridListMapped_(ss, skipFoto, rombelList) {
  const rombels = rombelList || getRombelList();
  const rombelMap = {};
  rombels.forEach(r => { rombelMap[r.id] = r.namaKelas; });
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID));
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
      sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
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
      'ID', 'SekolahID', 'NamaPesertaDidik', 'NIPD', 'NISN', 'JenisKelamin', 'Agama',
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
    const rawExisting = readSheetObjects_(ss, SHEET_NAMES.MURID).find(x => String(x.ID || '') === id);
    const sekolahId = String((rawExisting && rawExisting.SekolahID) || payload.sekolahId || _sekolahAktif_(ss)).trim();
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
      SekolahID: sekolahId,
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
    const rowNoMurid = _findRowById_(sh, id);
    if (existingIdx >= 0 || rowNoMurid > 1) {
      _writeRowObjByHeader_(sh, rowNoMurid > 1 ? rowNoMurid : 0, rowObj, headers);
    } else {
      _writeRowObjByHeader_(sh, 0, rowObj, headers);
      const rombels = getRombelList();
      const rm = rombels.find(r => r.id === rowObj.KelasID);
      const shRiw = _getOrCreateSheet_(ss, SHEET_NAMES.RIWAYAT_MURID, [
        'ID', 'MuridID', 'JenisPeristiwa', 'KelasID', 'NamaKelas',
        'TahunAjaran', 'Semester', 'TanggalMulai', 'Status', 'Catatan', 'CreatedAt'
      ]);
      shRiw.appendRow([
        'RWY-' + Date.now(), id, 'Masuk / Terdaftar', rowObj.KelasID,
        rm ? rm.namaKelas : '', rowObj.TahunAjaran, rowObj.Semester,
        formatDateYMD_(new Date()), rowObj.StatusMurid, 'Pendaftaran awal murid', new Date().toISOString()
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
      'ID', 'SekolahID', 'NamaPesertaDidik', 'NIPD', 'NISN', 'JenisKelamin', 'Agama',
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
    
    const rawMurid = readSheetObjects_(ss, SHEET_NAMES.MURID).find(x => String(x.ID || '') === String(m.id));
    const rowObj = {
      ID: m.id,
      SekolahID: String((rawMurid && rawMurid.SekolahID) || m.sekolahId || _sekolahAktif_(ss)).trim(),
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
    
    _writeRowObjByHeader_(sh, _findRowById_(sh, m.id), rowObj, headers);
    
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
