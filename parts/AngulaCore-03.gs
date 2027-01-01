      'ID', 'NamaPesertaDidik', 'NIPD', 'NISN', 'JenisKelamin', 'Agama',
      'TempatLahir', 'TanggalLahir', 'JenisKebutuhanKhusus', 'PendidikanSebelumnya',
      'AlamatPesertaDidik', 'KelasID', 'StatusMurid', 'TahunAjaran', 'Semester',
      'NamaAyah', 'PekerjaanAyah', 'NoHPAyah', 'NamaIbu', 'PekerjaanIbu', 'NoHPIbu',
      'AlamatOrangTua', 'NamaWali', 'PekerjaanWali', 'NoHPWali', 'AlamatWali',
      'FotoUrl', 'FotoFileId', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MURID, headers);
    const target = getMuridListMapped_(ss, true).find(x => x.id === id);
    if (target && target.fotoFileId) {
      deleteDriveFileSafe_(target.fotoFileId);
    }
    const row = _findRowById_(sh, id);
    if (row > 1) sh.deleteRow(row);
    return {
      success: true,
      muridList: getMuridListMapped_(ss),
      riwayatList: getRiwayatMuridMapped_(ss)
    };
  });
}

// === HELPER FUNCTIONS (Ported from ANGULA) ===
function ensureSheetsInitialized_() {
  if (globalThis.__ARTHA_INIT__) return;
  globalThis.__ARTHA_INIT__ = true;
  try {
    const ss = _getSpreadsheet_();
    const schemaKey = 'artha_schema_v11_' + ss.getId();
  
  try {
    const ada = {};
    ss.getSheets().forEach(s => { ada[s.getName()] = true; });
  const required = [
    SHEET_NAMES.SETTINGS, SHEET_NAMES.TAHUN_AJARAN, SHEET_NAMES.ROMBEL, SHEET_NAMES.MURID,
    SHEET_NAMES.RIWAYAT_MURID, SHEET_NAMES.KURIKULER, SHEET_NAMES.MASTER_MAPEL,
    SHEET_NAMES.PENGORGANISASIAN, SHEET_NAMES.PENJADWALAN, SHEET_NAMES.PRESENSI,
    SHEET_NAMES.KAIH, SHEET_NAMES.JURNAL, SHEET_NAMES.TP_INTRA, SHEET_NAMES.DPL_KOKU,
    SHEET_NAMES.KOMP_EKSKUL, SHEET_NAMES.RAPOR_MURID, SHEET_NAMES.MAPEL_MURID,
    SHEET_NAMES.NILAI_INTRA, SHEET_NAMES.NILAI_KOKU, SHEET_NAMES.NILAI_EKSKUL,
    SHEET_NAMES.PERENCANAAN_CP, SHEET_NAMES.PERENCANAAN_TP,
    SHEET_NAMES.PERENCANAAN_ATP, SHEET_NAMES.PERENCANAAN_PROTA,
    SHEET_NAMES.PERENCANAAN_PROMES, SHEET_NAMES.KKTP_PER_TP
  ];
    if (required.every(n => ada[n]) && CacheService.getUserCache().get(schemaKey)) {
      _autoMigrasiSekolahID_(ss);
      return;
    }
  } catch (e) { Logger.log('⚠ cek skema cepat: ' + e.message); }
  
  const shSet = _getOrCreateSheet_(ss, SHEET_NAMES.SETTINGS, ['Key', 'Value']);
  if (shSet.getLastRow() <= 1) {
    const defaults = [
      ['NamaSekolah', ''],
      ['NPSN', ''],
      ['NSS', ''],
      ['Jenjang', ''],
      ['JenisSekolah', 'Sekolah Reguler'],
      ['AlamatSekolah', ''],
      ['Desa', ''],
      ['Kecamatan', ''],
      ['Kabupaten', ''],
      ['Provinsi', ''],
      ['KodePos', ''],
      ['EmailSekolah', ''],
      ['NamaKepsek', ''],
      ['NIPKepsek', ''],
      ['NamaGuru', ''],
      ['NIP', ''],
      ['NUPTK', ''],
      ['JenisKelaminGuru', ''],
      ['Penugasan', 'Guru Kelas'],
      ['NoHPGuru', ''],
      ['Sosmed', ''],
      ['TahunAjaranAktif', '2026/2027'],
      ['SemesterAktif', 'Ganjil'],
      ['KelasAktif', ''],
      ['LogoUrl', ''],
      ['LogoFileId', ''],
      ['FotoGuruUrl', ''],
      ['FotoGuruFileId', ''],
      ['TtdGuruUrl', ''],
      ['TtdGuruFileId', ''],
      ['LogoDinasUrl', ''],
      ['LogoDinasFileId', ''],
      ['LogoTutWuriUrl', ''],
      ['LogoTutWuriFileId', '']
    ];
    shSet.getRange(2, 1, defaults.length, 2).setValues(defaults);
  }
  
  _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, [
    'ID', 'Tahun', 'Semester', 'TglMulai', 'TglSelesai', 'Status', 'Catatan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.ROMBEL, [
    'ID', 'SekolahID', 'NamaKelas', 'Fase', 'Tingkat', 'Jenjang', 'JenisSekolah',
    'TahunAjaran', 'Semester', 'WaliKelas', 'Catatan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.MURID, [
    'ID', 'SekolahID', 'NamaPesertaDidik', 'NIPD', 'NISN', 'JenisKelamin', 'Agama',
    'TempatLahir', 'TanggalLahir', 'JenisKebutuhanKhusus', 'PendidikanSebelumnya',
    'AlamatPesertaDidik', 'KelasID', 'StatusMurid', 'TahunAjaran', 'Semester',
    'NamaAyah', 'PekerjaanAyah', 'NoHPAyah', 'NamaIbu', 'PekerjaanIbu', 'NoHPIbu',
    'AlamatOrangTua', 'NamaWali', 'PekerjaanWali', 'NoHPWali', 'AlamatWali',
    'FotoUrl', 'FotoFileId', 'Catatan', 'UpdatedAt'
  ]);
  _getOrCreateSheet_(ss, SHEET_NAMES.RIWAYAT_MURID, [
    'ID', 'MuridID', 'JenisPeristiwa', 'KelasID', 'NamaKelas',
    'TahunAjaran', 'Semester', 'TanggalMulai', 'Status', 'Catatan', 'CreatedAt'
  ]);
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
