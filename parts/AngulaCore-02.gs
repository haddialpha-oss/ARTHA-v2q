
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
    } else {
      sh.appendRow(headers.map(h => rowObj[h]));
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
