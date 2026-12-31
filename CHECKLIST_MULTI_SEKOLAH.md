# ARTHA v2q - Perbaikan Multi-Sekolah & Hirarki Data

## Audit Penilaian per SekolahID (v5.9.14)
- [x] **Baca nilai**: `readNilaiIntraV2Rows_`, `readNilaiKokuRows_`, `readNilaiEkskulRows_` kini terfilter `SekolahAktif` (sama dengan `getNilaiIntraRows_`).
- [x] **Assign mapel massal**: `batchAssignMapelKeMurid` mengisi `SekolahID` sekolah aktif pada baris nilai baru (sebelumnya kosong).
- [x] **Simpan nilai Intra/Koku/Ekskul**: header-safe (`_ensureSheetHeaders_`), stempel `SekolahID` untuk data baru, dan mempertahankan `SekolahID` baris lama saat edit.
- [x] **Unassign mapel**: hanya menghapus baris milik sekolah aktif.
- [x] **Enrollment Penilaian**: pembacaan `MapelMurid` di `getPenilaianData` terfilter sekolah aktif.
- [x] **Versi tunggal**: 5.9.14 (UI, CODE, ANGULACORE, ARUNDAMODULES).
- Catatan: menu **Rapor** di UI masih berstatus "Segera"; fitur rapor cetak belum dibuat (di luar audit multi-sekolah ini).

## Audit Perencanaan & Rapor (v5.9.13)
- [x] **Perencanaan CP & TP**: baca/simpan terfilter `SekolahAktif`, baris lama tanpa SekolahID dimigrasi ke `SCH-001` (flag `Settings.MigrasiSekolahIDv2`).
- [x] **ATP, Prota, Promes**: `getPerencanaanATP`, `getProtaData`, `getPromesData` hanya membaca data sekolah aktif; simpan memberi stempel `SekolahID` dan mempertahankan pemilik saat edit.
- [x] **KKTP & KKTPPerTP**: override per TP terfilter sekolah aktif; update default KKTP mapel tidak menyentuh mapel sekolah lain.
- [x] **Jembatan Ambil TP dari Analisis**: hanya mengambil CP/TP/ATP sekolah aktif dan menulis `SekolahID` ke TPIntrakurikuler.
- [x] **Kelompok mapel**: `getMapelKelompokLangsung_` & `saveKelompokMapel` terfilter sekolah aktif.
- [x] **RaporMurid**: header kanonik siap `SekolahID` (modul Rapor belum diaktifkan di UI).
- [x] **Versi tunggal**: 5.9.13 (UI, CODE, ANGULACORE, ARUNDAMODULES).

## Perbaikan v5.9.12 (bug pasca Sprint A)
- [x] **Filter SekolahID dikembalikan ke backend root** (`AngulaCore.gs` yang di-push ke GAS sempat kehilangan perubahan v5.9.6–v5.9.11 karena tertimpa sinkronisasi mirror).
  - Rombel, Murid, Kurikuler, TP, DPL, Ekskul, MapelMurid, Presensi, Penjadwalan, Jurnal, KAIH, Pengorganisasian, Nilai, Dashboard kini terfilter per sekolah aktif.
- [x] **Edit data tidak memindahkan pemilik**: `saveRombel`, `saveMurid`, `mutasiMurid`, `saveKurikuler` mempertahankan `SekolahID` baris lama (hanya data baru yang memakai sekolah aktif).
- [x] **Auto-migrasi data lama** (baris tanpa SekolahID) diisi `SCH-001` sekali jalan (flag `Settings.MigrasiSekolahIDv1`), berjalan saat inisialisasi/getSekolahList.
- [x] **Modal Rombel/Murid/Kurikuler** menampilkan sekolah sesuai data saat edit (tidak tertimpa sekolah aktif karena balapan async).
- [x] **Ganti sekolah tanpa layar blank**: `pilihSekolah` & `sekolahAktifkan` memuat ulang data + brand langsung (tanpa `location.reload()`).
- [x] **Mirror `backend/` & `frontend/` kembali sinkron dengan root** (root = sumber `clasp push`).

## Sprint A - Stabilisasi Multi-Sekolah (v5.9.11)
- [x] **Backend - Save Rombel/Murid/Kurikuler**: `SekolahID` tersimpan & terbaca per sekolah aktif.
- [x] **Auto-migrasi SekolahID** + header kanonik Rombel/Murid/Kurikuler + `SekolahID`.
- [x] **Tulis baris aman per nama header** (`_ensureSheetHeaders_` / `_writeRowObjByHeader_`).
- [x] **Stempel SekolahID**: TP, DPL, Ekskul, MapelMurid, Mutasi Murid.
- [x] **Dashboard**: statistik difilter per sekolah aktif.
- [x] **Branch di-merge ke `main`** & di-push ke GitHub.
- [x] **Versi tunggal**: 5.9.12 (UI, CODE, ANGULACORE, ARUNDAMODULES).

## Sisa / Sprint Berikutnya
- [x] Audit modul Perencanaan (CP/TP/ATP/Prota/Promes/KKTP) & Rapor untuk SekolahID (v5.9.13).
- [ ] Sprint B: Penilaian Final & Rapor (multi-sekolah Penilaian selesai di v5.9.14; fitur Rapor cetak belum dibuat).
- [ ] Sprint C: Suite SLB.
- [ ] Sprint D: Dokumen, Dashboard Hidup, Backup/Restore.
- [ ] Sprint E: QA + rilis v1.0.
