# ARTHA v.2 — All-Round Teacher's Assistant
**Memuliakan Guru, Mencerdaskan Generasi**

Web app administrasi guru (Google Apps Script + Google Sheets, multi-tenant
per guru, multi-sekolah). Gabungan fitur ANGULA (basis) + ARUNDA (perangkat ajar & asesmen SLB).

## URL Aplikasi (AKTIF)
https://script.google.com/macros/s/AKfycbwHk4y9bL2P1jloYTIO_XCxOzVMBta_9Sc5eawtDVtB74xCpcIFS-1rpodMoBU08rMg/exec

> Deployment web app aktif: `AKfycbwHk4y9bL2P1jloYTIO_XCxOzVMBta_9Sc5eawtDVtB74xCpcIFS-1rpodMoBU08rMg`.
> Deployment lama `AKfycbwJbWTXKq0BWAjupwE5v…` rusak / bertipe Library → diarsipkan, JANGAN dipakai.

## Struktur Repo
- `backend/` — kode Apps Script (6 file .gs, sumber kebenaran)
- `frontend/` — mirror HTML untuk referensi GitHub
- File di root = sumber kebenaran untuk `clasp push`
- `REFERENSI_ARTHA/` — aset & referensi (ARTHA_logo.png, TutWuri_Logo.png, Design.md, kode ANGULA/ARUNDA)
- `parts/` — pecahan file besar (baca per-part)

## Modul Backend
| File | Isi |
|---|---|
| Code.gs | doGet, setup workspace, helper dasar |
| WisnuLib.gs | manajemen folder Drive |
| AngulaCore.gs | Profil, Sekolah, Tahun Ajaran, Rombel, Murid, Presensi, Jurnal, Nilai, Rapor |
| ArundaModules.gs | Analisis CP/TP/ATP, Prota, Promes, Asesmen SLB, PPI, RPM |
| Backup.gs | backup/restore JSON |
| Dashboard.gs | statistik dashboard |

## Baca Kode Mentah (untuk AI)
- https://raw.githubusercontent.com/haddialpha-oss/ARTHA-v2q/main/backend/Code.gs
- https://raw.githubusercontent.com/haddialpha-oss/ARTHA-v2q/main/backend/AngulaCore.gs
- https://raw.githubusercontent.com/haddialpha-oss/ARTHA-v2q/main/Index.html

## Deploy (prosedur baku)
1. `clasp push -f` (dari root)
2. Editor GAS → **Terapkan → Kelola deployment** → edit web app aktif → **Versi: Versi baru** → **Terapkan**
3. Web app: Execute as **User accessing**, Access **Anyone**
4. **JANGAN `clasp deploy`** — di project ini menghasilkan deployment tipe **Library**, bukan web app
5. Iterasi cepat: buka `/dev` (jendela login pemilik, bukan Incognito)

## Aset Brand
- Ikon default brand: `REFERENSI_ARTHA/ARTHA_logo.png`
- Logo sekolah: di-upload per sekolah (Drive `ARTHA LOGO`), menggantikan ikon default di sidebar
- Tut Wuri Handayani: `REFERENSI_ARTHA/TutWuri_Logo.png` (aset tetap)
