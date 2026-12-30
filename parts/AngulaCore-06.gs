  return out;
}

function getKaihData(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  let kid = String(kelasId || '').trim();
  if (!rombelList.some(r => r.id === kid)) kid = rombelList.length ? rombelList[0].id : '';
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: rombelList,
    muridList: getMuridListMapped_(ss, true, rombelList),
    kelasId: kid,
    kaihList: kid ? getKaihRowsMapped_(ss, kid) : []
  };
}

/**
Simpan 7KAIH satu rombel pada SATU tanggal. Baris tanggal/rombel lain tidak disentuh.
payload: { kelasId, tahunAjaran, semester, tanggal, entries: { muridId: { k:[7], catatan } } }
*/
function saveKaihHarian(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KAIH, KAIH_HEADERS_);
    const nCol = Math.max(sh.getLastColumn(), KAIH_HEADERS_.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(h => String(h || '').trim());
    const col = name => hdrs.indexOf(name);
    const kolTanggal = col('Tanggal');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const tanggal = formatDateYMD_(payload.tanggal);
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) throw new Error('Tanggal tidak valid.');
    const entries = payload.entries || {};
    const nowIso = new Date().toISOString();
    const lastRow = sh.getLastRow();
    const periodeRows = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, nCol).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[col('KelasID')]) !== kelasId) return;
        if (formatDateYMD_(row[kolTanggal]) !== tanggal) return;
        periodeRows[String(row[col('ID')])] = { row: i + 2, values: row };
      });
    }
    const dipakai = {};
    const tambahan = [];
    let tersimpan = 0;
    Object.keys(entries).forEach(muridId => {
      const e = entries[muridId] || {};
      const src = Array.isArray(e.k) ? e.k : [];
      const k = [];
      for (let i = 0; i < 7; i++) k.push(kaihNormCell_(src[i]));
      const catatan = String(e.catatan || '').trim().slice(0, 500);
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
      'IntraSem1', 'IntraSem2', 'MatrixJson', 'EkskulJson', 'Catatan', 'UpdatedAt', 'SekolahID'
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
      SekolahID: String(getSettingsMap_(ss).SekolahAktif || 'SCH-001'),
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
    data.matriks = hitungMatriksPengorganisasian(kelasId, tahunAjaran || String(data.settings.TahunAjaranAktif || ''));
  } catch (e) {
    data.matriks = null;
  }
  return data;
}

function kkNorm_(s) {
  return String(s == null ? '' : s).toLowerCase().trim().replace(/\s+/g, ' ');
}

/* ================= PENJADWALAN (M5.2 — port ANGULA) ================= */
function getPenjadwalanData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: getRombelList(),
    kurikulerItems: getKurikulerItemsMapped_(ss),
    mapelKelompok: getMapelKelompokLangsung_(ss),
    orgList: getPengorganisasianListMapped_(ss),
    jadwalList: getPenjadwalanListMapped_(ss)
  };
}

/** Upsert jadwal per (rombel + TA + semester + pola). */
function savePenjadwalan(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'PolaJadwal', 'ConfigJson', 'GridJson', 'UpdatedAt', 'SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PENJADWALAN, headers);
    const list = getPenjadwalanListMapped_(ss);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const pola = String(payload.polaJadwal || 'POLA_1').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const idx = list.findIndex(x => x.kelasId === kelasId && x.tahunAjaran === tahunAjaran && x.semester === semester && x.polaJadwal === pola);
    const id = idx >= 0 ? list[idx].id : ('JDW-' + Date.now());
    const rowObj = {
      ID: id, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester, PolaJadwal: pola,
      SekolahID: String(getSettingsMap_(ss).SekolahAktif || 'SCH-001'),
      ConfigJson: JSON.stringify(payload.config || {}),
      GridJson: JSON.stringify(payload.grid || {}),
      UpdatedAt: new Date().toISOString()
    };
    if (idx >= 0) sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => rowObj[h])]);
    else sh.appendRow(headers.map(h => rowObj[h]));
    return { success: true, id: id, jadwalList: getPenjadwalanListMapped_(ss) };
  });
}

/** Idempoten: hapus SEMUA baris Sumber=Sistem, lalu tulis ulang fresh. Aman diklik berulang. */
function isiUlangDatabaseMapelFresh() {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, ['ID','NamaMapel','Kategori','Sumber']);
    const last = sh.getLastRow();
    if (last > 1) {
      const rows = sh.getRange(2, 1, last - 1, 4).getValues();
      for (let i = rows.length; i >= 1; i--) {
        if (String(rows[i - 1][3] || '').trim().toLowerCase() === 'sistem') sh.deleteRow(i + 1);
      }
    }
    const fresh = getDefaultMapelList_().map((nama, i) => {
      const isML  = /muatan lokal|keminangkabauan/i.test(nama);
      const isKtr = /kelompok keterampilan/i.test(nama);
      const isPem = /peminatan|kelompok mipa|kelompok ips|kelompok bahasa/i.test(nama);
      const isKhs = /program kebutuhan khusus|pengembangan (orientasi|komunikasi|diri)/i.test(nama);
      const kategori = isML ? 'Muatan Lokal' : isKtr ? 'Pilihan Keterampilan SLB' : isPem ? 'Peminatan SMA' : isKhs ? 'Kebutuhan Khusus' : 'Standar';
      return ['MP-FR-' + String(i + 1).padStart(3, '0'), String(nama).replace(/\s+/g, ' ').trim(), kategori, 'Sistem'];
