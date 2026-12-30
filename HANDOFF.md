# HANDOFF SESI — ARTHA v.2

Dokumen ini merangkum kegiatan sesi sebelumnya (OpenCode, 30-12-2026) agar percakapan bisa dilanjutkan di sesi VS Code tanpa kehilangan konteks.

## 1. Yang sudah dipelajari / dikerjakan di sesi sebelumnya

1. **Mempelajari struktur repo** `ARTHA_v2q` (Google Apps Script + Sheets, multi-tenant, multi-sekolah):
   - Backend `.gs`: `Code.gs`, `AngulaCore.gs` (3.929 baris, 122 fungsi), `ArundaModules.gs` (stub), `Backup.gs` (stub), `Dashboard.gs`, `WisnuLib.gs`.
   - Frontend: `Index.html` + 23 `include()` partial (`00_helpers` … `90_boot`), `styles.html`, `modals.html`, `modal-slot-jadwal.html`.
   - Root = sumber kebenaran `clasp push`; `backend/` & `frontend/` = mirror (saat dicek identik); `parts/` = pecahan usang; `REFERENSI_ARTHA/` = referensi ANGULA/ARUNDA.
   - Semua `.gs` & script partial lolos `node --check`; semua target `include()` ada.

2. **Audit keterbacaan (temuan utama)**:
   - **Tinggi**: mojibake masih ada (`AngulaCore.gs` 36 baris/225 pola, `Code.gs` termasuk `PARENT_FOLDER_NAME`, `11_kaih.html` 2 pola); file raksasa (`AngulaCore.gs` 3.929 baris, `06_kurikuler.html` 870 baris berisi `DPL_DB_` ±400 baris data); **duplikat `parseJsonSafe_`** di `AngulaCore.gs` baris 1491 & 1680; **`parts/` usang** (11/16 set beda dari sumber).
   - **Sedang**: 428 fungsi global frontend tanpa namespace; 21 `catch {}` kosong; penamaan campur Indonesia/Inggris; `console.log` debug tersisa (`11_kaih`, `17_rpm`, `18_rpm_slb`, `10_presensi`, `90_boot`); komentar minim di area kritis.
   - **Rendah**: 606 inline `style=` di partial + 217 di `Index.html`, 252 `onclick`; `ArundaModules.gs` masih stub; mirror manual rawan drift.
   - **Sudah baik**: `SHEET_NAMES`, `_withLock_` (46×), helper `rpc()`, `audit.ps1`, `tools/pre-push-check.sh`, `fix-encoding.ps1`, `split-parts.ps1`.
   - Catatan: `STAMP_CODE` di `Code.gs` = v5.8.6, sedangkan UI `5.8.5` & commit terakhir bernama v5.8.5 (`5c45be7`) — perlu disamakan.

3. **Mempelajari riwayat percakapan Qwen** (`chat-export-1798602120697.json`, 611 pesan, 17–30 Des 2026):
   - Awal: gabung ANGULA + ARUNDA → ARTHA v.2 (tema ungu, nama *All-Round Teacher's Assistant*), fresh start, 2 menu presensi/jurnal, prioritas ATP→Prota/Promes→Asesmen SLB.
   - Fase: fondasi (17–18) → presensi/jurnal/7KAIH + split partial + roadmap R0–R10 (18–21) → pengorganisasian/penjadwalan/penilaian + Kelompok Paralel (21–23) → perencanaan CP/TP/ATP/Prota/Promes/KKTP + sinkron TP (24–27) → multi-sekolah & branding (27–29) → RPM prompt generator (29–30).
   - Pola kerja: patch kecil, log 3 entri + stamp, "jangan coding dulu" bila ambigu, root tunggal + mirror, `clasp push` lalu deploy manual "Versi baru", jangan `clasp deploy`.
   - Masalah berulang: root vs mirror drift, duplikat/shadowing fungsi, mojibake, split ulang menimpa edit, deploy GAS lambat, file besar tak terbaca AI.

4. **Dokumen yang dibuat**: `TIMELINE.md` (riwayat F0–F5, status modul, rencana Sprint S0–S6, risiko, checklist rilis v1.0).

5. **Lingkungan**:
   - OpenCode CLI 1.19.6 (postinstall sempat gagal → `bin\opencode.exe` stub 479 byte; sudah diperbaiki dengan `node postinstall.mjs` di `%APPDATA%\npm\node_modules\opencode-ai`).
   - VS Code 1.151.1 + ekstensi `sst-dev.opencode@1.0.1` terpasang.
   - `git push --dry-run origin main` → exit 0; `clasp versions` → terautentikasi (36 versi). **Push ke GitHub & GAS (clasp) bisa dijalankan dari sesi.**

## 2. Status modul saat ini

- ✅ Selesai: Profil Guru/Sekolah, TA, Rombel, Murid, Kurikuler + Master Mapel + Kelompok Paralel, Pengorganisasian, Penjadwalan, Perencanaan (CP, Analisis CP→TP, ATP tabel/grafis, Prota, Promes, KKTP), Kelengkapan Kurikuler + sinkron TP, Presensi, 7KAIH, Jurnal Kelas, RPM Reguler.
- 🟡 Sebagian: Penilaian (integrasi KKTP → nilai/rapor belum), RPM SLB (ditunda), Dashboard (dasar).
- ⛔ Belum (menu "Segera"/stub): Rapor, Asesmen SLB (4) + Indikator TP/SOLO + PPI, Pembimbingan (4), Dokumen Kelas, Dashboard Hidup, Backup/Restore, LKPD/Soal Generator, QA + tag v1.0.

## 3. Rencana berikutnya (lihat `TIMELINE.md`)

- **Sprint 0 — Stabilisasi & Keterbacaan (prioritas)**: pulihkan mojibake (cek `PARENT_FOLDER_NAME`!), bersihkan `parts/`, hapus `parseJsonSafe_` duplikat, tangani `catch {}`, hapus `console.log` debug, samakan stempel versi, pastikan gate pre-push PASS.
- **S1** Penilaian Final & Rapor · **S2** Suite SLB · **S3** Pembimbingan · **S4** Dokumen & Dashboard Hidup · **S5** Backup/Restore & Generator AI · **S6** QA + rilis v1.0.

## 4. Cara melanjutkan di sesi VS Code

1. Minta sesi membaca `HANDOFF.md` dan `TIMELINE.md` ini dulu.
2. Konfirmasi kapabilitas: `git status`, `git push --dry-run origin main`, `clasp status`, `clasp versions`.
3. Mulai dari Sprint 0, atau minta daftar tugas spesifik dulu sebelum mengubah kode.
4. Patuhi aturan repo: edit root (bukan hanya `backend/`/`frontend/`), sinkronkan mirror, jangan `clasp deploy`, deploy "Versi baru" tetap manual di UI GAS.
