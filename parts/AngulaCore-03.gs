  _getOrCreateSheet_(ss, SHEET_NAMES.KURIKULER, [
    'ID', 'SekolahID', 'Jenis', 'Fase', 'Tingkat', 'NamaKurikuler', 'Kode',
    'GuruMapel', 'AlokasiIntra', 'AlokasiKoku', 'TotalJP', 'KKTP',
    'RombelTerkait', 'Kelompok', 'Catatan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.MAPEL_MURID, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID',
    'KurikulerID', 'Kelompok', 'Sumber', 'UpdatedAt', 'SekolahID'
  ]);
  // Migration: add 'Kelompok' column to Kurikuler if missing
  try {
    const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
    if (shK && shK.getLastColumn() > 0) {
      const hdrs = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      if (hdrs.indexOf('Kelompok') === -1) {
        const catIdx = hdrs.indexOf('Catatan');
        const insertAt = catIdx >= 0 ? (catIdx + 1) : (hdrs.length + 1);
        shK.insertColumnBefore(insertAt);
        shK.getRange(1, insertAt).setValue('Kelompok');
      }
    }
  } catch (e) { Logger.log('⚠ migrasi kolom Kelompok: ' + e.message); }
  const shMapel = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, [
    'ID', 'NamaMapel', 'Kategori', 'Sumber'
  ]);
  const seedMap = getSettingsMap_(ss);
  if (Number(seedMap.MapelSeedVersi || 0) < MAPEL_SEED_VERSION_) {
    const last = shMapel.getLastRow();
    if (last > 1) {
      const rows = shMapel.getRange(2, 1, last - 1, 4).getValues();
      const del = [];
      rows.forEach((r, i) => { if (String(r[3]) === 'Sistem') del.push(i + 2); });
      del.sort((a, b) => b - a).forEach(rr => shMapel.deleteRow(rr));
    }
    const fresh = getDefaultMapelList_().map((nama, i) => {
      const isML = /muatan lokal|keminangkabauan/i.test(nama);
      const isKtr = /kelompok keterampilan/i.test(nama);
      const isPem = /peminatan|kelompok mipa|kelompok ips|kelompok bahasa/i.test(nama);
      const isKhs = /program kebutuhan khusus|pengembangan (orientasi|komunikasi|diri)/i.test(nama);
      const isSmk = /konsentrasi keahlian|praktik kerja|kreativitas/i.test(nama);
      const kategori = isML ? 'Muatan Lokal' : isKtr ? 'Pilihan Keterampilan SLB' : isPem ? 'Peminatan SMA' : isKhs ? 'Kebutuhan Khusus' : isSmk ? 'SMK' : 'Standar';
      return ['MP-FR-' + String(i + 1).padStart(3, '0'), String(nama).replace(/\s+/g, ' ').trim(), kategori, 'Sistem'];
    });
    if (fresh.length) shMapel.getRange(shMapel.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);
    seedMap.MapelSeedVersi = String(MAPEL_SEED_VERSION_);
    saveSettingsMap_(ss, seedMap);
  }
  _getOrCreateSheet_(ss, SHEET_NAMES.PENGORGANISASIAN, [
    'ID', 'KelasID', 'TahunAjaran', 'MingguSem1', 'MingguSem2',
    'IntraSem1', 'IntraSem2', 'MatrixJson', 'EkskulJson', 'Catatan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.PENJADWALAN, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'PolaJadwal',
    'ConfigJson', 'GridJson', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.PRESENSI, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'SesiID',
    'Tanggal', 'Label', 'MuridID', 'Status', 'Catatan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.KAIH, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'Tanggal', 'MuridID',
    'K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'Catatan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.JURNAL, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'Tanggal',
    'EntriesJson', 'CatatanUmum', 'TindakLanjut', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.TP_INTRA, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID',
    'KodeTP', 'DeskripsiTP', 'Urutan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.DPL_KOKU, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'DplJson', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.KOMP_EKSKUL, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'NamaEkskul',
    'KompetensiJson', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.RAPOR_MURID, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID',
    'CatatanWali', 'Keputusan', 'KelasTujuan', 'KeputusanCatatan',
    'TglSerah', 'Penerima', 'Hubungan', 'KetSerah', 'UpdatedAt', 'DeskripsiKoku', 'SekolahID'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_CP, [
    'ID','Fase','TahunAjaran','KurikulerID','Elemen','Capaian','Urutan','UpdatedAt','SekolahID']);
  _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_TP, [
    'ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','LingkupMateri','UrutTP','Tingkat','Urutan','UpdatedAt','SekolahID']);
  // Aditif: kolom baru TP (LingkupMateri/UrutTP/Tingkat) untuk sheet fase-based lama
  try {
    const shTP = ss.getSheetByName(SHEET_NAMES.PERENCANAAN_TP);
    if (shTP && shTP.getLastRow() >= 1) {
      const hTP = shTP.getRange(1, 1, 1, Math.max(1, shTP.getLastColumn())).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      let at = hTP.length;
      ['LingkupMateri','UrutTP','Tingkat'].forEach(w => {
        if (hTP.indexOf(w) === -1) { at++; shTP.getRange(1, at).setValue(w).setFontWeight('bold'); }
      });
    }
    } catch (e) { Logger.log('⚠ aditif kolom TP: ' + e.message); }
  // ===== ADITIF: kolom Fase di PerencanaanATP (fase-based) =====
  try {
    const shATP = ss.getSheetByName(SHEET_NAMES.PERENCANAAN_ATP);
    if (shATP && shATP.getLastRow() >= 1) {
      const hA = shATP.getRange(1, 1, 1, Math.max(1, shATP.getLastColumn())).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      if (hA.indexOf('Fase') === -1) shATP.getRange(1, hA.length + 1).setValue('Fase').setFontWeight('bold');
    }
  } catch (e) { Logger.log('⚠ aditif kolom Fase ATP: ' + e.message); }
  // ===== ADITIF: kolom Fase di KKTPPerTP (fase-based) =====
  try {
    const shKTP = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
    if (shKTP && shKTP.getLastRow() >= 1) {
      const hKTP = shKTP.getRange(1, 1, 1, Math.max(1, shKTP.getLastColumn())).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      if (hKTP.indexOf('Fase') === -1) shKTP.getRange(1, hKTP.length + 1).setValue('Fase').setFontWeight('bold');
    }
  } catch (e) { Logger.log('⚠ aditif kolom Fase KKTP: ' + e.message); }
  // Aditif: kolom IntervalJson di KKTPPerTP (nama murid per interval + catatan)
  try {
    const shK2 = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
    if (shK2 && shK2.getLastRow() >= 1) {
      const h2 = shK2.getRange(1, 1, 1, Math.max(1, shK2.getLastColumn())).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      if (h2.indexOf('IntervalJson') === -1) shK2.getRange(1, h2.length + 1).setValue('IntervalJson').setFontWeight('bold');
    }
  } catch (e) { Logger.log('⚠ aditif kolom IntervalJson: ' + e.message); }
  // ===== ADITIF: kolom Fase di PerencanaanProta (fase-based) =====
  try {
    const shPT = ss.getSheetByName(SHEET_NAMES.PERENCANAAN_PROTA);
    if (shPT && shPT.getLastRow() >= 1) {
      const hPT = shPT.getRange(1, 1, 1, Math.max(1, shPT.getLastColumn())).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      if (hPT.indexOf('Fase') === -1) {
        shPT.getRange(1, hPT.length + 1).setValue('Fase').setFontWeight('bold');
      }
    }
  } catch (e) { Logger.log('⚠ aditif kolom Fase Prota: ' + e.message); }
  // ===== TAHAP 1 MULTI-SEKOLAH: sheet Sekolah + aditif SekolahID di Rombel + seed default =====
  _getOrCreateSheet_(ss, SHEET_NAMES.SEKOLAH, [
    'ID','Nama','NPSN','JenisSekolah','Alamat','KepalaSekolah','NIPKepsek','Aktif','UpdatedAt','LogoSekolah','LogoKepala']);
  try {
    const shR = ss.getSheetByName(SHEET_NAMES.ROMBEL);
    if (shR && shR.getLastRow() >= 1) {
      const hR = shR.getRange(1, 1, 1, Math.max(1, shR.getLastColumn())).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      if (hR.indexOf('SekolahID') === -1) shR.getRange(1, hR.length + 1).setValue('SekolahID').setFontWeight('bold');
    }
  } catch (e) { Logger.log('⚠ aditif kolom SekolahID Rombel: ' + e.message); }
  try {
    const shS = ss.getSheetByName('Sekolah');
    if (shS && shS.getLastRow() <= 1) {
      const st = getSettingsMap_(ss);
      const nama = String(st.NamaSekolah || '').trim();
      if (nama) {
        shS.appendRow(['SCH-001', nama, String(st.NPSN || ''), String(st.JenisSekolah || 'Reguler'),
          String(st.AlamatSekolah || ''), String(st.NamaKepsek || ''), String(st.NIPKepsek || ''),
          'TRUE', new Date().toISOString()]);
        st.SekolahAktif = 'SCH-001';
        saveSettingsMap_(ss, st);
      }
    }
  } catch (e) { Logger.log('⚠ seed sheet Sekolah: ' + e.message); }
  // Aditif: kolom logo di sheet Sekolah (v5.5.2)
  try {
    const shSek = ss.getSheetByName('Sekolah');
    if (shSek && shSek.getLastRow() >= 1) {
      const hS = shSek.getRange(1, 1, 1, Math.max(1, shSek.getLastColumn())).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      let at = hS.length;
      ['LogoSekolah','LogoKepala','LogoInstansi','NSS','KodePos','Desa','Kecamatan','Kabupaten','Provinsi','EmailSekolah'].forEach(w => {
        if (hS.indexOf(w) === -1) { at++; shSek.getRange(1, at).setValue(w).setFontWeight('bold'); }
      });
    }
  } catch (e) { Logger.log('⚠ aditif kolom logo Sekolah: ' + e.message); }
  // ===== REPAIR: hapus sheet sisa migrasi yang menggantung =====
  ['PerencanaanCP', 'PerencanaanTP'].forEach(nm => {
    try { const t = ss.getSheetByName(nm + '_tmp'); if (t) ss.deleteSheet(t); } catch (e) { Logger.log('⚠ hapus sheet tmp: ' + e.message); }
  });
  // ===== MIGRASI OTOMATIS PER-TENANT: PerencanaanCP/TP KelasID-based → Fase-based =====
  [['PerencanaanCP', ['ID','Fase','TahunAjaran','KurikulerID','Elemen','Capaian','Urutan','UpdatedAt']],
   ['PerencanaanTP', ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','Urutan','UpdatedAt']]].forEach(pair => {
    const nm = pair[0], hdrNew = pair[1];
    const sh = ss.getSheetByName(nm);
    if (!sh) return;
    const hdr = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    if (hdr.indexOf('Fase') !== -1) return;
    const lamaNm = nm + '_lama_v1';
    try { const lama = ss.getSheetByName(lamaNm); if (lama) ss.deleteSheet(lama); } catch (e) { Logger.log('⚠ hapus sheet lama migrasi: ' + e.message); }
    try {
      let migrated = [];
      if (sh.getLastRow() > 1) {
        const col = n => hdr.indexOf(n);
        const fByKelas = {};
        const shR = ss.getSheetByName(SHEET_NAMES.ROMBEL);
        if (shR && shR.getLastRow() > 1) {
          const hR = shR.getRange(1, 1, 1, shR.getLastColumn()).getValues()[0]
            .map(x => String(x == null ? '' : x).trim());
          const iK = hR.indexOf('ID'), iF = hR.indexOf('Fase');
          if (iK >= 0 && iF >= 0) {
            shR.getRange(2, 1, shR.getLastRow() - 1, Math.max(iK, iF) + 1).getValues().forEach(r => {
              fByKelas[String(r[iK])] = String(r[iF] || '').trim().toUpperCase();
            });
          }
        }
        const old = sh.getRange(2, 1, sh.getLastRow() - 1, hdr.length).getValues();
        old.forEach(r => {
          const kelasId = col('KelasID') >= 0 ? String(r[col('KelasID')] || '').trim() : '';
          const rec = {
            ID: String(r[col('ID') >= 0 ? col('ID') : 0] || '').replace('CP', 'CPM').replace('TP', 'TPM'),
            Fase: fByKelas[kelasId] || 'F',
            TahunAjaran: col('TahunAjaran') >= 0 ? String(r[col('TahunAjaran')] || '') : '',
            KurikulerID: col('KurikulerID') >= 0 ? String(r[col('KurikulerID')] || '') : ''
          };
          hdrNew.forEach(h => { if (rec[h] === undefined) rec[h] = col(h) >= 0 ? String(r[col(h)] || '') : ''; });
          migrated.push(hdrNew.map(h => rec[h]));
        });
      }
      if (migrated.length) {
        const tmp = ss.insertSheet(nm + '_tmp');
        tmp.getRange(1, 1, 1, hdrNew.length).setValues([hdrNew]);
        tmp.getRange(2, 1, migrated.length, hdrNew.length).setValues(migrated);
        sh.setName(lamaNm);
        tmp.setName(nm);
        Logger.log('✅ ' + nm + ': ' + migrated.length + ' baris dimigrasi ke skema Fase.');
      } else {
        sh.setName(lamaNm);
        const baru = ss.insertSheet(nm);
        baru.getRange(1, 1, 1, hdrNew.length).setValues([hdrNew]);
        Logger.log('✅ ' + nm + ': sheet baru fase-based dibuat.');
      }
    } catch (e) { Logger.log('⚠ migrasi ' + nm + ' gagal: ' + e.message); }
  });
  _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_ATP, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID', 'ATPJson', 'UpdatedAt', 'Fase', 'SekolahID'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROTA, [
    'ID', 'KelasID', 'TahunAjaran', 'KurikulerID', 'ProtaJson', 'UpdatedAt', 'Fase', 'SekolahID'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROMES, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID', 'PromesJson', 'UpdatedAt', 'SekolahID'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.KKTP_PER_TP, [
    'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID', 'TP_ID', 'KKTP', 'UpdatedAt', 'Fase', 'IntervalJson', 'SekolahID'
  ]);

  // ===== MULTI-SEKOLAH: tambah kolom SekolahID ke semua sheet multi-sekolah =====
  _addSekolahIDCols_(ss);
  _autoMigrasiSekolahID_(ss);

  try {
    CacheService.getUserCache().put(schemaKey, '1', 21600);
  } catch (e) { Logger.log('⚠ cache skema: ' + e.message); }
  } finally {
    globalThis.__ARTHA_INIT__ = false;
  }
}

function readSheetObjects_(ss, sheetName, headers) {
  const sh = _getOrCreateSheet_(ss, sheetName, headers);
  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return [];
  const lastCol = sh.getLastColumn();
  const hdrs = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  const data = sh.getRange(2, 1, lastRow - 1, lastCol).getValues();
  return data
    .filter(row => row.some(cell => String(cell || '').trim() !== ''))
    .map(row => {
      const obj = {};
      hdrs.forEach((h, idx) => {
        if (!h) return;
        let v = row[idx];
        if (Object.prototype.toString.call(v) === '[object Date]') {
          v = isNaN(v.getTime()) ? '' : Utilities.formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd');
        }
        obj[h] = v === undefined || v === null ? '' : v;
      });
      return obj;
    });
}

function getSettingsMap_(ss) {
  const sh = _getOrCreateSheet_(ss, SHEET_NAMES.SETTINGS, ['Key', 'Value']);
  const map = {};
  if (sh.getLastRow() > 1) {
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
    rows.forEach(r => {
      const k = String(r[0] || '').trim();
      if (k) map[k] = r[1] === undefined || r[1] === null ? '' : String(r[1]);
    });
  }
  return map;
}

function saveSettingsMap_(ss, map) {
  const sh = _getOrCreateSheet_(ss, SHEET_NAMES.SETTINGS, ['Key', 'Value']);
  const keys = Object.keys(map);
  const rows = keys.map(k => {
    let v = map[k] === undefined || map[k] === null ? '' : String(map[k]);
    if (v.length > 45000 || v.indexOf('data:') === 0) v = '';
    return [k, v];
  });
  const oldLast = sh.getLastRow();
  if (rows.length > 0) {
    sh.getRange(2, 1, rows.length, 2).setValues(rows);
  }
  if (oldLast > rows.length + 1) {
    sh.getRange(rows.length + 2, 1, oldLast - rows.length - 1, 2).clearContent();
  }
}

function formatDateYMD_(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  return s;
}

function deleteDriveFileSafe_(fileId) {
  if (!fileId) return;
  try {
    DriveApp.getFileById(fileId).setTrashed(true);
  } catch (e) { Logger.log('⚠ hapus media lama: ' + e.message); }
}

function saveBase64Media_(ss, prefix, fileName, mimeType, dataBase64, oldFileId) {
  // Strip prefix data URL + whitespace: yang di-decode harus base64 murni
  const raw = String(dataBase64 || '')
    .replace(/^data:[^;]+;base64,/, '')
    .replace(/\s+/g, '');
  if (!raw) throw new Error('File kosong.');
  const bytes = Utilities.base64Decode(raw);

  const ext = (mimeType && mimeType.indexOf('png') !== -1) ? '.png'
    : (mimeType && mimeType.indexOf('webp') !== -1) ? '.webp' : '.jpg';
  const cleanName = prefix + '_' + Date.now() + ext;
  const blob = Utilities.newBlob(bytes, mimeType || 'image/png', cleanName);
  const file = getOrCreateDriveFolder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  if (oldFileId) deleteDriveFileSafe_(oldFileId);

  const fileId = file.getId();
  return {
    fileId: fileId,
    url: 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w400'
  };
}

/* ================= PROFIL SEKOLAH & GURU (port dari ANGULA) ================= */
const MEDIA_TARGETS_ = {
  logo:        { id: 'LogoFileId',        url: 'LogoUrl',        mime: 'image/png'  },
  logoDinas:   { id: 'LogoDinasFileId',   url: 'LogoDinasUrl',   mime: 'image/png'  },
  logoTutWuri: { id: 'LogoTutWuriFileId', url: 'LogoTutWuriUrl', mime: 'image/png'  },
  fotoGuru:    { id: 'FotoGuruFileId',    url: 'FotoGuruUrl',    mime: 'image/jpeg' },
  ttdGuru:     { id: 'TtdGuruFileId',     url: 'TtdGuruUrl',     mime: 'image/png'  }
};
const ARTHA_MEDIA_FOLDER_PROP_ = 'ARTHA_MEDIA_FOLDER_ID';
const MEDIA_FOLDER_NAME_ = 'Folder foto';

function getOrCreateDriveFolder_() {
  const props = PropertiesService.getUserProperties();
  const tersimpan = wisnuFolderAktif(props.getProperty(ARTHA_MEDIA_FOLDER_PROP_));
  if (tersimpan) return tersimpan;
  const folder = wisnuEnsureSubFolder(_getAppFolder_(), MEDIA_FOLDER_NAME_);
  props.setProperty(ARTHA_MEDIA_FOLDER_PROP_, folder.getId());
  return folder;
}

function hydrateSettingsMedia_(settings) {
  Object.keys(MEDIA_TARGETS_).forEach(t => {
    const m = MEDIA_TARGETS_[t];
    if (settings[m.id]) {
      const u = driveFileToDataUrl_(settings[m.id], m.mime);
      if (u) settings[m.url] = u;
    }
  });
  return settings;
}

function getProfilSettings() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  // Proyeksi baris sekolah aktif ke keys profil sekolah (satu sumber kebenaran: sheet Sekolah).
  const st = _applySekolahAktifSync_(ss, getSettingsMap_(ss));
  return hydrateSettingsMedia_(st);
}

function saveSettings(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
