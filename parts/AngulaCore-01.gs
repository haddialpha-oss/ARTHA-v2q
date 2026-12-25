/**
 * ANGULA CORE — TA, Rombel, Murid, Kurikuler, Kelengkapan, Presensi, Profil
 * ════════════════════════════════════════════════════
 * LOG (3 entri terakhir; riwayat lengkap: git log)
 * v5.4.18 25-12-2026: (tanpa perubahan — fix frontend 14/15).
 * v5.4.17 25-12-2026: (tanpa perubahan — verifikasi blok acts v5.4.16).
 * v5.4.16 25-12-2026: Promes acts tersimpan.
 ══════════════════════════════════════════════════════════════════
 */
const STAMP_ANGULACORE = 'ANGULACORE v5.4.18 · 25-12-2026';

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
