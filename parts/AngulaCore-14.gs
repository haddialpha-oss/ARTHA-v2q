  const sem = String(settings.SemesterAktif || 'Ganjil').trim();
  const enrMap = {};
  try {
    const shEnr = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
    if (shEnr && shEnr.getLastRow() > 1) {
      const eHeaders = shEnr.getRange(1, 1, 1, shEnr.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      shEnr.getRange(2, 1, shEnr.getLastRow() - 1, eHeaders.length).getValues().forEach(r => {
        const o = {}; eHeaders.forEach((h, i) => { o[h] = r[i]; });
        if (String(o.KelasID || '') !== kelasIdN) return;
        if (String(o.TahunAjaran || '') !== ta) return;
        if (String(o.Semester || '') !== sem) return;
        const mid = String(o.MuridID || '');
        if (!mid) return;
        if (!enrMap[mid]) enrMap[mid] = [];
        enrMap[mid].push(String(o.KurikulerID || ''));
      });
    }
  } catch (e) {}
  return {
    success: true,
    settings: kk.settings || {},
    rombelList: kk.rombelList || [],
    kurikulerItems: kk.kurikulerItems || [],
    tpList: byKelas(kk.tpList),
    dplList: byKelas(kk.dplList),
    ekskulKompList: byKelas(kk.ekskulKompList),
    muridList: getMuridListMapped_(ss, true, kk.rombelList),
    nilaiIntra: readNilaiIntraV2Rows_(ss, kelasIdN),
    nilaiKoku: readNilaiKokuRows_(ss, kelasIdN),
    nilaiEkskul: readNilaiEkskulRows_(ss, kelasIdN),
    mapelTersedia: getMapelTersediaUntukRombel(kelasIdN),
    enrollment: enrMap
  };
}
function getPenilaianDataV2(kelasId) { return getPenilaianData(kelasId); }

/** Save Kelompok (paralel group) per mapel in Kurikuler sheet. */
function saveKelompokMapel(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const items = Array.isArray(payload && payload.items) ? payload.items : [];
    const sh = ss.getSheetByName(SHEET_NAMES.KURIKULER);
    if (!sh || sh.getLastRow() < 2) return { success: true, updated: 0 };
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const idIdx = headers.indexOf('ID');
    const kelIdx = headers.indexOf('Kelompok');
    if (idIdx === -1 || kelIdx === -1) throw new Error('Kolom ID/Kelompok tidak ditemukan.');
    const uaIdx = headers.indexOf('UpdatedAt');
    const ids = sh.getRange(2, idIdx + 1, sh.getLastRow() - 1, 1).getValues().map(r => String(r[0] || '').trim());
    const nowIso = new Date().toISOString();
    let updated = 0;
    items.forEach(it => {
      const id = String(it.id || '').trim();
      const kel = String(it.kelompok || '').trim();
      const row = ids.indexOf(id);
      if (row === -1) return;
      sh.getRange(row + 2, kelIdx + 1).setValue(kel);
      if (uaIdx >= 0) sh.getRange(row + 2, uaIdx + 1).setValue(nowIso);
      updated++;
    });
    return { success: true, updated: updated };
  });
}

/** Get enrollment + kelompok mapel data for a class/period. */
function getMapelMuridData(kelasId, tahunAjaran, semester) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const kelasIdN = String(kelasId || '').trim();
  const ta = String(tahunAjaran || '').trim();
  const sem = String(semester || 'Ganjil').trim();
  const mapelKelompok = getMapelKelompokLangsung_(ss);
  const enrollment = [];
  const sh = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
  if (sh && sh.getLastRow() > 1) {
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues().forEach(r => {
      const o = {}; headers.forEach((h, i) => { o[h] = r[i]; });
      if (String(o.KelasID || '') !== kelasIdN) return;
      if (String(o.TahunAjaran || '') !== ta) return;
      if (String(o.Semester || '') !== sem) return;
      enrollment.push({
        id: String(o.ID || ''),
        kelasId: kelasIdN,
        tahunAjaran: ta,
        semester: sem,
        muridId: String(o.MuridID || ''),
        kurikulerId: String(o.KurikulerID || ''),
        kelompok: String(o.Kelompok || ''),
        sumber: String(o.Sumber || ''),
        updatedAt: String(o.UpdatedAt || '')
      });
    });
  }
  const muridList = getMuridListMapped_(ss, true, getRombelList()).filter(m =>
    String(m.kelasId) === kelasIdN && (m.statusMurid || 'Aktif') === 'Aktif')
    .map(m => ({ id: m.id, namaPesertaDidik: m.namaPesertaDidik, agama: m.agama, jenisKebutuhanKhusus: m.jenisKebutuhanKhusus }));
  return { success: true, enrollment: enrollment, mapelKelompok: mapelKelompok, muridList: muridList };
}

/** Upsert enrollment rows for a class/period; delete rows not present in payload. */
function saveMapelMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload && payload.kelasId || '').trim();
    const ta = String(payload && payload.tahunAjaran || '').trim();
    const sem = String(payload && payload.semester || 'Ganjil').trim();
    const rows = Array.isArray(payload && payload.rows) ? payload.rows : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const headers = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID', 'KurikulerID', 'Kelompok', 'Sumber', 'UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MAPEL_MURID, headers);
    const nowIso = new Date().toISOString();
    const existing = {};
    const lastRow0 = sh.getLastRow();
    if (lastRow0 > 1) {
      sh.getRange(2, 1, lastRow0 - 1, headers.length).getValues().forEach((r, i) => {
        if (String(r[1]) !== kelasId || String(r[2]) !== ta || String(r[3]) !== sem) return;
        existing[String(r[4]) + '|' + String(r[5])] = i + 2;
      });
    }
    const incomingKeys = {};
    rows.forEach(row => {
      const muridId = String(row.muridId || '').trim();
      const kurikulerId = String(row.kurikulerId || '').trim();
      if (!muridId || !kurikulerId) return;
      const kelompok = String(row.kelompok || '').trim();
      const sumber = String(row.sumber || 'MANUAL').trim();
      const key = muridId + '|' + kurikulerId;
      incomingKeys[key] = true;
      const id = 'ENR|' + kelasId + '|' + ta + '|' + sem + '|' + muridId + '|' + kurikulerId;
      const vals = [id, kelasId, ta, sem, muridId, kurikulerId, kelompok, sumber, nowIso];
      if (existing[key]) {
        sh.getRange(existing[key], 1, 1, headers.length).setValues([vals]);
      } else {
        const start = sh.getLastRow() + 1;
        if (sh.getMaxRows() < start) sh.insertRowsAfter(sh.getMaxRows(), 1);
        sh.getRange(start, 1, 1, headers.length).setValues([vals]);
      }
    });
    const curLast = sh.getLastRow();
    if (curLast > 1) {
      const toDelete = [];
      sh.getRange(2, 1, curLast - 1, headers.length).getValues().forEach((r, i) => {
        if (String(r[1]) !== kelasId || String(r[2]) !== ta || String(r[3]) !== sem) return;
        const key = String(r[4]) + '|' + String(r[5]);
        if (!incomingKeys[key]) toDelete.push(i + 2);
      });
      toDelete.sort((a, b) => b - a).forEach(rr => sh.deleteRow(rr));
    }
    return { success: true, saved: rows.length };
  });
}

/** Auto-seed enrollment from Murid.Agama & jenisKebutuhanKhusus. Supports dryRun. */
function autoSeedMapelMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload && payload.kelasId || '').trim();
    const ta = String(payload && payload.tahunAjaran || '').trim();
    const sem = String(payload && payload.semester || 'Ganjil').trim();
    const dryRun = !!(payload && payload.dryRun);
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
