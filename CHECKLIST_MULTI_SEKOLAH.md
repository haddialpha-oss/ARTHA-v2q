# ARTHA v2q - Perbaikan Multi-Sekolah & Hirarki Data

## Sprint A - Stabilisasi Multi-Sekolah (v5.9.11)
- [x] **Backend - Save Rombel/Murid/Kurikuler**: `SekolahID` tersimpan & terbaca per sekolah aktif.
- [x] **Auto-migrasi SekolahID**: `_autoMigrasiSekolahID_` menambah kolom & mengisi baris lama dengan sekolah aktif (flag `Settings.MigrasiSekolahIDv1`), dipanggil dari `getSekolahList` & init.
- [x] **Header kanonik**: Rombel/Murid/Kurikuler kini dibuat dengan `SekolahID`.
- [x] **Tulis baris aman per nama header** (`_ensureSheetHeaders_` / `_writeRowObjByHeader_`) untuk Rombel, Murid, Mutasi Murid, Kurikuler, TP, DPL, Ekskul, MapelMurid.
- [x] **Stempel SekolahID**: `saveTPIntrakurikuler`, `saveDPLKokurikuler`, `saveKompetensiEkskul`, `saveMapelMurid`, `mutasiMurid`.
- [x] **Dashboard**: statistik difilter per sekolah aktif.
- [x] **Mirror `backend/` & `frontend/` disinkronkan** dari root.
- [x] **Branch di-merge ke `main`** & di-push ke GitHub.
- [x] **Versi tunggal**: 5.9.11 (UI, CODE, ANGULACORE, ARUNDAMODULES).

## Sisa / Sprint Berikutnya
- [ ] Saklar indikator sekolah aktif sudah ada di sidebar (nama/NPSN/logo, klik untuk ganti) + reload halaman saat ganti sekolah.
- [ ] Audit modul Perencanaan (CP/TP/ATP/Prota/Promes/KKTP) & Rapor untuk SekolahID.
- [ ] Sprint B: Penilaian Final & Rapor.
- [ ] Sprint C: Suite SLB.
- [ ] Sprint D: Dokumen, Dashboard Hidup, Backup/Restore.
- [ ] Sprint E: QA + rilis v1.0.
