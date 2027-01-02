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
    const shTP = ss.getSheetByName(SHEET_NAMES.TP_INTRA);
    if (!shTP) throw new Error('Sheet TPIntrakurikuler tidak ditemukan — buka Kelengkapan Kurikuler sekali, lalu ulangi.');
    const tpReq = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','KodeTP','DeskripsiTP','Urutan','UpdatedAt','SekolahID'];
    const hdrs = _ensureSheetHeaders_(shTP, tpReq, tpReq);
    const col = n => hdrs.indexOf(n);
    if (col('KelasID') === -1 || col('Semester') === -1 || col('KurikulerID') === -1)
      throw new Error('Header TPIntrakurikuler tidak lengkap: ' + hdrs.filter(Boolean).join(','));
    const kodeIdx = [];
    hdrs.forEach((h, i) => { if (/kode/i.test(h)) kodeIdx.push(i); });
    if (!kodeIdx.length) {
      const at = hdrs.length;
      shTP.getRange(1, at + 1).setValue('KodeTP').setFontWeight('bold');
      hdrs.push('KodeTP'); kodeIdx.push(at);
    }
    if (shTP.getLastRow() > 1) {
      const del = [];
      const iSidDel = col('SekolahID');
      const w = Math.max(col('TahunAjaran'), col('Semester'), iSidDel, 0) + 1;
      shTP.getRange(2, 1, shTP.getLastRow() - 1, w).getValues().forEach((row, i) => {
        if (String(row[col('KelasID')] || '') === kelasIdN &&
            String(row[col('TahunAjaran')] || '') === ta &&
            String(row[col('Semester')] || '').trim().toUpperCase() === semKey) {
          const sid = iSidDel >= 0 ? String(row[iSidDel] || '').trim() : '';
          if (!sid || sid === sekolahAktif) del.push(i + 2);
        }
      });
      del.sort((a, b) => b - a).forEach(rr => shTP.deleteRow(rr));
    }
    const nowIso = new Date().toISOString();
    let written = 0;
    tpRows.forEach(tp => {
      const kode = String(pick(tp, ['KodeTP', 'Kode TP', 'Kode', 'kodeTP', 'kode']) || '');
      const desk = String(pick(tp, ['DeskripsiTP', 'Deskripsi TP', 'Deskripsi', 'deskripsiTP', 'deskripsi']) || '');
      const urut = Number(pick(tp, ['Urutan', 'Urut', 'urutan']) || 0);
      const o = {
        ID: ['TP', kelasIdN, ta, sem, String(tp.KurikulerID || ''), kode].join('|'),
        KelasID: kelasIdN, TahunAjaran: ta, Semester: sem,
        KurikulerID: String(tp.KurikulerID || ''),
        DeskripsiTP: desk, Urutan: urut, UpdatedAt: nowIso,
        SekolahID: sekolahAktif
      };
      const vals = hdrs.map((h, i) => {
        if (kodeIdx.indexOf(i) !== -1) return kode;
        return (o[h] === undefined ? '' : String(o[h]));
      });
      shTP.appendRow(vals);
      written++;
    });
    return { success: true, count: written, tingkat: tingkat, semester: sem,
      kolomKode: kodeIdx.map(i => hdrs[i]).join(','),
      sumber: (fromAtp ? 'ATP ' + fromAtp : '') + (fromAtp && fromTp ? ' + ' : '') + (fromTp ? 'TP ' + fromTp : '') };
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
        const rows = shR.getRange(2, 1, shR.getLastRow() - 1, Math.max(1, sCol + 1)).getValues();
        for (let i = 0; i < rows.length; i++) {
          if (String(rows[i][sCol]) === String(id))
            throw new Error('Tidak bisa hapus: masih ada rombel terikat sekolah ini.');
        }
      }
    }
    const stDel = getSettingsMap_(ss);
    if (String(stDel.SekolahAktif || 'SCH-001') === String(id))
      throw new Error('Tidak bisa hapus sekolah yang sedang aktif. Jadikan sekolah lain aktif terlebih dahulu.');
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
        const stDel = getSettingsMap_(ss);
    if (String(stDel.SekolahAktif || 'SCH-001') === String(id))
      throw new Error('Tidak bisa hapus sekolah yang sedang aktif. Jadikan sekolah lain aktif terlebih dahulu.');
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(1, idCol + 1)).getValues();
        let found = false;
        for (let i = 0; i < rows.length; i++) if (String(rows[i][idCol]) === String(sekolahId)) { found = true; break; }
        if (!found) throw new Error('Sekolah ' + sekolahId + ' tidak ditemukan.');
      }
    }
    st.SekolahAktif = String(sekolahId || 'SCH-001');
    _applySekolahAktifSync_(ss, st);
    saveSettingsMap_(ss, st);
    _dashCacheClear_();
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
    const mimeFinal = /^image\//.test(String(mime || '')) ? String(mime) : 'image/png';
    const ext = /jpeg|jpg/.test(mimeFinal) ? 'jpg' : (/webp/.test(mimeFinal) ? 'webp' : 'png');
    const blob = Utilities.newBlob(Utilities.base64Decode(b64), mimeFinal,
      sekolahId + '_' + jenis + '.' + ext);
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

function deleteSekolahLogo(sekolahId, jenis) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    if (['LogoSekolah','LogoKepala','LogoInstansi'].indexOf(jenis) === -1) throw new Error('Jenis logo tidak dikenal.');
    const ss = _getSpreadsheet_();
    try {
      const itF = DriveApp.getFoldersByName('ARTHA LOGO');
      if (itF.hasNext()) {
        const folder = itF.next();
        ['png','jpg','webp'].forEach(ext => {
          const it = folder.getFilesByName(sekolahId + '_' + jenis + '.' + ext);
          while (it.hasNext()) it.next().setTrashed(true);
        });
      }
    } catch (e) { /* Drive opsional */ }
    const sh = ss.getSheetByName('Sekolah');
    if (sh && sh.getLastRow() > 1) {
      const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
      const idCol = hdrs.indexOf('ID'), jCol = hdrs.indexOf(jenis);
      if (idCol >= 0 && jCol >= 0) {
        const rows = sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(idCol, jCol) + 1).getValues();
        for (let i = 0; i < rows.length; i++) {
          if (String(rows[i][idCol]) === String(sekolahId)) { sh.getRange(i + 2, jCol + 1).setValue(''); break; }
        }
      }
    }
    return { success: true };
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
