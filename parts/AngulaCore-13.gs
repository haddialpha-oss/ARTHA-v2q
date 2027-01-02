/* ================= R4.4 KKTP DUAL-MODE ================= */
function getKKTPData(fase, kurikulerId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const ta = _prmTaNorm_(settings.TahunAjaranAktif);
  const f = String(fase || '').trim().toUpperCase();
  const kid = String(kurikulerId || '').trim();
  const aktif = _sekolahAktif_(ss);
  const skala = _kktpSkalaBaca_(ss, aktif);
  const overrides = [];
  const sh = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
  if (sh && sh.getLastRow() > 1) {
    const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    const iSid = col('SekolahID');
    const iFase = col('Fase'), iTa = col('TahunAjaran'), iKid = col('KurikulerID');
    const iTp = col('TP_ID'), iKktp = col('KKTP'), iInt = col('IntervalJson');
    sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
      if (String(r[iFase] || '').trim().toUpperCase() !== f) return;
      if (!_prmTaSama_(r[iTa], ta) || String(r[iKid] || '').trim() !== kid) return;
      const sid = iSid >= 0 ? String(r[iSid] || '').trim() : '';
      if (sid && sid !== aktif) return;
      let names = ['', '', '', '']; let ket = ''; let skalaRow = null;
      try {
        const j = JSON.parse(String((iInt >= 0 ? r[iInt] : '') || '{}')) || {};
        if (Array.isArray(j.names)) names = [0, 1, 2, 3].map(n => String(j.names[n] == null ? '' : j.names[n]));
        ket = String(j.ket || '');
        skalaRow = _kktpSkala3Valid_(j.skala) ? j.skala.map(Number) : null;
      } catch (e) { /* IntervalJson kosong/rusak: pakai default */ }
      overrides.push({ tpId: String(iTp >= 0 ? r[iTp] : ''), kktp: String(iKktp >= 0 ? r[iKktp] : ''), names: names, ket: ket, skala: skalaRow });
    });
  }
  let mapel = '';
  const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
  if (shK && shK.getLastRow() > 1) {
    const hK = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const iId = hK.indexOf('ID'), iK = hK.indexOf('KKTP'), iSidK = hK.indexOf('SekolahID');
    if (iId >= 0 && iK >= 0) {
      shK.getRange(2, 1, shK.getLastRow() - 1, Math.max(iId, iK, iSidK >= 0 ? iSidK : 0) + 1).getValues().forEach(r => {
        if (String(r[iId]) !== kid) return;
        const sid = iSidK >= 0 ? String(r[iSidK] || '').trim() : '';
        if (sid && sid !== aktif) return;
        mapel = String(r[iK] == null ? '' : r[iK]).trim();
      });
    }
  }
  return { success: true, mapel: mapel, overrides: overrides, skala: skala,
    fase: f, kurikulerId: kid, tahunAjaran: ta };
}

function saveKKTP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const settings = getSettingsMap_(ss);
    const f = String(payload.fase || '').trim().toUpperCase();
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(settings.TahunAjaranAktif);
    const kid = String(payload.kurikulerId || '').trim();
    if (!f || !kid) throw new Error('Fase/mapel belum dipilih.');
    if (!Array.isArray(payload.overrides)) throw new Error('Data KKTP belum termuat. Muat ulang tab KKTP lalu coba lagi.');
    // 1) default mapel -> kolom KKTP sheet Kurikuler (by header)
    if (payload.mapel !== undefined) {
      const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
      if (shK && shK.getLastRow() > 1) {
        const hK = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
        const iId = hK.indexOf('ID'), iK = hK.indexOf('KKTP'), iSidK = hK.indexOf('SekolahID');
        if (iId >= 0 && iK >= 0) {
          const ids = shK.getRange(2, 1, shK.getLastRow() - 1, Math.max(iId, iK, iSidK >= 0 ? iSidK : 0) + 1).getValues();
          for (let i = 0; i < ids.length; i++) {
            if (String(ids[i][iId]) !== kid) continue;
            const sid = iSidK >= 0 ? String(ids[i][iSidK] || '').trim() : '';
            if (sid && sid !== aktif) continue;
            shK.getRange(i + 2, iK + 1).setValue(String(payload.mapel || '').trim()); break;
          }
        }
      }
    }
    // 2) override per TP -> KKTPPerTP (tulis ulang scope Fase+TA+Mapel, batch 1x)
    const headers = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','TP_ID','KKTP','UpdatedAt','Fase','IntervalJson','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KKTP_PER_TP, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = { Fase: hdrs.indexOf('Fase'), TahunAjaran: hdrs.indexOf('TahunAjaran'), KurikulerID: hdrs.indexOf('KurikulerID'), SekolahID: hdrs.indexOf('SekolahID') };
    const nowIso = new Date().toISOString();
    const dipakai = {}; const baru = [];
    (payload.overrides || []).slice(0, 1000).forEach(o => {
      if (!o || typeof o !== 'object') return;
      const tp = String(o.tpId || '').trim(); if (!tp) return;
      const val = String(o.kktp == null ? '' : o.kktp).trim().slice(0, 2000);
      const namesIn = Array.isArray(o.names) ? o.names : [];
      const names = [0, 1, 2, 3].map(n => String(namesIn[n] == null ? '' : namesIn[n]).trim().slice(0, 120));
      const ket = String(o.ket == null ? '' : o.ket).trim().slice(0, 300);
      const skala = _kktpSkala3Valid_(o.skala) ? o.skala.map(Number) : null;
      const adaIsi = val !== '' || names.some(x => x) || ket !== '' || !!skala;
      if (!adaIsi || dipakai[tp]) return;
      dipakai[tp] = true;
      const obj = { ID: ['KKTP', f, ta, kid, tp, aktif].join('|'), KelasID: '', TahunAjaran: ta, Semester: '',
        KurikulerID: kid, TP_ID: tp, KKTP: val, UpdatedAt: nowIso, Fase: f,
        IntervalJson: JSON.stringify({ names: names, ket: ket, skala: skala }), SekolahID: aktif };
      baru.push(_prmNilaiBaris_(hdrs, obj));
    });
    _tulisUlangScope_(sh, hdrs, row => _prmScopeCocok_(row, col, f, ta, kid, aktif), baru);
    return { success: true, count: Object.keys(dipakai).length, tahunAjaran: ta };
  });
}
/** Simpan skala interval KKTP per sekolah aktif (4 pasangan min-max, 1..100, urut, tanpa tumpang tindih). */
function saveKKTPSkala(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const p = Array.isArray(payload && payload.skala) ? payload.skala : [];
    if (p.length !== 4) throw new Error('Skala harus 4 interval.');
    let prev = 0;
    p.forEach(x => {
      const a = Number(Array.isArray(x) ? x[0] : NaN), b = Number(Array.isArray(x) ? x[1] : NaN);
      if (!isFinite(a) || !isFinite(b) || !(a >= 1 && b <= 100 && a <= b)) throw new Error('Interval ' + a + '-' + b + ' tidak valid (1-100).');
      if (a <= prev) throw new Error('Interval harus urut & tidak tumpang tindih.');
      prev = b;
    });
    const settings = getSettingsMap_(ss);
    const skala = p.map(x => [Number(x[0]), Number(x[1])]);
    settings[_kktpSkalaKey_(aktif)] = JSON.stringify(skala);
    settings.KKTPSkala = JSON.stringify(skala);
    saveSettingsMap_(ss, settings);
    return { success: true, skala: skala, sekolahId: aktif };
  });
}
/* ================= R4.5 JEMBATAN: AMBIL TP DARI ANALISIS (tulis langsung, kode fuzzy) ================= */
/** Ambil TP dari PerencanaanTP untuk rombel ini (filter ATP: tingkat + semester; fallback split),
 *  tulis langsung ke TPIntrakurikuler dalam 1 batch: ganti baris rombel+TA+semester ini. */
function ambilTPDariAnalisis(kelasId, semester) {
  return _withLock_(() => {
    const pick = (o, names) => {
      for (const n of names) {
        const v = o[n];
        if (v !== undefined && v !== null && String(v).trim() !== '') return v;
      }
      return '';
    };
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasIdN = String(kelasId || '').trim();
    if (!kelasIdN) throw new Error('Rombel belum dipilih.');
    const rm = getRombelList().find(r => String(r.id) === kelasIdN);
    if (!rm) throw new Error('Rombel tidak ditemukan.');
    const tingkat = String(rm.tingkat || '').trim().toUpperCase();
    const fase = String(rm.fase || '').trim().toUpperCase();
    if (!fase) throw new Error('Rombel ' + rm.namaKelas + ' belum punya Fase di Data Rombel.');
    const settings = getSettingsMap_(ss);
    const sekolahAktif = _sekolahAktif_(ss);
    const ta = _prmTaNorm_(settings.TahunAjaranAktif);
    const sem = _prmSemNorm_(semester || settings.SemesterAktif);
    const semKey = sem.toUpperCase();
    const cpRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP))
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase &&
        _prmTaSama_(r.TahunAjaran, ta) && String(r.KurikulerID || '').trim() !== '')
      .sort((a, b) => (Number(a.Urutan) || 0) - (Number(b.Urutan) || 0));
    const validCp = {};
    const cpNo = {};
    cpRows.forEach((c, i) => {
      const id = String(c.ID || '').trim();
      if (id) { validCp[id] = true; cpNo[id] = i + 1; }
    });
    const tpAllRaw = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP))
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase && _prmTaSama_(r.TahunAjaran, ta));
    let orphanCp = 0;
    const tpAll = tpAllRaw.filter(t => {
      const cid = String(t.CP_ID || '').trim();
      if (cid && !validCp[cid]) { orphanCp++; return false; }
      return true;
    });
    if (!tpAll.length) throw new Error('Belum ada TP valid di Perencanaan untuk Fase ' + fase + ' TA ' + ta + '. Isi tab 2 Analisis CP→TP lalu Simpan TP.');
    const prefix = 'ATP|' + fase + '|' + ta + '|';
    const atpRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_ATP))
      .filter(r => String(r.ID || '').indexOf(prefix) === 0);
    const tpIdSet = {}; const kidAtpOk = {}; let fromAtp = 0, fromTp = 0;
    atpRows.forEach(r => {
      let list = [];
      try { list = JSON.parse(String(r.ATPJson || '[]')); } catch (e) { /* ATPJson kosong/rusak: lewati baris */ }
      if (!Array.isArray(list) || !list.length) return;
      kidAtpOk[String(r.KurikulerID || '')] = true;
      list.forEach(a => {
        if (String(a.tingkat || '').trim().toUpperCase() === tingkat &&
            _prmSemUpper_(a.semester) === semKey) {
          const tid = String(a.tpId || '');
          if (tid && tpAll.some(t => String(t.ID || '') === tid)) { tpIdSet[tid] = true; fromAtp++; }
        }
      });
    });
    const byKid = {};
    tpAll.forEach(t => { const k = String(t.KurikulerID || ''); (byKid[k] = byKid[k] || []).push(t); });
    Object.keys(byKid).forEach(kid => {
      if (kidAtpOk[kid]) return;
      const arr = (byKid[kid] || []).filter(t => String(t.Tingkat || '').trim().toUpperCase() === tingkat)
        .sort((a, b) => (Number(a.UrutTP) || 9999) - (Number(b.UrutTP) || 9999) ||
          String(pick(a, ['KodeTP', 'Kode TP', 'Kode'])).localeCompare(String(pick(b, ['KodeTP', 'Kode TP', 'Kode']))));
      const half = Math.ceil(arr.length / 2);
      arr.forEach((t, i) => {
        if ((semKey === 'GENAP') === (i >= half)) { tpIdSet[String(t.ID)] = true; fromTp++; }
      });
    });
    const tpRows = tpAll.filter(t => tpIdSet[String(t.ID || '')])
      .sort((a, b) => String(a.KurikulerID).localeCompare(String(b.KurikulerID)) ||
        (Number(pick(a, ['Urutan', 'Urut', 'urutan'])) || 0) - (Number(pick(b, ['Urutan', 'Urut', 'urutan'])) || 0));
    // fallback kode — TP-<NoElemen>.<NoUrutDalamElemen> bila KodeTP sumber kosong
    const seqCounter = {};
    tpAll.slice().sort((a, b) => String(a.KurikulerID || '').localeCompare(String(b.KurikulerID || '')) ||
        (Number(a.Urutan) || 0) - (Number(b.Urutan) || 0))
      .forEach(t => {
        const k = String(t.CP_ID || '');
        seqCounter[k] = (seqCounter[k] || 0) + 1;
        if (!String(t.KodeTP || '').trim()) {
          t.KodeTP = 'TP-' + (cpNo[k] || 1) + '.' + seqCounter[k];
        }
      });
    if (!tpRows.length) throw new Error('Tidak ada TP untuk Tingkat ' + tingkat + ' Semester ' + sem + '. Cek kolom Tingkat (tab 2) / Semester (tab 3).');
    if (tpRows.length > 500) throw new Error('Terlalu banyak TP untuk diambil (' + tpRows.length + '). Maksimal 500 TP per rombel/semester.');
    const shTP = ss.getSheetByName(SHEET_NAMES.TP_INTRA);
    if (!shTP) throw new Error('Sheet TPIntrakurikuler tidak ditemukan — buka Kelengkapan Kurikuler sekali, lalu ulangi.');
    const tpReq = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','KodeTP','DeskripsiTP','Urutan','UpdatedAt','SekolahID'];
    let hdrs = _ensureSheetHeaders_(shTP, tpReq, tpReq);
    const col = n => hdrs.indexOf(n);
    if (col('KelasID') === -1 || col('Semester') === -1 || col('KurikulerID') === -1)
      throw new Error('Header TPIntrakurikuler tidak lengkap: ' + hdrs.filter(Boolean).join(','));
    let kodeIdx = [];
    hdrs.forEach((h, i) => { if (/kode/i.test(h)) kodeIdx.push(i); });
    if (!kodeIdx.length) {
      const at = hdrs.length;
      shTP.getRange(1, at + 1).setValue('KodeTP').setFontWeight('bold');
      hdrs = hdrs.concat(['KodeTP']); kodeIdx.push(at);
    }
    const iKelas = col('KelasID'), iTa = col('TahunAjaran'), iSem = col('Semester'), iSid = col('SekolahID');
    const nowIso = new Date().toISOString();
    const rowsBaru = [];
    tpRows.forEach(tp => {
      const kode = String(pick(tp, ['KodeTP', 'Kode TP', 'Kode', 'kodeTP', 'kode']) || '');
      const desk = String(pick(tp, ['DeskripsiTP', 'Deskripsi TP', 'Deskripsi', 'deskripsiTP', 'deskripsi']) || '');
      const urut = Number(pick(tp, ['Urutan', 'Urut', 'urutan']) || 0);
      const o = {
        ID: ['TP', kelasIdN, ta, sem, String(tp.KurikulerID || ''), kode, sekolahAktif].join('|'),
        KelasID: kelasIdN, TahunAjaran: ta, Semester: sem,
        KurikulerID: String(tp.KurikulerID || ''),
        DeskripsiTP: desk, Urutan: urut, UpdatedAt: nowIso,
        SekolahID: sekolahAktif
      };
      rowsBaru.push(hdrs.map((h, i) => {
        if (kodeIdx.indexOf(i) !== -1) return kode;
        return (o[h] === undefined ? '' : String(o[h]));
      }));
    });
    _tulisUlangScope_(shTP, hdrs, row => {
      if (String(row[iKelas] || '') !== kelasIdN) return false;
      if (!_prmTaPersis_(row[iTa], ta)) return false;
      if (_prmSemNorm_(row[iSem]) !== sem) return false;
      const sid = iSid >= 0 ? String(row[iSid] || '').trim() : '';
      return !sid || sid === sekolahAktif;
    }, rowsBaru);
    return { success: true, count: rowsBaru.length, tingkat: tingkat, semester: sem,
      kolomKode: kodeIdx.map(i => hdrs[i]).join(','),
      sumber: (fromAtp ? 'ATP ' + fromAtp : '') + (fromAtp && fromTp ? ' + ' : '') + (fromTp ? 'TP ' + fromTp : ''),
      orphanCp: orphanCp };
  });
}

/** Konteks tab Kelompok Paralel utk halaman Data Kurikuler (mandiri, tanpa kelengkapanData). */
function getParalelContext(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const kelBy = {}; getMapelKelompokLangsung_(ss).forEach(k => { kelBy[k.id] = k.kelompok; });
  const rombels = getRombelList();
  let kid = String(kelasId || '').trim();
  if (!rombels.some(r => r.id === kid)) {
    const ka = String(st.KelasAktif || '').trim();
    const t = rombels.find(r => r.namaKelas === ka);
    kid = t ? t.id : (rombels.length ? rombels[0].id : '');
  }
  const mapel = kid ? (getMapelTersediaUntukRombel(kid).semua || []) : [];
  return { success: true, kelasId: kid, ta: String(st.TahunAjaranAktif || '').trim(),
    semester: String(st.SemesterAktif || 'Ganjil').trim(),
    rombelList: rombels,
    mapelList: mapel.map(m => Object.assign({}, m, { kelompok: kelBy[m.id] || '' })) };
}

/* ================= MULTI-SEKOLAH TAHAP 1 ================= */
function _dashCacheClear_() {
  try { CacheService.getUserCache().remove('artha_dsh_bk_' + _getSpreadsheet_().getId()); } catch (e) { /* cache opsional */ }
  try {
    const sp = PropertiesService.getScriptProperties();
    const cur = Number(sp.getProperty('DASH_CACHE_VER') || '0') || 0;
    sp.setProperty('DASH_CACHE_VER', String(cur + 1));
  } catch (e2) { /* cache opsional */ }
}
function _jenisToJenjang_(jenis) {
  const j = String(jenis || '').trim().toLowerCase();
  if (/luar biasa|^slb$/.test(j)) return 'SLB';
  if (/^smk$/.test(j)) return 'SMK';
  if (/madrasah/.test(j)) return 'Madrasah';
  return j ? 'Reguler' : '';
}
/** Proyeksikan baris sekolah aktif ke keys Settings (NamaSekolah, NPSN, kepsek, alamat, Jenjang). */
function _applySekolahAktifSync_(ss, optSt) {
  const st = optSt || getSettingsMap_(ss);
  const aktif = String(st.SekolahAktif || 'SCH-001');
  const sh = ss.getSheetByName('Sekolah');
  if (!sh || sh.getLastRow() <= 1) return st;
  const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues();
  const row = rows.filter(r => String(r[hdrs.indexOf('ID')]) === aktif)[0];
  if (row) {
    const val = col => { const i = hdrs.indexOf(col); return i >= 0 ? String(row[i] == null ? '' : row[i]).trim() : ''; };
    const put = (key, v, fn) => { if (v) st[key] = fn ? fn(v) : v; };
    put('NamaSekolah', val('Nama'));
    put('NPSN', val('NPSN'));
    put('NSS', val('NSS'));
    put('JenisSekolah', val('JenisSekolah'), _jenisSekolahNorm_);
    put('Jenjang', val('JenisSekolah'), _jenisToJenjang_);
    put('AlamatSekolah', val('Alamat'));
    put('KodePos', val('KodePos'));
    put('Desa', val('Desa'));
    put('Kecamatan', val('Kecamatan'));
    put('Kabupaten', val('Kabupaten'));
    put('Provinsi', val('Provinsi'));
    put('EmailSekolah', val('EmailSekolah'));
    put('NamaKepsek', val('KepalaSekolah'));
    put('NIPKepsek', val('NIPKepsek'));
  }
  return st;
}
function getSekolahList() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const st = _autoMigrasiSekolahID_(ss);
  const rows = readSheetObjects_(ss, 'Sekolah')
    .filter(r => String(r.Aktif || '').toUpperCase() !== 'FALSE')
    .sort((a, b) => String(a.Nama).localeCompare(String(b.Nama)));
  return { success: true, sekolahList: rows, sekolahAktif: String(st.SekolahAktif || 'SCH-001') };
}

function saveSekolah(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID','Nama','NPSN','JenisSekolah','Alamat','KepalaSekolah','NIPKepsek','Aktif','UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, 'Sekolah', headers);
    const id = String(payload.id || '').trim();
    if (!id) throw new Error('ID sekolah wajib.');
    const npsn = String(payload.npsn || '').trim();
    if (!npsn) throw new Error('NPSN wajib.');
    const nCol = Math.max(sh.getLastColumn(), headers.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(x => String(x == null ? '' : x).trim());
    if (sh.getLastRow() > 1) {
      const rows = sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues();
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][hdrs.indexOf('NPSN')] || '').trim() === npsn && String(rows[i][0]).trim() !== id)
          throw new Error('NPSN ' + npsn + ' sudah dipakai sekolah lain.');
      }
    }
    const obj = { ID: id, Nama: String(payload.nama || ''), NPSN: npsn,
      JenisSekolah: String(payload.jenisSekolah || ''), Alamat: String(payload.alamat || ''),
      KepalaSekolah: String(payload.kepalaSekolah || ''), NIPKepsek: String(payload.nipKepsek || ''),
      NSS: String(payload.nss || ''), KodePos: String(payload.kodePos || ''),
      Desa: String(payload.desa || ''), Kecamatan: String(payload.kecamatan || ''),
      Kabupaten: String(payload.kabupaten || ''), Provinsi: String(payload.provinsi || ''),
      EmailSekolah: String(payload.email || ''),
      Aktif: payload.aktif === false ? 'FALSE' : 'TRUE', UpdatedAt: new Date().toISOString() };
    let target = -1, existing = null;
    if (sh.getLastRow() > 1) {
      const data = sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues();
      for (let i = 0; i < data.length; i++) if (String(data[i][0]) === id) { target = i + 2; existing = data[i]; break; }
    }
    // MERGE: kolom yang tidak dikirim payload DIPERTAHANKAN (logo & field lama tidak terhapus)
    const vals = hdrs.map((h, idx) => {
      if (obj[h] !== undefined) return String(obj[h]);
      return existing ? String(existing[idx] == null ? '' : existing[idx]) : '';
    });
    if (target > 0) { const r = sh.getRange(target, 1, 1, nCol); r.setNumberFormat('@'); r.setValues([vals]); }
    else sh.appendRow(vals);
    _applySekolahAktifSync_(ss);
    _dashCacheClear_();
    return { success: true, id: id };
  });
}

function deleteSekolah(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = ss.getSheetByName('Sekolah');
    if (!sh || sh.getLastRow() <= 1) throw new Error('Tidak ada sekolah.');
    const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const idCol = hdrs.indexOf('ID');
    if (idCol === -1) throw new Error('Header ID tidak ditemukan.');
    const shR = ss.getSheetByName(SHEET_NAMES.ROMBEL);
    if (shR && shR.getLastRow() > 1) {
      const hR = shR.getRange(1, 1, 1, shR.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
      const sCol = hR.indexOf('SekolahID');
      if (sCol >= 0) {
