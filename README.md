# ARTHA v.2 — All-Round Teacher's Assistant
**Memuliakan Guru, Mencerdaskan Generasi**

Web app administrasi guru (Google Apps Script + Google Sheets, multi-tenant
per guru). Gabungan fitur ANGULA (basis) + ARUNDA (perangkat ajar & asesmen SLB).

## URL Aplikasi (FINAL — jangan berubah lagi)
https://script.google.com/macros/s/AKfycbwJbWTXKq0BWAjupwE5vINUSWXXzqqGnMmP5wnFR8KVwRMrKCQTbfmxv0RnB1Mq7pS6/exec

## Struktur Repo
- `backend/` — kode Apps Script (6 file .gs, sumber kebenaran)
- `frontend/` — Index.html (sumber kebenaran)
- File di root = salinan untuk `clasp push` (jangan diedit manual)
- `Design.md` — design system (tema Lavender, ikon SVG Lucide)

## Modul Backend
| File | Isi |
|---|---|
| Code.gs | doGet, setup workspace, helper dasar |
| WisnuLib.gs | manajemen folder Drive |
| AngulaCore.gs | Profil, Tahun Ajaran, Rombel, Murid, Presensi, Jurnal, Nilai, Rapor |
| ArundaModules.gs | Analisis CP/TP/ATP, Prota, Promes, Asesmen SLB, PPI, RPM |
| Backup.gs | backup/restore JSON |
| Dashboard.gs | statistik dashboard |

## Baca Kode Mentah (untuk AI)
- https://raw.githubusercontent.com/haddialpha-oss/ARTHA-v2q/main/backend/Code.gs
- https://raw.githubusercontent.com/haddialpha-oss/ARTHA-v2q/main/frontend/Index.html

## Deploy
1. `clasp login && clasp push` (dari root)
2. Editor GAS → Deploy → Manage deployments → pensil → New version → Deploy
3. Web app: Execute as **User accessing**, Access **Anyone**
