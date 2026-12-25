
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
        UpdatedAt: nowIso
      };
      const values = headers.map(h => rowObj[h]);
      const lama = periodeRows[id];
      if (lama) {
        dipakai[id] = true;
        sh.getRange(lama.row, 1, 1, headers.length).setValues([values]);
      } else {
        tambahan.push(values);
      }
    });

    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });

    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, tambahan.length, headers.length).setValues(tambahan);
    }

    return { success: true, tpList: getTPListMapped_(ss) };
  });
}

function saveDPLKokurikuler(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'DplJson', 'UpdatedAt'];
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
      UpdatedAt: nowIso
    };

    if (idx >= 0) {
      sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => rowObj[h])]);
    } else {
      sh.appendRow(headers.map(h => rowObj[h]));
    }

    return { success: true, dplList: getDPLListMapped_(ss) };
  });
}

function saveKompetensiEkskul(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'Semester', 'NamaEkskul',
      'KompetensiJson', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KOMP_EKSKUL, headers);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const groups = Array.isArray(payload.ekskulGroups) ? payload.ekskulGroups : [];
    const nowIso = new Date().toISOString();

    const lastRow = sh.getLastRow();
    const periodeRows = {};
    const perNama = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, headers.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[1]) !== kelasId) return;
        if (String(row[2]) !== tahunAjaran) return;
        if (String(row[3]) !== semester) return;
        const id = String(row[0]);
        periodeRows[id] = { row: i + 2, values: row };
        perNama[String(row[4] || '').toLowerCase().trim()] = id;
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
        UpdatedAt: nowIso
      };
      const values = headers.map(h => rowObj[h]);
      const lama = id ? periodeRows[id] : null;
      if (lama) {
        dipakai[id] = true;
        sh.getRange(lama.row, 1, 1, headers.length).setValues([values]);
      } else {
        tambahan.push(values);
      }
    });

    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });

    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, tambahan.length, headers.length).setValues(tambahan);
    }

    return { success: true, ekskulKompList: getEkskulKompListMapped_(ss) };
  });
}

/* ================= PRESENSI (M4.1 — port ANGULA) =================
Satu baris = satu murid pada satu sesi. Sesi = (tanggal + label).
Status: H/S/I/A. Baris penanda sesi kosong memakai MuridID='' agar
sesi tanpa isian tetap tercatat.
*/
function parseJsonSafe_(str, fallback) {
  if (!str) return fallback;
  try { return JSON.parse(String(str)); } catch (e) { return fallback; }
}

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
  const rows = readSheetObjects_(ss, SHEET_NAMES.PRESENSI);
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
