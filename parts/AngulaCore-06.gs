    if (rel.total > 0 && force) {
      const idN2 = idN;
      const namaRaw = String((raw && raw.NamaKurikuler) || '').trim();
      const namaLow = namaRaw.toLowerCase();
      const isEks = /ekstra/i.test(String((raw && raw.Jenis) || ''));
      scan.forEach(x => {
        const shRel = ss.getSheetByName(x.sheet);
        if (!shRel) return;
        if (x.sheet === SHEET_NAMES.PENGORGANISASIAN) {
          // Jangan hapus baris (satu baris = matriks 1 kelas); cukup bersihkan mapel dari JSON.
          const vals = shRel.getRange(1, 1, shRel.getLastRow(), Math.max(1, shRel.getLastColumn())).getValues();
          const hdrs = vals[0].map(v => String(v == null ? '' : v).trim());
          const iMat = hdrs.indexOf('MatrixJson');
          const iEks = hdrs.indexOf('EkskulJson');
          x.rowNumbers.forEach(rn => {
            if (rn < 2 || rn > vals.length) return;
            let berubah = false;
            if (iMat >= 0) {
              const arr = parseJsonSafe_(vals[rn - 1][iMat], []);
              if (Array.isArray(arr)) {
                const next = arr.filter(it => !(it && String(it.kurikulerId || '').trim() === idN2));
                if (next.length !== arr.length) {
                  shRel.getRange(rn, iMat + 1).setValue(JSON.stringify(next));
                  berubah = true;
                }
              }
            }
            if (iEks >= 0) {
              const arr = parseJsonSafe_(vals[rn - 1][iEks], []);
              if (Array.isArray(arr)) {
                const next = arr.filter(it => {
                  if (!it) return true;
                  if (String(it.kurikulerId || '').trim() === idN2) return false;
                  if (isEks && namaLow && String(it.nama || '').trim().toLowerCase() === namaLow) return false;
                  return true;
                });
                if (next.length !== arr.length) {
                  shRel.getRange(rn, iEks + 1).setValue(JSON.stringify(next));
                  berubah = true;
                }
              }
            }
            if (berubah) dihapusTerkait++;
          });
        } else if (x.sheet === SHEET_NAMES.PENJADWALAN) {
          // Jangan hapus baris (satu baris = jadwal 1 kelas); kosongkan slot yang memakai mapel ini.
          const vals = shRel.getRange(1, 1, shRel.getLastRow(), Math.max(1, shRel.getLastColumn())).getValues();
          const hdrs = vals[0].map(v => String(v == null ? '' : v).trim());
          const iGrid = hdrs.indexOf('GridJson');
          if (iGrid < 0) return;
          x.rowNumbers.forEach(rn => {
            if (rn < 2 || rn > vals.length) return;
            const grid = parseJsonSafe_(vals[rn - 1][iGrid], {});
            if (!grid || typeof grid !== 'object') return;
            let berubah = false;
            Object.keys(grid).forEach(k => {
              const c = grid[k];
              const ck = String((c && c.itemKey) || '').trim();
              // itemKey stabil = kurikulerId; dukung kunci lama "<id>_<idx>_<nama>" dan sufiks duplikat "<id>#2".
              if (c && c.tipe === 'MAPEL' && idN2 && (ck === idN2 || ck.indexOf(idN2 + '_') === 0 || ck.indexOf(idN2 + '#') === 0)) {
                delete grid[k];
                berubah = true;
              }
            });
            if (berubah) {
              shRel.getRange(rn, iGrid + 1).setValue(JSON.stringify(grid));
              dihapusTerkait++;
            }
          });
        } else if (x.sheet === SHEET_NAMES.NILAI_EKSKUL) {
          // Satu baris = nilai semua ekskul 1 murid; hapus hanya kunci ekskul yang dihapus.
          const vals = shRel.getRange(1, 1, shRel.getLastRow(), Math.max(1, shRel.getLastColumn())).getValues();
          const hdrs = vals[0].map(v => String(v == null ? '' : v).trim());
          const iNilai = hdrs.indexOf('NilaiJson');
          if (iNilai < 0 || !namaLow) return;
          x.rowNumbers.slice().sort((a, b) => b - a).forEach(rn => {
            if (rn < 2 || rn > vals.length) return;
            const obj = parseJsonSafe_(vals[rn - 1][iNilai], {});
            if (!obj || typeof obj !== 'object') return;
            let berubah = false;
            Object.keys(obj).forEach(k => {
              if (String(k).trim().toLowerCase() === namaLow) {
                delete obj[k];
                berubah = true;
              }
            });
            if (!berubah) return;
            if (!Object.keys(obj).length) {
              shRel.deleteRow(rn);
            } else {
              shRel.getRange(rn, iNilai + 1).setValue(JSON.stringify(obj));
            }
            dihapusTerkait++;
          });
        } else if (x.sheet === SHEET_NAMES.KOMP_EKSKUL) {
          x.rowNumbers.slice().sort((a, b) => b - a).forEach(r => {
            shRel.deleteRow(r);
            dihapusTerkait++;
          });
        } else {
          const uniq = Array.from(new Set(x.rowNumbers)).sort((a, b) => b - a);
          uniq.forEach(r => { shRel.deleteRow(r); dihapusTerkait++; });
        }
      });
    }
    const row = _findRowById_(sh, idN);
    if (row > 1) sh.deleteRow(row);
    return {
      success: true,
      dihapusTerkait: dihapusTerkait,
      items: getKurikulerItemsMapped_(ss)
    };
  });
}

/** Tambah mapel baru ke database master */
function addMasterMapel(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'NamaMapel', 'Kategori', 'Sumber'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, headers);
    const namaMapel = String(payload.namaMapel || '').replace(/\s+/g, ' ').trim();
    if (!namaMapel) throw new Error('Nama mata pelajaran wajib diisi.');
    const existing = getMasterMapelList_(ss);
    const dup = existing.find(m => String(m.namaMapel || '').trim().toLowerCase() === namaMapel.toLowerCase());
    if (!dup) {
      sh.appendRow([
        'MP-CST-' + Date.now(),
        namaMapel,
        String(payload.kategori || 'Muatan Lokal').trim(),
        'Custom'
      ]);
    }
    return {
      success: true,
      duplicate: !!dup,
      masterMapel: getMasterMapelList_(ss)
    };
  });
}

/** Hapus mapel custom dari database master */
function deleteMasterMapel(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'NamaMapel', 'Kategori', 'Sumber'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, headers);
    const item = getMasterMapelList_(ss).find(m => m.id === id);
    if (item && item.sumber === 'Custom') {
      const row = _findRowById_(sh, id);
      if (row > 1) sh.deleteRow(row);
    }
    return {
      success: true,
      masterMapel: getMasterMapelList_(ss)
    };
  });
}

/** Helper: mapping kurikuler dengan rombel */
function getKurikulerItemsMapped_(ss, rombelList) {
  const rombels = rombelList || getRombelList();
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KURIKULER));
  let taAktifCache = null;
  const taAktif = () => {
    if (taAktifCache === null) {
      try { taAktifCache = String(getSettingsMap_(ss).TahunAjaranAktif || '').trim(); }
      catch (e) { taAktifCache = ''; }
    }
    return taAktifCache;
  };
  return rows.map(r => {
    const fase = String(r.Fase || '');
    const tingkat = String(r.Tingkat || '');
    let rombelTerkait = _dedupeRombelTerkait_(r.RombelTerkait);
    if (!rombelTerkait && (fase || tingkat)) {
      const fNorm = fase.trim().toLowerCase();
      const tNorm = tingkat.trim().toLowerCase();
      let cocok = rombels.filter(rm => {
        const rf = String(rm.fase || '').trim().toLowerCase();
        const rt = String(rm.tingkat || '').trim().toLowerCase();
        if (fNorm && tNorm) return rf === fNorm && rt === tNorm;
        if (tNorm) return rt === tNorm;
        return rf === fNorm;
      });
      // Utamakan rombel TA aktif (Rombel tahunan), lalu dedupe nama kelas lintas TA.
      const ta = taAktif();
      if (ta) {
        const taCocok = cocok.filter(rm => String(rm.tahunAjaran || '').trim() === ta);
        if (taCocok.length) cocok = taCocok;
      }
      rombelTerkait = _dedupeRombelTerkait_(cocok.map(rm => rm.namaKelas).join(', '));
    }
    const intra = Number(r.AlokasiIntra || 0);
    const koku = Number(r.AlokasiKoku || 0);
    const totalJP = r.TotalJP !== '' && r.TotalJP !== undefined ? Number(r.TotalJP) : (intra + koku);
    return {
      id: String(r.ID || ''),
      sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
      jenis: String(r.Jenis || 'Intrakurikuler'),
      fase: fase,
      tingkat: tingkat,
      namaKurikuler: String(r.NamaKurikuler || ''),
      kode: String(r.Kode || ''),
      guruMapel: String(r.GuruMapel || ''),
      alokasiIntra: intra,
      alokasiKoku: koku,
      totalJP: totalJP,
      kktp: String(r.KKTP || ''),
      rombelTerkait: rombelTerkait,
      kelompok: String(r.Kelompok || ''),
      catatan: String(r.Catatan || '')
    };
  });
}

/** Helper: mapping master mapel */
function getMasterMapelList_(ss) {
  const rows = readSheetObjects_(ss, SHEET_NAMES.MASTER_MAPEL);
  return rows.map(r => ({
    id: String(r.ID || ''),
    namaMapel: String(r.NamaMapel || ''),
    kategori: String(r.Kategori || 'Standar'),
    sumber: String(r.Sumber || 'Sistem')
  }));
}


/* ================= KELENGKAPAN KURIKULER (M3.5) ================= */
/*
 * Port dari ANGULA: TP Intra, DPL Koku, Kompetensi Ekskul
 * Setiap fungsi menerima payload per (kelasId + tahunAjaran + semester)
 * dan menulis hanya baris periode itu (baris lain tidak disentuh).
 */

function getTPListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.TP_INTRA));
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    kurikulerId: String(r.KurikulerID || ''),
    kodeTP: String(r.KodeTP || ''),
    deskripsiTP: String(r.DeskripsiTP || ''),
    urutan: Number(r.Urutan || 0)
  }));
}

function getDPLListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.DPL_KOKU));
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    dplItems: parseJsonSafe_(r.DplJson, [])
  }));
}

function getEkskulKompListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KOMP_EKSKUL));
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    namaEkskul: String(r.NamaEkskul || ''),
    kompetensiList: parseJsonSafe_(r.KompetensiJson, [])
  }));
}

function getKelengkapanKurikulerData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: rombelList,
    kurikulerItems: getKurikulerItemsMapped_(ss, rombelList),
    tpList: getTPListMapped_(ss),
    dplList: getDPLListMapped_(ss),
    ekskulKompList: getEkskulKompListMapped_(ss),
    orgList: getPengorganisasianListMapped_(ss, { matrix: false, ekskul: true }).map(o => ({
      kelasId: o.kelasId, tahunAjaran: o.tahunAjaran, ekskulRows: o.ekskulRows
    }))
  };
}

function parseJsonSafe_(str, fallback) {
  if (!str) return fallback;
  try { return JSON.parse(String(str)); } catch (e) { return fallback; }
}

/**
 * Simpan TP satu periode (kelas + TA + semester).
 * Baris yang isinya sama dibiarkan, baris yang berubah ditimpa,
 * baris baru di-append, baris periode yang tidak lagi dikirim dihapus.
 */
function saveTPIntrakurikuler(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sekolahId = _sekolahAktif_(ss);
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID',
      'KodeTP', 'DeskripsiTP', 'Urutan', 'UpdatedAt', 'SekolahID'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TP_INTRA, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = n => hdrs.indexOf(n);
    const iId = col('ID'), iKelas = col('KelasID'), iTa = col('TahunAjaran'), iSem = col('Semester');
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
