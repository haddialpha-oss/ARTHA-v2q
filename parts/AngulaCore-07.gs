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

function _jdwNormSemester_(v) {
  return String(v || '').trim().toLowerCase().indexOf('genap') === 0 ? 'Genap' : 'Ganjil';
}
function _jdwNormPola_(v) {
  return String(v || '').trim().toUpperCase() === 'POLA_2' ? 'POLA_2' : 'POLA_1';
}
function _jdwSafeKey_(k) {
  const s = String(k == null ? '' : k);
  return !!s && s !== '__proto__' && s !== 'constructor' && s !== 'prototype';
}
function _jdwCleanStr_(v, max) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max || 120);
}
function _jdwSanitizeConfig_(raw) {
  const src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  const out = {};
  const allDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  if (Array.isArray(src.days)) {
    const days = [];
    src.days.forEach(d => {
      const n = _jdwCleanStr_(d, 10);
      if (allDays.indexOf(n) !== -1 && days.indexOf(n) === -1) days.push(n);
    });
    if (days.length) {
      days.sort((a, b) => allDays.indexOf(a) - allDays.indexOf(b));
      out.days = days;
    }
  }
  const st = _jdwCleanStr_(src.startTime, 5);
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(st)) out.startTime = st;
  const dur = Number(src.jpDuration);
  if (isFinite(dur)) out.jpDuration = Math.max(15, Math.min(120, Math.round(dur)));
  const jpd = Number(src.jpPerDay);
  if (isFinite(jpd)) out.jpPerDay = Math.max(1, Math.min(14, Math.round(jpd)));
  if (Array.isArray(src.breaks)) {
    out.breaks = src.breaks.slice(0, 4).map((b, i) => {
      const br = (b && typeof b === 'object' && !Array.isArray(b)) ? b : {};
      const after = Number(br.afterJp);
      const d = Number(br.duration);
      return {
        afterJp: isFinite(after) ? Math.max(1, Math.min(14, Math.round(after))) : 1,
        duration: isFinite(d) ? Math.max(5, Math.min(120, Math.round(d))) : 15,
        label: _jdwCleanStr_(br.label, 40) || ('Istirahat ' + (i + 1))
      };
    });
  } else if (Number(src.breakAfterJp) > 0) {
    out.breaks = [{
      afterJp: Math.max(1, Math.min(14, Math.round(Number(src.breakAfterJp) || 1))),
      duration: Math.max(5, Math.min(120, Math.round(Number(src.breakDuration) || 15))),
      label: 'Istirahat 1'
    }];
  }
  if (src.autoRoutines !== undefined) out.autoRoutines = !!src.autoRoutines;
  if (typeof src.sourceTargetSig === 'string') {
    const sig = _jdwCleanStr_(src.sourceTargetSig, 501);
    if (sig && sig.length <= 500) out.sourceTargetSig = sig;
  }
  return out;
}
function _jdwSanitizeGrid_(rawGrid) {
  const grid = (rawGrid && typeof rawGrid === 'object' && !Array.isArray(rawGrid)) ? rawGrid : {};
  const keys = Object.keys(grid);
  if (keys.length > 2000) throw new Error('Data grid jadwal melebihi batas.');
  const slotRe = /^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu)_([1-9]|1[0-4])$/;
  const out = {};
  keys.forEach(k => {
    if (!slotRe.test(String(k))) throw new Error('Kunci slot jadwal tidak valid: ' + k);
    const c = grid[k];
    if (!c || typeof c !== 'object' || Array.isArray(c)) throw new Error('Sel jadwal tidak valid: ' + k);
    if (c.tipe !== 'MAPEL' && c.tipe !== 'KEGIATAN') throw new Error('Tipe sel jadwal tidak valid: ' + k);
    const locked = !!c.locked;
    if (c.tipe === 'MAPEL') {
      const itemKey = _jdwCleanStr_(c.itemKey, 160);
      const nama = _jdwCleanStr_(c.nama, 160);
      if (!itemKey || !nama) throw new Error('Sel mapel pada slot ' + k + ' tidak lengkap.');
      const cell = {
        tipe: 'MAPEL',
        itemKey: itemKey,
        nama: nama,
        kode: _jdwCleanStr_(c.kode, 40),
        jenis: _jdwCleanStr_(c.jenis, 30) || 'Intrakurikuler',
        locked: locked
      };
      if (c.paralel) cell.paralel = true;
      if (c.orphan) cell.orphan = true;
      if (c.distribusi && typeof c.distribusi === 'object' && !Array.isArray(c.distribusi)) {
        const dist = {};
        const mKeys = Object.keys(c.distribusi);
        if (mKeys.length > 500) throw new Error('Data distribusi paralel terlalu besar pada slot ' + k + '.');
        mKeys.forEach(mid => {
          if (!_jdwSafeKey_(mid)) return;
          const dv = c.distribusi[mid];
          if (!dv || typeof dv !== 'object' || Array.isArray(dv)) return;
          const midClean = _jdwCleanStr_(mid, 80);
          if (!midClean) return;
          const ruang = _jdwCleanStr_(dv.ruang, 60);
          const guru = _jdwCleanStr_(dv.guru, 120);
          if (ruang || guru) dist[midClean] = { ruang: ruang, guru: guru };
        });
        if (Object.keys(dist).length) cell.distribusi = dist;
      }
      out[k] = cell;
    } else {
      const nama = _jdwCleanStr_(c.nama, 160);
      if (!nama) throw new Error('Nama kegiatan pada slot ' + k + ' kosong.');
      out[k] = {
        tipe: 'KEGIATAN',
        nama: nama,
        kategori: _jdwCleanStr_(c.kategori, 60) || 'Rutin / Ekskul',
        locked: locked
      };
    }
  });
  return out;
}
function getPenjadwalanListMapped_(ss, filter) {
  const f = filter || {};
  const kidF = String(f.kelasId || '').trim();
  const taF = _normTAStr_(f.tahunAjaran) || String(f.tahunAjaran || '').trim();
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENJADWALAN)).filter(r => {
    if (kidF && String(r.KelasID || '').trim() !== kidF) return false;
    if (taF && (_normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim()) !== taF) return false;
    return true;
  });
  const objOr = (v, fb) => (v && typeof v === 'object' && !Array.isArray(v)) ? v : fb;
  // Kanonik: satu baris per (kelas + TA + semester + pola). Bila ada duplikat,
  // pilih UpdatedAt terbaru (tie: baris yang lebih bawah) agar UI/Jurnal/Dashboard konsisten.
  const out = [];
  const posByKey = {};
  rows.forEach(r => {
    const rec = {
      id: String(r.ID || ''),
      kelasId: String(r.KelasID || ''),
      tahunAjaran: _normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim(),
      semester: _jdwNormSemester_(r.Semester),
      polaJadwal: _jdwNormPola_(r.PolaJadwal),
      config: objOr(parseJsonSafe_(r.ConfigJson, {}), {}),
      grid: objOr(parseJsonSafe_(r.GridJson, {}), {}),
      updatedAt: String(r.UpdatedAt || '')
    };
    const key = [rec.kelasId, rec.tahunAjaran, rec.semester, rec.polaJadwal].join('|');
    if (posByKey[key] === undefined) {
      posByKey[key] = out.length;
      out.push(rec);
    } else {
      const prev = out[posByKey[key]];
      if (rec.updatedAt >= prev.updatedAt) out[posByKey[key]] = rec;
    }
  });
  return out;
}

/* ================= JURNAL KELAS (M4.2 — port ANGULA) =================
Satu baris = satu jurnal untuk satu rombel pada satu tanggal.
EntriesJson = array entri pembelajaran: [{ id, jam, mapel, materi, kegiatan, catatan }]
Kehadiran TIDAK disimpan di sini: dibaca langsung dari sheet Presensi saat ditampilkan.
*/
const JURNAL_HEADERS_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'Tanggal',
  'EntriesJson', 'CatatanUmum', 'TindakLanjut', 'UpdatedAt', 'SekolahID'
