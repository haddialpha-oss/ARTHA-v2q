    if (url) out[String(r.ID || '')] = url;
  });
  return out;
}

function raporNilaiField_(header, v) {
  const s = String(v === undefined || v === null ? '' : v).trim();
  if (header === 'Keputusan') return RAPOR_KEPUTUSAN_.indexOf(s) !== -1 ? s : '';
  if (header === 'Hubungan') return RAPOR_HUBUNGAN_.indexOf(s) !== -1 ? s : '';
  if (header === 'TglSerah') return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
  if (header === 'CatatanWali') return s.slice(0, 1000);
  if (header === 'DeskripsiKoku') return s.slice(0, 5000);
  return s.slice(0, 300);
}

/**
 * payload = { jenis: 'catatan'|'kenaikan'|'serah', kelasId, tahunAjaran, semester,
 *             rows: [{ muridId, ...field }] }
 * Hanya kolom milik "jenis" yang diubah; kolom kelompok lain tidak tersentuh.
 */
function saveRaporMurid(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.RAPOR_MURID, RAPOR_HEADERS_);
    const hdrs = _ensureSheetHeaders_(sh, RAPOR_HEADERS_, RAPOR_HEADERS_);

    const jenis = String((payload && payload.jenis) || '');
    const fields = RAPOR_JENIS_[jenis];
    if (!fields) throw new Error('Jenis data rapor tidak dikenal.');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const rows = (Array.isArray(payload.rows) ? payload.rows : []).filter(e => e && e.muridId);

    const lastRow = sh.getLastRow();
    const nCol = hdrs.length;
    const col = name => hdrs.indexOf(name);
    const data = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, nCol).getValues() : [];
    const index = {};
    data.forEach((row, i) => {
      const sid = col('SekolahID') >= 0 ? String(row[col('SekolahID')] || '').trim() : '';
      if (sid && sid !== aktif) return; // baris sekolah lain jangan tersentuh
      const id = String(row[col('ID')] || '');
      if (id) index[id] = i;
    });

    const nowIso = new Date().toISOString();
    rows.forEach(e => {
      const muridId = String(e.muridId);
      const id = ['R', kelasId, tahunAjaran, semester, muridId].join('|');
      const nilai = {};
      fields.forEach(f => { nilai[f] = raporNilaiField_(f, e[f.charAt(0).toLowerCase() + f.slice(1)]); });
      const kosong = fields.every(f => nilai[f] === '');

      let row;
      if (index[id] === undefined) {
        if (kosong) return; // jangan membuat baris kosong baru
        row = hdrs.map(() => '');
        row[col('ID')] = id;
        row[col('KelasID')] = kelasId;
        row[col('TahunAjaran')] = tahunAjaran;
        row[col('Semester')] = semester;
        row[col('MuridID')] = muridId;
        if (col('SekolahID') >= 0) row[col('SekolahID')] = aktif;
        index[id] = data.length;
        data.push(row);
      } else {
        row = data[index[id]];
      }
      fields.forEach(f => { if (col(f) !== -1) row[col(f)] = nilai[f]; });
      if (col('UpdatedAt') >= 0) row[col('UpdatedAt')] = nowIso;
    });

    if (data.length > 0) {
      const butuh = data.length + 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      const rng = sh.getRange(2, 1, data.length, nCol);
      rng.setNumberFormat('@');
      rng.setValues(data.map(r => r.map(c => (c === undefined || c === null ? '' : String(c)))));
    }
    return { success: true, kelasId: kelasId, raporList: getRaporListMapped_(ss, kelasId) };
  });
}

/** Tabel catatan wali kelas berdasarkan rata-rata nilai → Settings.RaporCatatanJson. */
function saveRaporCatatanTemplate(rows) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const clean = (Array.isArray(rows) ? rows : []).map(r => ({
      min: Math.max(0, Math.min(100, parseInt(r && r.min, 10))),
      max: Math.max(0, Math.min(100, parseInt(r && r.max, 10))),
      teks: String((r && r.teks) || '').trim().slice(0, 600)
    })).filter(r => !isNaN(r.min) && !isNaN(r.max) && r.min <= r.max && r.teks)
      .sort((a, b) => a.min - b.min);
    for (let i = 1; i < clean.length; i++) {
      if (clean[i].min <= clean[i - 1].max) throw new Error('Rentang nilai tumpang tindih: ' + clean[i - 1].min + '–' + clean[i - 1].max + ' dan ' + clean[i].min + '–' + clean[i].max + '.');
    }
    if (clean.length > 30) throw new Error('Maksimal 30 baris.');
    const current = getSettingsMap_(ss);
    current.RaporCatatanJson = clean.length ? JSON.stringify(clean) : '';
    saveSettingsMap_(ss, current);
    return { success: true, json: current.RaporCatatanJson };
  });
}

/* ============================================================
   KALENDER PENDIDIKAN (v5.9.33) — per Sekolah + Tahun Ajaran
   Disiapkan stand-alone, nanti bisa dibaca Prota/Promes & Pengorganisasian.
   Sheet: KalenderPendidikan
   Headers: ID, SekolahID, TahunAjaran, HariKerja, EventsJson, UpdatedAt
   ============================================================ */
const KAL_HEADERS_ = ['ID', 'SekolahID', 'TahunAjaran', 'HariKerja', 'EventsJson', 'UpdatedAt'];
const KAL_MAX_EVENTS_ = 400;
const KAL_MAX_JSON_ = 200000;
const KAL_SETTINGS_PICK_ = ['NamaSekolah', 'NamaKepsek', 'NIPKepsek', 'NamaGuru', 'NIP', 'TempatTTD', 'TanggalTTD',
  'NamaKepalaSekolah', 'NIPKepalaSekolah', 'TahunAjaranAktif', 'SemesterAktif'];
const KAL_SEKOLAH_PICK_ = ['ID', 'Nama', 'NPSN', 'Alamat', 'JenisSekolah', 'Kota', 'Kabupaten', 'KepalaSekolah', 'NIPKepsek'];

function kalGetSheet_(ss) {
  const name = (typeof SHEET_NAMES !== 'undefined' && SHEET_NAMES.KALENDER_PENDIDIKAN)
    ? SHEET_NAMES.KALENDER_PENDIDIKAN : 'KalenderPendidikan';
  return _getOrCreateSheet_(ss, name, KAL_HEADERS_);
}

function kalSafeParseEvents_(raw) {
  if (!raw) return [];
  try {
    const arr = JSON.parse(String(raw));
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

/** Validasi tanggal YYYY-MM-DD benar-benar ada di kalender (tolak 2026-02-31). */
function _kalValidYmd_(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return false;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

/** Tahun ajaran berjalan menurut waktu Asia/Jakarta (mulai Juli). */
function _kalRunningTA_() {
  let y = new Date().getFullYear(), m = new Date().getMonth() + 1;
  try {
    const p = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
    y = Number(p.slice(0, 4)); m = Number(p.slice(5, 7));
  } catch (e) { /* fallback Date lokal */ }
  return m >= 7 ? (y + '/' + (y + 1)) : ((y - 1) + '/' + y);
}

/** Daftar TA terdaftar (unik, urut terbaru) + TA aktif + info fallback TA berjalan. */
function _kalTaInfo_(ss, settings) {
  const taSheet = readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN) || [];
  const set = {};
  const list = [];
  taSheet.forEach(r => {
    const raw = String(r.Tahun || '').trim();
    const t = _normTAStr_(raw) || raw;
    if (t && !set[t]) { set[t] = true; list.push(t); }
  });
  list.sort().reverse();
  const registered = list.length > 0;
  const running = _kalRunningTA_();
  let taAktif = _normTAStr_(settings && settings.TahunAjaranAktif) || '';
  if (!taAktif || (registered && !set[taAktif])) taAktif = list[0] || running;
  return { list: list, set: set, registered: registered, taAktif: taAktif, running: running };
}

/** Hapus baris fisik KalenderPendidikan berdasarkan predikat rec {ID, SekolahID, TahunAjaran}. */
function _kalHapusBaris_(ss, matchFn) {
  let sh = null;
  try {
    const name = (typeof SHEET_NAMES !== 'undefined' && SHEET_NAMES.KALENDER_PENDIDIKAN)
      ? SHEET_NAMES.KALENDER_PENDIDIKAN : 'KalenderPendidikan';
    sh = ss.getSheetByName(name);
  } catch (e) { sh = null; }
  if (!sh || sh.getLastRow() < 2) return 0;
  const nCol = Math.max(1, sh.getLastColumn());
  const hdr = sh.getRange(1, 1, 1, nCol).getValues()[0].map(v => String(v == null ? '' : v).trim());
  const iId = hdr.indexOf('ID'), iSek = hdr.indexOf('SekolahID'), iTa = hdr.indexOf('TahunAjaran');
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues();
  const toDel = [];
  rows.forEach((row, ri) => {
    if (!matchFn) return;
    const rec = {
      ID: iId >= 0 ? String(row[iId] == null ? '' : row[iId]).trim() : '',
      SekolahID: iSek >= 0 ? String(row[iSek] == null ? '' : row[iSek]).trim() : '',
      TahunAjaran: iTa >= 0 ? (_normTAStr_(row[iTa]) || String(row[iTa] == null ? '' : row[iTa]).trim()) : ''
    };
    try { if (matchFn(rec)) toDel.push(ri + 2); } catch (e) { /* abaikan baris rusak */ }
  });
  toDel.sort((a, b) => b - a).forEach(r => sh.deleteRow(r));
  return toDel.length;
}

function getKalenderData(tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const sekolahId = _sekolahAktif_(ss);
  const taInfo = _kalTaInfo_(ss, settings);
  let taList = taInfo.list.slice();
  const requested = _normTAStr_(tahunAjaran) || String(tahunAjaran || '').trim();
  let ta = requested || taInfo.taAktif;
  if (!taInfo.registered) {
    // Daftar TA kosong -> fallback TA berjalan (jangan menambah TA fiktif ke daftar).
    ta = taInfo.taAktif;
    taList = [ta];
  } else if (!taInfo.set[ta]) {
    throw new Error('Tahun Ajaran ' + (ta || '-') + ' tidak terdaftar di menu Tahun Ajaran.');
  }

  // Info sekolah aktif (hanya field yang dipakai kop & TTD).
  let sekolahInfo = {};
  try {
    const sRows = readSheetObjects_(ss, SHEET_NAMES.SEKOLAH) || [];
    const found = sRows.find(r => String(r.ID || r.SekolahID || '') === sekolahId);
    if (found) {
      KAL_SEKOLAH_PICK_.forEach(k => {
        if (found[k] !== undefined && found[k] !== null) sekolahInfo[k] = found[k];
      });
    }
  } catch (e) { /* opsional */ }

  // Settings ringkas: hanya field yang dibutuhkan Kalender (bukan seluruh map Settings).
  const settingsRingkas = {};
  KAL_SETTINGS_PICK_.forEach(k => {
    if (settings[k] !== undefined && settings[k] !== null) settingsRingkas[k] = settings[k];
  });
  settingsRingkas.TahunAjaranAktif = taInfo.taAktif;

  const sh = kalGetSheet_(ss);
  const targetId = ['KAL', sekolahId, ta].join('|');
  const rows = readSheetObjects_(ss, sh.getName()) || [];
  let candidates = rows.filter(r => String(r.ID || '').trim() === targetId);
  if (!candidates.length) {
    // Fallback baris lama tanpa ID / ID lama: cocokkan SekolahID + TA ternormalisasi.
    candidates = rows.filter(r =>
      String(r.SekolahID || '') === sekolahId &&
      (_normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim()) === ta
    );
  }
  let rec = null;
  candidates.forEach(c => {
    if (!rec || String(c.UpdatedAt || '') >= String(rec.UpdatedAt || '')) rec = c;
  });

  return {
    sekolahId: sekolahId,
    tahunAjaran: ta,
    tahunAjaranAktif: taInfo.taAktif,
    tahunAjaranList: taList,
    taFallback: !taInfo.registered,
    hariKerja: (rec && Number(rec.HariKerja) === 6) ? 6 : 5,
    events: rec ? kalSafeParseEvents_(rec.EventsJson) : [],
    updatedAt: rec ? String(rec.UpdatedAt || '') : '',
    settings: settingsRingkas,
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
    const taIn = String(p.tahunAjaran || settings.TahunAjaranAktif || '').trim();
    if (!taIn) throw new Error('Tahun Ajaran wajib dipilih.');
    const ta = _normTAStr_(taIn);
    if (!ta) throw new Error('Format Tahun Ajaran tidak valid. Gunakan YYYY/YYYY, contoh 2026/2027.');
    const taInfo = _kalTaInfo_(ss, settings);
    if (taInfo.registered && !taInfo.set[ta]) {
      throw new Error('Tahun Ajaran ' + ta + ' tidak terdaftar di menu Tahun Ajaran.');
    }
    const tahunAwal = Number(ta.slice(0, 4));
    const rangeStart = tahunAwal + '-07-01';
    const rangeEnd = (tahunAwal + 1) + '-06-30';
    const hariKerja = Number(p.hariKerja) === 6 ? 6 : 5;
    const allowedKat = {
      libur_nasional: 1, libur_semester: 1, asesmen: 1,
      kegiatan: 1, rapor: 1, efektif: 1, tidak_efektif: 1
    };
    const rawEvents = Array.isArray(p.events) ? p.events : [];
    if (rawEvents.length > KAL_MAX_EVENTS_) {
      throw new Error('Jumlah kegiatan melebihi batas maksimal ' + KAL_MAX_EVENTS_ + ' per Tahun Ajaran.');
    }
    const seenIds = {};
    const cleanEvents = [];
    rawEvents.forEach((e, i) => {
      if (!e || typeof e !== 'object') return;
      let start = String(e.start || '').trim().slice(0, 10);
      let end = String(e.end || start).trim().slice(0, 10);
      if (!_kalValidYmd_(start) || !_kalValidYmd_(end)) {
        throw new Error('Tanggal kegiatan tidak valid (harus tanggal nyata berformat YYYY-MM-DD).');
      }
      if (start > end) { const tmp = start; start = end; end = tmp; }
      const label = String(e.label || '').replace(/\s+/g, ' ').trim().slice(0, 120);
      if (!label) return; // baris rusak tanpa label diabaikan
      if (start < rangeStart || end > rangeEnd) {
        throw new Error('Kegiatan "' + label + '" berada di luar rentang Tahun Ajaran ' + ta + ' (1 Juli – 30 Juni).');
      }
      const kat = allowedKat[e.kategori] ? e.kategori : 'kegiatan';
      let id = String(e.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
      if (!id || seenIds[id]) {
        const base = 'ev_' + Date.now() + '_' + i;
        id = base;
        let n = 1;
        while (seenIds[id]) id = base + '_' + (n++);
      }
      seenIds[id] = true;
      cleanEvents.push({ id: id, start: start, end: end, label: label, kategori: kat });
    });
    cleanEvents.sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));

    const eventsJson = JSON.stringify(cleanEvents);
    if (eventsJson.length > KAL_MAX_JSON_) {
      throw new Error('Data kegiatan terlalu besar untuk disimpan. Kurangi jumlah/panjang keterangan kegiatan.');
    }

    const sh = kalGetSheet_(ss);
    _ensureSheetHeaders_(sh, KAL_HEADERS_, KAL_HEADERS_);
    const id = ['KAL', sekolahId, ta].join('|');

    // Pindai baris fisik: cari kanonik (UpdatedAt terbaru) + baris duplikat/lama.
    const lastRow = sh.getLastRow();
    const nCol = Math.max(1, sh.getLastColumn());
    const hdr = sh.getRange(1, 1, 1, nCol).getValues()[0].map(v => String(v == null ? '' : v).trim());
    const iId = hdr.indexOf('ID'), iSek = hdr.indexOf('SekolahID'), iTa = hdr.indexOf('TahunAjaran'), iUpd = hdr.indexOf('UpdatedAt');
    const rowsPhys = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, nCol).getValues() : [];
    let canonRow = -1, canonUpd = '', canonId = '';
    const dupRows = [];
    rowsPhys.forEach((row, ri) => {
      const rid = iId >= 0 ? String(row[iId] == null ? '' : row[iId]).trim() : '';
      const rSek = iSek >= 0 ? String(row[iSek] == null ? '' : row[iSek]).trim() : '';
      const rTa = iTa >= 0 ? (_normTAStr_(row[iTa]) || String(row[iTa] == null ? '' : row[iTa]).trim()) : '';
      const matchId = rid === id;
      const matchLegacy = rTa === ta && (rSek === sekolahId || (rSek === '' && sekolahId === SEKOLAH_DEFAULT_));
      if (!matchId && !matchLegacy) return;
      const upd = iUpd >= 0 ? String(row[iUpd] == null ? '' : row[iUpd]).trim() : '';
      const rowNo = ri + 2;
      if (canonRow < 0 || upd >= canonUpd) { canonRow = rowNo; canonUpd = upd; canonId = rid; }
      dupRows.push(rowNo);
    });

    // Optimistic concurrency: tolak bila data sudah diubah pengguna/perangkat lain sejak dimuat.
    const baseUpd = (p.baseUpdatedAt === undefined || p.baseUpdatedAt === null) ? '' : String(p.baseUpdatedAt).trim();
    if (baseUpd) {
      if (canonRow < 0 || canonUpd !== baseUpd) {
        throw new Error('Kalender Pendidikan telah diubah oleh pengguna/perangkat lain. Muat ulang data sebelum menyimpan.');
      }
    }

    const nowIso = new Date().toISOString();
    const rowObj = {
      ID: id,
      SekolahID: sekolahId,
      TahunAjaran: ta,
      HariKerja: String(hariKerja),
      EventsJson: eventsJson,
      UpdatedAt: nowIso
    };
    const hdrs = _ensureSheetHeaders_(sh, KAL_HEADERS_, KAL_HEADERS_);
    const vals = hdrs.map(h => (rowObj[h] !== undefined ? rowObj[h] : ''));
    const targetRow = canonRow > 0 ? canonRow : (sh.getLastRow() + 1);
    if (targetRow > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), Math.max(10, targetRow - sh.getMaxRows()));
    const rng = sh.getRange(targetRow, 1, 1, hdrs.length);
    rng.setNumberFormat('@');
    rng.setValues([vals]);

    // Hapus baris duplikat fisik (kunci SekolahID+TA) selain baris kanonik.
    dupRows.filter(r => r !== targetRow).sort((a, b) => b - a).forEach(r => sh.deleteRow(r));

    try { _dashCacheClear_(); } catch (e) { /* cache opsional */ }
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
