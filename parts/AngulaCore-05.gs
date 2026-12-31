    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const items = Array.isArray(payload.items) ? payload.items : [];
    const nowIso = new Date().toISOString();

    const lastRow = sh.getLastRow();
    const periodeRows = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, hdrs.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[iKelas]) !== kelasId) return;
        if (String(row[iTa]) !== tahunAjaran) return;
        if (String(row[iSem]) !== semester) return;
        periodeRows[String(row[iId])] = { row: i + 2, values: row };
      });
    }

    const dipakai = {};
    const tambahan = [];
    items.forEach((it, i) => {
      const id = String(it.id || '').trim() || ('TP-' + Date.now() + '-' + i);
      const rowObj = {
        ID: id,
        KelasID: kelasId,
        TahunAjaran: tahunAjaran,
        Semester: semester,
        KurikulerID: String(it.kurikulerId || '').trim(),
        KodeTP: String(it.kodeTP || ('TP-' + (i + 1))).trim(),
        DeskripsiTP: String(it.deskripsiTP || '').trim(),
        Urutan: Number(it.urutan || (i + 1)),
        UpdatedAt: nowIso,
        SekolahID: sekolahId
      };
      const lama = periodeRows[id];
      if (lama) {
        dipakai[id] = true;
        _writeRowObjByHeader_(sh, lama.row, rowObj, hdrs);
      } else {
        tambahan.push(hdrs.map(h => rowObj[h] !== undefined ? rowObj[h] : ''));
      }
    });

    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });

    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, tambahan.length, hdrs.length).setValues(tambahan);
    }

    return { success: true, tpList: getTPListMapped_(ss) };
  });
}

function saveDPLKokurikuler(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sekolahId = _sekolahAktif_(ss);
    const headers = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'DplJson', 'UpdatedAt', 'SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.DPL_KOKU, headers);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const dplItems = Array.isArray(payload.dplItems) ? payload.dplItems : [];
    const nowIso = new Date().toISOString();

    const existing = getDPLListMapped_(ss);
    const idx = existing.findIndex(
      x => x.kelasId === kelasId && x.tahunAjaran === tahunAjaran && x.semester === semester
    );
    const id = idx >= 0 ? existing[idx].id : ('DPL-' + Date.now());
    const rowObj = {
      ID: id,
      KelasID: kelasId,
      TahunAjaran: tahunAjaran,
      Semester: semester,
      DplJson: JSON.stringify(dplItems),
      UpdatedAt: nowIso,
      SekolahID: sekolahId
    };

    const rowDpl = _findRowById_(sh, id);
    _writeRowObjByHeader_(sh, rowDpl > 1 ? rowDpl : 0, rowObj, headers);

    return { success: true, dplList: getDPLListMapped_(ss) };
  });
}

function saveKompetensiEkskul(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sekolahId = _sekolahAktif_(ss);
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'Semester', 'NamaEkskul',
      'KompetensiJson', 'UpdatedAt', 'SekolahID'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KOMP_EKSKUL, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = n => hdrs.indexOf(n);
    const iId = col('ID'), iKelas = col('KelasID'), iTa = col('TahunAjaran'), iSem = col('Semester'), iNama = col('NamaEkskul');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const groups = Array.isArray(payload.ekskulGroups) ? payload.ekskulGroups : [];
    const nowIso = new Date().toISOString();

    const lastRow = sh.getLastRow();
    const periodeRows = {};
    const perNama = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, hdrs.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[iKelas]) !== kelasId) return;
        if (String(row[iTa]) !== tahunAjaran) return;
        if (String(row[iSem]) !== semester) return;
        const id = String(row[iId]);
        periodeRows[id] = { row: i + 2, values: row };
        perNama[String(row[iNama] || '').toLowerCase().trim()] = id;
      });
    }

    const dipakai = {};
    const tambahan = [];
    groups.forEach((g, i) => {
      const namaEkskul = String(g.namaEkskul || '').trim();
      if (!namaEkskul) return;
      const idKirim = String(g.id || '').trim();
      const id = (idKirim && periodeRows[idKirim]) ? idKirim : (perNama[namaEkskul.toLowerCase()] || '');
      const rowObj = {
        ID: id || ('EKSK-' + Date.now() + '-' + i),
        KelasID: kelasId,
        TahunAjaran: tahunAjaran,
        Semester: semester,
        NamaEkskul: namaEkskul,
        KompetensiJson: JSON.stringify(Array.isArray(g.kompetensiList) ? g.kompetensiList : []),
        UpdatedAt: nowIso,
        SekolahID: sekolahId
      };
      const lama = id ? periodeRows[id] : null;
      if (lama) {
        dipakai[id] = true;
        _writeRowObjByHeader_(sh, lama.row, rowObj, hdrs);
      } else {
        tambahan.push(hdrs.map(h => rowObj[h] !== undefined ? rowObj[h] : ''));
      }
    });

    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });

    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, tambahan.length, hdrs.length).setValues(tambahan);
    }

    return { success: true, ekskulKompList: getEkskulKompListMapped_(ss) };
  });
}

/* ================= PRESENSI (M4.1 — port ANGULA) =================
Satu baris = satu murid pada satu sesi. Sesi = (tanggal + label).
Status: H/S/I/A. Baris penanda sesi kosong memakai MuridID='' agar
sesi tanpa isian tetap tercatat.
*/
/** true bila isi baris lama berbeda dengan baru pada kolom selain skipIdx. */
function barisBerbeda_(lama, baru, skipIdx, kolomTanggal) {
  for (let j = 0; j < baru.length; j++) {
    if (j === skipIdx) continue;
    let a = lama[j];
    if (j === kolomTanggal) a = formatDateYMD_(a);
    a = String(a === null || a === undefined ? '' : a).trim();
    const b = String(baru[j] === null || baru[j] === undefined ? '' : baru[j]).trim();
    if (a !== b) return true;
  }
  return false;
}

/** Pastikan kolom ada di header sheet; tambahkan di kanan bila belum ada. */
function pastikanKolom_(sh, nama) {
  const lastCol = Math.max(sh.getLastColumn(), 1);
  const hdrs = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  if (hdrs.indexOf(nama) !== -1) return;
  let lastUsed = 0;
  hdrs.forEach((h, i) => { if (h !== '') lastUsed = i + 1; });
  sh.getRange(1, lastUsed + 1).setValue(nama);
}

function getPresensiListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PRESENSI));
  return rows.map(r => ({
    id: String(r.ID || ''),
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    sesiId: String(r.SesiID || ''),
    tanggal: formatDateYMD_(r.Tanggal),
    label: String(r.Label || ''),
    muridId: String(r.MuridID || ''),
    status: String(r.Status || ''),
    catatan: String(r.Catatan || '')
  }));
}

function getPresensiData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: getRombelList(),
    muridList: getMuridListMapped_(ss, true),
    presensiList: getPresensiListMapped_(ss)
  };
}

/**
Simpan matriks presensi satu rombel+TA+semester.
Hanya baris milik periode itu yang disentuh; periode lain utuh.
payload: { kelasId, tahunAjaran, semester, sesiList:[{id,tanggal,label}],
           records: { sesiId: { muridId: 'H'|'S'|'I'|'A' } },
           catatan: { sesiId: { muridId: 'catatan...' } } }
*/
function savePresensiMatrix(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'Semester', 'SesiID',
      'Tanggal', 'Label', 'MuridID', 'Status', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PRESENSI, headers);
    pastikanKolom_(sh, 'Catatan');
    const nCol = Math.max(sh.getLastColumn(), headers.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(h => String(h || '').trim());
    const col = name => hdrs.indexOf(name);
    const kolTanggal = col('Tanggal');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const sesiList = Array.isArray(payload.sesiList) ? payload.sesiList : [];
    const records = payload.records || {};
    const catatan = payload.catatan || {};
    const nowIso = new Date().toISOString();

    const lastRow = sh.getLastRow();
    const periodeRows = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, nCol).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[col('KelasID')]) !== kelasId) return;
        if (String(row[col('Semester')] || 'Ganjil') !== semester) return;
        const taRow = String(row[col('TahunAjaran')] || '');
        if (taRow && tahunAjaran && taRow !== tahunAjaran) return;
        periodeRows[String(row[col('ID')])] = { row: i + 2, values: row };
      });
    }

    const dipakai = {};
    const tambahan = [];
    const tulisBaris = (id, rowObj) => {
      const values = hdrs.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
      const lama = periodeRows[id];
      if (lama) {
        dipakai[id] = true;
        if (barisBerbeda_(lama.values, values, col('UpdatedAt'), kolTanggal)) {
          sh.getRange(lama.row, 1, 1, nCol).setValues([values]);
        }
      } else {
        tambahan.push(values);
      }
    };

    sesiList.forEach(sesi => {
      const sesiId = String(sesi.id || ('sesi_' + Date.now()));
      const tanggal = formatDateYMD_(sesi.tanggal);
      const label = String(sesi.label || '');
      const sesiRec = records[sesiId] || {};
      const sesiCat = catatan[sesiId] || {};
      const muridIds = Object.keys(sesiRec).filter(mId => String(sesiRec[mId] || '').trim() !== '');
      const dasar = {
        KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
        SesiID: sesiId, Tanggal: tanggal, Label: label, UpdatedAt: nowIso,
        SekolahID: String(getSettingsMap_(ss).SekolahAktif || 'SCH-001')
      };
      if (muridIds.length === 0) {
        tulisBaris('PRS-' + sesiId + '-EMPTY', Object.assign({ ID: 'PRS-' + sesiId + '-EMPTY', MuridID: '', Status: '', Catatan: '' }, dasar));
      } else {
        muridIds.forEach(mId => {
          tulisBaris('PRS-' + sesiId + '-' + mId, Object.assign({
            ID: 'PRS-' + sesiId + '-' + mId,
            MuridID: mId,
            Status: String(sesiRec[mId] || '').trim(),
            Catatan: String(((sesiCat)[mId]) || '').trim().slice(0, 500)
          }, dasar));
        });
      }
    });

    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });

    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      const butuh = start + tambahan.length - 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      sh.getRange(start, 1, tambahan.length, nCol).setValues(tambahan);
    }

    return { success: true, presensiList: getPresensiListMapped_(ss) };
  });
}

function getPenjadwalanListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENJADWALAN));
  return rows.map(r => ({
    id: String(r.ID || ''),
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    polaJadwal: String(r.PolaJadwal || 'POLA_1'),
    config: parseJsonSafe_(r.ConfigJson, {}),
    grid: parseJsonSafe_(r.GridJson, {}),
    updatedAt: String(r.UpdatedAt || '')
  }));
}

/* ================= JURNAL KELAS (M4.2 — port ANGULA) =================
Satu baris = satu jurnal untuk satu rombel pada satu tanggal.
EntriesJson = array entri pembelajaran: [{ id, jam, mapel, materi, kegiatan, catatan }]
Kehadiran TIDAK disimpan di sini: dibaca langsung dari sheet Presensi saat ditampilkan.
*/
const JURNAL_HEADERS_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'Tanggal',
  'EntriesJson', 'CatatanUmum', 'TindakLanjut', 'UpdatedAt', 'SekolahID'
];

const KAIH_HEADERS_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'Tanggal', 'MuridID',
  'K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'Catatan', 'UpdatedAt'
];

function jurnalCleanEntries_(arr) {
  const src = Array.isArray(arr) ? arr : [];
  const out = [];
  src.forEach((e, i) => {
    if (!e || out.length >= 15) return;
    const x = {
      id: String(e.id || ('e' + Date.now() + '_' + i)).slice(0, 40),
      jam: String(e.jam || '').trim().slice(0, 20),
      mapel: String(e.mapel || '').trim().slice(0, 100),
      materi: String(e.materi || '').trim().slice(0, 400),
      kegiatan: String(e.kegiatan || '').trim().slice(0, 1000),
      catatan: String(e.catatan || '').trim().slice(0, 400)
    };
    if (x.jam || x.mapel || x.materi || x.kegiatan || x.catatan) out.push(x);
  });
  return out;
}

function getJurnalRowsMapped_(ss, kelasId) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.JURNAL, JURNAL_HEADERS_));
  const out = [];
  rows.forEach(r => {
    if (kelasId && String(r.KelasID || '') !== String(kelasId)) return;
    out.push({
      id: String(r.ID || ''),
      kelasId: String(r.KelasID || ''),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || 'Ganjil'),
      tanggal: formatDateYMD_(r.Tanggal),
      entries: jurnalCleanEntries_(parseJsonSafe_(r.EntriesJson, [])),
      catatanUmum: String(r.CatatanUmum || ''),
      tindakLanjut: String(r.TindakLanjut || '')
    });
  });
  return out;
}

function getJurnalData(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  let kid = String(kelasId || '').trim();
  if (!rombelList.some(r => r.id === kid)) kid = rombelList.length ? rombelList[0].id : '';
  // Presensi dipadatkan: hanya tanggal, murid, status (untuk ringkasan kehadiran di jurnal).
  const presensi = [];
  if (kid) {
    getPresensiListMapped_(ss).forEach(p => {
