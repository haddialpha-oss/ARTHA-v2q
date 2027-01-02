/**
 * ANGULA CORE — TA, Rombel, Murid, Kurikuler, Kelengkapan, Presensi, Profil
 * ════════════════════════════════════════════════════
 * LOG (3 entri terakhir; riwayat lengkap: git log)
 * v5.9.77 02-01-2027: PERBAIKAN DETAIL KELENGKAPAN KURIKULER - penanda versi dinaikkan mengikuti perbaikan frontend tab TP (petunjuk sejajar satu baris dengan pencarian, teks tebal) dan indentasi subdimensi DPL v5.9.77; tidak ada perubahan perilaku/kontrak backend; sinkron mirror & regen parts.
 * v5.9.76 02-01-2027: PERBAIKAN HEADER KELENGKAPAN KURIKULER - penanda versi dinaikkan mengikuti perbaikan frontend topbar #page-kelengkapan menjadi non-sticky (ikut scroll) v5.9.76; tidak ada perubahan perilaku/kontrak backend; sinkron mirror & regen parts.
 * v5.9.75 02-01-2027: REDESIGN UI/UX KELENGKAPAN KURIKULER - penanda versi dinaikkan mengikuti redesign frontend Kelengkapan Kurikuler v5.9.75 (topbar sticky, tab KPI, accordion TP, grid DPL/Ekskul, dirty bar global, guard perubahan); tidak ada perubahan perilaku/kontrak backend; sinkron mirror & regen parts.
 * v5.9.74 02-01-2027: PERBAIKAN CETAK/PDF PERENCANAAN - penanda versi dinaikkan mengikuti perbaikan CSS cetak v5.9.74 (zoom print normal, garis kanan tabel ATP/KKTP tampil, placeholder Catatan tidak tercetak, Promes landscape); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.73 02-01-2027: PERBAIKAN TEXTAREA CP PERENCANAAN - penanda versi dinaikkan mengikuti perbaikan frontend textarea Deskripsi CP v5.9.73 (border berwarna, sudut membulat, fokus ring ungu); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.72 02-01-2027: PERBAIKAN ATP TABEL PERENCANAAN - penanda versi dinaikkan mengikuti perbaikan frontend ATP Tabel v5.9.72 (baris urutan alami Elemen/CP, kolom ATP alur urutTP dengan badge nomor urut ATP + kode TP + teks + Tingkat); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.71 02-01-2027: PERBAIKAN UI/UX PERENCANAAN PEMBELAJARAN - penanda versi dinaikkan mengikuti perbaikan frontend Perencanaan Pembelajaran v5.9.71 (topbar/tab ikut scroll, textarea CP proporsional, urutan ATP Tabel sinkron ATP Grafis, pekan Promes sinkron Kalender 4/5); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.70 02-01-2027: REDESIGN UI/UX PERENCANAAN PEMBELAJARAN - penanda versi dinaikkan mengikuti redesign frontend Perencanaan Pembelajaran v5.9.70 (topbar sticky, tab stat-card, CP kartu, ATP toggle Tabel/Grafis + legenda filter, Prota/Promes/KKTP bergaya baru); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.69 02-01-2027: TINDAK LANJUT AUDIT PERENCANAAN PEMBELAJARAN P0-P2 - backend: ID deterministik per SekolahID untuk CP/TP/ATP/Prota/Promes/KKTP + migrasi baris legacy, tulis batch via _tulisUlangScope_, validasi/clamp payload (alokasi, urut TP duplikat, CP_ID scope, minggu 0-40, 500 TP), Prota/ATP satu sumber, alokasiCustom persisten di Settings, skala KKTP per sekolah, cascade hapus CP->TP + bersih referensi, cleanup Perencanaan saat hapus TA/Rombel; sinkron mirror & regen parts.
 * v5.9.68 02-01-2027: TAB KALENDER PENDIDIKAN MODEL STAT-CARD - penanda versi dinaikkan mengikuti penyempurnaan frontend Kalender (tab Kalender/Matriks/Minggu Efektif menjadi segmented stat-card seperti Data Kurikuler); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.67 02-01-2027: PENYEMPURNAAN KALENDER PENDIDIKAN - penanda versi dinaikkan mengikuti penyempurnaan frontend Kalender (legenda interaktif sorot kategori + kode kategori sel hari + tombol Cetak/PDF header + pengerasan CSS cetak + sel akhir pekan Matriks dapat diklik + tooltip/aria pekan + hint toolbar + perbaikan label preset + tombol Kosongkan Semua Kegiatan dengan konfirmasi&undo); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.65 02-01-2027: PERAPIAN CETAK PDF PENJADWALAN - penanda versi dinaikkan mengikuti perapian tampilan cetak Penjadwalan (tabel bersudut tegas, header berulang, sub-sel cetak bersih, label penandatangan tanpa duplikasi 'Kelas'); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.64 02-01-2027: PENYEMPURNAAN UI/UX PENJADWALAN PAKET 1-3 - penanda versi dinaikkan mengikuti penyempurnaan frontend Penjadwalan (pengaturan collapsible, legenda, KPI Slot Paralel, badge status/progres, modal paralel dengan mapel ter-enroll + indikator sel live); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.63 02-01-2027: P0-P2 AUDIT PENJADWALAN & KONSUMEN - getPenjadwalanListMapped_ kanonik (normalisasi semester/pola, dedupe per kelas+TA+semester+pola berdasar UpdatedAt terbaru, filter kelas/TA), savePenjadwalan sanitasi ketat config/grid + validasi kunci slot + batas distribusi + metadata sumber server-side, bersihkan baris duplikat fisik, clear cache Dashboard; getPenjadwalanData payload ringkas tanpa kurikulerItems dan filter konteks kelas/TA; getJurnalData filter jadwal TA+semester aktif; deleteTahunAjaran cek relasi Pengorganisasian/Penjadwalan; pindai & bersihkan relasi kurikuler mendukung kunci duplikat ID# dan ID_; sinkron mirror & regen parts.
 * v5.9.62 02-01-2027: KONTRAK RELASI PENJADWALAN - savePenjadwalan memvalidasi rombel/TA (_normTAStr_)/semester/pola/config/grid dan mewajibkan Pengorganisasian rombel+TA tersimpan berisi mapel, menyimpan sourceOrgId/sourceOrgUpdatedAt/sourceTargetSig di config, menulis berbasis header, batas ukuran JSON & ID unik; getPenjadwalanListMapped_ menormalisasi TA & objek JSON aman; getKalenderData/saveKalenderData menormalisasi TA & lookup baris lama; sinkron mirror & regen parts.
 * v5.9.61 02-01-2027: PERBAIKAN ORIENTASI CETAK PENGORGANISASIAN - penanda versi dinaikkan mengikuti perbaikan frontend (named page org-matrix dipasang di body, A4 landscape tanpa halaman kosong); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.60 02-01-2027: PERBAIKAN CETAK PDF PENGORGANISASIAN - penanda versi dinaikkan mengikuti perbaikan frontend (named page org-matrix dihapus, @page landscape diinjeksi dinamis saat cetak Pengorganisasian aktif); tidak ada perubahan perilaku backend; sinkron mirror & regen parts.
 * v5.9.59 02-01-2027: P1+P2 PENGORGANISASIAN & INTEGRITAS LINTAS MODUL - endpoint ringkas + lazy entry (getPengorganisasianEntry) tanpa muat penuh matriks/ekskul per load/save; validasi & auto-heal ekskul terhadap master Data Kurikuler + tolak duplikat ID/nama; deleteKurikuler bersihkan sel grid kunci stabil (kurikulerId) maupun format lama; Promes memakai tahunAjaran + mingguTotal Pengorganisasian; fallback distribusi Penjadwalan memakai orgDistributeRows_ + migrasi kunci grid stabil; guard hapus rombel mencakup PENGORGANISASIAN; sinkron mirror & regen parts.
 * v5.9.58 02-01-2027: P0 PENGORGANISASIAN + SINKRON KONSUMEN - savePengorganisasian memvalidasi rombel, Tahun Ajaran (_normTAStr_), rentang minggu/intra, array MatrixJson/EkskulJson & nilai sel, menulis berbasis nama header (_ensureSheetHeaders_/_writeRowObjByHeader_) dengan ID unik; deleteRombel ikut memeriksa relasi Pengorganisasian; getPerencanaanData mengirim orgList (Prota/Promes baca minggu efektif Pengorganisasian); getKelengkapanKurikulerData mengirim orgList untuk ekskul; hitungMatriksPengorganisasian memakai matriks tersimpan + filter Rombel Terkait eksak; sinkron mirror & regen parts.
 * v5.9.57 02-01-2027: PERBAIKAN PADDING LUAR Kelompok Paralel - konten diberi jarak dari tepi kartu utama (judul, context bar, panel kiri/kanan) agar tidak mepet/terpotong; sinkron mirror & regen parts (backend tidak berubah perilaku).
 * v5.9.56 02-01-2027: PERAPIAN SPASI UI Kelompok Paralel — pemisah header, padding card/grup/baris murid, jarak panel & tombol, badge jumlah mapel jadi warna brand, judul panel kanan diringkas; sinkron mirror & regen parts (backend tidak berubah perilaku).
 * v5.9.55 02-01-2027: PERBAIKAN UI Kelompok Paralel — teks header tidak terpotong (reset scroll saat tab dibuka + line-height/wrapping aman), badge ARTHA v2 dihapus; sinkron mirror & regen parts (backend tidak berubah perilaku).
 * v5.9.54 02-01-2027: DUKUNGAN KELOMPOK PARALEL PROGSUS — autoSeedMapelMurid mengenali kelompok PROGSUS (alias PKK lama) untuk murid dengan jenisKebutuhanKhusus; sinkron mirror & regen parts.
 * v5.9.53 02-01-2027: PENYEMPURNAAN UI Data Kurikuler — segmented stat-cards untuk 4 tab, 15 baris per halaman + pagination kondisional, kunci tab tersimpan via data-tab-key (backend tidak berubah perilaku).
 * v5.9.52 02-01-2027: PRIORITAS 1 DATA KURIKULER — saveKurikuler normalisasi field per jenis (Intra/Koku/Ekskul) + validasi nama + guard duplikat (sekolah+jenis+nama+fase+tingkat); deleteKurikuler ber-guard: cekRelasiKurikuler memindai TP/Perencanaan/KKTPPerTP/MapelMurid/NilaiIntra/Pengorganisasian/Penjadwalan/NilaiEkstrakurikuler/KompetensiEkskul, hapus berelasi hanya dengan force=true; addMasterMapel mengembalikan flag duplicate; getKurikulerItemsMapped_ dedupe Rombel Terkait (nama kelas, prioritas TA aktif).
 * v5.9.51 01-01-2027: PERBAIKAN RILIS — sinkron penanda versi 5.9.51; pemulihan partial 04_ta_rombel & helper rpc/validasi, sinkron mirror backend/frontend & regen parts (backend tidak berubah perilaku).
 * v5.9.50 01-01-2027: UX Tahun Ajaran tahunan — getTahunAjaranList mengelompokkan 1 entri per tahun (semester internal Ganjil/Genap otomatis + migrasi _pastikanPasanganTA_), saveTahunAjaran/setAktifTahunAjaran/deleteTahunAjaran per tahun, tambah setSemesterAktif, tahun baru otomatis 2 semester.
 * v5.9.49 01-01-2027: VERIFIKASI DEPLOY — Rombel Tahunan (entitas tahunan per TA, tanpa Semester), migrasi otomatis gabung per SekolahID+TA+Nama kelas + remap semua KelasID + kosongkan kolom Semester Rombel, saveRombel guard duplikat Nama+TA.
 * v5.9.23 31-12-2026: FIX Asesmen Kesiapan Fase — Rombel dropdown hitung murid dari rombelList & filter murid by kelasId agar tabel asesmen tampil.
 * v5.9.22 31-12-2026: FIX pengkodean TP di Indikator TP (Opsi C) — ganti kode manual dengan penomoran urut otomatis (elemen.tp) yang seragam.
 * v5.9.17 31-12-2026: FIX dropdown Mata Pelajaran di Perangkat SLB — getKelengkapanKurikulerData dipakai utk isi pr-*-mapel; normalisasi filter intrakurikuler inline (tanpa _normStr_).
 * v5.9.16 31-12-2026: Push ulang Suite SLB (perbaikan sintaks ArundaModules.gs) - versi sinkron 5.9.16.
 * v5.9.15 31-12-2026: Sprint C Suite SLB — getRPMDataSLB kini memuat asesmenPerMurid (ketunaan/gaya belajar/IAP/akademik kesiapan) untuk RPM SLB & preview identifikasi murid.
 * v5.9.14 31-12-2026: Penilaian per SekolahID — baca Nilai Intra/Koku/Ekskul terfilter sekolah aktif, batchAssign & simpan nilai stempel SekolahID (edit preservasi pemilik), enrollment MapelMurid di getPenilaianData terfilter sekolah.
 * v5.9.13 31-12-2026: Audit Perencanaan per SekolahID — PerencanaanCP/TP/ATP/Prota/Promes/KKTPPerTP terfilter per sekolah aktif, stempel SekolahID saat simpan & preservasi saat edit, ambilTPDariAnalisis menulis SekolahID ke TPIntrakurikuler, migrasi v2 (flag MigrasiSekolahIDv2) untuk data lama, RaporMurid siap SekolahID.
 */
const STAMP_ANGULACORE = 'ANGULACORE v5.9.77 · 02-01-2027';

/* ================= MIGRASI ROMBEL TAHUNAN ================= */
function migrasiRombelTahunan() {
  return _migrasiRombelTahunan_();
}
let __migrasiRombelTahunanSelesai__ = false;

/* ================= MULTI-SEKOLAH: FILTER & STEMPEL SEKOLAHID ================= */
const MULTI_SHEET_ = [
  'Rombel', 'Murid', 'Kurikuler', 'DPLKokurikuler', 'KompetensiEkskul',
  'Pengorganisasian', 'Penjadwalan', 'Presensi', 'KAIH7', 'JurnalKelas',
  'TPIntrakurikuler', 'NilaiIntrakurikuler', 'NilaiKokurikuler', 'NilaiEkstrakurikuler',
  'RaporMurid', 'MapelMurid',
  'PerencanaanCP', 'PerencanaanTP', 'PerencanaanATP', 'PerencanaanProta',
  'PerencanaanPromes', 'KKTPPerTP'
];
const SEKOLAH_DEFAULT_ = 'SCH-001';

/** Pastikan header sheet punya semua kolom yang diminta; kolom baru ditambah di kanan. */
function _ensureSheetHeaders_(sh, required, defaults) {
  let hdrs = [];
  if (sh.getLastRow() >= 1 && sh.getLastColumn() >= 1) {
    hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
  }
  if (!hdrs.length || hdrs.every(x => !x)) {
    hdrs = (defaults || required || []).slice();
    if (hdrs.length) sh.getRange(1, 1, 1, hdrs.length).setValues([hdrs]);
  }
  const missing = (required || []).filter(k => hdrs.indexOf(k) === -1);
  if (missing.length) {
    sh.getRange(1, hdrs.length + 1, 1, missing.length).setValues([missing]);
    hdrs = hdrs.concat(missing);
  }
  return hdrs;
}

/** Tulis 1 baris berdasar NAMA header (aman walau urutan kolom berbeda).
 *  rowIndex > 0 = update baris; 0/null = append baris baru. */
function _writeRowObjByHeader_(sh, rowIndex, rowObj, defaultHeaders) {
  const hdrs = _ensureSheetHeaders_(sh, Object.keys(rowObj), defaultHeaders || Object.keys(rowObj));
  const vals = hdrs.map(h => (rowObj[h] !== undefined ? rowObj[h] : ''));
  if (rowIndex > 0) {
    sh.getRange(rowIndex, 1, 1, vals.length).setValues([vals]);
  } else {
    sh.appendRow(vals);
  }
}

/** Tambah kolom SekolahID ke semua sheet multi-sekolah (aditif, aman) */
function _addSekolahIDCols_(ss) {
  MULTI_SHEET_.forEach(nm => {
    try {
      const sh = ss.getSheetByName(nm);
      if (!sh || sh.getLastRow() < 1) return;
      const h = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      if (h.indexOf('SekolahID') === -1) {
        sh.getRange(1, h.length + 1).setValue('SekolahID').setFontWeight('bold');
      }
    } catch (e) { Logger.log('_addSekolahIDCols_: ' + e.message); }
  });
}

/** Isi SekolahID kosong pada semua sheet multi-sekolah dengan sekolah asal default (SCH-001). */
function _migrasiSekolahIDInti_(ss, def) {
  const target = String(def || SEKOLAH_DEFAULT_);
  let totalTouched = 0;
  _addSekolahIDCols_(ss);
  MULTI_SHEET_.forEach(nm => {
    try {
      const sh = ss.getSheetByName(nm);
      if (!sh || sh.getLastRow() < 2) return;
      const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      const c = h.indexOf('SekolahID');
      if (c === -1) return;
      const data = sh.getRange(2, c + 1, sh.getLastRow() - 1, 1).getValues();
      let touched = 0;
      const out = data.map(r => {
        if (String(r[0]).trim() === '') { touched++; return [target]; }
        return [r[0]];
      });
      if (touched) {
        sh.getRange(2, c + 1, out.length, 1).setValues(out);
        Logger.log(nm + ': ' + touched + ' baris diisi ' + target);
      }
      totalTouched += touched;
    } catch (e) { Logger.log('_migrasiSekolahIDInti_ ' + nm + ': ' + e.message); }
  });
  return totalTouched;
}

/** Migrasi manual (dari editor): isi SekolahID kosong dengan sekolah default. */
function migrasiSekolahID() {
  const ss = _getSpreadsheet_();
  const total = _migrasiSekolahIDInti_(ss, SEKOLAH_DEFAULT_);
  Logger.log('Total: ' + total + ' baris dimigrasi ke ' + SEKOLAH_DEFAULT_);
}

/** Auto-migrasi sekali jalan (flag Settings.MigrasiSekolahIDv2). */
function _autoMigrasiSekolahID_(ss) {
  try {
    const st = getSettingsMap_(ss);
    if (String(st.MigrasiSekolahIDv2 || '') === '1') return st;
    const total = _migrasiSekolahIDInti_(ss, SEKOLAH_DEFAULT_);
    st.MigrasiSekolahIDv2 = '1';
    if (!st.SekolahAktif) st.SekolahAktif = SEKOLAH_DEFAULT_;
    saveSettingsMap_(ss, st);
    Logger.log('Auto-migrasi SekolahID selesai: ' + total + ' baris -> ' + SEKOLAH_DEFAULT_);
    return st;
  } catch (e) {
    Logger.log('_autoMigrasiSekolahID_: ' + e.message);
    return getSettingsMap_(ss);
  }
}

/** Helper generik: filter rows by SekolahAktif (backward-compat: include yang kosong) */
function _filterSekolahAktif_(rows) {
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const aktif = String(st.SekolahAktif || SEKOLAH_DEFAULT_);
  return rows.filter(r => {
    const sid = String(r.SekolahID || '').trim();
    return sid === aktif || sid === '';  // backward-compat: baris lama (kosong) ikut tampil
  });
}

/** Ambil sekolah aktif dari settings. */
function _sekolahAktif_(ss) {
  return String(getSettingsMap_(ss).SekolahAktif || SEKOLAH_DEFAULT_);
}

// === TAHUN AJARAN ===
/** Normalisasi string TA ke bentuk kanonik YYYY/YYYY; kembalikan '' bila tak valid. */
function _normTAStr_(v) {
  const s = String(v || '').trim().replace(/\s+/g, '');
  let m = /^(\d{4})[-/](\d{4})$/.exec(s);
  if (m) return (Number(m[2]) === Number(m[1]) + 1) ? (m[1] + '/' + m[2]) : '';
  m = /^(\d{4})[-/](\d{2})$/.exec(s);
  if (m) { const b = Number(m[1]) + 1; return (Number(m[2]) === Number(String(b).slice(-2))) ? (m[1] + '/' + b) : ''; }
  return '';
}
const TA_HEADERS_ = ['ID', 'Tahun', 'Semester', 'TglMulai', 'TglSelesai', 'Status', 'Catatan', 'UpdatedAt'];

function _taSemNorm_(v) {
  return (String(v || '').toLowerCase().indexOf('genap') === 0) ? 'Genap' : 'Ganjil';
}
function _taTahunNorm_(v) {
  return _normTAStr_(v) || String(v || '').trim();
}
/** Tanggal bawaan satu tahun ajaran (Ganjil: Jul-Des, Genap: Jan-Jun). */
function _taDefaultDates_(tahun) {
  const p = String(tahun || '').split('/');
  const y1 = Number(p[0]) || new Date().getFullYear();
  const y2 = Number(p[1]) || (y1 + 1);
  return {
    ganjilMulai: y1 + '-07-01',
    ganjilSelesai: y1 + '-12-31',
    genapMulai: y2 + '-01-01',
    genapSelesai: y2 + '-06-30'
  };
}
/** Baca baris mentah sheet TahunAjaran lengkap dengan nomor baris (_row). */
function _taRowsRaw_(ss) {
  const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, TA_HEADERS_);
  const last = sh.getLastRow();
  if (last < 2) return [];
  const lastCol = Math.max(sh.getLastColumn(), TA_HEADERS_.length);
  const hdr = sh.getRange(1, 1, 1, lastCol).getValues()[0]
    .map(x => String(x == null ? '' : x).trim());
  const vals = sh.getRange(2, 1, last - 1, lastCol).getValues();
  const out = [];
  vals.forEach((row, i) => {
    if (!row.some(c => String(c || '').trim() !== '')) return;
    const obj = { _row: i + 2 };
    hdr.forEach((h, idx) => { if (h) obj[h] = row[idx]; });
    out.push(obj);
  });
  return out;
}
function _taStatusCol_(sh) {
  const hdr = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0]
    .map(x => String(x == null ? '' : x).trim());
  const i = hdr.indexOf('Status');
  return (i >= 0 ? i : 5) + 1;
}
/** Pastikan setiap Tahun Ajaran punya baris Ganjil & Genap (normalisasi data lama). */
function _pastikanPasanganTA_(ss, rows) {
  if (!rows || !rows.length) return false;
  const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, TA_HEADERS_);
  const grup = {};
  rows.forEach(r => {
    const tahun = _taTahunNorm_(r.Tahun);
    if (!tahun) return;
    const sem = _taSemNorm_(r.Semester);
    if (!grup[tahun]) grup[tahun] = { Ganjil: null, Genap: null };
    if (!grup[tahun][sem]) grup[tahun][sem] = r;
  });
  let berubah = false;
  Object.keys(grup).forEach(tahun => {
    const g = grup[tahun];
    const def = _taDefaultDates_(tahun);
    const catatan = String((g.Ganjil && g.Ganjil.Catatan) || (g.Genap && g.Genap.Catatan) || '').trim();
    if (!g.Ganjil) {
      sh.appendRow(['TA-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7), tahun, 'Ganjil',
        def.ganjilMulai, def.ganjilSelesai, 'Nonaktif', catatan, new Date().toISOString()]);
      berubah = true;
    }
    if (!g.Genap) {
      sh.appendRow(['TA-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7), tahun, 'Genap',
        def.genapMulai, def.genapSelesai, 'Nonaktif', catatan, new Date().toISOString()]);
      berubah = true;
    }
  });
  return berubah;
}
/** Susun daftar tahunan: satu entri per Tahun Ajaran (semester aktif ada di Settings). */
function _susunTAList_(rows, settings) {
  const grup = {};
  rows.forEach(r => {
    const tahun = _taTahunNorm_(r.Tahun);
    if (!tahun) return;
    const sem = _taSemNorm_(r.Semester);
    if (!grup[tahun]) grup[tahun] = { Ganjil: null, Genap: null, rawAktif: false };
    const g = grup[tahun];
    if (String(r.Status || '') === 'Aktif') g.rawAktif = true;
    if (!g[sem]) g[sem] = {
      id: String(r.ID || '').trim(),
      tglMulai: formatDateYMD_(r.TglMulai),
      tglSelesai: formatDateYMD_(r.TglSelesai),
      catatan: String(r.Catatan || '')
    };
  });
  const taAktif = _taTahunNorm_(settings.TahunAjaranAktif);
  const list = Object.keys(grup).map(tahun => {
    const g = grup[tahun];
    const def = _taDefaultDates_(tahun);
    const utama = g.Ganjil || g.Genap || { id: '', tglMulai: '', tglSelesai: '', catatan: '' };
    const tglMulai = (g.Ganjil && g.Ganjil.tglMulai) || (g.Genap && g.Genap.tglMulai) || def.ganjilMulai;
    const tglSelesai = (g.Genap && g.Genap.tglSelesai) || (g.Ganjil && g.Ganjil.tglSelesai) || def.genapSelesai;
    const aktif = (taAktif && _eqNorm_(tahun, taAktif)) || (!taAktif && g.rawAktif);
    return {
      id: utama.id,
      tahun: tahun,
      tglMulai: tglMulai,
      tglSelesai: tglSelesai,
      status: aktif ? 'Aktif' : 'Nonaktif',
      catatan: utama.catatan || ((g.Ganjil && g.Ganjil.catatan) || (g.Genap && g.Genap.catatan) || ''),
      punyaGanjil: !!g.Ganjil,
      punyaGenap: !!g.Genap,
      rawAktif: g.rawAktif
    };
  });
  if (list.length && !list.some(x => x.status === 'Aktif') && list.some(x => x.rawAktif)) {
    const p = list.find(x => x.rawAktif);
    if (p) p.status = 'Aktif';
  }
  list.forEach(x => { delete x.rawAktif; });
  list.sort((a, b) =>
    ((a.status === 'Aktif') ? 0 : 1) - ((b.status === 'Aktif') ? 0 : 1) ||
    String(b.tahun).localeCompare(String(a.tahun)));
  return list;
}

function getTahunAjaranList() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return _withLock_(() => {
    const settings = getSettingsMap_(ss);
    const rows = _taRowsRaw_(ss);
    const berubah = _pastikanPasanganTA_(ss, rows);
    const finalRows = berubah ? _taRowsRaw_(ss) : rows;
    return _susunTAList_(finalRows, settings);
  });
}

function saveTahunAjaran(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, TA_HEADERS_);
    const rows = _taRowsRaw_(ss);
    const settings = getSettingsMap_(ss);
    const tahun = _normTAStr_(payload.tahun);
    if (!tahun) throw new Error('Format Tahun Ajaran tidak valid. Gunakan YYYY/YYYY, contoh 2026/2027.');
    const idInput = String(payload.id || '').trim();
    let tahunLama = '';
    if (idInput) {
      const ref = rows.find(r => String(r.ID || '').trim() === idInput);
      if (ref) tahunLama = _taTahunNorm_(ref.Tahun);
    }
    const bentrokTahun = rows.some(r => _taTahunNorm_(r.Tahun) === tahun &&
      (!tahunLama || _taTahunNorm_(r.Tahun) !== tahunLama));
    if (bentrokTahun) throw new Error('Tahun ajaran ' + tahun + ' sudah ada.');
    const targetRows = tahunLama
      ? rows.filter(r => _taTahunNorm_(r.Tahun) === tahunLama)
      : [];
    const rowGanjil = targetRows.find(r => _taSemNorm_(r.Semester) === 'Ganjil') || null;
    const rowGenap = targetRows.find(r => _taSemNorm_(r.Semester) === 'Genap') || null;
    const def = _taDefaultDates_(tahun);
    const tglMulaiAwal = formatDateYMD_(payload.tglMulai) || (rowGanjil && formatDateYMD_(rowGanjil.TglMulai)) || def.ganjilMulai;
    const tglSelesaiAkhir = formatDateYMD_(payload.tglSelesai) || (rowGenap && formatDateYMD_(rowGenap.TglSelesai)) || def.genapSelesai;
    if (tglMulaiAwal && tglSelesaiAkhir && String(tglSelesaiAkhir) < String(tglMulaiAwal))
      throw new Error('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.');
    const ganjilSelesai = (tglMulaiAwal > def.ganjilSelesai) ? tglMulaiAwal : def.ganjilSelesai;
    const genapMulai = (tglSelesaiAkhir && tglSelesaiAkhir < def.genapMulai) ? tglSelesaiAkhir : def.genapMulai;
    const taAktifSkrg = _taTahunNorm_(settings.TahunAjaranAktif);
    const sedangAktif = tahunLama
      ? (_eqNorm_(tahunLama, taAktifSkrg) || targetRows.some(r => String(r.Status || '') === 'Aktif'))
      : (rows.length === 0);
    const statusVal = sedangAktif ? 'Aktif' : 'Nonaktif';
    const catatan = String(payload.catatan || '').trim();
    const nowIso = new Date().toISOString();
    const idGanjil = (rowGanjil && String(rowGanjil.ID || '').trim()) ||
      ((idInput && !rowGenap) ? idInput : '') ||
      ('TA-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7));
    const idGenap = (rowGenap && String(rowGenap.ID || '').trim()) ||
      ('TA-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7));
    const barisGanjil = [idGanjil, tahun, 'Ganjil', tglMulaiAwal, ganjilSelesai, statusVal, catatan, nowIso];
    const barisGenap = [idGenap, tahun, 'Genap', genapMulai, tglSelesaiAkhir, statusVal, catatan, nowIso];
    if (rowGanjil) sh.getRange(rowGanjil._row, 1, 1, TA_HEADERS_.length).setValues([barisGanjil]);
    else sh.appendRow(barisGanjil);
    if (rowGenap) sh.getRange(rowGenap._row, 1, 1, TA_HEADERS_.length).setValues([barisGenap]);
    else sh.appendRow(barisGenap);
    targetRows.filter(r => r !== rowGanjil && r !== rowGenap)
      .sort((a, b) => b._row - a._row)
      .forEach(r => sh.deleteRow(r._row));
    if (statusVal === 'Aktif') {
      settings.TahunAjaranAktif = tahun;
      settings.SemesterAktif = _taSemNorm_(settings.SemesterAktif || 'Ganjil');
      saveSettingsMap_(ss, settings);
    }
    return getTahunAjaranList();
  });
}

/** Jadikan satu Tahun Ajaran (Ganjil+Genap) aktif; TA lain Nonaktif. Semester aktif dipertahankan. */
function setAktifTahunAjaran(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, TA_HEADERS_);
    const rows = _taRowsRaw_(ss);
    const idStr = String(id || '').trim();
    const ref = rows.find(r => String(r.ID || '').trim() === idStr) ||
      rows.find(r => _taTahunNorm_(r.Tahun) === idStr && _taSemNorm_(r.Semester) === 'Ganjil') ||
      rows.find(r => _taTahunNorm_(r.Tahun) === idStr);
    if (!ref) throw new Error('Tahun ajaran tidak ditemukan.');
    const tahun = _taTahunNorm_(ref.Tahun);
    const iStatus = _taStatusCol_(sh);
    rows.forEach(r => {
      const target = (_taTahunNorm_(r.Tahun) === tahun) ? 'Aktif' : 'Nonaktif';
      if (String(r.Status || '') !== target) sh.getRange(r._row, iStatus).setValue(target);
    });
    const settings = getSettingsMap_(ss);
    settings.TahunAjaranAktif = tahun;
    settings.SemesterAktif = _taSemNorm_(settings.SemesterAktif || 'Ganjil');
    saveSettingsMap_(ss, settings);
    return getTahunAjaranList();
  });
}

/** Pilih semester aktif (Ganjil/Genap) untuk Tahun Ajaran aktif. */
function setSemesterAktif(semester) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const settings = getSettingsMap_(ss);
    const sem = _taSemNorm_(semester);
    settings.SemesterAktif = sem;
    saveSettingsMap_(ss, settings);
    return { semesterAktif: sem, tahunAjaranAktif: _taTahunNorm_(settings.TahunAjaranAktif) };
  });
}

/* ===== ROLLOVER TA ===== */
function gandakanSemesterTA(id) {
  const list = getTahunAjaranList();
  const x = list.find(t => String(t.id) === String(id));
  if (!x) throw new Error('Tahun ajaran tidak ditemukan.');
  return saveTahunAjaran({ id: x.id, tahun: x.tahun, tglMulai: x.tglMulai, tglSelesai: x.tglSelesai, catatan: x.catatan });
}
function tambahTahunAjaranBerikutnya() {
  const list = getTahunAjaranList();
  let maks = 0;
  list.forEach(t => { const n = _normTAStr_(t.tahun); if (n) maks = Math.max(maks, Number(n.split('/')[0])); });
  const y = maks ? maks + 1 : new Date().getFullYear();
  const tahunBaru = y + '/' + (y + 1);
  const def = _taDefaultDates_(tahunBaru);
  return saveTahunAjaran({ tahun: tahunBaru, tglMulai: def.ganjilMulai, tglSelesai: def.genapSelesai, catatan: 'Rollover otomatis' });
}

function deleteTahunAjaran(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TAHUN_AJARAN, TA_HEADERS_);
    const rows = _taRowsRaw_(ss);
    const idStr = String(id || '').trim();
    const ref = rows.find(r => String(r.ID || '').trim() === idStr) ||
      rows.find(r => _taTahunNorm_(r.Tahun) === idStr);
    if (!ref) return getTahunAjaranList();
    const tahun = _taTahunNorm_(ref.Tahun);
    const terikat = readSheetObjects_(ss, SHEET_NAMES.ROMBEL)
      .filter(r => _eqNorm_(r.TahunAjaran, tahun)).length;
    if (terikat > 0) throw new Error('Tidak bisa hapus: masih ada ' + terikat + ' rombel terikat TA ' + tahun + '. Hapus atau pindahkan rombel tersebut dahulu.');
    const hitungRelasiTA = (sheetName) => {
      try {
        return readSheetObjects_(ss, sheetName)
          .filter(r => (_normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim()) === tahun).length;
      } catch (e) { return 0; }
    };
    const orgTA = hitungRelasiTA(SHEET_NAMES.PENGORGANISASIAN);
    const jdwTA = hitungRelasiTA(SHEET_NAMES.PENJADWALAN);
    if (orgTA > 0 || jdwTA > 0) {
      const rel = [];
      if (orgTA > 0) rel.push(orgTA + ' pengorganisasian');
      if (jdwTA > 0) rel.push(jdwTA + ' penjadwalan');
      throw new Error('Tidak bisa hapus: masih ada data terikat TA ' + tahun + ' (' + rel.join(', ') + '). Hapus data tersebut terlebih dahulu.');
    }
    const settings = getSettingsMap_(ss);
    const aktifTerhapus = _eqNorm_(settings.TahunAjaranAktif, tahun) ||
      rows.some(r => _taTahunNorm_(r.Tahun) === tahun && String(r.Status || '') === 'Aktif');
    // Bersihkan baris Kalender Pendidikan yatim untuk TA yang dihapus.
    try { _kalHapusBaris_(ss, rec => rec.TahunAjaran === tahun); } catch (e) { /* opsional */ }
    // Bersihkan baris Perencanaan (CP/TP/ATP/Prota/Promes/KKTP) + alokasi custom untuk TA yang dihapus.
    [SHEET_NAMES.PERENCANAAN_CP, SHEET_NAMES.PERENCANAAN_TP, SHEET_NAMES.PERENCANAAN_ATP,
     SHEET_NAMES.PERENCANAAN_PROTA, SHEET_NAMES.PERENCANAAN_PROMES, SHEET_NAMES.KKTP_PER_TP].forEach(nm => {
      try {
        const shx = ss.getSheetByName(nm);
        if (!shx || shx.getLastRow() < 2) return;
        const hx = shx.getRange(1, 1, 1, shx.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
        const iTa = hx.indexOf('TahunAjaran');
        if (iTa < 0) return;
        const vals = shx.getRange(2, 1, shx.getLastRow() - 1, hx.length).getValues();
        const del = [];
        vals.forEach((r, i) => { if (_prmTaPersis_(r[iTa], tahun)) del.push(i + 2); });
        del.sort((a, b) => b - a).forEach(rr => shx.deleteRow(rr));
      } catch (e) { /* opsional */ }
    });
    try {
      const stx = getSettingsMap_(ss);
      if (stx.PerencanaanAlokasi) {
        const mapA = JSON.parse(stx.PerencanaanAlokasi) || {};
        let berubah = false;
        Object.keys(mapA).forEach(k => {
          const bagian = String(k).split('|');
          if (_prmTaNorm_(bagian[2]) === _prmTaNorm_(tahun)) { delete mapA[k]; berubah = true; }
        });
        if (berubah) { stx.PerencanaanAlokasi = JSON.stringify(mapA); saveSettingsMap_(ss, stx); }
      }
    } catch (e) { /* opsional */ }
    rows.filter(r => _taTahunNorm_(r.Tahun) === tahun)
      .sort((a, b) => b._row - a._row)
      .forEach(r => sh.deleteRow(r._row));
    if (aktifTerhapus) {
      const sisa = _taRowsRaw_(ss);
      const daftarTahun = [];
      sisa.forEach(r => { const t = _taTahunNorm_(r.Tahun); if (t && daftarTahun.indexOf(t) < 0) daftarTahun.push(t); });
      daftarTahun.sort((a, b) => String(b).localeCompare(String(a)));
      if (!daftarTahun.length) {
        settings.TahunAjaranAktif = '';
        settings.SemesterAktif = '';
      } else {
        const pengganti = daftarTahun[0];
        const iStatus = _taStatusCol_(sh);
        sisa.forEach(r => {
          const target = (_taTahunNorm_(r.Tahun) === pengganti) ? 'Aktif' : 'Nonaktif';
          if (String(r.Status || '') !== target) sh.getRange(r._row, iStatus).setValue(target);
        });
        settings.TahunAjaranAktif = pengganti;
        settings.SemesterAktif = _taSemNorm_(settings.SemesterAktif || 'Ganjil');
      }
      saveSettingsMap_(ss, settings);
    }
    _dashCacheClear_();
    return getTahunAjaranList();
  });
}

// === ROMBEL ===
function _jenisSekolahNorm_(v) {
  const s = String(v || '').trim().toLowerCase();
  if (/luar biasa|^slb$/.test(s)) return 'Sekolah Luar Biasa';
  if (/^smk$/.test(s)) return 'SMK';
  if (/madrasah/.test(s)) return 'Madrasah';
  if (/reguler/.test(s) || s) return 'Sekolah Reguler';
  return 'Sekolah Reguler';
}
function _jenisToJenjangRombel_(jenis) {
  const j = _jenisSekolahNorm_(jenis);
  if (j === 'Sekolah Luar Biasa') return 'SLB';
  if (j === 'SMK') return 'SMK';
  if (j === 'Madrasah') return 'Madrasah';
  return 'Reguler';
}
function getRombelList() {
  ensureSheetsInitialized_();
  if (!__migrasiRombelTahunanSelesai__) {
    _migrasiRombelTahunan_();
    __migrasiRombelTahunanSelesai__ = true;
  }
  const ss = _getSpreadsheet_();
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.ROMBEL));
  const muridRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID));
  const muridPerKelas = {};
  muridRows.forEach(m => {
    const k = String(m.KelasID || '');
    if (!k) return;
    if (String(m.StatusMurid || 'Aktif') !== 'Aktif') return;
    muridPerKelas[k] = (muridPerKelas[k] || 0) + 1;
  });
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    namaKelas: String(r.NamaKelas || ''),
    fase: String(r.Fase || ''),
    tingkat: String(r.Tingkat || ''),
    jenjang: String(r.Jenjang || ''),
    jenisSekolah: _jenisSekolahNorm_(r.JenisSekolah),
    tahunAjaran: _normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim(),
    waliKelas: String(r.WaliKelas || ''),
    catatan: String(r.Catatan || ''),
    jmlMurid: muridPerKelas[String(r.ID || '')] || 0
  }));
}

function saveRombel(payload) {
  return _withLock_(() => {
    // baris lama tanpa SekolahID sudah dimigrasi otomatis di ensureSheetsInitialized_.
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'NamaKelas', 'Fase', 'Tingkat', 'Jenjang', 'JenisSekolah',
      'TahunAjaran', 'Semester', 'WaliKelas', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.ROMBEL, headers);
    const list = getRombelList();
    const id = String(payload.id || '').trim() || ('RMB-' + Date.now());
    const existingIdx = list.findIndex(x => x.id === id);
    const rawExisting = readSheetObjects_(ss, SHEET_NAMES.ROMBEL).find(x => String(x.ID || '') === id);
    const sekolahId = String((rawExisting && rawExisting.SekolahID) || payload.sekolahId || _sekolahAktif_(ss)).trim();
    const namaKelas = String(payload.namaKelas || '').trim();
    if (!namaKelas) throw new Error('Nama kelas / rombel wajib diisi.');
    
    // TA wajib terdaftar di daftar Tahun Ajaran (fallback: TA aktif).
    const taList = getTahunAjaranList();
    let tahunAjaran = _normTAStr_(payload.tahunAjaran);
    const taAktif = String(getSettingsMap_(ss).TahunAjaranAktif || '').trim();
    if (!tahunAjaran) tahunAjaran = _normTAStr_(taAktif) || taAktif;
    if (!tahunAjaran || !taList.some(t => _eqNorm_(t.tahun, tahunAjaran)))
      throw new Error('Tahun ajaran "' + String(payload.tahunAjaran || '-') + '" belum terdaftar di menu Tahun Ajaran.');
    const jenisSekolah = _jenisSekolahNorm_(payload.jenisSekolah);
    const jenjang = String(payload.jenjang || '').trim() || _jenisToJenjangRombel_(jenisSekolah);
    
    const bentrok = list.find(x => x.id !== id && _eqNorm_(x.namaKelas, namaKelas) &&
      _eqNorm_(x.tahunAjaran, tahunAjaran));
    if (bentrok) {
      throw new Error('Rombel "' + namaKelas + '" pada tahun ajaran ' + tahunAjaran + ' sudah ada.');
    }
    
    const rowObj = {
      ID: id,
      SekolahID: sekolahId,
      NamaKelas: namaKelas,
      Fase: String(payload.fase || '').trim(),
      Tingkat: String(payload.tingkat || '').trim(),
      Jenjang: jenjang,
      JenisSekolah: jenisSekolah,
      TahunAjaran: tahunAjaran,
      Semester: '',
      WaliKelas: String(payload.waliKelas || '').trim(),
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };
    
    const rowNo = _findRowById_(sh, id);
    _writeRowObjByHeader_(sh, rowNo > 1 ? rowNo : 0, rowObj, headers);
    
    return getRombelList();
  });
}

function deleteRombel(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'NamaKelas', 'Fase', 'Tingkat', 'Jenjang', 'JenisSekolah',
      'TahunAjaran', 'Semester', 'WaliKelas', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.ROMBEL, headers);
    if (getRombelList().some(x => x.id === id)) {
      const bagian = [];
      const hitung = (sheetName, label, kolom) => {
        try {
          const n = readSheetObjects_(ss, sheetName)
            .filter(r => String(r[kolom || 'KelasID'] || '') === String(id)).length;
          if (n > 0) bagian.push(n + ' ' + label);
        } catch (e) { /* sheet opsional */ }
      };
      hitung(SHEET_NAMES.MURID, 'murid', 'KelasID');
      hitung(SHEET_NAMES.NILAI_INTRA, 'nilai intrakurikuler');
      hitung(SHEET_NAMES.NILAI_KOKU, 'nilai kokurikuler');
      hitung(SHEET_NAMES.NILAI_EKSKUL, 'nilai ekstrakurikuler');
      hitung(SHEET_NAMES.PRESENSI, 'presensi');
      hitung(SHEET_NAMES.JURNAL, 'jurnal');
      hitung(SHEET_NAMES.PENJADWALAN, 'penjadwalan');
      hitung(SHEET_NAMES.PENGORGANISASIAN, 'pengorganisasian');
      hitung(SHEET_NAMES.TP_INTRA, 'tujuan pembelajaran');
      hitung(SHEET_NAMES.PERENCANAAN_PROMES, 'promes');
      if (bagian.length > 0) {
        throw new Error('Rombel ini masih memiliki data terikat: ' + bagian.join(', ') +
          '. Pindahkan atau hapus data tersebut terlebih dahulu.');
      }
      const row = _findRowById_(sh, id);
      if (row > 1) sh.deleteRow(row);
    }
    return getRombelList();
  });
}

/** Jadikan rombel ini sebagai KelasAktif (nama kelas) di Settings. */
function setKelasAktif(rombelId) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const rm = getRombelList().find(x => String(x.id) === String(rombelId));
    if (!rm) throw new Error('Rombel tidak ditemukan.');
    const st = getSettingsMap_(ss);
    st.KelasAktif = rm.namaKelas;
    saveSettingsMap_(ss, st);
    _dashCacheClear_();
    return { success: true, kelasAktif: st.KelasAktif };
  });
}

/** Rollover massal: salin semua rombel TA aktif ke TA berikutnya yang terdaftar. */
function duplikatRombelTABerikutnya() {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const st = getSettingsMap_(ss);
    const taAktif = _normTAStr_(st.TahunAjaranAktif) || String(st.TahunAjaranAktif || '').trim();
    if (!taAktif) throw new Error('Belum ada periode aktif.');
    const taList = getTahunAjaranList();
    const kandidat = taList.filter(t => _normTAStr_(t.tahun) && String(t.tahun) > taAktif)
      .sort((a, b) => String(a.tahun).localeCompare(String(b.tahun)));
    const target = kandidat[0];
    if (!target) throw new Error('Belum ada tahun ajaran berikutnya di daftar. Gunakan "Naik Tahun Ajaran" di menu Tahun Ajaran dahulu.');
    const list = getRombelList();
    const sumber = list.filter(r => _eqNorm_(r.tahunAjaran, taAktif));
    if (!sumber.length) throw new Error('Tidak ada rombel pada TA aktif ' + taAktif + '.');
    let dibuat = 0;
    sumber.forEach(x => {
      const ada = list.some(r => _eqNorm_(r.namaKelas, x.namaKelas) &&
        _eqNorm_(r.tahunAjaran, target.tahun));
      if (ada) return;
      saveRombel({ sekolahId: x.sekolahId, namaKelas: x.namaKelas, fase: x.fase,
        tingkat: x.tingkat, jenjang: x.jenjang, jenisSekolah: x.jenisSekolah,
        tahunAjaran: target.tahun, waliKelas: x.waliKelas,
        catatan: 'Duplikat dari ' + taAktif });
      dibuat++;
    });
    return { success: true, dibuat: dibuat, ta: target.tahun, list: getRombelList() };
  });
}

// === MURID ===
function _migrasiRombelTahunan_() {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const st = getSettingsMap_(ss);
    if (String(st.MigrasiRombelTahunan || '') === '1') return { dilewati: true };
    const sh = ss.getSheetByName(SHEET_NAMES.ROMBEL);
    if (!sh || sh.getLastRow() < 2) { st.MigrasiRombelTahunan = '1'; saveSettingsMap_(ss, st); return { kosong: true }; }
    const hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const iId = hdr.indexOf('ID'), iSem = hdr.indexOf('Semester'), iTa = hdr.indexOf('TahunAjaran');
    const idxN = hdr.indexOf('NamaKelas'), iSek = hdr.indexOf('SekolahID');
    if (iId < 0) { st.MigrasiRombelTahunan = '1'; saveSettingsMap_(ss, st); return { tanpaKolom: true }; }
    const lastCol = Math.max(hdr.length, sh.getLastColumn());
    const data = sh.getRange(2, 1, sh.getLastRow() - 1, lastCol).getValues();
    // Kelompokkan baris rombel per (SekolahID + TA + nama kelas).
    const grup = {};
    const urutan = [];
    if (iSem >= 0) {
      data.forEach((row, i) => {
        const sem = String(row[iSem] || '').trim();
        if (!sem) return;                       // baris yang sudah pernah dimigrasi
        const id = String(row[iId] || '').trim();
        if (!id) return;
        const ta = String(iTa >= 0 ? row[iTa] : '').trim();
        const nama = String(idxN >= 0 ? row[idxN] : '').trim();
        const sek = String(iSek >= 0 ? row[iSek] : '').trim() || SEKOLAH_DEFAULT_;
        const key = sek + '\u0001' + ta + '\u0001' + nama.toLowerCase();
        if (!grup[key]) { grup[key] = []; urutan.push(key); }
        grup[key].push({ rowIdx: i, sem: sem, id: id });
      });
    }
    const petaId = {};     // ID kembaran -> ID yang bertahan
    const hapusRows = [];
    let gabungan = 0;
    urutan.forEach(key => {
      const g = grup[key];
      if (g.length < 2) return;
      // Prioritaskan Ganjil sebagai ID yang bertahan; fallback baris pertama.
      const ganjil = g.find(x => x.sem.toLowerCase().indexOf('ganjil') === 0) || g[0];
      const idTahan = ganjil.id;
      if (!idTahan) return;
      gabungan++;
      g.filter(x => x !== ganjil).forEach(x => {
        if (x.id && x.id !== idTahan) petaId[x.id] = idTahan;
        hapusRows.push(x.rowIdx);
      });
    });
    // Ikat ulang semua kolom KelasID di seluruh sheet (kecuali Rombel) ke ID yang bertahan.
    let dataDiikat = 0;
    const idLama = Object.keys(petaId);
    if (idLama.length) {
      ss.getSheets().forEach(shX => {
        if (shX.getName() === SHEET_NAMES.ROMBEL) return;
        try {
          if (shX.getLastRow() < 2) return;
          const hX = shX.getRange(1, 1, 1, shX.getLastColumn()).getValues()[0]
            .map(x => String(x == null ? '' : x).trim());
          const iKel = hX.indexOf('KelasID');
          if (iKel < 0) return;
          const rng = shX.getRange(2, iKel + 1, shX.getLastRow() - 1, 1);
          const vals = rng.getValues();
          let n = 0;
          for (let i = 0; i < vals.length; i++) {
            const cur = String(vals[i][0] || '').trim();
            if (cur && petaId[cur]) { vals[i][0] = petaId[cur]; n++; }
          }
          if (n) { rng.setValues(vals); dataDiikat += n; }
        } catch (e) { Logger.log('migrasi rombel tahunan ' + shX.getName() + ': ' + e.message); }
      });
    }
    if (hapusRows.length) {
      hapusRows.sort((a, b) => b - a).forEach(ri => sh.deleteRow(ri + 2));
    }
    // Kolom Semester pada Rombel tidak dipakai lagi (identitas rombel = tahunan).
    if (iSem >= 0 && sh.getLastRow() > 1) {
      sh.getRange(2, iSem + 1, sh.getLastRow() - 1, 1).clearContent();
    }
    st.MigrasiRombelTahunan = '1';
    saveSettingsMap_(ss, st);
    Logger.log('Migrasi rombel tahunan: ' + gabungan + ' pasangan digabung, ' + dataDiikat + ' data KelasID diikat ulang, ' + hapusRows.length + ' baris kembar dihapus.');
    return { gabungan: gabungan, dataDiikat: dataDiikat, barisDihapus: hapusRows.length };
  });
}
function getMuridListMapped_(ss, skipFoto, rombelList) {
  const rombels = rombelList || getRombelList();
  const rombelMap = {};
  rombels.forEach(r => { rombelMap[r.id] = r.namaKelas; });
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID));
  return rows.map(r => {
    const kelasId = String(r.KelasID || '');
    let fotoUrl = String(r.FotoUrl || '');
    if (fotoUrl.indexOf('data:') === 0 && skipFoto) fotoUrl = '';
    const fotoFileId = String(r.FotoFileId || '');
    if (fotoFileId && !skipFoto) {
      const fresh = driveFileToDataUrl_(fotoFileId, 'image/jpeg');
      if (fresh) fotoUrl = fresh;
    }
    return {
      id: String(r.ID || ''),
      sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
      namaPesertaDidik: String(r.NamaPesertaDidik || ''),
      nipd: String(r.NIPD || ''),
      nisn: String(r.NISN || ''),
      jenisKelamin: String(r.JenisKelamin || ''),
      agama: String(r.Agama || ''),
      tempatLahir: String(r.TempatLahir || ''),
      tanggalLahir: formatDateYMD_(r.TanggalLahir),
      jenisKebutuhanKhusus: String(r.JenisKebutuhanKhusus || 'Tidak Ada'),
      pendidikanSebelumnya: String(r.PendidikanSebelumnya || ''),
      alamatPesertaDidik: String(r.AlamatPesertaDidik || ''),
      kelasId: kelasId,
      namaKelas: rombelMap[kelasId] || '',
      statusMurid: String(r.StatusMurid || 'Aktif'),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || 'Ganjil'),
      namaAyah: String(r.NamaAyah || ''),
      pekerjaanAyah: String(r.PekerjaanAyah || ''),
      noHPAyah: String(r.NoHPAyah || ''),
      namaIbu: String(r.NamaIbu || ''),
      pekerjaanIbu: String(r.PekerjaanIbu || ''),
      noHPIbu: String(r.NoHPIbu || ''),
      alamatOrangTua: String(r.AlamatOrangTua || ''),
      namaWali: String(r.NamaWali || ''),
      pekerjaanWali: String(r.PekerjaanWali || ''),
      noHPWali: String(r.NoHPWali || ''),
      alamatWali: String(r.AlamatWali || ''),
      fotoUrl: fotoUrl,
      fotoFileId: fotoFileId,
      catatan: String(r.Catatan || '')
    };
  });
}

function getRiwayatMuridMapped_(ss) {
  const rows = readSheetObjects_(ss, SHEET_NAMES.RIWAYAT_MURID);
  return rows.map(r => ({
    id: String(r.ID || ''),
    muridId: String(r.MuridID || ''),
    jenisPeristiwa: String(r.JenisPeristiwa || ''),
    kelasId: String(r.KelasID || ''),
    namaKelas: String(r.NamaKelas || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || ''),
    tanggalMulai: formatDateYMD_(r.TanggalMulai),
    status: String(r.Status || ''),
    catatan: String(r.Catatan || '')
  }));
}

function getMuridData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  return {
    success: true,
    muridList: getMuridListMapped_(ss, false, rombelList),
    riwayatList: getRiwayatMuridMapped_(ss),
    rombelList: rombelList
  };
}

function saveMurid(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'NamaPesertaDidik', 'NIPD', 'NISN', 'JenisKelamin', 'Agama',
      'TempatLahir', 'TanggalLahir', 'JenisKebutuhanKhusus', 'PendidikanSebelumnya',
      'AlamatPesertaDidik', 'KelasID', 'StatusMurid', 'TahunAjaran', 'Semester',
      'NamaAyah', 'PekerjaanAyah', 'NoHPAyah', 'NamaIbu', 'PekerjaanIbu', 'NoHPIbu',
      'AlamatOrangTua', 'NamaWali', 'PekerjaanWali', 'NoHPWali', 'AlamatWali',
      'FotoUrl', 'FotoFileId', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MURID, headers);
    const currentList = getMuridListMapped_(ss, true);
    const id = String(payload.id || '').trim() || ('MRD-' + Date.now());
    const existing = currentList.find(x => x.id === id);
    const rawExisting = readSheetObjects_(ss, SHEET_NAMES.MURID).find(x => String(x.ID || '') === id);
    const sekolahId = String((rawExisting && rawExisting.SekolahID) || payload.sekolahId || _sekolahAktif_(ss)).trim();
    const namaMurid = String(payload.namaPesertaDidik || '').trim();
    const nipd = String(payload.nipd || '').trim();
    const nisn = String(payload.nisn || '').trim();
    
    if (!namaMurid) throw new Error('Nama peserta didik wajib diisi.');
    
    const lain = currentList.filter(x => x.id !== id);
    if (nipd && lain.some(x => _eqNorm_(x.nipd, nipd))) {
      throw new Error('NIPD ' + nipd + ' sudah dipakai murid lain.');
    }
    if (nisn && lain.some(x => _eqNorm_(x.nisn, nisn))) {
      throw new Error('NISN ' + nisn + ' sudah dipakai murid lain.');
    }
    
    let fotoUrl = existing ? existing.fotoUrl : '';
    let fotoFileId = existing ? existing.fotoFileId : '';
    
    if (payload.hapusFoto) {
      deleteDriveFileSafe_(fotoFileId);
      fotoUrl = '';
      fotoFileId = '';
    } else if (payload.fotoData && payload.fotoData.dataBase64) {
      const up = saveBase64Media_(
        ss,
        'murid_' + id,
        payload.fotoData.fileName,
        payload.fotoData.mimeType,
        payload.fotoData.dataBase64,
        fotoFileId
      );
      fotoUrl = up.url;
      fotoFileId = up.fileId;
    }
    
    const rowObj = {
      ID: id,
      SekolahID: sekolahId,
      NamaPesertaDidik: namaMurid,
      NIPD: nipd,
      NISN: nisn,
      JenisKelamin: String(payload.jenisKelamin || '').trim(),
      Agama: String(payload.agama || '').trim(),
      TempatLahir: String(payload.tempatLahir || '').trim(),
      TanggalLahir: formatDateYMD_(payload.tanggalLahir),
      JenisKebutuhanKhusus: String(payload.jenisKebutuhanKhusus || 'Tidak Ada').trim(),
      PendidikanSebelumnya: String(payload.pendidikanSebelumnya || '').trim(),
      AlamatPesertaDidik: String(payload.alamatPesertaDidik || '').trim(),
      KelasID: String(payload.kelasId || '').trim(),
      StatusMurid: String(payload.statusMurid || 'Aktif').trim(),
      TahunAjaran: String(payload.tahunAjaran || '').trim(),
      Semester: String(payload.semester || 'Ganjil').trim(),
      NamaAyah: String(payload.namaAyah || '').trim(),
      PekerjaanAyah: String(payload.pekerjaanAyah || '').trim(),
      NoHPAyah: String(payload.noHPAyah || '').trim(),
      NamaIbu: String(payload.namaIbu || '').trim(),
      PekerjaanIbu: String(payload.pekerjaanIbu || '').trim(),
      NoHPIbu: String(payload.noHPIbu || '').trim(),
      AlamatOrangTua: String(payload.alamatOrangTua || '').trim(),
      NamaWali: String(payload.namaWali || '').trim(),
      PekerjaanWali: String(payload.pekerjaanWali || '').trim(),
      NoHPWali: String(payload.noHPWali || '').trim(),
      AlamatWali: String(payload.alamatWali || '').trim(),
      FotoUrl: '',
      FotoFileId: fotoFileId,
      Catatan: String(payload.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };
    
    const existingIdx = currentList.findIndex(x => x.id === id);
    const rowNoMurid = _findRowById_(sh, id);
    if (existingIdx >= 0 || rowNoMurid > 1) {
      _writeRowObjByHeader_(sh, rowNoMurid > 1 ? rowNoMurid : 0, rowObj, headers);
    } else {
      _writeRowObjByHeader_(sh, 0, rowObj, headers);
      const rombels = getRombelList();
      const rm = rombels.find(r => r.id === rowObj.KelasID);
      const shRiw = _getOrCreateSheet_(ss, SHEET_NAMES.RIWAYAT_MURID, [
        'ID', 'MuridID', 'JenisPeristiwa', 'KelasID', 'NamaKelas',
        'TahunAjaran', 'Semester', 'TanggalMulai', 'Status', 'Catatan', 'CreatedAt'
      ]);
      shRiw.appendRow([
        'RWY-' + Date.now(), id, 'Masuk / Terdaftar', rowObj.KelasID,
        rm ? rm.namaKelas : '', rowObj.TahunAjaran, rowObj.Semester,
        formatDateYMD_(new Date()), rowObj.StatusMurid, 'Pendaftaran awal murid', new Date().toISOString()
      ]);
    }
    
    return {
      success: true,
      muridList: getMuridListMapped_(ss),
      riwayatList: getRiwayatMuridMapped_(ss)
    };
  });
}

function mutasiMurid(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'SekolahID', 'NamaPesertaDidik', 'NIPD', 'NISN', 'JenisKelamin', 'Agama',
      'TempatLahir', 'TanggalLahir', 'JenisKebutuhanKhusus', 'PendidikanSebelumnya',
      'AlamatPesertaDidik', 'KelasID', 'StatusMurid', 'TahunAjaran', 'Semester',
      'NamaAyah', 'PekerjaanAyah', 'NoHPAyah', 'NamaIbu', 'PekerjaanIbu', 'NoHPIbu',
      'AlamatOrangTua', 'NamaWali', 'PekerjaanWali', 'NoHPWali', 'AlamatWali',
      'FotoUrl', 'FotoFileId', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MURID, headers);
    const currentList = getMuridListMapped_(ss, true);
    const idx = currentList.findIndex(x => x.id === payload.muridId);
    if (idx < 0) throw new Error('Data murid tidak ditemukan.');
    
    const m = currentList[idx];
    const statusBaru = String(payload.statusMurid || m.statusMurid || 'Aktif').trim();
    const targetKelasId = statusBaru === 'Aktif' ? String(payload.targetKelasId || m.kelasId || '').trim() : '';
    const rombels = getRombelList();
    const rm = rombels.find(r => r.id === targetKelasId);
    
    const rawMurid = readSheetObjects_(ss, SHEET_NAMES.MURID).find(x => String(x.ID || '') === String(m.id));
    const rowObj = {
      ID: m.id,
      SekolahID: String((rawMurid && rawMurid.SekolahID) || m.sekolahId || _sekolahAktif_(ss)).trim(),
      NamaPesertaDidik: m.namaPesertaDidik,
      NIPD: m.nipd,
      NISN: m.nisn,
      JenisKelamin: m.jenisKelamin,
      Agama: m.agama,
      TempatLahir: m.tempatLahir,
      TanggalLahir: m.tanggalLahir,
      JenisKebutuhanKhusus: m.jenisKebutuhanKhusus,
      PendidikanSebelumnya: m.pendidikanSebelumnya,
      AlamatPesertaDidik: m.alamatPesertaDidik,
      KelasID: targetKelasId,
      StatusMurid: statusBaru,
      TahunAjaran: String(payload.tahunAjaran || m.tahunAjaran || '').trim(),
      Semester: String(payload.semester || m.semester || 'Ganjil').trim(),
      NamaAyah: m.namaAyah,
      PekerjaanAyah: m.pekerjaanAyah,
      NoHPAyah: m.noHPAyah,
      NamaIbu: m.namaIbu,
      PekerjaanIbu: m.pekerjaanIbu,
      NoHPIbu: m.noHPIbu,
      AlamatOrangTua: m.alamatOrangTua,
      NamaWali: m.namaWali,
      PekerjaanWali: m.pekerjaanWali,
      NoHPWali: m.noHPWali,
      AlamatWali: m.alamatWali,
      FotoUrl: '',
      FotoFileId: m.fotoFileId,
      Catatan: m.catatan,
      UpdatedAt: new Date().toISOString()
    };
    
    _writeRowObjByHeader_(sh, _findRowById_(sh, m.id), rowObj, headers);
    
    const shRiw = _getOrCreateSheet_(ss, SHEET_NAMES.RIWAYAT_MURID, [
      'ID', 'MuridID', 'JenisPeristiwa', 'KelasID', 'NamaKelas',
      'TahunAjaran', 'Semester', 'TanggalMulai', 'Status', 'Catatan', 'CreatedAt'
    ]);
    shRiw.appendRow([
      'RWY-' + Date.now(),
      m.id,
      String(payload.jenisAksi || 'Mutasi').trim(),
      targetKelasId,
      rm ? rm.namaKelas : '',
      rowObj.TahunAjaran,
      rowObj.Semester,
      formatDateYMD_(payload.tanggal || new Date()),
      statusBaru,
      String(payload.catatan || '').trim(),
      new Date().toISOString()
    ]);
    
    return {
      success: true,
      muridList: getMuridListMapped_(ss),
      riwayatList: getRiwayatMuridMapped_(ss)
    };
  });
}

function deleteMurid(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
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
    const current = getSettingsMap_(ss);
    // Data sekolah dikelola lewat sheet Sekolah (laman Profil Sekolah); periode lewat menu Tahun Ajaran.
    const allowedKeys = [
      'NamaGuru', 'NIP', 'NUPTK', 'JenisKelaminGuru', 'Penugasan',
      'EmailGuru', 'NoHPGuru', 'Sosmed',
      'KelasAktif', 'TempatTTD', 'TanggalTTD'
    ];
    allowedKeys.forEach(k => {
      if (payload && Object.prototype.hasOwnProperty.call(payload, k)) {
        current[k] = String(payload[k] || '').trim();
      }
    });
    saveSettingsMap_(ss, current);
    return hydrateSettingsMedia_(current);
  });
}

function uploadFile(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const current = getSettingsMap_(ss);
    const m = MEDIA_TARGETS_[payload && payload.target];
    if (!m) throw new Error('Target unggahan tidak valid.');
    if (!payload.dataBase64) throw new Error('File kosong.');
    const saved = saveBase64Media_(ss, payload.target, payload.fileName,
      payload.mimeType, payload.dataBase64, current[m.id]);
    current[m.id] = saved.fileId;
    current[m.url] = '';
    saveSettingsMap_(ss, current);
    return { url: saved.url, fileId: saved.fileId };
  });
}

function hapusFile(target) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const current = getSettingsMap_(ss);
    const m = MEDIA_TARGETS_[target];
    if (m) {
      deleteDriveFileSafe_(current[m.id]);
      current[m.id] = '';
      current[m.url] = '';
    }
    saveSettingsMap_(ss, current);
    return hydrateSettingsMedia_(current);
  });
}

function driveFileToDataUrl_(fileId, fallbackMime) {
  if (!fileId) return '';
  try {
    const file = DriveApp.getFileById(fileId);
    const blob = file.getBlob();
    const mime = blob.getContentType() || fallbackMime || 'image/png';
    return 'data:' + mime + ';base64,' + Utilities.base64Encode(blob.getBytes());
  } catch (e) {
    return '';
  }
}

/* ================= KURIKULER & MASTER MAPEL (M3.4) ================= */
/** Naikkan angka ini bila daftar getDefaultMapelList_() berubah → semua guru ikut ter-update otomatis. */
const MAPEL_SEED_VERSION_ = 1;

/*
 * Database mapel dari ARUNDA (lebih lengkap, mencakup SLB)
 * Struktur kurikuler dari ANGULA (Fase, Tingkat, JP, KKTP)
 */

/** Database mapel fresh ARTHA (bukan dari ARUNDA). Dipakai untuk seed awal. */
function getDefaultMapelList_() {
  return [
    // === AGAMA & BUDI PEKERTI ===
    'Pendidikan Agama Islam dan Budi Pekerti',
    'Pendidikan Agama Kristen dan Budi Pekerti',
    'Pendidikan Agama Katolik dan Budi Pekerti',
    'Pendidikan Agama Buddha dan Budi Pekerti',
    'Pendidikan Agama Hindu dan Budi Pekerti',
    'Pendidikan Agama Konghucu dan Budi Pekerti',
    'Pendidikan Agama dan Budi Pekerti',
    'Pendidikan Pancasila',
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
  const idHashPrefix = idQuoted.slice(0, -1) + '#';
  const idUnderPrefix = idQuoted.slice(0, -1) + '_';
  const cocokJson = txt => String(txt == null ? '' : txt).indexOf(idQuoted) !== -1 ||
    String(txt == null ? '' : txt).indexOf(idHashPrefix) !== -1 ||
    String(txt == null ? '' : txt).indexOf(idUnderPrefix) !== -1;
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
  jsonSheets.forEach(def => scanKolom(def, cocokJson, false));

  // Ekskul juga dikenali lewat nama (data lama yang menyimpan nama, bukan ID) — hanya baris sekolah yang sama.
  if (isEks && namaTrim) {
    scanKolom({ sheet: SHEET_NAMES.PENGORGANISASIAN, cols: ['EkskulJson'], label: 'Pengorganisasian Kelas' },
      (txt, colName) => colName === 'EkskulJson' &&
        (cocokJson(txt) || (namaQuoted && String(txt || '').indexOf(namaQuoted) !== -1)), true);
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
              const ck = String((c && c.itemKey) || '').trim();
              // itemKey stabil = kurikulerId; dukung kunci lama "<id>_<idx>_<nama>" dan sufiks duplikat "<id>#2".
              if (c && c.tipe === 'MAPEL' && idN2 && (ck === idN2 || ck.indexOf(idN2 + '_') === 0 || ck.indexOf(idN2 + '#') === 0)) {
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
            const obj = parseJsonSafe_(vals[rn - 1][iNilai], {});
            if (!obj || typeof obj !== 'object') return;
            let berubah = false;
            Object.keys(obj).forEach(k => {
              if (String(k).trim().toLowerCase() === namaLow) {
                delete obj[k];
                berubah = true;
              }
            });
            if (!berubah) return;
            if (!Object.keys(obj).length) {
              shRel.deleteRow(rn);
            } else {
              shRel.getRange(rn, iNilai + 1).setValue(JSON.stringify(obj));
            }
            dihapusTerkait++;
          });
        } else if (x.sheet === SHEET_NAMES.KOMP_EKSKUL) {
          x.rowNumbers.slice().sort((a, b) => b - a).forEach(r => {
            shRel.deleteRow(r);
            dihapusTerkait++;
          });
        } else {
          const uniq = Array.from(new Set(x.rowNumbers)).sort((a, b) => b - a);
          uniq.forEach(r => { shRel.deleteRow(r); dihapusTerkait++; });
        }
      });
    }
    const row = _findRowById_(sh, idN);
    if (row > 1) sh.deleteRow(row);
    return {
      success: true,
      dihapusTerkait: dihapusTerkait,
      items: getKurikulerItemsMapped_(ss)
    };
  });
}

/** Tambah mapel baru ke database master */
function addMasterMapel(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'NamaMapel', 'Kategori', 'Sumber'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, headers);
    const namaMapel = String(payload.namaMapel || '').replace(/\s+/g, ' ').trim();
    if (!namaMapel) throw new Error('Nama mata pelajaran wajib diisi.');
    const existing = getMasterMapelList_(ss);
    const dup = existing.find(m => String(m.namaMapel || '').trim().toLowerCase() === namaMapel.toLowerCase());
    if (!dup) {
      sh.appendRow([
        'MP-CST-' + Date.now(),
        namaMapel,
        String(payload.kategori || 'Muatan Lokal').trim(),
        'Custom'
      ]);
    }
    return {
      success: true,
      duplicate: !!dup,
      masterMapel: getMasterMapelList_(ss)
    };
  });
}

/** Hapus mapel custom dari database master */
function deleteMasterMapel(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'NamaMapel', 'Kategori', 'Sumber'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, headers);
    const item = getMasterMapelList_(ss).find(m => m.id === id);
    if (item && item.sumber === 'Custom') {
      const row = _findRowById_(sh, id);
      if (row > 1) sh.deleteRow(row);
    }
    return {
      success: true,
      masterMapel: getMasterMapelList_(ss)
    };
  });
}

/** Helper: mapping kurikuler dengan rombel */
function getKurikulerItemsMapped_(ss, rombelList) {
  const rombels = rombelList || getRombelList();
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KURIKULER));
  let taAktifCache = null;
  const taAktif = () => {
    if (taAktifCache === null) {
      try { taAktifCache = String(getSettingsMap_(ss).TahunAjaranAktif || '').trim(); }
      catch (e) { taAktifCache = ''; }
    }
    return taAktifCache;
  };
  return rows.map(r => {
    const fase = String(r.Fase || '');
    const tingkat = String(r.Tingkat || '');
    let rombelTerkait = _dedupeRombelTerkait_(r.RombelTerkait);
    if (!rombelTerkait && (fase || tingkat)) {
      const fNorm = fase.trim().toLowerCase();
      const tNorm = tingkat.trim().toLowerCase();
      let cocok = rombels.filter(rm => {
        const rf = String(rm.fase || '').trim().toLowerCase();
        const rt = String(rm.tingkat || '').trim().toLowerCase();
        if (fNorm && tNorm) return rf === fNorm && rt === tNorm;
        if (tNorm) return rt === tNorm;
        return rf === fNorm;
      });
      // Utamakan rombel TA aktif (Rombel tahunan), lalu dedupe nama kelas lintas TA.
      const ta = taAktif();
      if (ta) {
        const taCocok = cocok.filter(rm => String(rm.tahunAjaran || '').trim() === ta);
        if (taCocok.length) cocok = taCocok;
      }
      rombelTerkait = _dedupeRombelTerkait_(cocok.map(rm => rm.namaKelas).join(', '));
    }
    const intra = Number(r.AlokasiIntra || 0);
    const koku = Number(r.AlokasiKoku || 0);
    const totalJP = r.TotalJP !== '' && r.TotalJP !== undefined ? Number(r.TotalJP) : (intra + koku);
    return {
      id: String(r.ID || ''),
      sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
      jenis: String(r.Jenis || 'Intrakurikuler'),
      fase: fase,
      tingkat: tingkat,
      namaKurikuler: String(r.NamaKurikuler || ''),
      kode: String(r.Kode || ''),
      guruMapel: String(r.GuruMapel || ''),
      alokasiIntra: intra,
      alokasiKoku: koku,
      totalJP: totalJP,
      kktp: String(r.KKTP || ''),
      rombelTerkait: rombelTerkait,
      kelompok: String(r.Kelompok || ''),
      catatan: String(r.Catatan || '')
    };
  });
}

/** Helper: mapping master mapel */
function getMasterMapelList_(ss) {
  const rows = readSheetObjects_(ss, SHEET_NAMES.MASTER_MAPEL);
  return rows.map(r => ({
    id: String(r.ID || ''),
    namaMapel: String(r.NamaMapel || ''),
    kategori: String(r.Kategori || 'Standar'),
    sumber: String(r.Sumber || 'Sistem')
  }));
}


/* ================= KELENGKAPAN KURIKULER (M3.5) ================= */
/*
 * Port dari ANGULA: TP Intra, DPL Koku, Kompetensi Ekskul
 * Setiap fungsi menerima payload per (kelasId + tahunAjaran + semester)
 * dan menulis hanya baris periode itu (baris lain tidak disentuh).
 */

function getTPListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.TP_INTRA));
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    kurikulerId: String(r.KurikulerID || ''),
    kodeTP: String(r.KodeTP || ''),
    deskripsiTP: String(r.DeskripsiTP || ''),
    urutan: Number(r.Urutan || 0)
  }));
}

function getDPLListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.DPL_KOKU));
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    dplItems: parseJsonSafe_(r.DplJson, [])
  }));
}

function getEkskulKompListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KOMP_EKSKUL));
  return rows.map(r => ({
    id: String(r.ID || ''),
    sekolahId: String(r.SekolahID || '').trim() || SEKOLAH_DEFAULT_,
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    namaEkskul: String(r.NamaEkskul || ''),
    kompetensiList: parseJsonSafe_(r.KompetensiJson, [])
  }));
}

function getKelengkapanKurikulerData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: rombelList,
    kurikulerItems: getKurikulerItemsMapped_(ss, rombelList),
    tpList: getTPListMapped_(ss),
    dplList: getDPLListMapped_(ss),
    ekskulKompList: getEkskulKompListMapped_(ss),
    orgList: getPengorganisasianListMapped_(ss, { matrix: false, ekskul: true }).map(o => ({
      kelasId: o.kelasId, tahunAjaran: o.tahunAjaran, ekskulRows: o.ekskulRows
    }))
  };
}

function parseJsonSafe_(str, fallback) {
  if (!str) return fallback;
  try { return JSON.parse(String(str)); } catch (e) { return fallback; }
}

/**
 * Simpan TP satu periode (kelas + TA + semester).
 * Baris yang isinya sama dibiarkan, baris yang berubah ditimpa,
 * baris baru di-append, baris periode yang tidak lagi dikirim dihapus.
 */
function saveTPIntrakurikuler(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sekolahId = _sekolahAktif_(ss);
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'Semester', 'KurikulerID',
      'KodeTP', 'DeskripsiTP', 'Urutan', 'UpdatedAt', 'SekolahID'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.TP_INTRA, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = n => hdrs.indexOf(n);
    const iId = col('ID'), iKelas = col('KelasID'), iTa = col('TahunAjaran'), iSem = col('Semester');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const items = Array.isArray(payload.items) ? payload.items : [];
    const nowIso = new Date().toISOString();

    const lastRow = sh.getLastRow();
    const periodeRows = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, hdrs.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[iKelas]) !== kelasId) return;
        if (String(row[iTa]) !== tahunAjaran) return;
        if (String(row[iSem]) !== semester) return;
        periodeRows[String(row[iId])] = { row: i + 2, values: row };
      });
    }

    const dipakai = {};
    const tambahan = [];
    items.forEach((it, i) => {
      const id = String(it.id || '').trim() || ('TP-' + Date.now() + '-' + i);
      const rowObj = {
        ID: id,
        KelasID: kelasId,
        TahunAjaran: tahunAjaran,
        Semester: semester,
        KurikulerID: String(it.kurikulerId || '').trim(),
        KodeTP: String(it.kodeTP || ('TP-' + (i + 1))).trim(),
        DeskripsiTP: String(it.deskripsiTP || '').trim(),
        Urutan: Number(it.urutan || (i + 1)),
        UpdatedAt: nowIso,
        SekolahID: sekolahId
      };
      const lama = periodeRows[id];
      if (lama) {
        dipakai[id] = true;
        _writeRowObjByHeader_(sh, lama.row, rowObj, hdrs);
      } else {
        tambahan.push(hdrs.map(h => rowObj[h] !== undefined ? rowObj[h] : ''));
      }
    });

    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });

    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, tambahan.length, hdrs.length).setValues(tambahan);
    }

    return { success: true, tpList: getTPListMapped_(ss) };
  });
}

function saveDPLKokurikuler(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sekolahId = _sekolahAktif_(ss);
    const headers = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'DplJson', 'UpdatedAt', 'SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.DPL_KOKU, headers);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const dplItems = Array.isArray(payload.dplItems) ? payload.dplItems : [];
    const nowIso = new Date().toISOString();

    const existing = getDPLListMapped_(ss);
    const idx = existing.findIndex(
      x => x.kelasId === kelasId && x.tahunAjaran === tahunAjaran && x.semester === semester
    );
    const id = idx >= 0 ? existing[idx].id : ('DPL-' + Date.now());
    const rowObj = {
      ID: id,
      KelasID: kelasId,
      TahunAjaran: tahunAjaran,
      Semester: semester,
      DplJson: JSON.stringify(dplItems),
      UpdatedAt: nowIso,
      SekolahID: sekolahId
    };

    const rowDpl = _findRowById_(sh, id);
    _writeRowObjByHeader_(sh, rowDpl > 1 ? rowDpl : 0, rowObj, headers);

    return { success: true, dplList: getDPLListMapped_(ss) };
  });
}

function saveKompetensiEkskul(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sekolahId = _sekolahAktif_(ss);
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'Semester', 'NamaEkskul',
      'KompetensiJson', 'UpdatedAt', 'SekolahID'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KOMP_EKSKUL, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = n => hdrs.indexOf(n);
    const iId = col('ID'), iKelas = col('KelasID'), iTa = col('TahunAjaran'), iSem = col('Semester'), iNama = col('NamaEkskul');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const groups = Array.isArray(payload.ekskulGroups) ? payload.ekskulGroups : [];
    const nowIso = new Date().toISOString();

    const lastRow = sh.getLastRow();
    const periodeRows = {};
    const perNama = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, hdrs.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[iKelas]) !== kelasId) return;
        if (String(row[iTa]) !== tahunAjaran) return;
        if (String(row[iSem]) !== semester) return;
        const id = String(row[iId]);
        periodeRows[id] = { row: i + 2, values: row };
        perNama[String(row[iNama] || '').toLowerCase().trim()] = id;
      });
    }

    const dipakai = {};
    const tambahan = [];
    groups.forEach((g, i) => {
      const namaEkskul = String(g.namaEkskul || '').trim();
      if (!namaEkskul) return;
      const idKirim = String(g.id || '').trim();
      const id = (idKirim && periodeRows[idKirim]) ? idKirim : (perNama[namaEkskul.toLowerCase()] || '');
      const rowObj = {
        ID: id || ('EKSK-' + Date.now() + '-' + i),
        KelasID: kelasId,
        TahunAjaran: tahunAjaran,
        Semester: semester,
        NamaEkskul: namaEkskul,
        KompetensiJson: JSON.stringify(Array.isArray(g.kompetensiList) ? g.kompetensiList : []),
        UpdatedAt: nowIso,
        SekolahID: sekolahId
      };
      const lama = id ? periodeRows[id] : null;
      if (lama) {
        dipakai[id] = true;
        _writeRowObjByHeader_(sh, lama.row, rowObj, hdrs);
      } else {
        tambahan.push(hdrs.map(h => rowObj[h] !== undefined ? rowObj[h] : ''));
      }
    });

    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });

    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      sh.getRange(start, 1, tambahan.length, hdrs.length).setValues(tambahan);
    }

    return { success: true, ekskulKompList: getEkskulKompListMapped_(ss) };
  });
}

/* ================= PRESENSI (M4.1 — port ANGULA) =================
Satu baris = satu murid pada satu sesi. Sesi = (tanggal + label).
Status: H/S/I/A. Baris penanda sesi kosong memakai MuridID='' agar
sesi tanpa isian tetap tercatat.
*/
/** true bila isi baris lama berbeda dengan baru pada kolom selain skipIdx. */
function barisBerbeda_(lama, baru, skipIdx, kolomTanggal) {
  for (let j = 0; j < baru.length; j++) {
    if (j === skipIdx) continue;
    let a = lama[j];
    if (j === kolomTanggal) a = formatDateYMD_(a);
    a = String(a === null || a === undefined ? '' : a).trim();
    const b = String(baru[j] === null || baru[j] === undefined ? '' : baru[j]).trim();
    if (a !== b) return true;
  }
  return false;
}

/** Pastikan kolom ada di header sheet; tambahkan di kanan bila belum ada. */
function pastikanKolom_(sh, nama) {
  const lastCol = Math.max(sh.getLastColumn(), 1);
  const hdrs = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(h => String(h || '').trim());
  if (hdrs.indexOf(nama) !== -1) return;
  let lastUsed = 0;
  hdrs.forEach((h, i) => { if (h !== '') lastUsed = i + 1; });
  sh.getRange(1, lastUsed + 1).setValue(nama);
}

function getPresensiListMapped_(ss) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PRESENSI));
  return rows.map(r => ({
    id: String(r.ID || ''),
    kelasId: String(r.KelasID || ''),
    tahunAjaran: String(r.TahunAjaran || ''),
    semester: String(r.Semester || 'Ganjil'),
    sesiId: String(r.SesiID || ''),
    tanggal: formatDateYMD_(r.Tanggal),
    label: String(r.Label || ''),
    muridId: String(r.MuridID || ''),
    status: String(r.Status || ''),
    catatan: String(r.Catatan || '')
  }));
}

function getPresensiData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: getRombelList(),
    muridList: getMuridListMapped_(ss, true),
    presensiList: getPresensiListMapped_(ss)
  };
}

/**
Simpan matriks presensi satu rombel+TA+semester.
Hanya baris milik periode itu yang disentuh; periode lain utuh.
payload: { kelasId, tahunAjaran, semester, sesiList:[{id,tanggal,label}],
           records: { sesiId: { muridId: 'H'|'S'|'I'|'A' } },
           catatan: { sesiId: { muridId: 'catatan...' } } }
*/
function savePresensiMatrix(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'Semester', 'SesiID',
      'Tanggal', 'Label', 'MuridID', 'Status', 'Catatan', 'UpdatedAt'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PRESENSI, headers);
    pastikanKolom_(sh, 'Catatan');
    const nCol = Math.max(sh.getLastColumn(), headers.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(h => String(h || '').trim());
    const col = name => hdrs.indexOf(name);
    const kolTanggal = col('Tanggal');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const sesiList = Array.isArray(payload.sesiList) ? payload.sesiList : [];
    const records = payload.records || {};
    const catatan = payload.catatan || {};
    const nowIso = new Date().toISOString();

    const lastRow = sh.getLastRow();
    const periodeRows = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, nCol).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[col('KelasID')]) !== kelasId) return;
        if (String(row[col('Semester')] || 'Ganjil') !== semester) return;
        const taRow = String(row[col('TahunAjaran')] || '');
        if (taRow && tahunAjaran && taRow !== tahunAjaran) return;
        periodeRows[String(row[col('ID')])] = { row: i + 2, values: row };
      });
    }

    const dipakai = {};
    const tambahan = [];
    const tulisBaris = (id, rowObj) => {
      const values = hdrs.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
      const lama = periodeRows[id];
      if (lama) {
        dipakai[id] = true;
        if (barisBerbeda_(lama.values, values, col('UpdatedAt'), kolTanggal)) {
          sh.getRange(lama.row, 1, 1, nCol).setValues([values]);
        }
      } else {
        tambahan.push(values);
      }
    };

    sesiList.forEach(sesi => {
      const sesiId = String(sesi.id || ('sesi_' + Date.now()));
      const tanggal = formatDateYMD_(sesi.tanggal);
      const label = String(sesi.label || '');
      const sesiRec = records[sesiId] || {};
      const sesiCat = catatan[sesiId] || {};
      const muridIds = Object.keys(sesiRec).filter(mId => String(sesiRec[mId] || '').trim() !== '');
      const dasar = {
        KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
        SesiID: sesiId, Tanggal: tanggal, Label: label, UpdatedAt: nowIso,
        SekolahID: String(getSettingsMap_(ss).SekolahAktif || 'SCH-001')
      };
      if (muridIds.length === 0) {
        tulisBaris('PRS-' + sesiId + '-EMPTY', Object.assign({ ID: 'PRS-' + sesiId + '-EMPTY', MuridID: '', Status: '', Catatan: '' }, dasar));
      } else {
        muridIds.forEach(mId => {
          tulisBaris('PRS-' + sesiId + '-' + mId, Object.assign({
            ID: 'PRS-' + sesiId + '-' + mId,
            MuridID: mId,
            Status: String(sesiRec[mId] || '').trim(),
            Catatan: String(((sesiCat)[mId]) || '').trim().slice(0, 500)
          }, dasar));
        });
      }
    });

    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });

    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      const butuh = start + tambahan.length - 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      sh.getRange(start, 1, tambahan.length, nCol).setValues(tambahan);
    }

    return { success: true, presensiList: getPresensiListMapped_(ss) };
  });
}

function _jdwNormSemester_(v) {
  return String(v || '').trim().toLowerCase().indexOf('genap') === 0 ? 'Genap' : 'Ganjil';
}
function _jdwNormPola_(v) {
  return String(v || '').trim().toUpperCase() === 'POLA_2' ? 'POLA_2' : 'POLA_1';
}
function _jdwSafeKey_(k) {
  const s = String(k == null ? '' : k);
  return !!s && s !== '__proto__' && s !== 'constructor' && s !== 'prototype';
}
function _jdwCleanStr_(v, max) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max || 120);
}
function _jdwSanitizeConfig_(raw) {
  const src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  const out = {};
  const allDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  if (Array.isArray(src.days)) {
    const days = [];
    src.days.forEach(d => {
      const n = _jdwCleanStr_(d, 10);
      if (allDays.indexOf(n) !== -1 && days.indexOf(n) === -1) days.push(n);
    });
    if (days.length) {
      days.sort((a, b) => allDays.indexOf(a) - allDays.indexOf(b));
      out.days = days;
    }
  }
  const st = _jdwCleanStr_(src.startTime, 5);
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(st)) out.startTime = st;
  const dur = Number(src.jpDuration);
  if (isFinite(dur)) out.jpDuration = Math.max(15, Math.min(120, Math.round(dur)));
  const jpd = Number(src.jpPerDay);
  if (isFinite(jpd)) out.jpPerDay = Math.max(1, Math.min(14, Math.round(jpd)));
  if (Array.isArray(src.breaks)) {
    out.breaks = src.breaks.slice(0, 4).map((b, i) => {
      const br = (b && typeof b === 'object' && !Array.isArray(b)) ? b : {};
      const after = Number(br.afterJp);
      const d = Number(br.duration);
      return {
        afterJp: isFinite(after) ? Math.max(1, Math.min(14, Math.round(after))) : 1,
        duration: isFinite(d) ? Math.max(5, Math.min(120, Math.round(d))) : 15,
        label: _jdwCleanStr_(br.label, 40) || ('Istirahat ' + (i + 1))
      };
    });
  } else if (Number(src.breakAfterJp) > 0) {
    out.breaks = [{
      afterJp: Math.max(1, Math.min(14, Math.round(Number(src.breakAfterJp) || 1))),
      duration: Math.max(5, Math.min(120, Math.round(Number(src.breakDuration) || 15))),
      label: 'Istirahat 1'
    }];
  }
  if (src.autoRoutines !== undefined) out.autoRoutines = !!src.autoRoutines;
  if (typeof src.sourceTargetSig === 'string') {
    const sig = _jdwCleanStr_(src.sourceTargetSig, 501);
    if (sig && sig.length <= 500) out.sourceTargetSig = sig;
  }
  return out;
}
function _jdwSanitizeGrid_(rawGrid) {
  const grid = (rawGrid && typeof rawGrid === 'object' && !Array.isArray(rawGrid)) ? rawGrid : {};
  const keys = Object.keys(grid);
  if (keys.length > 2000) throw new Error('Data grid jadwal melebihi batas.');
  const slotRe = /^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu)_([1-9]|1[0-4])$/;
  const out = {};
  keys.forEach(k => {
    if (!slotRe.test(String(k))) throw new Error('Kunci slot jadwal tidak valid: ' + k);
    const c = grid[k];
    if (!c || typeof c !== 'object' || Array.isArray(c)) throw new Error('Sel jadwal tidak valid: ' + k);
    if (c.tipe !== 'MAPEL' && c.tipe !== 'KEGIATAN') throw new Error('Tipe sel jadwal tidak valid: ' + k);
    const locked = !!c.locked;
    if (c.tipe === 'MAPEL') {
      const itemKey = _jdwCleanStr_(c.itemKey, 160);
      const nama = _jdwCleanStr_(c.nama, 160);
      if (!itemKey || !nama) throw new Error('Sel mapel pada slot ' + k + ' tidak lengkap.');
      const cell = {
        tipe: 'MAPEL',
        itemKey: itemKey,
        nama: nama,
        kode: _jdwCleanStr_(c.kode, 40),
        jenis: _jdwCleanStr_(c.jenis, 30) || 'Intrakurikuler',
        locked: locked
      };
      if (c.paralel) cell.paralel = true;
      if (c.orphan) cell.orphan = true;
      if (c.distribusi && typeof c.distribusi === 'object' && !Array.isArray(c.distribusi)) {
        const dist = {};
        const mKeys = Object.keys(c.distribusi);
        if (mKeys.length > 500) throw new Error('Data distribusi paralel terlalu besar pada slot ' + k + '.');
        mKeys.forEach(mid => {
          if (!_jdwSafeKey_(mid)) return;
          const dv = c.distribusi[mid];
          if (!dv || typeof dv !== 'object' || Array.isArray(dv)) return;
          const midClean = _jdwCleanStr_(mid, 80);
          if (!midClean) return;
          const ruang = _jdwCleanStr_(dv.ruang, 60);
          const guru = _jdwCleanStr_(dv.guru, 120);
          if (ruang || guru) dist[midClean] = { ruang: ruang, guru: guru };
        });
        if (Object.keys(dist).length) cell.distribusi = dist;
      }
      out[k] = cell;
    } else {
      const nama = _jdwCleanStr_(c.nama, 160);
      if (!nama) throw new Error('Nama kegiatan pada slot ' + k + ' kosong.');
      out[k] = {
        tipe: 'KEGIATAN',
        nama: nama,
        kategori: _jdwCleanStr_(c.kategori, 60) || 'Rutin / Ekskul',
        locked: locked
      };
    }
  });
  return out;
}
function getPenjadwalanListMapped_(ss, filter) {
  const f = filter || {};
  const kidF = String(f.kelasId || '').trim();
  const taF = _normTAStr_(f.tahunAjaran) || String(f.tahunAjaran || '').trim();
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENJADWALAN)).filter(r => {
    if (kidF && String(r.KelasID || '').trim() !== kidF) return false;
    if (taF && (_normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim()) !== taF) return false;
    return true;
  });
  const objOr = (v, fb) => (v && typeof v === 'object' && !Array.isArray(v)) ? v : fb;
  // Kanonik: satu baris per (kelas + TA + semester + pola). Bila ada duplikat,
  // pilih UpdatedAt terbaru (tie: baris yang lebih bawah) agar UI/Jurnal/Dashboard konsisten.
  const out = [];
  const posByKey = {};
  rows.forEach(r => {
    const rec = {
      id: String(r.ID || ''),
      kelasId: String(r.KelasID || ''),
      tahunAjaran: _normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim(),
      semester: _jdwNormSemester_(r.Semester),
      polaJadwal: _jdwNormPola_(r.PolaJadwal),
      config: objOr(parseJsonSafe_(r.ConfigJson, {}), {}),
      grid: objOr(parseJsonSafe_(r.GridJson, {}), {}),
      updatedAt: String(r.UpdatedAt || '')
    };
    const key = [rec.kelasId, rec.tahunAjaran, rec.semester, rec.polaJadwal].join('|');
    if (posByKey[key] === undefined) {
      posByKey[key] = out.length;
      out.push(rec);
    } else {
      const prev = out[posByKey[key]];
      if (rec.updatedAt >= prev.updatedAt) out[posByKey[key]] = rec;
    }
  });
  return out;
}

/* ================= JURNAL KELAS (M4.2 — port ANGULA) =================
Satu baris = satu jurnal untuk satu rombel pada satu tanggal.
EntriesJson = array entri pembelajaran: [{ id, jam, mapel, materi, kegiatan, catatan }]
Kehadiran TIDAK disimpan di sini: dibaca langsung dari sheet Presensi saat ditampilkan.
*/
const JURNAL_HEADERS_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'Tanggal',
  'EntriesJson', 'CatatanUmum', 'TindakLanjut', 'UpdatedAt', 'SekolahID'
];

const KAIH_HEADERS_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'Tanggal', 'MuridID',
  'K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'Catatan', 'UpdatedAt'
];

function jurnalCleanEntries_(arr) {
  const src = Array.isArray(arr) ? arr : [];
  const out = [];
  src.forEach((e, i) => {
    if (!e || out.length >= 15) return;
    const x = {
      id: String(e.id || ('e' + Date.now() + '_' + i)).slice(0, 40),
      jam: String(e.jam || '').trim().slice(0, 20),
      mapel: String(e.mapel || '').trim().slice(0, 100),
      materi: String(e.materi || '').trim().slice(0, 400),
      kegiatan: String(e.kegiatan || '').trim().slice(0, 1000),
      catatan: String(e.catatan || '').trim().slice(0, 400)
    };
    if (x.jam || x.mapel || x.materi || x.kegiatan || x.catatan) out.push(x);
  });
  return out;
}

function getJurnalRowsMapped_(ss, kelasId) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.JURNAL, JURNAL_HEADERS_));
  const out = [];
  rows.forEach(r => {
    if (kelasId && String(r.KelasID || '') !== String(kelasId)) return;
    out.push({
      id: String(r.ID || ''),
      kelasId: String(r.KelasID || ''),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || 'Ganjil'),
      tanggal: formatDateYMD_(r.Tanggal),
      entries: jurnalCleanEntries_(parseJsonSafe_(r.EntriesJson, [])),
      catatanUmum: String(r.CatatanUmum || ''),
      tindakLanjut: String(r.TindakLanjut || '')
    });
  });
  return out;
}

function getJurnalData(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  let kid = String(kelasId || '').trim();
  if (!rombelList.some(r => r.id === kid)) kid = rombelList.length ? rombelList[0].id : '';
  // Presensi dipadatkan: hanya tanggal, murid, status (untuk ringkasan kehadiran di jurnal).
  const presensi = [];
  if (kid) {
    getPresensiListMapped_(ss).forEach(p => {
      if (p.kelasId === kid && p.muridId && p.status) {
        presensi.push({ tanggal: p.tanggal, muridId: p.muridId, status: p.status });
      }
    });
  }
  const settings = getSettingsMap_(ss);
  const taAktif = _normTAStr_(settings.TahunAjaranAktif) || String(settings.TahunAjaranAktif || '').trim();
  const smtAktif = _jdwNormSemester_(settings.SemesterAktif);
  const jadwalList = kid
    ? getPenjadwalanListMapped_(ss, { kelasId: kid, tahunAjaran: taAktif })
      .filter(j => j.semester === smtAktif)
    : [];
  return {
    success: true,
    settings: settings,
    rombelList: rombelList,
    muridList: getMuridListMapped_(ss, true, rombelList),
    kelasId: kid,
    jurnalList: kid ? getJurnalRowsMapped_(ss, kid) : [],
    presensi: presensi,
    jadwalList: jadwalList,
    kurikulerItems: getKurikulerItemsMapped_(ss, rombelList)
  };
}

/**
Simpan (upsert) jurnal satu rombel + satu tanggal.
Jika entri, catatan umum, dan tindak lanjut semuanya kosong, jurnal tanggal itu dihapus.
*/
function saveJurnalKelas(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.JURNAL, JURNAL_HEADERS_);
    const nCol = JURNAL_HEADERS_.length;
    const kelasId = String(payload.kelasId || '').trim();
    const tanggal = formatDateYMD_(payload.tanggal);
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) throw new Error('Tanggal tidak valid.');
    const entries = jurnalCleanEntries_(payload.entries);
    const catatanUmum = String(payload.catatanUmum || '').trim().slice(0, 2000);
    const tindakLanjut = String(payload.tindakLanjut || '').trim().slice(0, 2000);
    const id = 'JRN-' + kelasId + '-' + tanggal;
    const row = _findRowById_(sh, id);
    const kosong = entries.length === 0 && !catatanUmum && !tindakLanjut;
    if (kosong) {
      if (row > 0) sh.deleteRow(row);
    } else {
      const values = [
        id, kelasId, String(payload.tahunAjaran || '').trim(),
        String(payload.semester || 'Ganjil').trim(), tanggal,
        JSON.stringify(entries), catatanUmum, tindakLanjut, new Date().toISOString(),
        String(getSettingsMap_(ss).SekolahAktif || 'SCH-001')
      ];
      const target = row > 0 ? row : sh.getLastRow() + 1;
      const rng = sh.getRange(target, 1, 1, nCol);
      rng.setNumberFormat('@');
      rng.setValues([values]);
    }
    return {
      success: true,
      kelasId: kelasId,
      tanggal: tanggal,
      tersimpan: !kosong,
      jurnalList: getJurnalRowsMapped_(ss, kelasId)
    };
  });
}

/* ================= 7KAIH (M4.3 — port ANGULA) =================
Satu baris = satu murid pada satu tanggal.
K1..K7: 1 = terlaksana, 0 = belum, '' = belum diisi (tidak dihitung).
Urutan: 1 Bangun Pagi, 2 Beribadah, 3 Berolahraga, 4 Makan Sehat & Bergizi,
        5 Gemar Belajar, 6 Bermasyarakat, 7 Tidur Cepat.
Catatan: KAIH_HEADERS_ sudah didefinisikan di atas file — jangan ulang.
*/
function kaihNormCell_(v) {
  if (v === '' || v === null || v === undefined) return '';
  return (v === true || Number(v) === 1) ? 1 : 0;
}

function getKaihRowsMapped_(ss, kelasId) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KAIH, KAIH_HEADERS_));
  const out = [];
  rows.forEach(r => {
    if (kelasId && String(r.KelasID || '') !== String(kelasId)) return;
    const k = [];
    for (let i = 1; i <= 7; i++) k.push(kaihNormCell_(r['K' + i]));
    out.push({
      id: String(r.ID || ''),
      kelasId: String(r.KelasID || ''),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || 'Ganjil'),
      tanggal: formatDateYMD_(r.Tanggal),
      muridId: String(r.MuridID || ''),
      k: k,
      catatan: String(r.Catatan || '')
    });
  });
  return out;
}

function getKaihData(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  let kid = String(kelasId || '').trim();
  if (!rombelList.some(r => r.id === kid)) kid = rombelList.length ? rombelList[0].id : '';
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: rombelList,
    muridList: getMuridListMapped_(ss, true, rombelList),
    kelasId: kid,
    kaihList: kid ? getKaihRowsMapped_(ss, kid) : []
  };
}

/**
Simpan 7KAIH satu rombel pada SATU tanggal. Baris tanggal/rombel lain tidak disentuh.
payload: { kelasId, tahunAjaran, semester, tanggal, entries: { muridId: { k:[7], catatan } } }
*/
function saveKaihHarian(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.KAIH, KAIH_HEADERS_);
    const nCol = Math.max(sh.getLastColumn(), KAIH_HEADERS_.length);
    const hdrs = sh.getRange(1, 1, 1, nCol).getValues()[0].map(h => String(h || '').trim());
    const col = name => hdrs.indexOf(name);
    const kolTanggal = col('Tanggal');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const tanggal = formatDateYMD_(payload.tanggal);
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) throw new Error('Tanggal tidak valid.');
    const entries = payload.entries || {};
    const nowIso = new Date().toISOString();
    const lastRow = sh.getLastRow();
    const periodeRows = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, nCol).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        if (String(row[col('KelasID')]) !== kelasId) return;
        if (formatDateYMD_(row[kolTanggal]) !== tanggal) return;
        periodeRows[String(row[col('ID')])] = { row: i + 2, values: row };
      });
    }
    const dipakai = {};
    const tambahan = [];
    let tersimpan = 0;
    Object.keys(entries).forEach(muridId => {
      const e = entries[muridId] || {};
      const src = Array.isArray(e.k) ? e.k : [];
      const k = [];
      for (let i = 0; i < 7; i++) k.push(kaihNormCell_(src[i]));
      const catatan = String(e.catatan || '').trim().slice(0, 500);
      if (k.every(v => v === '') && !catatan) return;
      const id = 'KAIH-' + kelasId + '-' + tanggal + '-' + muridId;
      const rowObj = {
        ID: id, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
        Tanggal: tanggal, MuridID: muridId,
        SekolahID: String(getSettingsMap_(ss).SekolahAktif || 'SCH-001'),
        K1: k[0], K2: k[1], K3: k[2], K4: k[3], K5: k[4], K6: k[5], K7: k[6],
        Catatan: catatan, UpdatedAt: nowIso
      };
      const values = hdrs.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
      tersimpan++;
      const lama = periodeRows[id];
      if (lama) {
        dipakai[id] = true;
        if (barisBerbeda_(lama.values, values, col('UpdatedAt'), kolTanggal)) {
          const rng = sh.getRange(lama.row, 1, 1, nCol);
          rng.setNumberFormat('@');
          rng.setValues([values]);
        }
      } else {
        tambahan.push(values);
      }
    });
    Object.keys(periodeRows)
      .filter(id => !dipakai[id])
      .map(id => periodeRows[id].row)
      .sort((a, b) => b - a)
      .forEach(r => { if (r > 1 && r <= sh.getLastRow()) sh.deleteRow(r); });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      const butuh = start + tambahan.length - 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      const rng = sh.getRange(start, 1, tambahan.length, nCol);
      rng.setNumberFormat('@');
      rng.setValues(tambahan);
    }
    return {
      success: true,
      kelasId: kelasId,
      tanggal: tanggal,
      jumlahTersimpan: tersimpan,
      kaihList: getKaihRowsMapped_(ss, kelasId)
    };
  });
}

/** DIAGNOSTIK 7KAIH — jalankan dari editor GAS (bukan browser). Pilih ujiKaihBackend → Run. */
function ujiKaihBackend() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombel = getRombelList()[0];
  if (!rombel) { Logger.log('❌ Tidak ada rombel.'); return; }
  const murid = getMuridListMapped_(ss, true).find(m => m.kelasId === rombel.id);
  if (!murid) { Logger.log('❌ Tidak ada murid di rombel ' + rombel.namaKelas); return; }
  const tgl = formatDateYMD_(new Date());
  const res = saveKaihHarian({
    kelasId: rombel.id,
    tahunAjaran: '2026/2027',
    semester: 'Ganjil',
    tanggal: tgl,
    entries: { [murid.id]: { k: [1,1,0,'','','',''], catatan: 'TEST UJI' } }
  });
  Logger.log('✅ SAVE OK → jumlahTersimpan: ' + res.jumlahTersimpan);
  const baca = getKaihRowsMapped_(ss, rombel.id).filter(r => r.tanggal === tgl);
  Logger.log('📖 BACA ULANG (' + baca.length + ' baris): ' + JSON.stringify(baca));
}

/* ================= PENGORGANISASIAN (M5.1) — pola ANGULA ================= */
function getDefaultMingguEfektif(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const rm = getRombelList().find(r => r.id === kelasId) || {};
  const t = String(rm.tingkat || '').trim().toUpperCase();
  const js = String(rm.jenisSekolah || settings.JenisSekolah || '').trim().toLowerCase();
  const isSLB = js.indexOf('luar biasa') !== -1 || js.indexOf('slb') !== -1;
  const isKelasAkhir = (t === 'VI' || t === '6' || t === 'IX' || t === '9' || t === 'XII' || t === '12');
  const isTingkatAtas = (
    t === 'VII' || t === '7' || t === 'VIII' || t === '8' || t === 'IX' || t === '9' ||
    t === 'X' || t === '10' || t === 'XI' || t === '11' || t === 'XII' || t === '12'
  );
  const mingguSem1 = 20;
  const mingguSem2 = isKelasAkhir ? 12 : 16;
  const intraSem1 = (isSLB && isTingkatAtas) ? 15 : mingguSem1;
  const intraSem2 = (isSLB && isTingkatAtas) ? (isKelasAkhir ? 9 : 12) : mingguSem2;
  return { mingguSem1: mingguSem1, mingguSem2: mingguSem2, intraSem1: intraSem1, intraSem2: intraSem2 };
}

/** Array aman untuk JSON matriks/ekskul (schema corrupt / bukan array -> []). */
function _orgJsonArray_(raw) {
  const v = parseJsonSafe_(raw, []);
  return Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && !Array.isArray(x)) : [];
}

/** Mapping satu baris Pengorganisasian; JSON hanya di-parse bila diminta (hemat payload load awal). */
function _orgMapRow_(r, opts) {
  const o = opts || {};
  const wantData = o.data !== false;
  const wantMatrix = wantData && o.matrix !== false;
  const wantEkskul = wantData && o.ekskul !== false;
  const row = {
    id: String((r && r.ID) || ''),
    kelasId: String((r && r.KelasID) || ''),
    tahunAjaran: _normTAStr_(r && r.TahunAjaran) || String((r && r.TahunAjaran) || '').trim(),
    mingguSem1: _numOr_(r && r.MingguSem1, 20),
    mingguSem2: _numOr_(r && r.MingguSem2, 16),
    intraSem1: _numOr_(r && r.IntraSem1, 20),
    intraSem2: _numOr_(r && r.IntraSem2, 16),
    catatan: String((r && r.Catatan) || ''),
    updatedAt: String((r && r.UpdatedAt) || '')
  };
  if (wantMatrix) row.matrixRows = _orgJsonArray_(r && r.MatrixJson);
  if (wantEkskul) row.ekskulRows = _orgJsonArray_(r && r.EkskulJson);
  return row;
}

function getPengorganisasianListMapped_(ss, opts) {
  return _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN)).map(r => _orgMapRow_(r, opts));
}

function getPengorganisasianIndex_(ss) {
  return getPengorganisasianListMapped_(ss, { data: false });
}

/** Entry lengkap satu (rombel + TA) - lazy load untuk frontend Pengorganisasian. */
function getPengorganisasianEntry(kelasId, tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const kid = String(kelasId || '').trim();
  const ta = _normTAStr_(tahunAjaran) || String(tahunAjaran || '').trim();
  if (!kid || !ta) return null;
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN));
  const r = rows.find(x => String(x.KelasID || '').trim() === kid &&
    (_normTAStr_(x.TahunAjaran) || String(x.TahunAjaran || '').trim()) === ta);
  return r ? _orgMapRow_(r) : null;
}

function getPengorganisasianData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: getRombelList(),
    kurikulerItems: getKurikulerItemsMapped_(ss),
    mapelKelompok: getMapelKelompokLangsung_(ss),
    // Compact index saja; matriks/ekskul diambil lazy via getPengorganisasianEntry(kelasId, TA).
    savedList: getPengorganisasianIndex_(ss)
  };
}

function savePengorganisasian(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const headers = [
      'ID', 'KelasID', 'TahunAjaran', 'MingguSem1', 'MingguSem2',
      'IntraSem1', 'IntraSem2', 'MatrixJson', 'EkskulJson', 'Catatan', 'UpdatedAt', 'SekolahID'
    ];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PENGORGANISASIAN, headers);
    _ensureSheetHeaders_(sh, headers, headers);
    const list = getPengorganisasianIndex_(ss);

    const kelasId = String(p.kelasId || '').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const rombel = getRombelList().find(r => String(r.id) === kelasId);
    if (!rombel) throw new Error('Rombel tidak ditemukan.');

    const tahunAjaran = _normTAStr_(p.tahunAjaran);
    if (!tahunAjaran) throw new Error('Format Tahun Ajaran tidak valid. Gunakan YYYY/YYYY, contoh 2026/2027.');

    const numInt = (v, label, min, max) => {
      const n = Number(v);
      if (!isFinite(n) || Math.floor(n) !== n) throw new Error(label + ' harus berupa bilangan bulat.');
      if (n < min || n > max) throw new Error(label + ' harus antara ' + min + ' dan ' + max + '.');
      return n;
    };
    const mingguSem1 = numInt(p.mingguSem1, 'Minggu Efektif Semester 1', 1, 20);
    const mingguSem2 = numInt(p.mingguSem2, 'Minggu Efektif Semester 2', 1, 20);
    const intraSem1 = numInt(p.intraSem1, 'Minggu Intra Semester 1', 1, mingguSem1);
    const intraSem2 = numInt(p.intraSem2, 'Minggu Intra Semester 2', 1, mingguSem2);

    if (!Array.isArray(p.matrixRows)) throw new Error('Data matriks JP tidak valid.');
    if (p.matrixRows.length > 500) throw new Error('Jumlah baris matriks melebihi batas.');
    const matrixRows = p.matrixRows.map((r, idx) => {
      if (!r || typeof r !== 'object' || Array.isArray(r)) throw new Error('Baris matriks ke-' + (idx + 1) + ' tidak valid.');
      const nama = String(r.nama || '').trim();
      if (!nama) throw new Error('Baris matriks ke-' + (idx + 1) + ' belum memiliki nama mapel.');
      const nonNeg = (v, label) => {
        const n = Number(v === undefined || v === null || v === '' ? 0 : v);
        if (!isFinite(n) || n < 0) throw new Error(label + ' pada baris "' + nama + '" tidak valid.');
        return Math.round(n);
      };
      const weekArr = (arr, label) => {
        if (arr === undefined || arr === null) return Array(20).fill(0);
        if (!Array.isArray(arr)) throw new Error('Sebaran ' + label + ' pada baris "' + nama + '" tidak valid.');
        if (arr.length > 20) throw new Error('Sebaran ' + label + ' pada baris "' + nama + '" melebihi 20 minggu.');
        const out = Array(20).fill(0);
        for (let i = 0; i < 20; i++) out[i] = nonNeg(arr[i], 'Minggu ke-' + (i + 1) + ' ' + label);
        return out;
      };
      return Object.assign({}, r, {
        kurikulerId: String(r.kurikulerId || '').trim(),
        jenis: String(r.jenis || 'Intrakurikuler'),
        nama: nama,
        kode: String(r.kode || ''),
        jpIntraTahun: nonNeg(r.jpIntraTahun, 'JP Intra'),
        jpKoTahun: nonNeg(r.jpKoTahun, 'JP Koku'),
        w1: weekArr(r.w1, 'Semester 1'),
        w2: weekArr(r.w2, 'Semester 2')
      });
    });

    if (!Array.isArray(p.ekskulRows)) throw new Error('Data ekstrakurikuler tidak valid.');
    if (p.ekskulRows.length > 200) throw new Error('Jumlah baris ekstrakurikuler melebihi batas.');
    const _orgNormEks_ = v => String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, ' ');
    const eksById = {};
    const eksByName = {};
    getKurikulerItemsMapped_(ss).forEach(it => {
      const kid = String((it && it.id) || '').trim();
      if (!kid) return;
      if (_orgNormEks_(it.jenis) === 'ekstrakurikuler') {
        eksById[kid] = it;
        const nk = _orgNormEks_(it.namaKurikuler);
        if (nk && !eksByName[nk]) eksByName[nk] = it;
      }
    });
    const ekskulRows = p.ekskulRows.map((r, idx) => {
      if (!r || typeof r !== 'object' || Array.isArray(r)) throw new Error('Baris ekstrakurikuler ke-' + (idx + 1) + ' tidak valid.');
      let kid = String(r.kurikulerId || '').trim();
      let nama = String(r.nama || '').trim();
      let kode = String(r.kode || '').trim();
      if (!nama) throw new Error('Baris ekstrakurikuler ke-' + (idx + 1) + ' belum memiliki nama.');
      const nk0 = _orgNormEks_(nama);
      let master = kid ? eksById[kid] : (nk0 ? eksByName[nk0] : null);
      if (kid && !master) {
        throw new Error('Ekstrakurikuler "' + nama + '" tidak ditemukan di Data Kurikuler. Pilih ulang atau hapus barisnya.');
      }
      if (master) {
        kid = String(master.id || '').trim();
        const mn = String(master.namaKurikuler || '').trim();
        if (mn) nama = mn;
        kode = String(master.kode || '').trim();
      }
      return {
        kurikulerId: kid,
        nama: nama,
        kode: kode,
        pembina: String(r.pembina || '').trim(),
        jadwal: String(r.jadwal || '').trim(),
        catatan: String(r.catatan || '').trim()
      };
    });
    const seenEkskul = {};
    const seenEkskulName = {};
    ekskulRows.forEach(r => {
      if (r.kurikulerId) {
        if (seenEkskul[r.kurikulerId]) throw new Error('Ekstrakurikuler "' + r.nama + '" dipilih lebih dari satu kali.');
        seenEkskul[r.kurikulerId] = true;
      }
      const nk = _orgNormEks_(r.nama);
      if (nk) {
        if (seenEkskulName[nk]) throw new Error('Ekstrakurikuler "' + r.nama + '" muncul lebih dari satu kali.');
        seenEkskulName[nk] = true;
      }
    });

    const existingIdx = list.findIndex(x => x.kelasId === kelasId && x.tahunAjaran === tahunAjaran);
    let id = existingIdx >= 0 ? String(list[existingIdx].id || '').trim() : '';
    if (!id) {
      do {
        id = 'ORG-' + Date.now() + '-' + String(Utilities.getUuid() || Math.random().toString(36).slice(2)).slice(0, 8);
      } while (list.some(x => String(x.id) === id));
    }
    const rowObj = {
      ID: id,
      KelasID: kelasId,
      TahunAjaran: tahunAjaran,
      SekolahID: _sekolahAktif_(ss),
      MingguSem1: mingguSem1,
      MingguSem2: mingguSem2,
      IntraSem1: intraSem1,
      IntraSem2: intraSem2,
      MatrixJson: JSON.stringify(matrixRows),
      EkskulJson: JSON.stringify(ekskulRows),
      Catatan: String(p.catatan || '').trim(),
      UpdatedAt: new Date().toISOString()
    };

    const rowNo = _findRowById_(sh, id);
    if (rowNo > 1) {
      _writeRowObjByHeader_(sh, rowNo, rowObj, headers);
    } else {
      _writeRowObjByHeader_(sh, 0, rowObj, headers);
    }

    return {
      success: true,
      id: id,
      kelasId: kelasId,
      tahunAjaran: tahunAjaran,
      updatedAt: rowObj.UpdatedAt
    };
  });
}

function kkNorm_(s) {
  return String(s == null ? '' : s).toLowerCase().trim().replace(/\s+/g, ' ');
}

/* ================= PENJADWALAN (M5.2 — port ANGULA) ================= */
/**
 * Data Penjadwalan. Payload dikecilkan: kurikulerItems tidak dikirim (tidak dipakai),
 * dan konteks (orgList + jadwalList) difilter per kelas/TA bila parameter diberikan.
 */
function getPenjadwalanData(kelasId, tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const rombelList = getRombelList();
  const kidReq = String(kelasId || '').trim();
  const kid = (kidReq && rombelList.some(r => String(r.id) === kidReq)) ? kidReq : '';
  const ta = _normTAStr_(tahunAjaran) || String(tahunAjaran || '').trim();
  let orgList = [];
  if (kid) {
    const orgRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN)).filter(r =>
      String(r.KelasID || '').trim() === kid &&
      (!ta || (_normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim()) === ta));
    orgList = orgRows.map(r => _orgMapRow_(r, { ekskul: false }));
  }
  const jadwalList = kid
    ? getPenjadwalanListMapped_(ss, { kelasId: kid, tahunAjaran: ta })
    : [];
  return {
    success: true,
    konteksKelasId: kid,
    settings: getSettingsMap_(ss),
    rombelList: rombelList,
    mapelKelompok: getMapelKelompokLangsung_(ss),
    orgList: orgList,
    jadwalList: jadwalList
  };
}

/** Upsert jadwal per (rombel + TA + semester + pola). Wajib ada Pengorganisasian rombel+TA. */
function savePenjadwalan(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const headers = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'PolaJadwal', 'ConfigJson', 'GridJson', 'UpdatedAt', 'SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PENJADWALAN, headers);
    _ensureSheetHeaders_(sh, headers, headers);

    const kelasId = String(p.kelasId || '').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    if (!getRombelList().some(r => String(r.id) === kelasId)) throw new Error('Rombel tidak ditemukan.');

    const tahunAjaran = _normTAStr_(p.tahunAjaran);
    if (!tahunAjaran) throw new Error('Format Tahun Ajaran tidak valid. Gunakan YYYY/YYYY, contoh 2026/2027.');

    const smtRaw = String(p.semester || '').trim().toLowerCase();
    const semester = smtRaw === 'ganjil' ? 'Ganjil' : (smtRaw === 'genap' ? 'Genap' : '');
    if (!semester) throw new Error('Semester harus Ganjil atau Genap.');
    const polaRaw = String(p.polaJadwal || '').trim().toUpperCase();
    const pola = polaRaw === 'POLA_2' ? 'POLA_2' : (polaRaw === 'POLA_1' ? 'POLA_1' : '');
    if (!pola) throw new Error('Pola jadwal tidak valid (POLA_1/POLA_2).');

    if (!p.config || typeof p.config !== 'object' || Array.isArray(p.config)) throw new Error('Konfigurasi jadwal tidak valid.');
    if (!p.grid || typeof p.grid !== 'object' || Array.isArray(p.grid)) throw new Error('Data grid jadwal tidak valid.');
    const gridClean = _jdwSanitizeGrid_(p.grid);

    // Kontrak relasi: Jadwal terikat ke Pengorganisasian (sumber target JP/minggu).
    const orgRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PENGORGANISASIAN));
    const org = orgRows.find(x => String(x.KelasID || '').trim() === kelasId &&
      (_normTAStr_(x.TahunAjaran) || String(x.TahunAjaran || '').trim()) === tahunAjaran);
    if (!org) {
      throw new Error('Pengorganisasian rombel ini untuk TA ' + tahunAjaran + ' belum dibuat. Buka menu Pengorganisasian terlebih dahulu.');
    }
    if (!_orgJsonArray_(org.MatrixJson).length) {
      throw new Error('Pengorganisasian rombel ini belum memiliki baris mapel. Lengkapi & simpan Pengorganisasian terlebih dahulu.');
    }

    const config = _jdwSanitizeConfig_(p.config);
    config.sourceOrgId = String(org.ID || '').trim();
    config.sourceOrgUpdatedAt = String(org.UpdatedAt || '');
    if (!config.sourceTargetSig) delete config.sourceTargetSig;

    const cfgJson = JSON.stringify(config);
    const gridJson = JSON.stringify(gridClean);
    if (cfgJson.length > 49000) throw new Error('Konfigurasi jadwal terlalu besar untuk disimpan.');
    if (gridJson.length > 49000) throw new Error('Data grid jadwal terlalu besar untuk disimpan.');

    const rawRows = readSheetObjects_(ss, SHEET_NAMES.PENJADWALAN);
    const usedIds = {};
    rawRows.forEach(r => { const rid = String(r.ID || '').trim(); if (rid) usedIds[rid] = true; });

    // Cari semua baris fisik untuk kunci (kelas+TA+semester+pola). Baris kanonik =
    // UpdatedAt terbaru (seri: baris lebih bawah), selaras dengan getPenjadwalanListMapped_.
    // Duplikat dibersihkan setelah baris kanonik ditulis.
    const lastRow = sh.getLastRow();
    const nCol = Math.max(1, sh.getLastColumn());
    const hdr = sh.getRange(1, 1, 1, nCol).getValues()[0].map(v => String(v == null ? '' : v).trim());
    const iId = hdr.indexOf('ID'), iKelas = hdr.indexOf('KelasID'), iTa = hdr.indexOf('TahunAjaran'),
      iSem = hdr.indexOf('Semester'), iPola = hdr.indexOf('PolaJadwal'), iUpd = hdr.indexOf('UpdatedAt');
    const rowsPhys = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, nCol).getValues() : [];
    let canonRow = -1, canonUpd = '', canonId = '';
    const dupRows = [];
    rowsPhys.forEach((row, ri) => {
      if (String(row[iKelas] == null ? '' : row[iKelas]).trim() !== kelasId) return;
      const rTa = _normTAStr_(row[iTa]) || String(row[iTa] == null ? '' : row[iTa]).trim();
      if (rTa !== tahunAjaran) return;
      if (_jdwNormSemester_(row[iSem]) !== semester) return;
      if (_jdwNormPola_(row[iPola]) !== pola) return;
      const rowNo = ri + 2;
      const rid = String(iId >= 0 && row[iId] != null ? row[iId] : '').trim();
      const upd = String(iUpd >= 0 && row[iUpd] != null ? row[iUpd] : '').trim();
      if (canonRow < 0 || upd >= canonUpd) {
        canonRow = rowNo;
        canonUpd = upd;
        canonId = rid;
      }
      dupRows.push(rowNo);
    });

    let id = canonId;
    if (!id) {
      const base = 'JDW-' + Date.now();
      id = base;
      let n = 1;
      while (usedIds[id]) id = base + '-' + (n++);
    }
    const rowObj = {
      ID: id, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester, PolaJadwal: pola,
      SekolahID: _sekolahAktif_(ss),
      ConfigJson: cfgJson,
      GridJson: gridJson,
      UpdatedAt: new Date().toISOString()
    };
    _writeRowObjByHeader_(sh, canonRow > 1 ? canonRow : 0, rowObj, headers);
    dupRows.filter(r => r !== canonRow).sort((a, b) => b - a).forEach(r => sh.deleteRow(r));
    if (typeof _dashCacheClear_ === 'function') _dashCacheClear_();
    return {
      success: true, id: id,
      jadwalList: getPenjadwalanListMapped_(ss, { kelasId: kelasId, tahunAjaran: tahunAjaran })
    };
  });
}

/** Idempoten: hapus SEMUA baris Sumber=Sistem, lalu tulis ulang fresh. Aman diklik berulang. */
function isiUlangDatabaseMapelFresh() {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, ['ID','NamaMapel','Kategori','Sumber']);
    const last = sh.getLastRow();
    if (last > 1) {
      const rows = sh.getRange(2, 1, last - 1, 4).getValues();
      for (let i = rows.length; i >= 1; i--) {
        if (String(rows[i - 1][3] || '').trim().toLowerCase() === 'sistem') sh.deleteRow(i + 1);
      }
    }
    const fresh = getDefaultMapelList_().map((nama, i) => {
      const isML  = /muatan lokal|keminangkabauan/i.test(nama);
      const isKtr = /kelompok keterampilan/i.test(nama);
      const isPem = /peminatan|kelompok mipa|kelompok ips|kelompok bahasa/i.test(nama);
      const isKhs = /program kebutuhan khusus|pengembangan (orientasi|komunikasi|diri)/i.test(nama);
      const kategori = isML ? 'Muatan Lokal' : isKtr ? 'Pilihan Keterampilan SLB' : isPem ? 'Peminatan SMA' : isKhs ? 'Kebutuhan Khusus' : 'Standar';
      return ['MP-FR-' + String(i + 1).padStart(3, '0'), String(nama).replace(/\s+/g, ' ').trim(), kategori, 'Sistem'];
    });
    if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);
    Logger.log('Selesai: ' + fresh.length + ' mapel fresh ditulis ke MasterMapel.');
    return fresh.length;
  });
}

/** Dibungkus dengan lock + kembalikan jumlah, aman dipanggil dari UI aplikasi (google.script.run = akun pengguna). */
function isiUlangDatabaseMapelDariApp() {
  return _withLock_(function() {
    isiUlangDatabaseMapelFresh();
    const ss = _getSpreadsheet_();
    const sh = ss.getSheetByName(SHEET_NAMES.MASTER_MAPEL);
    return { success: true, jumlah: sh ? Math.max(sh.getLastRow() - 1, 0) : 0 };
  });
}

/* ================= R3 PENILAIAN — MAPEL PER MURID ================= */

const NILAI_HEADERS_INTRA_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID', 'KurikulerID',
  'KKTP', 'NilaiTPJson', 'STS', 'SAS', 'DeskripsiTP', 'NilaiMapel', 'DeskripsiMapel', 'UpdatedAt',
  'SekolahID'
];

function getNilaiIntraRows_(ss, kelasId, tahunAjaran, semester) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_));
  const taN = _normStr_(tahunAjaran || '');
  const smN = _normStr_(semester || '');
  return rows.filter(r => {
    if (kelasId && String(r.KelasID || '') !== String(kelasId)) return false;
    if (taN && _normStr_(r.TahunAjaran || '') !== taN) return false;
    if (smN && _normStr_(r.Semester || '') !== smN) return false;
    return true;
  });
}

/** Baca kolom Kelompok LANGSUNG dari sheet Kurikuler (tidak bergantung mapper). */
function getMapelKelompokLangsung_(ss) {
  const out = [];
  try {
    const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
    if (!shK || shK.getLastRow() < 2) return out;
    const hK = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const c = n => hK.indexOf(n);
    const iId = c('ID'), iNm = c('NamaKurikuler'), iKd = c('Kode'), iJn = c('Jenis'),
          iFl = c('Fase'), iTg = c('Tingkat'), iRb = c('RombelTerkait'), iKk = c('Kelompok'),
          iSid = c('SekolahID');
    if (iId === -1 || iKk === -1) return out;
    const aktif = _sekolahAktif_(ss);
    shK.getRange(2, 1, shK.getLastRow() - 1, shK.getLastColumn()).getValues().forEach(r => {
      const sid = iSid >= 0 ? String(r[iSid] || '').trim() : '';
      if (sid && sid !== aktif) return;
      const kel = String(r[iKk] || '').trim().toUpperCase();
      if (!kel) return;
      out.push({
        id: String(r[iId] || ''), namaKurikuler: String(r[iNm] || ''), kode: String(r[iKd] || ''),
        jenis: String(r[iJn] || 'Intrakurikuler'), fase: String(r[iFl] || ''), tingkat: String(r[iTg] || ''),
        rombelTerkait: String(r[iRb] || ''), kelompok: kel
      });
    });
  } catch (e) { Logger.log('⚠ getMapelKelompokLangsung_: ' + e.message); }
  return out;
}

/** Daftar mapel untuk rombel: reguler (Kurikuler) + khusus (dari baris nilai) + flag isPilihan. */
function getMapelTersediaUntukRombel(kelasId) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const rombelList = getRombelList();
    const rm = rombelList.find(r => r.id === kelasId);
    if (!rm) return { reguler: [], khusus: [], semua: [] };
    const kurikulerItems = getKurikulerItemsMapped_(ss, rombelList);
    const reguler = kurikulerItems.filter(it => {
      if (_normStr_(it.jenis) !== 'intrakurikuler') return false;
      const rt = _normStr_(it.rombelTerkait);
      const kelasNorm = _normStr_(rm.namaKelas);
      const idNorm = _normStr_(rm.id);
      const rombelOk = !it.rombelTerkait || rt.indexOf(kelasNorm) !== -1 || rt.indexOf(idNorm) !== -1;
      const tingkatOk = !it.tingkat || _normStr_(it.tingkat) === _normStr_(rm.tingkat);
      const faseOk = !it.fase || _normStr_(it.fase) === _normStr_(rm.fase);
      return rombelOk && (tingkatOk || faseOk);
    });
    const nilaiRows = getNilaiIntraRows_(ss, kelasId, '', '');
    const khususMap = {};
    nilaiRows.forEach(r => {
      if (String(r.KelasID || '') !== String(kelasId)) return;
      const kid = String(r.KurikulerID || '');
      if (!kid || reguler.some(m => m.id === kid)) return;
      if (!khususMap[kid]) {
        const found = kurikulerItems.find(m => m.id === kid);
        khususMap[kid] = found ? {
          id: found.id, namaKurikuler: found.namaKurikuler, kode: found.kode,
          jenis: found.jenis, alokasiIntra: found.alokasiIntra, alokasiKoku: found.alokasiKoku,
          kktp: found.kktp, rombelTerkait: found.rombelTerkait, isKhusus: true
        } : {
          id: kid, namaKurikuler: 'Mapel Khusus #' + kid.slice(-6),
          kode: '', jenis: 'Intrakurikuler', alokasiIntra: 0, alokasiKoku: 0,
          kktp: '', rombelTerkait: '', isKhusus: true
        };
      }
    });
    const khusus = Object.values(khususMap);
    const semua = reguler.concat(khusus).map(m => {
      const nama = _normStr_(m.namaKurikuler);
      const isPilihan = /agama|seni|keterampilan|muatan lokal|mulok|pilihan|khusus/i.test(nama);
      return Object.assign({}, m, { isPilihan: isPilihan });
    });
    return { reguler: reguler, khusus: khusus, semua: semua };
  });
}

/** Daftar mapel Intrakurikuler untuk satu FASE (Perencanaan fase-based, tanpa rombel). */
function getMapelTersediaUntukFase(fase) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const f = String(fase || '').trim().toUpperCase();
  const items = getKurikulerItemsMapped_(ss, getRombelList());
  const kelBy = {}; getMapelKelompokLangsung_(ss).forEach(k => { kelBy[k.id] = k.kelompok; });
  return items.filter(it => {
    if (_normStr_(it.jenis) !== 'intrakurikuler') return false;
    const itF = String(it.fase || '').trim().toUpperCase();
    return !f || !itF || itF === f;
  }).map(m => Object.assign({}, m, {
    kelompok: kelBy[m.id] || '',
    isPilihan: /agama|seni|keterampilan|muatan lokal|mulok|pilihan|khusus/i.test(String(m.namaKurikuler || ''))
  }));
}

/** Batch assign mapel ke semua murid aktif di rombel (baris baru hanya yang belum ada). */
function batchAssignMapelKeMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const kurikulerIds = Array.isArray(payload.kurikulerIds) ? payload.kurikulerIds : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    if (!kurikulerIds.length) throw new Error('Tidak ada mapel yang dipilih.');
    const muridList = getMuridListMapped_(ss, true).filter(m =>
      String(m.kelasId) === kelasId && (m.statusMurid || 'Aktif') === 'Aktif'
    );
    if (!muridList.length) throw new Error('Tidak ada murid aktif di rombel ini.');
    const existing = getNilaiIntraRows_(ss, kelasId, tahunAjaran, semester);
    const existingMap = {};
    existing.forEach(r => { existingMap[r.muridId + '|' + r.kurikulerId] = true; });
    const reqHeaders = NILAI_HEADERS_INTRA_;
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_INTRA, reqHeaders);
    const headers = _ensureSheetHeaders_(sh, reqHeaders, reqHeaders);
    const sekolahAktif = _sekolahAktif_(ss);
    const nowIso = new Date().toISOString();
    const tambahan = [];
    let count = 0;
    muridList.forEach(m => {
      kurikulerIds.forEach(kid => {
        const key = m.id + '|' + kid;
        if (existingMap[key]) return;
        const rowObj = {
          ID: ['N', 'intra', kelasId, tahunAjaran, semester, kid, m.id].join('|'),
          KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
          MuridID: m.id, KurikulerID: kid, KKTP: '', NilaiTPJson: '{}',
          STS: '', SAS: '', DeskripsiTP: '', NilaiMapel: '', DeskripsiMapel: '', UpdatedAt: nowIso,
          SekolahID: sekolahAktif
        };
        tambahan.push(headers.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h]))));
        count++;
      });
    });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      const butuh = start + tambahan.length - 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      const rng = sh.getRange(start, 1, tambahan.length, headers.length);
      rng.setNumberFormat('@');
      rng.setValues(tambahan);
    }
    return { success: true, count: count, muridCount: muridList.length, mapelCount: kurikulerIds.length };
  });
}

/** Hapus assignment mapel dari murid (tolak jika sudah ada nilai). */
function unassignMapelDariMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const muridId = String(payload.muridId || '').trim();
    const kurikulerId = String(payload.kurikulerId || '').trim();
    if (!kelasId || !muridId || !kurikulerId) throw new Error('Parameter tidak lengkap.');
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_);
    const hdrs = _ensureSheetHeaders_(sh, NILAI_HEADERS_INTRA_, NILAI_HEADERS_INTRA_);
    const lastRow = sh.getLastRow();
    if (lastRow < 2) return { success: true, deleted: false };
    const nCol = hdrs.length;
    const col = name => hdrs.indexOf(name);
    const aktif = _sekolahAktif_(ss);
    const allData = sh.getRange(2, 1, lastRow - 1, nCol).getValues();
    let targetRowIdx = -1;
    allData.forEach((row, i) => {
      if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
      const sid = col('SekolahID') >= 0 ? String(row[col('SekolahID')] || '').trim() : '';
      if (sid && sid !== aktif) return;
      if (String(row[col('KelasID')]) !== kelasId) return;
      if (_normStr_(String(row[col('TahunAjaran')])) !== _normStr_(tahunAjaran)) return;
      if (_normStr_(String(row[col('Semester')])) !== _normStr_(semester)) return;
      if (String(row[col('MuridID')]) !== muridId) return;
      if (String(row[col('KurikulerID')]) !== kurikulerId) return;
      targetRowIdx = i;
    });
    if (targetRowIdx < 0) return { success: true, deleted: false };
    const row = allData[targetRowIdx];
    const sts = row[col('STS')];
    const sas = row[col('SAS')];
    const nilaiMapel = row[col('NilaiMapel')];
    const tpJson = row[col('NilaiTPJson')];
    let tpAda = false;
    try { tpAda = Object.keys(JSON.parse(tpJson || '{}')).length > 0; } catch (e) { /* JSON TP kosong/rusak: anggap belum ada TP */ }
    if (sts !== '' || sas !== '' || nilaiMapel !== '' || tpAda) {
      throw new Error('Mapel ini sudah memiliki nilai. Hapus manual dari menu Nilai Intrakurikuler.');
    }
    sh.deleteRow(targetRowIdx + 2);
    return { success: true, deleted: true };
  });
}

/** Save nilai intrakurikuler. Kunci unik: ID = N|intra|kelasId|TA|semester|kurikulerId|muridId.
 *  Upsert via kecocokan ID (kolom A) — tidak pernah duplikat baris. */
function saveNilaiIntraV2(payload) {
  const kurikulerId = String((payload && payload.kurikulerId) || '').trim();
  if (!kurikulerId) throw new Error('Mata pelajaran belum dipilih.');
  const kelasId = String(payload.kelasId || '').trim();
  const tahunAjaran = String(payload.tahunAjaran || '').trim();
  const semester = String(payload.semester || 'Ganjil').trim();
  const muridId = String(payload.muridId || '').trim();
  if (!kelasId || !muridId) throw new Error('Rombel/murid belum dipilih.');
  const idUnik = ['N', 'intra', kelasId, tahunAjaran, semester, kurikulerId, muridId].join('|');
  const angka = v => {
    if (v === '' || v === null || v === undefined) return '';
    const n = Number(String(v).replace(',', '.'));
    return (isNaN(n) || n < 0 || n > 100) ? '' : Math.round(n * 100) / 100;
  };
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const reqHeaders = NILAI_HEADERS_INTRA_;
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_INTRA, reqHeaders);
    const headers = _ensureSheetHeaders_(sh, reqHeaders, reqHeaders);
    const aktif = _sekolahAktif_(ss);
    const col = n => headers.indexOf(n);
    const tp = {};
    Object.keys(payload.tp || {}).forEach(k => { const n = angka(payload.tp[k]); if (n !== '') tp[k] = n; });
    const data = {
      KKTP: angka(payload.kktp),
      NilaiTPJson: JSON.stringify(tp),
      STS: angka(payload.sts),
      SAS: angka(payload.sas),
      DeskripsiTP: String(payload.deskripsiTP || '').trim().slice(0, 2000),
      NilaiMapel: angka(payload.nilaiMapel),
      DeskripsiMapel: String(payload.deskripsiMapel || '').trim().slice(0, 2000),
      UpdatedAt: new Date().toISOString()
    };
    const kosong = !Object.keys(tp).length && data.STS === '' && data.SAS === '' && !data.DeskripsiTP &&
                   data.NilaiMapel === '' && !data.DeskripsiMapel && data.KKTP === '';
    // Cari baris via kolom ID — bukan indeks kolom data yang rawan bergeser
    const lastRow = sh.getLastRow();
    let targetRow = -1; let existingSid = '';
    if (lastRow > 1) {
      const rows = sh.getRange(2, 1, lastRow - 1, headers.length).getValues();
      const iId = col('ID'), iSid = col('SekolahID');
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i][iId]) !== idUnik) continue;
        const sid = iSid >= 0 ? String(rows[i][iSid] || '').trim() : '';
        if (sid && sid !== aktif) continue;
        targetRow = i + 2; existingSid = sid; break;
      }
    }
    if (kosong) {
      if (targetRow > 0) sh.deleteRow(targetRow);
      return { success: true, id: idUnik, tersimpan: false };
    }
    const rowObj = Object.assign({
      ID: idUnik, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester,
      MuridID: muridId, KurikulerID: kurikulerId
    }, data, { SekolahID: existingSid || aktif });
    const values = headers.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
    if (targetRow > 0) {
      const rng = sh.getRange(targetRow, 1, 1, headers.length);
      rng.setNumberFormat('@'); rng.setValues([values]);
    } else {
      sh.appendRow(values);
    }
    return { success: true, id: idUnik, tersimpan: true };
  });
}

/** Sekali-jalan: pastikan 3 sheet Penilaian terbentuk dengan header lengkap. Aman dijalankan berulang. */
function siapkanSheetPenilaian() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  _getOrCreateSheet_(ss, 'NilaiIntrakurikuler', NILAI_HEADERS_INTRA_);
  _getOrCreateSheet_(ss, 'NilaiKokurikuler', ['ID','KelasID','TahunAjaran','Semester','MuridID','CapaianJson','UpdatedAt','SekolahID']);
  _getOrCreateSheet_(ss, 'NilaiEkstrakurikuler', ['ID','KelasID','TahunAjaran','Semester','MuridID','NilaiJson','UpdatedAt','SekolahID']);
  Logger.log('OK: 3 sheet Penilaian siap.');
}

/* ---------- R3 PENILAIAN: agregator read + save Koku/Ekskul (v5.3.2) ---------- */

function readNilaiIntraV2Rows_(ss, kelasId) {
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_));
  return rows.filter(r => String(r.KelasID || '') === String(kelasId)).map(r => ({
    id: r.ID, kelasId: r.KelasID, tahunAjaran: r.TahunAjaran, semester: r.Semester,
    muridId: r.MuridID, kurikulerId: r.KurikulerID, kktp: r.KKTP,
    tp: parseJsonSafe_(r.NilaiTPJson, {}),
    sts: r.STS, sas: r.SAS, deskripsiTP: r.DeskripsiTP,
    nilaiMapel: r.NilaiMapel, deskripsiMapel: r.DeskripsiMapel, updatedAt: r.UpdatedAt
  }));
}
function readNilaiKokuRows_(ss, kelasId) {
  const headers = ['ID','KelasID','TahunAjaran','Semester','MuridID','CapaianJson','UpdatedAt','SekolahID'];
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_KOKU, headers));
  return rows.filter(r => String(r.KelasID || '') === String(kelasId)).map(r => ({
    id: r.ID, kelasId: r.KelasID, tahunAjaran: r.TahunAjaran, semester: r.Semester,
    muridId: r.MuridID, capaian: parseJsonSafe_(r.CapaianJson, {}), updatedAt: r.UpdatedAt
  }));
}
function readNilaiEkskulRows_(ss, kelasId) {
  const headers = ['ID','KelasID','TahunAjaran','Semester','MuridID','NilaiJson','UpdatedAt','SekolahID'];
  const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_EKSKUL, headers));
  return rows.filter(r => String(r.KelasID || '') === String(kelasId)).map(r => ({
    id: r.ID, kelasId: r.KelasID, tahunAjaran: r.TahunAjaran, semester: r.Semester,
    muridId: r.MuridID, nilai: parseJsonSafe_(r.NilaiJson, {}), updatedAt: r.UpdatedAt
  }));
}

/** Aggregator frontend Penilaian: kurikulum (via kelengkapan) + nilai 3 sheet (parsed) + mapel tersedia. */
function getPenilaianData(kelasId) {
  const ss = _getSpreadsheet_();
  const kelasIdN = String(kelasId || '').trim();
  const kk = getKelengkapanKurikulerData();
  const rombelList = kk.rombelList || [];
  const settings = kk.settings || {};
  // v5.9.31: bila kelasId kosong/tidak valid, pilih rombel aktif/default (selaras pilihKelasPrioritas_).
  let kid = kelasIdN;
  if (!rombelList.some(r => r.id === kid)) {
    const ka = String(settings.KelasAktif || '').trim();
    const t = ka ? rombelList.find(r => r.namaKelas === ka) : null;
    kid = t ? t.id : (rombelList.length ? rombelList[0].id : '');
  }
  const byKelas = arr => (arr || []).filter(x => String(x.kelasId || '') === kid);
  const ta = String(settings.TahunAjaranAktif || '').trim();
  const sem = String(settings.SemesterAktif || 'Ganjil').trim();
  const aktif = _sekolahAktif_(ss);
  const enrMap = {};
  try {
    const shEnr = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
    if (shEnr && shEnr.getLastRow() > 1) {
      const eHeaders = shEnr.getRange(1, 1, 1, shEnr.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      shEnr.getRange(2, 1, shEnr.getLastRow() - 1, eHeaders.length).getValues().forEach(r => {
        const o = {}; eHeaders.forEach((h, i) => { o[h] = r[i]; });
        const sid = String(o.SekolahID || '').trim();
        if (sid && sid !== aktif) return;
        if (String(o.KelasID || '') !== kid) return;
        if (String(o.TahunAjaran || '') !== ta) return;
        if (String(o.Semester || '') !== sem) return;
        const mid = String(o.MuridID || '');
        if (!mid) return;
        if (!enrMap[mid]) enrMap[mid] = [];
        enrMap[mid].push(String(o.KurikulerID || ''));
      });
    }
  } catch (e) { Logger.log('⚠ getPenilaianData enrollment: ' + e.message); }
  const kkInfo = getKKTPIntervalInfo_(ss);
  return {
    success: true,
    kelasId: kid,
    settings: kk.settings || {},
    rombelList: rombelList,
    kurikulerItems: kk.kurikulerItems || [],
    tpList: byKelas(kk.tpList),
    dplList: byKelas(kk.dplList),
    ekskulKompList: byKelas(kk.ekskulKompList),
    muridList: getMuridListMapped_(ss, true, rombelList),
    nilaiIntra: readNilaiIntraV2Rows_(ss, kid),
    nilaiKoku: readNilaiKokuRows_(ss, kid),
    nilaiEkskul: readNilaiEkskulRows_(ss, kid),
    mapelTersedia: getMapelTersediaUntukRombel(kid),
    enrollment: enrMap,
    kktpSkala: kkInfo.skala,
    kktpOverrides: kkInfo.overrides
  };
}
function getPenilaianDataV2(kelasId) { return getPenilaianData(kelasId); }

/** Save Kelompok (paralel group) per mapel in Kurikuler sheet. */
function saveKelompokMapel(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const items = Array.isArray(payload && payload.items) ? payload.items : [];
    const sh = ss.getSheetByName(SHEET_NAMES.KURIKULER);
    if (!sh || sh.getLastRow() < 2) return { success: true, updated: 0 };
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const idIdx = headers.indexOf('ID');
    const kelIdx = headers.indexOf('Kelompok');
    if (idIdx === -1 || kelIdx === -1) throw new Error('Kolom ID/Kelompok tidak ditemukan.');
    const uaIdx = headers.indexOf('UpdatedAt');
    const sidIdx = headers.indexOf('SekolahID');
    const aktif = _sekolahAktif_(ss);
    const dataRows = sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues();
    const nowIso = new Date().toISOString();
    let updated = 0;
    items.forEach(it => {
      const id = String(it.id || '').trim();
      const kel = String(it.kelompok || '').trim();
      const row = dataRows.findIndex(r => {
        if (String(r[idIdx] || '').trim() !== id) return false;
        const sid = sidIdx >= 0 ? String(r[sidIdx] || '').trim() : '';
        return !sid || sid === aktif;
      });
      if (row === -1) return;
      sh.getRange(row + 2, kelIdx + 1).setValue(kel);
      if (uaIdx >= 0) sh.getRange(row + 2, uaIdx + 1).setValue(nowIso);
      updated++;
    });
    return { success: true, updated: updated };
  });
}

/** Get enrollment + kelompok mapel data for a class/period. */
function getMapelMuridData(kelasId, tahunAjaran, semester) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const kelasIdN = String(kelasId || '').trim();
  const ta = String(tahunAjaran || '').trim();
  const sem = String(semester || 'Ganjil').trim();
  const aktif = _sekolahAktif_(ss);
  const mapelKelompok = getMapelKelompokLangsung_(ss);
  const enrollment = [];
  const sh = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
  if (sh && sh.getLastRow() > 1) {
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues().forEach(r => {
      const o = {}; headers.forEach((h, i) => { o[h] = r[i]; });
      const sid = String(o.SekolahID || '').trim();
      if (sid && sid !== aktif) return;
      if (String(o.KelasID || '') !== kelasIdN) return;
      if (String(o.TahunAjaran || '') !== ta) return;
      if (String(o.Semester || '') !== sem) return;
      enrollment.push({
        id: String(o.ID || ''),
        kelasId: kelasIdN,
        tahunAjaran: ta,
        semester: sem,
        muridId: String(o.MuridID || ''),
        kurikulerId: String(o.KurikulerID || ''),
        kelompok: String(o.Kelompok || ''),
        sumber: String(o.Sumber || ''),
        updatedAt: String(o.UpdatedAt || '')
      });
    });
  }
  const muridList = getMuridListMapped_(ss, true, getRombelList()).filter(m =>
    String(m.kelasId) === kelasIdN && (m.statusMurid || 'Aktif') === 'Aktif')
    .map(m => ({ id: m.id, namaPesertaDidik: m.namaPesertaDidik, agama: m.agama, jenisKebutuhanKhusus: m.jenisKebutuhanKhusus }));
  return { success: true, enrollment: enrollment, mapelKelompok: mapelKelompok, muridList: muridList };
}

/** Upsert enrollment rows for a class/period; delete rows not present in payload. */
function saveMapelMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload && payload.kelasId || '').trim();
    const ta = String(payload && payload.tahunAjaran || '').trim();
    const sem = String(payload && payload.semester || 'Ganjil').trim();
    const rows = Array.isArray(payload && payload.rows) ? payload.rows : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const sekolahId = _sekolahAktif_(ss);
    const required = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID', 'KurikulerID', 'Kelompok', 'Sumber', 'UpdatedAt', 'SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MAPEL_MURID, required);
    const headers = _ensureSheetHeaders_(sh, required, required);
    const col = n => headers.indexOf(n);
    const iKelas = col('KelasID'), iTa = col('TahunAjaran'), iSem = col('Semester'), iMurid = col('MuridID'), iKur = col('KurikulerID');
    const nowIso = new Date().toISOString();
    const existing = {};
    const lastRow0 = sh.getLastRow();
    if (lastRow0 > 1) {
      sh.getRange(2, 1, lastRow0 - 1, headers.length).getValues().forEach((r, i) => {
        if (String(r[iKelas]) !== kelasId || String(r[iTa]) !== ta || String(r[iSem]) !== sem) return;
        existing[String(r[iMurid]) + '|' + String(r[iKur])] = i + 2;
      });
    }
    const incomingKeys = {};
    rows.forEach(row => {
      const muridId = String(row.muridId || '').trim();
      const kurikulerId = String(row.kurikulerId || '').trim();
      if (!muridId || !kurikulerId) return;
      const kelompok = String(row.kelompok || '').trim();
      const sumber = String(row.sumber || 'MANUAL').trim();
      const key = muridId + '|' + kurikulerId;
      incomingKeys[key] = true;
      const rowObj = {
        ID: 'ENR|' + kelasId + '|' + ta + '|' + sem + '|' + muridId + '|' + kurikulerId,
        KelasID: kelasId, TahunAjaran: ta, Semester: sem,
        MuridID: muridId, KurikulerID: kurikulerId,
        Kelompok: kelompok, Sumber: sumber,
        UpdatedAt: nowIso, SekolahID: sekolahId
      };
      if (existing[key]) {
        _writeRowObjByHeader_(sh, existing[key], rowObj, headers);
      } else {
        _writeRowObjByHeader_(sh, 0, rowObj, headers);
      }
    });
    const curLast = sh.getLastRow();
    if (curLast > 1) {
      const toDelete = [];
      sh.getRange(2, 1, curLast - 1, headers.length).getValues().forEach((r, i) => {
        if (String(r[iKelas]) !== kelasId || String(r[iTa]) !== ta || String(r[iSem]) !== sem) return;
        const key = String(r[iMurid]) + '|' + String(r[iKur]);
        if (!incomingKeys[key]) toDelete.push(i + 2);
      });
      toDelete.sort((a, b) => b - a).forEach(rr => sh.deleteRow(rr));
    }
    return { success: true, saved: rows.length };
  });
}

/** Auto-seed enrollment from Murid.Agama & jenisKebutuhanKhusus. Supports dryRun. */
function autoSeedMapelMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload && payload.kelasId || '').trim();
    const ta = String(payload && payload.tahunAjaran || '').trim();
    const sem = String(payload && payload.semester || 'Ganjil').trim();
    const dryRun = !!(payload && payload.dryRun);
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const rombelList = getRombelList();
    const rm = rombelList.find(r => r.id === kelasId);
    const rmName = rm ? _normStr_(rm.namaKelas) : '';
    const muridList = getMuridListMapped_(ss, true, rombelList).filter(m =>
      String(m.kelasId) === kelasId && (m.statusMurid || 'Aktif') === 'Aktif');
    const mapelKelompok = getMapelKelompokLangsung_(ss).filter(it => {
      if (!it.rombelTerkait) return true;
      return _normStr_(it.rombelTerkait).indexOf(rmName) !== -1;
    });
    const existing = {};
    const sh = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
    if (sh && sh.getLastRow() > 1) {
      const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues().forEach(r => {
        if (String(r[1]) !== kelasId || String(r[2]) !== ta || String(r[3]) !== sem) return;
        existing[String(r[4]) + '|' + String(r[5])] = true;
      });
    }
    const seeds = [];
    const conflicts = [];
    const AGAMA_KATA_ = {
      islam: ['islam','muslim'], kristen: ['kristen','protestan'], katolik: ['katolik'],
      hindu: ['hindu'], buddha: ['buddha','budha'], khonghucu: ['khonghucu','konghucu'],
      kepercayaan: ['kepercayaan','aliran']
    };
    const normKel_ = v => {
      const s = String(v || '').trim().toUpperCase();
      return s === 'PKK' ? 'PROGSUS' : s;
    };
    muridList.forEach(m => {
      const agama = _normStr_(m.agama || '');
      const jk = _normStr_(m.jenisKebutuhanKhusus || '');
      mapelKelompok.forEach(mp => {
        const kel = normKel_(mp.kelompok);
        const anggota = mapelKelompok.filter(x => normKel_(x.kelompok) === kel);
        const nama = _normStr_(mp.namaKurikuler || '');
        let ikut = false, sumber = 'AUTO_KELOMPOK';
        if (kel === 'PROGSUS') {
          ikut = !!(jk && jk !== 'tidak ada');
          if (ikut) sumber = 'AUTO_PROGSUS';
        } else if (anggota.length === 1) {
          ikut = true;                       // kelompok berisi 1 mapel → semua murid ikut (PAI/SDB/KK generik)
        } else if (kel === 'AGAMA') {
          const kata = AGAMA_KATA_[agama] || [];
          ikut = kata.some(w => w.length > 2 && nama.indexOf(w) !== -1);
          if (ikut) sumber = 'AUTO_AGAMA';
        } else if (kel === 'KETERAMPILAN') {
          ikut = !!(jk && jk !== 'tidak ada' && nama.split(' ').some(w => w.length > 3 && jk.indexOf(w) !== -1));
          if (ikut) sumber = 'AUTO_KETERAMPILAN';
        }
        if (!ikut) return;
        const key = m.id + '|' + mp.id;
        if (existing[key]) { conflicts.push({ muridId: m.id, kurikulerId: mp.id, reason: 'sudah ada' }); return; }
        seeds.push({ muridId: m.id, kurikulerId: mp.id, kelompok: kel, sumber: sumber });
      });
    });
    if (dryRun) {
      return { success: true, dryRun: true, seeded: seeds.length, skipped: conflicts.length, conflicts: conflicts, preview: seeds };
    }
    if (seeds.length) {
      saveMapelMurid({ kelasId: kelasId, tahunAjaran: ta, semester: sem, rows: seeds });
    }
    return { success: true, dryRun: false, seeded: seeds.length, skipped: conflicts.length, conflicts: conflicts };
  });
}
/** Simpan nilai kokurikuler (capaian per subdimensi). Upsert via ID K|koku|kelas|TA|sem|murid. */
function saveNilaiKokurikuler(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const req = ['ID','KelasID','TahunAjaran','Semester','MuridID','CapaianJson','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_KOKU, req);
    const headers = _ensureSheetHeaders_(sh, req, req);
    const col = n => headers.indexOf(n);
    const aktif = _sekolahAktif_(ss);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const nowIso = new Date().toISOString();
    const lastRow = sh.getLastRow();
    const index = {}; const indexSid = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, headers.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        const sid = col('SekolahID') >= 0 ? String(row[col('SekolahID')] || '').trim() : '';
        if (sid && sid !== aktif) return;
        if (String(row[col('KelasID')]) !== kelasId || String(row[col('TahunAjaran')]) !== tahunAjaran ||
            String(row[col('Semester')]) !== semester) return;
        const mid = String(row[col('MuridID')] || '');
        index[mid] = i + 2; indexSid[mid] = sid;
      });
    }
    const tambahan = [];
    rows.forEach(r => {
      const mid = String(r.muridId || '').trim();
      if (!mid) return;
      const rowObj = {
        ID: ['K', 'koku', kelasId, tahunAjaran, semester, mid].join('|'),
        KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester, MuridID: mid,
        CapaianJson: JSON.stringify(r.capaian || {}), UpdatedAt: nowIso,
        SekolahID: indexSid[mid] || aktif
      };
      const values = headers.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
      const tr = index[mid];
      if (tr) sh.getRange(tr, 1, 1, headers.length).setValues([values]);
      else tambahan.push(values);
    });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      if (sh.getMaxRows() < start + tambahan.length - 1) sh.insertRowsAfter(sh.getMaxRows(), tambahan.length);
      sh.getRange(start, 1, tambahan.length, headers.length).setValues(tambahan);
    }
    return { success: true, count: rows.length };
  });
}

/** Simpan nilai ekstrakurikuler (predikat A/B/C). Upsert via ID K|ekskul|kelas|TA|sem|murid. */
function saveNilaiEkskul(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const req = ['ID','KelasID','TahunAjaran','Semester','MuridID','NilaiJson','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_EKSKUL, req);
    const headers = _ensureSheetHeaders_(sh, req, req);
    const col = n => headers.indexOf(n);
    const aktif = _sekolahAktif_(ss);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const nowIso = new Date().toISOString();
    const lastRow = sh.getLastRow();
    const index = {}; const indexSid = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, headers.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        const sid = col('SekolahID') >= 0 ? String(row[col('SekolahID')] || '').trim() : '';
        if (sid && sid !== aktif) return;
        if (String(row[col('KelasID')]) !== kelasId || String(row[col('TahunAjaran')]) !== tahunAjaran ||
            String(row[col('Semester')]) !== semester) return;
        const mid = String(row[col('MuridID')] || '');
        index[mid] = i + 2; indexSid[mid] = sid;
      });
    }
    const tambahan = [];
    rows.forEach(r => {
      const mid = String(r.muridId || '').trim();
      if (!mid) return;
      const rowObj = {
        ID: ['K', 'ekskul', kelasId, tahunAjaran, semester, mid].join('|'),
        KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester, MuridID: mid,
        NilaiJson: JSON.stringify(r.nilai || {}), UpdatedAt: nowIso,
        SekolahID: indexSid[mid] || aktif
      };
      const values = headers.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
      const tr = index[mid];
      if (tr) sh.getRange(tr, 1, 1, headers.length).setValues([values]);
      else tambahan.push(values);
    });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      if (sh.getMaxRows() < start + tambahan.length - 1) sh.insertRowsAfter(sh.getMaxRows(), tambahan.length);
      sh.getRange(start, 1, tambahan.length, headers.length).setValues(tambahan);
    }
    return { success: true, count: rows.length };
  });
}
/* ================= R4 PERENCANAAN (CP & TP manual — opsi B, fase-based) ================= */
/* ---------- Helper internal Perencanaan (v5.9.69) ---------- */
function _prmTaNorm_(v) { return _normTAStr_(v) || String(v == null ? '' : v).trim(); }
function _prmSemNorm_(v) { return (String(v || '').trim().toLowerCase().indexOf('genap') === 0) ? 'Genap' : 'Ganjil'; }
function _prmSemUpper_(v) { return _prmSemNorm_(v).toUpperCase(); }
function _prmTaSama_(rowTa, ta) {
  const a = _prmTaNorm_(rowTa), b = _prmTaNorm_(ta);
  if (!b || !a) return true;
  return a === b;
}
function _prmTaPersis_(rowTa, ta) {
  const a = _prmTaNorm_(rowTa), b = _prmTaNorm_(ta);
  return !!b && a === b;
}
function _prmClamp_(v, min, max, def) {
  const n = Number(v);
  if (!isFinite(n)) return def;
  return Math.max(min, Math.min(max, n));
}
function _prmInt_(v, min, max, def) { return Math.round(_prmClamp_(v, min, max, def)); }
function _kktpSkalaValid_(p) {
  if (!Array.isArray(p) || p.length !== 4) return false;
  let prev = 0;
  for (let i = 0; i < 4; i++) {
    const x = p[i];
    if (!Array.isArray(x) || x.length < 2) return false;
    const a = Number(x[0]), b = Number(x[1]);
    if (!isFinite(a) || !isFinite(b) || a < 1 || b > 100 || a > b) return false;
    if (i > 0 && a <= prev) return false;
    prev = b;
  }
  return true;
}
function _kktpSkala3Valid_(sk) {
  if (!Array.isArray(sk) || sk.length !== 3) return false;
  const a = sk.map(Number);
  return a.every(x => isFinite(x) && x >= 1 && x <= 99) && a[0] < a[1] && a[1] < a[2];
}
function _kktpSkalaKey_(sid) { return 'KKTPSkala_' + String(sid || SEKOLAH_DEFAULT_); }
function _kktpSkalaBaca_(ss, sid) {
  try {
    const st = getSettingsMap_(ss);
    const raw = st[_kktpSkalaKey_(sid)] || st.KKTPSkala || '';
    const p = JSON.parse(raw || 'null');
    if (_kktpSkalaValid_(p)) return p.map(x => [Number(x[0]), Number(x[1])]);
  } catch (e) { /* skala tidak valid: pakai default */ }
  return [[1, 70], [71, 74], [75, 85], [86, 100]];
}
function _prmAlokasiKey_(sid, fase, ta) {
  return [String(sid || SEKOLAH_DEFAULT_), String(fase || '').toUpperCase(), _prmTaNorm_(ta)].join('|');
}
function _prmAlokasiCustom_(ss, sid, fase, ta) {
  try {
    const st = getSettingsMap_(ss);
    const map = JSON.parse(st.PerencanaanAlokasi || '{}') || {};
    const v = map[_prmAlokasiKey_(sid, fase, ta)];
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : null;
  } catch (e) { return null; }
}
function _prmSimpanAlokasi_(ss, sid, fase, ta, alokasi) {
  if (!alokasi || typeof alokasi !== 'object' || Array.isArray(alokasi)) return;
  const bersih = {};
  Object.keys(alokasi).slice(0, 20).forEach(lv => {
    const a = alokasi[lv];
    if (!Array.isArray(a) || a.length < 2) return;
    bersih[String(lv || '').trim().toUpperCase()] = [
      _prmInt_(a[0], 1, 40, 20), _prmInt_(a[1], 1, 40, 16)
    ];
  });
  const st = getSettingsMap_(ss);
  let map = {};
  try { map = JSON.parse(st.PerencanaanAlokasi || '{}') || {}; } catch (e) { map = {}; }
  map[_prmAlokasiKey_(sid, fase, ta)] = bersih;
  st.PerencanaanAlokasi = JSON.stringify(map);
  saveSettingsMap_(ss, st);
}
/** Tulis ulang baris sheet: buang baris yang cocok scopeRowFn, lalu tambah rowsBaru (1 tulis batch). */
function _tulisUlangScope_(sh, hdrs, scopeRowFn, rowsBaru) {
  const nCol = hdrs.length;
  const lastRow = sh.getLastRow();
  let kept = [];
  if (lastRow >= 2) {
    kept = sh.getRange(2, 1, lastRow - 1, nCol).getValues().filter(r => !scopeRowFn(r));
  }
  const semua = kept.concat(rowsBaru || []);
  if (semua.length) {
    const butuh = semua.length + 1;
    if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
    const rng = sh.getRange(2, 1, semua.length, nCol);
    rng.setNumberFormat('@');
    rng.setValues(semua);
  }
  const sisa = sh.getLastRow();
  if (sisa > semua.length + 1) sh.deleteRows(semua.length + 2, sisa - (semua.length + 1));
}
function _prmNilaiBaris_(hdrs, obj) {
  return hdrs.map(h => {
    if (!h) return '';
    const v = obj[h];
    return (v === undefined || v === null) ? '' : String(v);
  });
}
function _prmTaScopeCocok_(rowTa, ta) {
  const a = _prmTaNorm_(rowTa), b = _prmTaNorm_(ta);
  if (!b) return !a;
  return !a || a === b; // migrasi baris legacy tanpa TA
}
/** Scope baris fase-based (Fase + TA [legacy kosong ikut] + KurikulerID + SekolahID aktif/kosong). */
function _prmScopeCocok_(rowVals, col, fase, ta, kid, aktif) {
  if (col.Fase >= 0 && String(rowVals[col.Fase] || '').trim().toUpperCase() !== fase) return false;
  if (col.TahunAjaran >= 0 && !_prmTaScopeCocok_(rowVals[col.TahunAjaran], ta)) return false;
  if (col.KurikulerID >= 0 && String(rowVals[col.KurikulerID] || '').trim() !== kid) return false;
  const sid = col.SekolahID >= 0 ? String(rowVals[col.SekolahID] || '').trim() : '';
  return !sid || sid === aktif;
}
function _prmPilihBarisScope_(rows, ids, aktif) {
  const kandidat = rows.filter(r => ids.indexOf(String(r.ID || '')) !== -1);
  if (!kandidat.length) return null;
  const own = kandidat.find(r => String(r.SekolahID || '').trim() === aktif);
  if (own) return own;
  return kandidat.find(r => !String(r.SekolahID || '').trim()) || kandidat[0];
}
/** Hapus referensi TP yang sudah tidak ada dari ATP/Prota/KKTPPerTP (scope mapel/fase/TA). */
function _prmBersihkanReferensiTp_(ss, fase, ta, kid, aktif, removedIds) {
  const hapus = {};
  (removedIds || []).forEach(id => { if (id) hapus[String(id)] = true; });
  if (!Object.keys(hapus).length) return;
  const bersihkanJson = (sheetName, req, jsonField, idParts) => {
    const sh = ss.getSheetByName(sheetName);
    if (!sh || sh.getLastRow() < 2) return;
    const h = _ensureSheetHeaders_(sh, req, req);
    const col = { Fase: h.indexOf('Fase'), TahunAjaran: h.indexOf('TahunAjaran'), KurikulerID: h.indexOf('KurikulerID'), SekolahID: h.indexOf('SekolahID') };
    const iJson = h.indexOf(jsonField), iUpd = h.indexOf('UpdatedAt');
    if (iJson < 0) return;
    const vals = sh.getRange(2, 1, sh.getLastRow() - 1, h.length).getValues();
    vals.forEach((r, i) => {
      if (!_prmScopeCocok_(r, col, fase, ta, kid, aktif)) return;
      const list = parseJsonSafe_(String(r[iJson] || '[]'), []);
      if (!Array.isArray(list)) return;
      const next = list.filter(a => a && !hapus[String(a.tpId || '')]);
      if (next.length === list.length) return;
      sh.getRange(i + 2, iJson + 1).setValue(JSON.stringify(next));
      if (iUpd >= 0) sh.getRange(i + 2, iUpd + 1).setValue(new Date().toISOString());
    });
  };
  bersihkanJson(SHEET_NAMES.PERENCANAAN_ATP,
    ['ID','KelasID','TahunAjaran','Semester','KurikulerID','ATPJson','UpdatedAt','Fase','SekolahID'], 'ATPJson');
  bersihkanJson(SHEET_NAMES.PERENCANAAN_PROTA,
    ['ID','KelasID','TahunAjaran','KurikulerID','ProtaJson','UpdatedAt','Fase','SekolahID'], 'ProtaJson');
  const shK = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
  if (shK && shK.getLastRow() > 1) {
    const reqK = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','TP_ID','KKTP','UpdatedAt','Fase','IntervalJson','SekolahID'];
    const hK = _ensureSheetHeaders_(shK, reqK, reqK);
    const colK = { Fase: hK.indexOf('Fase'), TahunAjaran: hK.indexOf('TahunAjaran'), KurikulerID: hK.indexOf('KurikulerID'), SekolahID: hK.indexOf('SekolahID') };
    const iTp = hK.indexOf('TP_ID');
    if (iTp >= 0) {
      _tulisUlangScope_(shK, hK, row => {
        if (!_prmScopeCocok_(row, colK, fase, ta, kid, aktif)) return false;
        return !!hapus[String(row[iTp] || '').trim()];
      }, []);
    }
  }
}
/** Normalisasi daftar alokasi ATP/Prota (tpId, urut, tingkat, semester, minggu, ket). */
function _prmNormalisasiAlokasi_(list, maxLen) {
  const out = []; const seen = {};
  (Array.isArray(list) ? list : []).slice(0, maxLen || 1000).forEach((a, i) => {
    if (!a || typeof a !== 'object') return;
    const tpId = String(a.tpId || '').trim();
    if (!tpId || seen[tpId]) return;
    seen[tpId] = true;
    out.push({
      tpId: tpId,
      urut: _prmInt_(a.urut === undefined ? i + 1 : a.urut, 1, 9999, i + 1),
      tingkat: String(a.tingkat || '').trim().toUpperCase(),
      semester: _prmSemUpper_(a.semester),
      minggu: _prmInt_(a.minggu, 0, 40, 0),
      ket: String(a.ket || '').trim().slice(0, 300)
    });
  });
  out.sort((x, y) => (x.urut || 0) - (y.urut || 0));
  out.forEach((a, i) => { a.urut = i + 1; });
  return out;
}
/** Elemen index map (ID CP -> urutan 1-based) untuk baris Prota. */
function _prmElemenIdxMap_(ss, fase, ta, kid, aktif) {
  const map = {};
  try {
    const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP))
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase &&
        _prmTaSama_(r.TahunAjaran, ta) &&
        String(r.KurikulerID || '').trim() === kid)
      .sort((a, b) => (Number(a.Urutan) || 0) - (Number(b.Urutan) || 0));
    rows.forEach((c, i) => { if (String(c.ID || '').trim()) map[String(c.ID).trim()] = i + 1; });
  } catch (e) { /* abaikan */ }
  return map;
}
function _prmBarisProtaDariAlokasi_(alokasi, elemenMap, tpById) {
  return (alokasi || []).map((a, i) => {
    const tp = (tpById && tpById[a.tpId]) || {};
    return {
      urut: i + 1, tpId: a.tpId,
      elemenIdx: elemenMap[String(tp.cpId || '')] || -1,
      semester: _prmSemUpper_(a.semester),
      minggu: _prmInt_(a.minggu, 0, 40, 0),
      tingkat: String(a.tingkat || '').trim().toUpperCase(),
      ket: String(a.ket || '').trim()
    };
  });
}
function _prmPetaTp_(ss, fase, ta, kid) {
  const out = {};
  try {
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP))
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase &&
        _prmTaSama_(r.TahunAjaran, ta) &&
        String(r.KurikulerID || '').trim() === kid)
      .forEach(r => { const id = String(r.ID || '').trim(); if (id) out[id] = { cpId: String(r.CP_ID || '').trim() }; });
  } catch (e) { /* abaikan */ }
  return out;
}
/** Upsert JSON ATP + Prota dari SATU sumber alokasi (dipakai save ATP & save Prota). */
function _prmSimpanAtpProta_(ss, fase, ta, kid, aktif, alokasi) {
  const sekarang = new Date().toISOString();
  const norm = _prmNormalisasiAlokasi_(alokasi, 1000);
  const tpById = _prmPetaTp_(ss, fase, ta, kid);
  const elemenMap = _prmElemenIdxMap_(ss, fase, ta, kid, aktif);
  const protaRows = _prmBarisProtaDariAlokasi_(norm, elemenMap, tpById);
  const atpRows = norm.map(a => ({ tpId: a.tpId, urut: a.urut, tingkat: a.tingkat, semester: a.semester, minggu: a.minggu, ket: a.ket }));
  const reqAtp = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','ATPJson','UpdatedAt','Fase','SekolahID'];
  const shAtp = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_ATP, reqAtp);
  const hAtp = _ensureSheetHeaders_(shAtp, reqAtp, reqAtp);
  const colAtp = { Fase: hAtp.indexOf('Fase'), TahunAjaran: hAtp.indexOf('TahunAjaran'), KurikulerID: hAtp.indexOf('KurikulerID'), SekolahID: hAtp.indexOf('SekolahID') };
  const idAtp = ['ATP', fase, ta, kid, aktif].join('|');
  const objAtp = {
    ID: idAtp, KelasID: '', TahunAjaran: ta, Semester: '', KurikulerID: kid,
    ATPJson: JSON.stringify(atpRows), UpdatedAt: sekarang, Fase: fase, SekolahID: aktif
  };
  _tulisUlangScope_(shAtp, hAtp, row => _prmScopeCocok_(row, colAtp, fase, ta, kid, aktif), [_prmNilaiBaris_(hAtp, objAtp)]);
  const reqPr = ['ID','KelasID','TahunAjaran','KurikulerID','ProtaJson','UpdatedAt','Fase','SekolahID'];
  const shPr = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROTA, reqPr);
  const hPr = _ensureSheetHeaders_(shPr, reqPr, reqPr);
  const colPr = { Fase: hPr.indexOf('Fase'), TahunAjaran: hPr.indexOf('TahunAjaran'), KurikulerID: hPr.indexOf('KurikulerID'), SekolahID: hPr.indexOf('SekolahID') };
  const idPr = ['PROT', fase, ta, kid, aktif].join('|');
  const objPr = {
    ID: idPr, KelasID: '', TahunAjaran: ta, KurikulerID: kid,
    ProtaJson: JSON.stringify(protaRows), UpdatedAt: sekarang, Fase: fase, SekolahID: aktif
  };
  _tulisUlangScope_(shPr, hPr, row => _prmScopeCocok_(row, colPr, fase, ta, kid, aktif), [_prmNilaiBaris_(hPr, objPr)]);
  return { idAtp: idAtp, idProta: idPr, atp: atpRows, prota: protaRows };
}

function getPerencanaanData(fase) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const ta = _prmTaNorm_(settings.TahunAjaranAktif);
  let f = String(fase || '').trim().toUpperCase();
  if (!f) {
    const rombels = getRombelList();
    const ka = String(settings.KelasAktif || '').trim();
    const t = rombels.find(r => r.namaKelas === ka) || rombels[0];
    f = t ? String(t.fase || '').trim().toUpperCase() : 'F';
  }
  if (f && !/^[A-F]$/.test(f)) f = f.charAt(0);
  const mapelList = getMapelTersediaUntukFase(f);
  const cp = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP))
    .filter(r => String(r.Fase || '').trim().toUpperCase() === f && _prmTaSama_(r.TahunAjaran, ta))
    .map(r => ({ id: String(r.ID), kurikulerId: String(r.KurikulerID || ''), elemen: String(r.Elemen || ''),
      capaian: String(r.Capaian || ''), urutan: Number(r.Urutan || 0) }));
  const tp = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP))
    .filter(r => String(r.Fase || '').trim().toUpperCase() === f && _prmTaSama_(r.TahunAjaran, ta))
    .map(r => ({ id: String(r.ID), kurikulerId: String(r.KurikulerID || ''), cpId: String(r.CP_ID || ''),
      kodeTP: String(r.KodeTP || ''), deskripsiTP: String(r.DeskripsiTP || ''),
      lingkupMateri: String(r.LingkupMateri || ''), urutTP: Number(r.UrutTP || 0), tingkat: String(r.Tingkat || ''),
      urutan: Number(r.Urutan || 0) }));
  return { success: true, settings: settings, fase: f, tahunAjaran: ta,
    semester: _prmSemNorm_(settings.SemesterAktif),
    rombelList: getRombelList(), mapelList: mapelList, cpList: cp, tpList: tp,
    orgList: getPengorganisasianIndex_(ss).map(o => ({
      kelasId: o.kelasId, tahunAjaran: o.tahunAjaran,
      mingguSem1: o.mingguSem1, mingguSem2: o.mingguSem2,
      intraSem1: o.intraSem1, intraSem2: o.intraSem2
    })) };
}

function savePerencanaanCP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const headers = ['ID','Fase','TahunAjaran','KurikulerID','Elemen','Capaian','Urutan','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_CP, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = { Fase: hdrs.indexOf('Fase'), TahunAjaran: hdrs.indexOf('TahunAjaran'), KurikulerID: hdrs.indexOf('KurikulerID'), SekolahID: hdrs.indexOf('SekolahID') };
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const rows = Array.isArray(payload.rows) ? payload.rows.slice(0, 200) : [];
    // ID CP lama di scope ini (untuk deteksi CP yang dihapus)
    const lamaIds = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
        if (!_prmScopeCocok_(r, col, fase, ta, kid, aktif)) return;
        const id = String(r[hdrs.indexOf('ID')] || '').trim();
        if (id) lamaIds[id] = true;
      });
    }
    const dipakai = {}; const baru = []; const simpanRows = []; const nowIso = new Date().toISOString();
    rows.forEach((row, idx) => {
      const id = String(row && row.id || '').trim() || ['CP', fase, ta, kid, idx + 1, aktif].join('|');
      if (dipakai[id]) return;
      const elemen = String(row && row.elemen || '').trim().slice(0, 300);
      const capaian = String(row && row.capaian || '').trim().slice(0, 5000);
      if (!elemen && !capaian) return;
      dipakai[id] = true;
      const obj = { ID: id, Fase: fase, TahunAjaran: ta, KurikulerID: kid, Elemen: elemen,
        Capaian: capaian, Urutan: idx + 1, UpdatedAt: nowIso, SekolahID: aktif };
      baru.push(_prmNilaiBaris_(hdrs, obj));
      simpanRows.push({ id: id, elemen: elemen, capaian: capaian, urutan: idx + 1 });
    });
    const deletedCpIds = Object.keys(lamaIds).filter(id => !dipakai[id]);
    _tulisUlangScope_(sh, hdrs, row => _prmScopeCocok_(row, col, fase, ta, kid, aktif), baru);
    // Cascade: TP yang menunjuk CP terhapus / CP tidak ada lagi ikut dihapus + bersihkan referensi
    let deletedTpIds = [];
    const reqTp = ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','LingkupMateri','UrutTP','Tingkat','Urutan','UpdatedAt','SekolahID'];
    const shTp = ss.getSheetByName(SHEET_NAMES.PERENCANAAN_TP);
    if (shTp && shTp.getLastRow() > 1) {
      const hTp = _ensureSheetHeaders_(shTp, reqTp, reqTp);
      const colTp = { Fase: hTp.indexOf('Fase'), TahunAjaran: hTp.indexOf('TahunAjaran'), KurikulerID: hTp.indexOf('KurikulerID'), SekolahID: hTp.indexOf('SekolahID') };
      const iCp = hTp.indexOf('CP_ID'), iId = hTp.indexOf('ID');
      const vals = shTp.getRange(2, 1, shTp.getLastRow() - 1, hTp.length).getValues();
      const isOrphan = r => {
        if (!_prmScopeCocok_(r, colTp, fase, ta, kid, aktif)) return false;
        const cid = String(r[iCp] || '').trim();
        return !!cid && !dipakai[cid];
      };
      vals.forEach(r => {
        if (!isOrphan(r)) return;
        const tid = String(r[iId] || '').trim();
        if (tid) deletedTpIds.push(tid);
      });
      if (deletedTpIds.length) {
        _tulisUlangScope_(shTp, hTp, isOrphan, []);
        _prmBersihkanReferensiTp_(ss, fase, ta, kid, aktif, deletedTpIds);
      }
    }
    return { success: true, count: Object.keys(dipakai).length,
      sheet: SHEET_NAMES.PERENCANAAN_CP, barisTotal: sh.getLastRow() - 1,
      hdr: hdrs.filter(Boolean).join(','), rows: simpanRows,
      deletedTp: deletedTpIds.length, deletedTpIds: deletedTpIds };
  });
}

function savePerencanaanTP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const headers = ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','LingkupMateri','UrutTP','Tingkat','Urutan','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_TP, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = { Fase: hdrs.indexOf('Fase'), TahunAjaran: hdrs.indexOf('TahunAjaran'), KurikulerID: hdrs.indexOf('KurikulerID'), SekolahID: hdrs.indexOf('SekolahID') };
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const rows = Array.isArray(payload.rows) ? payload.rows.slice(0, 500) : [];
    // Validasi CP_ID terhadap CP yang ada di scope ini
    const cpIds = {};
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP))
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase &&
        _prmTaSama_(r.TahunAjaran, ta) && String(r.KurikulerID || '').trim() === kid)
      .forEach(r => { const id = String(r.ID || '').trim(); if (id) cpIds[id] = true; });
    const lamaIds = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
        if (!_prmScopeCocok_(r, col, fase, ta, kid, aktif)) return;
        const id = String(r[hdrs.indexOf('ID')] || '').trim();
        if (id) lamaIds[id] = true;
      });
    }
    const dipakai = {}; const baru = []; const simpanRows = []; const nowIso = new Date().toISOString();
    const urutSeen = {};
    rows.forEach((row, idx) => {
      if (!row || typeof row !== 'object') return;
      const cpId = String(row.cpId || '').trim();
      if (cpId && !cpIds[cpId]) throw new Error('Elemen CP belum tersimpan/terhapus. Simpan ulang tab CP terlebih dahulu.');
      const urut = _prmInt_(row.urutTP, 0, 99, 0);
      if (urut > 0 && urutSeen[urut]) throw new Error('No Urut TP duplikat: ' + urut + '. Perbaiki sebelum menyimpan.');
      if (urut > 0) urutSeen[urut] = true;
      const id = String(row.id || '').trim() || ['TP', fase, ta, kid, idx + 1, aktif].join('|');
      if (dipakai[id]) return;
      dipakai[id] = true;
      const obj = { ID: id, Fase: fase, TahunAjaran: ta, KurikulerID: kid, CP_ID: cpId,
        KodeTP: String(row.kodeTP || '').trim().slice(0, 60),
        DeskripsiTP: String(row.deskripsiTP || '').trim().slice(0, 5000),
        LingkupMateri: String(row.lingkupMateri || '').trim().slice(0, 1000),
        UrutTP: urut, Tingkat: String(row.tingkat || '').trim().toUpperCase().slice(0, 20),
        Urutan: idx + 1, UpdatedAt: nowIso, SekolahID: aktif };
      baru.push(_prmNilaiBaris_(hdrs, obj));
      simpanRows.push({ id: id, cpId: cpId, kodeTP: obj.KodeTP, deskripsiTP: obj.DeskripsiTP,
        lingkupMateri: obj.LingkupMateri, urutTP: urut, tingkat: obj.Tingkat, urutan: idx + 1 });
    });
    const deletedTpIds = Object.keys(lamaIds).filter(id => !dipakai[id]);
    _tulisUlangScope_(sh, hdrs, row => _prmScopeCocok_(row, col, fase, ta, kid, aktif), baru);
    _prmBersihkanReferensiTp_(ss, fase, ta, kid, aktif, deletedTpIds);
    return { success: true, count: Object.keys(dipakai).length,
      sheet: SHEET_NAMES.PERENCANAAN_TP, barisTotal: sh.getLastRow() - 1,
      hdr: hdrs.filter(Boolean).join(','), rows: simpanRows,
      deletedTp: deletedTpIds.length, deletedTpIds: deletedTpIds };
  });
}

/** Simpan ATP (urutan TP + alokasi JP) untuk satu mapel di satu fase; Prota ikut disinkronkan. */
function savePerencanaanATP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    if (payload.alokasiCustom !== undefined) _prmSimpanAlokasi_(ss, aktif, fase, ta, payload.alokasiCustom);
    const simpan = _prmSimpanAtpProta_(ss, fase, ta, kid, aktif, payload.atp || []);
    return { success: true, id: simpan.idAtp, count: simpan.atp.length, atp: simpan.atp, prota: simpan.prota };
  });
}

/** Baca ATP + Prota (satu sumber alokasi) untuk satu mapel di satu fase. */
function getPerencanaanATP(fase, kurikulerId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const ta = _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
  const f = String(fase || '').trim().toUpperCase();
  const kid = String(kurikulerId || '').trim();
  const aktif = _sekolahAktif_(ss);
  const idsAtp = [['ATP', f, ta, kid, aktif].join('|'), ['ATP', f, ta, kid].join('|')];
  const hitAtp = _prmPilihBarisScope_(_filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_ATP)), idsAtp, aktif);
  let atp = hitAtp ? parseJsonSafe_(hitAtp.ATPJson, []) : [];
  if (!Array.isArray(atp)) atp = [];
  atp = _prmNormalisasiAlokasi_(atp, 1000);
  let protaRows = null;
  if (!atp.length) {
    const idsPr = [['PROT', f, ta, kid, aktif].join('|'), ['PROT', f, ta, kid].join('|')];
    const hitPr = _prmPilihBarisScope_(_filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_PROTA)), idsPr, aktif);
    if (hitPr) {
      let list = parseJsonSafe_(hitPr.ProtaJson, []);
      if (!Array.isArray(list)) list = [];
      protaRows = list;
      atp = _prmNormalisasiAlokasi_(list.map((p, i) => ({
        tpId: p.tpId, urut: p.urut === undefined ? i + 1 : p.urut,
        tingkat: p.tingkat, semester: p.semester, minggu: p.minggu, ket: p.ket
      })), 1000);
    }
  }
  if (!protaRows) {
    const tpById = _prmPetaTp_(ss, f, ta, kid);
    const elemenMap = _prmElemenIdxMap_(ss, f, ta, kid, aktif);
    protaRows = _prmBarisProtaDariAlokasi_(atp, elemenMap, tpById);
  }
  return { success: true, atp: atp, prota: protaRows, tahunAjaran: ta, fase: f, kurikulerId: kid,
    alokasiCustom: _prmAlokasiCustom_(ss, aktif, f, ta) };
}

/** Sekali-jalan (jalankan dari editor GAS): skema PerencanaanCP/TP dari KelasID → Fase.
 *  Data lama disimpan di sheet *_lama_v1 (aman dihapus manual nanti). Idempoten. */
function migrasiPerencanaanFase() {
  const ss = _getSpreadsheet_();
  const defs = [
    { name: 'PerencanaanCP', hdr: ['ID','Fase','TahunAjaran','KurikulerID','Elemen','Capaian','Urutan','UpdatedAt'] },
    { name: 'PerencanaanTP', hdr: ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','Urutan','UpdatedAt'] }
  ];
  defs.forEach(d => {
    const sh = ss.getSheetByName(d.name);
    if (!sh) return;
    const hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x || '').trim());
    if (hdr.indexOf('Fase') !== -1) { Logger.log(d.name + ': sudah fase-based, lewati.'); return; }
    const lamaName = d.name + '_lama_v1';
    const lama = ss.getSheetByName(lamaName); if (lama) ss.deleteSheet(lama);
    sh.setName(lamaName);
    const baru = ss.insertSheet(d.name);
    baru.getRange(1, 1, 1, d.hdr.length).setValues([d.hdr]);
    Logger.log('✅ ' + d.name + ': lama → ' + lamaName + ', baru (fase-based) dibuat.');
  });
}
/* ================= R4.3 PROTA & PROMES ================= */
function getProtaData(fase, kurikulerId) {
  const res = getPerencanaanATP(fase, kurikulerId);
  return { success: true, prota: res.prota || [], atp: res.atp || [],
    fase: res.fase, kurikulerId: res.kurikulerId, tahunAjaran: res.tahunAjaran };
}

function savePerencanaanProta(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    if (payload.alokasiCustom !== undefined) _prmSimpanAlokasi_(ss, aktif, fase, ta, payload.alokasiCustom);
    const simpan = _prmSimpanAtpProta_(ss, fase, ta, kid, aktif, payload.rows || []);
    return { success: true, id: simpan.idProta, count: simpan.prota.length, prota: simpan.prota, atp: simpan.atp };
  });
}

function getPromesData(kelasId, semester, kurikulerId, tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const taInput = String(tahunAjaran || '').trim();
  const ta = _prmTaNorm_(taInput) || _prmTaNorm_(settings.TahunAjaranAktif);
  const kid = String(kurikulerId || '').trim();
  const kelasIdN = String(kelasId || '').trim();
  const sem = _prmSemNorm_(semester);
  const aktif = _sekolahAktif_(ss);
  let mingguTotal = 0;
  const org = ta ? getPengorganisasianIndex_(ss).find(o =>
    String(o.kelasId || '').trim() === kelasIdN && _prmTaNorm_(o.tahunAjaran) === ta) : null;
  if (org) mingguTotal = sem === 'Genap' ? Number(org.mingguSem2 || 0) : Number(org.mingguSem1 || 0);
  const kandidat = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_PROMES))
    .filter(r => String(r.KelasID || '').trim() === kelasIdN &&
                 _prmTaPersis_(r.TahunAjaran, ta) &&
                 _prmSemNorm_(r.Semester) === sem && String(r.KurikulerID || '').trim() === kid);
  const row = kandidat.find(r => String(r.SekolahID || '').trim() === aktif) ||
    kandidat.find(r => !String(r.SekolahID || '').trim()) || kandidat[0] || null;
  const rawSaved = row ? parseJsonSafe_(row.PromesJson, {}) : {};
  const saved = (rawSaved && typeof rawSaved === 'object' && !Array.isArray(rawSaved)) ? rawSaved : {};
  const mapIn = (saved.map && typeof saved.map === 'object' && !Array.isArray(saved.map)) ? saved.map : {};
  const map = {};
  Object.keys(mapIn).slice(0, 500).forEach(k => {
    const arr = Array.isArray(mapIn[k]) ? mapIn[k] : [];
    const weeks = [];
    arr.forEach(w => { const n = _prmInt_(w, 0, 40, 0); if (n > 0 && weeks.indexOf(n) === -1) weeks.push(n); });
    weeks.sort((a, b) => a - b);
    if (weeks.length) map[String(k)] = weeks;
  });
  const acts = (Array.isArray(saved.acts) ? saved.acts : []).slice(0, 50).map(a => {
    const weeks = [];
    (a && Array.isArray(a.weeks) ? a.weeks : []).forEach(w => { const n = _prmInt_(w, 0, 40, 0); if (n > 0 && weeks.indexOf(n) === -1) weeks.push(n); });
    weeks.sort((x, y) => x - y);
    return { id: String((a && a.id) || '').slice(0, 100), name: String((a && a.name) || '').trim().slice(0, 120), weeks: weeks };
  });
  return { success: true, kelasId: kelasIdN, kurikulerId: kid, semester: sem,
    tahunAjaran: ta, mingguTotal: mingguTotal, map: map,
    stsWeek: _prmInt_(saved.stsWeek, 0, 40, 0), sasWeek: _prmInt_(saved.sasWeek, 0, 40, 0),
    acts: acts };
}

function savePerencanaanPromes(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const settings = getSettingsMap_(ss);
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(settings.TahunAjaranAktif);
    const sem = _prmSemNorm_(payload.semester);
    const kelasId = String(payload.kelasId || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!kelasId || !kid) throw new Error('Rombel/mapel belum dipilih.');
    if (!ta) throw new Error('Tahun ajaran belum diatur.');
    if (!getRombelList().some(r => String(r.id) === kelasId)) throw new Error('Rombel tidak ditemukan.');
    const mapIn = (payload.map && typeof payload.map === 'object' && !Array.isArray(payload.map)) ? payload.map : {};
    const map = {};
    Object.keys(mapIn).slice(0, 500).forEach(k => {
      const arr = Array.isArray(mapIn[k]) ? mapIn[k] : [];
      const weeks = [];
      arr.forEach(w => { const n = _prmInt_(w, 0, 40, 0); if (n > 0 && weeks.indexOf(n) === -1) weeks.push(n); });
      weeks.sort((a, b) => a - b);
      if (weeks.length) map[String(k).slice(0, 200)] = weeks;
    });
    const acts = (Array.isArray(payload.acts) ? payload.acts : []).slice(0, 50).map(a => {
      const weeks = [];
      (a && Array.isArray(a.weeks) ? a.weeks : []).forEach(w => { const n = _prmInt_(w, 0, 40, 0); if (n > 0 && weeks.indexOf(n) === -1) weeks.push(n); });
      weeks.sort((x, y) => x - y);
      return { id: String((a && a.id) || '').slice(0, 100), name: String((a && a.name) || '').trim().slice(0, 120), weeks: weeks };
    });
    const stsWeek = _prmInt_(payload.stsWeek, 0, 40, 0);
    const sasWeek = _prmInt_(payload.sasWeek, 0, 40, 0);
    const req = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','PromesJson','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROMES, req);
    const hdrs = _ensureSheetHeaders_(sh, req, req);
    const iKelas = hdrs.indexOf('KelasID'), iTa = hdrs.indexOf('TahunAjaran');
    const iSem = hdrs.indexOf('Semester'), iKid = hdrs.indexOf('KurikulerID'), iSid = hdrs.indexOf('SekolahID');
    const id = ['PROMES', kelasId, ta, sem, kid, aktif].join('|');
    const obj = { ID: id, KelasID: kelasId, TahunAjaran: ta, Semester: sem, KurikulerID: kid,
      PromesJson: JSON.stringify({ map: map, stsWeek: stsWeek, sasWeek: sasWeek, acts: acts }),
      UpdatedAt: new Date().toISOString(), SekolahID: aktif };
    _tulisUlangScope_(sh, hdrs, row => {
      if (String(row[iKelas] || '').trim() !== kelasId) return false;
      if (!_prmTaPersis_(row[iTa], ta)) return false;
      if (_prmSemNorm_(row[iSem]) !== sem) return false;
      if (String(row[iKid] || '').trim() !== kid) return false;
      const sid = iSid >= 0 ? String(row[iSid] || '').trim() : '';
      return !sid || sid === aktif;
    }, [_prmNilaiBaris_(hdrs, obj)]);
    _applySekolahAktifSync_(ss);
    _dashCacheClear_();
    return { success: true, id: id, tahunAjaran: ta, semester: sem };
  });
}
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
    // Bersihkan baris Kalender Pendidikan yatim milik sekolah yang dihapus.
    try {
      _kalHapusBaris_(ss, rec => rec.SekolahID === String(id) ||
        (rec.SekolahID === '' && String(id) === SEKOLAH_DEFAULT_));
    } catch (e) { /* opsional */ }
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(1, idCol + 1)).getValues();
    for (let i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i][idCol]) === String(id)) sh.deleteRow(i + 2);
    }
    _dashCacheClear_();
    return { success: true };
  });
}

function setSekolahAktif(sekolahId) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const st = getSettingsMap_(ss);
    const sh = ss.getSheetByName('Sekolah');
    const targetId = String(sekolahId || SEKOLAH_DEFAULT_).trim() || SEKOLAH_DEFAULT_;
    if (sh && sh.getLastRow() > 1) {
      const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x == null ? '' : x).trim());
      const idCol = hdrs.indexOf('ID');
      if (idCol >= 0) {
        const rows = sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(1, idCol + 1)).getValues();
        let found = false;
        for (let i = 0; i < rows.length; i++) if (String(rows[i][idCol]) === targetId) { found = true; break; }
        if (!found) throw new Error('Sekolah ' + targetId + ' tidak ditemukan.');
      }
    }
    st.SekolahAktif = targetId;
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
    })).filter(x => x.nama);

  // Enrich elemen & CP dari Perencanaan (v5.9.27)
  try {
    const perDataEn = getPerencanaanData(fase);
    const perTP = (perDataEn.tpList || []).find(t =>
      _normTP_(t.deskripsiTP) === _normTP_(tpVal) &&
      (_normTP_(t.kurikulerId) === _normTP_(mapel) || !mapel));
    if (perTP) {
      const cpEn = (perDataEn.cpList || []).find(c => String(c.id) === String(perTP.cpId));
      if (cpEn) {
        base.elemen = cpEn.elemen || base.elemen;
        base.cpText = cpEn.capaian || base.cpText;
      }
    }
  } catch (e) {}

  // Add asesmenPerMurid: ketunaan, gaya belajar, IAP, akademik kesiapan
  const asesmenPerMurid = muridList.map(m => {
    // 1. Ketunaan dari diagnosis disabilitas
    const diag = getDiagnosisRingkas(rombelNama, m.nama);
    const ketunaan = (diag && diag.success && diag.diagnosis && diag.diagnosis.length > 0)
      ? diag.diagnosis.map(d => d.nama).join(', ')
      : 'Belum diasesmen';

    // 2. Gaya belajar terkini
    const gb = getLatestGayaBelajar(rombelNama, m.nama);
    const gayaBelajar = gb ? {
      visual: gb.skorV, auditor: gb.skorA, kinestetik: gb.skorK, hasilAkhir: gb.hasilAkhir
    } : { visual: 0, auditor: 0, kinestetik: 0, hasilAkhir: '' };

    // 3. IAP terkini
    const iap = getLatestIAP(rombelNama, m.nama);
    const iapData = iap && iap.hasData ? iap : { hasData: false, instruments: {}, tanggal: '' };

    // 4. Akademik kesiapan (filter Kesiapan by rombel/murid/mapel/fase/elemen/tp)
    const akademik = getAkademikKesiapan(rombelNama, m.nama, mapel, fase, '', tpVal);
    const akademikKesiapan = akademik && akademik.list ? {
      kuat: akademik.list.filter(i => i.skor >= 3).map(i => {
        let label = '';
        if (i.skor === 1) label = 'Bantuan Penuh';
        else if (i.skor === 2) label = 'Banyak Bantuan';
        else if (i.skor === 3) label = 'Sedikit Bantuan';
        else if (i.skor === 4) label = 'Mandiri';
        return i.indikator + ' (' + label + ')';
      }),
      lemah: akademik.list.filter(i => i.skor > 0 && i.skor < 3).map(i => {
        let label = '';
        if (i.skor === 1) label = 'Bantuan Penuh';
        else if (i.skor === 2) label = 'Banyak Bantuan';
        else if (i.skor === 3) label = 'Sedikit Bantuan';
        else if (i.skor === 4) label = 'Mandiri';
        return i.indikator + ' (' + label + ')';
      })
    } : { kuat: [], lemah: [] };

    return {
      nama: m.nama,
      ketunaan: ketunaan,
      gayaBelajar: gayaBelajar,
      iap: iapData,
      akademikKesiapan: akademikKesiapan
    };
  });

  base.muridList = asesmenPerMurid;
  return base;
}

/* ================= TAHAP 1 (v5.9.31): KKTP INTERVAL + RAPOR ================= */
const KKTP_SKALA_DEFAULT_SRV_ = [[1, 70], [71, 74], [75, 85], [86, 100]];

/** Skala interval KKTP global (Settings.KKTPSkala) — 4 pasang [min,max]. */
function getKKTPSkalaGlobal_(ss) {
  try {
    const st = getSettingsMap_(ss);
    const aktif = String(st.SekolahAktif || SEKOLAH_DEFAULT_);
    const raw = st['KKTPSkala_' + aktif] || st.KKTPSkala || 'null';
    const p = JSON.parse(raw);
    if (_kktpSkalaValid_(p)) return p.map(x => [Number(x[0]), Number(x[1])]);
  } catch (e) { /* skala tidak valid: pakai default */ }
  return KKTP_SKALA_DEFAULT_SRV_.map(x => x.slice());
}

/** Semua override KKTP per TP (Fase+TA+Kurikuler+TP_ID) untuk sekolah aktif + resolusi KodeTP. */
function getKKTPIntervalInfo_(ss) {
  const skala = getKKTPSkalaGlobal_(ss);
  const aktif = _sekolahAktif_(ss);
  const perTP = {};
  try {
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP)).forEach(r => {
      const id = String(r.ID || '').trim();
      if (!id) return;
      perTP[id] = {
        kodeTP: String(r.KodeTP || '').trim(),
        kurikulerId: String(r.KurikulerID || '').trim(),
        fase: String(r.Fase || '').trim().toUpperCase(),
        tahunAjaran: String(r.TahunAjaran || '').trim()
      };
    });
  } catch (e) { Logger.log('⚠ getKKTPIntervalInfo_ TP: ' + e.message); }
  const overrides = [];
  const sh = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
  if (sh && sh.getLastRow() > 1) {
    const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    const iFase = col('Fase'), iTa = col('TahunAjaran'), iKid = col('KurikulerID'), iTp = col('TP_ID');
    const iKktp = col('KKTP'), iInterval = col('IntervalJson'), iSid = col('SekolahID');
    if (iTp >= 0) {
      sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
        const sid = iSid >= 0 ? String(r[iSid] || '').trim() : '';
        if (sid && sid !== aktif) return;
        const tpId = String(r[iTp] || '').trim();
        if (!tpId) return;
        const meta = perTP[tpId] || {};
        let names = ['', '', '', ''], ket = '', skalaRow = null;
        try {
          const j = JSON.parse(String((iInterval >= 0 ? r[iInterval] : '') || '{}'));
          if (Array.isArray(j.names)) names = j.names;
          ket = String(j.ket || '');
          if (Array.isArray(j.skala) && j.skala.length === 3) skalaRow = j.skala.map(Number);
        } catch (e) { /* IntervalJson kosong/rusak: pakai default */ }
        const kktpRaw = iKktp >= 0 ? r[iKktp] : '';
        overrides.push({
          fase: String((iFase >= 0 ? r[iFase] : '') || meta.fase || '').trim().toUpperCase(),
          tahunAjaran: String((iTa >= 0 ? r[iTa] : '') || meta.tahunAjaran || '').trim(),
          kurikulerId: String((iKid >= 0 ? r[iKid] : '') || meta.kurikulerId || '').trim(),
          tpId: tpId,
          kodeTP: meta.kodeTP || '',
          kktp: String(kktpRaw == null ? '' : kktpRaw).trim(),
          names: names,
          ket: ket,
          skala: skalaRow
        });
      });
    }
  }
  return { skala: skala, overrides: overrides };
}

/* ---------- RAPOR (catatan wali, kenaikan kelas, serah terima) ---------- */
const RAPOR_HEADERS_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID',
  'CatatanWali', 'Keputusan', 'KelasTujuan', 'KeputusanCatatan',
  'TglSerah', 'Penerima', 'Hubungan', 'KetSerah', 'UpdatedAt', 'DeskripsiKoku', 'SekolahID'
];
const RAPOR_JENIS_ = {
  catatan: ['CatatanWali', 'DeskripsiKoku'],
  kenaikan: ['Keputusan', 'KelasTujuan', 'KeputusanCatatan'],
  serah: ['TglSerah', 'Penerima', 'Hubungan', 'KetSerah']
};
const RAPOR_KEPUTUSAN_ = ['Naik Kelas', 'Tidak Naik Kelas', 'Lulus', 'Tidak Lulus'];
const RAPOR_HUBUNGAN_ = ['Ayah', 'Ibu', 'Wali', 'Murid', 'Peserta Didik', 'Lainnya'];

function getRaporListMapped_(ss, kelasId) {
  return _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.RAPOR_MURID, RAPOR_HEADERS_))
    .filter(r => String(r.KelasID || '') === String(kelasId))
    .map(r => ({
      muridId: String(r.MuridID || ''),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || 'Ganjil'),
      catatanWali: String(r.CatatanWali || ''),
      deskripsiKoku: String(r.DeskripsiKoku || ''),
      keputusan: String(r.Keputusan || ''),
      kelasTujuan: String(r.KelasTujuan || ''),
      keputusanCatatan: String(r.KeputusanCatatan || ''),
      tglSerah: formatDateYMD_(r.TglSerah),
      penerima: String(r.Penerima || ''),
      hubungan: String(r.Hubungan || ''),
      ketSerah: String(r.KetSerah || '')
    }));
}

/** Jumlah Hadir/Sakit/Izin/Alpa per murid per TA + semester (dihitung di server). */
function getRaporPresensiRekap_(ss, kelasId) {
  const agg = {};
  getPresensiListMapped_(ss).forEach(p => {
    if (String(p.kelasId) !== String(kelasId) || !p.muridId) return;
    const k = String(p.status || '').trim().toUpperCase().charAt(0);
    if (!k || 'HSIA'.indexOf(k) === -1) return;
    const key = [p.muridId, p.tahunAjaran, p.semester].join('|');
    const a = agg[key] || (agg[key] = { muridId: p.muridId, tahunAjaran: p.tahunAjaran, semester: p.semester, h: 0, s: 0, i: 0, a: 0 });
    a[k.toLowerCase()]++;
  });
  return Object.keys(agg).map(k => agg[k]);
}

/** Semua data menu Rapor: data penilaian + settings lengkap (media/logo/TTD) + presensi + rapor + org. */
function getRaporData(kelasId) {
  ensureSheetsInitialized_();
  const data = getPenilaianData(kelasId);
  const ss = _getSpreadsheet_();
  data.settings = hydrateSettingsMedia_(getSettingsMap_(ss));
  data.kelasId = data.kelasId || String(kelasId || '').trim();
  data.presensiRekap = data.kelasId ? getRaporPresensiRekap_(ss, data.kelasId) : [];
  data.raporList = data.kelasId ? getRaporListMapped_(ss, data.kelasId) : [];
  data.orgList = (getPengorganisasianListMapped_(ss, { matrix: false, ekskul: true }) || [])
    .filter(o => String(o.kelasId || '') === String(data.kelasId || ''));
  return data;
}

/** Pas foto murid aktif satu rombel (dimuat terpisah karena berukuran besar): { muridId: dataUrl }. */
function getRaporFoto(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const out = {};
  _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID)).forEach(r => {
    if (String(r.KelasID || '') !== String(kelasId)) return;
    if (String(r.StatusMurid || 'Aktif') !== 'Aktif') return;
    let url = String(r.FotoUrl || '');
    const fid = String(r.FotoFileId || '');
    if (fid) {
      const fresh = driveFileToDataUrl_(fid, 'image/jpeg');
      if (fresh) url = fresh;
    }
    if (url) out[String(r.ID || '')] = url;
  });
  return out;
}

function raporNilaiField_(header, v) {
  const s = String(v === undefined || v === null ? '' : v).trim();
  if (header === 'Keputusan') return RAPOR_KEPUTUSAN_.indexOf(s) !== -1 ? s : '';
  if (header === 'Hubungan') return RAPOR_HUBUNGAN_.indexOf(s) !== -1 ? s : '';
  if (header === 'TglSerah') return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
  if (header === 'CatatanWali') return s.slice(0, 1000);
  if (header === 'DeskripsiKoku') return s.slice(0, 5000);
  return s.slice(0, 300);
}

/**
 * payload = { jenis: 'catatan'|'kenaikan'|'serah', kelasId, tahunAjaran, semester,
 *             rows: [{ muridId, ...field }] }
 * Hanya kolom milik "jenis" yang diubah; kolom kelompok lain tidak tersentuh.
 */
function saveRaporMurid(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.RAPOR_MURID, RAPOR_HEADERS_);
    const hdrs = _ensureSheetHeaders_(sh, RAPOR_HEADERS_, RAPOR_HEADERS_);

    const jenis = String((payload && payload.jenis) || '');
    const fields = RAPOR_JENIS_[jenis];
    if (!fields) throw new Error('Jenis data rapor tidak dikenal.');
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const rows = (Array.isArray(payload.rows) ? payload.rows : []).filter(e => e && e.muridId);

    const lastRow = sh.getLastRow();
    const nCol = hdrs.length;
    const col = name => hdrs.indexOf(name);
    const data = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, nCol).getValues() : [];
    const index = {};
    data.forEach((row, i) => {
      const sid = col('SekolahID') >= 0 ? String(row[col('SekolahID')] || '').trim() : '';
      if (sid && sid !== aktif) return; // baris sekolah lain jangan tersentuh
      const id = String(row[col('ID')] || '');
      if (id) index[id] = i;
    });

    const nowIso = new Date().toISOString();
    rows.forEach(e => {
      const muridId = String(e.muridId);
      const id = ['R', kelasId, tahunAjaran, semester, muridId].join('|');
      const nilai = {};
      fields.forEach(f => { nilai[f] = raporNilaiField_(f, e[f.charAt(0).toLowerCase() + f.slice(1)]); });
      const kosong = fields.every(f => nilai[f] === '');

      let row;
      if (index[id] === undefined) {
        if (kosong) return; // jangan membuat baris kosong baru
        row = hdrs.map(() => '');
        row[col('ID')] = id;
        row[col('KelasID')] = kelasId;
        row[col('TahunAjaran')] = tahunAjaran;
        row[col('Semester')] = semester;
        row[col('MuridID')] = muridId;
        if (col('SekolahID') >= 0) row[col('SekolahID')] = aktif;
        index[id] = data.length;
        data.push(row);
      } else {
        row = data[index[id]];
      }
      fields.forEach(f => { if (col(f) !== -1) row[col(f)] = nilai[f]; });
      if (col('UpdatedAt') >= 0) row[col('UpdatedAt')] = nowIso;
    });

    if (data.length > 0) {
      const butuh = data.length + 1;
      if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
      const rng = sh.getRange(2, 1, data.length, nCol);
      rng.setNumberFormat('@');
      rng.setValues(data.map(r => r.map(c => (c === undefined || c === null ? '' : String(c)))));
    }
    return { success: true, kelasId: kelasId, raporList: getRaporListMapped_(ss, kelasId) };
  });
}

/** Tabel catatan wali kelas berdasarkan rata-rata nilai → Settings.RaporCatatanJson. */
function saveRaporCatatanTemplate(rows) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const clean = (Array.isArray(rows) ? rows : []).map(r => ({
      min: Math.max(0, Math.min(100, parseInt(r && r.min, 10))),
      max: Math.max(0, Math.min(100, parseInt(r && r.max, 10))),
      teks: String((r && r.teks) || '').trim().slice(0, 600)
    })).filter(r => !isNaN(r.min) && !isNaN(r.max) && r.min <= r.max && r.teks)
      .sort((a, b) => a.min - b.min);
    for (let i = 1; i < clean.length; i++) {
      if (clean[i].min <= clean[i - 1].max) throw new Error('Rentang nilai tumpang tindih: ' + clean[i - 1].min + '–' + clean[i - 1].max + ' dan ' + clean[i].min + '–' + clean[i].max + '.');
    }
    if (clean.length > 30) throw new Error('Maksimal 30 baris.');
    const current = getSettingsMap_(ss);
    current.RaporCatatanJson = clean.length ? JSON.stringify(clean) : '';
    saveSettingsMap_(ss, current);
    return { success: true, json: current.RaporCatatanJson };
  });
}

/* ============================================================
   KALENDER PENDIDIKAN (v5.9.33) — per Sekolah + Tahun Ajaran
   Disiapkan stand-alone, nanti bisa dibaca Prota/Promes & Pengorganisasian.
   Sheet: KalenderPendidikan
   Headers: ID, SekolahID, TahunAjaran, HariKerja, EventsJson, UpdatedAt
   ============================================================ */
const KAL_HEADERS_ = ['ID', 'SekolahID', 'TahunAjaran', 'HariKerja', 'EventsJson', 'UpdatedAt'];
const KAL_MAX_EVENTS_ = 400;
const KAL_MAX_JSON_ = 200000;
const KAL_SETTINGS_PICK_ = ['NamaSekolah', 'NamaKepsek', 'NIPKepsek', 'NamaGuru', 'NIP', 'TempatTTD', 'TanggalTTD',
  'NamaKepalaSekolah', 'NIPKepalaSekolah', 'TahunAjaranAktif', 'SemesterAktif'];
const KAL_SEKOLAH_PICK_ = ['ID', 'Nama', 'NPSN', 'Alamat', 'JenisSekolah', 'Kota', 'Kabupaten', 'KepalaSekolah', 'NIPKepsek'];

function kalGetSheet_(ss) {
  const name = (typeof SHEET_NAMES !== 'undefined' && SHEET_NAMES.KALENDER_PENDIDIKAN)
    ? SHEET_NAMES.KALENDER_PENDIDIKAN : 'KalenderPendidikan';
  return _getOrCreateSheet_(ss, name, KAL_HEADERS_);
}

function kalSafeParseEvents_(raw) {
  if (!raw) return [];
  try {
    const arr = JSON.parse(String(raw));
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

/** Validasi tanggal YYYY-MM-DD benar-benar ada di kalender (tolak 2026-02-31). */
function _kalValidYmd_(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return false;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

/** Tahun ajaran berjalan menurut waktu Asia/Jakarta (mulai Juli). */
function _kalRunningTA_() {
  let y = new Date().getFullYear(), m = new Date().getMonth() + 1;
  try {
    const p = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
    y = Number(p.slice(0, 4)); m = Number(p.slice(5, 7));
  } catch (e) { /* fallback Date lokal */ }
  return m >= 7 ? (y + '/' + (y + 1)) : ((y - 1) + '/' + y);
}

/** Daftar TA terdaftar (unik, urut terbaru) + TA aktif + info fallback TA berjalan. */
function _kalTaInfo_(ss, settings) {
  const taSheet = readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN) || [];
  const set = {};
  const list = [];
  taSheet.forEach(r => {
    const raw = String(r.Tahun || '').trim();
    const t = _normTAStr_(raw) || raw;
    if (t && !set[t]) { set[t] = true; list.push(t); }
  });
  list.sort().reverse();
  const registered = list.length > 0;
  const running = _kalRunningTA_();
  let taAktif = _normTAStr_(settings && settings.TahunAjaranAktif) || '';
  if (!taAktif || (registered && !set[taAktif])) taAktif = list[0] || running;
  return { list: list, set: set, registered: registered, taAktif: taAktif, running: running };
}

/** Hapus baris fisik KalenderPendidikan berdasarkan predikat rec {ID, SekolahID, TahunAjaran}. */
function _kalHapusBaris_(ss, matchFn) {
  let sh = null;
  try {
    const name = (typeof SHEET_NAMES !== 'undefined' && SHEET_NAMES.KALENDER_PENDIDIKAN)
      ? SHEET_NAMES.KALENDER_PENDIDIKAN : 'KalenderPendidikan';
    sh = ss.getSheetByName(name);
  } catch (e) { sh = null; }
  if (!sh || sh.getLastRow() < 2) return 0;
  const nCol = Math.max(1, sh.getLastColumn());
  const hdr = sh.getRange(1, 1, 1, nCol).getValues()[0].map(v => String(v == null ? '' : v).trim());
  const iId = hdr.indexOf('ID'), iSek = hdr.indexOf('SekolahID'), iTa = hdr.indexOf('TahunAjaran');
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues();
  const toDel = [];
  rows.forEach((row, ri) => {
    if (!matchFn) return;
    const rec = {
      ID: iId >= 0 ? String(row[iId] == null ? '' : row[iId]).trim() : '',
      SekolahID: iSek >= 0 ? String(row[iSek] == null ? '' : row[iSek]).trim() : '',
      TahunAjaran: iTa >= 0 ? (_normTAStr_(row[iTa]) || String(row[iTa] == null ? '' : row[iTa]).trim()) : ''
    };
    try { if (matchFn(rec)) toDel.push(ri + 2); } catch (e) { /* abaikan baris rusak */ }
  });
  toDel.sort((a, b) => b - a).forEach(r => sh.deleteRow(r));
  return toDel.length;
}

function getKalenderData(tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const sekolahId = _sekolahAktif_(ss);
  const taInfo = _kalTaInfo_(ss, settings);
  let taList = taInfo.list.slice();
  const requested = _normTAStr_(tahunAjaran) || String(tahunAjaran || '').trim();
  let ta = requested || taInfo.taAktif;
  if (!taInfo.registered) {
    // Daftar TA kosong -> fallback TA berjalan (jangan menambah TA fiktif ke daftar).
    ta = taInfo.taAktif;
    taList = [ta];
  } else if (!taInfo.set[ta]) {
    throw new Error('Tahun Ajaran ' + (ta || '-') + ' tidak terdaftar di menu Tahun Ajaran.');
  }

  // Info sekolah aktif (hanya field yang dipakai kop & TTD).
  let sekolahInfo = {};
  try {
    const sRows = readSheetObjects_(ss, SHEET_NAMES.SEKOLAH) || [];
    const found = sRows.find(r => String(r.ID || r.SekolahID || '') === sekolahId);
    if (found) {
      KAL_SEKOLAH_PICK_.forEach(k => {
        if (found[k] !== undefined && found[k] !== null) sekolahInfo[k] = found[k];
      });
    }
  } catch (e) { /* opsional */ }

  // Settings ringkas: hanya field yang dibutuhkan Kalender (bukan seluruh map Settings).
  const settingsRingkas = {};
  KAL_SETTINGS_PICK_.forEach(k => {
    if (settings[k] !== undefined && settings[k] !== null) settingsRingkas[k] = settings[k];
  });
  settingsRingkas.TahunAjaranAktif = taInfo.taAktif;

  const sh = kalGetSheet_(ss);
  const targetId = ['KAL', sekolahId, ta].join('|');
  const rows = readSheetObjects_(ss, sh.getName()) || [];
  let candidates = rows.filter(r => String(r.ID || '').trim() === targetId);
  if (!candidates.length) {
    // Fallback baris lama tanpa ID / ID lama: cocokkan SekolahID + TA ternormalisasi.
    candidates = rows.filter(r =>
      String(r.SekolahID || '') === sekolahId &&
      (_normTAStr_(r.TahunAjaran) || String(r.TahunAjaran || '').trim()) === ta
    );
  }
  let rec = null;
  candidates.forEach(c => {
    if (!rec || String(c.UpdatedAt || '') >= String(rec.UpdatedAt || '')) rec = c;
  });

  return {
    sekolahId: sekolahId,
    tahunAjaran: ta,
    tahunAjaranAktif: taInfo.taAktif,
    tahunAjaranList: taList,
    taFallback: !taInfo.registered,
    hariKerja: (rec && Number(rec.HariKerja) === 6) ? 6 : 5,
    events: rec ? kalSafeParseEvents_(rec.EventsJson) : [],
    updatedAt: rec ? String(rec.UpdatedAt || '') : '',
    settings: settingsRingkas,
    sekolahInfo: sekolahInfo
  };
}

function saveKalenderData(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const sekolahId = _sekolahAktif_(ss);
    const settings = getSettingsMap_(ss);
    const taIn = String(p.tahunAjaran || settings.TahunAjaranAktif || '').trim();
    if (!taIn) throw new Error('Tahun Ajaran wajib dipilih.');
    const ta = _normTAStr_(taIn);
    if (!ta) throw new Error('Format Tahun Ajaran tidak valid. Gunakan YYYY/YYYY, contoh 2026/2027.');
    const taInfo = _kalTaInfo_(ss, settings);
    if (taInfo.registered && !taInfo.set[ta]) {
      throw new Error('Tahun Ajaran ' + ta + ' tidak terdaftar di menu Tahun Ajaran.');
    }
    const tahunAwal = Number(ta.slice(0, 4));
    const rangeStart = tahunAwal + '-07-01';
    const rangeEnd = (tahunAwal + 1) + '-06-30';
    const hariKerja = Number(p.hariKerja) === 6 ? 6 : 5;
    const allowedKat = {
      libur_nasional: 1, libur_semester: 1, asesmen: 1,
      kegiatan: 1, rapor: 1, efektif: 1, tidak_efektif: 1
    };
    const rawEvents = Array.isArray(p.events) ? p.events : [];
    if (rawEvents.length > KAL_MAX_EVENTS_) {
      throw new Error('Jumlah kegiatan melebihi batas maksimal ' + KAL_MAX_EVENTS_ + ' per Tahun Ajaran.');
    }
    const seenIds = {};
    const cleanEvents = [];
    rawEvents.forEach((e, i) => {
      if (!e || typeof e !== 'object') return;
      let start = String(e.start || '').trim().slice(0, 10);
      let end = String(e.end || start).trim().slice(0, 10);
      if (!_kalValidYmd_(start) || !_kalValidYmd_(end)) {
        throw new Error('Tanggal kegiatan tidak valid (harus tanggal nyata berformat YYYY-MM-DD).');
      }
      if (start > end) { const tmp = start; start = end; end = tmp; }
      const label = String(e.label || '').replace(/\s+/g, ' ').trim().slice(0, 120);
      if (!label) return; // baris rusak tanpa label diabaikan
      if (start < rangeStart || end > rangeEnd) {
        throw new Error('Kegiatan "' + label + '" berada di luar rentang Tahun Ajaran ' + ta + ' (1 Juli – 30 Juni).');
      }
      const kat = allowedKat[e.kategori] ? e.kategori : 'kegiatan';
      let id = String(e.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
      if (!id || seenIds[id]) {
        const base = 'ev_' + Date.now() + '_' + i;
        id = base;
        let n = 1;
        while (seenIds[id]) id = base + '_' + (n++);
      }
      seenIds[id] = true;
      cleanEvents.push({ id: id, start: start, end: end, label: label, kategori: kat });
    });
    cleanEvents.sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));

    const eventsJson = JSON.stringify(cleanEvents);
    if (eventsJson.length > KAL_MAX_JSON_) {
      throw new Error('Data kegiatan terlalu besar untuk disimpan. Kurangi jumlah/panjang keterangan kegiatan.');
    }

    const sh = kalGetSheet_(ss);
    _ensureSheetHeaders_(sh, KAL_HEADERS_, KAL_HEADERS_);
    const id = ['KAL', sekolahId, ta].join('|');

    // Pindai baris fisik: cari kanonik (UpdatedAt terbaru) + baris duplikat/lama.
    const lastRow = sh.getLastRow();
    const nCol = Math.max(1, sh.getLastColumn());
    const hdr = sh.getRange(1, 1, 1, nCol).getValues()[0].map(v => String(v == null ? '' : v).trim());
    const iId = hdr.indexOf('ID'), iSek = hdr.indexOf('SekolahID'), iTa = hdr.indexOf('TahunAjaran'), iUpd = hdr.indexOf('UpdatedAt');
    const rowsPhys = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, nCol).getValues() : [];
    let canonRow = -1, canonUpd = '', canonId = '';
    const dupRows = [];
    rowsPhys.forEach((row, ri) => {
      const rid = iId >= 0 ? String(row[iId] == null ? '' : row[iId]).trim() : '';
      const rSek = iSek >= 0 ? String(row[iSek] == null ? '' : row[iSek]).trim() : '';
      const rTa = iTa >= 0 ? (_normTAStr_(row[iTa]) || String(row[iTa] == null ? '' : row[iTa]).trim()) : '';
      const matchId = rid === id;
      const matchLegacy = rTa === ta && (rSek === sekolahId || (rSek === '' && sekolahId === SEKOLAH_DEFAULT_));
      if (!matchId && !matchLegacy) return;
      const upd = iUpd >= 0 ? String(row[iUpd] == null ? '' : row[iUpd]).trim() : '';
      const rowNo = ri + 2;
      if (canonRow < 0 || upd >= canonUpd) { canonRow = rowNo; canonUpd = upd; canonId = rid; }
      dupRows.push(rowNo);
    });

    // Optimistic concurrency: tolak bila data sudah diubah pengguna/perangkat lain sejak dimuat.
    const baseUpd = (p.baseUpdatedAt === undefined || p.baseUpdatedAt === null) ? '' : String(p.baseUpdatedAt).trim();
    if (baseUpd) {
      if (canonRow < 0 || canonUpd !== baseUpd) {
        throw new Error('Kalender Pendidikan telah diubah oleh pengguna/perangkat lain. Muat ulang data sebelum menyimpan.');
      }
    }

    const nowIso = new Date().toISOString();
    const rowObj = {
      ID: id,
      SekolahID: sekolahId,
      TahunAjaran: ta,
      HariKerja: String(hariKerja),
      EventsJson: eventsJson,
      UpdatedAt: nowIso
    };
    const hdrs = _ensureSheetHeaders_(sh, KAL_HEADERS_, KAL_HEADERS_);
    const vals = hdrs.map(h => (rowObj[h] !== undefined ? rowObj[h] : ''));
    const targetRow = canonRow > 0 ? canonRow : (sh.getLastRow() + 1);
    if (targetRow > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), Math.max(10, targetRow - sh.getMaxRows()));
    const rng = sh.getRange(targetRow, 1, 1, hdrs.length);
    rng.setNumberFormat('@');
    rng.setValues([vals]);

    // Hapus baris duplikat fisik (kunci SekolahID+TA) selain baris kanonik.
    dupRows.filter(r => r !== targetRow).sort((a, b) => b - a).forEach(r => sh.deleteRow(r));

    try { _dashCacheClear_(); } catch (e) { /* cache opsional */ }
    return {
      success: true,
      id: id,
      sekolahId: sekolahId,
      tahunAjaran: ta,
      hariKerja: hariKerja,
      events: cleanEvents,
      updatedAt: nowIso
    };
  });
}

/* ============================================================
   PEMBIMBINGAN (v5.9.34) — Prestasi, Bimbingan, Panggilan Ortu, Home Visit
   Sheet: Pembimbingan (satu tabel terpadu per Sekolah aktif)
   ============================================================ */
const PMB_HEADERS_ = [
  'ID', 'SekolahID', 'Jenis', 'TahunAjaran', 'Semester',
  'KelasID', 'MuridID', 'Tanggal', 'Judul', 'Kategori',
  'Tingkat', 'Status', 'Deskripsi', 'TindakLanjut',
  'PihakTerkait', 'Lokasi', 'UpdatedAt'
];
const PMB_JENIS_ALLOWED_ = { prestasi: 1, bimbingan: 1, panggilan: 1, homevisit: 1, mutasi: 1 };

function pmbGetSheet_(ss) {
  const name = (typeof SHEET_NAMES !== 'undefined' && SHEET_NAMES.PEMBIMBINGAN)
    ? SHEET_NAMES.PEMBIMBINGAN : 'Pembimbingan';
  return _getOrCreateSheet_(ss, name, PMB_HEADERS_);
}

function getPembimbinganData(jenis, kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const j = PMB_JENIS_ALLOWED_[jenis] ? jenis : 'prestasi';
  const settings = getSettingsMap_(ss);
  const sekolahId = _sekolahAktif_(ss);
  const rombelList = getRombelList() || [];
  const muridList = getMuridListMapped_(ss, true, rombelList) || [];
  const kId = String(kelasId || '').trim();

  let sekolahInfo = {};
  try {
    const sRows = readSheetObjects_(ss, SHEET_NAMES.SEKOLAH) || [];
    const found = sRows.find(r => String(r.ID || r.SekolahID || '') === sekolahId);
    if (found) sekolahInfo = found;
  } catch (e) { /* opsional */ }

  const sh = pmbGetSheet_(ss);
  const raw = readSheetObjects_(ss, sh.getName()) || [];
  const items = raw
    .filter(r => String(r.SekolahID || '') === sekolahId || !r.SekolahID)
    .filter(r => String(r.Jenis || '').toLowerCase() === j)
    .filter(r => !kId || String(r.KelasID || '') === kId)
    .map(r => ({
      id: String(r.ID || ''),
      sekolahId: String(r.SekolahID || sekolahId),
      jenis: String(r.Jenis || j),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || ''),
      kelasId: String(r.KelasID || ''),
      muridId: String(r.MuridID || ''),
      tanggal: formatDateYMD_(r.Tanggal),
      judul: String(r.Judul || ''),
      kategori: String(r.Kategori || ''),
      tingkat: String(r.Tingkat || ''),
      status: String(r.Status || ''),
      deskripsi: String(r.Deskripsi || ''),
      tindakLanjut: String(r.TindakLanjut || ''),
      pihakTerkait: String(r.PihakTerkait || ''),
      lokasi: String(r.Lokasi || ''),
      updatedAt: String(r.UpdatedAt || '')
    }))
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '') || (b.updatedAt || '').localeCompare(a.updatedAt || ''));

  return {
    jenis: j,
    kelasId: kId,
    sekolahId: sekolahId,
    tahunAjaranAktif: String(settings.TahunAjaranAktif || ''),
    semesterAktif: String(settings.SemesterAktif || 'Ganjil'),
    rombelList: rombelList,
    muridList: muridList,
    items: items,
    settings: settings,
    sekolahInfo: sekolahInfo
  };
}

function savePembimbinganItem(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const j = PMB_JENIS_ALLOWED_[p.jenis] ? p.jenis : '';
    if (!j) throw new Error('Jenis pembimbingan tidak valid.');
    const judul = String(p.judul || '').trim();
    if (!judul) throw new Error('Judul / topik wajib diisi.');
    if (!p.muridId) throw new Error('Murid wajib dipilih.');
    if (!p.tanggal) throw new Error('Tanggal wajib diisi.');

    const sekolahId = _sekolahAktif_(ss);
    const settings = getSettingsMap_(ss);
    const sh = pmbGetSheet_(ss);
    const id = String(p.id || ('PMB-' + j.toUpperCase().slice(0, 3) + '-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100)));
    const nowIso = new Date().toISOString();
    const rowValues = [
      id,
      sekolahId,
      j,
      String(p.tahunAjaran || settings.TahunAjaranAktif || ''),
      String(p.semester || settings.SemesterAktif || 'Ganjil'),
      String(p.kelasId || ''),
      String(p.muridId || ''),
      String(p.tanggal || '').slice(0, 10),
      judul.slice(0, 160),
      String(p.kategori || '').slice(0, 80),
      String(p.tingkat || '').slice(0, 80),
      String(p.status || '').slice(0, 80),
      String(p.deskripsi || '').slice(0, 1500),
      String(p.tindakLanjut || '').slice(0, 1000),
      String(p.pihakTerkait || '').slice(0, 160),
      String(p.lokasi || '').slice(0, 200),
      nowIso
    ];

    const rowIdx = p.id ? _findRowById_(sh, id) : -1;
    if (rowIdx > 0) {
      const rng = sh.getRange(rowIdx, 1, 1, PMB_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    } else {
      const nextRow = sh.getLastRow() + 1;
      if (sh.getMaxRows() < nextRow) sh.insertRowsAfter(sh.getMaxRows(), 20);
      const rng = sh.getRange(nextRow, 1, 1, PMB_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    }
    return { success: true, id: id, updatedAt: nowIso };
  });
}

function deletePembimbinganItem(id) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = pmbGetSheet_(ss);
    const rowIdx = _findRowById_(sh, String(id || ''));
    if (rowIdx < 2) throw new Error('Data tidak ditemukan.');
    sh.deleteRow(rowIdx);
    return { success: true, id: String(id) };
  });
}

/* ============================================================
   DOKUMEN KELAS (v5.9.36) — Cover, Statistik, Struktur, Denah, Inventaris
   Sheet: DokumenKelas (JSON per SekolahID + KelasID + Jenis)
   ============================================================ */
const DOK_HEADERS_ = ['ID', 'SekolahID', 'KelasID', 'Jenis', 'DataJson', 'UpdatedAt'];

function dokGetSheet_(ss) {
  const name = (typeof SHEET_NAMES !== 'undefined' && SHEET_NAMES.DOKUMEN_KELAS)
    ? SHEET_NAMES.DOKUMEN_KELAS : 'DokumenKelas';
  return _getOrCreateSheet_(ss, name, DOK_HEADERS_);
}

function getDokumenKelasData(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const sekolahId = _sekolahAktif_(ss);
  const rombelList = getRombelList() || [];
  const muridList = getMuridListMapped_(ss, true, rombelList) || [];
  const kId = String(kelasId || (rombelList[0] ? rombelList[0].id : '')).trim();

  let sekolahInfo = {};
  try {
    const sRows = readSheetObjects_(ss, SHEET_NAMES.SEKOLAH) || [];
    const found = sRows.find(r => String(r.ID || r.SekolahID || '') === sekolahId);
    if (found) sekolahInfo = found;
  } catch (e) { /* opsional */ }

  const sh = dokGetSheet_(ss);
  const rows = readSheetObjects_(ss, sh.getName()) || [];
  const saved = {};
  rows.forEach(r => {
    if (String(r.SekolahID || '') !== sekolahId) return;
    if (String(r.KelasID || '') !== kId) return;
    const j = String(r.Jenis || '').trim();
    if (!j) return;
    try { saved[j] = JSON.parse(String(r.DataJson || '{}')); } catch (e) { saved[j] = {}; }
  });

  return {
    sekolahId: sekolahId,
    kelasId: kId,
    tahunAjaranAktif: String(settings.TahunAjaranAktif || ''),
    semesterAktif: String(settings.SemesterAktif || 'Ganjil'),
    rombelList: rombelList,
    muridList: muridList,
    saved: saved,
    settings: settings,
    sekolahInfo: sekolahInfo
  };
}

function saveDokumenKelasData(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const sekolahId = _sekolahAktif_(ss);
    const kId = String(p.kelasId || '').trim();
    const jenis = String(p.jenis || '').trim().toLowerCase();
    if (!kId) throw new Error('Kelas wajib dipilih.');
    if (!{ struktur: 1, denah: 1, inventaris: 1, cover: 1 }[jenis]) throw new Error('Jenis dokumen tidak valid.');

    const sh = dokGetSheet_(ss);
    const id = ['DOK', sekolahId, kId, jenis].join('|');
    const nowIso = new Date().toISOString();
    const rowValues = [id, sekolahId, kId, jenis, JSON.stringify(p.data || {}), nowIso];
    const rowIdx = _findRowById_(sh, id);
    if (rowIdx > 0) {
      const rng = sh.getRange(rowIdx, 1, 1, DOK_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    } else {
      const nextRow = sh.getLastRow() + 1;
      if (sh.getMaxRows() < nextRow) sh.insertRowsAfter(sh.getMaxRows(), 10);
      const rng = sh.getRange(nextRow, 1, 1, DOK_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    }
    return { success: true, id: id, jenis: jenis, kelasId: kId, updatedAt: nowIso };
  });
}

