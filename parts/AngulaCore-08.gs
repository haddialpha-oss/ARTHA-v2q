    return { success: true, count: rows.length };
  });
}
/* ================= R4 PERENCANAAN (CP & TP manual — opsi B) ================= */
function getPerencanaanData(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const rombelList = getRombelList();
  let kelasIdN = String(kelasId || '').trim();
  if (!rombelList.some(r => r.id === kelasIdN)) {
    const ka = String(settings.KelasAktif || '').trim();
    const t = rombelList.find(r => r.namaKelas === ka);
    kelasIdN = t ? t.id : (rombelList.length ? rombelList[0].id : '');
  }
  const ta = String(settings.TahunAjaranAktif || '').trim();
  const sem = String(settings.SemesterAktif || 'Ganjil').trim();
  const tersedia = kelasIdN ? getMapelTersediaUntukRombel(kelasIdN) : { semua: [] };
  const kelBy = {}; getMapelKelompokLangsung_(ss).forEach(k => { kelBy[k.id] = k.kelompok; });
  const mapelList = (tersedia.semua || []).map(m => Object.assign({}, m, { kelompok: kelBy[m.id] || '' }));
  const cp = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP)
    .filter(r => String(r.KelasID) === kelasIdN && String(r.TahunAjaran) === ta && String(r.Semester) === sem)
    .map(r => ({ id: String(r.ID), kurikulerId: String(r.KurikulerID), elemen: String(r.Elemen || ''),
      capaian: String(r.Capaian || ''), urutan: Number(r.Urutan || 0) }));
  const tp = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP)
    .filter(r => String(r.KelasID) === kelasIdN && String(r.TahunAjaran) === ta && String(r.Semester) === sem)
    .map(r => ({ id: String(r.ID), kurikulerId: String(r.KurikulerID), cpId: String(r.CP_ID || ''),
      kodeTP: String(r.KodeTP || ''), deskripsiTP: String(r.DeskripsiTP || ''), urutan: Number(r.Urutan || 0) }));
  return { success: true, settings: settings, kelasId: kelasIdN, tahunAjaran: ta, semester: sem,
    rombelList: rombelList, mapelList: mapelList, cpList: cp, tpList: tp };
}

function _perencanaanTulis_(ss, sheetName, prefix, kelasId, ta, sem, kurikulerId, rows, cols) {
  const headers = cols.map(c => c.h);
  const sh = _getOrCreateSheet_(ss, sheetName, headers);
  const nCol = Math.max(sh.getLastColumn(), headers.length);
  const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(x => String(x == null ? '' : x).trim());
  const col = n => hdrs.indexOf(n);
  const lastRow = sh.getLastRow();
  const lama = {};
  if (lastRow > 1) {
    sh.getRange(2, 1, lastRow - 1, nCol).getValues().forEach((r, i) => {
      if (String(r[col('KelasID')]) !== kelasId || String(r[col('TahunAjaran')]) !== ta ||
          String(r[col('Semester')]) !== sem || String(r[col('KurikulerID')]) !== kurikulerId) return;
      lama[String(r[col('ID')])] = i + 2;
    });
  }
  const nowIso = new Date().toISOString();
  const dipakai = {}; const tambahan = [];
  (rows || []).forEach((row, idx) => {
    const id = row.id || [prefix, kelasId, ta, sem, kurikulerId, idx + 1].join('|');
    dipakai[id] = true;
    const obj = { ID: id, KelasID: kelasId, TahunAjaran: ta, Semester: sem, KurikulerID: kurikulerId, UpdatedAt: nowIso };
    cols.forEach(c => { if (c.h !== 'ID' && c.h !== 'UpdatedAt') obj[c.h] = row[c.k] === undefined ? '' : row[c.k]; });
    const vals = hdrs.map(h => (obj[h] === undefined ? '' : String(obj[h])));
    if (lama[id]) { const rng = sh.getRange(lama[id], 1, 1, nCol); rng.setNumberFormat('@'); rng.setValues([vals]); }
    else tambahan.push(vals);
  });
  Object.keys(lama).filter(id => !dipakai[id]).map(id => lama[id]).sort((a, b) => b - a)
    .forEach(rr => { if (rr > 1 && rr <= sh.getLastRow()) sh.deleteRow(rr); });
  if (tambahan.length) {
    const start = sh.getLastRow() + 1;
    if (sh.getMaxRows() < start + tambahan.length - 1) sh.insertRowsAfter(sh.getMaxRows(), tambahan.length);
    sh.getRange(start, 1, tambahan.length, nCol).setNumberFormat('@');
    sh.getRange(start, 1, tambahan.length, nCol).setValues(tambahan);
  }
  return { success: true, count: Object.keys(dipakai).length };
}

function savePerencanaanCP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    return _perencanaanTulis_(ss, SHEET_NAMES.PERENCANAAN_CP, 'CP',
      String(payload.kelasId || ''), String(payload.tahunAjaran || ''), String(payload.semester || 'Ganjil'),
      String(payload.kurikulerId || ''), payload.rows || [],
      [{ h: 'Elemen', k: 'elemen' }, { h: 'Capaian', k: 'capaian' }, { h: 'Urutan', k: 'urutan' }]);
  });
}

function savePerencanaanTP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    return _perencanaanTulis_(ss, SHEET_NAMES.PERENCANAAN_TP, 'TP',
      String(payload.kelasId || ''), String(payload.tahunAjaran || ''), String(payload.semester || 'Ganjil'),
      String(payload.kurikulerId || ''), payload.rows || [],
      [{ h: 'CP_ID', k: 'cpId' }, { h: 'KodeTP', k: 'kodeTP' }, { h: 'DeskripsiTP', k: 'deskripsiTP' }, { h: 'Urutan', k: 'urutan' }]);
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
    Logger.log('autoSeed (dryRun): ' + dry.seeded + ' akan di-seed, ' + dry.skipped + ' skip');
  }
  Logger.log('Semua test lulus!');
}
