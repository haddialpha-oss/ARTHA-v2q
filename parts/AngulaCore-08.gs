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
      if (p.kelasId === kid && p.muridId && p.status) {
        presensi.push({ tanggal: p.tanggal, muridId: p.muridId, status: p.status });
      }
    });
  }
  const settings = getSettingsMap_(ss);
  const taAktif = _normTAStr_(settings.TahunAjaranAktif) || String(settings.TahunAjaranAktif || '').trim();
  const smtAktif = _jdwNormSemester_(settings.SemesterAktif);
  const jadwalList = kid
    ? getPenjadwalanListMapped_(ss, { kelasId: kid, tahunAjaran: taAktif })
      .filter(j => j.semester === smtAktif)
    : [];
  return {
    success: true,
    settings: settings,
    rombelList: rombelList,
    muridList: getMuridListMapped_(ss, true, rombelList),
    kelasId: kid,
    jurnalList: kid ? getJurnalRowsMapped_(ss, kid) : [],
    presensi: presensi,
    jadwalList: jadwalList,
    kurikulerItems: getKurikulerItemsMapped_(ss, rombelList)
  };
}

/**
Simpan (upsert) jurnal satu rombel + satu tanggal.
Jika entri, catatan umum, dan tindak lanjut semuanya kosong, jurnal tanggal itu dihapus.
*/
function saveJurnalKelas(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.JURNAL, JURNAL_HEADERS_);
    const nCol = JURNAL_HEADERS_.length;
    const kelasId = String(payload.kelasId || '').trim();
    const tanggal = formatDateYMD_(payload.tanggal);
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) throw new Error('Tanggal tidak valid.');
    const entries = jurnalCleanEntries_(payload.entries);
    const catatanUmum = String(payload.catatanUmum || '').trim().slice(0, 2000);
    const tindakLanjut = String(payload.tindakLanjut || '').trim().slice(0, 2000);
    const id = 'JRN-' + kelasId + '-' + tanggal;
    const row = _findRowById_(sh, id);
    const kosong = entries.length === 0 && !catatanUmum && !tindakLanjut;
    if (kosong) {
      if (row > 0) sh.deleteRow(row);
    } else {
      const values = [
        id, kelasId, String(payload.tahunAjaran || '').trim(),
        String(payload.semester || 'Ganjil').trim(), tanggal,
        JSON.stringify(entries), catatanUmum, tindakLanjut, new Date().toISOString(),
        String(getSettingsMap_(ss).SekolahAktif || 'SCH-001')
      ];
      const target = row > 0 ? row : sh.getLastRow() + 1;
      const rng = sh.getRange(target, 1, 1, nCol);
      rng.setNumberFormat('@');
      rng.setValues([values]);
    }
    return {
      success: true,
      kelasId: kelasId,
      tanggal: tanggal,
      tersimpan: !kosong,
      jurnalList: getJurnalRowsMapped_(ss, kelasId)
    };
  });
}

/* ================= 7KAIH (M4.3 — port ANGULA) =================
Satu baris = satu murid pada satu tanggal.
K1..K7: 1 = terlaksana, 0 = belum, '' = belum diisi (tidak dihitung).
Urutan: 1 Bangun Pagi, 2 Beribadah, 3 Berolahraga, 4 Makan Sehat & Bergizi,
        5 Gemar Belajar, 6 Bermasyarakat, 7 Tidur Cepat.
Catatan: KAIH_HEADERS_ sudah didefinisikan di atas file — jangan ulang.
*/
function kaihNormCell_(v) {
  if (v === '' || v === null || v === undefined) return '';
  return (v === true || Number(v) === 1) ? 1 : 0;
}

function getKaihRowsMapped_(ss, kelasId) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KAIH, KAIH_HEADERS_));
  const out = [];
  rows.forEach(r => {
    if (kelasId && String(r.KelasID || '') !== String(kelasId)) return;
    const k = [];
    for (let i = 1; i <= 7; i++) k.push(kaihNormCell_(r['K' + i]));
    out.push({
      id: String(r.ID || ''),
      kelasId: String(r.KelasID || ''),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || 'Ganjil'),
      tanggal: formatDateYMD_(r.Tanggal),
      muridId: String(r.MuridID || ''),
      k: k,
      catatan: String(r.Catatan || '')
    });
  });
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

/** Array aman untuk JSON matriks/ekskul (schema corrupt / bukan array -> []). */
function _orgJsonArray_(raw) {
  const v = parseJsonSafe_(raw, []);
  return Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && !Array.isArray(x)) : [];
}

/** Mapping satu baris Pengorganisasian; JSON hanya di-parse bila diminta (hemat payload load awal). */
function _orgMapRow_(r, opts) {
  const o = opts || {};
  const wantData = o.data !== false;
  const wantMatrix = wantData && o.matrix !== false;
  const wantEkskul = wantData && o.ekskul !== false;
  const row = {
    id: String((r && r.ID) || ''),
    kelasId: String((r && r.KelasID) || ''),
    tahunAjaran: _normTAStr_(r && r.TahunAjaran) || String((r && r.TahunAjaran) || '').trim(),
    mingguSem1: _numOr_(r && r.MingguSem1, 20),
    mingguSem2: _numOr_(r && r.MingguSem2, 16),
    intraSem1: _numOr_(r && r.IntraSem1, 20),
    intraSem2: _numOr_(r && r.IntraSem2, 16),
    catatan: String((r && r.Catatan) || ''),
    updatedAt: String((r && r.UpdatedAt) || '')
  };
  if (wantMatrix) row.matrixRows = _orgJsonArray_(r && r.MatrixJson);
  if (wantEkskul) row.ekskulRows = _orgJsonArray_(r && r.EkskulJson);
  return row;
}

function getPengorganisasianListMapped_(ss, opts) {
  return _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN)).map(r => _orgMapRow_(r, opts));
}

function getPengorganisasianIndex_(ss) {
  return getPengorganisasianListMapped_(ss, { data: false });
}

/** Entry lengkap satu (rombel + TA) - lazy load untuk frontend Pengorganisasian. */
function getPengorganisasianEntry(kelasId, tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const kid = String(kelasId || '').trim();
  const ta = _normTAStr_(tahunAjaran) || String(tahunAjaran || '').trim();
  if (!kid || !ta) return null;
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN));
  const r = rows.find(x => String(x.KelasID || '').trim() === kid &&
    (_normTAStr_(x.TahunAjaran) || String(x.TahunAjaran || '').trim()) === ta);
  return r ? _orgMapRow_(r) : null;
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
    // Compact index saja; matriks/ekskul diambil lazy via getPengorganisasianEntry(kelasId, TA).
    savedList: getPengorganisasianIndex_(ss)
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
    const list = getPengorganisasianIndex_(ss);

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
    const _orgNormEks_ = v => String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, ' ');
    const eksById = {};
    const eksByName = {};
    getKurikulerItemsMapped_(ss).forEach(it => {
      const kid = String((it && it.id) || '').trim();
