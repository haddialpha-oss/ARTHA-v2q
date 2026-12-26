    const dipakai = {}; const tambahan = [];
    (payload.rows || []).forEach((row, idx) => {
      const id = String(row.id || '').trim() || ['TP', fase, ta, kid, idx + 1].join('|');
      dipakai[id] = true;
      const src = [id, fase, ta, kid, String(row.cpId || ''), String(row.kodeTP || ''), String(row.deskripsiTP || ''),
        String(row.lingkupMateri || ''), Number(row.urutTP || 0), String(row.tingkat || ''), idx + 1, new Date().toISOString()];
      const vals = hdrs.map(h => { const i = headers.indexOf(h); return i === -1 ? '' : src[i]; });
      if (lama[id]) sh.getRange(lama[id], 1, 1, nCol).setValues([vals]); else tambahan.push(vals);
    });
    Object.keys(lama).filter(id => !dipakai[id]).map(id => lama[id]).sort((a, b) => b - a)
      .forEach(rr => { if (rr > 1 && rr <= sh.getLastRow()) sh.deleteRow(rr); });
    if (tambahan.length) {
      const start = sh.getLastRow() + 1;
      if (sh.getMaxRows() < start + tambahan.length - 1) sh.insertRowsAfter(sh.getMaxRows(), tambahan.length);
      sh.getRange(start, 1, tambahan.length, nCol).setValues(tambahan);
    }
    return { success: true, count: Object.keys(dipakai).length,
      sheet: SHEET_NAMES.PERENCANAAN_TP, barisTotal: sh.getLastRow() - 1,
      hdr: hdrs.filter(Boolean).join(',') };
  });
}

/** Simpan ATP (urutan TP + alokasi JP) untuk satu mapel di satu fase. */
function savePerencanaanATP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID','Fase','TahunAjaran','KurikulerID','ATPJson','UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_ATP, headers);
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = String(payload.tahunAjaran || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const nCol = Math.max(sh.getLastColumn(), headers.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    const lama = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues().forEach((r, i) => {
        if (String(r[col('Fase')] || '').trim().toUpperCase() !== fase) return;
        if (String(r[col('TahunAjaran')] || '') !== ta || String(r[col('KurikulerID')] || '') !== kid) return;
        const id = String(r[col('ID')] || '').trim(); if (id) lama[id] = i + 2;
      });
    }
    const id = ['ATP', fase, ta, kid].join('|');
    const atpJson = JSON.stringify(payload.atp || []);
    const nowIso = new Date().toISOString();
    const vals = [id, fase, ta, kid, atpJson, nowIso];
    if (lama[id]) {
      sh.getRange(lama[id], 1, 1, nCol).setValues([vals]);
    } else {
      sh.appendRow(vals);
    }
    return { success: true, id: id, count: (payload.atp || []).length };
  });
}

/** Baca ATP untuk satu mapel di satu fase. */
function getPerencanaanATP(fase, kurikulerId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const ta = String(settings.TahunAjaranAktif || '').trim();
  const f = String(fase || '').trim().toUpperCase();
  const kid = String(kurikulerId || '').trim();
  const rows = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_ATP)
    .filter(r => String(r.Fase || '').trim().toUpperCase() === f &&
                 String(r.TahunAjaran || '') === ta &&
                 String(r.KurikulerID || '') === kid);
  const atp = rows.length ? parseJsonSafe_(rows[0].ATPJson, []) : [];
  return { success: true, atp: atp, tahunAjaran: ta, fase: f, kurikulerId: kid };
}

/** Sekali-jalan (jalankan dari editor GAS): skema PerencanaanCP/TP dari KelasID → Fase.
 *  Data lama disimpan di sheet *_lama_v1 (aman dihapus manual nanti). Idempoten. */
function migrasiPerencanaanFase() {
  const ss = _getSpreadsheet_();
  const defs = [
    { name: 'PerencanaanCP', hdr: ['ID','Fase','TahunAjaran','KurikulerID','Elemen','Capaian','Urutan','UpdatedAt'] },
    { name: 'PerencanaanTP', hdr: ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','Urutan','UpdatedAt'] }
  ];
  defs.forEach(d => {
    const sh = ss.getSheetByName(d.name);
    if (!sh) return;
    const hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x || '').trim());
    if (hdr.indexOf('Fase') !== -1) { Logger.log(d.name + ': sudah fase-based, lewati.'); return; }
    const lamaName = d.name + '_lama_v1';
    const lama = ss.getSheetByName(lamaName); if (lama) ss.deleteSheet(lama);
    sh.setName(lamaName);
    const baru = ss.insertSheet(d.name);
    baru.getRange(1, 1, 1, d.hdr.length).setValues([d.hdr]);
    Logger.log('✅ ' + d.name + ': lama → ' + lamaName + ', baru (fase-based) dibuat.');
  });
}
/* ================= R4.3 PROTA & PROMES ================= */
function getProtaData(fase, kurikulerId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const ta = String(getSettingsMap_(ss).TahunAjaranAktif || '').trim();
  const rows = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_PROTA)
    .filter(r => String(r.Fase || '').trim().toUpperCase() === String(fase || '').trim().toUpperCase() &&
                 String(r.TahunAjaran || '') === ta &&
                 String(r.KurikulerID || '') === String(kurikulerId || '').trim());
  return { success: true, prota: rows.length ? parseJsonSafe_(rows[0].ProtaJson, []) : [] };
}

function savePerencanaanProta(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID','KelasID','TahunAjaran','KurikulerID','ProtaJson','UpdatedAt','Fase'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROTA, headers);
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = String(payload.tahunAjaran || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const nCol = Math.max(sh.getLastColumn(), headers.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    const id = ['PROT', fase, ta, kid].join('|');
    const obj = { ID: id, KelasID: '', TahunAjaran: ta, KurikulerID: kid,
      ProtaJson: JSON.stringify(payload.rows || []), UpdatedAt: new Date().toISOString(), Fase: fase };
    const vals = hdrs.map(h => (obj[h] === undefined ? '' : String(obj[h])));
    let target = -1;
    if (sh.getLastRow() > 1) {
      const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) { target = i + 2; break; }
    }
    if (target > 0) { const r = sh.getRange(target, 1, 1, nCol); r.setNumberFormat('@'); r.setValues([vals]); }
    else sh.appendRow(vals);
    return { success: true, count: (payload.rows || []).length };
  });
}

function getPromesData(kelasId, semester, kurikulerId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const ta = String(settings.TahunAjaranAktif || '').trim();
  const kid = String(kurikulerId || '').trim();
  const kelasIdN = String(kelasId || '').trim();
  const sem = String(semester || 'Ganjil').trim();
  let mingguTotal = 0;
  const org = getPengorganisasianListMapped_(ss).find(o =>
    String(o.kelasId) === kelasIdN && (!ta || String(o.tahunAjaran) === ta));
  if (org) mingguTotal = sem === 'Genap' ? Number(org.mingguSem2 || 0) : Number(org.mingguSem1 || 0);
  const rows = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_PROMES)
    .filter(r => String(r.KelasID || '') === kelasIdN && String(r.TahunAjaran || '') === ta &&
                 String(r.Semester || '') === sem && String(r.KurikulerID || '') === kid);
  const saved = rows.length ? parseJsonSafe_(rows[0].PromesJson, {}) : {};
  return { success: true, mingguTotal: mingguTotal, map: saved.map || {},
    stsWeek: Number(saved.stsWeek || 0), sasWeek: Number(saved.sasWeek || 0), acts: saved.acts || [] };
}

function savePerencanaanPromes(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','PromesJson','UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROMES, headers);
    const ta = String(payload.tahunAjaran || '').trim();
    const sem = String(payload.semester || 'Ganjil').trim();
    const kelasId = String(payload.kelasId || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!kelasId || !kid) throw new Error('Rombel/mapel belum dipilih.');
    const id = ['PROMES', kelasId, ta, sem, kid].join('|');
    const obj = { ID: id, KelasID: kelasId, TahunAjaran: ta, Semester: sem, KurikulerID: kid,
      PromesJson: JSON.stringify({ map: payload.map || {}, stsWeek: payload.stsWeek || 0,
        sasWeek: payload.sasWeek || 0, acts: payload.acts || [] }),
      UpdatedAt: new Date().toISOString() };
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
  if (idxKel >= 0 && idxKel !== 12) Logger.log('⚠ Kelompok di kolom ' + (idxKel + 1) + ' (idealnya 13) — cek urutan header saveKurikuler');
  const rombelList = getRombelList();
  if (rombelList.length) {
    const kid = rombelList[0].id;
    const res = getMapelMuridData(kid, '2026/2027', 'Ganjil');
    Logger.log('getMapelMuridData: ' + res.enrollment.length + ' enrollment, ' + res.mapelKelompok.length + ' mapel kelompok');
    const dry = autoSeedMapelMurid({ kelasId: kid, tahunAjaran: '2026/2027', semester: 'Ganjil', dryRun: true });
