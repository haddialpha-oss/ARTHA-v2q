/**
 * ARUNDA MODULES — Fitur dari ARUNDA
 * ════════════════════════════════════════════════════════════
 * LOG (3 entri terakhir; riwayat lengkap: git log)
 * v5.9.14 31-12-2026: Lolos audit Penilaian (Nilai Intra/Koku/Ekskul per SekolahID).
 * v5.9.13 31-12-2026: Lolos audit Perencanaan (CP/TP/ATP/Prota/Promes/KKTP per SekolahID).
 * v5.9.12 31-12-2026: Sinkronisasi versi fix filter SekolahID backend root.
 * v5.9.5 30-12-2026: SLB per sekolah (SekolahID), hapus cache include, slbMigrasiSekolahID.
 *        tambah slbCheckAndSetupAll (setup sheet otomatis, notifikasi hanya jika baru dibuat).
 * v5.9.0 30-12-2026: Suite SLB Tahap 1 — backend Asesmen Identifikasi Disabilitas,
 *        Asesmen Perkembangan, Asesmen Gaya Belajar, Rekap Asesmen (sheet baru,
 *        lazy-create; tidak mengubah sheet lama).
 * v5.8.5 29-12-2026: stub getProtaData → getProtaDataArunda.
 * v3.0-placeholder (17/12/2026): kerangka modul ARUNDA.
 * ══════════════════════════════════════════════════════════════
 */
const STAMP_ARUNDAMODULES = 'ARUNDAMODULES v5.9.14 · 31-12-2026';

/** Stub: get analisis data (belum diimplementasikan). */
function getAnalisisData(mapel, fase) {
  return [];
}

/** Stub: get prota data (implementasi nyata ada di AngulaCore.gs getProtaData). */
function getProtaDataArunda(mapel, fase) {
  return [];
}

/* ============================================================
   SUITE SLB TAHAP 1 — ASESMEN (port ARUNDA, adaptasi ARTHA v2)
   Sheet baru: Asesmen_Disabilitas, Asesmen_Perkembangan,
   Asesmen_Gaya_Belajar. Dibuat otomatis (lazy) saat pertama dipakai.
   ============================================================ */
const SLB_SHEET_DISABILITAS_ = 'Asesmen_Disabilitas';
const SLB_SHEET_PERKEMBANGAN_ = 'Asesmen_Perkembangan';
const SLB_SHEET_GAYA_ = 'Asesmen_Gaya_Belajar';

const SLB_HDR_DISABILITAS_ = ['ID_ASESMEN','TANGGAL','ROMBEL','NAMA_MURID','ASESOR',
  'SKOR_A1','SKOR_A','SKOR_B1','SKOR_B','SKOR_C','SKOR_D','SKOR_E','SKOR_Q','SKOR_H',
  'SKOR_SL','SKOR_K1','SKOR_K2','SKOR_K3','SKOR_I','DETAIL_JAWABAN','SekolahID'];
const SLB_HDR_PERKEMBANGAN_ = ['ID_ASESMEN','TANGGAL','ROMBEL','NAMA_MURID','KELAS','TTL',
  'JENIS_KELAMIN','ASESOR','NILAI_TOTAL','KATEGORI','DETAIL_JAWABAN','SekolahID'];
const SLB_HDR_GAYA_ = ['ID_ASESMEN','TANGGAL','ROMBEL','NAMA_MURID','KELAS','TTL',
  'JENIS_KELAMIN','ASESOR','SKOR_VISUAL','SKOR_AUDITORI','SKOR_KINESTETIK','HASIL_AKHIR','DETAIL_JAWABAN','SekolahID'];

const SLB_DIAGNOSIS_LABELS_ = [
  {nama:'Tunanetra (Buta)', t:100}, {nama:'Tunanetra (Low Vision)', t:100},
  {nama:'Tunarungu (Berat)', t:100}, {nama:'Tunarungu (Sedang)', t:100},
  {nama:'Tunagrahita', t:100}, {nama:'Tunadaksa', t:100}, {nama:'Tunalaras', t:100},
  {nama:'Autis', t:70}, {nama:'ADHD', t:100}, {nama:'Lamban Belajar', t:80},
  {nama:'Disleksia', t:100}, {nama:'Disgrafia', t:100}, {nama:'Diskalkulia', t:100},
  {nama:'Cerdas Istimewa', t:100}
];

function _slbSekolahAktif_() {
  return String(getSettingsMap_(_getSpreadsheet_()).SekolahAktif || 'SCH-001');
}
/** Baris tanpa SekolahID = data lama, tetap tampil. */
function _slbMilikSekolah_(nilai, aktif) {
  const sid = String(nilai || '').trim();
  return sid === '' || sid === aktif;
}
function _slbSheet_(name, headers) {
  const sh = _getOrCreateSheet_(_getSpreadsheet_(), name, headers);
  // Sheet lama belum punya kolom SekolahID: tambahkan header di kolom terakhir.
  const sel = sh.getRange(1, headers.length);
  if (String(sel.getValue()).trim() !== 'SekolahID') sel.setValue('SekolahID');
  return sh;
}
function _slbEnsureSheet_(name, headers) {
  const sudahAda = !!_getSpreadsheet_().getSheetByName(name);
  const sh = _slbSheet_(name, headers);
  return { sh: sh, created: !sudahAda };
}
function slbCheckAndSetupAll() {
  return _withLock_(() => {
    try {
      const r1 = _slbEnsureSheet_(SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_);
      const r2 = _slbEnsureSheet_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_);
      const r3 = _slbEnsureSheet_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_);
      const created = [];
      if (r1.created) created.push(SLB_SHEET_DISABILITAS_);
      if (r2.created) created.push(SLB_SHEET_PERKEMBANGAN_);
      if (r3.created) created.push(SLB_SHEET_GAYA_);
      return { success: true, created: created };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}
function _slbStr_(v) { return v === undefined || v === null ? '' : String(v); }
function _slbDate_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') {
    return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  return String(v === undefined || v === null ? '' : v);
}
function _slbRows_(name, headers) {
  const sh = _slbSheet_(name, headers);
  if (sh.getLastRow() < 2) return { sh: sh, rows: [] };
  const aktif = _slbSekolahAktif_();
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues()
    .filter(row => _slbMilikSekolah_(row[headers.length - 1], aktif));
  return { sh: sh, rows: rows };
}
/** Cari ID hanya di sekolah aktif; baris sekolah ini didahulukan dari baris lama. */
function _slbFindRow_(sh, id) {
  if (sh.getLastRow() < 2) return -1;
  const data = sh.getDataRange().getValues();
  const c = data[0].indexOf('SekolahID');
  const aktif = _slbSekolahAktif_();
  let lama = -1;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== String(id)) continue;
    const sid = String(c > -1 ? data[i][c] : '').trim();
    if (sid === aktif) return i + 1;
    if (sid === '' && lama === -1) lama = i + 1;
  }
  return lama;
}
function _slbProfil_() { try { return getProfilSettings() || {}; } catch (e) { return {}; } }
function _slbParseJson_(s) { try { return s ? JSON.parse(s) : {}; } catch (e) { return {}; } }
function _slbCleanDetail_(detail) {
  delete detail._isDraft_; delete detail.__isDraft__;
  delete detail._pelayananKhusus_; delete detail.__pelayananKhusus__;
  return detail;
}

function setupSheetAsesmenOnly() {
  return _withLock_(() => {
    try { _slbSheet_(SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_);
      return { success: true, message: 'Sheet Asesmen_Disabilitas siap.' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}
function setupSheetPerkembanganOnly() {
  return _withLock_(() => {
    try { _slbSheet_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_);
      return { success: true, message: 'Sheet Asesmen_Perkembangan siap.' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}
function setupSheetGayaBelajarOnly() {
  return _withLock_(() => {
    try { _slbSheet_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_);
      return { success: true, message: 'Sheet Asesmen_Gaya_Belajar siap.' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

/* ---------- 1. ASESMEN IDENTIFIKASI DISABILITAS ---------- */
function getRiwayatAsesmen(rombel, namaMurid) {
  try {
    const r = _slbRows_(SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_);
    const data = r.rows
      .filter(row => _eqNorm_(row[2], rombel) && _eqNorm_(row[3], namaMurid))
      .map(row => ({
        id: String(row[0]), tanggal: _slbDate_(row[1]), rombel: _slbStr_(row[2]),
        namaMurid: _slbStr_(row[3]), asesor: _slbStr_(row[4]),
        skor: [row[5],row[6],row[7],row[8],row[9],row[10],row[11],row[12],row[13],row[14],row[15],row[16],row[17],row[18]].map(v => Number(v) || 0),
        jawaban: _slbParseJson_(row[19])
      }));
    return { success: true, data: data.reverse() };
  } catch (e) { return { success: false, error: e.toString() }; }
}

function simpanAsesmen(data) {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_);
      const idBaru = data.rombel + '|' + data.namaMurid + '|' + data.tanggal;
      const idHapus = data.idEdit || idBaru;
      if (data.idEdit && idBaru !== String(data.idEdit) && _slbFindRow_(sh, idBaru) > -1) {
        return { success: false, error: 'Sudah ada asesmen untuk murid ini pada tanggal tersebut.' };
      }
      const lama = _slbFindRow_(sh, idHapus);
      if (lama > -1) sh.deleteRow(lama);
      sh.appendRow([
        idBaru, data.tanggal, data.rombel, data.namaMurid, data.asesor || '',
        Number(data.skorA1 || 0), Number(data.skorA || 0), Number(data.skorB1 || 0),
        Number(data.skorB || 0), Number(data.skorC || 0), Number(data.skorD || 0),
        Number(data.skorE || 0), Number(data.skorQ || 0), Number(data.skorH || 0),
        Number(data.skorSL || 0), Number(data.skorK1 || 0), Number(data.skorK2 || 0),
        Number(data.skorK3 || 0),         Number(data.skorI || 0),
        JSON.stringify(data.jawaban || {}),
        _slbSekolahAktif_()
      ]);
      return { success: true, message: 'Data asesmen berhasil disimpan!' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

function hapusAsesmen(idAsesmen) {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_);
      const row = _slbFindRow_(sh, idAsesmen);
      if (row < 0) return { success: false, error: 'Data tidak ditemukan.' };
      sh.deleteRow(row);
      return { success: true, message: 'Riwayat asesmen dihapus!' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

function getDiagnosisRingkas(rombel, namaMurid) {
  try {
    const r = _slbRows_(SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_);
    const filtered = r.rows.filter(row => _eqNorm_(row[2], rombel) && _eqNorm_(row[3], namaMurid));
    if (!filtered.length) return { success: true, diagnosis: [], tanggal: '' };
    filtered.sort((a, b) => new Date(b[1]) - new Date(a[1]));
    const latest = filtered[0];
    const diagnosis = [];
    SLB_DIAGNOSIS_LABELS_.forEach((l, i) => {
      const val = Number(latest[5 + i]) || 0;
      if (val >= l.t) diagnosis.push({ nama: l.nama, skor: val });
    });
    return { success: true, diagnosis: diagnosis, tanggal: _slbDate_(latest[1]) };
  } catch (e) { return { success: false, error: e.toString() }; }
}

/* ---------- 2. ASESMEN PERKEMBANGAN ---------- */
function simpanPerkembanganV2(data) {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_);
      const idAsesmen = data.rombel + '|' + data.namaMurid + '|' + data.tanggal;
      const detailObj = _slbCleanDetail_(data.detail || {});
      if (data.isDraft === true) detailObj._isDraft_ = true;
      const row = [
        idAsesmen, data.tanggal, data.rombel, data.namaMurid,
        data.kelas || '', data.ttl || '', data.jenisKelamin || '', data.asesor || '',
        Number(data.nilaiTotal || 0), data.kategori || '', JSON.stringify(detailObj),
        _slbSekolahAktif_()
      ];
      const lama = _slbFindRow_(sh, idAsesmen);
      if (lama > -1) {
        sh.getRange(lama, 1, 1, row.length).setValues([row]);
        return { success: true, message: data.isDraft ? 'Draft diperbarui!' : 'Asesmen diperbarui!', id: idAsesmen };
      }
      sh.appendRow(row);
      return { success: true, message: data.isDraft ? 'Draft tersimpan!' : 'Asesmen tersimpan!', id: idAsesmen };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

function getRiwayatPerkembanganV2(rombel, namaMurid) {
  try {
    const r = _slbRows_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_);
    const data = r.rows
      .filter(row => _eqNorm_(row[2], rombel) && _eqNorm_(row[3], namaMurid))
      .map(row => {
        const detail = _slbParseJson_(row[10]);
        const isDraft = (detail._isDraft_ === true || detail.__isDraft__ === true);
        _slbCleanDetail_(detail);
        return {
          id: String(row[0]), tanggal: _slbDate_(row[1]), rombel: _slbStr_(row[2]),
          namaMurid: _slbStr_(row[3]), kelas: _slbStr_(row[4]), ttl: _slbStr_(row[5]),
          jenisKelamin: _slbStr_(row[6]), asesor: _slbStr_(row[7]),
          nilaiTotal: Number(row[8] || 0), kategori: _slbStr_(row[9]),
          isDraft: isDraft, detail: detail
        };
      });
    return { success: true, data: data.reverse() };
  } catch (e) { return { success: false, error: e.toString() }; }
}

function getLaporanPerkembangan(idAsesmen) {
  try {
    const r = _slbRows_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_);
    const row = r.rows.find(x => String(x[0]) === String(idAsesmen));
    if (!row) return { success: false, error: 'Data tidak ditemukan.' };
    const detail = _slbParseJson_(row[10]);
    const pelayananKhusus = detail._pelayananKhusus_ || detail.__pelayananKhusus__ || '';
    const isDraft = (detail._isDraft_ === true || detail.__isDraft__ === true);
    _slbCleanDetail_(detail);
    return {
      success: true, profil: _slbProfil_(),
      data: {
        id: String(row[0]), tanggal: _slbDate_(row[1]), rombel: _slbStr_(row[2]),
        namaMurid: _slbStr_(row[3]), kelas: _slbStr_(row[4]), ttl: _slbStr_(row[5]),
        jenisKelamin: _slbStr_(row[6]), asesor: _slbStr_(row[7]),
        nilaiTotal: Number(row[8] || 0), kategori: _slbStr_(row[9]),
        pelayananKhusus: pelayananKhusus, isDraft: isDraft, detail: detail
      }
    };
  } catch (e) { return { success: false, error: e.toString() }; }
}

function hapusPerkembanganV2(idAsesmen) {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_);
      const row = _slbFindRow_(sh, idAsesmen);
      if (row < 0) return { success: false, error: 'Data tidak ditemukan.' };
      sh.deleteRow(row);
      return { success: true, message: 'Asesmen dihapus!' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

/* ---------- 3. ASESMEN GAYA BELAJAR ---------- */
function simpanGayaBelajarV2(data) {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_);
      const idAsesmen = data.rombel + '|' + data.namaMurid + '|' + data.tanggal;
      const row = [
        idAsesmen, data.tanggal, data.rombel, data.namaMurid,
        data.kelas || '', data.ttl || '', data.jenisKelamin || '', data.asesor || '',
        Number(data.skorV || 0), Number(data.skorA || 0), Number(data.skorK || 0),
        data.hasilAkhir || '', JSON.stringify(data.detail || {}),
        _slbSekolahAktif_()
      ];
      const lama = _slbFindRow_(sh, idAsesmen);
      if (lama > -1) {
        sh.getRange(lama, 1, 1, row.length).setValues([row]);
        return { success: true, message: 'Data Gaya Belajar diperbarui!', id: idAsesmen };
      }
      sh.appendRow(row);
      return { success: true, message: 'Data Gaya Belajar tersimpan!', id: idAsesmen };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

function getRiwayatGayaBelajarV2(rombel, namaMurid) {
  try {
    const r = _slbRows_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_);
    const data = r.rows
      .filter(row => _eqNorm_(row[2], rombel) && _eqNorm_(row[3], namaMurid))
      .map(row => ({
        id: String(row[0]), tanggal: _slbDate_(row[1]), rombel: _slbStr_(row[2]),
        namaMurid: _slbStr_(row[3]), kelas: _slbStr_(row[4]), ttl: _slbStr_(row[5]),
        jenisKelamin: _slbStr_(row[6]), asesor: _slbStr_(row[7]),
        skorV: Number(row[8] || 0), skorA: Number(row[9] || 0), skorK: Number(row[10] || 0),
        hasilAkhir: _slbStr_(row[11]), detail: _slbParseJson_(row[12])
      }));
    return { success: true, data: data.reverse() };
  } catch (e) { return { success: false, error: e.toString() }; }
}

function getLaporanGayaBelajar(idAsesmen) {
  try {
    const r = _slbRows_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_);
    const row = r.rows.find(x => String(x[0]) === String(idAsesmen));
    if (!row) return { success: false, error: 'Data tidak ditemukan.' };
    return {
      success: true, profil: _slbProfil_(),
      data: {
        id: String(row[0]), tanggal: _slbDate_(row[1]), rombel: _slbStr_(row[2]),
        namaMurid: _slbStr_(row[3]), kelas: _slbStr_(row[4]), ttl: _slbStr_(row[5]),
        jenisKelamin: _slbStr_(row[6]), asesor: _slbStr_(row[7]),
        skorV: Number(row[8] || 0), skorA: Number(row[9] || 0), skorK: Number(row[10] || 0),
        hasilAkhir: _slbStr_(row[11]), detail: _slbParseJson_(row[12])
      }
    };
  } catch (e) { return { success: false, error: e.toString() }; }
}

function hapusGayaBelajarV2(idAsesmen) {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_);
      const row = _slbFindRow_(sh, idAsesmen);
      if (row < 0) return { success: false, error: 'Data tidak ditemukan.' };
      sh.deleteRow(row);
      return { success: true, message: 'Asesmen Gaya Belajar dihapus!' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

/* ---------- 4. REKAP ASESMEN ---------- */
function getRekapAsesmenData(rombel) {
  try {
    const ss = _getSpreadsheet_();
    const rombelList = getRombelList();
    const rombelObj = rombelList.find(r => String(r.namaKelas) === String(rombel) || String(r.id) === String(rombel));
    const kelasId = rombelObj ? rombelObj.id : '';
    const namaRombel = rombelObj ? rombelObj.namaKelas : String(rombel);
    const muridList = getMuridListMapped_(ss, false, rombelList)
      .filter(m => !kelasId || String(m.kelasId) === String(kelasId));
    if (!muridList.length) return { success: false, error: 'Belum ada murid di rombel ini.' };

    // 1) Identifikasi — terbaru per murid
    const idData = {};
    _slbRows_(SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_).rows.forEach(row => {
      if (!_eqNorm_(row[2], namaRombel)) return;
      const nama = _slbStr_(row[3]);
      const tglMs = new Date(_slbDate_(row[1])).getTime();
      if (isNaN(tglMs) || (idData[nama] && tglMs <= idData[nama]._tgl)) return;
      const skorArr = [row[5],row[6],row[7],row[8],row[9],row[10],row[11],row[12],row[13],row[14],row[15],row[16],row[17],row[18]].map(v => Number(v) || 0);
      const diagnosis = [];
      SLB_DIAGNOSIS_LABELS_.forEach((l, i) => { if (skorArr[i] >= l.t) diagnosis.push(l.nama); });
      idData[nama] = {
        _tgl: tglMs, tanggal: _slbDate_(row[1]), asesor: _slbStr_(row[4]),
        diagnosis: diagnosis,
        diagnosisText: diagnosis.length ? diagnosis.join(', ') : 'Tidak Teridentifikasi'
      };
    });

    // 2) Perkembangan — terbaru per murid, draft dilewati
    const perkData = {};
    _slbRows_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_).rows.forEach(row => {
      if (!_eqNorm_(row[2], namaRombel)) return;
      const nama = _slbStr_(row[3]);
      const tglMs = new Date(_slbDate_(row[1])).getTime();
      if (isNaN(tglMs)) return;
      const detail = _slbParseJson_(row[10]);
      if (detail._isDraft_ === true || detail.__isDraft__ === true) return;
      _slbCleanDetail_(detail);
      if (perkData[nama] && tglMs <= perkData[nama]._tgl) return;
      const nilaiTotal = Number(row[8] || 0);
      perkData[nama] = {
        _tgl: tglMs, tanggal: _slbDate_(row[1]), asesor: _slbStr_(row[7]),
        nilaiTotal: nilaiTotal, persen: Math.round((nilaiTotal / 448) * 100),
        kategori: _slbStr_(row[9]), detail: detail
      };
    });

    // 3) Gaya Belajar — terbaru per murid
    const gbData = {};
    _slbRows_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_).rows.forEach(row => {
      if (!_eqNorm_(row[2], namaRombel)) return;
      const nama = _slbStr_(row[3]);
      const tglMs = new Date(_slbDate_(row[1])).getTime();
      if (isNaN(tglMs) || (gbData[nama] && tglMs <= gbData[nama]._tgl)) return;
      gbData[nama] = {
        _tgl: tglMs, tanggal: _slbDate_(row[1]), asesor: _slbStr_(row[7]),
        skorV: Number(row[8] || 0), skorA: Number(row[9] || 0), skorK: Number(row[10] || 0),
        hasilAkhir: _slbStr_(row[11])
      };
    });

    const hasil = muridList.map(m => ({
      nama: m.namaPesertaDidik, nisn: m.nisn || '', fotoUrl: m.fotoUrl || '',
      kebutuhanKhusus: m.jenisKebutuhanKhusus || 'Tidak Ada',
      identifikasi: idData[m.namaPesertaDidik] || null,
      perkembangan: perkData[m.namaPesertaDidik] || null,
      gayaBelajar: gbData[m.namaPesertaDidik] || null
    }));

    return { success: true, rombel: namaRombel, profil: _slbProfil_(), data: hasil };
  } catch (e) { return { success: false, error: e.toString() } }
}

/** Sekali jalan dari editor: baris lama tanpa SekolahID diberi sekolah yang SEDANG aktif. */
function slbMigrasiSekolahID() {
  return _withLock_(() => {
    const aktif = _slbSekolahAktif_();
    [[SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_],
     [SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_],
     [SLB_SHEET_GAYA_, SLB_HDR_GAYA_]].forEach(p => {
      const sh = _slbSheet_(p[0], p[1]);
      let n = 0;
      for (let r = 2; r <= sh.getLastRow(); r++) {
        const sel = sh.getRange(r, p[1].length);
        if (String(sel.getValue()).trim() === '') { sel.setValue(aktif); n++; }
      }
      Logger.log(p[0] + ': ' + n + ' baris diisi ' + aktif);
    });
  });
}
