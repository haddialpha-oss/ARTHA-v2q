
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
  const rows = readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN);
  return rows.map(r => ({
    id: String(r.ID || ''),
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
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
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'MingguSem1', 'MingguSem2',
      'IntraSem1', 'IntraSem2', 'MatrixJson', 'EkskulJson', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PENGORGANISASIAN, headers);
    const list = getPengorganisasianListMapped_(ss);

    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const existingIdx = list.findIndex(x => x.kelasId === kelasId && x.tahunAjaran === tahunAjaran);
    const id = existingIdx >= 0 ? list[existingIdx].id : ('ORG-' + Date.now());
    const nowIso = new Date().toISOString();

    const rowObj = {
      ID: id,
      KelasID: kelasId,
      TahunAjaran: tahunAjaran,
      MingguSem1: _numOr_(payload.mingguSem1, 20),
      MingguSem2: _numOr_(payload.mingguSem2, 16),
      IntraSem1: _numOr_(payload.intraSem1, 20),
      IntraSem2: _numOr_(payload.intraSem2, 16),
      MatrixJson: JSON.stringify(payload.matrixRows || []),
      EkskulJson: JSON.stringify(payload.ekskulRows || []),
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: nowIso
    };

    if (existingIdx >= 0) {
      sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => rowObj[h])]);
    } else {
      sh.appendRow(headers.map(h => rowObj[h]));
    }

    return {
      success: true,
      id: id,
      savedList: getPengorganisasianListMapped_(ss)
    };
  });
}

/* ================= MATRIKS PENGORGANISASIAN (M5.1) ================= */

/**
 * Hitung matriks sebaran JP mingguan untuk satu rombel.
 * Return: { kpi, matrixRows, totalJP }
 */
function hitungMatriksPengorganisasian(kelasId, tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const rombel = getRombelList().find(r => r.id === kelasId);
  if (!rombel) throw new Error('Rombel tidak ditemukan.');
  
  const org = getPengorganisasianListMapped_(ss).find(o => o.kelasId === kelasId && o.tahunAjaran === tahunAjaran);
  const mingguSem1 = org ? org.mingguSem1 : 20;
  const mingguSem2 = org ? org.mingguSem2 : 16;
  const intraSem1 = org ? org.intraSem1 : 20;
  const intraSem2 = org ? org.intraSem2 : 16;
  
  // Mapel intrakurikuler untuk rombel ini
  const mapel = getKurikulerItemsMapped_(ss).filter(it => {
    if (kkNorm_(it.jenis) !== 'intrakurikuler') return false;
    const rt = kkNorm_(it.rombelTerkait);
    const rombelOk = !it.rombelTerkait || rt.indexOf(kkNorm_(rombel.namaKelas)) !== -1;
    const faseOk = !it.fase || kkNorm_(it.fase) === kkNorm_(rombel.fase);
    const tingkatOk = !it.tingkat || kkNorm_(it.tingkat) === kkNorm_(rombel.tingkat);
    return rombelOk && (faseOk || tingkatOk);
  });
  
  // Hitung JP per minggu per mapel
  const matrixRows = mapel.map(m => {
    const jpIntraThn = Number(m.alokasiIntra || 0);
    const jpKokuThn = Number(m.alokasiKoku || 0);
    const totalJP = jpIntraThn + jpKokuThn;
    const jpIntraMinggu = intraSem1 > 0 ? Math.round(jpIntraThn / intraSem1) : 0;
    const jpKokuMinggu = intraSem1 > 0 ? Math.round(jpKokuThn / intraSem1) : 0;
    return {
      nama: m.namaKurikuler,
      kode: m.kode || '',
      jpIntraThn: jpIntraThn,
      jpKokuThn: jpKokuThn,
      totalJP: totalJP,
      jpIntraMinggu: jpIntraMinggu,
      jpKokuMinggu: jpKokuMinggu,
      kurikulerId: m.id
    };
  });
  
  // Baris KO (Kokurikuler)
  const totalKokuMinggu = matrixRows.reduce((a, r) => a + r.jpKokuMinggu, 0);
  matrixRows.push({
    nama: 'Kokurikuler',
    kode: 'KO-KOK-' + rombel.tingkat,
    jpIntraThn: 0,
    jpKokuThn: totalKokuMinggu * (intraSem1 + intraSem2),
    totalJP: totalKokuMinggu * (intraSem1 + intraSem2),
    jpIntraMinggu: 0,
    jpKokuMinggu: totalKokuMinggu,
    kurikulerId: 'KO',
    isKokurikuler: true
  });
  
  // Baris Jumlah
  const totalIntraMinggu = matrixRows.filter(r => !r.isKokurikuler).reduce((a, r) => a + r.jpIntraMinggu, 0);
  const totalJPMinggu = totalIntraMinggu + totalKokuMinggu;
  matrixRows.push({
    nama: 'Jumlah JP / Minggu',
    kode: '',
    jpIntraThn: totalIntraMinggu * (intraSem1 + intraSem2),
    jpKokuThn: totalKokuMinggu * (intraSem1 + intraSem2),
    totalJP: totalJPMinggu * (intraSem1 + intraSem2),
    jpIntraMinggu: totalIntraMinggu,
    jpKokuMinggu: totalKokuMinggu,
    isTotal: true
  });
  
  // KPI
  const kpi = {
    mingguEfektif: intraSem1 + intraSem2,
    alokasiTahunan: totalJPMinggu * (intraSem1 + intraSem2),
    intraTahunan: totalIntraMinggu * (intraSem1 + intraSem2),
    kokuTahunan: totalKokuMinggu * (intraSem1 + intraSem2),
    jpPerMinggu: totalJPMinggu,
    jpPerMenit: 40
  };
  
  return {
    kpi: kpi,
    matrixRows: matrixRows,
    mingguSem1: mingguSem1,
    mingguSem2: mingguSem2,
    intraSem1: intraSem1,
    intraSem2: intraSem2,
    jenjang: rombel.jenisSekolah === 'Sekolah Luar Biasa' ? 'SMALB' : 'Reguler',
    tingkat: rombel.tingkat,
    fase: rombel.fase
  };
}

function getPengorganisasianDataLengkap(kelasId, tahunAjaran) {
  const data = getPengorganisasianData();
  if (!kelasId) return data;
  try {
