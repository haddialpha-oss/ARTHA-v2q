    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const rombelList = getRombelList();
    const rm = rombelList.find(r => r.id === kelasId);
    const rmName = rm ? _normStr_(rm.namaKelas) : '';
    const muridList = getMuridListMapped_(ss, true, rombelList).filter(m =>
      String(m.kelasId) === kelasId && (m.statusMurid || 'Aktif') === 'Aktif');
    const mapelKelompok = getMapelKelompokLangsung_(ss).filter(it => {
      if (!it.rombelTerkait) return true;
      return _normStr_(it.rombelTerkait).indexOf(rmName) !== -1;
    });
    const existing = {};
    const sh = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
    if (sh && sh.getLastRow() > 1) {
      const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues().forEach(r => {
        if (String(r[1]) !== kelasId || String(r[2]) !== ta || String(r[3]) !== sem) return;
        existing[String(r[4]) + '|' + String(r[5])] = true;
      });
    }
    const seeds = [];
    const conflicts = [];
    const AGAMA_KATA_ = {
      islam: ['islam','muslim'], kristen: ['kristen','protestan'], katolik: ['katolik'],
      hindu: ['hindu'], buddha: ['buddha','budha'], khonghucu: ['khonghucu','konghucu'],
      kepercayaan: ['kepercayaan','aliran']
    };
    muridList.forEach(m => {
      const agama = _normStr_(m.agama || '');
      const jk = _normStr_(m.jenisKebutuhanKhusus || '');
      mapelKelompok.forEach(mp => {
        const kel = String(mp.kelompok || '').trim();
        const anggota = mapelKelompok.filter(x => String(x.kelompok || '').trim() === kel);
        const nama = _normStr_(mp.namaKurikuler || '');
        let ikut = false, sumber = 'AUTO_KELOMPOK';
        if (anggota.length === 1) {
          ikut = true;                       // kelompok berisi 1 mapel â†’ semua murid ikut (PAI/SDB/KK generik)
        } else if (kel === 'AGAMA') {
          const kata = AGAMA_KATA_[agama] || [];
          ikut = kata.some(w => w.length > 2 && nama.indexOf(w) !== -1);
          if (ikut) sumber = 'AUTO_AGAMA';
        } else if (kel === 'KETERAMPILAN') {
          ikut = !!(jk && jk !== 'tidak ada' && nama.split(' ').some(w => w.length > 3 && jk.indexOf(w) !== -1));
          if (ikut) sumber = 'AUTO_KETERAMPILAN';
        }
        if (!ikut) return;
        const key = m.id + '|' + mp.id;
        if (existing[key]) { conflicts.push({ muridId: m.id, kurikulerId: mp.id, reason: 'sudah ada' }); return; }
        seeds.push({ muridId: m.id, kurikulerId: mp.id, kelompok: kel, sumber: sumber });
      });
    });
    if (dryRun) {
      return { success: true, dryRun: true, seeded: seeds.length, skipped: conflicts.length, conflicts: conflicts, preview: seeds };
    }
    if (seeds.length) {
      saveMapelMurid({ kelasId: kelasId, tahunAjaran: ta, semester: sem, rows: seeds });
    }
    return { success: true, dryRun: false, seeded: seeds.length, skipped: conflicts.length, conflicts: conflicts };
  });
}
/** Simpan nilai kokurikuler (capaian per subdimensi). Upsert via ID K|koku|kelas|TA|sem|murid. */
function saveNilaiKokurikuler(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID','KelasID','TahunAjaran','Semester','MuridID','CapaianJson','UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_KOKU, headers);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const nowIso = new Date().toISOString();
    const lastRow = sh.getLastRow();
    const index = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, headers.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[1]) !== kelasId || String(row[2]) !== tahunAjaran || String(row[3]) !== semester) return;
        index[String(row[4])] = i + 2;
      });
    }
    const tambahan = [];
    rows.forEach(r => {
      const mid = String(r.muridId || '').trim();
      if (!mid) return;
      const id = ['K', 'koku', kelasId, tahunAjaran, semester, mid].join('|');
      const values = [id, kelasId, tahunAjaran, semester, mid, JSON.stringify(r.capaian || {}), nowIso];
      const tr = index[mid];
      if (tr) sh.getRange(tr, 1, 1, headers.length).setValues([values]);
      else tambahan.push(values);
    });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, tambahan.length, headers.length).setValues(tambahan);
    }
    return { success: true, count: rows.length };
  });
}

/** Simpan nilai ekstrakurikuler (predikat A/B/C). Upsert via ID K|ekskul|kelas|TA|sem|murid. */
function saveNilaiEkskul(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID','KelasID','TahunAjaran','Semester','MuridID','NilaiJson','UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_EKSKUL, headers);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const nowIso = new Date().toISOString();
    const lastRow = sh.getLastRow();
    const index = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, headers.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[1]) !== kelasId || String(row[2]) !== tahunAjaran || String(row[3]) !== semester) return;
        index[String(row[4])] = i + 2;
      });
    }
    const tambahan = [];
    rows.forEach(r => {
      const mid = String(r.muridId || '').trim();
      if (!mid) return;
      const id = ['K', 'ekskul', kelasId, tahunAjaran, semester, mid].join('|');
      const values = [id, kelasId, tahunAjaran, semester, mid, JSON.stringify(r.nilai || {}), nowIso];
      const tr = index[mid];
      if (tr) sh.getRange(tr, 1, 1, headers.length).setValues([values]);
      else tambahan.push(values);
    });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, tambahan.length, headers.length).setValues(tambahan);
    }
    return { success: true, count: rows.length };
  });
}
/* ================= R4 PERENCANAAN (CP & TP manual â€” opsi B, fase-based) ================= */
function getPerencanaanData(fase) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const ta = String(settings.TahunAjaranAktif || '').trim();
  let f = String(fase || '').trim().toUpperCase();
  if (!f) {
    const rombels = getRombelList();
    const ka = String(settings.KelasAktif || '').trim();
    const t = rombels.find(r => r.namaKelas === ka) || rombels[0];
    f = t ? String(t.fase || '').trim().toUpperCase() : 'F';
  }
  const mapelList = getMapelTersediaUntukFase(f);
  const cp = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP)
    .filter(r => String(r.Fase || '').trim().toUpperCase() === f &&
      (!ta || !String(r.TahunAjaran || '').trim() || String(r.TahunAjaran || '').trim() === ta))
    .map(r => ({ id: String(r.ID), kurikulerId: String(r.KurikulerID || ''), elemen: String(r.Elemen || ''),
      capaian: String(r.Capaian || ''), urutan: Number(r.Urutan || 0) }));
  const tp = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP)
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
    const headers = ['ID','Fase','TahunAjaran','KurikulerID','Elemen','Capaian','Urutan','UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_CP, headers);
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
    const dipakai = {}; const tambahan = [];
    (payload.rows || []).forEach((row, idx) => {
      const id = String(row.id || '').trim() || ['CP', fase, ta, kid, idx + 1].join('|');
      dipakai[id] = true;
      const src = [id, fase, ta, kid, String(row.elemen || ''), String(row.capaian || ''), idx + 1, new Date().toISOString()];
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
    const headers = ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','LingkupMateri','UrutTP','Tingkat','Urutan','UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_TP, headers);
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
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_ATP,
      ['ID','KelasID','TahunAjaran','Semester','KurikulerID','ATPJson','UpdatedAt','Fase']);
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = String(payload.tahunAjaran || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const nCol = Math.max(sh.getLastColumn(), 8);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const id = ['ATP', fase, ta, kid].join('|');
    const obj = { ID: id, KelasID: '', TahunAjaran: ta, Semester: '', KurikulerID: kid,
      ATPJson: JSON.stringify(payload.atp || []), UpdatedAt: new Date().toISOString(), Fase: fase };
    const vals = hdrs.map(h => (obj[h] === undefined ? '' : String(obj[h])));
    let target = -1;
    if (sh.getLastRow() > 1) {
      const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) { target = i + 2; break; }
    }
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
  const hit = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_ATP).find(r => String(r.ID || '') === idUnik);
  const atp = hit ? parseJsonSafe_(hit.ATPJson, []) : [];
  return { success: true, atp: atp, tahunAjaran: ta, fase: f, kurikulerId: kid };
}

/** Sekali-jalan (jalankan dari editor GAS): skema PerencanaanCP/TP dari KelasID â†’ Fase.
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
    Logger.log('âœ… ' + d.name + ': lama â†’ ' + lamaName + ', baru (fase-based) dibuat.');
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
