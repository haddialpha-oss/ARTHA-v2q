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
  if (idxKel >= 0 && idxKel !== 12) Logger.log('âš  Kelompok di kolom ' + (idxKel + 1) + ' (idealnya 13) â€” cek urutan header saveKurikuler');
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
  return getTPListMapped_(ss).filter(t =>
    String(t.kelasId) === kelasIdN &&
    String(t.tahunAjaran) === ta &&
    String(t.semester) === sem
  ).map(t => {
    const it = itemMap[t.kurikulerId] || {};
    return {
      id: t.id,
      kelasId: t.kelasId,
      tahunAjaran: t.tahunAjaran,
      semester: t.semester,
      kurikulerId: t.kurikulerId,
      kodeTP: t.kodeTP,
      deskripsiTP: t.deskripsiTP,
      urutan: t.urutan,
      namaMapel: it.namaKurikuler || '',
      fase: it.fase || '',
      alokasiJP: it.alokasiIntra || 0,
      elemen: '',
      cpText: '',
      jumlahMinggu: 2,
      tpNo: t.kodeTP || '',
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
function getRPMData(mapel, fase, tpVal, tingkat, semester, rombel) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const sekolahAktif = String(st.SekolahAktif || 'SCH-001');
  const tahunAjaran = String(st.TahunAjaranAktif || '');

  // 1. Cari rombel ID
  const rombelList = getRombelList().filter(r =>
    String(r.SekolahID || '') === sekolahAktif || String(r.SekolahID || '') === '');
  const rombelObj = rombelList.find(r => String(r.id)===String(rombel) || String(r.namaKelas || '')===String(rombel));
  if (!rombelObj) throw new Error('Rombel tidak ditemukan.');
  const kelasId = rombelObj.id;

  // 2. Ambil Pengorganisasian untuk minggu efektif
  const orgList = getPengorganisasianListMapped_(ss);
  const org = orgList.find(o => o.kelasId === kelasId && o.tahunAjaran === tahunAjaran);
  const mingguSem = semester === 'Ganjil' ? (org ? org.mingguSem1 : 20) : (org ? org.mingguSem2 : 16);

  // 3. Ambil TP untuk mapel ini (pilih sesuai tpVal; fallback mapel pertama)
  const tpList = getTPIntraData(kelasId, tahunAjaran, semester);
  const _m=String(mapel||'').trim().toLowerCase();
  const tpObj = tpList.find(t => String(t.tpText||'')===String(tpVal) && (
    [t.namaMapel,t.mapel,t.namaKurikuler,t.kurikulerNama,t.mapelNama].some(c=>String(c||'').trim().toLowerCase()===_m)
  ));
  if(!tpObj) throw new Error('TP tidak ditemukan utk mapel "'+mapel+'". Field TP: '+(tpList[0]?Object.keys(tpList[0]).join(','):'(list kosong)'));

  // 4. Hitung jumlah pertemuan (1 TP = 1-4 minggu, default 2)
  const jumlahMinggu = tpObj.jumlahMinggu || 2;

  // Profil untuk prompt (sekolah = baris SekolahAktif, guru = Settings)
  const shSek = ss.getSheetByName('Sekolah');
  let namaSek = '', kepsek = '', nipKep = '';
  if (shSek && shSek.getLastRow() > 1) {
    const hs = shSek.getRange(1,1,1,shSek.getLastColumn()).getValues()[0].map(x=>String(x==null?'':x).trim());
    const iId=hs.indexOf('ID'), iN=hs.indexOf('Nama'), iK=hs.indexOf('KepalaSekolah'), iNk=hs.indexOf('NIPKepsek');
    const cols=Math.max(iId,iN,iK,iNk)+1;
    const rows=shSek.getRange(2,1,shSek.getLastRow()-1,Math.max(1,cols)).getValues();
    for (let i=0;i<rows.length;i++) if (String(rows[i][iId])===sekolahAktif) {
      namaSek=String(rows[i][iN]||''); kepsek=String(rows[i][iK]||''); nipKep=String(rows[i][iNk]||''); break;
    }
  }
  const profil = {
    namaSekolah: namaSek,
    namaGuru: String(st.NamaGuru||''),
    nipGuru: String(st.NIP||''),
    namaKepalaSekolah: kepsek,
    nipKepalaSekolah: nipKep,
    tempatTTD: String(st.TempatTTD || st.KotaTTD || '')
  };

  return {
    success: true,
    mapel: mapel,
    fase: fase,
    tpText: tpVal,
    tpNo: tpObj.tpNo || '',
    tingkat: tingkat,
    semester: semester,
    rombel: rombel,
    profil: profil,
    jumlahMinggu: jumlahMinggu,
    jp: tpObj.alokasiJP || 4,
    elemen: tpObj.elemen || '',
    cpText: tpObj.cpText || '',
    cp: tpObj.cpText || '',
    sekolah: String(st.NamaSekolah || ''),
    namaGuru: String(st.NamaGuru || ''),
    nipGuru: String(st.NIP || ''),
    namaKepalaSekolah: String(st.KepalaSekolah || st.NamaKepsek || ''),
    nipKepalaSekolah: String(st.NIPKepsek || st.NIPKepalaSekolah || ''),
    tempatTTD: String(st.TempatTTD || '')
  };
}

/**
 * Ambil data untuk RPM SLB (dengan PPI)
 */
function getRPMDataSLB(mapel, fase, tpVal, tingkat, semester, rombel) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const sekolahAktif = String(st.SekolahAktif || 'SCH-001');
  const tahunAjaran = String(st.TahunAjaranAktif || '');

  // 1. Cari rombel ID
  const rombelList = getRombelList().filter(r =>
    String(r.SekolahID || '') === sekolahAktif || String(r.SekolahID || '') === '');
  const rombelObj = rombelList.find(r => String(r.id)===String(rombel) || String(r.namaKelas || '')===String(rombel));
  if (!rombelObj) throw new Error('Rombel tidak ditemukan.');
  const kelasId = rombelObj.id;

  // 2. Ambil Pengorganisasian untuk minggu efektif SLB (27/24)
  const orgList = getPengorganisasianListMapped_(ss);
  const org = orgList.find(o => o.kelasId === kelasId && o.tahunAjaran === tahunAjaran);
  const mingguSem = semester === 'Ganjil' ? (org ? org.mingguSem1 : 27) : (org ? org.mingguSem2 : 24);

  // 3. Ambil TP untuk mapel ini
  const tpList = getTPIntraData(kelasId, tahunAjaran, semester);
  const _m=String(mapel||'').trim().toLowerCase();
  const tpObj = tpList.find(t => String(t.tpText||'')===String(tpVal) && (
    [t.namaMapel,t.mapel,t.namaKurikuler,t.kurikulerNama,t.mapelNama].some(c=>String(c||'').trim().toLowerCase()===_m)
  ));
  if(!tpObj) throw new Error('TP tidak ditemukan utk mapel "'+mapel+'". Field TP: '+(tpList[0]?Object.keys(tpList[0]).join(','):'(list kosong)'));

  // 4. Hitung jumlah pertemuan
  const jumlahMinggu = tpObj.jumlahMinggu || 2;

  // 5. Ambil data murid untuk PPI (Program Pembelajaran Individual)
  const muridList = getMuridListByKelas_(kelasId);

  return {
    success: true,
    mapel: mapel,
    fase: fase,
    tpText: tpVal,
    tpNo: tpObj.tpNo || '',
    tingkat: tingkat,
    semester: semester,
    rombel: rombel,
    jumlahMinggu: jumlahMinggu,
    jp: tpObj.alokasiJP || 4,
    elemen: tpObj.elemen || '',
    cpText: tpObj.cpText || '',
    muridList: muridList.map(m => ({
      nama: m.namaPesertaDidik,
      hambatan: m.jenisKebutuhanKhusus || 'Tidak Ada',
      kekuatan: m.kekuatan || '',
      kebutuhan: m.kebutuhan || ''
    }))
  };
}
