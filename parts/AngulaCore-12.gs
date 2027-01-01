      _normTP_(t.deskripsiTP) === _normTP_(tpObj.tpText) && _normTP_(t.kurikulerId) === _normTP_(tpObj.kurikulerId)
    ) || (perData.tpList || []).find(t => _normTP_(t.deskripsiTP) === _normTP_(tpObj.tpText));
    if (perTP) {
      lingkupMateri = perTP.lingkupMateri || '';
      const protaRows = getProtaRows(tpObj.kurikulerId);
      const hit = protaRows.find(p => String(p.tpId) === String(perTP.id) &&
        (semNorm === 'semua' || _normTP_(p.semester) === semNorm));
      if (hit && hit.minggu) { jumlahMinggu = Number(hit.minggu); sumber = 'Prota'; }
    }
    const alokasiJP = tpObj.alokasiJP || (jumlahMinggu * 2);
    const jpPerPertemuan = Math.max(1, Math.round(alokasiJP / jumlahMinggu));
    const totalMenit = jpPerPertemuan * durasiJP;
    return {
      id: tpObj.id,
      success: true, mapel, fase: faseN,
      tpText: tpObj.tpText,
      tpNo: String(tpObj.tpNo || '').replace(/^TP-?/i, ''),
      kodeTP: String(tpObj.tpNo || tpObj.kodeTP || ''),
      tingkat: tingkatN, semester: semester,
      rombel: rombelObj.namaKelas || rombel,
      jumlahMinggu, sumberJumlahMinggu: sumber, jpPerPertemuan, alokasiJP, durasiJP, totalMenit,
      elemen: tpObj.elemen || lingkupMateri || '',
      cpText: tpObj.cpText || '',
      lingkupMateri: lingkupMateri || tpObj.elemen || tpObj.tpText,
      muridNames: muridNames,
      profil: profil
    };
  });

  return {
    success: true, mapel, fase: faseN, tingkat: tingkatN, semester,
    tahunAjaran, rombelId: kelasId, rombel: rombelObj.namaKelas || rombel,
    profil, muridNames, items
  };
}

function getRPMDataSLB(mapel, fase, tpVal, tingkat, semester, rombel) {
  const base = getRPMData(mapel, fase, tpVal, tingkat, semester, rombel);
  const ss = _getSpreadsheet_(); const st = getSettingsMap_(ss);
  const sekolahAktif = String(st.SekolahAktif || 'SCH-001');
  const rombelList = getRombelList();
  const rombelObj = rombelList.find(r=>String(r.id)===String(rombel)||String(r.namaKelas||'')===String(rombel));
  const kelasId = rombelObj ? rombelObj.id : '';
  const rombelNama = rombelObj ? String(rombelObj.namaKelas || rombel) : String(rombel || '');
  // v5.9.27: perbaiki getMuridData(kelasId) -> daftar murid mapped kelas ini
  const muridList = getMuridListMapped_(ss, false, rombelList)
    .filter(m => String(m.kelasId) === String(kelasId) && String(m.statusMurid || 'Aktif') !== 'Nonaktif')
    .map(m => ({
      nama: String(m.namaPesertaDidik || ''),
      hambatan: String(m.jenisKebutuhanKhusus || 'Tidak Ada'),
      kebutuhan: String(m.catatan || '')
    })).filter(x => x.nama);

  // Enrich elemen & CP dari Perencanaan (v5.9.27)
  try {
    const perDataEn = getPerencanaanData(fase);
    const perTP = (perDataEn.tpList || []).find(t =>
      _normTP_(t.deskripsiTP) === _normTP_(tpVal) &&
      (_normTP_(t.kurikulerId) === _normTP_(mapel) || !mapel));
    if (perTP) {
      const cpEn = (perDataEn.cpList || []).find(c => String(c.id) === String(perTP.cpId));
      if (cpEn) {
        base.elemen = cpEn.elemen || base.elemen;
        base.cpText = cpEn.capaian || base.cpText;
      }
    }
  } catch (e) {}

  // Add asesmenPerMurid: ketunaan, gaya belajar, IAP, akademik kesiapan
  const asesmenPerMurid = muridList.map(m => {
    // 1. Ketunaan dari diagnosis disabilitas
    const diag = getDiagnosisRingkas(rombelNama, m.nama);
    const ketunaan = (diag && diag.success && diag.diagnosis && diag.diagnosis.length > 0)
      ? diag.diagnosis.map(d => d.nama).join(', ')
      : 'Belum diasesmen';

    // 2. Gaya belajar terkini
    const gb = getLatestGayaBelajar(rombelNama, m.nama);
    const gayaBelajar = gb ? {
      visual: gb.skorV, auditor: gb.skorA, kinestetik: gb.skorK, hasilAkhir: gb.hasilAkhir
    } : { visual: 0, auditor: 0, kinestetik: 0, hasilAkhir: '' };

    // 3. IAP terkini
    const iap = getLatestIAP(rombelNama, m.nama);
    const iapData = iap && iap.hasData ? iap : { hasData: false, instruments: {}, tanggal: '' };

    // 4. Akademik kesiapan (filter Kesiapan by rombel/murid/mapel/fase/elemen/tp)
    const akademik = getAkademikKesiapan(rombelNama, m.nama, mapel, fase, '', tpVal);
    const akademikKesiapan = akademik && akademik.list ? {
      kuat: akademik.list.filter(i => i.skor >= 3).map(i => {
        let label = '';
        if (i.skor === 1) label = 'Bantuan Penuh';
        else if (i.skor === 2) label = 'Banyak Bantuan';
        else if (i.skor === 3) label = 'Sedikit Bantuan';
        else if (i.skor === 4) label = 'Mandiri';
        return i.indikator + ' (' + label + ')';
      }),
      lemah: akademik.list.filter(i => i.skor > 0 && i.skor < 3).map(i => {
        let label = '';
        if (i.skor === 1) label = 'Bantuan Penuh';
        else if (i.skor === 2) label = 'Banyak Bantuan';
        else if (i.skor === 3) label = 'Sedikit Bantuan';
        else if (i.skor === 4) label = 'Mandiri';
        return i.indikator + ' (' + label + ')';
      })
    } : { kuat: [], lemah: [] };

    return {
      nama: m.nama,
      ketunaan: ketunaan,
      gayaBelajar: gayaBelajar,
      iap: iapData,
      akademikKesiapan: akademikKesiapan
    };
  });

  base.muridList = asesmenPerMurid;
  return base;
}

/* ================= TAHAP 1 (v5.9.31): KKTP INTERVAL + RAPOR ================= */
const KKTP_SKALA_DEFAULT_SRV_ = [[1, 70], [71, 74], [75, 85], [86, 100]];

/** Skala interval KKTP global (Settings.KKTPSkala) — 4 pasang [min,max]. */
function getKKTPSkalaGlobal_(ss) {
  try {
    const st = getSettingsMap_(ss);
    const p = JSON.parse(st.KKTPSkala || 'null');
    if (Array.isArray(p) && p.length === 4) {
      const ok = p.every((x, i) => Array.isArray(x) && x.length === 2 &&
        Number(x[0]) >= 1 && Number(x[1]) <= 100 && Number(x[0]) <= Number(x[1]) &&
        (i === 0 || Number(x[0]) > Number(p[i - 1][1])));
      if (ok) return p.map(x => [Number(x[0]), Number(x[1])]);
    }
  } catch (e) { /* skala tidak valid: pakai default */ }
  return KKTP_SKALA_DEFAULT_SRV_.map(x => x.slice());
}

/** Semua override KKTP per TP (Fase+TA+Kurikuler+TP_ID) untuk sekolah aktif + resolusi KodeTP. */
function getKKTPIntervalInfo_(ss) {
  const skala = getKKTPSkalaGlobal_(ss);
  const aktif = _sekolahAktif_(ss);
  const perTP = {};
  try {
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP)).forEach(r => {
      const id = String(r.ID || '').trim();
      if (!id) return;
      perTP[id] = {
        kodeTP: String(r.KodeTP || '').trim(),
        kurikulerId: String(r.KurikulerID || '').trim(),
        fase: String(r.Fase || '').trim().toUpperCase(),
        tahunAjaran: String(r.TahunAjaran || '').trim()
      };
    });
  } catch (e) { Logger.log('⚠ getKKTPIntervalInfo_ TP: ' + e.message); }
  const overrides = [];
  const sh = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
  if (sh && sh.getLastRow() > 1) {
    const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    const iFase = col('Fase'), iTa = col('TahunAjaran'), iKid = col('KurikulerID'), iTp = col('TP_ID');
    const iKktp = col('KKTP'), iInterval = col('IntervalJson'), iSid = col('SekolahID');
    if (iTp >= 0) {
      sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
        const sid = iSid >= 0 ? String(r[iSid] || '').trim() : '';
        if (sid && sid !== aktif) return;
        const tpId = String(r[iTp] || '').trim();
        if (!tpId) return;
        const meta = perTP[tpId] || {};
        let names = ['', '', '', ''], ket = '', skalaRow = null;
        try {
          const j = JSON.parse(String((iInterval >= 0 ? r[iInterval] : '') || '{}'));
          if (Array.isArray(j.names)) names = j.names;
          ket = String(j.ket || '');
          if (Array.isArray(j.skala) && j.skala.length === 3) skalaRow = j.skala.map(Number);
        } catch (e) { /* IntervalJson kosong/rusak: pakai default */ }
        const kktpRaw = iKktp >= 0 ? r[iKktp] : '';
        overrides.push({
          fase: String((iFase >= 0 ? r[iFase] : '') || meta.fase || '').trim().toUpperCase(),
          tahunAjaran: String((iTa >= 0 ? r[iTa] : '') || meta.tahunAjaran || '').trim(),
          kurikulerId: String((iKid >= 0 ? r[iKid] : '') || meta.kurikulerId || '').trim(),
          tpId: tpId,
          kodeTP: meta.kodeTP || '',
          kktp: String(kktpRaw == null ? '' : kktpRaw).trim(),
          names: names,
          ket: ket,
          skala: skalaRow
        });
      });
    }
  }
  return { skala: skala, overrides: overrides };
}

/* ---------- RAPOR (catatan wali, kenaikan kelas, serah terima) ---------- */
const RAPOR_HEADERS_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID',
  'CatatanWali', 'Keputusan', 'KelasTujuan', 'KeputusanCatatan',
  'TglSerah', 'Penerima', 'Hubungan', 'KetSerah', 'UpdatedAt', 'DeskripsiKoku', 'SekolahID'
];
const RAPOR_JENIS_ = {
  catatan: ['CatatanWali', 'DeskripsiKoku'],
  kenaikan: ['Keputusan', 'KelasTujuan', 'KeputusanCatatan'],
  serah: ['TglSerah', 'Penerima', 'Hubungan', 'KetSerah']
};
const RAPOR_KEPUTUSAN_ = ['Naik Kelas', 'Tidak Naik Kelas', 'Lulus', 'Tidak Lulus'];
const RAPOR_HUBUNGAN_ = ['Ayah', 'Ibu', 'Wali', 'Murid', 'Peserta Didik', 'Lainnya'];

function getRaporListMapped_(ss, kelasId) {
  return _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.RAPOR_MURID, RAPOR_HEADERS_))
    .filter(r => String(r.KelasID || '') === String(kelasId))
    .map(r => ({
      muridId: String(r.MuridID || ''),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || 'Ganjil'),
      catatanWali: String(r.CatatanWali || ''),
      deskripsiKoku: String(r.DeskripsiKoku || ''),
      keputusan: String(r.Keputusan || ''),
      kelasTujuan: String(r.KelasTujuan || ''),
      keputusanCatatan: String(r.KeputusanCatatan || ''),
      tglSerah: formatDateYMD_(r.TglSerah),
      penerima: String(r.Penerima || ''),
      hubungan: String(r.Hubungan || ''),
      ketSerah: String(r.KetSerah || '')
    }));
}

/** Jumlah Hadir/Sakit/Izin/Alpa per murid per TA + semester (dihitung di server). */
function getRaporPresensiRekap_(ss, kelasId) {
  const agg = {};
  getPresensiListMapped_(ss).forEach(p => {
    if (String(p.kelasId) !== String(kelasId) || !p.muridId) return;
    const k = String(p.status || '').trim().toUpperCase().charAt(0);
    if (!k || 'HSIA'.indexOf(k) === -1) return;
    const key = [p.muridId, p.tahunAjaran, p.semester].join('|');
    const a = agg[key] || (agg[key] = { muridId: p.muridId, tahunAjaran: p.tahunAjaran, semester: p.semester, h: 0, s: 0, i: 0, a: 0 });
    a[k.toLowerCase()]++;
  });
  return Object.keys(agg).map(k => agg[k]);
}

/** Semua data menu Rapor: data penilaian + settings lengkap (media/logo/TTD) + presensi + rapor + org. */
function getRaporData(kelasId) {
  ensureSheetsInitialized_();
  const data = getPenilaianData(kelasId);
  const ss = _getSpreadsheet_();
  data.settings = hydrateSettingsMedia_(getSettingsMap_(ss));
  data.kelasId = data.kelasId || String(kelasId || '').trim();
  data.presensiRekap = data.kelasId ? getRaporPresensiRekap_(ss, data.kelasId) : [];
  data.raporList = data.kelasId ? getRaporListMapped_(ss, data.kelasId) : [];
  data.orgList = (getPengorganisasianListMapped_(ss) || []).filter(o => String(o.kelasId || '') === String(data.kelasId || ''));
  return data;
}

/** Pas foto murid aktif satu rombel (dimuat terpisah karena berukuran besar): { muridId: dataUrl }. */
function getRaporFoto(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const out = {};
  _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID)).forEach(r => {
    if (String(r.KelasID || '') !== String(kelasId)) return;
    if (String(r.StatusMurid || 'Aktif') !== 'Aktif') return;
    let url = String(r.FotoUrl || '');
    const fid = String(r.FotoFileId || '');
    if (fid) {
      const fresh = driveFileToDataUrl_(fid, 'image/jpeg');
      if (fresh) url = fresh;
    }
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
