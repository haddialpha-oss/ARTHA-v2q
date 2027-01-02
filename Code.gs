/**
 * ARTHA v.2 — Code.gs (inti: doGet+favicon, setup, helper, getBuildInfo)
 * ════════════════════════════════════════════════════
 * LOG (3 entri terakhir; riwayat lengkap: git log)
 * v5.9.77 02-01-2027: PERBAIKAN DETAIL KELENGKAPAN KURIKULER - frontend saja (07_kelengkapan.html + styles.html): tab TP teks petunjuk (ID kkTpHint) dipindah satu baris dengan kolom pencarian, teks di kiri tebal, kolom pencarian di kanan berdekatan dengan tombol Collapse/Expand Semua; tab DPL subdimensi (.kk-dpl-sub) diberi indentasi ke dalam (margin-left + border-left + padding-left) agar tidak sejajar dengan dimensi utama; penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.76 02-01-2027: PERBAIKAN HEADER KELENGKAPAN KURIKULER - frontend saja (styles.html + komentar 07_kelengkapan.html): topbar #page-kelengkapan .kk-topbar diubah dari position:sticky menjadi position:relative sehingga ikut terscroll dan tidak tabrakan dengan kartu lain; tampilan tetap sama; penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.75 02-01-2027: REDESIGN UI/UX KELENGKAPAN KURIKULER - frontend saja (Index.html, 06_kurikuler.html, 07_kelengkapan.html, 01_state.html, 02_dashboard.html, 90_boot.html, styles.html): topbar sticky terpadu + 3 tab kartu KPI + dirty dot, TP accordion/pencarian/auto-grow, DPL banner/filter/reset/grid/badge deskripsi, Ekskul grid + modal tambah ekskul + hapus hanya non-master, dirty bar global + Batalkan, simpan global hanya bagian dirty (RPC per bagian tetap), guard perubahan rombel/semester/Muat Ulang/pindah halaman/beforeunload, CSS .kk-* scoped #page-kelengkapan palet lavender ARTHA; backend tidak berubah, payload DPL tetap membawa alokasiWaktu/keterangan; penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.74 02-01-2027: PERBAIKAN CETAK/PDF PERENCANAAN - frontend saja (styles.html): zoom print #page-perencanaan 1.3 -> 1 agar tabel tidak terpotong di kanan, .prm-tbl print memakai table-layout fixed lebar 100% + lebar kolom proporsional untuk tabel ATP, KKTP, dan TP sehingga garis kanan tampil, placeholder .prm-input/.prm-textarea disembunyikan saat cetak (teks "Catatan" per baris tidak ikut tercetak), Promes memakai named page A4 landscape (body:has(#rencTabPanel[aria-labelledby="rencTabBtn_promes"]){page:prm-landscape}) + penyesuaian grid/tabel Promes cetak; penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.73 02-01-2027: PERBAIKAN TEXTAREA CP PERENCANAAN - frontend saja (14_perencanaan.html + styles.html): textarea Deskripsi Capaian Pembelajaran pada tab CP kini memakai gaya .prm-input (sebelumnya tanpa .prm-input sehingga tampil kotak default browser dengan bingkai hitam), ditambah .prm-textarea base input + style khusus .prm-cp-body .prm-textarea (border berwarna lavender #c1b2e6, sudut membulat 14px, latar gradasi lembut, hover & focus ring ungu); penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.72 02-01-2027: PERBAIKAN ATP TABEL PERENCANAAN - frontend saja (14_perencanaan.html + styles.html): urutan baris tabel ATP kembali ke urutan alami Elemen/CP (allRows), kolom ATP menampilkan urutan alur berdasarkan urutTP (tie-breaker kodeTP) yang disandingkan per baris dengan badge nomor urut ATP, badge kode TP, teks "Kode TP. Teks TP", dan badge Tingkat; badge/chip baru .prm-atp-seq/.prm-atp-text; penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.71 02-01-2027: PERBAIKAN UI/UX PERENCANAAN PEMBELAJARAN - frontend saja (14_perencanaan.html + 15_perencanaan2.html + styles.html): topbar & segmented tab ikut terscroll (tidak sticky sehingga tidak saling menimpa), textarea CP/TP proporsional (width 100%, autogrow dibatasi min/max + scroll internal), urutan baris ATP Tabel mengikuti alur ATP/Prota (a.urut) seperti ATP Grafis dengan fallback urutTP, jumlah pekan per bulan Promes sinkron Kalender Pendidikan (4/5 pekan per bulan; fallback 5 pekan) + auto-distribusi memakai total pekan grid; penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.70 02-01-2027: REDESIGN UI/UX PERENCANAAN PEMBELAJARAN - frontend saja (14_perencanaan.html + 15_perencanaan2.html + styles.html), tanpa perubahan perilaku backend: topbar sticky (Fase/Mapel/TA, status simpan, AI Prompt, Cetak, Simpan global berurutan CP-TP-ATP/Prota-Promes-KKTP), 6 tab segmented stat-card live, floating dirty bar + drawer prompt, CP kartu per elemen, TP accordion elemen + banner duplikat, ATP satu tab dengan toggle Info Tabel/Info Grafis (timeline vertikal; legenda elemen clickable sebagai filter; cetak selalu semua elemen), Prota kartu alokasi + filter tingkat + tabel bergaya, Promes toolbar + grid berwarna + legenda, KKTP ringkasan interval berwarna + modal skala kartu, CSS .prm-* dan .atp-* scoped #page-perencanaan + aturan cetak/aksesibilitas; sinkron mirror & regen parts.
 * v5.9.69 02-01-2027: TINDAK LANJUT AUDIT PERENCANAAN PEMBELAJARAN P0-P2 — backend: ID deterministik per SekolahID untuk CP/TP/ATP/Prota/Promes/KKTP + migrasi baris legacy, tulis batch via _tulisUlangScope_, validasi/clamp payload (alokasi, urut TP duplikat, CP_ID scope, minggu 0-40, 500 TP), Prota/ATP satu sumber, alokasiCustom persisten di Settings, skala KKTP per sekolah, cascade hapus CP->TP + bersih referensi, cleanup Perencanaan saat hapus TA/Rombel; frontend: state per konteks bertoken, guard loading/error/dirty, sinkron state pasca-simpan tanpa load penuh, Prota filter/cetak & Promes/KKTP divalidasi, guard navigasi/ganti sekolah, a11y & target sentuh; sinkron mirror & regen parts.
 * v5.9.68 02-01-2027: TAB KALENDER PENDIDIKAN MODEL STAT-CARD - frontend saja (21_kalender.html + styles.html): tab Kalender, Matriks, Minggu Efektif memakai segmented stat-card seperti Data Kurikuler (label + nilai + subjudul + ikon + garis aktif, role tab/aria-selected, responsif, tersembunyi saat cetak); penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.67 02-01-2027: PENYEMPURNAAN KALENDER PENDIDIKAN - frontend saja (21_kalender.html + styles.html): legenda interaktif sorot kategori di Kalender & Matriks (+ reset, aria-pressed), kode kategori di sel hari kalender, tombol Cetak/PDF di header semua tab, pengerasan CSS cetak (print-color-adjust exact, break-inside avoid, reset sorotan saat cetak), sel akhir pekan Matriks dapat diklik, tooltip/aria pekan Matriks, hint toolbar, perbaikan label preset Libur Awal Tahun Semester Genap, tombol Kosongkan Semua Kegiatan (konfirmasi jumlah+TA, undo, tetap lewat Simpan); penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.65 02-01-2027: PERAPIAN CETAK PDF PENJADWALAN - frontend saja (09_penjadwalan.html + styles.html): tabel cetak bersudut tegas tanpa radius/border kartu, izinkan halaman lanjut dengan header tabel berulang, sembunyikan ikon & progres terisi pada sub-sel cetak, chip kegiatan jadi teks polos, perbaiki label penandatangan ganda 'Guru Kelas Kelas X'; penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.64 02-01-2027: PENYEMPURNAAN UI/UX PENJADWALAN PAKET 1-3 - frontend saja (09_penjadwalan.html + styles.html) tanpa perubahan perilaku/kontrak backend: pengaturan collapsible + ringkasan, legenda warna, KPI Slot Paralel & selisih, badge status recap/progres paralel, badge TA Aktif, modal paralel dengan mapel ter-enroll per murid + indikator sel live, header/subjudul & microcopy matriks berikon; penanda versi dinaikkan; sinkron mirror & regen parts.
 * v5.9.63 02-01-2027: P0-P2 AUDIT PENJADWALAN & KONSUMEN - integritas data jadwal (sanitasi config/grid + kunci slot, dedupe baris kanonik & pembersihan duplikat saat simpan, cache Dashboard dibersihkan), payload Penjadwalan per kelas/TA, filter jadwal TA+semester di Jurnal & Dashboard, aksesibilitas slot/modal, cetak Penjadwalan A4 landscape (named page jdw-schedule), hapus TA/Kurikuler memeriksa seluruh relasi; sinkron mirror & regen parts.
 * v5.9.62 02-01-2027: KONTRAK RELASI KALENDER -> PENGORGANISASIAN -> PENJADWALAN - Jadwal wajib membaca target dari Pengorganisasian tersimpan (tanpa fallback matriks default), validasi rombel/TA/semester/pola/config/grid + wajib Pengorganisasian berisi mapel di savePenjadwalan, simpan metadata sumber (sourceOrgId/sourceOrgUpdatedAt/sourceTargetSig), normalisasi TA lintas Kalender/Pengorganisasian/Jadwal termasuk lookup/save Kalender, header aman via _ensureSheetHeaders_/_writeRowObjByHeader_, grid orphan ditandai tidak dihapus, dirty guard + beforeunload Penjadwalan, banner target basi & saran Kalender (non-mengikat); sinkron mirror & regen parts.
 * v5.9.61 02-01-2027: PERBAIKAN ORIENTASI CETAK PENGORGANISASIAN - named page org-matrix dipasang pada body:has(#page-pengorganisasian.active) sehingga A4 landscape langsung berlaku tanpa memicu halaman kosong pertama; hapus injeksi @page dinamis beforeprint yang tidak menimpa orientasi global; modul lain tetap A4 portrait; sinkron mirror & regen parts.
 * v5.9.60 02-01-2027: PERBAIKAN CETAK PDF PENGORGANISASIAN - hapus named page org-matrix (pemicu halaman kosong pertama) & pindahkan aturan @page A4 landscape ke injeksi dinamis beforeprint khusus saat #page-pengorganisasian aktif, dibersihkan setelah afterprint; modul lain tetap A4 portrait; sinkron mirror & regen parts.
 * v5.9.59 02-01-2027: P1+P2 PENGORGANISASIAN & INTEGRITAS LINTAS MODUL - print CSS discoped ke #page-pengorganisasian (named page org-matrix A4 landscape), matriks sticky/responsif + mode ringkas, distribusi JP satu sumber (orgDistributeRows_) untuk Pengorganisasian & fallback Penjadwalan, migrasi kunci grid stabil, Promes selaras TA/minggu efektif, saran Kalender hanya atas konfirmasi, draft lokal/status simpan/guard navigasi, aksesibilitas & copywriting, fallback JSON aman, unit test distribusi JP; sinkron mirror & regen parts.
 * v5.9.58 02-01-2027: P0 PENGORGANISASIAN + SINKRON KONSUMEN - render header matriks #orgMatrixThead, hidrasi input minggu/TA, simpan baca state (bukan DOM basi), ganti TA memuat data TA terpilih + guard dirty (pindah rombel/TA/halaman/beforeunload), filter Rombel Terkait untuk Intra/Koku/Ekskul, distribusi koku ke semua baris & kelompok paralel dihitung sekali, validasi savePengorganisasian (rombel/TA/rentang/array) + tulis berbasis header (_ensureSheetHeaders_/_writeRowObjByHeader_, ID unik), bersihkan UI saat rombel kosong, deleteRombel cek relasi Pengorganisasian; Prota/Promes/Penjadwalan membaca minggu efektif Pengorganisasian, kelengkapan ekskul baca orgList, hitungMatriksPengorganisasian pakai data tersimpan, zoom cetak hanya untuk Pengorganisasian; sinkron mirror & regen parts.
 * v5.9.57 02-01-2027: PERBAIKAN PADDING LUAR Kelompok Paralel — konten diberi jarak dari tepi kartu utama (judul, context bar, panel kiri/kanan) agar tidak mepet/terpotong; sinkron mirror & regen parts.
 * v5.9.56 02-01-2027: PERAPIAN SPASI UI Kelompok Paralel — pemisah header, padding card/grup/baris murid, jarak panel & tombol, badge jumlah mapel jadi warna brand, judul panel kanan diringkas; sinkron mirror & regen parts.
 * v5.9.55 02-01-2027: PERBAIKAN UI Kelompok Paralel — teks header tidak terpotong (reset scroll saat tab dibuka + line-height/wrapping aman), badge ARTHA v2 dihapus; sinkron mirror & regen parts.
 * v5.9.54 02-01-2027: UI/UX Kelompok Paralel — split-panel workspace Master-Detail mengikuti referensi (context bar rombel/semester/TA, daftar kelompok aktif, board enrollment per murid dengan pill mapel + filter Semua/Belum Masuk/Auto-seed + pencarian, drawer deklarasi kelompok mapel, modal preview auto-seed); istilah PKK diganti PROGSUS beserta dukungan auto-seed murid berkebutuhan khusus; sinkron mirror & regen parts.
 * v5.9.53 02-01-2027: PENYEMPURNAAN UI Data Kurikuler — tab navigasi jadi segmented stat-cards (label + jumlah + subjudul + ikon, status aktif kartu putih + garis bawah), tabel 15 baris per halaman, pagination tampil hanya saat >1 halaman; kunci tab tersimpan (data-tab-key) agar tab terakhir tetap tepat dipulihkan.
 * v5.9.52 02-01-2027: PRIORITAS 1 + UI Data Kurikuler — backend AngulaCore: saveKurikuler normalisasi field per jenis + validasi nama + guard duplikat; deleteKurikuler guarded (cekRelasiKurikuler, hapus berelasi dengan force); addMasterMapel tanda duplikat; getKurikulerItemsMapped_ dedupe Rombel Terkait (prioritas TA aktif); frontend: segmented control 4 tab + kartu utama, filter pills, pencarian luas, kode badge, Total JP, pagination, ekspor CSV, empty state terpisah, modal adaptif, Database Mapel refresh langsung (93 mapel), Kelompok Paralel muat ulang; sinkron semester aktif ke halaman turunan (07/09/10/13/20).
 * v5.9.51 01-01-2027: PERBAIKAN — pulihkan 04_ta_rombel.html (tag script & seluruh fungsi TA/Rombel yang terpotong), pulihkan rpc() di 00_helpers.html beserta utilitas validasi yang aman, perbaiki validasi simpan murid agar isian opsional kosong tidak ditolak, sinkronkan semua mirror backend/frontend yang sempat terpotong & regen parts; penanda versi 5.9.51.
 * v5.9.50 01-01-2027: UX Tahun Ajaran tahunan — menu Tahun Ajaran tidak lagi pisah semester (satu baris per tahun); semester Ganjil/Genap otomatis dibuat per TA + migrasi data lama, semester aktif dipilih lewat tombol Ganjil/Genap (Settings.SemesterAktif) via setSemesterAktif; saveTahunAjaran/setAktif/delete bekerja per tahun, tabel & modal tanpa kolom/isian Semester, tombol Gandakan Semester dihapus; hitung badge TA di Dashboard unik per tahun.
 * v5.9.49 01-01-2027: VERIFIKASI DEPLOY — penanda versi disinkronkan ke 5.9.49 (ARTHA_UI_VERSION / STAMP_CODE / STAMP_ANGULACORE) setelah finalisasi Rombel Tahunan: migrasi gabung rombel per SekolahID+TA+Nama kelas, remap semua KelasID, kosongkan kolom Semester Rombel, perbaikan pesan duplikat, _withLock_ reentrant, sinkron mirror & regen parts; tidak ada perubahan perilaku lain.
 * v5.9.48 01-01-2027: REKONSTRUKSI Rombel Tahunan — rombel tidak lagi terikat semester (entitas tahunan per TA; semester hidup di data operasional & SemesterAktif), migrasi otomatis _migrasiRombelTahunan_ sekali jalan (gabung pasangan rombel per SekolahID+TA+Nama kelas; ID Ganjil bertahan; semua data ber-KelasID di seluruh sheet diikat ulang ke ID yang bertahan; baris kembar dihapus; kolom Semester Rombel dikosongkan), getRombelList tanpa semester + tetap jmlMurid & normalisasi TA/jenis, saveRombel guard duplikat cukup Nama+TA (Semester kolom dikosongkan; payload semester diabaikan), gandakanRombelSemester dihapus & digantikan duplikatRombelTABerikutnya (tahunan), tabel & modal rombel tanpa Semester, rombel TA dropdown hanya tahun, guard hapus rombel tetap memeriksa semua data terikat, _withLock_ aman untuk pemanggilan bersarang.
 * v5.9.47 01-01-2027: STAMP VERIFIKASI DEPLOY — re-push penuh ke GAS sebagai penanda versi terpantau (isi rilis sama dengan v5.9.46); penanda ARTHA_UI_VERSION (00_helpers.html), STAMP_CODE (Code.gs) & STAMP_ANGULACORE (AngulaCore.gs) disinkronkan ke 5.9.47 agar setiap deploy terlihat jelas di UI/Pengaturan; urutan log rilis dirapikan.
 * v5.9.46 01-01-2027: UX Rombongan Belajar — TA rombel wajib terdaftar (dropdown dari daftar TA + validasi backend + fallback TA aktif), jenis sekolah dikononikkan (_jenisSekolahNorm_; baca backward-compat) dan JenisSekolah Settings ikut kanonik, Jenjang rombel otomatis readonly dari jenis sekolah, guard hapus rombel diperluas ke murid/nilai intra-koku-ekskul/presensi/jurnal/penjadwalan/TP, getRombelList menambah jmlMurid + normalisasi TA/semester/jenis, tabel rombel menampilkan kolom Semester & jumlah murid + tombol Jadikan Kelas Aktif (setKelasAktif), rollover gandakanRombelSemester (pasangan semester) & duplikatRombelTABerikutnya (salin rombel TA aktif ke TA berikutnya), modal rombel: label for/id, hint, spinner simpan; header sheet deleteRombel disamakan (SekolahID aman).
 * v5.9.45 01-01-2027: UX Tahun Ajaran — normalisasi+validasi format TA (_normTAStr_; variasi 2026-2027/2026/27 dinormalisasi, format lain ditolak), guard duplikat TA+Semester dan urutan tanggal mulai/selesai, guard hapus TA yang masih terikat rombel (pesan jumlah rombel), tombol rollover "Gandakan Semester" (pasangan Ganjil/Genap + tanggal default) & "Naik Tahun Ajaran" (TA+1 Nonaktif), getTahunAjaranList urut aktif-dulu lalu tahun terbaru, modal TA: label for/id, pattern, hint format, spinner saat menyimpan.
 * v5.9.44 01-01-2027: UX Profil Guru — baris sekolah aktif kini diproyeksikan ke keys Settings (widget Kelengkapan Profil & Dashboard ikut benar; saveSettings hanya terima keys guru), guard hapus sekolah aktif, upload logo pakai MIME/ekstensi asli + fungsi hapus logo, penempatan partial halaman (Sekolah/RPM/RPM SLB) ke dalam main-shell tanpa hack reparent, header & empty-state konsisten design system, dedup CSS sekolah + token var(--brand) diprongoti, modal Tambah Sekolah sidebar diarahkan ke alur laman.
 * v5.9.42 01-01-2027: UX Profil Guru — hapus isian "Periode Akademik Aktif" dari form profil (TA/Semester aktif kini hanya diatur lewat menu Tahun Ajaran; saveSettings tidak lagi menerima TahunAjaranAktif/SemesterAktif), banner periode aktif tampil kembali + tombol "Kelola Tahun Ajaran", hapus strip tab tunggal & patch JS profilGuruPolish_, dedup CSS banner/tab.
 * v5.9.40 01-01-2027: NEW Backup & Restore (Tahap C) — Backup.gs (backup database ke Drive .../ARTHA/Backup, daftar/unduh .json/pulihkan/hapus, pulihkan dari file, backup pengaman otomatis sebelum restore, invalidasi cache skema & dashboard), kartu Backup di Dashboard (getDashboardRingkasan v3.8), halaman Pengaturan (26_backup.html).
 * v5.9.39 01-01-2027: NEW Dashboard Pintar (Tahap B) — backend getDashboardRingkasan v3.7 (tren kehadiran 6 minggu, perhatianMurid: alpa berulang/beruntun, kehadiran rendah, nilai di bawah KKTP; kesiapan rapor koku/ekskul/catatan/keputusan/serah; ulang tahun pekan ini + nomor WA); frontend: Sekarang & Berikutnya (jam live 30 dtk), Lanjutkan pekerjaan terakhir, Menuju Rapor/Perjalanan Semester, Murid Perlu Perhatian + pintasan Panggilan Orangtua/Bimbingan, grafik kehadiran + komposisi + progres nilai, Ulang Tahun via WhatsApp, Tips harian, panel kanan dinamis, dashBuka_ mendukung murid/tanggal/sub-tab.
 * v5.9.37 01-01-2027: NEW Dashboard Hidup (Tahap A) — getDashboardRingkasan() 1 panggilan + cache per pengguna (multi-sekolah): sapaan/tanggal/sekolah/TA-semester, pemilih kelas (ingat per sekolah), 4 KPI hidup clickable, aksi cepat, Hari Ini per kelas (jadwal/presensi/jurnal), Perlu Perhatian, kalender kelengkapan bulan ini dengan libur otomatis dari Kalender Pendidikan, Langkah Awal + Kelengkapan Profil; Status Build Backend dipindah ke Pengaturan.
 * v5.9.33 01-01-2027: NEW Kalender Pendidikan — menu baru di grup PERENCANAAN (di atas Perencanaan Pembelajaran) dengan 3 tab: Kalender (12 bulan Jul–Jun + preset + input tanggal/rentang), Matrix (Bulan×Tanggal 1–31 & Bulan×Minggu M1–M5), Minggu Efektif (rekap otomatis per bulan/semester + cetak A4 kop & TTD); sheet KalenderPendidikan per Sekolah+TA (hari kerja 5/6 hari).
 * v5.9.32 01-01-2027: FIX Penilaian — tambah `const ns = nilaiState;` pada `nilaiDeskripsiOtomatis_` dan `nilaiSetKKTP` di 13_penilaian.html (error `ns is not defined`).
 * v5.9.31 01-01-2027: FIX RAPOR v5.9.31 — getRaporData, getRaporFoto, saveRaporMurid, saveRaporCatatanTemplate, KKTP interval 4-level; menu Rapor → data-page="rapor"; tab raporGantiTab('rapor-cover'), etc.; cetak via window.print() beforeprint A4 portrait/landscape; modal-backdrop.active konvensi; toast(); confirmDialog(); hydrateIcons().
 * v5.9.29 31-12-2026: PPI & RPM SLB — TP selalu berkode kanonik + info tingkat/semester (ATP), Rombel otomatis difilter sesuai tingkat TP & tahun ajaran aktif (disembunyikan + pesan jika kosong), filter Tingkat/Semester mengikuti TP terpilih.
 * v5.9.28 31-12-2026: FIX dropdown Rombel Asesmen SLB + urutkan tab Perangkat SLB (Indikator TP, Kesiapan Fase, RPM SLB, PPI) + Prompt PPI & RPM SLB sesuai ARUNDA + Download Bundle HTML offline RPM SLB + profil PPI lengkap.
 * v5.9.27 31-12-2026: Rekonstruksi UI premium Perangkat SLB (Indikator TP, Kesiapan Fase, PPI, RPM SLB) + lengkapi fungsi PPI/RPM + radio BP/BB/SB/SM Kesiapan + simpan/rekap Kesiapan + fix getRPMDataSLB.
 * v5.9.26 31-12-2026: FIX error _slbFmtTgl_ is not defined pada Asesmen Kesiapan Fase (typo -> slbFmtTgl_).
 * v5.9.25 31-12-2026: FIX Asesmen Kesiapan Fase — prKesLoadElemen panggil prKesSetFase_ agar Fase terisi (tabel asesmen tampil).
 * v5.9.24 31-12-2026: FIX Asesmen Kesiapan Fase — Case-insensitive match elemen di backend getKesiapanFaseData.
 * v5.9.23 31-12-2026: FIX Asesmen Kesiapan Fase — Rombel dropdown hitung murid dari rombelList & filter murid by kelasId agar tabel asesmen tampil.
 * v5.9.22 31-12-2026: FIX pengkodean TP di Indikator TP (Opsi C) — ganti kode manual dengan penomoran urut otomatis (elemen.tp) yang seragam.
 * v5.9.17 31-12-2026: FIX dropdown Mata Pelajaran di Perangkat SLB — ganti _normStr_ undefined dgn normalisasi inline; load mapel terpisah via _slbMapelLoaded; hapus setText top-level di 19_slb.
 * v5.9.16 31-12-2026: Perbaikan kurung kurawal forEach di saveKesiapanFaseSkor (penyebab clasp gagal push), push ulang Suite SLB.
 * v5.9.15 31-12-2026: Sprint C Suite SLB — backend Asesmen Identifikasi Disabilitas, Asesmen Perkembangan, Asesmen Gaya Belajar, Rekap Asesmen (Kesiapan), Indikator TP, PPI, RPM SLB.
 * v5.9.13 31-12-2026: Audit Perencanaan per SekolahID (CP/TP/ATP/Prota/Promes/KKTP).
 */
const STAMP_CODE = 'CODE v5.9.77 · 02-01-2027';
const APP_NAME = 'ARTHA v.2';
const PARENT_FOLDER_NAME = '💝_WISNU_untuk_GURU_INDONESIA';
// Nama folder lama yang terlanjur ter-mojibake (v3.0–v5.8.9); dipakai sebagai fallback agar data pengguna lama tidak terpecah.
const PARENT_FOLDER_NAME_LEGACY = '\u00f0\u0178\u2019\u009d_WISNU_untuk_GURU_INDONESIA';
const APP_FOLDER_NAME = 'ARTHA';
const DB_NAME = 'Artha_database';

// Sheet names (shared across all modules)
const SHEET_NAMES = {
  SETTINGS: 'Settings',
  SEKOLAH: 'Sekolah',
  TAHUN_AJARAN: 'TahunAjaran',
  ROMBEL: 'Rombel',
  MURID: 'Murid',
  RIWAYAT_MURID: 'RiwayatMurid',
  KURIKULER: 'Kurikuler',
  MASTER_MAPEL: 'MasterMapel',
  PENGORGANISASIAN: 'Pengorganisasian',
  PENJADWALAN: 'Penjadwalan',
  PRESENSI: 'Presensi',
  KAIH: 'KAIH7',
  JURNAL: 'JurnalKelas',
  TP_INTRA: 'TPIntrakurikuler',
  DPL_KOKU: 'DPLKokurikuler',
  KOMP_EKSKUL: 'KompetensiEkskul',
  NILAI_INTRA: 'NilaiIntrakurikuler',
  NILAI_KOKU: 'NilaiKokurikuler',
  NILAI_EKSKUL: 'NilaiEkstrakurikuler',
  RAPOR_MURID: 'RaporMurid',
  MAPEL_MURID: 'MapelMurid',
  PERENCANAAN_CP: 'PerencanaanCP',
  PERENCANAAN_TP: 'PerencanaanTP',
  PERENCANAAN_ATP: 'PerencanaanATP',
  PERENCANAAN_PROTA: 'PerencanaanProta',
  PERENCANAAN_PROMES: 'PerencanaanPromes',
  KKTP_PER_TP: 'KKTPPerTP',
  KALENDER_PENDIDIKAN: 'KalenderPendidikan',
  PEMBIMBINGAN: 'Pembimbingan',
  DOKUMEN_KELAS: 'DokumenKelas'
};

/**
 * Favicon: logo sekolah. Setelah folder REFERENSI_ARTHA ter-push ke GitHub,
 * ganti baris pertama dengan URL ARTHA (komentar sudah disediakan).
 */
const FAVICON_URL_ = 'https://raw.githubusercontent.com/haddialpha-oss/ARTHA-v2q/main/REFERENSI_ARTHA/ARTHA_logo.png';
const FAVICON_FALLBACK_ = 'https://raw.githubusercontent.com/haddialpha-oss/angula-assets/main/logo.png';

function doGet() {
  const out = HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('ARTHA v.2 | Memuliakan Guru, Mencerdaskan Generasi')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  // GAS tidak bisa cek HTTP 404 secara murah di sini: pakai fallback statis.
  // Setelah REFERENSI_ARTHA/logo.png ter-push, tukar nilai di bawah bila perlu.
  const url = FAVICON_URL_;
  try { out.setFaviconUrl(url); }
  catch (e) {
    try { out.setFaviconUrl(FAVICON_FALLBACK_); } catch (e2) { /* favicon opsional: fallback juga gagal, abaikan */ }
    Logger.log('Favicon gagal: ' + e.message);
  }
  return out;
}

/** Helper: include file HTML. Tanpa cache, agar hasil deploy langsung terlihat. */
function include(filename) {
  return HtmlService.createTemplateFromFile(filename).evaluate().getContent();
}

/** Helper: cari subfolder dengan nama tsb, buat jika belum ada. */
function _ensureFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

/** Helper: pastikan folder 💝_WISNU.../ARTHA ada di Drive guru ini (fallback nama lama). */
function _getAppFolder_() {
  const root = DriveApp.getRootFolder();
  // Pengguna lama: pakai folder bernama lama agar data tidak terpecah; pengguna baru memakai nama benar.
  const legacy = root.getFoldersByName(PARENT_FOLDER_NAME_LEGACY);
  if (legacy.hasNext()) return _ensureFolder_(legacy.next(), APP_FOLDER_NAME);
  const master = _ensureFolder_(root, PARENT_FOLDER_NAME);
  return _ensureFolder_(master, APP_FOLDER_NAME);
}

/**
 * Dipanggil frontend saat halaman dibuka.
 * Mengembalikan { isSetup, email }.
 */
function getSetupStatus() {
  const props = PropertiesService.getUserProperties();
  const ssId = props.getProperty('ARTHA_SS_ID');
  const email = Session.getActiveUser().getEmail() || '';
  let ok = false;
  if (ssId) {
    try { DriveApp.getFileById(ssId); ok = true; } catch (e) { ok = false; }
  }
  return { isSetup: ok, email: email };
}

/**
 * Tombol "Aktifkan Ruang Kerja".
 * Idempotent: aman diklik berulang. Membuat folder + database + sheet Settings.
 */
function setupWorkspace() {
  const props = PropertiesService.getUserProperties();
  const appFolder = _getAppFolder_();

  // Cari database lama di folder; kalau tidak ada, buat baru.
  let ss = null;
  const it = appFolder.getFilesByName(DB_NAME);
  while (it.hasNext()) {
    const f = it.next();
    if (f.getMimeType() === MimeType.GOOGLE_SHEETS && !f.isTrashed()) {
      ss = SpreadsheetApp.openById(f.getId());
      break;
    }
  }
  let baru = false;
  if (!ss) {
    ss = SpreadsheetApp.create(DB_NAME);
    DriveApp.getFileById(ss.getId()).moveTo(appFolder);
    try { ss.setSpreadsheetTimeZone('Asia/Jakarta'); } catch (e) { Logger.log('⚠ set timezone gagal: ' + e.message); }
    baru = true;
  }

  // Pastikan sheet Settings ada (fondasi semua fitur nanti).
  let sh = ss.getSheetByName('Settings');
  if (!sh) sh = ss.insertSheet('Settings');
  if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, 2).setValues([['Key', 'Value']]);

  // Buang sheet kosong bawaan "Sheet1" hanya saat database baru dibuat.
  if (baru) {
    const s1 = ss.getSheetByName('Sheet1');
    if (s1 && ss.getSheets().length > 1) { try { ss.deleteSheet(s1); } catch (e) { Logger.log('⚠ hapus Sheet1 gagal: ' + e.message); } }
  }

  // Simpan pointer ke UserProperties (terpisah per guru).
  props.setProperty('ARTHA_SS_ID', ss.getId());
  props.setProperty('ARTHA_FOLDER_ID', appFolder.getId());

  return {
    success: true,
    message: 'Ruang kerja ARTHA siap di Google Drive Anda!',
    folderUrl: appFolder.getUrl(),
    databaseUrl: ss.getUrl(),
    baru: baru
  };
}

/** Helper: dapatkan spreadsheet dari UserProperties. */
function _getSpreadsheet_() {
  const ssId = PropertiesService.getUserProperties().getProperty('ARTHA_SS_ID');
  if (!ssId) throw new Error('WORKSPACE_BELUM_SIAP');
  return SpreadsheetApp.openById(ssId);
}

/** Helper: buat sheet jika belum ada, dengan header. */
function _getOrCreateSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (headers && headers.length > 0 && sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return sh;
}

/** Helper: format tanggal ke yyyy-MM-dd. */
function _formatDate_(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  return String(val).trim();
}

/** Helper: angka atau default. */
function _numOr_(v, d) {
  const n = Number(v);
  return (v === '' || v === null || v === undefined || isNaN(n)) ? d : n;
}

/** Helper: normalisasi string (lowercase, trim, single space). */
function _normStr_(s) {
  if (s == null) return '';
  return String(s).toLowerCase().trim().replace(/\s+/g, ' ');
}

/** Helper: bandingkan string (case-insensitive). */
function _eqNorm_(a, b) {
  return _normStr_(a) === _normStr_(b);
}

/** Helper: dengan lock (mencegah race condition). */
let __lockDepth__ = 0;
function _withLock_(fn) {
  if (__lockDepth__ > 0) {
    __lockDepth__++;
    try { return fn(); } finally { __lockDepth__--; }
  }
  const lock = LockService.getUserLock();
  lock.waitLock(30000);
  __lockDepth__ = 1;
  try {
    return fn();
  } finally {
    __lockDepth__ = 0;
    lock.releaseLock();
  }
}

/** Helper: cari baris by ID. */
function _findRowById_(sh, id) {
  const last = sh.getLastRow();
  if (last < 2) return -1;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return -1;
}

/**
 * DIAGNOSTIK — laporkan versi tiap file backend yang TERPASANG di GAS.
 * Panggil dari Console browser:
 *   google.script.run.withSuccessHandler(console.log).getBuildInfo();
 */
function getBuildInfo() {
  return {
    app: APP_NAME,
    dicekPada: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss'),
    code:          (typeof STAMP_CODE !== 'undefined')          ? STAMP_CODE          : '❌ TIDAK TERPUSH',
    wisnuLib:      (typeof STAMP_WISNULIB !== 'undefined')      ? STAMP_WISNULIB      : '❌ TIDAK TERPUSH',
    angulaCore:    (typeof STAMP_ANGULACORE !== 'undefined')    ? STAMP_ANGULACORE    : '❌ TIDAK TERPUSH',
    dashboard:     (typeof STAMP_DASHBOARD !== 'undefined')     ? STAMP_DASHBOARD     : '❌ TIDAK TERPUSH',
    arundaModules: (typeof STAMP_ARUNDAMODULES !== 'undefined') ? STAMP_ARUNDAMODULES : '❌ TIDAK TERPUSH',
    backup:        (typeof STAMP_BACKUP !== 'undefined')        ? STAMP_BACKUP        : '❌ TIDAK TERPUSH'
  };
}
