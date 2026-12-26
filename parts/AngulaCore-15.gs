        const nama = _normStr_(mp.namaKurikuler || '');
        let ikut = false, sumber = 'AUTO_KELOMPOK';
        if (anggota.length === 1) {
          ikut = true;                       // kelompok berisi 1 mapel → semua murid ikut (PAI/SDB/KK generik)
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
/* ================= R4 PERENCANAAN (CP & TP manual — opsi B, fase-based) ================= */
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
