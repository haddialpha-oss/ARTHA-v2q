# ARTHA v2q - Perbaikan Multi-Sekolah & Hirarki Data

- [x] **Backend - Save Rombel**: Tambahkan field `SekolahID` (v5.9.5).
- [x] **Backend - Rombel Filter**: Modifikasi `getRombelList` untuk memfilter berdasarkan `sekolahAktif` (v5.9.6).
- [x] **Frontend - Modal Rombel**: Tambahkan input `SekolahID` otomatis (readonly) (v5.9.6).
- [x] **Backend - Murid**: `saveMurid` simpan `SekolahID`; `getMuridListMapped_` filter per sekolah aktif (v5.9.7).
- [x] **Frontend - Form Murid**: `sekolahId` otomatis terisi dari sekolah aktif (v5.9.8) + field Sekolah readonly (v5.9.9).
- [x] **Backend - Kurikuler**: `saveKurikuler` simpan `SekolahID`; `getKurikulerItemsMapped_` filter per sekolah aktif; migrasi SekolahID untuk Rombel/Murid/Kurikuler (v5.9.10).
- [x] **Frontend - Kurikuler**: Field Sekolah readonly di modal Kurikuler + `sekolahId` otomatis (v5.9.10).
- [ ] **Modul Lain (Jadwal/Presensi/KAIH/Jurnal/Nilai/Rapor)**: Integrasikan filter `SekolahID`.
