# HANDOFF SESI — ARTHA v.2

Dokumen ini merangkum status terkini agar percakapan bisa dilanjutkan tanpa kehilangan konteks.
Status acuan: **v5.9.77** (02-01-2027) - perbaikan detail Kelengkapan Kurikuler: tab TP teks petunjuk sejajar satu baris dengan kolom pencarian (teks kiri tebal, pencarian kanan berdekatan tombol Collapse/Expand Semua); tab DPL subdimensi menjorok ke dalam dari dimensi utama; tindak lanjut v5.9.76 (topbar tidak sticky / ikut scroll) dan redesign UI/UX Kelengkapan Kurikuler v5.9.75: topbar terpadu (rombel, segmented semester, badge konteks, status, Muat Ulang, Simpan Perubahan), 3 tab kartu KPI + dirty dot, TP accordion + pencarian + auto-grow, DPL banner acuan jenjang + filter/reset + grid 2 kolom + badge deskripsi Berkembang/Cakap/Mahir, Ekskul grid 2 kolom + modal tambah ekskul + hapus hanya ekskul non-master, dirty bar global + Batalkan, simpan global hanya bagian dirty dengan RPC tetap per bagian, guard perubahan (rombel/semester/Muat Ulang/pindah halaman/beforeunload), CSS .kk-* scoped #page-kelengkapan palet lavender ARTHA tanpa CDN; tindak lanjut v5.9.74 (perbaikan Cetak/PDF Perencanaan), v5.9.73 (textarea Deskripsi CP berbingkai lavender), v5.9.72 (ATP Tabel), v5.9.71, redesign v5.9.70, audit v5.9.69 & Kalender v5.9.68 sudah final. Riwayat rilis lengkap: `git log` dan header `Code.gs`/`AngulaCore.gs`.
Estimasi selesai; untuk detail lengkap baca `TIMELINE.md`.

---

## 1. Ringkasan proyek

- **Nama**: ARTHA v.2 — *All-Round Teacher's Assistant* ("Memuliakan Guru, Mencerdaskan Generasi").
- **Asal**: penggabungan **ANGULA** (basis administrasi kelas) + **ARUNDA** (perangkat ajar & asesmen SLB).
- **Teknologi**: Google Apps Script (V8) + Google Sheets (database per guru) + Google Drive (logo/folder), frontend HTML/CSS/JS vanilla dengan `include()` partial.
- **Struktur repo**:
  - Root = **sumber kebenaran** untuk `clasp push` (`Code.gs`, `AngulaCore.gs`, `ArundaModules.gs`, `Backup.gs`, `Dashboard.gs`, `WisnuLib.gs`, `Index.html`, `00_helpers.html` … `90_boot.html`, `styles.html`, `modals.html`).
  - `backend/` & `frontend/` = mirror GitHub (sinkron dari root, jangan edit hanya di mirror).
  - `parts/` = pecahan generated via `tools/split-parts.ps1` (sudah diregenerasi untuk v5.9.30; bukan sumber kebenaran).
  - `REFERENSI_ARTHA/` = aset & referensi ANGULA/ARUNDA.

## 2. Status modul saat ini (v5.9.30)

- ✅ **Selesai**: Profil Guru/Sekolah (multi-sekolah, logo, `SekolahID`), Tahun Ajaran, Rombel, Murid (mutasi + riwayat), Kurikuler + Master Mapel + Kelompok Paralel, Pengorganisasian, Penjadwalan, Perencanaan (CP → Analisis CP→TP → ATP tabel/grafis → Prota → Promes → KKTP), Kelengkapan Kurikuler + sinkron TP, Presensi, 7KAIH, Jurnal Kelas, RPM Reguler, **Suite SLB** (Asesmen Identifikasi Disabilitas/Perkembangan/Gaya Belajar + Rekap, Indikator TP + Level SOLO, Kesiapan Fase, PPI, RPM SLB + Download Bundle HTML, TP kanonik + info tingkat/semester, urutan TP ikut ATP, rombel tersaring sesuai tingkat TP & TA aktif).
- 🟡 **Sebagian**: Penilaian (KKTP masih angka tunggal + deskripsi otomatis; belum tersambung ke KKTP interval Perencanaan); Dashboard (masih statistik dasar).
- ⛔ **Belum**: Rapor (menu "Segera"), Backup/Restore (`Backup.gs` masih stub `exportData`/`importData`), Pembimbingan (4 menu "Segera"), Dokumen Kelas, Dashboard Hidup, LKPD/Soal Generator, QA + tag v1.0.

## 3. Yang selesai di Tahap 0 (pasca v5.9.30)

- Update `TIMELINE.md`, `HANDOFF.md`, `CHECKLIST_MULTI_SEKOLAH.md` sesuai v5.9.30.
- Hapus 2 file referensi kosong (`Contoh_Promp_PPI.txt`, `Contoh_Prompt_RPM_SLB.txt`).
- Sapu mojibake komentar `ArundaModules.gs` + `CHECKLIST_MULTI_SEKOLAH.md`; duplikat `parseJsonSafe_` sudah tunggal.
- `parts/` diregenerasi dari root.
- Tag git `v5.9.30-slb-complete`.

## 4. Rencana berikutnya (detail ada di `TIMELINE.md`)

1. **Tahap 1 — Penilaian Final + Rapor** (3–5 sesi, prioritas utama): integrasi KKTP interval → deskripsi nilai; Rapor Cover, Identitas, Nilai, Rekap Kenaikan, Serah Terima + cetak/PDF per murid & massal.
2. **Tahap 2 — Backup/Restore** (1–2 sesi): implementasi `Backup.gs` (JSON export/import, backup Drive, restore).
3. **Tahap 3 — Pembimbingan** (2–3 sesi): Prestasi Murid, Bimbingan Murid, Panggilan Orang Tua, Home Visit.
4. **Tahap 4 — Dokumen Kelas + Dashboard Hidup** (3–4 sesi).
5. **Tahap 5 — Opsional**: Bundle PPI, LKPD/Soal Generator, kolom semester permanen di TP.
6. **Tahap 6 — Hardening, QA & rilis v1.0** (2–4 sesi).

## 5. Aturan kerja repo (wajib diikuti)

1. Edit file **root** (bukan hanya `backend/`/`frontend/`), lalu sinkronkan mirror (`Copy-Item`).
2. Bump `ARTHA_UI_VERSION` di `00_helpers.html` + `STAMP_CODE` & log 3 entri teratas di `Code.gs` tiap rilis fitur.
3. Jalankan `.\audit.ps1` (dan `node --check` untuk `.gs`/JS partial) sebelum commit.
4. `git add` → commit → `git push origin main` → `npx clasp push -f` (ulangi bila OOM).
5. Deploy manual di Apps Script: **Deploy → Manage deployments → Edit → Version: New version → Deploy**; **JANGAN `clasp deploy`**.
6. User membuka aplikasi lalu **Ctrl + Shift + R**.

## 6. Lingkungan

- Repo: `https://github.com/haddialpha-oss/ARTHA-v2q` (branch `main`).
- URL web app aktif & prosedur deploy: lihat `README.md`.
- Claude/AI sessions: baca `HANDOFF.md` + `TIMELINE.md` dulu sebelum mulai.
