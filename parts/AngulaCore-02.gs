    const ss = _getSpreadsheet_();
    const settings = getSettingsMap_(ss);
    const sem = _taSemNorm_(semester);
    settings.SemesterAktif = sem;
    saveSettingsMap_(ss, settings);
    return { semesterAktif: sem, tahunAjaranAktif: _taTahunNorm_(settings.TahunAjaranAktif) };
  });
}

/* ===== ROLLOVER TA ===== */
function gandakanSemesterTA(id) {
  const list = getTahunAjaranList();
  const x = list.find(t => String(t.id) === String(id));
  if (!x) throw new Error('Tahun ajaran tidak ditemukan.');
  return saveTahunAjaran({ id: x.id, tahun: x.tahun, tglMulai: x.tglMulai, tglSelesai: x.tglSelesai, catatan: x.catatan });
}
function tambahTahunAjaranBerikutnya() {
  const list = getTahunAjaranList();
  let maks = 0;
  list.forEach(t => { const n = _normTAStr_(t.tahun); if (n) maks = Math.max(maks, Number(n.split('/')[0])); });
  const y = maks ? maks + 1 : new Date().getFullYear();
  const tahunBaru = y + '/' + (y + 1);
  const def = _taDefaultDates_(tahunBaru);
  return saveTahunAjaran({ tahun: tahunBaru, tglMulai: def.ganjilMulai, tglSelesai: def.genapSelesai, catatan: 'Rollover otomatis' });
}

function deleteTahunAjaran(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, TA_HEADERS_);
    const rows = _taRowsRaw_(ss);
    const idStr = String(id || '').trim();
    const ref = rows.find(r => String(r.ID || '').trim() === idStr) ||
      rows.find(r => _taTahunNorm_(r.Tahun) === idStr);
    if (!ref) return getTahunAjaranList();
    const tahun = _taTahunNorm_(ref.Tahun);
    const terikat = readSheetObjects_(ss, SHEET_NAMES.ROMBEL)
      .filter(r => _eqNorm_(r.TahunAjaran, tahun)).length;
    if (terikat > 0) throw new Error('Tidak bisa hapus: masih ada ' + terikat + ' rombel terikat TA ' + tahun + '. Hapus atau pindahkan rombel tersebut dahulu.');
    const hitungRelasiTA = (sheetName) => {
      try {
        return readSheetObjects_(ss, sheetName)
          .filter(r => (_normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim()) === tahun).length;
      } catch (e) { return 0; }
    };
    const orgTA = hitungRelasiTA(SHEET_NAMES.PENGORGANISASIAN);
    const jdwTA = hitungRelasiTA(SHEET_NAMES.PENJADWALAN);
    if (orgTA > 0 || jdwTA > 0) {
      const rel = [];
      if (orgTA > 0) rel.push(orgTA + ' pengorganisasian');
      if (jdwTA > 0) rel.push(jdwTA + ' penjadwalan');
      throw new Error('Tidak bisa hapus: masih ada data terikat TA ' + tahun + ' (' + rel.join(', ') + '). Hapus data tersebut terlebih dahulu.');
    }
    const settings = getSettingsMap_(ss);
    const aktifTerhapus = _eqNorm_(settings.TahunAjaranAktif, tahun) ||
      rows.some(r => _taTahunNorm_(r.Tahun) === tahun && String(r.Status || '') === 'Aktif');
    // Bersihkan baris Kalender Pendidikan yatim untuk TA yang dihapus.
    try { _kalHapusBaris_(ss, rec => rec.TahunAjaran === tahun); } catch (e) { /* opsional */ }
    // Bersihkan baris Perencanaan (CP/TP/ATP/Prota/Promes/KKTP) + alokasi custom untuk TA yang dihapus.
    [SHEET_NAMES.PERENCANAAN_CP, SHEET_NAMES.PERENCANAAN_TP, SHEET_NAMES.PERENCANAAN_ATP,
     SHEET_NAMES.PERENCANAAN_PROTA, SHEET_NAMES.PERENCANAAN_PROMES, SHEET_NAMES.KKTP_PER_TP].forEach(nm => {
      try {
        const shx = ss.getSheetByName(nm);
        if (!shx || shx.getLastRow() < 2) return;
        const hx = shx.getRange(1, 1, 1, shx.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
        const iTa = hx.indexOf('TahunAjaran');
        if (iTa < 0) return;
        const vals = shx.getRange(2, 1, shx.getLastRow() - 1, hx.length).getValues();
        const del = [];
        vals.forEach((r, i) => { if (_prmTaPersis_(r[iTa], tahun)) del.push(i + 2); });
        del.sort((a, b) => b - a).forEach(rr => shx.deleteRow(rr));
      } catch (e) { /* opsional */ }
    });
    try {
      const stx = getSettingsMap_(ss);
      if (stx.PerencanaanAlokasi) {
        const mapA = JSON.parse(stx.PerencanaanAlokasi) || {};
        let berubah = false;
        Object.keys(mapA).forEach(k => {
          const bagian = String(k).split('|');
          if (_prmTaNorm_(bagian[2]) === _prmTaNorm_(tahun)) { delete mapA[k]; berubah = true; }
        });
        if (berubah) { stx.PerencanaanAlokasi = JSON.stringify(mapA); saveSettingsMap_(ss, stx); }
      }
    } catch (e) { /* opsional */ }
    rows.filter(r => _taTahunNorm_(r.Tahun) === tahun)
      .sort((a, b) => b._row - a._row)
      .forEach(r => sh.deleteRow(r._row));
    if (aktifTerhapus) {
      const sisa = _taRowsRaw_(ss);
      const daftarTahun = [];
      sisa.forEach(r => { const t = _taTahunNorm_(r.Tahun); if (t && daftarTahun.indexOf(t) < 0) daftarTahun.push(t); });
      daftarTahun.sort((a, b) => String(b).localeCompare(String(a)));
      if (!daftarTahun.length) {
        settings.TahunAjaranAktif = '';
        settings.SemesterAktif = '';
      } else {
        const pengganti = daftarTahun[0];
        const iStatus = _taStatusCol_(sh);
        sisa.forEach(r => {
          const target = (_taTahunNorm_(r.Tahun) === pengganti) ? 'Aktif' : 'Nonaktif';
          if (String(r.Status || '') !== target) sh.getRange(r._row, iStatus).setValue(target);
        });
        settings.TahunAjaranAktif = pengganti;
        settings.SemesterAktif = _taSemNorm_(settings.SemesterAktif || 'Ganjil');
      }
      saveSettingsMap_(ss, settings);
    }
    _dashCacheClear_();
    return getTahunAjaranList();
  });
}

// === ROMBEL ===
function _jenisSekolahNorm_(v) {
  const s = String(v || '').trim().toLowerCase();
  if (/luar biasa|^slb$/.test(s)) return 'Sekolah Luar Biasa';
  if (/^smk$/.test(s)) return 'SMK';
  if (/madrasah/.test(s)) return 'Madrasah';
  if (/reguler/.test(s) || s) return 'Sekolah Reguler';
  return 'Sekolah Reguler';
}
function _jenisToJenjangRombel_(jenis) {
  const j = _jenisSekolahNorm_(jenis);
  if (j === 'Sekolah Luar Biasa') return 'SLB';
  if (j === 'SMK') return 'SMK';
  if (j === 'Madrasah') return 'Madrasah';
  return 'Reguler';
}
function getRombelList() {
  ensureSheetsInitialized_();
  if (!__migrasiRombelTahunanSelesai__) {
    _migrasiRombelTahunan_();
    __migrasiRombelTahunanSelesai__ = true;
  }
  const ss = _getSpreadsheet_();
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.ROMBEL));
  const muridRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID));
  const muridPerKelas = {};
  muridRows.forEach(m => {
    const k = String(m.KelasID || '');
    if (!k) return;
    if (String(m.StatusMurid || 'Aktif') !== 'Aktif') return;
    muridPerKelas[k] = (muridPerKelas[k] || 0) + 1;
  });
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    namaKelas: String(r.NamaKelas || ''),
    fase: String(r.Fase || ''),
    tingkat: String(r.Tingkat || ''),
    jenjang: String(r.Jenjang || ''),
    jenisSekolah: _jenisSekolahNorm_(r.JenisSekolah),
    tahunAjaran: _normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim(),
    waliKelas: String(r.WaliKelas || ''),
    catatan: String(r.Catatan || ''),
    jmlMurid: muridPerKelas[String(r.ID || '')] || 0
  }));
}

function saveRombel(payload) {
  return _withLock_(() => {
    // baris lama tanpa SekolahID sudah dimigrasi otomatis di ensureSheetsInitialized_.
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'NamaKelas', 'Fase', 'Tingkat', 'Jenjang', 'JenisSekolah',
      'TahunAjaran', 'Semester', 'WaliKelas', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.ROMBEL, headers);
    const list = getRombelList();
    const id = String(payload.id || '').trim() || ('RMB-' + Date.now());
    const existingIdx = list.findIndex(x => x.id === id);
    const rawExisting = readSheetObjects_(ss, SHEET_NAMES.ROMBEL).find(x => String(x.ID || '') === id);
    const sekolahId = String((rawExisting && rawExisting.SekolahID) || payload.sekolahId || _sekolahAktif_(ss)).trim();
    const namaKelas = String(payload.namaKelas || '').trim();
    if (!namaKelas) throw new Error('Nama kelas / rombel wajib diisi.');
    
    // TA wajib terdaftar di daftar Tahun Ajaran (fallback: TA aktif).
    const taList = getTahunAjaranList();
    let tahunAjaran = _normTAStr_(payload.tahunAjaran);
    const taAktif = String(getSettingsMap_(ss).TahunAjaranAktif || '').trim();
    if (!tahunAjaran) tahunAjaran = _normTAStr_(taAktif) || taAktif;
    if (!tahunAjaran || !taList.some(t => _eqNorm_(t.tahun, tahunAjaran)))
      throw new Error('Tahun ajaran "' + String(payload.tahunAjaran || '-') + '" belum terdaftar di menu Tahun Ajaran.');
    const jenisSekolah = _jenisSekolahNorm_(payload.jenisSekolah);
    const jenjang = String(payload.jenjang || '').trim() || _jenisToJenjangRombel_(jenisSekolah);
    
    const bentrok = list.find(x => x.id !== id && _eqNorm_(x.namaKelas, namaKelas) &&
      _eqNorm_(x.tahunAjaran, tahunAjaran));
    if (bentrok) {
      throw new Error('Rombel "' + namaKelas + '" pada tahun ajaran ' + tahunAjaran + ' sudah ada.');
    }
    
    const rowObj = {
      ID: id,
      SekolahID: sekolahId,
      NamaKelas: namaKelas,
      Fase: String(payload.fase || '').trim(),
      Tingkat: String(payload.tingkat || '').trim(),
      Jenjang: jenjang,
      JenisSekolah: jenisSekolah,
      TahunAjaran: tahunAjaran,
      Semester: '',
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
      hitung(SHEET_NAMES.PENGORGANISASIAN, 'pengorganisasian');
      hitung(SHEET_NAMES.TP_INTRA, 'tujuan pembelajaran');
      hitung(SHEET_NAMES.PERENCANAAN_PROMES, 'promes');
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
        _eqNorm_(r.tahunAjaran, target.tahun));
      if (ada) return;
      saveRombel({ sekolahId: x.sekolahId, namaKelas: x.namaKelas, fase: x.fase,
        tingkat: x.tingkat, jenjang: x.jenjang, jenisSekolah: x.jenisSekolah,
        tahunAjaran: target.tahun, waliKelas: x.waliKelas,
        catatan: 'Duplikat dari ' + taAktif });
      dibuat++;
    });
    return { success: true, dibuat: dibuat, ta: target.tahun, list: getRombelList() };
  });
}

// === MURID ===
function _migrasiRombelTahunan_() {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const st = getSettingsMap_(ss);
    if (String(st.MigrasiRombelTahunan || '') === '1') return { dilewati: true };
    const sh = ss.getSheetByName(SHEET_NAMES.ROMBEL);
    if (!sh || sh.getLastRow() < 2) { st.MigrasiRombelTahunan = '1'; saveSettingsMap_(ss, st); return { kosong: true }; }
    const hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const iId = hdr.indexOf('ID'), iSem = hdr.indexOf('Semester'), iTa = hdr.indexOf('TahunAjaran');
    const idxN = hdr.indexOf('NamaKelas'), iSek = hdr.indexOf('SekolahID');
    if (iId < 0) { st.MigrasiRombelTahunan = '1'; saveSettingsMap_(ss, st); return { tanpaKolom: true }; }
    const lastCol = Math.max(hdr.length, sh.getLastColumn());
    const data = sh.getRange(2, 1, sh.getLastRow() - 1, lastCol).getValues();
    // Kelompokkan baris rombel per (SekolahID + TA + nama kelas).
    const grup = {};
    const urutan = [];
    if (iSem >= 0) {
      data.forEach((row, i) => {
        const sem = String(row[iSem] || '').trim();
        if (!sem) return;                       // baris yang sudah pernah dimigrasi
        const id = String(row[iId] || '').trim();
        if (!id) return;
        const ta = String(iTa >= 0 ? row[iTa] : '').trim();
        const nama = String(idxN >= 0 ? row[idxN] : '').trim();
        const sek = String(iSek >= 0 ? row[iSek] : '').trim() || SEKOLAH_DEFAULT_;
        const key = sek + '\u0001' + ta + '\u0001' + nama.toLowerCase();
        if (!grup[key]) { grup[key] = []; urutan.push(key); }
        grup[key].push({ rowIdx: i, sem: sem, id: id });
      });
    }
    const petaId = {};     // ID kembaran -> ID yang bertahan
    const hapusRows = [];
    let gabungan = 0;
    urutan.forEach(key => {
      const g = grup[key];
      if (g.length < 2) return;
      // Prioritaskan Ganjil sebagai ID yang bertahan; fallback baris pertama.
      const ganjil = g.find(x => x.sem.toLowerCase().indexOf('ganjil') === 0) || g[0];
      const idTahan = ganjil.id;
      if (!idTahan) return;
      gabungan++;
      g.filter(x => x !== ganjil).forEach(x => {
        if (x.id && x.id !== idTahan) petaId[x.id] = idTahan;
        hapusRows.push(x.rowIdx);
      });
    });
    // Ikat ulang semua kolom KelasID di seluruh sheet (kecuali Rombel) ke ID yang bertahan.
    let dataDiikat = 0;
    const idLama = Object.keys(petaId);
    if (idLama.length) {
      ss.getSheets().forEach(shX => {
        if (shX.getName() === SHEET_NAMES.ROMBEL) return;
        try {
          if (shX.getLastRow() < 2) return;
          const hX = shX.getRange(1, 1, 1, shX.getLastColumn()).getValues()[0]
            .map(x => String(x == null ? '' : x).trim());
          const iKel = hX.indexOf('KelasID');
          if (iKel < 0) return;
          const rng = shX.getRange(2, iKel + 1, shX.getLastRow() - 1, 1);
          const vals = rng.getValues();
          let n = 0;
          for (let i = 0; i < vals.length; i++) {
            const cur = String(vals[i][0] || '').trim();
            if (cur && petaId[cur]) { vals[i][0] = petaId[cur]; n++; }
          }
          if (n) { rng.setValues(vals); dataDiikat += n; }
        } catch (e) { Logger.log('migrasi rombel tahunan ' + shX.getName() + ': ' + e.message); }
      });
    }
    if (hapusRows.length) {
      hapusRows.sort((a, b) => b - a).forEach(ri => sh.deleteRow(ri + 2));
    }
    // Kolom Semester pada Rombel tidak dipakai lagi (identitas rombel = tahunan).
    if (iSem >= 0 && sh.getLastRow() > 1) {
      sh.getRange(2, iSem + 1, sh.getLastRow() - 1, 1).clearContent();
    }
    st.MigrasiRombelTahunan = '1';
    saveSettingsMap_(ss, st);
    Logger.log('Migrasi rombel tahunan: ' + gabungan + ' pasangan digabung, ' + dataDiikat + ' data KelasID diikat ulang, ' + hapusRows.length + ' baris kembar dihapus.');
    return { gabungan: gabungan, dataDiikat: dataDiikat, barisDihapus: hapusRows.length };
  });
}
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
