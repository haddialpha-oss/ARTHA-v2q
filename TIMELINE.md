# Timeline Pengembangan ARTHA v.2

*Riwayat perjalanan (17–31 Des 2026) & rencana pengembangan lanjutan*
Status acuan: v5.9.77 (02-01-2027), UI `5.9.77`, backend `5.9.77` — perbaikan detail Kelengkapan Kurikuler (tab TP petunjuk sejajar dengan pencarian & tebal; subdimensi DPL menjorok ke dalam) setelah v5.9.76 (topbar non-sticky) dan redesign UI/UX v5.9.75; riwayat lengkap lihat `git log` dan header `Code.gs`/`AngulaCore.gs`.

---

## 1. Ringkasan proyek

- **Nama**: ARTHA v.2 — *All-Round Teacher's Assistant* ("Memuliakan Guru, Mencerdaskan Generasi").
- **Asal**: penggabungan **ANGULA** (basis administrasi kelas) + **ARUNDA** (perangkat ajar & asesmen SLB).
- **Teknologi**: Google Apps Script (V8) + Google Sheets (database per guru) + Google Drive (logo/folder), frontend HTML/CSS/JS vanilla dengan `include()` partial.
- **Arsitektur**: root = sumber kebenaran untuk `clasp push`; `backend/` + `frontend/` = mirror GitHub; `REFERENSI_ARTHA/` = kode referensi ANGULA/ARUNDA (`.txt` per 1500 baris); `parts/` = pecahan baca (snapshot generated).
- **Prinsip kerja yang disepakati dari perjalanan**:
  1. Root tunggal, mirror disinkronkan tiap patch (`Copy-Item` + `audit.ps1`).
  2. Patch kecil & terarah, "jangan coding dulu" bila spesifikasi ambigu.
  3. Log 3 entri terakhir + `STAMP_*` + `ARTHA_UI_VERSION` untuk verifikasi deploy.
  4. `clasp push` → deploy manual (**Versi baru**), jangan `clasp deploy`.
  5. File dipecah agar terbaca AI gratisan (partial HTML + `.txt` referensi).
  6. Fresh start (tanpa migrasi user ARUNDA lama), multi-tenant per guru, multi-sekolah per akun.

---

## 2. Timeline yang sudah berjalan (retrospektif)

| Fase | Tanggal | Versi | Fokus | Hasil utama |
|---|---|---|---|---|
| **F0 — Inisiasi & Fondasi** | 17–18 Des | v3.0–3.6 | Setup repo + clasp, fondasi aplikasi | Repo `haddialpha-oss/ARTHA-v2q`, 6 file `.gs` + `Index.html`, Dashboard, Profil, Tahun Ajaran, Rombel, Murid, Kelengkapan Kurikuler (TP/DPL/Ekskul), logo & favicon |
| **F1 — Kegiatan Harian & Konsolidasi** | 18–21 Des | v3.7–4.3 | Presensi, Jurnal, 7KAIH, audit arsitektur | Presensi (sesi/rekap/cetak), Jurnal Kelas + isi dari jadwal, 7KAIH, sidebar 7 grup, database mapel 70+, **`Index.html` dipecah → 14 partial**, Fase A–C audit, **Roadmap R0–R10** |
| **F2 — Administrasi Kelas** | 21–23 Des | v4.0–5.3 | Pengorganisasian, Penjadwalan, Penilaian | Matriks JP 40 minggu, grid jadwal + susun otomatis, Penilaian 4 menu, **Kelompok Paralel / Mapel per Murid** (R3.5) |
| **F3 — Perencanaan Pembelajaran** | 24–27 Des | v5.4.0–5.4.48 | CP → TP → ATP → Prota → Promes → KKTP | Perencanaan berbasis fase, Analisis CP→TP, ATP tabel & grafis, Prota (minggu efektif Permendikdasmen 13/2025), Promes, KKTP dual-mode (skala interval), sinkron TP → Kelengkapan, Kelompok Paralel pindah ke Kurikuler |
| **F4 — Multi-Sekolah & Branding** | 27–29 Des | v5.5–5.7 | Multi-sekolah, Profil Sekolah, logo | Sheet `Sekolah`, `SekolahID` di 22 fungsi + migrasi, `schemaKey` v11, CRUD sekolah + upload logo ke Drive, logo tunggal sidebar, fix blank saat ganti sekolah |
| **F5 — RPM Prompt Generator** | 29–30 Des | v5.8.0–5.8.8 | RPM Reguler | Rombel → Semester → Mapel → TP, bridge Prota (jumlah pertemuan), durasi JP per jenjang, lingkup materi, 2 panel prompt (per/semua pertemuan), prompt 1:1 dengan `Prompt_perangkat_pembelajaran_rpm.md`, sapu mojibake |
| **F6 — Suite SLB (ARUNDA)** | 30–31 Des | v5.9.0–5.9.30 | Asesmen SLB, Perangkat SLB | Asesmen Identifikasi Disabilitas, Perkembangan (6 instrumen), Gaya Belajar, Rekap Asesmen; Indikator TP + Level SOLO; Kesiapan Fase; **PPI** & **RPM SLB** + Prompt format ARUNDA; **Download Bundle HTML RPM SLB**; TP berkode kanonik + info Kelas/Semester; urutan TP mengikuti ATP (fallback otomatis); Rombel difilter sesuai tingkat TP & TA aktif; multi-sekolah |

### Peta versi penting

```
17 Des  v3.x   fondasi, dashboard, murid, kurikuler
18 Des  v3.7   presensi + jurnal + 7KAIH
21 Des  v4.3   split partial + roadmap R0-R10
22 Des  v5.3   penilaian 4 menu + kelompok paralel
24 Des  v5.4.7 perencanaan CP/TP/ATP (fase-based)
25 Des  v5.4.25 Prota/Promes final
26 Des  v5.4.34 KKTP dual-mode + sinkron TP
27 Des  v5.4.48 kode TP & ambil TP final
28 Des  v5.7.0 multi-sekolah Hari 2
29 Des  v5.8.5 RPM final (Prota bridge, JP, prompt .md)
30 Des  v5.8.8 RPM hotfix (getMuridData array, mojibake)
30-31   v5.9.0-5.9.27 Suite SLB: asesmen 3 jenis + rekap, Indikator TP, Kesiapan Fase, PPI, RPM SLB
31 Des  v5.9.28 SLB polish: fix dropdown Rombel, urutan tab, Prompt PPI/RPM ARUNDA, Bundle RPM SLB, profil PPI
31 Des  v5.9.29 TP berkode kanonik + info tingkat/semester, Rombel difilter tingkat TP & TA aktif
31 Des  v5.9.30 urutan TP mengikuti ATP + fallback otomatis, semester otomatis sesuai TP
```

### Pelajaran dari perjalanan (yang membentuk kode saat ini)

1. **File besar tidak terbaca AI** → partial + referensi `.txt`, patch per blok kecil.
2. **Root vs mirror drift** → `Copy-Item` + `pre-push-check.sh` / `audit.ps1`.
3. **Duplikat & shadowing fungsi** (mis. `getProtaData`, `SHEET_NAMES` tertelan komentar) → `ArundaModules.gs` stub di-rename, guard pre-push.
4. **Mojibake encoding** berulang → `fix-encoding.ps1` + sapu non-ASCII (sisa mojibake komentar dibersihkan di Tahap 0 pasca v5.9.30).
5. **Deploy GAS lambat** (15–30 menit) & `clasp deploy` menghasilkan Library → deploy manual "Versi baru", iterasi `/dev`.
6. **Split ulang menimpa edit** → `parts/` hanya snapshot generated, bukan sumber kebenaran.

---

## 3. Status modul saat ini (per 31 Des 2026, v5.9.30)

| Modul | Status | Catatan |
|---|---|---|
| Dashboard | 🟡 Dasar | Statistik ringkas + setup workspace; belum "dashboard hidup" |
| Profil Guru & Profil Sekolah | ✅ Selesai | Multi-sekolah, logo, TutWuri, `schemaKey` v11 |
| Tahun Ajaran / Rombel / Murid | ✅ Selesai | CRUD, foto, mutasi + riwayat |
| Data Kurikuler + Master Mapel + Kelompok Paralel | ✅ Selesai | `MapelMurid`, deklarasi kelompok |
| Pengorganisasian | ✅ Selesai | Matriks minggu, JP, cetak |
| Penjadwalan | ✅ Selesai | Grid + susun otomatis + cetak |
| Perencanaan (CP, Analisis, ATP, Prota, Promes, KKTP) | ✅ Selesai | Fase-based, sinkron TP ke Kelengkapan |
| Kelengkapan Kurikuler | ✅ Selesai | TP/DPL/Ekskul + ambil TP dari Perencanaan |
| Presensi / 7KAIH / Jurnal Kelas | ✅ Selesai | Sesi, rekap, cetak, isi dari jadwal |
| Penilaian (4 menu) | 🟡 Sebagian | KKTP masih angka tunggal + deskripsi otomatis; belum tersambung ke KKTP interval Perencanaan |
| RPM (Prompt Only) | ✅ Selesai | Reguler, 2 panel prompt |
| **Suite SLB** (Asesmen 3 jenis + Rekap, Indikator TP/SOLO, Kesiapan Fase, PPI, RPM SLB + Bundle) | ✅ Selesai | Multi-sekolah; ditutup sementara di v5.9.30 |
| Rapor | ⛔ Belum | Menu "Segera" (Cover, Identitas, Nilai, Kenaikan, Serah Terima) |
| Pembimbingan (4 jenis) | ⛔ Belum | Menu "Segera" |
| Dokumen Kelas | ⛔ Belum | Cover, Statistik, Jadwal, Struktur, Denah, Inventaris |
| Dashboard Hidup | ⛔ Belum | Live clock, kalender, murid perlu perhatian, ultah/WA |
| Backup / Restore | ⛔ Belum | `Backup.gs` masih stub `v3.0-placeholder` |
| LKPD / Soal Generator | ⛔ Belum | Fase lanjut AI Assistant |
| QA Final + tag v1.0 | ⛔ Belum | Multi-akun, cetak semua kop, audit akhir |

Legenda: ✅ selesai · 🟡 sebagian/ditunda · ⛔ belum

---

## 4. Roadmap pengembangan (ke depan)

Urutan berikut mempertimbangkan nilai bagi guru dan ketergantungan data.
Estimasi dalam **sesi kerja** (1 sesi ≈ 1–2 jam interaksi + push/deploy).

### Tahap 0 — Rapikan cepat pasca Suite SLB ✅ SELESAI (31 Des 2026)
- [x] Update `TIMELINE.md` & `HANDOFF.md` sesuai v5.9.30; `CHECKLIST_MULTI_SEKOLAH.md` sinkron.
- [x] Hapus 2 file referensi kosong (`Contoh_Promp_PPI.txt`, `Contoh_Prompt_RPM_SLB.txt`).
- [x] Sapu mojibake sisa (`ArundaModules.gs` komentar + `CHECKLIST_MULTI_SEKOLAH.md`); duplikat `parseJsonSafe_` sudah tunggal.
- [x] `parts/` diregenerasi dari root (snapshot v5.9.30) — hanya bacaan, bukan sumber.
- [x] Tag git `v5.9.30-slb-complete` sebagai titik aman sebelum Tahap 1.

### Tahap 1 — Penilaian Final + Rapor (3–5 sesi) ⭐ prioritas utama
**Tujuan**: menutup menu "Rapor Segera" dan mengikat Penilaian ke KKTP Perencanaan.
- [ ] Integrasi KKTP interval (Perencanaan) → deskripsi nilai Intra/Koku/Ekskul otomatis.
- [ ] Rapor **Cover** (logo pilihan, cetak massal) & **Identitas**.
- [ ] Rapor **Nilai** (Intra/Koku/Ekskul + catatan wali).
- [ ] Rapor **Rekap Kenaikan Kelas** & **Serah Terima** (+ unduh blangko).
- [ ] Cetak/PDF rapor per murid & massal.

**Definisi selesai**: satu alur Penilaian → Rapor → Cetak berjalan dengan data KKTP; tidak ada menu "Segera" untuk Rapor.

### Tahap 2 — Backup / Restore (1–2 sesi) ⭐ keamanan data
**Tujuan**: menutup risiko kehilangan data sebelum pengguna bertambah.
- [ ] Implementasi `Backup.gs`: export/import `.json` semua sheet, backup ke Drive, restore dari Drive/file.
- [ ] Halaman Pengaturan: tombol "Backup sekarang", daftar backup, restore dengan konfirmasi.
- [ ] Uji restore lintas akun.

**Definisi selesai**: backup & restore teruji, `Backup.gs` bukan stub lagi.

### Tahap 3 — Pembimbingan (2–3 sesi)
- [ ] Prestasi Murid, Bimbingan Murid, Panggilan Orang Tua, Home Visit.
- [ ] Relasi ke data murid & ekspor/cetak.

**Definisi selesai**: 4 menu "Segera" di grup Pembimbingan aktif.

### Tahap 4 — Dokumen Kelas & Dashboard Hidup (3–4 sesi)
- [ ] Dokumen: Cover Administrasi, Profil Guru, Statistik Murid (donut + radar 7KAIH), Statistik Rombel, Jadwal Kelas, Struktur Kelas (bagan + piket), Denah Kelas, Inventaris.
- [ ] Dashboard hidup: Jam & berikutnya, kalender kelengkapan, murid perlu perhatian, menuju rapor, kartu backup, ultah + WhatsApp.

**Definisi selesai**: semua dokumen dapat dicetak dengan kop/TTD; dashboard menampilkan data dinamis.

### Tahap 5 — Penyempurnaan opsional (2–3 sesi)
- [ ] Bundle PPI (unduh beberapa murid/TP sekaligus).
- [ ] LKPD Generator & Soal Generator (prompt-only) mengikuti pola RPM.
- [ ] Kolom Semester permanen di TP Perencanaan (opsional, jika tidak ingin bergantung ATP).
- [ ] Split `AngulaCore.gs` per domain / ekstrak `DPL_DB_` dari `06_kurikuler.html` (bila perlu).

### Tahap 6 — Hardening, QA & Rilis v1.0 (2–4 sesi)
- [ ] Uji 2 akun (developer + multi-tenant), termasuk skenario sekolah ganda.
- [ ] Audit cetak seluruh kop + TTD.
- [ ] Audit duplikat fungsi & drift mirror (otomatis di pre-push).
- [ ] Cek performa: jumlah RPC saat boot, ukuran sheet.
- [ ] Update README, DEPLOYMENT, dokumentasi pengguna singkat.
- [ ] Tag **v1.0**.

**Definisi selesai**: checklist QA lolos di 2 akun; rilis v1.0 ditandai di git.

---

## 5. Ringkasan jadwal (Gantt sederhana)

```
Tahap                      Sesi   Urutan
T0 Rapikan (v5.9.30)      0.5    █ (selesai)
T1 Penilaian + Rapor      3-5     ████
T2 Backup / Restore       1-2       ██
T3 Pembimbingan           2-3         ███
T4 Dokumen + Dash hidup  3-4            ████
T5 Opsional               2-3               ███
T6 QA + Rilis v1.0        2-4                  ████
                                 └─ sisa estimasi: 13-21 sesi kerja
```

---

## 6. Risiko & mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Root vs mirror drift | Fitur tidak ter-push ke GAS | `Copy-Item` + `pre-push-check.sh` / `audit.ps1` wajib sebelum push |
| Mojibake/encoding muncul lagi | Teks rusak, nama folder salah | Tulis patch dalam ASCII; jalankan cek UTF-8 di gate |
| File besar tak terbaca AI / timeout | Patch "buta", bug berulang | Pertahankan partial < ±400 baris; patch per fungsi; `Select-String` dulu |
| Duplikat fungsi/shadowing | Versi lama menimpa baru | Audit `grep function` di gate; satu file satu domain |
| Deploy GAS lambat / `clasp deploy` = Library | Perubahan tidak terlihat | Iterasi `/dev`; deploy manual "Versi baru"; jangan `clasp deploy` |
| Data hilang saat edit form (mis. upload logo) | Kehilangan input guru | Merge state (bukan replace), guard dirty, uji F5 |
| Regresi cetak | Dokumen guru rusak | Checklist cetak tiap sprint + uji print |
| Data guru hilang (belum ada backup) | Fatal | Prioritaskan Tahap 2 Backup/Restore sebelum rilis luas |

---

## 7. Checklist rilis v1.0

- [x] Tahap 0 selesai (mojibake, parts regenerated, versi sinkron, gate PASS)
- [x] Suite SLB selesai & ter-deploy (v5.9.30)
- [ ] Rapor, Pembimbingan, Dokumen, Backup/Restore berfungsi & tercetak
- [ ] Tidak ada menu berlabel "Segera"
- [ ] Uji 2 akun + 2 sekolah di akun multi-tenant
- [ ] README + DEPLOYMENT sinkron dengan URL deploy aktif
- [ ] Tag `v1.0` di git dan log 3 entri terakhir diperbarui
