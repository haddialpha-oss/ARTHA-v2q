  const ss = _getSpreadsheet_();
  const sh = ss.getSheetByName(SHEET_NAMES.TP_INTRA);
  Logger.log('Sheet: ' + (sh ? sh.getName() + ' rows=' + sh.getMaxRows() + ' last=' + sh.getLastRow() : 'TIDAK ADA'));
  try { sh.getRange(sh.getMaxRows(), 1, 1, 1).setValue(''); Logger.log('✅ setValues OK'); }
  catch (e) { Logger.log('❌ setValues: ' + e.message); }
  try { sh.appendRow(['DIAG', '', '', '', '', '', '', '', '']); Logger.log('✅ appendRow OK'); }
  catch (e) { Logger.log('❌ appendRow: ' + e.message); }
  try { sh.deleteRow(sh.getLastRow()); Logger.log('✅ deleteRow OK'); }
  catch (e) { Logger.log('❌ deleteRow: ' + e.message); }
}
/** TEST: jalankan dari editor GAS (pilih fungsi -> Run). */
function ujiKelompokParalelBackend() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const shEnr = ss.getSheetByName('MapelMurid');
  Logger.log('Sheet MapelMurid: ' + (shEnr ? 'ADA (' + shEnr.getLastRow() + ' baris)' : 'TIDAK ADA'));
  const shKur = ss.getSheetByName('Kurikuler');
  const hdrs = shKur.getRange(1, 1, 1, shKur.getLastColumn()).getValues()[0];
  const idxKel = hdrs.findIndex(h => String(h || '').trim() === 'Kelompok');
  Logger.log('Kolom Kelompok di Kurikuler: ' + (idxKel >= 0 ? 'ADA (kolom ' + (idxKel + 1) + ')' : 'TIDAK ADA'));
  if (idxKel >= 0 && idxKel !== 12) Logger.log('⚠ Kelompok di kolom ' + (idxKel + 1) + ' (idealnya 13) — cek urutan header saveKurikuler');
  const rombelList = getRombelList();
  if (rombelList.length) {
    const kid = rombelList[0].id;
    const res = getMapelMuridData(kid, '2026/2027', 'Ganjil');
    Logger.log('getMapelMuridData: ' + res.enrollment.length + ' enrollment, ' + res.mapelKelompok.length + ' mapel kelompok');
    const dry = autoSeedMapelMurid({ kelasId: kid, tahunAjaran: '2026/2027', semester: 'Ganjil', dryRun: true });
    Logger.log('autoSeed (dryRun): ' + dry.seeded + ' akan di-seed, ' + dry.skipped + ' skip');
  }
  Logger.log('Semua test lulus!');
}

/* ================= RPM (Rencana Pembelajaran Mandiri) ================= */

/**
 * TP Intra ter-enrich per (kelasId + TA + semester), digabung dengan Kurikuler.
 * Shape: { id, kelasId, tahunAjaran, semester, kurikulerId, kodeTP, deskripsiTP,
 *         urutan, namaMapel, fase, alokasiJP, elemen, cpText, jumlahMinggu, tpNo, tpText }
 */
function getTPIntraData(kelasId, tahunAjaran, semester) {
  const ss = _getSpreadsheet_();
  const kelasIdN = String(kelasId || '').trim();
  const ta = String(tahunAjaran || '').trim();
  const sem = String(semester || 'Ganjil').trim();
  const items = getKurikulerItemsMapped_(ss);
  const itemMap = {};
  items.forEach(it => { itemMap[it.id] = it; });

  // v5.8.10: kode TP disamakan dengan Perencanaan/Prota (KodeTP; fallback TP-<elemen>.<urut>)
  const kodeCanon = {};
  try {
    const rm = getRombelList().find(r => String(r.id) === kelasIdN);
    const fase = String((rm && rm.fase) || '').trim().toUpperCase();
    if (fase) {
      const taOk = r => !ta || !String(r.TahunAjaran || '').trim() || String(r.TahunAjaran || '').trim() === ta;
      const cpRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP))
        .filter(r => String(r.Fase || '').trim().toUpperCase() === fase && taOk(r) && String(r.ID || '').trim())
        .sort((a, b) => String(a.KurikulerID || '').localeCompare(String(b.KurikulerID || '')) ||
          (Number(a.Urutan) || 0) - (Number(b.Urutan) || 0));
      const cpNoByKid = {};
      cpRows.forEach(c => {
        const kid = String(c.KurikulerID || '').trim();
        const map = cpNoByKid[kid] = cpNoByKid[kid] || {};
        map[String(c.ID).trim()] = Object.keys(map).length + 1;
      });
      const tpRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP))
        .filter(r => String(r.Fase || '').trim().toUpperCase() === fase && taOk(r))
        .sort((a, b) => String(a.KurikulerID || '').localeCompare(String(b.KurikulerID || '')) ||
          (Number(a.Urutan) || 0) - (Number(b.Urutan) || 0));
      const seq = {};
      tpRows.forEach(r => {
        const kid = String(r.KurikulerID || '').trim();
        const key = _normTP_(kid) + '|' + _normTP_(r.DeskripsiTP);
        const kode = String(r.KodeTP || '').trim();
        if (kode) { kodeCanon[key] = kode; return; }
        const cp = String(r.CP_ID || '').trim();
        const sk = kid + '|' + cp;
        seq[sk] = (seq[sk] || 0) + 1;
        kodeCanon[key] = 'TP-' + ((cpNoByKid[kid] || {})[cp] || 1) + '.' + seq[sk];
      });
    }
  } catch (e) { Logger.log('⚠ getTPIntraData kode Prota: ' + e.message); }

  return getTPListMapped_(ss).filter(t =>
    String(t.kelasId) === kelasIdN &&
    String(t.tahunAjaran) === ta &&
    String(t.semester) === sem
  ).map(t => {
    const it = itemMap[t.kurikulerId] || {};
    const kode = kodeCanon[_normTP_(t.kurikulerId) + '|' + _normTP_(t.deskripsiTP)] || t.kodeTP || '';
    return {
      id: t.id,
      kelasId: t.kelasId,
      tahunAjaran: t.tahunAjaran,
      semester: t.semester,
      kurikulerId: t.kurikulerId,
      kodeTP: kode,
      deskripsiTP: t.deskripsiTP,
      urutan: t.urutan,
      namaMapel: it.namaKurikuler || '',
      fase: it.fase || '',
      alokasiJP: it.alokasiIntra || 0,
      elemen: '',
      cpText: '',
      jumlahMinggu: 2,
      tpNo: kode,
      tpText: t.deskripsiTP || ''
    };
  });
}

/** Murid aktif per rombel (shape untuk PPI SLB). */
function getMuridListByKelas_(kelasId) {
  const ss = _getSpreadsheet_();
  const kelasIdN = String(kelasId || '').trim();
  const rombelList = getRombelList().filter(r => String(r.id) === kelasIdN);
  if (!rombelList.length) return [];
  return getMuridListMapped_(ss, false, rombelList)
    .filter(m => String(m.statusMurid || 'Aktif') === 'Aktif')
    .map(m => ({
      id: m.id,
      namaPesertaDidik: m.namaPesertaDidik,
      jenisKebutuhanKhusus: m.jenisKebutuhanKhusus || 'Tidak Ada',
      kekuatan: '',
      kebutuhan: '',
      aktif: true
    }));
}

/**
 * Ambil data untuk RPM Reguler
 * @param {string} mapel - Nama mapel (atau KurikulerID)
 * @param {string} fase - Fase (A/B/C/D/E/F)
 * @param {string} tpVal - TP text (contoh: "3.1 Memahami...")
 * @param {string} tingkat - Tingkat kelas (VII/VIII/IX/X/XI/XII)
 * @param {string} semester - Ganjil/Genap
 * @param {string} rombel - Nama rombel
 */
/* ================= RPM HELPERS ================= */
function _getDurasiJP_(tingkat, jenisSekolah) {
  const rn = {I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7,VIII:8,IX:9,X:10,XI:11,XII:12}[String(tingkat||'').toUpperCase().replace(/[^IVX]/g,'')] || 0;
  const slb = /slb|luar biasa/i.test(String(jenisSekolah||''));
  if (slb) return rn <= 6 ? 30 : (rn <= 9 ? 35 : 40);
  return rn <= 6 ? 35 : (rn <= 9 ? 40 : 45);
}
function _norm_(s){return String(s||'').trim().toUpperCase();}
function _normTP_(s) { return String(s||'').trim().toLowerCase().replace(/\s+/g, ' '); }
function _getProfilSekolah_(ss, sekolahAktif, st) {
  const sh = ss.getSheetByName('Sekolah');
  let namaSek='', kepsek='', nipKep='', jenisSek='';
  if (sh && sh.getLastRow() > 1) {
    const hs = sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(x=>String(x==null?'':x).trim());
    const iId=hs.indexOf('ID'),iN=hs.indexOf('Nama'),iK=hs.indexOf('KepalaSekolah'),iNk=hs.indexOf('NIPKepsek'),iJ=hs.indexOf('JenisSekolah');
    const rows=sh.getRange(2,1,sh.getLastRow()-1,Math.max(1,hs.length)).getValues();
    for (let i=0;i<rows.length;i++) if (String(rows[i][iId])===sekolahAktif) {
      namaSek=String(rows[i][iN]||''); kepsek=iK>=0?String(rows[i][iK]||''):'';
      nipKep=iNk>=0?String(rows[i][iNk]||''):''; jenisSek=iJ>=0?String(rows[i][iJ]||''):''; break;
    }
  }
  return { namaSekolah:namaSek, namaGuru:String(st.NamaGuru||''), nipGuru:String(st.NIP||''),
           namaKepalaSekolah:kepsek, nipKepalaSekolah:nipKep, tempatTTD:String(st.TempatTTD||st.KotaTTD||''),
           jenisSekolah:jenisSek };
}

/* ================= RPM DATA ================= */
function getRPMData(mapel, fase, tpVal, tingkat, semester, rombel) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const sekolahAktif = String(st.SekolahAktif || 'SCH-001');
  const tahunAjaran = String(st.TahunAjaranAktif || '2026/2027');
  const semNorm = _normTP_(semester);

  // 1. Rombel -> kelasId
  const rombelList = getRombelList().filter(r => String(r.SekolahID||'')===sekolahAktif || String(r.SekolahID||'')==='');
  const rombelObj = rombelList.find(r => String(r.id)===String(rombel) || String(r.namaKelas||'')===String(rombel));
  if (!rombelObj) throw new Error('Rombel tidak ditemukan: ' + rombel);
  const kelasId = rombelObj.id;

  // 2. TP dari sheet TPIntra (untuk alokasiJP, urutATP)
  const tpIntra = getTPIntraData(kelasId, tahunAjaran, semester === 'Semua' ? 'Ganjil' : semester);
  const _m = _normTP_(mapel);
  const matchMapel = t => _normTP_(t.namaMapel) === _m || _normTP_(t.kurikulerId) === _m;
  let tpList = tpIntra.filter(matchMapel);
  if (semester === 'Semua') {
    const tpGenap = getTPIntraData(kelasId, tahunAjaran, 'Genap').filter(matchMapel);
    tpList = tpList.concat(tpGenap);
  }
  let tpObj = tpList.find(t => _normTP_(t.tpText) === _normTP_(tpVal));
  if (!tpObj && semester !== 'Semua') {
    const otherSem = String(semester) === 'Genap' ? 'Ganjil' : 'Genap';
    try {
      const tpOther = getTPIntraData(kelasId, tahunAjaran, otherSem).filter(matchMapel);
      tpObj = tpOther.find(t => _normTP_(t.tpText) === _normTP_(tpVal));
    } catch (e) {}
  }
  // v5.9.27: Fallback TP dari Perencanaan (TP SLB tersimpan di Perencanaan TP)
  if (!tpObj) {
    try {
      const perDataFb = getPerencanaanData(fase);
      const perTP = (perDataFb.tpList || []).find(t =>
        (_normTP_(t.kurikulerId) === _m || !_m) && _normTP_(t.deskripsiTP) === _normTP_(tpVal));
      if (perTP) {
        const cpFb = (perDataFb.cpList || []).find(c => String(c.id) === String(perTP.cpId));
        tpObj = {
          id: perTP.id, kurikulerId: String(perTP.kurikulerId || mapel || ''),
          namaMapel: '', tpText: perTP.deskripsiTP, tpNo: perTP.kodeTP || '',
          kodeTP: perTP.kodeTP || '', alokasiJP: 0, jumlahMinggu: 2,
          elemen: cpFb ? (cpFb.elemen || '') : '', cpText: cpFb ? (cpFb.capaian || '') : ''
        };
      }
    } catch (e) {}
  }
  if (!tpObj) throw new Error('TP tidak ditemukan utk "'+mapel+'" / "'+semester+'". Field: '+(tpList[0]?Object.keys(tpList[0]).join(','):'(kosong)'));

  // 3. BRIDGE: PerencanaanTP -> id -> Prota.minggu
  let jumlahMinggu = tpObj.jumlahMinggu || 2, sumber = 'TP';
  let lingkupMateri = '';
  try {
    const perData = getPerencanaanData(fase);
    const perTP = (perData.tpList || []).find(t =>
      _normTP_(t.deskripsiTP) === _normTP_(tpVal) && _normTP_(t.kurikulerId) === _normTP_(tpObj.kurikulerId)
    ) || (perData.tpList || []).find(t => _normTP_(t.deskripsiTP) === _normTP_(tpVal));
    if (perTP) {
      lingkupMateri = perTP.lingkupMateri || '';
      const pr = getProtaData(fase, tpObj.kurikulerId);
      const protaRows = (pr && pr.prota) || [];
      const hit = protaRows.find(p => String(p.tpId) === String(perTP.id) &&
        (semNorm === 'semua' || _normTP_(p.semester) === semNorm));
      if (hit && hit.minggu) { jumlahMinggu = Number(hit.minggu); sumber = 'Prota'; }
    }
  } catch (e) { /* fallback TP */ }

  // 4. Durasi JP dari jenis sekolah
  const shSek = ss.getSheetByName('Sekolah');
  let namaSek='', kepsek='', nipKep='', jenisSek='';
  if (shSek && shSek.getLastRow() > 1) {
    const hs = shSek.getRange(1,1,1,shSek.getLastColumn()).getValues()[0].map(x=>String(x==null?'':x).trim());
    const iId=hs.indexOf('ID'),iN=hs.indexOf('Nama'),iK=hs.indexOf('KepalaSekolah'),iNk=hs.indexOf('NIPKepsek'),iJ=hs.indexOf('JenisSekolah');
    const rows=shSek.getRange(2,1,shSek.getLastRow()-1,Math.max(1,hs.length)).getValues();
    for (let i=0;i<rows.length;i++) if (String(rows[i][iId])===sekolahAktif) {
      namaSek=String(rows[i][iN]||''); kepsek=iK>=0?String(rows[i][iK]||''):'';
      nipKep=iNk>=0?String(rows[i][iNk]||''):''; jenisSek=iJ>=0?String(rows[i][iJ]||''):''; break;
    }
  }
  const durasiJP = _getDurasiJP_(tingkat || rombelObj.tingkat, jenisSek);

  // 5. JP per pertemuan + total menit
  const alokasiJP = tpObj.alokasiJP || (jumlahMinggu * 2);
  const jpPerPertemuan = Math.max(1, Math.round(alokasiJP / jumlahMinggu));
  const totalMenit = jpPerPertemuan * durasiJP;

  // 6. Murid
  const _mr = getMuridData(kelasId);
  const muridArr = Array.isArray(_mr) ? _mr : ((_mr && (_mr.muridList || _mr.data || _mr.items)) || []);
  const muridNames = muridArr.filter(m=>String(m.statusMurid||'Aktif')!=='Nonaktif')
    .map(m=>String(m.namaPesertaDidik||'')).filter(Boolean);

  return {
    success:true, mapel, fase, tpText:tpVal, tpNo:String(tpObj.tpNo||'').replace(/^TP-?/i,''),
    tingkat, semester, rombel:rombelObj.namaKelas||rombel,
    jumlahMinggu, sumberJumlahMinggu:sumber, jpPerPertemuan, alokasiJP, durasiJP, totalMenit,
    elemen: tpObj.elemen || lingkupMateri || '',
    cpText: tpObj.cpText || '',
    lingkupMateri: lingkupMateri || tpObj.elemen || tpVal,
    muridNames: muridNames,
    profil: { namaSekolah:namaSek, namaGuru:String(st.NamaGuru||''), nipGuru:String(st.NIP||''),
              namaKepalaSekolah:kepsek, nipKepalaSekolah:nipKep, tempatTTD:String(st.TempatTTD||st.KotaTTD||'') }
  };
}


/**
 * v5.8.11: Ambil data RPM SEMUA TP untuk 1 mapel + 1 rombel + 1 semester sekaligus.
 * Dipakai fitur Download Bundle RPM (1 RPC; shape tiap item sama dengan getRPMData).
 * @param {string} mapel - Nama mapel
 * @param {string} fase - Fase (A/B/C/D/E/F)
 * @param {string} tingkat - Tingkat kelas
 * @param {string} semester - Ganjil/Genap/Semua
 * @param {string} rombel - ID atau nama rombel
 */
function getRPMBundleData(mapel, fase, tingkat, semester, rombel) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const sekolahAktif = String(st.SekolahAktif || 'SCH-001');
  const tahunAjaran = String(st.TahunAjaranAktif || '2026/2027');
  const semNorm = _normTP_(semester);

  // 1. Rombel -> kelasId
  const rombelList = getRombelList().filter(r => String(r.SekolahID||'')===sekolahAktif || String(r.SekolahID||'')==='');
  const rombelObj = rombelList.find(r => String(r.id)===String(rombel) || String(r.namaKelas||'')===String(rombel));
  if (!rombelObj) throw new Error('Rombel tidak ditemukan: ' + rombel);
  const kelasId = rombelObj.id;
  const tingkatN = String(tingkat || rombelObj.tingkat || '').trim();
  const faseN = String(fase || rombelObj.fase || '').trim().toUpperCase();

  // 2. Semua TP satu mapel (gabung Ganjil+Genap bila semester Semua)
  const _m = _normTP_(mapel);
  let tpList = getTPIntraData(kelasId, tahunAjaran, semester === 'Semua' ? 'Ganjil' : semester)
    .filter(t => _normTP_(t.namaMapel) === _m);
  if (semester === 'Semua') {
    tpList = tpList.concat(
      getTPIntraData(kelasId, tahunAjaran, 'Genap').filter(t => _normTP_(t.namaMapel) === _m)
    );
  }
  const seen = {};
  const tpUniq = [];
  tpList.forEach(t => {
    const k = _normTP_(t.tpText);
    if (seen[k]) return;
    seen[k] = true;
    tpUniq.push(t);
  });
  if (!tpUniq.length) throw new Error('Belum ada TP untuk mapel "' + mapel + '" / semester "' + semester + '".');
  tpUniq.sort((a, b) => Number(a.urutan || 0) - Number(b.urutan || 0));

  // 3. Profil + murid + durasi JP dihitung sekali
  const profilBase = _getProfilSekolah_(ss, sekolahAktif, st);
  const durasiJP = _getDurasiJP_(tingkatN, profilBase.jenisSekolah);
  const _mr = getMuridData(kelasId);
  const muridArr = Array.isArray(_mr) ? _mr : ((_mr && (_mr.muridList || _mr.data || _mr.items)) || []);
  const muridNames = muridArr.filter(m=>String(m.statusMurid||'Aktif')!=='Nonaktif')
    .map(m=>String(m.namaPesertaDidik||'')).filter(Boolean);
  const profil = {
    namaSekolah: profilBase.namaSekolah, namaGuru: profilBase.namaGuru, nipGuru: profilBase.nipGuru,
    namaKepalaSekolah: profilBase.namaKepalaSekolah, nipKepalaSekolah: profilBase.nipKepalaSekolah,
    tempatTTD: profilBase.tempatTTD
  };

  // 4. Perencanaan & Prota (cache per mapel)
  let perData = { tpList: [] };
  try { perData = getPerencanaanData(faseN) || { tpList: [] }; }
  catch (e) { Logger.log('⚠ getRPMBundleData perencanaan: ' + e.message); }
  const protaCache = {};
  const getProtaRows = kid => {
    const key = String(kid || '');
    if (!(key in protaCache)) {
      try { protaCache[key] = (getProtaData(faseN, kid) || {}).prota || []; }
      catch (e) { Logger.log('⚠ getRPMBundleData prota: ' + e.message); protaCache[key] = []; }
    }
    return protaCache[key];
  };

  // 5. Susun payload tiap TP (identik dengan getRPMData)
  const items = tpUniq.map(tpObj => {
    let jumlahMinggu = tpObj.jumlahMinggu || 2, sumber = 'TP';
    let lingkupMateri = '';
    const perTP = (perData.tpList || []).find(t =>
      _normTP_(t.deskripsiTP) === _normTP_(tpObj.tpText) && _normTP_(t.kurikulerId) === _normTP_(tpObj.kurikulerId)
    ) || (perData.tpList || []).find(t => _normTP_(t.deskripsiTP) === _normTP_(tpObj.tpText));
    if (perTP) {
      lingkupMateri = perTP.lingkupMateri || '';
      const protaRows = getProtaRows(tpObj.kurikulerId);
      const hit = protaRows.find(p => String(p.tpId) === String(perTP.id) &&
        (semNorm === 'semua' || _normTP_(p.semester) === semNorm));
      if (hit && hit.minggu) { jumlahMinggu = Number(hit.minggu); sumber = 'Prota'; }
    }
    const alokasiJP = tpObj.alokasiJP || (jumlahMinggu * 2);
    const jpPerPertemuan = Math.max(1, Math.round(alokasiJP / jumlahMinggu));
    const totalMenit = jpPerPertemuan * durasiJP;
    return {
      id: tpObj.id,
      success: true, mapel, fase: faseN,
      tpText: tpObj.tpText,
      tpNo: String(tpObj.tpNo || '').replace(/^TP-?/i, ''),
      kodeTP: String(tpObj.tpNo || tpObj.kodeTP || ''),
      tingkat: tingkatN, semester: semester,
      rombel: rombelObj.namaKelas || rombel,
      jumlahMinggu, sumberJumlahMinggu: sumber, jpPerPertemuan, alokasiJP, durasiJP, totalMenit,
      elemen: tpObj.elemen || lingkupMateri || '',
      cpText: tpObj.cpText || '',
      lingkupMateri: lingkupMateri || tpObj.elemen || tpObj.tpText,
      muridNames: muridNames,
      profil: profil
    };
  });

  return {
    success: true, mapel, fase: faseN, tingkat: tingkatN, semester,
    tahunAjaran, rombelId: kelasId, rombel: rombelObj.namaKelas || rombel,
    profil, muridNames, items
  };
}

function getRPMDataSLB(mapel, fase, tpVal, tingkat, semester, rombel) {
  const base = getRPMData(mapel, fase, tpVal, tingkat, semester, rombel);
  const ss = _getSpreadsheet_(); const st = getSettingsMap_(ss);
  const sekolahAktif = String(st.SekolahAktif || 'SCH-001');
  const rombelList = getRombelList();
  const rombelObj = rombelList.find(r=>String(r.id)===String(rombel)||String(r.namaKelas||'')===String(rombel));
  const kelasId = rombelObj ? rombelObj.id : '';
  const rombelNama = rombelObj ? String(rombelObj.namaKelas || rombel) : String(rombel || '');
  // v5.9.27: perbaiki getMuridData(kelasId) -> daftar murid mapped kelas ini
  const muridList = getMuridListMapped_(ss, false, rombelList)
    .filter(m => String(m.kelasId) === String(kelasId) && String(m.statusMurid || 'Aktif') !== 'Nonaktif')
    .map(m => ({
      nama: String(m.namaPesertaDidik || ''),
      hambatan: String(m.jenisKebutuhanKhusus || 'Tidak Ada'),
      kebutuhan: String(m.catatan || '')
