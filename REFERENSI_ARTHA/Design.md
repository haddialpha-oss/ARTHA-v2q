# Design System — Lavender Dashboard

Panduan desain untuk membuat aplikasi web dengan gaya **dashboard administrasi modern**: sidebar berwarna gradasi di kiri, area konten putih-kelabu berlekuk besar di kanan, kartu bersudut membulat, dan tipografi Plus Jakarta Sans. Dokumen ini diturunkan dari `Index.html` (versi hijau), dengan seluruh warna utama diganti menjadi **ungu lavender**. Struktur, ukuran, jarak, dan perilaku komponen sengaja dibuat sama.

> **Cara pakai:** tempelkan file ini ke AI/developer, lalu minta "buat halaman X mengikuti Design.md". Untuk memakai warna lain, cukup ganti nilai di bagian **Design Tokens** (satu tempat saja); semua komponen memakai variabel.

---

## 1. Prinsip Desain

1. **Bingkai berwarna, konten netral.** Warna merek hanya muncul di bingkai (sidebar + latar body), tombol utama, state aktif, dan aksen kecil. Area kerja tetap putih/kelabu lembut agar data mudah dibaca.
2. **Lembut dan membulat.** Radius besar (10–26px), bayangan sangat tipis, border 1px berwarna pucat. Tidak ada garis tebal atau bayangan keras.
3. **Padat tapi lega.** Ukuran font kecil (11–13.5px) untuk antarmuka data, dengan padding konsisten dan whitespace yang cukup antar kartu (14–22px).
4. **Warna punya arti.** Ungu = merek/aksi utama. Persik = peringatan lembut/aksen hangat. Merah = bahaya. Hijau = sukses. Jangan memakai warna merek untuk status.
5. **Responsif dan siap cetak.** Sidebar berubah menjadi drawer di mobile; elemen interaktif disembunyikan saat `@media print`.

---

## 2. Design Tokens

### 2.1 Warna

| Token | Hex | Fungsi |
|---|---|---|
| `--brand-frame` | `#8C74C8` | Warna merek utama: awal gradasi sidebar, tombol primer, tab/chip aktif |
| `--brand-dark` | `#6B52A8` | Akhir gradasi, teks di atas permukaan terang, hover tombol primer |
| `--brand-light` | `#A892DC` | Scrollbar, border hover, aksen ringan |
| `--brand-soft` | `#F0EBFA` | Latar badge, fokus ring, hover item terang |
| `--brand-pill` | `#E2D9F5` | Latar pill/tag sedikit lebih pekat |
| `--slate-btn` | `#4A4569` | Tombol sekunder gelap, ujung gradasi banner |
| `--slate-btn-hover` | `#3A3654` | Hover tombol gelap |
| `--canvas-bg` | `#F8F6FC` | Latar area konten utama, latar input |
| `--card-white` | `#FFFFFF` | Kartu, tabel, modal |
| `--card-peach` | `#FDF1E6` | Kartu aksen hangat |
| `--peach-badge` | `#F8DFC9` | Badge aksen hangat |
| `--peach-text` | `#B4692E` | Teks pada badge persik |
| `--text-main` | `#1E293B` | Teks isi |
| `--text-heading` | `#231B38` | Judul, angka besar, latar toast |
| `--text-muted` | `#7F7A90` | Teks sekunder, label, placeholder |
| `--border-light` | `#E9E4F3` | Border kartu, input, tabel |
| `--danger` | `#E05252` | Teks/ikon bahaya |
| `--danger-bg` | `#FEF2F2` | Latar tombol/alert bahaya |
| `--success` | `#10B981` | Status sukses |
| `--success-bg` | `#ECFDF5` | Latar status sukses |

**Warna turunan (netral berundertone ungu):**

| Kegunaan | Hex |
|---|---|
| Hover tombol putih / tab / chip | `#F1EDF9` |
| Latar pill tak aktif | `#EEEAF6` (hover `#E3DDF0`), teks `#5E5873` |
| Header tabel / sticky header | `#F3F0F9` |
| Garis baris tabel | `#F2EFF8` |
| Hover baris tabel | `#FAF8FD` |
| Input disabled / readonly | `#EAE6F1` (teks `#5E5873`) |
| Border upload / dashed | `#D9CFEF` |
| Label form | `#475569` |

**Warna semantik status (tetap, jangan diubah mengikuti tema):**

| Status | Latar | Teks | Border |
|---|---|---|---|
| Hadir / sukses / baik | `#DCFCE7` | `#166534` | `#86EFAC` |
| Sakit / peringatan | `#FDF3E3` | `#8A4D12` | `#F5B57A` |
| Izin / info | `#E3F2FD` | `#1D4ED8` | `#60A5FA` |
| Alfa / bahaya | `#FDECEA` | `#B91C1C` | `#FCA5A5` |
| Netral / kosong | `#F1F5F9` | `#94A3B8` | dashed `#CBD5E1` |

> Karena warna merek kini ungu, hindari memakai ungu untuk status "Izin/info" (tetap biru) agar tidak tertukar dengan state aktif.

### 2.2 Tipografi

- **Font:** `Plus Jakarta Sans` (Google Fonts, bobot 400/500/600/700/800), fallback `system-ui, -apple-system, sans-serif`.
- **Smoothing:** `-webkit-font-smoothing: antialiased`.
- **Monospace** (kode/ID): `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`.

| Peran | Ukuran | Bobot | Catatan |
|---|---|---|---|
| Judul halaman (h1) | 24px | 800 | `letter-spacing: -0.02em`, warna `--text-heading` |
| Judul modal | 17px | 800 | |
| Judul kartu | 15.5px | 700–800 | |
| Nama brand sidebar | 16px | 800 | `letter-spacing: -0.02em` |
| Angka besar widget | 24px | 800 | |
| Teks form / isi | 13–13.5px | 400–500 | Input mewarisi font (`font-family: inherit`) |
| Tombol | 12.5px (sm: 11.5px) | 600 | |
| Label form | 11.5px | 700 | warna `#475569` |
| Header tabel | 11.5px | 700 | warna `--text-muted` |
| Label grup menu / section | 10–11.5px | 700–800 | UPPERCASE, `letter-spacing: 0.04–0.06em` |
| Badge / chip | 10.5–11px | 700–800 | |

### 2.3 Radius

| Elemen | Radius |
|---|---|
| Shell konten utama | 26px |
| Modal | 20px |
| Kartu, widget, banner | 18px |
| Folder card | `4px 16px 16px 16px` (pojok kiri-atas tajam, ada "tab" folder) |
| Item menu, tombol, input, tab | 10–12px |
| Tombol kecil / ikon aksi | 7–8px |
| Pill, badge, chip | 20px (penuh) |
| Avatar | 50% |

### 2.4 Bayangan

| Penggunaan | Nilai |
|---|---|
| Kartu diam | `0 2px 8px rgba(0,0,0,0.02)` |
| Kartu hover | `0 8px 18px rgba(0,0,0,0.05)` |
| Shell konten | `0 12px 35px rgba(0,0,0,0.12)` |
| Tombol slate | `0 3px 8px rgba(74,69,105,0.2)` |
| Tab aktif | `0 3px 10px rgba(140,116,200,0.25)` |
| Modal | `0 20px 25px -5px rgba(0,0,0,0.15)` |
| Toast | `0 10px 25px rgba(0,0,0,0.2)` |
| Fokus input | `0 0 0 3px var(--brand-soft)` |

### 2.5 Spasi & Ukuran Tetap

- Sidebar: lebar **270px** (collapsed **78px**, mobile **265px**).
- Padding body: `14px 14px 14px 0` (desktop), `0` (mobile).
- Padding shell konten: `26px 32px 40px` (mobile `18px 16px 32px`).
- Gap antar kartu: 14–22px. Padding kartu: 18–22px.
- Skala spasi yang sering dipakai: 4, 6, 8, 10, 12, 14, 16, 18, 20, 24.

### 2.6 Blok CSS Variabel (salin langsung)

```css
:root {
  --brand-frame: #8c74c8;
  --brand-dark: #6b52a8;
  --brand-light: #a892dc;
  --brand-soft: #f0ebfa;
  --brand-pill: #e2d9f5;

  --slate-btn: #4a4569;
  --slate-btn-hover: #3a3654;

  --canvas-bg: #f8f6fc;
  --card-white: #ffffff;
  --card-peach: #fdf1e6;
  --peach-badge: #f8dfc9;
  --peach-text: #b4692e;

  --text-main: #1e293b;
  --text-heading: #231b38;
  --text-muted: #7f7a90;
  --border-light: #e9e4f3;
  --danger: #e05252;
  --danger-bg: #fef2f2;
  --success: #10b981;
  --success-bg: #ecfdf5;
}
```

---

## 3. Layout Aplikasi

### 3.1 Kerangka

```
<body>  (gradasi 160deg brand-frame → brand-dark, flex, height 100vh, overflow hidden)
 ├─ <aside class="sidebar">     270px, transparan (menampilkan gradasi body), teks putih
 └─ <main class="main-shell">   flex:1, bg canvas-bg, radius 26px, scroll vertikal
```

Efek utama: sidebar **tidak punya latar sendiri**; ia menyatu dengan gradasi body, sedangkan konten tampak seperti "lembar" putih-lavender yang mengambang di dalam bingkai berwarna.

```css
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  background: linear-gradient(160deg, var(--brand-frame) 0%, var(--brand-dark) 100%);
  color: var(--text-main);
  height: 100vh; overflow: hidden;
  padding: 14px 14px 14px 0;
  display: flex;
  -webkit-font-smoothing: antialiased;
}
button, input, select, textarea { font-family: inherit; font-size: 13.5px; }
```

### 3.2 Sidebar

Urutan dari atas ke bawah: **brand** → **navigasi (scroll, scrollbar disembunyikan)** → **footer** (widget progres + kartu pengguna).

- **Brand:** logo kotak 40×40, latar putih, radius 12, teks `--brand-dark`, bobot 800; di sebelahnya nama (16px/800) dan subjudul (11px, putih 78%).
- **Tombol collapse:** lingkaran 26px putih menempel di tepi kanan sidebar (`right: -13px`, `top: 24px`), ikon `--brand-dark`, hover `scale(1.1)`.
- **Label grup menu:** 10px, 700, uppercase, putih 58%.
- **Item menu:** lebar penuh, padding `9px 13px`, radius 12, teks putih 88%, 13px/500, ikon di kiri (gap 11px, opacity 0.85).
  - Hover: latar `rgba(255,255,255,0.12)`, teks putih.
  - **Aktif:** latar **putih**, teks & ikon `--brand-dark`, bobot 700, bayangan `0 4px 12px rgba(0,0,0,0.08)`.
  - Badge hitung di kanan: pill 10px/700, latar putih 18%; saat aktif berlatar `--brand-soft` teks `--brand-dark`.
- **Footer:** border atas `rgba(255,255,255,0.12)`. Widget progres: latar `rgba(0,0,0,0.15)`, radius 12, bar tinggi 5px (track putih 20%, isi putih). Kartu pengguna: avatar bulat 36px latar putih dengan border putih 45%.
- **Collapsed (78px):** sembunyikan teks, label, badge, widget progres; ikon di tengah.
- **Mobile (≤768px):** sidebar `position: fixed`, tersembunyi di `translateX(-100%)`, muncul saat `body.sidebar-open`, memakai gradasi sendiri + bayangan `4px 0 24px rgba(0,0,0,0.25)`. Tampilkan **mobile bar** dengan tombol hamburger.

### 3.3 Area Konten

- `background: var(--canvas-bg)`, `border-radius: 26px`, `padding: 26px 32px 40px`, `scrollbar-gutter: stable`.
- **Header halaman:** flex `space-between`, judul h1 + subjudul 13px `--text-muted` di kiri, tombol aksi (`.header-actions`) di kanan. Boleh wrap.
- **Toolbar:** baris filter pill + kotak pencarian, `margin-bottom: 18px`.

### 3.4 Grid Umum

| Pola | Aturan |
|---|---|
| Workspace + panel kanan | `grid-template-columns: 1fr 290px; gap: 22px` → 1 kolom di ≤1024px |
| Daftar kartu folder | `repeat(auto-fill, minmax(225px, 1fr)); gap: 18px` |
| Form dengan panel samping | `300px 1fr; gap: 20px` → 1 kolom di ≤1024px |
| Form 2 kolom | `1fr 1fr; gap: 14px` → 1 kolom di ≤768px |
| Kartu KPI | `repeat(auto-fit, minmax(185px, 1fr)); gap: 14px` |

### 3.5 Breakpoint

- `≤1024px`: workspace dan form menjadi satu kolom.
- `≤768px`: body tanpa padding, sidebar jadi drawer, shell tanpa radius, form satu kolom, modal `margin: 16px`.

---

## 4. Komponen

### 4.1 Tombol

Dasar `.btn`: `inline-flex`, gap 7, padding `9px 16px`, radius 10, 12.5px/600, transisi `all 0.2s`, disabled `opacity 0.6`. Varian kecil `.btn-sm`: padding `6px 11px`, 11.5px, radius 8.

| Varian | Latar | Teks | Border | Hover |
|---|---|---|---|---|
| `btn-primary` / `btn-green` (aksi utama) | `--brand-frame` | putih | `--brand-frame` | `--brand-dark` |
| `btn-slate` (aksi gelap) | `--slate-btn` | putih | – | `--slate-btn-hover` |
| `btn-white` / `btn-outline` | putih | `--text-main` | `--border-light` | `#F1EDF9` |
| `btn-danger` | `--danger-bg` | `--danger` | `#FECACA` | `#FEE2E2` |

> Nama kelas `btn-green` di versi asli sebaiknya diganti `btn-brand` pada proyek baru. Perilakunya identik dengan `btn-primary`.

### 4.2 Form

- **Label:** 11.5px/700, `#475569`, `margin-bottom: 6px`.
- **Input / select / textarea:** lebar penuh, padding `9px 12px`, border `1px solid --border-light`, radius 10, latar `--canvas-bg`, teks 13.5px.
  - **Fokus:** border `--brand-frame`, ring `0 0 0 3px --brand-soft`, latar berubah putih.
  - Disabled/readonly: latar `#EAE6F1`, teks `#5E5873`.
- **Judul seksi form:** 11.5px/800, uppercase, `letter-spacing 0.04em`, warna `--brand-dark`, border atas `--border-light`, `padding-top: 8px`.
- **Kotak pencarian:** latar putih, border `--border-light`, radius 10, padding `7px 12px`, lebar 250px, input tanpa border.
- **Kotak upload:** border `2px dashed #D9CFEF`, radius 14, padding 20, latar `--canvas-bg`; hover border `--brand-frame` + latar `--brand-soft`.
- **Pratinjau info:** latar `--brand-soft`, border `#DDD2F2`, teks `--brand-dark`, radius 10, 12px/600.
- **Tombol tautan inline:** latar `--brand-soft`, teks `--brand-dark`, border `#D5C8EF`, radius 7, 11px/700.

### 4.3 Kartu

```css
.card {
  background: #fff; border: 1px solid var(--border-light);
  border-radius: 18px; padding: 22px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
}
.card h2 { font-size: 15.5px; font-weight: 700; color: var(--text-heading);
  margin-bottom: 18px; display: flex; align-items: center; gap: 8px; }
```

- **Widget panel kanan:** serupa `.card` dengan padding `18px 20px`; header 13.5px/700, subjudul 11px muted.
- **Kartu KPI:** border, radius 14, padding `14px 16px`; label 11px/700 uppercase muted, angka 19px/800, keterangan 11px/600 `--brand-dark`.
- **Kartu folder:** latar putih, radius `4px 16px 16px 16px`, padding 18, `margin-top: 10px`, dengan "tab" folder di pojok kiri-atas (pseudo-element `::before`, 86×11px, radius `8px 8px 0 0`, border sama). Hover naik 2px + bayangan. Varian `.peach` memakai `--card-peach` dengan border `#F3E0CF`. Footer kartu: border atas **dashed** `rgba(0,0,0,0.08)`.
- **Banner:** gradasi `135deg` dari `--brand-dark` ke `--slate-btn`, radius 18, padding `18px 24px`, teks putih; ikon dalam kotak 44px `rgba(255,255,255,0.14)`; judul kecil 11px uppercase putih 75%; teks status penting berwarna `#FDE68A`.
- **Donut/ringkasan:** lingkaran luar 78px (conic-gradient berwarna merek), lingkaran dalam putih 58px berisi angka 14px/800.

### 4.4 Tab, Pill, Chip, Badge

- **Tab (`.tab-btn`):** padding `9px 16px`, radius 11, border `--border-light`, latar putih, teks `--text-muted` 13px/600. **Aktif:** latar `--brand-frame`, teks putih, bayangan `0 3px 10px rgba(140,116,200,0.25)`. Penghitung di dalam tab: pill kecil `rgba(0,0,0,0.08)`; saat aktif `rgba(255,255,255,0.22)`.
- **Pill filter (`.pill-btn`):** padding `6px 13px`, radius 20, latar `#EEEAF6`, teks `#5E5873`, 12px/600. Aktif: latar putih, teks `--brand-dark`, border `--border-light`.
- **Badge status:** pill 11px/700, padding `3px 10px`.
  - aktif: `--brand-soft` / `--brand-dark`
  - nonaktif: `#F3F0F9` / `--text-muted`
  - mutasi/peringatan hangat: `--peach-badge` / `--peach-text`
- **Chip hijau pada kartu folder:** latar `--brand-light`, teks putih.
- **Kode pill:** latar `--brand-soft`, teks `--brand-dark`, radius 6, monospace 11.5px/700.
- **Chip ringkasan (OK/No/Wait/Info):** pill 12px/700 dengan pasangan warna semantik pada bagian 2.1.

### 4.5 Tabel

Ada dua gaya; pilih sesuai konteks.

**Tabel data standar** (`table`, 13px): `th` padding `11px 12px`, latar `#F3F0F9`, 11.5px/700 muted, tidak wrap; `td` padding `11px 12px`, garis bawah `#F2EFF8`; hover baris `#FAF8FD`; baris terakhir tanpa garis. Bungkus dengan `.table-wrap` (border, radius 10) agar bisa scroll horizontal.

**Tabel interaktif besar** (presensi, matriks): `border-collapse: separate`, header `position: sticky; top: 0`, kolom nomor dan nama `position: sticky; left: 0 / 44px` dengan bayangan tipis di sisi kanan kolom nama, footer total sticky di bawah dengan border atas 2px. Tinggi maksimal `calc(100vh - 390px)`.

**Sel status** (44×32px, radius 7, border 1px, bobot 800): H = hijau, S = persik, I = biru, A = merah, kosong = kelabu dashed. Hover naik 1px + bayangan kecil.

**Tabel cetak / dokumen resmi** (rapor, jurnal): font hitam `#0F172A`, border `#475569`, header `#D4D4D4`, tanpa warna merek, siap cetak A4.

### 4.6 Modal & Toast

- **Backdrop:** `rgba(15,23,42,0.45)` + `backdrop-filter: blur(2px)`, `z-index: 150`, transisi opacity/visibility 0.2s.
- **Konten:** putih, radius 20, lebar maks 640px, `max-height: 90vh`, masuk dengan `translateY(16px → 0)`.
- **Header** (padding `18px 24px`, border bawah), **body** (`20px 24px`), **footer** (padding `14px 24px`, border atas, latar `--canvas-bg`, tombol rata kanan).
- **Toast:** `position: fixed; right: 24px; bottom: 24px`, latar `--text-heading`, teks putih 13.5px/600, radius 12, muncul dengan `translateY(20px → 0)`, `z-index: 200`, `pointer-events: none`.

### 4.7 Scrollbar

Berwarna merek, tipis:

```css
* { scrollbar-width: thin; scrollbar-color: var(--brand-light) transparent; }
@supports not (scrollbar-width: thin) {
  *::-webkit-scrollbar { width: 8px; height: 8px; }
  *::-webkit-scrollbar-track { background: transparent; }
  *::-webkit-scrollbar-thumb { background: var(--brand-light); border-radius: 8px; }
  *::-webkit-scrollbar-thumb:hover { background: var(--brand-frame); }
}
```

Scrollbar sidebar disembunyikan (`scrollbar-width: none`).

### 4.8 Ikon

- Gaya **outline** SVG inline: `viewBox="0 0 24 24"`, `stroke="currentColor"`, `stroke-width="2"`, `fill="none"`, `stroke-linecap="round"`, `stroke-linejoin="round"`.
- Ukuran umum 13px (tombol kecil), 16px (default), 18–20px (menu/banner).
- Warna mengikuti `currentColor`, jadi cukup atur `color` pada elemen induk. Disarankan memakai set Lucide/Feather.

### 4.9 Animasi

- Transisi UI: `all 0.2s` (tombol, item menu, input, tab).
- Sidebar: `0.3s cubic-bezier(0.4, 0, 0.2, 1)` untuk lebar dan transform.
- Bar progres: `width 0.4s ease`.
- Kartu hover: `translateY(-2px)`.
- Hindari animasi panjang atau berulang.

---

## 5. Pola Halaman

**Halaman daftar (grid kartu):** header halaman → toolbar (pill filter + pencarian) → `.workspace-grid` (kiri `.folder-grid`, kanan `.right-panel` berisi widget).

**Halaman data tabel:** header halaman → toolbar → `.card` berisi tabel (atau `.table-wrap`).

**Halaman form:** header halaman → `.form-layout` (kiri panel foto/upload, kanan form 2 kolom dalam `.card`) → tombol Simpan di kanan bawah.

**Halaman dashboard:** banner status di atas → baris KPI → kartu/grafik.

**Kondisi kosong:** blok tengah dengan padding 36–60px, teks muted, judul 14px/700 `--text-main`, border dashed `#CBD5E1` bila berupa kotak.

**Memuat:** teks tengah `--brand-dark`, bobot 600, padding `48px 20px`.

---

## 6. Cetak

```css
@media print {
  @page { size: landscape; margin: 7mm; }
  html, body { background: #fff !important; padding: 0 !important; display: block !important;
    height: auto !important; overflow: visible !important;
    -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .sidebar, .mobile-bar, .no-print, .header-actions, .toast { display: none !important; }
  .main-shell { box-shadow: none; border-radius: 0; padding: 0; background: #fff; zoom: .65; }
  .card { border: none; box-shadow: none; padding: 6px 0; }
}
```

- Tabel cetak memakai border gelap `#334155`, header `#DBE7E0` (pada proyek lavender gunakan `#E4DEF1`).
- Input diganti teks biasa saat cetak.
- Untuk dokumen resmi (A4): lebar `210mm`, padding `14mm 15mm`, font 12px, warna hitam; jangan memakai warna merek.

---

## 7. Aturan Wajib (Do & Don't)

**Lakukan**
- Pakai variabel CSS untuk semua warna merek; jangan menulis hex ungu langsung di komponen.
- Pertahankan gradasi sidebar sebagai satu-satunya latar besar berwarna.
- Gunakan radius dan bayangan dari bagian 2.3 dan 2.4 secara konsisten.
- Beri `title`/label pada tombol ikon, dan pastikan kontras teks putih di atas `--brand-frame` dan `--brand-dark` memadai.
- Sediakan state hover, fokus, dan disabled untuk setiap kontrol.
- Uji tampilan collapsed sidebar, mobile drawer, dan cetak.

**Jangan**
- Jangan memakai warna merek untuk status benar/salah; pakai warna semantik.
- Jangan menambah bayangan tebal, border tebal, atau gradasi pada kartu biasa.
- Jangan mencampur font lain; satu keluarga font saja.
- Jangan membuat sudut tajam pada elemen interaktif (kecuali pojok folder yang disengaja).
- Jangan menaruh teks kecil (<10px) di luar badge/label.

---

## 8. Mengganti Tema Warna

Seluruh tema ada di blok `:root` (bagian 2.6). Untuk membuat varian lain (mis. biru, merah muda), ganti **15 nilai** berikut dan biarkan yang lain:

1. `--brand-frame`, `--brand-dark`, `--brand-light`, `--brand-soft`, `--brand-pill`
2. `--slate-btn`, `--slate-btn-hover`
3. `--canvas-bg`, `--text-heading`, `--text-muted`, `--border-light`
4. Netral turunan: hover `#F1EDF9`, pill `#EEEAF6`/`#E3DDF0`/`#5E5873`, header tabel `#F3F0F9`, input disabled `#EAE6F1`, dashed `#D9CFEF`
5. Dua `rgba` yang dipakai sebagai bayangan (tab aktif dan tombol slate) agar sewarna dengan token baru.

Rumus palet yang dipakai di sini: `frame` = warna utama (saturasi sedang, lightness ≈ 60%), `dark` = frame digelapkan ≈ 12%, `light` = frame dicerahkan ≈ 10%, `soft` = tint ≈ 95% lightness, `pill` = tint ≈ 90%, `canvas` = tint ≈ 97%.

---

## 9. Contoh Minimal

```html
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    /* tempel blok :root dari bagian 2.6 di sini */
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background: linear-gradient(160deg, var(--brand-frame), var(--brand-dark));
      color: var(--text-main); height: 100vh; overflow: hidden;
      padding: 14px 14px 14px 0; display: flex; -webkit-font-smoothing: antialiased; }
    .sidebar { width: 270px; color: #fff; padding: 14px; flex-shrink: 0; }
    .menu-item { display: flex; align-items: center; gap: 11px; width: 100%;
      padding: 9px 13px; border: 0; border-radius: 12px; background: transparent;
      color: rgba(255,255,255,.88); font: 500 13px inherit; cursor: pointer; margin-bottom: 2px; }
    .menu-item:hover { background: rgba(255,255,255,.12); color: #fff; }
    .menu-item.active { background: #fff; color: var(--brand-dark); font-weight: 700;
      box-shadow: 0 4px 12px rgba(0,0,0,.08); }
    .main-shell { flex: 1; background: var(--canvas-bg); border-radius: 26px;
      padding: 26px 32px 40px; overflow-y: auto; box-shadow: 0 12px 35px rgba(0,0,0,.12); }
    h1 { font-size: 24px; font-weight: 800; letter-spacing: -.02em; color: var(--text-heading); }
    .sub { font-size: 13px; color: var(--text-muted); margin: 4px 0 20px; }
    .card { background: #fff; border: 1px solid var(--border-light); border-radius: 18px;
      padding: 22px; box-shadow: 0 2px 8px rgba(0,0,0,.02); }
    .btn { display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px;
      border: 0; border-radius: 10px; font: 600 12.5px inherit; cursor: pointer; transition: all .2s; }
    .btn-primary { background: var(--brand-frame); color: #fff; }
    .btn-primary:hover { background: var(--brand-dark); }
  </style>
</head>
<body>
  <aside class="sidebar">
    <button class="menu-item active">Dashboard</button>
    <button class="menu-item">Data</button>
  </aside>
  <main class="main-shell">
    <h1>Dashboard</h1>
    <p class="sub">Ringkasan hari ini</p>
    <div class="card">
      <button class="btn btn-primary">Simpan</button>
    </div>
  </main>
</body>
</html>
```

---

## 10. Daftar Periksa Sebelum Rilis

- [ ] Semua warna merek berasal dari variabel `:root`.
- [ ] Sidebar: aktif, hover, collapsed, dan mobile drawer berfungsi.
- [ ] Tombol, input, tab memiliki state hover/fokus/disabled.
- [ ] Warna status memakai palet semantik, bukan warna merek.
- [ ] Tabel besar memiliki header dan kolom pertama sticky.
- [ ] Tampilan ≤1024px dan ≤768px sudah diuji.
- [ ] Mode cetak menyembunyikan sidebar, tombol, dan toast.
- [ ] Kontras teks memenuhi minimal WCAG AA pada tombol dan badge.
