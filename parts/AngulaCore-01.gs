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
