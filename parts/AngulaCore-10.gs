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
        const rows = shR.getRange(2, 1, shR.getLastRow() - 1, Math.max(1, sCol + 1)).getValues();
        for (let i = 0; i < rows.length; i++) {
          if (String(rows[i][sCol]) === String(id))
            throw new Error('Tidak bisa hapus: masih ada rombel terikat sekolah ini.');
        }
      }
    }
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(1, idCol + 1)).getValues();
    for (let i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i][idCol]) === String(id)) sh.deleteRow(i + 2);
    }
    return { success: true };
  });
}

function setSekolahAktif(sekolahId) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const st = getSettingsMap_(ss);
    const sh = ss.getSheetByName('Sekolah');
    if (sh && sh.getLastRow() > 1) {
      const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
      const idCol = hdrs.indexOf('ID');
      if (idCol >= 0) {
        const rows = sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(1, idCol + 1)).getValues();
        let found = false;
        for (let i = 0; i < rows.length; i++) if (String(rows[i][idCol]) === String(sekolahId)) { found = true; break; }
        if (!found) throw new Error('Sekolah ' + sekolahId + ' tidak ditemukan.');
      }
    }
    st.SekolahAktif = String(sekolahId || 'SCH-001');
    saveSettingsMap_(ss, st);
    return { success: true, sekolahAktif: st.SekolahAktif };
  });
}

/** Simpan logo sekolah/kepala/instansi ke Drive, kembalikan URL. jenis: 'LogoSekolah' | 'LogoKepala' | 'LogoInstansi' */
function saveSekolahLogo(sekolahId, jenis, dataBase64, mime) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    if (['LogoSekolah','LogoKepala','LogoInstansi'].indexOf(jenis) === -1) throw new Error('Jenis logo tidak dikenal.');
    const raw = String(dataBase64 || '').split(',');
    const b64 = raw.length > 1 ? raw[1] : raw[0];
    if (!b64) throw new Error('File logo kosong.');
    const blob = Utilities.newBlob(Utilities.base64Decode(b64), String(mime || 'image/png'),
      sekolahId + '_' + jenis + '.png');
    let folder = null;
    const itF = DriveApp.getFoldersByName('ARTHA LOGO');
    if (itF.hasNext()) folder = itF.next(); else folder = DriveApp.createFolder('ARTHA LOGO');
    const it = folder.getFilesByName(blob.getName());
    while (it.hasNext()) it.next().setTrashed(true);
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const url = 'https://lh3.googleusercontent.com/d/' + file.getId();
    const ss = _getSpreadsheet_();
    const sh = ss.getSheetByName('Sekolah');
    const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const idCol = hdrs.indexOf('ID'), jCol = hdrs.indexOf(jenis);
    if (idCol === -1 || jCol === -1) throw new Error('Header Sekolah belum lengkap (LogoSekolah/LogoKepala).');
    const rows = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), Math.max(idCol, jCol) + 1).getValues();
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][idCol]) === String(sekolahId)) { sh.getRange(i + 2, jCol + 1).setValue(url); break; }
    }
    return { success: true, url: url };
  });
}

/** Diagnostik izin tulis TPIntrakurikuler — jalankan dari editor GAS (Run) sebagai pemilik. */
function ujiIzinTPIntra() {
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
      const cpRows = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP)
        .filter(r => String(r.Fase || '').trim().toUpperCase() === fase && taOk(r) && String(r.ID || '').trim())
        .sort((a, b) => String(a.KurikulerID || '').localeCompare(String(b.KurikulerID || '')) ||
          (Number(a.Urutan) || 0) - (Number(b.Urutan) || 0));
      const cpNoByKid = {};
      cpRows.forEach(c => {
        const kid = String(c.KurikulerID || '').trim();
        const map = cpNoByKid[kid] = cpNoByKid[kid] || {};
        map[String(c.ID).trim()] = Object.keys(map).length + 1;
      });
      const tpRows = readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP)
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
  let tpList = tpIntra.filter(t => _normTP_(t.namaMapel) === _m);
  if (semester === 'Semua') {
    const tpGenap = getTPIntraData(kelasId, tahunAjaran, 'Genap').filter(t => _normTP_(t.namaMapel) === _m);
    tpList = tpList.concat(tpGenap);
  }
  const tpObj = tpList.find(t => _normTP_(t.tpText) === _normTP_(tpVal));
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
