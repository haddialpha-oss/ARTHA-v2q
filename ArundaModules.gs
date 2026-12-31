/**
 * ARUNDA MODULES ΓÇö Fitur dari ARUNDA
 * ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ
 * LOG (4 entri terakhir; riwayat lengkap: git log)
 * v5.9.23 31-12-2026: FIX Asesmen Kesiapan Fase — Rombel dropdown hitung murid dari rombelList & filter murid by kelasId agar tabel asesmen tampil.
 * v5.9.22 31-12-2026: FIX pengkodean TP di Indikator TP (Opsi C) — ganti kode manual dengan penomoran urut otomatis (elemen.tp) yang seragam.
 * v5.9.18 31-12-2026: FIX dropdown Mata Pelajaran masih kosong — koreksi prefix ID loader mapel di 19_slb.js dari 'indikator/kesiapan' ke 'ind/kes' (elemen asli: pr-ind-mapel/pr-kes-mapel).
 * v5.9.17 31-12-2026: FIX dropdown Mata Pelajaran di Perangkat SLB — frontend 19_slb.js load mapel via getKelengkapanKurikulerData; backend getRekapAsesmenData perlu tambah field kesiapan utk card ke-4 (todo).
 * v5.9.16 31-12-2026: Fix kurung kurawal forEach di saveKesiapanFaseSkor (clasp push gagal: Unexpected token 'catch' line 883).
 * v5.9.15 31-12-2026: Sprint C Suite SLB — backend Asesmen Identifikasi Disabilitas, Asesmen Perkembangan, Asesmen Gaya Belajar, Rekap Asesmen (Kesiapan), Indikator TP, PPI, RPM SLB; sheet Data_Indikator_TP + Asesmen_Kesiapan_Fase + sekolah-awareness.
 * v5.9.14 31-12-2026: Lolos audit Penilaian (Nilai Intra/Koku/Ekskul per SekolahID).
 * v5.9.13 31-12-2026: Lolos audit Perencanaan (CP/TP/ATP/Prota/Promes/KKTP per SekolahID).
 * v5.9.12 31-12-2026: Sinkronisasi versi fix filter SekolahID backend root.
 * v5.9.5 30-12-2026: SLB per sekolah (SekolahID), hapus cache include, slbMigrasiSekolahID.
 *        tambah slbCheckAndSetupAll (setup sheet otomatis, notifikasi hanya jika baru dibuat).
 * v5.9.0 30-12-2026: Suite SLB Tahap 1 ΓÇö backend Asesmen Identifikasi Disabilitas,
 *        Asesmen Perkembangan, Asesmen Gaya Belajar, Rekap Asesmen (sheet baru,
 *        lazy-create; tidak mengubah sheet lama).
 * v5.8.5 29-12-2026: stub getProtaData ΓåÆ getProtaDataArunda.
 * v3.0-placeholder (17/12/2026): kerangka modul ARUNDA.
 * ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ
 */
const STAMP_ARUNDAMODULES = 'ARUNDAMODULES v5.9.18 · 31-12-2026';

/** Stub: get analisis data (belum diimplementasikan). */
function getAnalisisData(mapel, fase) {
  return [];
}

/** Stub: get prota data (implementasi nyata ada di AngulaCore.gs getProtaData). */
function getProtaDataArunda(mapel, fase) {
  return [];
}

/* ============================================================
   SUITE SLB TAHAP 1 ΓÇö ASESMEN (port ARUNDA, adaptasi ARTHA v2)
   Sheet baru: Asesmen_Disabilitas, Asesmen_Perkembangan,
   Asesmen_Gaya_Belajar. Dibuat otomatis (lazy) saat pertama dipakai.
   ============================================================ */
const SLB_SHEET_DISABILITAS_ = 'Asesmen_Disabilitas';
const SLB_SHEET_PERKEMBANGAN_ = 'Asesmen_Perkembangan';
const SLB_SHEET_GAYA_ = 'Asesmen_Gaya_Belajar';
const SLB_SHEET_INDIKATOR_ = 'Data_Indikator_TP';
const SLB_SHEET_KESIAPAN_ = 'Asesmen_Kesiapan_Fase';

const SLB_HDR_INDIKATOR_ = ['NO','MATA_PELAJARAN','FASE','ELEMEN','CP','ATP_NO',
  'TUJUAN_PEMBELAJARAN','INDIKATOR_TP','LEVEL_SOLO','SekolahID'];

const SLB_HDR_DISABILITAS_ = ['ID_ASESMEN','TANGGAL','ROMBEL','NAMA_MURID','ASESOR',
  'SKOR_A1','SKOR_A','SKOR_B1','SKOR_B','SKOR_C','SKOR_D','SKOR_E','SKOR_Q','SKOR_H',
  'SKOR_SL','SKOR_K1','SKOR_K2','SKOR_K3','SKOR_I','DETAIL_JAWABAN','SekolahID'];
const SLB_HDR_PERKEMBANGAN_ = ['ID_ASESMEN','TANGGAL','ROMBEL','NAMA_MURID','KELAS','TTL',
  'JENIS_KELAMIN','ASESOR','NILAI_TOTAL','KATEGORI','DETAIL_JAWABAN','SekolahID'];
const SLB_HDR_GAYA_ = ['ID_ASESMEN','TANGGAL','ROMBEL','NAMA_MURID','KELAS','TTL',
  'JENIS_KELAMIN','ASESOR','SKOR_VISUAL','SKOR_AUDITORI','SKOR_KINESTETIK','HASIL_AKHIR','DETAIL_JAWABAN','SekolahID'];

const SLB_HDR_KESIAPAN_ = ['ID_ASESMEN','TANGGAL','ROMBEL','NAMA_MURID','KELAS','TTL',
  'JENIS_KELAMIN','ASESOR','NILAI_TOTAL','KATEGORI','DETAIL_JAWABAN','SKOR','SekolahID'];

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
      const r4 = _slbEnsureSheet_(SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_);
      const r5 = _slbEnsureSheet_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_);
      const created = [];
      if (r1.created) created.push(SLB_SHEET_DISABILITAS_);
      if (r2.created) created.push(SLB_SHEET_PERKEMBANGAN_);
      if (r3.created) created.push(SLB_SHEET_GAYA_);
      if (r4.created) created.push(SLB_SHEET_INDIKATOR_);
      if (r5.created) created.push(SLB_SHEET_KESIAPAN_);
      return { success: true, created: created };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}
function _slbStr_(v) { return v === undefined || v === null ? '' : String(v); }
/** v5.9.27: Normalisasi rombel (ID atau namaKelas) -> namaKelas agar semua sheet SLB konsisten. */
function _slbRombelName_(rombel) {
  try {
    const key = String(rombel || '').trim();
    const r = getRombelList().find(x => String(x.id) === key || _eqNorm_(x.namaKelas, key));
    return r ? String(r.namaKelas || key) : key;
  } catch (e) { return String(rombel || ''); }
}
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

    // 1) Identifikasi ΓÇö terbaru per murid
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

    // 2) Perkembangan ΓÇö terbaru per murid, draft dilewati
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

    // 3) Gaya Belajar ΓÇö terbaru per murid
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

    // 4) Kesiapan Fase — terbaru per murid (v5.9.27)
    const kesData = {};
    _slbRows_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_).rows.forEach(row => {
      if (!_eqNorm_(row[2], namaRombel)) return;
      const nama = _slbStr_(row[3]);
      const tglMs = new Date(_slbDate_(row[1])).getTime();
      if (isNaN(tglMs) || (kesData[nama] && tglMs <= kesData[nama]._tgl)) return;
      const detail = _slbParseJson_(row[10]);
      const keys = Object.keys(detail || {}).filter(k => k.indexOf('__') !== 0);
      const nilaiTotal = Number(row[8] || 0);
      const maks = Math.max(1, keys.length * 4);
      kesData[nama] = {
        _tgl: tglMs, tanggal: _slbDate_(row[1]), asesor: _slbStr_(row[7]),
        nilaiTotal: nilaiTotal, maks: keys.length ? maks : 0,
        persen: keys.length ? Math.round((nilaiTotal / maks) * 100) : 0,
        kategori: _slbStr_(row[9]) || '-'
      };
    });

    const hasil = muridList.map(m => ({
      nama: m.namaPesertaDidik, nisn: m.nisn || '', fotoUrl: m.fotoUrl || '',
      kebutuhanKhusus: m.jenisKebutuhanKhusus || 'Tidak Ada',
      identifikasi: idData[m.namaPesertaDidik] || null,
      perkembangan: perkData[m.namaPesertaDidik] || null,
      gayaBelajar: gbData[m.namaPesertaDidik] || null,
      kesiapan: kesData[m.namaPesertaDidik] || null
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
     [SLB_SHEET_GAYA_, SLB_HDR_GAYA_],
     [SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_],
     [SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_]].forEach(p => {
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

/* ---------- 5. INDIKATOR TP ---------- */
function setupSheetIndikatorTPOnly() {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_);
      return { success: true, message: 'Sheet Data_Indikator_TP siap.' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

function getIndikatorTPData(mapel, fase) {
  try {
    const ss = _getSpreadsheet_();
    const perencanaan = getPerencanaanData(fase);
    if (!perencanaan.success) return { success: false, error: perencanaan.error };
    
    const mKey = String(mapel || '').trim();
    const cpList = (perencanaan.cpList || []).filter(cp => !mKey || String(cp.kurikulerId || '') === mKey);
    const tpList = (perencanaan.tpList || []).filter(tp => !mKey || String(tp.kurikulerId || '') === mKey);
    const mapelNama = (perencanaan.mapelList || []).reduce((acc, m) => {
      if (String(m.id || m.kurikulerId || '') === mKey) return m.namaKurikuler || m.nama || acc;
      return acc;
    }, '');
    
    // Build CP map: cpId -> cp
    const cpMap = {};
    cpList.forEach(cp => { cpMap[cp.id] = cp; });
    
    // Build elemenGroups from tpList, grouped by elemen (via cpId -> cp.elemen)
    const elemenGroups = {};
    const elemenOrder = [];
    tpList.forEach(tp => {
      const cp = cpMap[tp.cpId];
      if (!cp) return;
      const elemen = cp.elemen;
      if (!elemenGroups[elemen]) {
        elemenGroups[elemen] = { noEl: tp.urutTP || 0, elemen: elemen, cp: cp.id, cpText: cp.capaian || '', tpList: [] };
        elemenOrder.push(elemen);
      }
      elemenGroups[elemen].tpList.push({
        atpNo: tp.kodeTP || '',
        tp: tp.deskripsiTP || '',
        indikatorList: []
      });
    });
    
    // Load saved indicator data from sheet (active school only)
    const sh = _slbSheet_(SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_);
    const savedData = [];
    if (sh.getLastRow() > 1) {
      const rows = sh.getRange(2, 1, sh.getLastRow() - 1, SLB_HDR_INDIKATOR_.length).getValues();
      const aktif = _slbSekolahAktif_();
      rows.forEach(r => {
        if (r[1] === mapel && r[2] === fase && r[9] === aktif) {
          savedData.push(r);
        }
      });
    }
    
    // Merge saved indicators into TP items
    elemenOrder.forEach(elemen => {
      const group = elemenGroups[elemen];
      group.tpList.forEach(tpItem => {
        const matched = savedData.filter(r => 
          String(r[5]) === String(tpItem.atpNo) && String(r[6]) === String(tpItem.tp)
        );
        if (matched.length > 0) {
          tpItem.indikatorList = matched.map(r => ({
            indikator: r[7] || '',
            levelSolo: r[8] || 'Prestructural'
          }));
        } else {
          // Default: one empty indicator row with Prestructural
          tpItem.indikatorList.push({ indikator: '', levelSolo: 'Prestructural' });
        }
      });
    });
    
    const resultData = elemenOrder.map(el => elemenGroups[el]);
    return { success: true, data: resultData, profil: _slbProfil_() };
  } catch (e) {
    return { success: false, error: e.toString() };
  }
}

function saveIndikatorTPData(mapel, fase, data) {
  return _withLock_(() => {
    try {
      const ss = _getSpreadsheet_();
      const sh = _slbSheet_(SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_);
      const aktif = _slbSekolahAktif_();
      const rows = sh.getDataRange().getValues();
      const header = rows[0];
      
      const mapelCol = header.indexOf('MATA_PELAJARAN');
      const faseCol = header.indexOf('FASE');
      const sekolahCol = header.indexOf('SekolahID');
      
      // Find active-school rows to delete (this mapel+fase in active school)
      const rowsToDelete = [];
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][mapelCol] === mapel && rows[i][faseCol] === fase && rows[i][sekolahCol] === aktif) {
          rowsToDelete.push(i + 1);
        }
      }
      
      // Delete in reverse order
      rowsToDelete.sort((a, b) => b - a).forEach(rowIdx => sh.deleteRow(rowIdx));
      
      // Prepare new rows
      const vals = [];
      data.forEach(elGroup => {
        elGroup.tpList.forEach(tp => {
          tp.indikatorList.forEach(ind => {
            vals.push([
              elGroup.noEl,
              mapel,
              fase,
              elGroup.elemen,
              elGroup.cp,
              String(tp.atpNo),
              tp.tp,
              ind.indikator,
              ind.levelSolo,
              aktif
            ]);
          });
        });
      });
      
      // Append new rows with ATP_NO column format '@'
      if (vals.length > 0) {
        const startRow = sh.getLastRow() + 1;
        // Column 6 (F) is ATP_NO (0-based index 5)
        sh.getRange(startRow, 6, vals.length, 1).setNumberFormat('@');
        sh.getRange(startRow, 1, vals.length, SLB_HDR_INDIKATOR_.length).setValues(vals);
      }
      
      return { success: true, message: 'Data Indikator TP berhasil disimpan! (' + vals.length + ' baris)' };
    } catch (e) {
      return { success: false, error: e.toString() };
    }
  });
}

/* ---------- 6. KESEPANAN FASE ---------- */
function setupSheetKesiapanFaseOnly() {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_);
      return { success: true, message: 'Sheet Asesmen_Kesiapan_Fase siap.' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

function getElemenForMapel(mapel, fase) {
  try {
    const ss = _getSpreadsheet_();
    const perencanaan = getPerencanaanData(fase);
    if (!perencanaan.success) return { success: false, error: perencanaan.error };
    
    const mKey = String(mapel || '').trim();
    const cpList = (perencanaan.cpList || []).filter(cp => !mKey || String(cp.kurikulerId || '') === mKey);
    
    // Get unique elemen from CP list
    const elemenSet = new Set();
    cpList.forEach(cp => elemenSet.add(cp.elemen));
    
    const elemenList = Array.from(elemenSet);
    
    return { success: true, elemen: elemenList, profil: _slbProfil_() };
  } catch (e) {
    return { success: false, error: e.toString() };
  }
}

function getKesiapanFaseData(mapel, fase, elemen, rombel, namaMurid) {
  try {
    const ss = _getSpreadsheet_();
    const perencanaan = getPerencanaanData(fase);
    if (!perencanaan.success) return { success: false, error: perencanaan.error };
    
    const mKey = String(mapel || '').trim();
    const cpList = (perencanaan.cpList || []).filter(cp => !mKey || String(cp.kurikulerId || '') === mKey);
    const tpList = (perencanaan.tpList || []).filter(tp => !mKey || String(tp.kurikulerId || '') === mKey);
    
    // Find the matching CP for this elemen
    const matchingCP = cpList.find(cp => String(cp.elemen || '').trim().toLowerCase() === String(elemen || '').trim().toLowerCase());
    if (!matchingCP) return { success: true, elemen: elemen, cp: '', cpText: '', cpId: '', tpList: [], tanggal: '', profil: _slbProfil_() };
    // Build TP list from tpList where cpId matches
    const tpListData = tpList
      .filter(tp => tp.cpId === matchingCP.id)
      .map(tp => ({
        atpNo: tp.kodeTP || '',
        tp: tp.deskripsiTP || '',
        materiEsensial: tp.lingkupMateri || '',
        indikatorList: []
      }));
    
    // Load saved scores from sheet
    const sh = _slbSheet_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_);
    const savedSkor = {};
    let savedTanggal = '';
    const rombelNama = _slbRombelName_(rombel);
    const idAsesmen = rombelNama + '|' + namaMurid + '|' + mapel + '|' + fase + '|' + elemen;
    
    if (sh.getLastRow() > 1) {
      const rows = sh.getRange(2, 1, sh.getLastRow() - 1, SLB_HDR_KESIAPAN_.length).getValues();
      rows.forEach(r => {
        if (String(r[0]) === idAsesmen) {
          // DETAIL_JAWABAN holds JSON: { "ATP_NO|IND": {tp, indikator, levelSolo, skor} }
          let detail = {};
          try { detail = JSON.parse(String(r[10]) || '{}'); } catch (e) { detail = {}; }
          Object.entries(detail).forEach(([k, v]) => {
            const parts = String(k).split('|');
            if (parts.length === 2) {
              savedSkor[parts[0] + '|' + parts[1]] = (v && v.skor) ? Number(v.skor) : 0;
            }
          });
          if (!savedTanggal && r[1]) {
            savedTanggal = _slbDate_(r[1]);
          }
        }
      });
    }
    
    // Load indicators from Indikator TP sheet
    const indSh = _slbSheet_(SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_);
    const indData = [];
    if (indSh.getLastRow() > 1) {
      const rows = indSh.getRange(2, 1, indSh.getLastRow() - 1, SLB_HDR_INDIKATOR_.length).getValues();
      const aktif = _slbSekolahAktif_();
      rows.forEach(r => {
        if (_eqNorm_(r[1], mapel) && _eqNorm_(r[2], fase) && _eqNorm_(r[3], elemen) && _eqNorm_(r[9], aktif)) {
          indData.push(r);
        }
      });
    }
    
    // Sort TP by atpNo using cmpKode_
    function cmpKode_(a, b) {
      const pa = String(a).split('.').map(Number);
      const pb = String(b).split('.').map(Number);
      const len = Math.max(pa.length, pb.length);
      for (let i = 0; i < len; i++) {
        const na = pa[i] || 0;
        const nb = pb[i] || 0;
        if (na !== nb) return na - nb;
      }
      return 0;
    }
    
    tpListData.sort((a, b) => cmpKode_(a.atpNo, b.atpNo));
    
    // Merge indicators into TP items (match by atpNo and tp text)
    tpListData.forEach(tpItem => {
      indData.forEach(r => {
        if (String(r[5]) === String(tpItem.atpNo) && String(r[6]) === String(tpItem.tp)) {
          const skorKey = String(r[5]) + '|' + String(r[7]);
          tpItem.indikatorList.push({
            indikator: r[7] || '',
            levelSolo: r[8] || 'Prestructural',
            skor: savedSkor[skorKey] || 0
          });
        }
      });
    });
    
    // Fallback: if no indicators for a TP, add one placeholder
    tpListData.forEach(tpItem => {
      if (tpItem.indikatorList.length === 0) {
        tpItem.indikatorList.push({
          indikator: '(Indikator belum diisi di menu Indikator TP)',
          levelSolo: 'Prestructural',
          skor: 0
        });
      }
    });
    
    // v5.9.27: identitas murid untuk kartu identitas & payload simpan
    let muridInfo = null;
    try {
      const mm = getMuridListMapped_(ss, true, getRombelList()).find(m =>
        _eqNorm_(m.namaPesertaDidik, namaMurid) &&
        (!rombelNama || _eqNorm_(m.namaKelas, rombelNama) || String(m.kelasId) === String(rombel)));
      if (mm) {
        muridInfo = {
          nama: mm.namaPesertaDidik,
          kelas: mm.namaKelas || rombelNama,
          tempatLahir: mm.tempatLahir || '',
          tanggalLahir: mm.tanggalLahir || '',
          jenisKelamin: mm.jenisKelamin || '',
          kebutuhan: mm.jenisKebutuhanKhusus || '',
          fotoUrl: mm.fotoUrl || ''
        };
      }
    } catch (e) { /* identitas opsional */ }

    return {
      success: true,
      elemen: elemen,
      cp: matchingCP.capaian || matchingCP.id,
      cpText: matchingCP.capaian || '',
      cpId: matchingCP.id,
      rombel: rombelNama,
      murid: muridInfo,
      tpList: tpListData,
      tanggal: savedTanggal,
      profil: _slbProfil_()
    };
  } catch (e) {
    return { success: false, error: e.toString() };
  }
}

function saveKesiapanFaseSkor(data) {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_);
      const aktif = _slbSekolahAktif_();
      const rombel = _slbRombelName_(data.rombel || '');
      const namaMurid = String(data.namaMurid || '');
      const mapel = String(data.mapel || '');
      const fase = String(data.fase || '');
      const elemen = String(data.elemen || '');
      const idAsesmen = rombel + '|' + namaMurid + '|' + mapel + '|' + fase + '|' + elemen;

      // Detail JSON: { "ATP_NO|INDIKATOR": { tp, indikator, levelSolo, skor } }
      const detailObj = {};
      const srcDetail = (data.detail && typeof data.detail === 'object') ? data.detail : {};
      Object.keys(srcDetail).forEach(k => {
        if (String(k).indexOf('__') === 0) return;
        const v = srcDetail[k] || {};
        detailObj[String(k)] = {
          tp: String(v.tp || ''),
          indikator: String(v.indikator || ''),
          levelSolo: String(v.levelSolo || 'Prestructural'),
          skor: Number(v.skor) || 0
        };
      });

      let totalSkor = 0;
      let jumlahIndikator = 0;
      Object.keys(detailObj).forEach(k => {
        jumlahIndikator++;
        totalSkor += Number(detailObj[k].skor) || 0;
      });
      const maks = Math.max(1, jumlahIndikator * 4);
      const persen = jumlahIndikator ? Math.round((totalSkor / maks) * 100) : 0;
      let kategori = 'Belum Berkembang';
      if (persen >= 76) kategori = 'Sangat Berkembang';
      else if (persen >= 51) kategori = 'Berkembang';
      else if (persen >= 26) kategori = 'Mulai Berkembang';

      const tanggalStr = String(data.tanggal || '').trim() ||
        Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
      const rowData = [
        idAsesmen,
        tanggalStr,
        rombel,
        namaMurid,
        String(data.kelas || ''),
        String(data.ttl || ''),
        String(data.jenisKelamin || ''),
        String(data.asesor || ''),
        totalSkor,
        kategori,
        JSON.stringify(detailObj),
        totalSkor,
        aktif
      ];

      const row = _slbFindRow_(sh, idAsesmen);
      if (row > 0) {
        // Pertahankan SekolahID baris lama jika sudah terisi sekolah aktif
        const oldSid = String(sh.getRange(row, SLB_HDR_KESIAPAN_.length).getValue() || '').trim();
        rowData[SLB_HDR_KESIAPAN_.length - 1] = oldSid || aktif;
        sh.getRange(row, 1, 1, rowData.length).setValues([rowData]);
      } else {
        sh.appendRow(rowData);
      }
      return { success: true, message: 'Data Kesiapan Fase berhasil disimpan!', nilaiTotal: totalSkor, maks: maks, persen: persen, kategori: kategori };
    } catch (e) {
      return { success: false, error: e.toString() };
    }
  });
}

/* ---------- 7. RPM SLB SUPPORT ---------- */
function getLatestGayaBelajar(rombel, namaMurid) {
  try {
    const ss = _getSpreadsheet_();
    const r = _slbRows_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_);
    const data = r.rows.filter(row => _eqNorm_(row[2], rombel) && _eqNorm_(row[3], namaMurid));
    if (!data.length) return null;
    data.sort((a, b) => new Date(b[1]) - new Date(a[1]));
    const latest = data[0];
    return {
      hasilAkhir: _slbStr_(latest[11]),
      tanggal: _slbDate_(latest[1]),
      skorV: Number(latest[8] || 0),
      skorA: Number(latest[9] || 0),
      skorK: Number(latest[10] || 0),
      detail: _slbParseJson_(latest[12])
    };
  } catch (e) { return null; }
}

function getLatestIAP(rombel, namaMurid) {
  try {
    const ss = _getSpreadsheet_();
    const r = _slbRows_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_);
    const data = r.rows.filter(row => _eqNorm_(row[2], rombel) && _eqNorm_(row[3], namaMurid));
    if (!data.length) return { hasData: false };
    data.sort((a, b) => new Date(b[1]) - new Date(a[1]));
    const latest = data[0];
    const detail = _slbParseJson_(latest[10]);
    
    // Skip drafts
    if (detail._isDraft_ === true || detail.__isDraft__ === true) return { hasData: false };
    _slbCleanDetail_(detail);
    
    const insInfo = {
      A: { nama: 'Asesmen Perkembangan Motorik', maks: 100, butir: 25 },
      B: { nama: 'Asesmen Kemampuan Persepsi',   maks: 192, butir: 48 },
      C: { nama: 'Asesmen Sosialisasi',          maks: 36,  butir: 9  },
      D: { nama: 'Asesmen Komunikasi',           maks: 64,  butir: 16 },
      E: { nama: 'Perkembangan Emosi',           maks: 16,  butir: 4  },
      F: { nama: 'Perkembangan Kemandirian',     maks: 40,  butir: 10 }
    };
    const instruments = {};
    Object.keys(insInfo).forEach(k => {
      instruments[k] = {
        nama: insInfo[k].nama, maks: insInfo[k].maks,
        butir: insInfo[k].butir, skor: 0, persen: 0,
        kategori: 'Belum Berkembang'
      };
    });
    Object.keys(detail).forEach(kode => {
      if (kode.indexOf('__') === 0) return;
      const nilai = parseInt(detail[kode]) || 0;
      const insKode = kode.charAt(0);
      if (instruments[insKode]) instruments[insKode].skor += nilai;
    });
    Object.keys(instruments).forEach(k => {
      const i = instruments[k];
      i.persen = i.maks > 0 ? Math.round((i.skor / i.maks) * 100) : 0;
      if (i.persen <= 59) i.kategori = 'Belum Berkembang';
      else if (i.persen <= 69) i.kategori = 'Mulai Berkembang';
      else if (i.persen <= 79) i.kategori = 'Berkembang';
      else i.kategori = 'Sangat Berkembang';
    });
    return {
      hasData: true,
      instruments: instruments,
      detail: detail,
      tanggal: _slbDate_(latest[1])
    };
  } catch(e) { return { hasData: false, error: e.toString() }; }
}

function getAkademikKesiapan(rombel, namaMurid, mapel, fase, elemen, tpText) {
  try {
    const ss = _getSpreadsheet_();
    const r = _slbRows_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_);
    const rombelNama = _slbRombelName_(rombel);
    const prefix = String(rombelNama) + '|' + String(namaMurid) + '|' + String(mapel) + '|' + String(fase) + '|';
    let data;
    if (elemen) {
      const idAsesmen = prefix + String(elemen);
      data = r.rows.filter(row => String(row[0]) === idAsesmen);
    } else {
      // v5.9.28: tanpa elemen (mis. RPM SLB) → ambil semua elemen untuk mapel/fase tersebut
      data = r.rows.filter(row => String(row[0]).indexOf(prefix) === 0);
    }
    
    if (!data.length) return { list: [] };
    
    // Parse detail JSON (DETAIL_JAWABAN at col 10) — gabungkan semua baris elemen bila elemen kosong
    const list = [];
    const seen = {};
    data.forEach(row => {
      let detail = {};
      try { detail = JSON.parse(String(row[10]) || '{}'); } catch (e) { detail = {}; }
      Object.entries(detail).forEach(([key, entry]) => {
        const parts = String(key).split('|');
        if (parts.length !== 2) return;
        const atpNo = parts[0];
        const indikator = parts[1];
        if (tpText && !(_eqNorm_(entry.tp, tpText) || _eqNorm_(indikator, tpText))) return;
        const dedupe = atpNo + '|' + indikator;
        if (seen[dedupe]) return;
        seen[dedupe] = true;
        list.push({
          atpNo: atpNo,
          tp: entry.tp || '',
          indikator: indikator,
          skor: Number(entry.skor) || 0
        });
      });
    });
    list.sort((a, b) => {
      const urut = _slbCmpKode_(a.atpNo, b.atpNo);
      if (urut !== 0) return urut;
      return a.indikator.localeCompare(b.indikator);
    });
    return { list: list };
  } catch(e) { return { list: [] }; }
}

function _slbCmpKode_(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na !== nb) return na - nb;
  }
  return 0;
}

function getPPIData(rombel, mapel, fase, tpText, namaMurid) {
  try {
    const ss = _getSpreadsheet_();
    const rombelNama = _slbRombelName_(rombel);
    const muridData = getMuridListMapped_(ss);
    const murid = muridData.find(m => _eqNorm_(m.namaPesertaDidik, namaMurid));
    if (!murid) return { success: false, error: 'Data murid tidak ditemukan di rombel ini.' };
    
    // 1. Get Ketunaan
    const diagnosis = getDiagnosisRingkas(rombelNama, namaMurid);
    const ketunaan = (diagnosis && diagnosis.success && diagnosis.diagnosis.length > 0)
      ? diagnosis.diagnosis.map(d => d.nama).join(', ')
      : 'Belum diasesmen';
    
    // 2. Get Elemen & CP from perencanaan (match by mapel+fase+tpText)
    const perencanaan = getPerencanaanData(fase);
    if (!perencanaan.success) return { success: false, error: perencanaan.error };
    let elemen = '-', cp = '-';
    const tpMatch = (perencanaan.tpList || []).find(t => 
      _eqNorm_(t.kurikulerId, mapel) && _eqNorm_(t.deskripsiTP, tpText)
    );
    if (tpMatch) {
      const cpMatch = (perencanaan.cpList || []).find(c => c.id === tpMatch.cpId);
      if (cpMatch) { elemen = cpMatch.elemen; cp = cpMatch.capaian || cpMatch.id; }
    }
    
    // 3. Akademik (Kekuatan & Kelemahan) from Kesiapan Fase
    const akademikData = getAkademikKesiapan(rombelNama, namaMurid, mapel, fase, elemen, tpText);
    const akKuat = [], akLemah = [];
    if (akademikData && akademikData.list) {
      akademikData.list.forEach(item => {
        let label = '';
        if (item.skor === 1) label = 'Bantuan Penuh';
        else if (item.skor === 2) label = 'Banyak Bantuan';
        else if (item.skor === 3) label = 'Sedikit Bantuan';
        else if (item.skor === 4) label = 'Mandiri';
        const text = item.indikator + ' (' + label + ')';
        if (item.skor >= 3) akKuat.push(text);
        else akLemah.push(text);
      });
    }
    
    // 4. Perkembangan (IAP) Kekuatan & Kelemahan
    const iapData = getLatestIAP(rombelNama, namaMurid);
    const iapKuat = [], iapLemah = [];
    const subUrutan = ['A1','A2','B1','B2','B3','B4','B5','C1','D1','D2','D3','D4','E1','F1'];
    const subNames = {
      'A1':'Motorik Kasar', 'A2':'Motorik Halus',
      'B1':'Pendengaran', 'B2':'Perabaan', 'B3':'Pengamatan', 'B4':'Koordinasi Mata-Tangan', 'B5':'Koordinasi Mata-Kaki',
      'C1':'Sosialisasi',
      'D1':'Kemampuan Berbicara', 'D2':'Kemampuan Mendengarkan', 'D3':'Komunikasi Non-Verbal', 'D4':'Komunikasi Lisan',
      'E1':'Perkembangan Emosi', 'F1':'Kemandirian'
    };
    const subMaks = { A1:60, A2:40, B1:52, B2:52, B3:36, B4:24, B5:28, C1:36, D1:16, D2:16, D3:16, D4:16, E1:16, F1:40 };
    const subSkor = { A1:0, A2:0, B1:0, B2:0, B3:0, B4:0, B5:0, C1:0, D1:0, D2:0, D3:0, D4:0, E1:0, F1:0 };
    
    if (iapData && iapData.hasData && iapData.detail) {
      Object.keys(iapData.detail).forEach(k => {
        if (k.indexOf('__') === 0) return;
        const insKode = k.charAt(0);
        if (insKode === 'A') { if(k.startsWith('A1')) subSkor.A1 += parseInt(iapData.detail[k])||0; else subSkor.A2 += parseInt(iapData.detail[k])||0; }
        else if (insKode === 'B') { 
          if(k.startsWith('B1')) subSkor.B1 += parseInt(iapData.detail[k])||0; 
          else if(k.startsWith('B2')) subSkor.B2 += parseInt(iapData.detail[k])||0; 
          else if(k.startsWith('B3')) subSkor.B3 += parseInt(iapData.detail[k])||0; 
          else if(k.startsWith('B4')) subSkor.B4 += parseInt(iapData.detail[k])||0; 
          else if(k.startsWith('B5')) subSkor.B5 += parseInt(iapData.detail[k])||0; 
        }
        else if (insKode === 'C') subSkor.C1 += parseInt(iapData.detail[k])||0;
        else if (insKode === 'D') { 
          if(k.startsWith('D1')) subSkor.D1 += parseInt(iapData.detail[k])||0;
          else if(k.startsWith('D2')) subSkor.D2 += parseInt(iapData.detail[k])||0;
          else if(k.startsWith('D3')) subSkor.D3 += parseInt(iapData.detail[k])||0;
          else if(k.startsWith('D4')) subSkor.D4 += parseInt(iapData.detail[k])||0;
        }
        else if (insKode === 'E') subSkor.E1 += parseInt(iapData.detail[k])||0;
        else if (insKode === 'F') subSkor.F1 += parseInt(iapData.detail[k])||0;
      });
      
      subUrutan.forEach(subK => {
        const maks = subMaks[subK] || 1;
        const persen = Math.round((subSkor[subK] / maks) * 100);
        const text = subNames[subK] + ' (' + persen + '%)';
        if (persen >= 70) iapKuat.push(text);
        else iapLemah.push(text);
      });
    }
    
    // v5.9.28: profil camelCase lengkap untuk prompt PPI (sekolah, guru, kepsek, NIP, tempat TTD)
    let profil = {};
    try {
      const st = getSettingsMap_(ss);
      profil = _getProfilSekolah_(ss, String(st.SekolahAktif || 'SCH-001'), st);
    } catch (e) { profil = {}; }
    return {
      success: true,
      profil: profil,
      murid: { nama: namaMurid, kelas: rombelNama, ketunaan: ketunaan },
      mapel: mapel,
      fase: fase,
      tp: tpText,
      elemen: elemen,
      cp: cp,
      akademik: { kuat: akKuat, lemah: akLemah },
      perkembangan: { kuat: iapKuat, lemah: iapLemah }
    };
  } catch(e) { return { success: false, error: e.toString() }; }
}
