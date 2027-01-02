/** Daftar mapel Intrakurikuler untuk satu FASE (Perencanaan fase-based, tanpa rombel). */
function getMapelTersediaUntukFase(fase) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const f = String(fase || '').trim().toUpperCase();
  const items = getKurikulerItemsMapped_(ss, getRombelList());
  const kelBy = {}; getMapelKelompokLangsung_(ss).forEach(k => { kelBy[k.id] = k.kelompok; });
  return items.filter(it => {
    if (_normStr_(it.jenis) !== 'intrakurikuler') return false;
    const itF = String(it.fase || '').trim().toUpperCase();
    return !f || !itF || itF === f;
  }).map(m => Object.assign({}, m, {
    kelompok: kelBy[m.id] || '',
    isPilihan: /agama|seni|keterampilan|muatan lokal|mulok|pilihan|khusus/i.test(String(m.namaKurikuler || ''))
  }));
}

/** Batch assign mapel ke semua murid aktif di rombel (baris baru hanya yang belum ada). */
function batchAssignMapelKeMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const kurikulerIds = Array.isArray(payload.kurikulerIds) ? payload.kurikulerIds : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    if (!kurikulerIds.length) throw new Error('Tidak ada mapel yang dipilih.');
    const muridList = getMuridListMapped_(ss, true).filter(m =>
      String(m.kelasId) === kelasId && (m.statusMurid || 'Aktif') === 'Aktif'
    );
    if (!muridList.length) throw new Error('Tidak ada murid aktif di rombel ini.');
    const existing = getNilaiIntraRows_(ss, kelasId, tahunAjaran, semester);
    const existingMap = {};
    existing.forEach(r => { existingMap[r.muridId + '|' + r.kurikulerId] = true; });
    const reqHeaders = NILAI_HEADERS_INTRA_;
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_INTRA, reqHeaders);
    const headers = _ensureSheetHeaders_(sh, reqHeaders, reqHeaders);
    const sekolahAktif = _sekolahAktif_(ss);
    const nowIso = new Date().toISOString();
    const tambahan = [];
    let count = 0;
    muridList.forEach(m => {
      kurikulerIds.forEach(kid => {
        const key = m.id + '|' + kid;
        if (existingMap[key]) return;
        const rowObj = {
          ID: ['N', 'intra', kelasId, tahunAjaran, semester, kid, m.id].join('|'),
          KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
          MuridID: m.id, KurikulerID: kid, KKTP: '', NilaiTPJson: '{}',
          STS: '', SAS: '', DeskripsiTP: '', NilaiMapel: '', DeskripsiMapel: '', UpdatedAt: nowIso,
          SekolahID: sekolahAktif
        };
        tambahan.push(headers.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h]))));
        count++;
      });
    });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      const butuh = start + tambahan.length - 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      const rng = sh.getRange(start, 1, tambahan.length, headers.length);
      rng.setNumberFormat('@');
      rng.setValues(tambahan);
    }
    return { success: true, count: count, muridCount: muridList.length, mapelCount: kurikulerIds.length };
  });
}

/** Hapus assignment mapel dari murid (tolak jika sudah ada nilai). */
function unassignMapelDariMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const muridId = String(payload.muridId || '').trim();
    const kurikulerId = String(payload.kurikulerId || '').trim();
    if (!kelasId || !muridId || !kurikulerId) throw new Error('Parameter tidak lengkap.');
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_);
    const hdrs = _ensureSheetHeaders_(sh, NILAI_HEADERS_INTRA_, NILAI_HEADERS_INTRA_);
    const lastRow = sh.getLastRow();
    if (lastRow < 2) return { success: true, deleted: false };
    const nCol = hdrs.length;
    const col = name => hdrs.indexOf(name);
    const aktif = _sekolahAktif_(ss);
    const allData = sh.getRange(2, 1, lastRow - 1, nCol).getValues();
    let targetRowIdx = -1;
    allData.forEach((row, i) => {
      if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
      const sid = col('SekolahID') >= 0 ? String(row[col('SekolahID')] || '').trim() : '';
      if (sid && sid !== aktif) return;
      if (String(row[col('KelasID')]) !== kelasId) return;
      if (_normStr_(String(row[col('TahunAjaran')])) !== _normStr_(tahunAjaran)) return;
      if (_normStr_(String(row[col('Semester')])) !== _normStr_(semester)) return;
      if (String(row[col('MuridID')]) !== muridId) return;
      if (String(row[col('KurikulerID')]) !== kurikulerId) return;
      targetRowIdx = i;
    });
    if (targetRowIdx < 0) return { success: true, deleted: false };
    const row = allData[targetRowIdx];
    const sts = row[col('STS')];
    const sas = row[col('SAS')];
    const nilaiMapel = row[col('NilaiMapel')];
    const tpJson = row[col('NilaiTPJson')];
    let tpAda = false;
    try { tpAda = Object.keys(JSON.parse(tpJson || '{}')).length > 0; } catch (e) { /* JSON TP kosong/rusak: anggap belum ada TP */ }
    if (sts !== '' || sas !== '' || nilaiMapel !== '' || tpAda) {
      throw new Error('Mapel ini sudah memiliki nilai. Hapus manual dari menu Nilai Intrakurikuler.');
    }
    sh.deleteRow(targetRowIdx + 2);
    return { success: true, deleted: true };
  });
}

/** Save nilai intrakurikuler. Kunci unik: ID = N|intra|kelasId|TA|semester|kurikulerId|muridId.
 *  Upsert via kecocokan ID (kolom A) — tidak pernah duplikat baris. */
function saveNilaiIntraV2(payload) {
  const kurikulerId = String((payload && payload.kurikulerId) || '').trim();
  if (!kurikulerId) throw new Error('Mata pelajaran belum dipilih.');
  const kelasId = String(payload.kelasId || '').trim();
  const tahunAjaran = String(payload.tahunAjaran || '').trim();
  const semester = String(payload.semester || 'Ganjil').trim();
  const muridId = String(payload.muridId || '').trim();
  if (!kelasId || !muridId) throw new Error('Rombel/murid belum dipilih.');
  const idUnik = ['N', 'intra', kelasId, tahunAjaran, semester, kurikulerId, muridId].join('|');
  const angka = v => {
    if (v === '' || v === null || v === undefined) return '';
    const n = Number(String(v).replace(',', '.'));
    return (isNaN(n) || n < 0 || n > 100) ? '' : Math.round(n * 100) / 100;
  };
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const reqHeaders = NILAI_HEADERS_INTRA_;
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_INTRA, reqHeaders);
    const headers = _ensureSheetHeaders_(sh, reqHeaders, reqHeaders);
    const aktif = _sekolahAktif_(ss);
    const col = n => headers.indexOf(n);
    const tp = {};
    Object.keys(payload.tp || {}).forEach(k => { const n = angka(payload.tp[k]); if (n !== '') tp[k] = n; });
    const data = {
      KKTP: angka(payload.kktp),
      NilaiTPJson: JSON.stringify(tp),
      STS: angka(payload.sts),
      SAS: angka(payload.sas),
      DeskripsiTP: String(payload.deskripsiTP || '').trim().slice(0, 2000),
      NilaiMapel: angka(payload.nilaiMapel),
      DeskripsiMapel: String(payload.deskripsiMapel || '').trim().slice(0, 2000),
      UpdatedAt: new Date().toISOString()
    };
    const kosong = !Object.keys(tp).length && data.STS === '' && data.SAS === '' && !data.DeskripsiTP &&
                   data.NilaiMapel === '' && !data.DeskripsiMapel && data.KKTP === '';
    // Cari baris via kolom ID — bukan indeks kolom data yang rawan bergeser
    const lastRow = sh.getLastRow();
    let targetRow = -1; let existingSid = '';
    if (lastRow > 1) {
      const rows = sh.getRange(2, 1, lastRow - 1, headers.length).getValues();
      const iId = col('ID'), iSid = col('SekolahID');
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][iId]) !== idUnik) continue;
        const sid = iSid >= 0 ? String(rows[i][iSid] || '').trim() : '';
        if (sid && sid !== aktif) continue;
        targetRow = i + 2; existingSid = sid; break;
      }
    }
    if (kosong) {
      if (targetRow > 0) sh.deleteRow(targetRow);
      return { success: true, id: idUnik, tersimpan: false };
    }
    const rowObj = Object.assign({
      ID: idUnik, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
      MuridID: muridId, KurikulerID: kurikulerId
    }, data, { SekolahID: existingSid || aktif });
    const values = headers.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
    if (targetRow > 0) {
      const rng = sh.getRange(targetRow, 1, 1, headers.length);
      rng.setNumberFormat('@'); rng.setValues([values]);
    } else {
      sh.appendRow(values);
    }
    return { success: true, id: idUnik, tersimpan: true };
  });
}

/** Sekali-jalan: pastikan 3 sheet Penilaian terbentuk dengan header lengkap. Aman dijalankan berulang. */
function siapkanSheetPenilaian() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  _getOrCreateSheet_(ss, 'NilaiIntrakurikuler', NILAI_HEADERS_INTRA_);
  _getOrCreateSheet_(ss, 'NilaiKokurikuler', ['ID','KelasID','TahunAjaran','Semester','MuridID','CapaianJson','UpdatedAt','SekolahID']);
  _getOrCreateSheet_(ss, 'NilaiEkstrakurikuler', ['ID','KelasID','TahunAjaran','Semester','MuridID','NilaiJson','UpdatedAt','SekolahID']);
  Logger.log('OK: 3 sheet Penilaian siap.');
}

/* ---------- R3 PENILAIAN: agregator read + save Koku/Ekskul (v5.3.2) ---------- */

function readNilaiIntraV2Rows_(ss, kelasId) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_));
  return rows.filter(r => String(r.KelasID || '') === String(kelasId)).map(r => ({
    id: r.ID, kelasId: r.KelasID, tahunAjaran: r.TahunAjaran, semester: r.Semester,
    muridId: r.MuridID, kurikulerId: r.KurikulerID, kktp: r.KKTP,
    tp: parseJsonSafe_(r.NilaiTPJson, {}),
    sts: r.STS, sas: r.SAS, deskripsiTP: r.DeskripsiTP,
    nilaiMapel: r.NilaiMapel, deskripsiMapel: r.DeskripsiMapel, updatedAt: r.UpdatedAt
  }));
}
function readNilaiKokuRows_(ss, kelasId) {
  const headers = ['ID','KelasID','TahunAjaran','Semester','MuridID','CapaianJson','UpdatedAt','SekolahID'];
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_KOKU, headers));
  return rows.filter(r => String(r.KelasID || '') === String(kelasId)).map(r => ({
    id: r.ID, kelasId: r.KelasID, tahunAjaran: r.TahunAjaran, semester: r.Semester,
    muridId: r.MuridID, capaian: parseJsonSafe_(r.CapaianJson, {}), updatedAt: r.UpdatedAt
  }));
}
function readNilaiEkskulRows_(ss, kelasId) {
  const headers = ['ID','KelasID','TahunAjaran','Semester','MuridID','NilaiJson','UpdatedAt','SekolahID'];
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_EKSKUL, headers));
  return rows.filter(r => String(r.KelasID || '') === String(kelasId)).map(r => ({
    id: r.ID, kelasId: r.KelasID, tahunAjaran: r.TahunAjaran, semester: r.Semester,
    muridId: r.MuridID, nilai: parseJsonSafe_(r.NilaiJson, {}), updatedAt: r.UpdatedAt
  }));
}

/** Aggregator frontend Penilaian: kurikulum (via kelengkapan) + nilai 3 sheet (parsed) + mapel tersedia. */
function getPenilaianData(kelasId) {
  const ss = _getSpreadsheet_();
  const kelasIdN = String(kelasId || '').trim();
  const kk = getKelengkapanKurikulerData();
  const rombelList = kk.rombelList || [];
  const settings = kk.settings || {};
  // v5.9.31: bila kelasId kosong/tidak valid, pilih rombel aktif/default (selaras pilihKelasPrioritas_).
  let kid = kelasIdN;
  if (!rombelList.some(r => r.id === kid)) {
    const ka = String(settings.KelasAktif || '').trim();
    const t = ka ? rombelList.find(r => r.namaKelas === ka) : null;
    kid = t ? t.id : (rombelList.length ? rombelList[0].id : '');
  }
  const byKelas = arr => (arr || []).filter(x => String(x.kelasId || '') === kid);
  const ta = String(settings.TahunAjaranAktif || '').trim();
  const sem = String(settings.SemesterAktif || 'Ganjil').trim();
  const aktif = _sekolahAktif_(ss);
  const enrMap = {};
  try {
    const shEnr = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
    if (shEnr && shEnr.getLastRow() > 1) {
      const eHeaders = shEnr.getRange(1, 1, 1, shEnr.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      shEnr.getRange(2, 1, shEnr.getLastRow() - 1, eHeaders.length).getValues().forEach(r => {
        const o = {}; eHeaders.forEach((h, i) => { o[h] = r[i]; });
        const sid = String(o.SekolahID || '').trim();
        if (sid && sid !== aktif) return;
        if (String(o.KelasID || '') !== kid) return;
        if (String(o.TahunAjaran || '') !== ta) return;
        if (String(o.Semester || '') !== sem) return;
        const mid = String(o.MuridID || '');
        if (!mid) return;
        if (!enrMap[mid]) enrMap[mid] = [];
        enrMap[mid].push(String(o.KurikulerID || ''));
      });
    }
  } catch (e) { Logger.log('⚠ getPenilaianData enrollment: ' + e.message); }
  const kkInfo = getKKTPIntervalInfo_(ss);
  return {
    success: true,
    kelasId: kid,
    settings: kk.settings || {},
    rombelList: rombelList,
    kurikulerItems: kk.kurikulerItems || [],
    tpList: byKelas(kk.tpList),
    dplList: byKelas(kk.dplList),
    ekskulKompList: byKelas(kk.ekskulKompList),
    muridList: getMuridListMapped_(ss, true, rombelList),
    nilaiIntra: readNilaiIntraV2Rows_(ss, kid),
    nilaiKoku: readNilaiKokuRows_(ss, kid),
    nilaiEkskul: readNilaiEkskulRows_(ss, kid),
    mapelTersedia: getMapelTersediaUntukRombel(kid),
    enrollment: enrMap,
    kktpSkala: kkInfo.skala,
    kktpOverrides: kkInfo.overrides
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
    const sidIdx = headers.indexOf('SekolahID');
    const aktif = _sekolahAktif_(ss);
    const dataRows = sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues();
    const nowIso = new Date().toISOString();
    let updated = 0;
    items.forEach(it => {
      const id = String(it.id || '').trim();
      const kel = String(it.kelompok || '').trim();
      const row = dataRows.findIndex(r => {
        if (String(r[idIdx] || '').trim() !== id) return false;
        const sid = sidIdx >= 0 ? String(r[sidIdx] || '').trim() : '';
        return !sid || sid === aktif;
      });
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
  const aktif = _sekolahAktif_(ss);
  const mapelKelompok = getMapelKelompokLangsung_(ss);
  const enrollment = [];
  const sh = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
  if (sh && sh.getLastRow() > 1) {
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues().forEach(r => {
      const o = {}; headers.forEach((h, i) => { o[h] = r[i]; });
      const sid = String(o.SekolahID || '').trim();
      if (sid && sid !== aktif) return;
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
    const sekolahId = _sekolahAktif_(ss);
    const required = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID', 'KurikulerID', 'Kelompok', 'Sumber', 'UpdatedAt', 'SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MAPEL_MURID, required);
    const headers = _ensureSheetHeaders_(sh, required, required);
    const col = n => headers.indexOf(n);
    const iKelas = col('KelasID'), iTa = col('TahunAjaran'), iSem = col('Semester'), iMurid = col('MuridID'), iKur = col('KurikulerID');
    const nowIso = new Date().toISOString();
    const existing = {};
    const lastRow0 = sh.getLastRow();
    if (lastRow0 > 1) {
      sh.getRange(2, 1, lastRow0 - 1, headers.length).getValues().forEach((r, i) => {
        if (String(r[iKelas]) !== kelasId || String(r[iTa]) !== ta || String(r[iSem]) !== sem) return;
        existing[String(r[iMurid]) + '|' + String(r[iKur])] = i + 2;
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
      const rowObj = {
        ID: 'ENR|' + kelasId + '|' + ta + '|' + sem + '|' + muridId + '|' + kurikulerId,
        KelasID: kelasId, TahunAjaran: ta, Semester: sem,
        MuridID: muridId, KurikulerID: kurikulerId,
        Kelompok: kelompok, Sumber: sumber,
