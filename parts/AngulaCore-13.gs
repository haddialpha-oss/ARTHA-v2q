}

function getKalenderData(tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const sekolahId = _sekolahAktif_(ss);
  const taSheet = readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN) || [];
  const taSet = {};
  const taList = [];
  taSheet.forEach(r => {
    const t = String(r.Tahun || '').trim();
    if (t && !taSet[t]) { taSet[t] = true; taList.push(t); }
  });
  const taAktif = String(settings.TahunAjaranAktif || taList[0] || '').trim();
  const ta = String(tahunAjaran || taAktif || '').trim();
  if (ta && !taSet[ta]) taList.unshift(ta);
  taList.sort().reverse();

  // Info sekolah aktif untuk kop cetak
  let sekolahInfo = {};
  try {
    const sRows = readSheetObjects_(ss, SHEET_NAMES.SEKOLAH) || [];
    const found = sRows.find(r => String(r.ID || r.SekolahID || '') === sekolahId);
    if (found) sekolahInfo = found;
  } catch (e) { /* opsional */ }

  const sh = kalGetSheet_(ss);
  const targetId = ['KAL', sekolahId, ta].join('|');
  const rows = readSheetObjects_(ss, sh.getName()) || [];
  let rec = rows.find(r => String(r.ID || '') === targetId);
  if (!rec) {
    // Fallback jika ada baris tanpa ID tapi SekolahID + TA cocok
    rec = rows.find(r =>
      String(r.SekolahID || '') === sekolahId &&
      String(r.TahunAjaran || '').trim() === ta
    );
  }

  return {
    sekolahId: sekolahId,
    tahunAjaran: ta,
    tahunAjaranAktif: taAktif,
    tahunAjaranList: taList,
    hariKerja: (rec && Number(rec.HariKerja) === 6) ? 6 : 5,
    events: rec ? kalSafeParseEvents_(rec.EventsJson) : [],
    updatedAt: rec ? String(rec.UpdatedAt || '') : '',
    settings: settings,
    sekolahInfo: sekolahInfo
  };
}

function saveKalenderData(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const sekolahId = _sekolahAktif_(ss);
    const settings = getSettingsMap_(ss);
    const ta = String(p.tahunAjaran || settings.TahunAjaranAktif || '').trim();
    if (!ta) throw new Error('Tahun Ajaran wajib dipilih.');
    const hariKerja = Number(p.hariKerja) === 6 ? 6 : 5;
    const allowedKat = {
      libur_nasional: 1, libur_semester: 1, asesmen: 1,
      kegiatan: 1, rapor: 1, efektif: 1, tidak_efektif: 1
    };
    const rawEvents = Array.isArray(p.events) ? p.events : [];
    const cleanEvents = rawEvents.map((e, i) => {
      if (!e) return null;
      const start = String(e.start || '').trim().slice(0, 10);
      const end = String(e.end || start).trim().slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) return null;
      const s = start <= end ? start : end;
      const t = start <= end ? end : start;
      const kat = allowedKat[e.kategori] ? e.kategori : 'kegiatan';
      const label = String(e.label || '').trim().slice(0, 120);
      if (!label) return null;
      return {
        id: String(e.id || ('ev_' + Date.now() + '_' + i)),
        start: s,
        end: t,
        label: label,
        kategori: kat
      };
    }).filter(Boolean).sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));

    const sh = kalGetSheet_(ss);
    const id = ['KAL', sekolahId, ta].join('|');
    const nowIso = new Date().toISOString();
    const rowValues = [id, sekolahId, ta, String(hariKerja), JSON.stringify(cleanEvents), nowIso];

    const rowIdx = _findRowById_(sh, id);
    if (rowIdx > 0) {
      const rng = sh.getRange(rowIdx, 1, 1, KAL_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    } else {
      const nextRow = sh.getLastRow() + 1;
      if (sh.getMaxRows() < nextRow) sh.insertRowsAfter(sh.getMaxRows(), 10);
      const rng = sh.getRange(nextRow, 1, 1, KAL_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    }
    return {
      success: true,
      id: id,
      sekolahId: sekolahId,
      tahunAjaran: ta,
      hariKerja: hariKerja,
      events: cleanEvents,
      updatedAt: nowIso
    };
  });
}

/* ============================================================
   PEMBIMBINGAN (v5.9.34) — Prestasi, Bimbingan, Panggilan Ortu, Home Visit
   Sheet: Pembimbingan (satu tabel terpadu per Sekolah aktif)
   ============================================================ */
const PMB_HEADERS_ = [
  'ID', 'SekolahID', 'Jenis', 'TahunAjaran', 'Semester',
  'KelasID', 'MuridID', 'Tanggal', 'Judul', 'Kategori',
  'Tingkat', 'Status', 'Deskripsi', 'TindakLanjut',
  'PihakTerkait', 'Lokasi', 'UpdatedAt'
];
const PMB_JENIS_ALLOWED_ = { prestasi: 1, bimbingan: 1, panggilan: 1, homevisit: 1, mutasi: 1 };

function pmbGetSheet_(ss) {
  const name = (typeof SHEET_NAMES !== 'undefined' && SHEET_NAMES.PEMBIMBINGAN)
    ? SHEET_NAMES.PEMBIMBINGAN : 'Pembimbingan';
  return _getOrCreateSheet_(ss, name, PMB_HEADERS_);
}

function getPembimbinganData(jenis, kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const j = PMB_JENIS_ALLOWED_[jenis] ? jenis : 'prestasi';
  const settings = getSettingsMap_(ss);
  const sekolahId = _sekolahAktif_(ss);
  const rombelList = getRombelList() || [];
  const muridList = getMuridListMapped_(ss, true, rombelList) || [];
  const kId = String(kelasId || '').trim();

  let sekolahInfo = {};
  try {
    const sRows = readSheetObjects_(ss, SHEET_NAMES.SEKOLAH) || [];
    const found = sRows.find(r => String(r.ID || r.SekolahID || '') === sekolahId);
    if (found) sekolahInfo = found;
  } catch (e) { /* opsional */ }

  const sh = pmbGetSheet_(ss);
  const raw = readSheetObjects_(ss, sh.getName()) || [];
  const items = raw
    .filter(r => String(r.SekolahID || '') === sekolahId || !r.SekolahID)
    .filter(r => String(r.Jenis || '').toLowerCase() === j)
    .filter(r => !kId || String(r.KelasID || '') === kId)
    .map(r => ({
      id: String(r.ID || ''),
      sekolahId: String(r.SekolahID || sekolahId),
      jenis: String(r.Jenis || j),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || ''),
      kelasId: String(r.KelasID || ''),
      muridId: String(r.MuridID || ''),
      tanggal: formatDateYMD_(r.Tanggal),
      judul: String(r.Judul || ''),
      kategori: String(r.Kategori || ''),
      tingkat: String(r.Tingkat || ''),
      status: String(r.Status || ''),
      deskripsi: String(r.Deskripsi || ''),
      tindakLanjut: String(r.TindakLanjut || ''),
      pihakTerkait: String(r.PihakTerkait || ''),
      lokasi: String(r.Lokasi || ''),
      updatedAt: String(r.UpdatedAt || '')
    }))
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '') || (b.updatedAt || '').localeCompare(a.updatedAt || ''));

  return {
    jenis: j,
    kelasId: kId,
    sekolahId: sekolahId,
    tahunAjaranAktif: String(settings.TahunAjaranAktif || ''),
    semesterAktif: String(settings.SemesterAktif || 'Ganjil'),
    rombelList: rombelList,
    muridList: muridList,
    items: items,
    settings: settings,
    sekolahInfo: sekolahInfo
  };
}

function savePembimbinganItem(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const j = PMB_JENIS_ALLOWED_[p.jenis] ? p.jenis : '';
    if (!j) throw new Error('Jenis pembimbingan tidak valid.');
    const judul = String(p.judul || '').trim();
    if (!judul) throw new Error('Judul / topik wajib diisi.');
    if (!p.muridId) throw new Error('Murid wajib dipilih.');
    if (!p.tanggal) throw new Error('Tanggal wajib diisi.');

    const sekolahId = _sekolahAktif_(ss);
    const settings = getSettingsMap_(ss);
    const sh = pmbGetSheet_(ss);
    const id = String(p.id || ('PMB-' + j.toUpperCase().slice(0, 3) + '-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100)));
    const nowIso = new Date().toISOString();
    const rowValues = [
      id,
      sekolahId,
      j,
      String(p.tahunAjaran || settings.TahunAjaranAktif || ''),
      String(p.semester || settings.SemesterAktif || 'Ganjil'),
      String(p.kelasId || ''),
      String(p.muridId || ''),
      String(p.tanggal || '').slice(0, 10),
      judul.slice(0, 160),
      String(p.kategori || '').slice(0, 80),
      String(p.tingkat || '').slice(0, 80),
      String(p.status || '').slice(0, 80),
      String(p.deskripsi || '').slice(0, 1500),
      String(p.tindakLanjut || '').slice(0, 1000),
      String(p.pihakTerkait || '').slice(0, 160),
      String(p.lokasi || '').slice(0, 200),
      nowIso
    ];

    const rowIdx = p.id ? _findRowById_(sh, id) : -1;
    if (rowIdx > 0) {
      const rng = sh.getRange(rowIdx, 1, 1, PMB_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    } else {
      const nextRow = sh.getLastRow() + 1;
      if (sh.getMaxRows() < nextRow) sh.insertRowsAfter(sh.getMaxRows(), 20);
      const rng = sh.getRange(nextRow, 1, 1, PMB_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    }
    return { success: true, id: id, updatedAt: nowIso };
  });
}

function deletePembimbinganItem(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = pmbGetSheet_(ss);
    const rowIdx = _findRowById_(sh, String(id || ''));
    if (rowIdx < 2) throw new Error('Data tidak ditemukan.');
    sh.deleteRow(rowIdx);
    return { success: true, id: String(id) };
  });
}

/* ============================================================
   DOKUMEN KELAS (v5.9.36) — Cover, Statistik, Struktur, Denah, Inventaris
   Sheet: DokumenKelas (JSON per SekolahID + KelasID + Jenis)
   ============================================================ */
const DOK_HEADERS_ = ['ID', 'SekolahID', 'KelasID', 'Jenis', 'DataJson', 'UpdatedAt'];

function dokGetSheet_(ss) {
  const name = (typeof SHEET_NAMES !== 'undefined' && SHEET_NAMES.DOKUMEN_KELAS)
    ? SHEET_NAMES.DOKUMEN_KELAS : 'DokumenKelas';
  return _getOrCreateSheet_(ss, name, DOK_HEADERS_);
}

function getDokumenKelasData(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const sekolahId = _sekolahAktif_(ss);
  const rombelList = getRombelList() || [];
  const muridList = getMuridListMapped_(ss, true, rombelList) || [];
  const kId = String(kelasId || (rombelList[0] ? rombelList[0].id : '')).trim();

  let sekolahInfo = {};
  try {
    const sRows = readSheetObjects_(ss, SHEET_NAMES.SEKOLAH) || [];
    const found = sRows.find(r => String(r.ID || r.SekolahID || '') === sekolahId);
    if (found) sekolahInfo = found;
  } catch (e) { /* opsional */ }

  const sh = dokGetSheet_(ss);
  const rows = readSheetObjects_(ss, sh.getName()) || [];
  const saved = {};
  rows.forEach(r => {
    if (String(r.SekolahID || '') !== sekolahId) return;
    if (String(r.KelasID || '') !== kId) return;
    const j = String(r.Jenis || '').trim();
    if (!j) return;
    try { saved[j] = JSON.parse(String(r.DataJson || '{}')); } catch (e) { saved[j] = {}; }
  });

  return {
    sekolahId: sekolahId,
    kelasId: kId,
    tahunAjaranAktif: String(settings.TahunAjaranAktif || ''),
    semesterAktif: String(settings.SemesterAktif || 'Ganjil'),
    rombelList: rombelList,
    muridList: muridList,
    saved: saved,
    settings: settings,
    sekolahInfo: sekolahInfo
  };
}

function saveDokumenKelasData(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const sekolahId = _sekolahAktif_(ss);
    const kId = String(p.kelasId || '').trim();
    const jenis = String(p.jenis || '').trim().toLowerCase();
    if (!kId) throw new Error('Kelas wajib dipilih.');
    if (!{ struktur: 1, denah: 1, inventaris: 1, cover: 1 }[jenis]) throw new Error('Jenis dokumen tidak valid.');

    const sh = dokGetSheet_(ss);
    const id = ['DOK', sekolahId, kId, jenis].join('|');
    const nowIso = new Date().toISOString();
    const rowValues = [id, sekolahId, kId, jenis, JSON.stringify(p.data || {}), nowIso];
    const rowIdx = _findRowById_(sh, id);
    if (rowIdx > 0) {
      const rng = sh.getRange(rowIdx, 1, 1, DOK_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    } else {
      const nextRow = sh.getLastRow() + 1;
      if (sh.getMaxRows() < nextRow) sh.insertRowsAfter(sh.getMaxRows(), 10);
      const rng = sh.getRange(nextRow, 1, 1, DOK_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    }
    return { success: true, id: id, jenis: jenis, kelasId: kId, updatedAt: nowIso };
  });
}

