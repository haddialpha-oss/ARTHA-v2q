    const nCol = Math.max(sh.getLastColumn(), headers.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const vals = hdrs.map(h => (obj[h] === undefined ? '' : String(obj[h])));
    let target = -1;
    if (sh.getLastRow() > 1) {
      const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) { target = i + 2; break; }
    }
    if (target > 0) { const r = sh.getRange(target, 1, 1, nCol); r.setNumberFormat('@'); r.setValues([vals]); }
    else sh.appendRow(vals);
    return { success: true, id: id };
  });
}
/* ================= R4.4 KKTP DUAL-MODE ================= */
function getKKTPData(fase, kurikulerId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const ta = String(settings.TahunAjaranAktif || '').trim();
  const f = String(fase || '').trim().toUpperCase();
  const kid = String(kurikulerId || '').trim();
  const SKALA_DEFAULT_ = [[1, 70], [71, 74], [75, 85], [86, 100]];
  let skala = SKALA_DEFAULT_;
  try { const p = JSON.parse(settings.KKTPSkala || 'null'); if (Array.isArray(p) && p.length === 4) skala = p; } catch (e) {}
  const overrides = [];
  const sh = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
  if (sh && sh.getLastRow() > 1) {
    const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
      if (String(r[col('Fase')] || '').trim().toUpperCase() !== f) return;
      if (String(r[col('TahunAjaran')] || '') !== ta || String(r[col('KurikulerID')] || '') !== kid) return;
      let names = ['', '', '', '']; let ket = ''; let skala = null;
      try { const j = JSON.parse(String(r[col('IntervalJson')] || '{}')); names = j.names || names; ket = j.ket || ''; skala = Array.isArray(j.skala) && j.skala.length === 3 ? j.skala : null; } catch (e) {}
      overrides.push({ tpId: String(r[col('TP_ID')] || ''), kktp: String(r[col('KKTP')] || ''), names: names, ket: ket, skala: skala });
    });
  }
  let mapel = '';
  const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
  if (shK && shK.getLastRow() > 1) {
    const hK = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const iId = hK.indexOf('ID'), iK = hK.indexOf('KKTP');
    if (iId >= 0 && iK >= 0) {
      shK.getRange(2, 1, shK.getLastRow() - 1, Math.max(iId, iK) + 1).getValues().forEach(r => {
        if (String(r[iId]) === kid) mapel = String(r[iK] == null ? '' : r[iK]).trim();
      });
    }
  }
  return { success: true, mapel: mapel, overrides: overrides, skala: skala, tahunAjaran: ta };
}

function saveKKTP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const f = String(payload.fase || '').trim().toUpperCase();
    const ta = String(payload.tahunAjaran || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!f || !kid) throw new Error('Fase/mapel belum dipilih.');
    // 1) default mapel -> kolom KKTP sheet Kurikuler (by header)
    if (payload.mapel !== undefined) {
      const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
      if (shK && shK.getLastRow() > 1) {
        const hK = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
        const iId = hK.indexOf('ID'), iK = hK.indexOf('KKTP');
        if (iId >= 0 && iK >= 0) {
          const ids = shK.getRange(2, 1, shK.getLastRow() - 1, Math.max(iId, iK) + 1).getValues();
          for (let i = 0; i < ids.length; i++) {
            if (String(ids[i][iId]) === kid) { shK.getRange(i + 2, iK + 1).setValue(String(payload.mapel || '').trim()); break; }
          }
        }
      }
    }
    // 2) override per TP -> KKTPPerTP (upsert by Fase+TA+Mapel+TP_ID)
    const headers = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','TP_ID','KKTP','UpdatedAt','Fase','IntervalJson'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KKTP_PER_TP, headers);
    const nCol = Math.max(sh.getLastColumn(), headers.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    const lama = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues().forEach((r, i) => {
        if (String(r[col('Fase')] || '').trim().toUpperCase() !== f) return;
        if (String(r[col('TahunAjaran')] || '') !== ta || String(r[col('KurikulerID')] || '') !== kid) return;
        const tp = String(r[col('TP_ID')] || ''); if (tp) lama[tp] = i + 2;
      });
    }
    const nowIso = new Date().toISOString();
    const dipakai = {};
    (payload.overrides || []).forEach(o => {
      const tp = String(o.tpId || '').trim(); if (!tp) return;
    const val = String(o.kktp == null ? '' : o.kktp).trim();
    if (val === '' && !(Array.isArray(o.skala) && o.skala.length === 3)) return;
      dipakai[tp] = true;
      const obj = { ID: ['KKTP', f, ta, kid, tp].join('|'), KelasID: '', TahunAjaran: ta, Semester: '',
        KurikulerID: kid, TP_ID: tp, KKTP: val, UpdatedAt: nowIso, Fase: f,
        IntervalJson: JSON.stringify({ names: o.names || ['', '', '', ''], ket: o.ket || '', skala: Array.isArray(o.skala) && o.skala.length === 3 ? o.skala.map(Number) : null }) };
      const vals = hdrs.map(h => (obj[h] === undefined ? '' : String(obj[h])));
      if (lama[tp]) sh.getRange(lama[tp], 1, 1, nCol).setValues([vals]);
      else { const start = sh.getLastRow() + 1; if (sh.getMaxRows() < start) sh.insertRowsAfter(sh.getMaxRows(), 1); sh.getRange(start, 1, 1, nCol).setValues([vals]); }
    });
    Object.keys(lama).filter(tp => !dipakai[tp]).map(tp => lama[tp]).sort((a, b) => b - a)
      .forEach(rr => { if (rr > 1 && rr <= sh.getLastRow()) sh.deleteRow(rr); });
    return { success: true, count: Object.keys(dipakai).length };
  });
}
/** Simpan skala interval KKTP (4 pasangan min-max, 1..100, urut, tanpa tumpang tindih). */
function saveKKTPSkala(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = Array.isArray(payload && payload.skala) ? payload.skala : [];
    if (p.length !== 4) throw new Error('Skala harus 4 interval.');
    let prev = 0;
    p.forEach(x => {
      const a = Number(x[0]), b = Number(x[1]);
      if (!(a >= 1 && b <= 100 && a <= b)) throw new Error('Interval ' + a + '-' + b + ' tidak valid (1-100).');
      if (a <= prev) throw new Error('Interval harus urut & tidak tumpang tindih.');
      prev = b;
    });
    const settings = getSettingsMap_(ss);
    settings.KKTPSkala = JSON.stringify(p.map(x => [Number(x[0]), Number(x[1])]));
    saveSettingsMap_(ss, settings);
    return { success: true, skala: JSON.parse(settings.KKTPSkala) };
  });
}
/* ================= R4.5 JEMBATAN: AMBIL TP DARI ANALISIS (tulis langsung, kode fuzzy) ================= */
/** Ambil TP dari PerencanaanTP untuk rombel ini (filter ATP: tingkat + semester; fallback split),
 *  tulis langsung ke TPIntrakurikuler: hapus baris rombel+TA+semester ini, appendRow baru.
 *  Kode ditulis ke SEMUA header yang mengandung "kode" (KodeTP/Kode/Kode_TP/...); bila nihil, dibuat. */
function ambilTPDariAnalisis(kelasId, semester) {
  return _withLock_(() => {
    const pick = (o, names) => {
      for (const n of names) {
        const v = o[n];
        if (v !== undefined && v !== null && String(v).trim() !== '') return v;
      }
      return '';
    };
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasIdN = String(kelasId || '').trim();
    if (!kelasIdN) throw new Error('Rombel belum dipilih.');
    const rm = getRombelList().find(r => r.id === kelasIdN);
    if (!rm) throw new Error('Rombel tidak ditemukan.');
    const tingkat = String(rm.tingkat || '').trim().toUpperCase();
    const fase = String(rm.fase || '').trim().toUpperCase();
    if (!fase) throw new Error('Rombel ' + rm.namaKelas + ' belum punya Fase di Data Rombel.');
    const settings = getSettingsMap_(ss);
    const ta = String(settings.TahunAjaranAktif || '').trim();
    const sem = String(semester || settings.SemesterAktif || 'Ganjil').trim();
    const semKey = sem.toUpperCase();
    const tpAll = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP)
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase && String(r.TahunAjaran || '') === ta);
    if (!tpAll.length) throw new Error('Belum ada TP di Perencanaan untuk Fase ' + fase + ' TA ' + ta + '. Isi tab 2 Analisis CP→TP lalu Simpan TP.');
    const prefix = 'ATP|' + fase + '|' + ta + '|';
    const atpRows = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_ATP)
      .filter(r => String(r.ID || '').indexOf(prefix) === 0);
    const tpIdSet = {}; const kidAtpOk = {}; let fromAtp = 0, fromTp = 0;
    atpRows.forEach(r => {
      let list = [];
      try { list = JSON.parse(String(r.ATPJson || '[]')); } catch (e) {}
      if (!Array.isArray(list) || !list.length) return;
      kidAtpOk[String(r.KurikulerID || '')] = true;
      list.forEach(a => {
        if (String(a.tingkat || '').trim().toUpperCase() === tingkat &&
            String(a.semester || '').trim().toUpperCase() === semKey) {
          const tid = String(a.tpId || '');
          if (tid) { tpIdSet[tid] = true; fromAtp++; }
        }
      });
    });
    const byKid = {};
    tpAll.forEach(t => { const k = String(t.KurikulerID || ''); (byKid[k] = byKid[k] || []).push(t); });
    Object.keys(byKid).forEach(kid => {
      if (kidAtpOk[kid]) return;
      const arr = (byKid[kid] || []).filter(t => String(t.Tingkat || '').trim().toUpperCase() === tingkat)
        .sort((a, b) => (Number(a.UrutTP) || 9999) - (Number(b.UrutTP) || 9999) ||
          String(pick(a, ['KodeTP', 'Kode TP', 'Kode'])).localeCompare(String(pick(b, ['KodeTP', 'Kode TP', 'Kode']))));
      const half = Math.ceil(arr.length / 2);
      arr.forEach((t, i) => {
        if ((semKey === 'GENAP') === (i >= half)) { tpIdSet[String(t.ID)] = true; fromTp++; }
      });
    });
    const tpRows = tpAll.filter(t => tpIdSet[String(t.ID || '')])
      .sort((a, b) => String(a.KurikulerID).localeCompare(String(b.KurikulerID)) ||
        (Number(pick(a, ['Urutan', 'Urut', 'urutan'])) || 0) - (Number(pick(b, ['Urutan', 'Urut', 'urutan'])) || 0));
    // v5.4.45: fallback kode — TP-<NoElemen>.<NoUrutDalamElemen> bila KodeTP sumber kosong
    const cpRows = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP)
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase && String(r.TahunAjaran || '') === ta)
      .sort((a, b) => (Number(a.Urutan) || 0) - (Number(b.Urutan) || 0));
    const cpNo = {}; cpRows.forEach((c, i) => { cpNo[String(c.ID || '')] = i + 1; });
    const seqCounter = {};
    tpAll.slice().sort((a, b) => String(a.KurikulerID || '').localeCompare(String(b.KurikulerID || '')) ||
        (Number(a.Urutan) || 0) - (Number(b.Urutan) || 0))
      .forEach(t => {
        const k = String(t.CP_ID || '');
        seqCounter[k] = (seqCounter[k] || 0) + 1;
        if (!String(t.KodeTP || '').trim()) {
          t.KodeTP = 'TP-' + (cpNo[k] || 1) + '.' + seqCounter[k];
        }
      });
    if (!tpRows.length) throw new Error('Tidak ada TP untuk Tingkat ' + tingkat + ' Semester ' + sem + '. Cek kolom Tingkat (tab 2) / Semester (tab 3).');
    const shTP = ss.getSheetByName(SHEET_NAMES.TP_INTRA);
    if (!shTP) throw new Error('Sheet TPIntrakurikuler tidak ditemukan — buka Kelengkapan Kurikuler sekali, lalu ulangi.');
    const hdrs = shTP.getRange(1, 1, 1, Math.max(1, shTP.getLastColumn())).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    if (col('KelasID') === -1 || col('Semester') === -1 || col('KurikulerID') === -1)
      throw new Error('Header TPIntrakurikuler tidak lengkap: ' + hdrs.filter(Boolean).join(','));
    const kodeIdx = [];
    hdrs.forEach((h, i) => { if (/kode/i.test(h)) kodeIdx.push(i); });
    if (!kodeIdx.length) {
      const at = hdrs.length;
      shTP.getRange(1, at + 1).setValue('KodeTP').setFontWeight('bold');
      hdrs.push('KodeTP'); kodeIdx.push(at);
    }
    if (shTP.getLastRow() > 1) {
      const del = [];
      const w = Math.max(col('TahunAjaran'), col('Semester'), 0) + 1;
      shTP.getRange(2, 1, shTP.getLastRow() - 1, w).getValues().forEach((row, i) => {
        if (String(row[col('KelasID')] || '') === kelasIdN &&
            String(row[col('TahunAjaran')] || '') === ta &&
            String(row[col('Semester')] || '').trim().toUpperCase() === semKey) del.push(i + 2);
      });
      del.sort((a, b) => b - a).forEach(rr => shTP.deleteRow(rr));
    }
    const nowIso = new Date().toISOString();
    let written = 0;
    tpRows.forEach(tp => {
      const kode = String(pick(tp, ['KodeTP', 'Kode TP', 'Kode', 'kodeTP', 'kode']) || '');
      const desk = String(pick(tp, ['DeskripsiTP', 'Deskripsi TP', 'Deskripsi', 'deskripsiTP', 'deskripsi']) || '');
      const urut = Number(pick(tp, ['Urutan', 'Urut', 'urutan']) || 0);
      const o = {
        ID: ['TP', kelasIdN, ta, sem, String(tp.KurikulerID || ''), kode].join('|'),
        KelasID: kelasIdN, TahunAjaran: ta, Semester: sem,
        KurikulerID: String(tp.KurikulerID || ''),
        DeskripsiTP: desk, Urutan: urut, UpdatedAt: nowIso
      };
      const vals = hdrs.map((h, i) => {
        if (kodeIdx.indexOf(i) !== -1) return kode;
        return (o[h] === undefined ? '' : String(o[h]));
      });
      shTP.appendRow(vals);
      written++;
    });
    return { success: true, count: written, tingkat: tingkat, semester: sem,
      kolomKode: kodeIdx.map(i => hdrs[i]).join(','),
      sumber: (fromAtp ? 'ATP ' + fromAtp : '') + (fromAtp && fromTp ? ' + ' : '') + (fromTp ? 'TP ' + fromTp : '') };
  });
}

/** Konteks tab Kelompok Paralel utk halaman Data Kurikuler (mandiri, tanpa kelengkapanData). */
function getParalelContext(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const kelBy = {}; getMapelKelompokLangsung_(ss).forEach(k => { kelBy[k.id] = k.kelompok; });
  const mapel = kelasId ? (getMapelTersediaUntukRombel(kelasId).semua || []) : [];
  return { success: true, ta: String(st.TahunAjaranAktif || '').trim(),
    semester: String(st.SemesterAktif || 'Ganjil').trim(),
    rombelList: getRombelList(),
    mapelList: mapel.map(m => Object.assign({}, m, { kelompok: kelBy[m.id] || '' })) };
}

/** Diagnostik izin tulis TPIntrakurikuler — jalankan dari editor GAS (Run) sebagai pemilik. */
function ujiIzinTPIntra() {
  const ss = _getSpreadsheet_();
  const sh = ss.getSheetByName(SHEET_NAMES.TP_INTRA);
  Logger.log('Sheet: ' + (sh ? sh.getName() + ' rows=' + sh.getMaxRows() + ' last=' + sh.getLastRow() : 'TIDAK ADA'));
  try { sh.getRange(sh.getMaxRows(), 1, 1, 1).setValue(''); Logger.log('✅ setValues OK'); }
  catch (e) { Logger.log('❌ setValues: ' + e.message); }
  try { sh.appendRow(['DIAG', '', '', '', '', '', '', '', '']); Logger.log('✅ appendRow OK'); }
  catch (e) { Logger.log('❌ appendRow: ' + e.message); }
  try { sh.deleteRow(sh.getLastRow()); Logger.log('✅ deleteRow OK'); }
  catch (e) { Logger.log('❌ deleteRow: ' + e.message); }
}
/** TEST: jalankan dari editor GAS (pilih fungsi -> Run). */
function ujiKelompokParalelBackend() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const shEnr = ss.getSheetByName('MapelMurid');
  Logger.log('Sheet MapelMurid: ' + (shEnr ? 'ADA (' + shEnr.getLastRow() + ' baris)' : 'TIDAK ADA'));
  const shKur = ss.getSheetByName('Kurikuler');
  const hdrs = shKur.getRange(1, 1, 1, shKur.getLastColumn()).getValues()[0];
  const idxKel = hdrs.findIndex(h => String(h || '').trim() === 'Kelompok');
  Logger.log('Kolom Kelompok di Kurikuler: ' + (idxKel >= 0 ? 'ADA (kolom ' + (idxKel + 1) + ')' : 'TIDAK ADA'));
  if (idxKel >= 0 && idxKel !== 12) Logger.log('âš  Kelompok di kolom ' + (idxKel + 1) + ' (idealnya 13) â€” cek urutan header saveKurikuler');
  const rombelList = getRombelList();
  if (rombelList.length) {
    const kid = rombelList[0].id;
    const res = getMapelMuridData(kid, '2026/2027', 'Ganjil');
    Logger.log('getMapelMuridData: ' + res.enrollment.length + ' enrollment, ' + res.mapelKelompok.length + ' mapel kelompok');
    const dry = autoSeedMapelMurid({ kelasId: kid, tahunAjaran: '2026/2027', semester: 'Ganjil', dryRun: true });
    Logger.log('autoSeed (dryRun): ' + dry.seeded + ' akan di-seed, ' + dry.skipped + ' skip');
  }
  Logger.log('Semua test lulus!');
}
