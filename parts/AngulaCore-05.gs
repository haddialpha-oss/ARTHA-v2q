    'Bahasa Indonesia',
    'Matematika',
    'Matematika (Wajib)',
    'Ilmu Pengetahuan Alam dan Sosial',
    'Ilmu Pengetahuan Alam',
    'Ilmu Pengetahuan Sosial',
    'Ilmu Pengetahuan Alam (Fisika, Kimia, Biologi)',
    'Ilmu Pengetahuan Sosial (Sosiologi, Ekonomi, Sejarah, Geografi)',
    'Bahasa Inggris',
    'Pendidikan Jasmani Olahraga dan Kesehatan',
    'Sejarah',
    'Sejarah (Wajib)',
    'Sejarah Tingkat Lanjut',
    'Informatika',
    // === SENI & BUDAYA ===
    'Seni dan Budaya',
    'Seni Musik',
    'Seni Rupa',
    'Seni Teater',
    'Seni Tari',
    'Seni dan Budaya: Seni Musik',
    'Seni dan Budaya: Seni Rupa',
    'Seni dan Budaya: Seni Teater',
    'Seni dan Budaya: Seni Tari',
    // === PRAKARYA ===
    'Prakarya Budi Daya',
    'Prakarya Kerajinan',
    'Prakarya Rekayasa',
    'Prakarya Pengolahan',
    'Prakarya (pilih salah satu cabang: Rekayasa/Kerajinan/Budidaya/Pengolahan)',
    'Prakarya dan Kewirausahaan (budi daya, kerajinan, rekayasa, atau pengolahan)',
    // === LANJUTAN / PEMINATAN ===
    'Koding dan Kecerdasan Artifisial',
    'Koding dan Kecerdasan Artifisial (pilihan)',
    'Matematika Tingkat Lanjut',
    'Fisika',
    'Kimia',
    'Biologi',
    'Geografi',
    'Sosiologi',
    'Ekonomi',
    'Antropologi',
    'Bahasa Indonesia Tingkat Lanjut',
    'Bahasa Inggris Tingkat Lanjut',
    'Bahasa Arab',
    'Bahasa Jepang',
    'Bahasa Jerman',
    'Bahasa Korea',
    'Bahasa Mandarin',
    'Bahasa Prancis',
    // === KELOMPOK PEMINATAN SMA ===
    'Mata Pelajaran Peminatan / Pendalaman (pilih satu kelompok saja)',
    'Kelompok MIPA (Matematika Lanjut, Fisika, Kimia, Biologi)',
    'Kelompok IPS (Ekonomi, Geografi, Sosiologi, Antropologi)',
    'Kelompok Bahasa & Budaya (Bahasa & Sastra Indonesia Lanjut, Bahasa & Sastra Inggris, Bahasa Asing Lain, Antropologi)',
    // === SMK ===
    'Konsentrasi Keahlian',
    'Kreativitas, Inovasi, dan Kewirausahaan',
    'Mata Pelajaran Pilihan',
    'Praktik Kerja Lapangan',
    // === MUATAN LOKAL & KHUSUS ===
    'Muatan Lokal (pilihan)',
    'Muatan Lokal: Keminangkabauan',
    'Program Kebutuhan Khusus',
    'Pengembangan orientasi, mobilitas, sosial, dan komunikasi (penyandang disabilitas netra)',
    'Pengembangan komunikasi, persepsi bunyi, dan irama (penyandang disabilitas rungu)',
    'Pengembangan diri (penyandang disabilitas intelektual)',
    'Pengembangan diri dan pengembangan gerak (penyandang disabilitas fisik)',
    'Pengembangan komunikasi, interaksi sosial, dan perilaku (penyandang disabilitas mental)',
    // === KELOMPOK KETERAMPILAN SMK ===
    'Kelompok Keterampilan',
    'Kelompok Keterampilan: Tata Busana',
    'Kelompok Keterampilan: Tata Boga',
    'Kelompok Keterampilan: Tata Kecantikan',
    'Kelompok Keterampilan: Tata Gerha',
    'Kelompok Keterampilan: Teknologi Informasi Komunikasi',
    'Kelompok Keterampilan: Perbengkelan Sepeda Motor',
    'Kelompok Keterampilan: Cetak Saring/Sablon',
    'Kelompok Keterampilan: Seni Membatik',
    'Kelompok Keterampilan: Suvenir',
    'Kelompok Keterampilan: Budidaya Tanaman Hortikultura',
    'Kelompok Keterampilan: Pijat/Akupresur',
    'Kelompok Keterampilan: Teknik Penyiaran Radio',
    'Kelompok Keterampilan: Seni Musik',
    'Kelompok Keterampilan: Fotografi',
    'Kelompok Keterampilan: Desain Grafis',
    'Kelompok Keterampilan: Seni Tari',
    'Kelompok Keterampilan: Seni Lukis',
    'Kelompok Keterampilan: Elektronika Alat Rumah Tangga',
    'Kelompok Keterampilan: Budidaya Perikanan',
    'Kelompok Keterampilan: Budidaya Peternakan',
    'Kelompok Keterampilan: Koding dan Kecerdasan Artifisial'
  ];
}

/** Ambil daftar kurikuler untuk rombel tertentu */
function getKurikulerData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  const items = getKurikulerItemsMapped_(ss, rombelList);
  const masterMapel = getMasterMapelList_(ss);
  return {
    success: true,
    items: items,
    masterMapel: masterMapel,
    rombelList: rombelList
  };
}

/** Simpan kurikuler baru atau update */
function saveKurikuler(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'Jenis', 'Fase', 'Tingkat', 'NamaKurikuler', 'Kode',
      'GuruMapel', 'AlokasiIntra', 'AlokasiKoku', 'TotalJP', 'KKTP',
      'RombelTerkait', 'Kelompok', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KURIKULER, headers);
    const nCol = Math.max(sh.getLastColumn(), headers.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(x => String(x == null ? '' : x).trim());
    const kelIdx = hdrs.indexOf('Kelompok');
    const current = getKurikulerItemsMapped_(ss);
    const id = String(payload.id || '').trim() || ('KRK-' + Date.now());
    const idx = current.findIndex(x => x.id === id);
    const rawExisting = readSheetObjects_(ss, SHEET_NAMES.KURIKULER).find(x => String(x.ID || '') === id);
    const sekolahId = String((rawExisting && rawExisting.SekolahID) || payload.sekolahId || _sekolahAktif_(ss)).trim();
    // Normalisasi per jenis agar field yang tidak berlaku tidak tersimpan/terbawa.
    const jenisRaw = String(payload.jenis || 'Intrakurikuler').trim();
    const jenis = /^koku/i.test(jenisRaw) ? 'Kokurikuler' : /^ekstra/i.test(jenisRaw) ? 'Ekstrakurikuler' : 'Intrakurikuler';
    const isIntra = jenis === 'Intrakurikuler';
    const isKoku = jenis === 'Kokurikuler';
    const isEkskul = jenis === 'Ekstrakurikuler';
    const namaKur = String(payload.namaKurikuler || '').trim();
    if (!namaKur) throw new Error('Nama mata pelajaran / kegiatan wajib diisi.');
    const faseVal = (isIntra || isKoku) ? String(payload.fase || '').trim().toUpperCase() : '';
    const tingkatVal = (isIntra || isKoku) ? String(payload.tingkat || '').trim().toUpperCase() : '';
    const kodeVal = isIntra ? String(payload.kode || '').trim() : '';
    const kktpVal = isIntra ? String(payload.kktp || '').trim() : '';
    const intra = isIntra ? Math.max(0, Number(payload.alokasiIntra || 0) || 0) : 0;
    const koku = isEkskul ? 0 : Math.max(0, Number(payload.alokasiKoku || 0) || 0);
    const rombelVal = _dedupeRombelTerkait_(payload.rombelTerkait);
    // Guard duplikat (jenis + nama + fase + tingkat pada sekolah yang sama).
    const dup = current.find(x => x.id !== id &&
      String(x.sekolahId || '').trim() === sekolahId &&
      String(x.jenis || '').trim().toLowerCase() === jenis.toLowerCase() &&
      String(x.namaKurikuler || '').trim().toLowerCase() === namaKur.toLowerCase() &&
      String(x.fase || '').trim().toUpperCase() === faseVal &&
      String(x.tingkat || '').trim().toUpperCase() === tingkatVal);
    if (dup) {
      throw new Error('Data serupa sudah ada: "' + namaKur + '"' +
        (faseVal || tingkatVal ? ' (Fase ' + (faseVal || '-') + ', Tingkat ' + (tingkatVal || '-') + ')' : '') +
        '. Ubah data yang sudah ada atau gunakan nama/fase/tingkat berbeda.');
    }
    let kelompokVal = '';
    if (payload.kelompok !== undefined) {
      kelompokVal = String(payload.kelompok || '').trim().toUpperCase();
    } else if (idx >= 0 && kelIdx >= 0) {
      const row = _findRowById_(sh, id);
      if (row > 0) kelompokVal = String(sh.getRange(row, kelIdx + 1).getValue() || '').trim().toUpperCase();
    }
    const rowObj = {
      ID: id,
      SekolahID: sekolahId,
      Jenis: jenis,
      Fase: faseVal,
      Tingkat: tingkatVal,
      NamaKurikuler: namaKur,
      Kode: kodeVal,
      GuruMapel: String(payload.guruMapel || '').trim(),
      AlokasiIntra: intra,
      AlokasiKoku: koku,
      TotalJP: intra + koku,
      KKTP: kktpVal,
      RombelTerkait: rombelVal,
      Kelompok: kelompokVal,
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };
    const rowNoKur = _findRowById_(sh, id);
    _writeRowObjByHeader_(sh, rowNoKur > 1 ? rowNoKur : 0, rowObj, headers);
    return { success: true, id: id, items: getKurikulerItemsMapped_(ss), masterMapel: getMasterMapelList_(ss) };
  });
}

/** Rapikan daftar rombel terkait: trim, buang kosong, dedupe case-insensitive. */
function _dedupeRombelTerkait_(val) {
  const raw = Array.isArray(val) ? val.join(',') : String(val == null ? '' : val);
  const seen = {};
  return raw.split(/[,;\n]+/).map(s => String(s || '').trim()).filter(s => {
    if (!s) return false;
    const k = s.toLowerCase().replace(/\s+/g, ' ');
    if (seen[k]) return false;
    seen[k] = true;
    return true;
  }).join(', ');
}

/** Pindai data turunan yang mereferensikan kurikuler (ID kolom atau ID/nama di JSON). */
function _pindaiRelasiKurikuler_(ss, id, nama, jenis, sekolahId) {
  const idN = String(id || '').trim();
  const found = {};
  const catat = (sheet, label, rows) => {
    if (!rows || !rows.length) return;
    if (!found[sheet]) found[sheet] = { sheet: sheet, label: label, set: {} };
    rows.forEach(r => { found[sheet].set[r] = true; });
  };
  if (!idN) return [];
  const idQuoted = JSON.stringify(idN);
  const sid = String(sekolahId || '').trim();
  const isEks = /ekstra/i.test(String(jenis || ''));
  const namaTrim = String(nama || '').trim();
  const namaKey = (isEks && namaTrim) ? JSON.stringify(namaTrim) + ':' : '';
  const namaQuoted = (isEks && namaTrim) ? JSON.stringify(namaTrim) : '';

  const scanKolom = (def, cocok, sameSekolahOnly) => {
    const sh = ss.getSheetByName(def.sheet);
    if (!sh || sh.getLastRow() < 2) return;
    const nCol = Math.max(1, sh.getLastColumn());
    const vals = sh.getRange(1, 1, sh.getLastRow(), nCol).getValues();
    const hdrs = vals[0].map(x => String(x == null ? '' : x).trim());
    const idxs = def.cols.map(c => hdrs.indexOf(c)).filter(i => i >= 0);
    if (!idxs.length) return;
    const iSid = sameSekolahOnly ? hdrs.indexOf('SekolahID') : -1;
    const rows = [];
    for (let r = 1; r < vals.length; r++) {
      if (iSid >= 0 && sid) {
        const rowSid = String(vals[r][iSid] == null ? '' : vals[r][iSid]).trim();
        if (rowSid && rowSid !== sid) continue;
      }
      let hit = false;
      for (let k = 0; k < idxs.length && !hit; k++) {
        const txt = String(vals[r][idxs[k]] == null ? '' : vals[r][idxs[k]]);
        hit = cocok(txt, def.cols[idxs[k]]);
      }
      if (hit) rows.push(r + 1);
    }
    catat(def.sheet, def.label, rows);
  };

  const idSheets = [
    { sheet: SHEET_NAMES.TP_INTRA, cols: ['KurikulerID'], label: 'Tujuan Pembelajaran (TP)' },
    { sheet: SHEET_NAMES.PERENCANAAN_CP, cols: ['KurikulerID'], label: 'Perencanaan CP' },
    { sheet: SHEET_NAMES.PERENCANAAN_TP, cols: ['KurikulerID'], label: 'Perencanaan TP' },
    { sheet: SHEET_NAMES.PERENCANAAN_ATP, cols: ['KurikulerID'], label: 'Perencanaan ATP' },
    { sheet: SHEET_NAMES.PERENCANAAN_PROTA, cols: ['KurikulerID'], label: 'Prota' },
    { sheet: SHEET_NAMES.PERENCANAAN_PROMES, cols: ['KurikulerID'], label: 'Promes' },
    { sheet: SHEET_NAMES.KKTP_PER_TP, cols: ['KurikulerID'], label: 'KKTP per TP' },
    { sheet: SHEET_NAMES.MAPEL_MURID, cols: ['KurikulerID'], label: 'Enrollment Mapel Murid' },
    { sheet: SHEET_NAMES.NILAI_INTRA, cols: ['KurikulerID'], label: 'Nilai Intrakurikuler' }
  ];
  idSheets.forEach(def => scanKolom(def, txt => txt.trim() === idN, false));

  const jsonSheets = [
    { sheet: SHEET_NAMES.PENGORGANISASIAN, cols: ['MatrixJson', 'EkskulJson'], label: 'Pengorganisasian Kelas' },
    { sheet: SHEET_NAMES.PENJADWALAN, cols: ['GridJson', 'ConfigJson'], label: 'Jadwal Pelajaran' }
  ];
  jsonSheets.forEach(def => scanKolom(def, txt => txt.indexOf(idQuoted) !== -1, false));

  // Ekskul juga dikenali lewat nama (data lama yang menyimpan nama, bukan ID) — hanya baris sekolah yang sama.
  if (isEks && namaTrim) {
    scanKolom({ sheet: SHEET_NAMES.PENGORGANISASIAN, cols: ['EkskulJson'], label: 'Pengorganisasian Kelas' },
      (txt, colName) => colName === 'EkskulJson' &&
        (txt.indexOf(idQuoted) !== -1 || (namaQuoted && txt.indexOf(namaQuoted) !== -1)), true);
    if (namaKey) {
      scanKolom({ sheet: SHEET_NAMES.NILAI_EKSKUL, cols: ['NilaiJson'], label: 'Nilai Ekstrakurikuler' },
        txt => txt.indexOf(namaKey) !== -1, true);
    }
    const namaLow = namaTrim.toLowerCase();
    scanKolom({ sheet: SHEET_NAMES.KOMP_EKSKUL, cols: ['NamaEkskul'], label: 'Kompetensi Ekstrakurikuler' },
      txt => txt.trim().toLowerCase() === namaLow, true);
  }

  return Object.keys(found).map(k => ({
    sheet: found[k].sheet,
    label: found[k].label,
    rowNumbers: Object.keys(found[k].set).map(Number).sort((a, b) => a - b)
  }));
}

function _ringkasRelasiKurikuler_(scan) {
  const rincian = scan.map(x => ({ key: x.sheet, label: x.label, jumlah: x.rowNumbers.length }));
  const total = rincian.reduce((a, x) => a + x.jumlah, 0);
  return { total: total, rincian: rincian };
}

/** Cek dampak sebelum hapus kurikuler (dipakai dialog konfirmasi frontend). */
function cekRelasiKurikuler(id) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const idN = String(id || '').trim();
  const raw = idN ? readSheetObjects_(ss, SHEET_NAMES.KURIKULER).find(x => String(x.ID || '') === idN) : null;
  const rel = _ringkasRelasiKurikuler_(_pindaiRelasiKurikuler_(ss, idN, raw && raw.NamaKurikuler, raw && raw.Jenis, raw && raw.SekolahID));
  return { success: true, total: rel.total, rincian: rel.rincian };
}

/** Hapus kurikuler. Tanpa force: blokir bila masih dipakai data turunan. */
function deleteKurikuler(id, force) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'Jenis', 'Fase', 'Tingkat', 'NamaKurikuler', 'Kode',
      'GuruMapel', 'AlokasiIntra', 'AlokasiKoku', 'TotalJP', 'KKTP',
      'RombelTerkait', 'Kelompok', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KURIKULER, headers);
    const idN = String(id || '').trim();
    const raw = readSheetObjects_(ss, SHEET_NAMES.KURIKULER).find(x => String(x.ID || '') === idN);
    const sid = String((raw && raw.SekolahID) || '').trim();
    if (sid && sid !== _sekolahAktif_(ss)) throw new Error('Data kurikuler ini milik sekolah lain.');
    const scan = _pindaiRelasiKurikuler_(ss, idN, raw && raw.NamaKurikuler, raw && raw.Jenis, sid);
    const rel = _ringkasRelasiKurikuler_(scan);
    if (rel.total > 0 && !force) {
      return {
        success: false,
        blocked: true,
        total: rel.total,
        rincian: rel.rincian,
        pesan: 'Mapel masih dipakai pada ' + rel.total + ' baris data terkait.'
      };
    }
    let dihapusTerkait = 0;
    if (rel.total > 0 && force) {
      const idN2 = idN;
      const namaRaw = String((raw && raw.NamaKurikuler) || '').trim();
      const namaLow = namaRaw.toLowerCase();
      const isEks = /ekstra/i.test(String((raw && raw.Jenis) || ''));
      scan.forEach(x => {
        const shRel = ss.getSheetByName(x.sheet);
        if (!shRel) return;
        if (x.sheet === SHEET_NAMES.PENGORGANISASIAN) {
          // Jangan hapus baris (satu baris = matriks 1 kelas); cukup bersihkan mapel dari JSON.
          const vals = shRel.getRange(1, 1, shRel.getLastRow(), Math.max(1, shRel.getLastColumn())).getValues();
          const hdrs = vals[0].map(v => String(v == null ? '' : v).trim());
          const iMat = hdrs.indexOf('MatrixJson');
          const iEks = hdrs.indexOf('EkskulJson');
          x.rowNumbers.forEach(rn => {
            if (rn < 2 || rn > vals.length) return;
            let berubah = false;
            if (iMat >= 0) {
              const arr = parseJsonSafe_(vals[rn - 1][iMat], []);
              if (Array.isArray(arr)) {
                const next = arr.filter(it => !(it && String(it.kurikulerId || '').trim() === idN2));
                if (next.length !== arr.length) {
                  shRel.getRange(rn, iMat + 1).setValue(JSON.stringify(next));
                  berubah = true;
                }
              }
            }
            if (iEks >= 0) {
              const arr = parseJsonSafe_(vals[rn - 1][iEks], []);
              if (Array.isArray(arr)) {
                const next = arr.filter(it => {
                  if (!it) return true;
                  if (String(it.kurikulerId || '').trim() === idN2) return false;
                  if (isEks && namaLow && String(it.nama || '').trim().toLowerCase() === namaLow) return false;
                  return true;
                });
                if (next.length !== arr.length) {
                  shRel.getRange(rn, iEks + 1).setValue(JSON.stringify(next));
                  berubah = true;
                }
              }
            }
            if (berubah) dihapusTerkait++;
          });
        } else if (x.sheet === SHEET_NAMES.PENJADWALAN) {
          // Jangan hapus baris (satu baris = jadwal 1 kelas); kosongkan slot yang memakai mapel ini.
          const vals = shRel.getRange(1, 1, shRel.getLastRow(), Math.max(1, shRel.getLastColumn())).getValues();
          const hdrs = vals[0].map(v => String(v == null ? '' : v).trim());
          const iGrid = hdrs.indexOf('GridJson');
          if (iGrid < 0) return;
          x.rowNumbers.forEach(rn => {
            if (rn < 2 || rn > vals.length) return;
            const grid = parseJsonSafe_(vals[rn - 1][iGrid], {});
            if (!grid || typeof grid !== 'object') return;
            let berubah = false;
            Object.keys(grid).forEach(k => {
              const c = grid[k];
              if (c && c.tipe === 'MAPEL' && String(c.itemKey || '').trim() === idN2) {
                delete grid[k];
                berubah = true;
              }
            });
            if (berubah) {
              shRel.getRange(rn, iGrid + 1).setValue(JSON.stringify(grid));
              dihapusTerkait++;
            }
          });
        } else if (x.sheet === SHEET_NAMES.NILAI_EKSKUL) {
          // Satu baris = nilai semua ekskul 1 murid; hapus hanya kunci ekskul yang dihapus.
          const vals = shRel.getRange(1, 1, shRel.getLastRow(), Math.max(1, shRel.getLastColumn())).getValues();
          const hdrs = vals[0].map(v => String(v == null ? '' : v).trim());
          const iNilai = hdrs.indexOf('NilaiJson');
          if (iNilai < 0 || !namaLow) return;
          x.rowNumbers.slice().sort((a, b) => b - a).forEach(rn => {
            if (rn < 2 || rn > vals.length) return;
