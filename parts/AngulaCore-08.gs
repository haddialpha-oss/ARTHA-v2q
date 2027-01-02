      if (k.every(v => v === '') && !catatan) return;
      const id = 'KAIH-' + kelasId + '-' + tanggal + '-' + muridId;
      const rowObj = {
        ID: id, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
        Tanggal: tanggal, MuridID: muridId,
        SekolahID: String(getSettingsMap_(ss).SekolahAktif || 'SCH-001'),
        K1: k[0], K2: k[1], K3: k[2], K4: k[3], K5: k[4], K6: k[5], K7: k[6],
        Catatan: catatan, UpdatedAt: nowIso
      };
      const values = hdrs.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
      tersimpan++;
      const lama = periodeRows[id];
      if (lama) {
        dipakai[id] = true;
        if (barisBerbeda_(lama.values, values, col('UpdatedAt'), kolTanggal)) {
          const rng = sh.getRange(lama.row, 1, 1, nCol);
          rng.setNumberFormat('@');
          rng.setValues([values]);
        }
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
      const butuh = start + tambahan.length - 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      const rng = sh.getRange(start, 1, tambahan.length, nCol);
      rng.setNumberFormat('@');
      rng.setValues(tambahan);
    }
    return {
      success: true,
      kelasId: kelasId,
      tanggal: tanggal,
      jumlahTersimpan: tersimpan,
      kaihList: getKaihRowsMapped_(ss, kelasId)
    };
  });
}

/** DIAGNOSTIK 7KAIH — jalankan dari editor GAS (bukan browser). Pilih ujiKaihBackend → Run. */
function ujiKaihBackend() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombel = getRombelList()[0];
  if (!rombel) { Logger.log('❌ Tidak ada rombel.'); return; }
  const murid = getMuridListMapped_(ss, true).find(m => m.kelasId === rombel.id);
  if (!murid) { Logger.log('❌ Tidak ada murid di rombel ' + rombel.namaKelas); return; }
  const tgl = formatDateYMD_(new Date());
  const res = saveKaihHarian({
    kelasId: rombel.id,
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
    tanggal: tgl,
    entries: { [murid.id]: { k: [1,1,0,'','','',''], catatan: 'TEST UJI' } }
  });
  Logger.log('✅ SAVE OK → jumlahTersimpan: ' + res.jumlahTersimpan);
  const baca = getKaihRowsMapped_(ss, rombel.id).filter(r => r.tanggal === tgl);
  Logger.log('📖 BACA ULANG (' + baca.length + ' baris): ' + JSON.stringify(baca));
}

/* ================= PENGORGANISASIAN (M5.1) — pola ANGULA ================= */
function getDefaultMingguEfektif(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const rm = getRombelList().find(r => r.id === kelasId) || {};
  const t = String(rm.tingkat || '').trim().toUpperCase();
  const js = String(rm.jenisSekolah || settings.JenisSekolah || '').trim().toLowerCase();
  const isSLB = js.indexOf('luar biasa') !== -1 || js.indexOf('slb') !== -1;
  const isKelasAkhir = (t === 'VI' || t === '6' || t === 'IX' || t === '9' || t === 'XII' || t === '12');
  const isTingkatAtas = (
    t === 'VII' || t === '7' || t === 'VIII' || t === '8' || t === 'IX' || t === '9' ||
    t === 'X' || t === '10' || t === 'XI' || t === '11' || t === 'XII' || t === '12'
  );
  const mingguSem1 = 20;
  const mingguSem2 = isKelasAkhir ? 12 : 16;
  const intraSem1 = (isSLB && isTingkatAtas) ? 15 : mingguSem1;
  const intraSem2 = (isSLB && isTingkatAtas) ? (isKelasAkhir ? 9 : 12) : mingguSem2;
  return { mingguSem1: mingguSem1, mingguSem2: mingguSem2, intraSem1: intraSem1, intraSem2: intraSem2 };
}

function getPengorganisasianListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN));
  return rows.map(r => ({
    id: String(r.ID || ''),
    kelasId: String(r.KelasID || ''),
    tahunAjaran: _normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim(),
    mingguSem1: _numOr_(r.MingguSem1, 20),
    mingguSem2: _numOr_(r.MingguSem2, 16),
    intraSem1: _numOr_(r.IntraSem1, 20),
    intraSem2: _numOr_(r.IntraSem2, 16),
    matrixRows: parseJsonSafe_(r.MatrixJson, []),
    ekskulRows: parseJsonSafe_(r.EkskulJson, []),
    catatan: String(r.Catatan || ''),
    updatedAt: String(r.UpdatedAt || '')
  }));
}

function getPengorganisasianData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: getRombelList(),
    kurikulerItems: getKurikulerItemsMapped_(ss),
    mapelKelompok: getMapelKelompokLangsung_(ss),
    savedList: getPengorganisasianListMapped_(ss)
  };
}

function savePengorganisasian(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'MingguSem1', 'MingguSem2',
      'IntraSem1', 'IntraSem2', 'MatrixJson', 'EkskulJson', 'Catatan', 'UpdatedAt', 'SekolahID'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PENGORGANISASIAN, headers);
    _ensureSheetHeaders_(sh, headers, headers);
    const list = getPengorganisasianListMapped_(ss);

    const kelasId = String(p.kelasId || '').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const rombel = getRombelList().find(r => String(r.id) === kelasId);
    if (!rombel) throw new Error('Rombel tidak ditemukan.');

    const tahunAjaran = _normTAStr_(p.tahunAjaran);
    if (!tahunAjaran) throw new Error('Format Tahun Ajaran tidak valid. Gunakan YYYY/YYYY, contoh 2026/2027.');

    const numInt = (v, label, min, max) => {
      const n = Number(v);
      if (!isFinite(n) || Math.floor(n) !== n) throw new Error(label + ' harus berupa bilangan bulat.');
      if (n < min || n > max) throw new Error(label + ' harus antara ' + min + ' dan ' + max + '.');
      return n;
    };
    const mingguSem1 = numInt(p.mingguSem1, 'Minggu Efektif Semester 1', 1, 20);
    const mingguSem2 = numInt(p.mingguSem2, 'Minggu Efektif Semester 2', 1, 20);
    const intraSem1 = numInt(p.intraSem1, 'Minggu Intra Semester 1', 1, mingguSem1);
    const intraSem2 = numInt(p.intraSem2, 'Minggu Intra Semester 2', 1, mingguSem2);

    if (!Array.isArray(p.matrixRows)) throw new Error('Data matriks JP tidak valid.');
    if (p.matrixRows.length > 500) throw new Error('Jumlah baris matriks melebihi batas.');
    const matrixRows = p.matrixRows.map((r, idx) => {
      if (!r || typeof r !== 'object' || Array.isArray(r)) throw new Error('Baris matriks ke-' + (idx + 1) + ' tidak valid.');
      const nama = String(r.nama || '').trim();
      if (!nama) throw new Error('Baris matriks ke-' + (idx + 1) + ' belum memiliki nama mapel.');
      const nonNeg = (v, label) => {
        const n = Number(v === undefined || v === null || v === '' ? 0 : v);
        if (!isFinite(n) || n < 0) throw new Error(label + ' pada baris "' + nama + '" tidak valid.');
        return Math.round(n);
      };
      const weekArr = (arr, label) => {
        if (arr === undefined || arr === null) return Array(20).fill(0);
        if (!Array.isArray(arr)) throw new Error('Sebaran ' + label + ' pada baris "' + nama + '" tidak valid.');
        if (arr.length > 20) throw new Error('Sebaran ' + label + ' pada baris "' + nama + '" melebihi 20 minggu.');
        const out = Array(20).fill(0);
        for (let i = 0; i < 20; i++) out[i] = nonNeg(arr[i], 'Minggu ke-' + (i + 1) + ' ' + label);
        return out;
      };
      return Object.assign({}, r, {
        kurikulerId: String(r.kurikulerId || '').trim(),
        jenis: String(r.jenis || 'Intrakurikuler'),
        nama: nama,
        kode: String(r.kode || ''),
        jpIntraTahun: nonNeg(r.jpIntraTahun, 'JP Intra'),
        jpKoTahun: nonNeg(r.jpKoTahun, 'JP Koku'),
        w1: weekArr(r.w1, 'Semester 1'),
        w2: weekArr(r.w2, 'Semester 2')
      });
    });

    if (!Array.isArray(p.ekskulRows)) throw new Error('Data ekstrakurikuler tidak valid.');
    if (p.ekskulRows.length > 200) throw new Error('Jumlah baris ekstrakurikuler melebihi batas.');
    const ekskulRows = p.ekskulRows.map((r, idx) => {
      if (!r || typeof r !== 'object' || Array.isArray(r)) throw new Error('Baris ekstrakurikuler ke-' + (idx + 1) + ' tidak valid.');
      const nama = String(r.nama || '').trim();
      if (!nama) throw new Error('Baris ekstrakurikuler ke-' + (idx + 1) + ' belum memiliki nama.');
      return {
        kurikulerId: String(r.kurikulerId || '').trim(),
        nama: nama,
        kode: String(r.kode || '').trim(),
        pembina: String(r.pembina || '').trim(),
        jadwal: String(r.jadwal || '').trim(),
        catatan: String(r.catatan || '').trim()
      };
    });

    const existingIdx = list.findIndex(x => x.kelasId === kelasId && x.tahunAjaran === tahunAjaran);
    let id = existingIdx >= 0 ? String(list[existingIdx].id || '').trim() : '';
    if (!id) {
      do {
        id = 'ORG-' + Date.now() + '-' + String(Utilities.getUuid() || Math.random().toString(36).slice(2)).slice(0, 8);
      } while (list.some(x => String(x.id) === id));
    }
    const rowObj = {
      ID: id,
      KelasID: kelasId,
      TahunAjaran: tahunAjaran,
      SekolahID: _sekolahAktif_(ss),
      MingguSem1: mingguSem1,
      MingguSem2: mingguSem2,
      IntraSem1: intraSem1,
      IntraSem2: intraSem2,
      MatrixJson: JSON.stringify(matrixRows),
      EkskulJson: JSON.stringify(ekskulRows),
      Catatan: String(p.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };

    const rowNo = _findRowById_(sh, id);
    if (rowNo > 1) {
      _writeRowObjByHeader_(sh, rowNo, rowObj, headers);
    } else {
      _writeRowObjByHeader_(sh, 0, rowObj, headers);
    }

    return {
      success: true,
      id: id,
      tahunAjaran: tahunAjaran,
      savedList: getPengorganisasianListMapped_(ss)
    };
  });
}

/* ================= MATRIKS PENGORGANISASIAN (M5.1) ================= */

function _orgRombelTerkaitOk_(raw, rombel) {
  const s = String(raw || '').trim();
  if (!s) return true;
  const toks = s.split(/[,;]+/).map(kkNorm_).filter(Boolean);
  if (!toks.length) return true;
  const nama = kkNorm_(rombel && rombel.namaKelas);
  const id = kkNorm_(rombel && rombel.id);
  return toks.some(t => t === nama || t === id);
}

/**
 * Hitung matriks sebaran JP mingguan untuk satu rombel.
 * Bila Pengorganisasian sudah tersimpan untuk (rombel, TA) ini, pakai matriks
 * tersimpan (kelompok paralel dihitung sekali, baris koku tersimpan apa adanya).
 * Return: { kpi, matrixRows, totalJP }
 */
function hitungMatriksPengorganisasian(kelasId, tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombel = getRombelList().find(r => String(r.id || '').trim() === String(kelasId || '').trim());
  if (!rombel) throw new Error('Rombel tidak ditemukan.');

  const ta = _normTAStr_(tahunAjaran) || String(tahunAjaran || '').trim();
  const org = getPengorganisasianListMapped_(ss).find(o =>
    String(o.kelasId || '').trim() === String(rombel.id || '').trim() &&
    (!ta || String(o.tahunAjaran || '').trim() === ta)) || null;
  const defs = getDefaultMingguEfektif(rombel.id);
  const mingguSem1 = org ? Math.max(1, Math.min(20, Number(org.mingguSem1) || defs.mingguSem1)) : defs.mingguSem1;
  const mingguSem2 = org ? Math.max(1, Math.min(20, Number(org.mingguSem2) || defs.mingguSem2)) : defs.mingguSem2;
  const intraSem1 = org ? Math.max(1, Math.min(mingguSem1, Number(org.intraSem1) || defs.intraSem1)) : defs.intraSem1;
  const intraSem2 = org ? Math.max(1, Math.min(mingguSem2, Number(org.intraSem2) || defs.intraSem2)) : defs.intraSem2;

  const mapel = getKurikulerItemsMapped_(ss).filter(it => {
    if (kkNorm_(it.jenis) !== 'intrakurikuler') return false;
    if (!_orgRombelTerkaitOk_(it.rombelTerkait, rombel)) return false;
    const faseOk = !it.fase || kkNorm_(it.fase) === kkNorm_(rombel.fase);
    const tingkatOk = !it.tingkat || kkNorm_(it.tingkat) === kkNorm_(rombel.tingkat);
    return faseOk && tingkatOk;
  });
  const kelMap = {};
  (getMapelKelompokLangsung_(ss) || []).forEach(it => {
    if (it && it.kelompok) kelMap[String(it.id)] = String(it.kelompok).trim().toUpperCase();
  });
  const seenKel = {};

  let matrixRows = [];
  let totalIntraThn = 0, totalKokuThn = 0;
  let totalIntraMinggu = 0, totalKokuMinggu = 0;

  function pushIntra(nama, kode, kurikulerId, jpIntraThn, jpKokuThn, totalM1, totalM2) {
    matrixRows.push({
      nama: nama, kode: kode || '',
      jpIntraThn: jpIntraThn, jpKokuThn: jpKokuThn, totalJP: jpIntraThn + jpKokuThn,
      jpIntraMinggu: Math.round(totalM1 / Math.max(1, mingguSem1)),
      jpKokuMinggu: 0,
      totalMingguSem1: totalM1, totalMingguSem2: totalM2,
      kurikulerId: kurikulerId
    });
  }
  function pushKoku(nama, kode, kurikulerId, jpKoTahun, totalM1, totalM2) {
    matrixRows.push({
      nama: nama, kode: kode || '',
      jpIntraThn: 0, jpKokuThn: jpKoTahun, totalJP: jpKoTahun,
      jpIntraMinggu: 0,
      jpKokuMinggu: Math.round(totalM1 / Math.max(1, mingguSem1)),
      totalMingguSem1: totalM1, totalMingguSem2: totalM2,
      kurikulerId: kurikulerId, isKokurikuler: true
    });
  }

  if (org && Array.isArray(org.matrixRows) && org.matrixRows.length) {
    org.matrixRows.forEach(r => {
      if (!r || typeof r !== 'object') return;
      const nama = String(r.nama || '').trim();
      if (!nama) return;
      const isKoku = String(r.jenis || '').toLowerCase() === 'kokurikuler' || r.isKokurikuler === true;
      const rawIntra = (r.jpIntraTahun !== undefined && r.jpIntraTahun !== null && r.jpIntraTahun !== '')
        ? r.jpIntraTahun : r.jpIntraThn;
      const rawKoku = (r.jpKoTahun !== undefined && r.jpKoTahun !== null && r.jpKoTahun !== '')
        ? r.jpKoTahun : r.jpKokuThn;
      const intraThn = Math.max(0, Number(rawIntra) || 0);
      const kokuThn = Math.max(0, Number(rawKoku) || 0);
      const w1 = Array.isArray(r.w1) ? r.w1 : [];
      const w2 = Array.isArray(r.w2) ? r.w2 : [];
      let sum1 = 0, sum2 = 0;
      for (let w = 0; w < mingguSem1; w++) sum1 += Math.max(0, Number(w1[w]) || 0);
      for (let w = 0; w < mingguSem2; w++) sum2 += Math.max(0, Number(w2[w]) || 0);
      const kid = String(r.kurikulerId || '').trim();
      if (isKoku) {
        totalKokuThn += kokuThn;
        totalKokuMinggu += Math.round(sum1 / Math.max(1, mingguSem1));
        pushKoku(nama, r.kode, kid, kokuThn, sum1, sum2);
        return;
      }
      const kel = kelMap[kid] || '';
      if (kel) { if (seenKel[kel]) return; seenKel[kel] = true; }
      totalIntraThn += intraThn;
      totalIntraMinggu += Math.round(sum1 / Math.max(1, mingguSem1));
      pushIntra(nama, r.kode, kid, intraThn, kokuThn, sum1, sum2);
    });
  } else {
    const totalWeeks = Math.max(1, mingguSem1 + mingguSem2);
    let kokuPerMinggu = 0;
    mapel.forEach(m => {
      const kel = kelMap[String(m.id || '')] || '';
      const jpIntraThn = Math.max(0, Number(m.alokasiIntra) || 0);
      const jpKokuThn = Math.max(0, Number(m.alokasiKoku) || 0);
      if (kel) { if (seenKel[kel]) return; seenKel[kel] = true; }
      if (jpKokuThn > 0) kokuPerMinggu += Math.round(jpKokuThn / totalWeeks);
      totalIntraThn += jpIntraThn;
      totalKokuThn += jpKokuThn;
      const intraMinggu = Math.round(jpIntraThn / totalWeeks);
      totalIntraMinggu += intraMinggu;
      matrixRows.push({
        nama: m.namaKurikuler, kode: m.kode || '',
        jpIntraThn: jpIntraThn, jpKokuThn: jpKokuThn, totalJP: jpIntraThn + jpKokuThn,
        jpIntraMinggu: intraMinggu,
        jpKokuMinggu: Math.round(jpKokuThn / totalWeeks),
        kurikulerId: m.id
      });
    });
    if (totalKokuThn > 0) {
      totalKokuMinggu = kokuPerMinggu;
      matrixRows.push({
        nama: 'Kokurikuler', kode: 'KO-KOK-' + (rombel.tingkat || ''),
        jpIntraThn: 0, jpKokuThn: totalKokuThn, totalJP: totalKokuThn,
        jpIntraMinggu: 0, jpKokuMinggu: totalKokuMinggu,
        kurikulerId: 'KO', isKokurikuler: true
      });
    }
  }

  const totalJPMinggu = totalIntraMinggu + totalKokuMinggu;
  const totalTahun = totalIntraThn + totalKokuThn;
  matrixRows.push({
    nama: 'Jumlah JP / Minggu', kode: '',
    jpIntraThn: totalIntraThn, jpKokuThn: totalKokuThn, totalJP: totalTahun,
    jpIntraMinggu: totalIntraMinggu, jpKokuMinggu: totalKokuMinggu,
    totalMingguSem1: totalIntraMinggu + totalKokuMinggu,
    totalMingguSem2: totalIntraMinggu + totalKokuMinggu,
    isTotal: true
  });

  const kpi = {
    mingguEfektif: mingguSem1 + mingguSem2,
    alokasiTahunan: totalTahun,
    intraTahunan: totalIntraThn,
    kokuTahunan: totalKokuThn,
    jpPerMinggu: totalJPMinggu,
    jpPerMenit: 40
  };

  return {
    kpi: kpi,
    matrixRows: matrixRows,
    totalJP: totalTahun,
    mingguSem1: mingguSem1,
    mingguSem2: mingguSem2,
    intraSem1: intraSem1,
    intraSem2: intraSem2,
    jenjang: rombel.jenisSekolah === 'Sekolah Luar Biasa' ? 'SMALB' : 'Reguler',
    tingkat: rombel.tingkat,
    fase: rombel.fase
