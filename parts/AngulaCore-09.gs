    const ka = String(settings.KelasAktif || '').trim();
    const t = rombels.find(r => r.namaKelas === ka) || rombels[0];
    f = t ? String(t.fase || '').trim().toUpperCase() : 'F';
  }
  const mapelList = getMapelTersediaUntukFase(f);
  const cp = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP))
    .filter(r => String(r.Fase || '').trim().toUpperCase() === f &&
      (!ta || !String(r.TahunAjaran || '').trim() || String(r.TahunAjaran || '').trim() === ta))
    .map(r => ({ id: String(r.ID), kurikulerId: String(r.KurikulerID || ''), elemen: String(r.Elemen || ''),
      capaian: String(r.Capaian || ''), urutan: Number(r.Urutan || 0) }));
  const tp = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP))
    .filter(r => String(r.Fase || '').trim().toUpperCase() === f &&
      (!ta || !String(r.TahunAjaran || '').trim() || String(r.TahunAjaran || '').trim() === ta))
    .map(r => ({ id: String(r.ID), kurikulerId: String(r.KurikulerID || ''), cpId: String(r.CP_ID || ''),
      kodeTP: String(r.KodeTP || ''), deskripsiTP: String(r.DeskripsiTP || ''),
      lingkupMateri: String(r.LingkupMateri || ''), urutTP: Number(r.UrutTP || 0), tingkat: String(r.Tingkat || ''),
      urutan: Number(r.Urutan || 0) }));
  return { success: true, settings: settings, fase: f, tahunAjaran: ta,
    semester: String(settings.SemesterAktif || 'Ganjil').trim(),
    rombelList: getRombelList(), mapelList: mapelList, cpList: cp, tpList: tp };
}

function savePerencanaanCP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const headers = ['ID','Fase','TahunAjaran','KurikulerID','Elemen','Capaian','Urutan','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_CP, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const nCol = hdrs.length;
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = String(payload.tahunAjaran || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const col = n => hdrs.indexOf(n);
    const lama = {}; const lamaSid = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues().forEach((r, i) => {
        if (String(r[col('Fase')] || '').trim().toUpperCase() !== fase) return;
        if (String(r[col('TahunAjaran')] || '') !== ta || String(r[col('KurikulerID')] || '') !== kid) return;
        const sid = col('SekolahID') >= 0 ? String(r[col('SekolahID')] || '').trim() : '';
        if (sid && sid !== aktif) return;
        const id = String(r[col('ID')] || '').trim(); if (id) { lama[id] = i + 2; lamaSid[id] = sid; }
      });
    }
    const dipakai = {}; const tambahan = [];
    (payload.rows || []).forEach((row, idx) => {
      const id = String(row.id || '').trim() || ['CP', fase, ta, kid, idx + 1].join('|');
      dipakai[id] = true;
      const src = [id, fase, ta, kid, String(row.elemen || ''), String(row.capaian || ''), idx + 1, new Date().toISOString(), lamaSid[id] || aktif];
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
      sheet: SHEET_NAMES.PERENCANAAN_CP, barisTotal: sh.getLastRow() - 1,
      hdr: hdrs.filter(Boolean).join(',') };
  });
}

function savePerencanaanTP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const headers = ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','LingkupMateri','UrutTP','Tingkat','Urutan','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_TP, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const nCol = hdrs.length;
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = String(payload.tahunAjaran || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const col = n => hdrs.indexOf(n);
    const lama = {}; const lamaSid = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues().forEach((r, i) => {
        if (String(r[col('Fase')] || '').trim().toUpperCase() !== fase) return;
        if (String(r[col('TahunAjaran')] || '') !== ta || String(r[col('KurikulerID')] || '') !== kid) return;
        const sid = col('SekolahID') >= 0 ? String(r[col('SekolahID')] || '').trim() : '';
        if (sid && sid !== aktif) return;
        const id = String(r[col('ID')] || '').trim(); if (id) { lama[id] = i + 2; lamaSid[id] = sid; }
      });
    }
    const dipakai = {}; const tambahan = [];
    (payload.rows || []).forEach((row, idx) => {
      const id = String(row.id || '').trim() || ['TP', fase, ta, kid, idx + 1].join('|');
      dipakai[id] = true;
      const src = [id, fase, ta, kid, String(row.cpId || ''), String(row.kodeTP || ''), String(row.deskripsiTP || ''),
        String(row.lingkupMateri || ''), Number(row.urutTP || 0), String(row.tingkat || ''), idx + 1, new Date().toISOString(), lamaSid[id] || aktif];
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
    const aktif = _sekolahAktif_(ss);
    const req = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','ATPJson','UpdatedAt','Fase','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_ATP, req);
    const hdrs = _ensureSheetHeaders_(sh, req, req);
    const nCol = hdrs.length;
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = String(payload.tahunAjaran || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const id = ['ATP', fase, ta, kid].join('|');
    let target = -1; let existingSid = '';
    if (sh.getLastRow() > 1) {
      const rows = sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues();
      const iId = hdrs.indexOf('ID'), iSid = hdrs.indexOf('SekolahID');
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][iId]) !== id) continue;
        const sid = iSid >= 0 ? String(rows[i][iSid] || '').trim() : '';
        if (sid && sid !== aktif) continue;
        target = i + 2; existingSid = sid; break;
      }
    }
    const obj = { ID: id, KelasID: '', TahunAjaran: ta, Semester: '', KurikulerID: kid,
      ATPJson: JSON.stringify(payload.atp || []), UpdatedAt: new Date().toISOString(), Fase: fase,
      SekolahID: existingSid || aktif };
    const vals = hdrs.map(h => (obj[h] === undefined ? '' : String(obj[h])));
    if (target > 0) { const r = sh.getRange(target, 1, 1, nCol); r.setNumberFormat('@'); r.setValues([vals]); }
    else sh.appendRow(vals);
    return { success: true, id: id, count: (payload.atp || []).length };
  });
}

/** Baca ATP untuk satu mapel di satu fase. */
function getPerencanaanATP(fase, kurikulerId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const ta = String(getSettingsMap_(ss).TahunAjaranAktif || '').trim();
  const f = String(fase || '').trim().toUpperCase();
  const kid = String(kurikulerId || '').trim();
  const idUnik = ['ATP', f, ta, kid].join('|');
  const hit = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_ATP))
    .find(r => String(r.ID || '') === idUnik);
  const atp = hit ? parseJsonSafe_(hit.ATPJson, []) : [];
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
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_PROTA))
    .filter(r => String(r.Fase || '').trim().toUpperCase() === String(fase || '').trim().toUpperCase() &&
                 String(r.TahunAjaran || '') === ta &&
                 String(r.KurikulerID || '') === String(kurikulerId || '').trim());
  return { success: true, prota: rows.length ? parseJsonSafe_(rows[0].ProtaJson, []) : [] };
}

function savePerencanaanProta(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const req = ['ID','KelasID','TahunAjaran','KurikulerID','ProtaJson','UpdatedAt','Fase','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROTA, req);
    const hdrs = _ensureSheetHeaders_(sh, req, req);
    const nCol = hdrs.length;
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = String(payload.tahunAjaran || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const id = ['PROT', fase, ta, kid].join('|');
    let target = -1; let existingSid = '';
    if (sh.getLastRow() > 1) {
      const rows = sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues();
      const iId = hdrs.indexOf('ID'), iSid = hdrs.indexOf('SekolahID');
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][iId]) !== id) continue;
        const sid = iSid >= 0 ? String(rows[i][iSid] || '').trim() : '';
        if (sid && sid !== aktif) continue;
        target = i + 2; existingSid = sid; break;
      }
    }
    const obj = { ID: id, KelasID: '', TahunAjaran: ta, KurikulerID: kid,
      ProtaJson: JSON.stringify(payload.rows || []), UpdatedAt: new Date().toISOString(), Fase: fase,
      SekolahID: existingSid || aktif };
    const vals = hdrs.map(h => (obj[h] === undefined ? '' : String(obj[h])));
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
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_PROMES))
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
    const aktif = _sekolahAktif_(ss);
    const req = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','PromesJson','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROMES, req);
    const hdrs = _ensureSheetHeaders_(sh, req, req);
    const nCol = hdrs.length;
    const ta = String(payload.tahunAjaran || '').trim();
    const sem = String(payload.semester || 'Ganjil').trim();
    const kelasId = String(payload.kelasId || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!kelasId || !kid) throw new Error('Rombel/mapel belum dipilih.');
    const id = ['PROMES', kelasId, ta, sem, kid].join('|');
    let target = -1; let existingSid = '';
    if (sh.getLastRow() > 1) {
      const rows = sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues();
      const iId = hdrs.indexOf('ID'), iSid = hdrs.indexOf('SekolahID');
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][iId]) !== id) continue;
        const sid = iSid >= 0 ? String(rows[i][iSid] || '').trim() : '';
        if (sid && sid !== aktif) continue;
        target = i + 2; existingSid = sid; break;
      }
    }
    const obj = { ID: id, KelasID: kelasId, TahunAjaran: ta, Semester: sem, KurikulerID: kid,
      PromesJson: JSON.stringify({ map: payload.map || {}, stsWeek: payload.stsWeek || 0,
        sasWeek: payload.sasWeek || 0, acts: payload.acts || [] }),
      UpdatedAt: new Date().toISOString(), SekolahID: existingSid || aktif };
    const vals = hdrs.map(h => (obj[h] === undefined ? '' : String(obj[h])));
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
  const aktif = _sekolahAktif_(ss);
  const SKALA_DEFAULT_ = [[1, 70], [71, 74], [75, 85], [86, 100]];
  let skala = SKALA_DEFAULT_;
  try { const p = JSON.parse(settings.KKTPSkala || 'null'); if (Array.isArray(p) && p.length === 4) skala = p; } catch (e) { /* KKTP skala tidak valid: pakai SKALA_DEFAULT_ */ }
  const overrides = [];
  const sh = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
  if (sh && sh.getLastRow() > 1) {
    const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    const iSid = col('SekolahID');
    sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
      if (String(r[col('Fase')] || '').trim().toUpperCase() !== f) return;
      if (String(r[col('TahunAjaran')] || '') !== ta || String(r[col('KurikulerID')] || '') !== kid) return;
      const sid = iSid >= 0 ? String(r[iSid] || '').trim() : '';
      if (sid && sid !== aktif) return;
      let names = ['', '', '', '']; let ket = ''; let skalaRow = null;
      try { const j = JSON.parse(String(r[col('IntervalJson')] || '{}')); names = j.names || names; ket = j.ket || ''; skalaRow = Array.isArray(j.skala) && j.skala.length === 3 ? j.skala : null; } catch (e) { /* IntervalJson kosong/rusak: pakai default */ }
      overrides.push({ tpId: String(r[col('TP_ID')] || ''), kktp: String(r[col('KKTP')] || ''), names: names, ket: ket, skala: skalaRow });
    });
  }
  let mapel = '';
  const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
  if (shK && shK.getLastRow() > 1) {
    const hK = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const iId = hK.indexOf('ID'), iK = hK.indexOf('KKTP'), iSidK = hK.indexOf('SekolahID');
    if (iId >= 0 && iK >= 0) {
      shK.getRange(2, 1, shK.getLastRow() - 1, Math.max(iId, iK, iSidK >= 0 ? iSidK : 0) + 1).getValues().forEach(r => {
        if (String(r[iId]) !== kid) return;
        const sid = iSidK >= 0 ? String(r[iSidK] || '').trim() : '';
        if (sid && sid !== aktif) return;
        mapel = String(r[iK] == null ? '' : r[iK]).trim();
      });
    }
  }
  return { success: true, mapel: mapel, overrides: overrides, skala: skala, tahunAjaran: ta };
}

function saveKKTP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const f = String(payload.fase || '').trim().toUpperCase();
    const ta = String(payload.tahunAjaran || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!f || !kid) throw new Error('Fase/mapel belum dipilih.');
    // 1) default mapel -> kolom KKTP sheet Kurikuler (by header)
    if (payload.mapel !== undefined) {
      const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
      if (shK && shK.getLastRow() > 1) {
        const hK = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
        const iId = hK.indexOf('ID'), iK = hK.indexOf('KKTP'), iSidK = hK.indexOf('SekolahID');
        if (iId >= 0 && iK >= 0) {
          const ids = shK.getRange(2, 1, shK.getLastRow() - 1, Math.max(iId, iK, iSidK >= 0 ? iSidK : 0) + 1).getValues();
          for (let i = 0; i < ids.length; i++) {
            if (String(ids[i][iId]) !== kid) continue;
            const sid = iSidK >= 0 ? String(ids[i][iSidK] || '').trim() : '';
            if (sid && sid !== aktif) continue;
            shK.getRange(i + 2, iK + 1).setValue(String(payload.mapel || '').trim()); break;
          }
        }
      }
    }
    // 2) override per TP -> KKTPPerTP (upsert by Fase+TA+Mapel+TP_ID)
    const headers = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','TP_ID','KKTP','UpdatedAt','Fase','IntervalJson','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KKTP_PER_TP, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const nCol = hdrs.length;
    const col = n => hdrs.indexOf(n);
    const lama = {}; const lamaSid = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues().forEach((r, i) => {
        if (String(r[col('Fase')] || '').trim().toUpperCase() !== f) return;
        if (String(r[col('TahunAjaran')] || '') !== ta || String(r[col('KurikulerID')] || '') !== kid) return;
        const sid = col('SekolahID') >= 0 ? String(r[col('SekolahID')] || '').trim() : '';
        if (sid && sid !== aktif) return;
        const tp = String(r[col('TP_ID')] || ''); if (tp) { lama[tp] = i + 2; lamaSid[tp] = sid; }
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
        IntervalJson: JSON.stringify({ names: o.names || ['', '', '', ''], ket: o.ket || '', skala: Array.isArray(o.skala) && o.skala.length === 3 ? o.skala.map(Number) : null }),
        SekolahID: lamaSid[tp] || aktif };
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
