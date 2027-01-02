/**
 * DASHBOARD — statistik halaman utama ARTHA v.2
 * ════════════════════════════════════════════════════
 * LOG (3 entri terakhir)
 * v3.9 02-01-2027: INTEGRITAS KALENDER PENDIDIKAN — definisi nonEfektif diselaraskan dengan KAL_KAT (termasuk asesmen & rapor), cacheKey Dashboard memuat DASH_CACHE_VER agar _dashCacheClear_ langsung membatalkan cache.
 * v3.8 01-01-2027: Tahap C Backup — ringkasan backup (terakhir, jumlah, otomatis) untuk kartu Backup di dashboard.
 * v3.7 01-01-2027: Tahap B Dashboard Pintar — tren kehadiran 6 minggu, murid perlu perhatian (alpa berulang/beruntun, kehadiran rendah, nilai di bawah KKTP), kesiapan rapor (koku/ekskul/catatan/keputusan/serah), ulang tahun pekan ini + WhatsApp.
 * ════════════════════════════════════════════════════
 */
const STAMP_DASHBOARD = 'DASHBOARD v3.9 · 02-01-2027';

function getDashboardData() {
  try {
    ensureSheetsInitialized_();
  } catch (e) {
    if (String(e && e.message).indexOf('WORKSPACE_BELUM_SIAP') !== -1) {
      return { success: false, needSetup: true };
    }
    throw e;
  }
  const ss = _getSpreadsheet_();
  const taList = readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN);
  const rombelList = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.ROMBEL));
  const muridList = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID));
  const kurikulerList = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KURIKULER));

  const settings = getSettingsMap_(ss);
  hydrateSettingsMedia_(settings);
  const tahunUnik = {};
  taList.forEach(t => { const th = _normTAStr_(t.Tahun) || String(t.Tahun || '').trim(); if (th) tahunUnik[th] = 1; });

  return {
    success: true,
    counts: {
      tahunAjaran: Object.keys(tahunUnik).length,
      rombel: rombelList.length,
      murid: muridList.filter(m => String(m.StatusMurid || 'Aktif') === 'Aktif').length,
      kurikuler: kurikulerList.length
    },
    settings: settings
  };
}

/* ============================================================
   DASHBOARD HIDUP (v5.9.38) — Tahap A
   Satu panggilan untuk seluruh ringkasan beranda:
   header, KPI, kelas, hari ini, kalender kelengkapan, perhatian.
   Terfilter SekolahAktif + cache singkat per pengguna (CacheService).
   ============================================================ */
const DASH_HARI_ISO_ = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const DASH_KELENGKAPAN_KEYS_ = [
  'NamaSekolah', 'NPSN', 'Jenjang', 'AlamatSekolah', 'Kabupaten', 'Provinsi',
  'NamaKepsek', 'NamaGuru', 'NIP', 'Penugasan',
  'LogoFileId', 'FotoGuruFileId', 'TtdGuruFileId',
  'TahunAjaranAktif', 'SemesterAktif'
];

function _dashIsiNilai_(v) {
  const s = String(v === null || v === undefined ? '' : v).trim().replace(',', '.');
  if (!s) return false;
  return !isNaN(Number(s));
}

function _dashParseYmdUtc_(s) {
  const p = String(s || '').trim().slice(0, 10).split('-').map(Number);
  if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
  return new Date(Date.UTC(p[0], p[1] - 1, p[2]));
}

function _dashDayNum_(s) {
  const d = _dashParseYmdUtc_(s);
  return d ? Math.floor(d.getTime() / 86400000) : NaN;
}

/** Nomor HP -> format internasional tanpa tanda (628xxxx) untuk tautan WhatsApp; '' bila tidak valid. */
function _dashNormHP_(v) {
  let d = String(v === null || v === undefined ? '' : v).replace(/\D/g, '');
  if (!d) return '';
  if (d.indexOf('62') !== 0) {
    if (d.charAt(0) === '0') d = '62' + d.slice(1);
    else if (d.charAt(0) === '8') d = '62' + d;
  }
  return (d.indexOf('62') === 0 && d.length >= 10 && d.length <= 15) ? d : '';
}

function getDashboardRingkasan(force) {
  try {
    ensureSheetsInitialized_();
  } catch (e) {
    if (String(e && e.message).indexOf('WORKSPACE_BELUM_SIAP') !== -1) {
      return { success: false, needSetup: true };
    }
    throw e;
  }
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const taAktif = (_normTAStr_(st.TahunAjaranAktif) || String(st.TahunAjaranAktif || '').trim());
  const smt = _jdwNormSemester_(st.SemesterAktif || 'Ganjil');
  const sekolahAktif = String(st.SekolahAktif || SEKOLAH_DEFAULT_).trim() || SEKOLAH_DEFAULT_;
  const TZ = 'Asia/Jakarta';
  const now = new Date();
  const hariIni = Utilities.formatDate(now, TZ, 'yyyy-MM-dd');
  const bulanIni = hariIni.slice(0, 7);
  const dow = Number(Utilities.formatDate(now, TZ, 'u')) || 1; // 1=Senin .. 7=Minggu
  const namaHari = DASH_HARI_ISO_[dow] || 'Senin';
  const todayNum = _dashDayNum_(hariIni);
  const mondayNum = todayNum - (dow - 1);

  let cacheVer = '0';
  try { cacheVer = PropertiesService.getScriptProperties().getProperty('DASH_CACHE_VER') || '0'; } catch (e) { /* opsional */ }
  const cacheKey = ['dsh3', cacheVer, sekolahAktif, taAktif || '-', smt, hariIni].join('|');
  let cache = null;
  try { cache = CacheService.getUserCache(); } catch (e) { cache = null; }
  if (!force && cache) {
    try {
      const raw = cache.get(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.success) return parsed;
      }
    } catch (e) { /* cache rusak: abaikan */ }
  }

  // ---- Kalender Pendidikan: hari kerja + libur otomatis bulan ini ----
  let kalHariKerja = 5;
  let liburSet = {};
  let liburLabel = {};
  let agendaBulan = {};
  try {
    const kal = getKalenderData(taAktif);
    kalHariKerja = Number(kal && kal.hariKerja) === 6 ? 6 : 5;
    const events = (kal && Array.isArray(kal.events)) ? kal.events : [];
    const nonEfektif = { libur_nasional: 1, libur_semester: 1, asesmen: 1, rapor: 1, tidak_efektif: 1 };
    events.forEach(ev => {
      if (!ev) return;
      const a = _dashParseYmdUtc_(ev.start);
      const b = _dashParseYmdUtc_(ev.end || ev.start) || a;
      if (!a || !b) return;
      const start = a <= b ? a : b;
      const end = a <= b ? b : a;
      let cur = new Date(start.getTime());
      let guard = 0;
      while (cur <= end && guard < 400) {
        const ymd = Utilities.formatDate(cur, 'UTC', 'yyyy-MM-dd');
        if (ymd.slice(0, 7) === bulanIni) {
          const lab = String(ev.label || '').trim();
          if (lab && !agendaBulan[ymd]) agendaBulan[ymd] = { label: lab, kategori: String(ev.kategori || 'kegiatan') };
          if (nonEfektif[ev.kategori]) {
            liburSet[ymd] = true;
            if (lab && !liburLabel[ymd]) liburLabel[ymd] = lab;
          }
        }
        cur.setUTCDate(cur.getUTCDate() + 1);
        guard++;
      }
    });
  } catch (e) { /* kalender opsional */ }

  const hariKerjaDefault = [];
  for (let i = 1; i <= kalHariKerja; i++) hariKerjaDefault.push(i);

  // ---- Rombel (kelas) aktif ----
  const rombelAll = getRombelList();
  let rombel = taAktif ? rombelAll.filter(r => String(r.tahunAjaran || '').trim() === taAktif) : rombelAll.slice();
  if (!rombel.length) rombel = rombelAll.slice();

  const peta = {};
  rombel.forEach(r => {
    peta[r.id] = {
      id: r.id,
      nama: r.namaKelas,
      tingkat: r.tingkat || '',
      fase: r.fase || '',
      tahunAjaran: r.tahunAjaran || '',
      murid: 0,
      fotoKurang: 0,
      hariIni: {
        namaHari: namaHari,
        hariAktif: false,
        libur: false,
        jadwalAda: false,
        jadwal: [],
        config: null,
        presensi: { terisi: false, H: 0, S: 0, I: 0, A: 0 },
        jurnal: false
      },
      bulan: { H: 0, S: 0, I: 0, A: 0, total: 0, pct: null, jurnalHari: 0 },
      tren: [],
      kalender: {},
      hariKerja: hariKerjaDefault.slice(),
      nilai: { mapel: 0, target: 0, terisi: 0, pct: null },
      perhatianMurid: [],
      rapor: { kokuAda: false, koku: 0, ekskul: 0, catatan: 0, keputusan: 0, serah: 0 }
    };
  });

  // ---- Murid aktif (+ nama, daftar aktif, ulang tahun pekan ini) ----
  const muridRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID));
  const namaMurid = {};
  const aktifIds = {};
  const ulangTahun = [];
  let totalMuridAll = 0;
  muridRows.forEach(r => {
    if (String(r.StatusMurid || 'Aktif') !== 'Aktif') return;
    totalMuridAll++;
    const kid = String(r.KelasID || '');
    const k = peta[kid];
    if (!k) return;
    k.murid++;
    const nm = String(r.NamaPesertaDidik || '');
    const midM = String(r.ID || '');
    namaMurid[midM] = nm;
    (aktifIds[kid] = aktifIds[kid] || []).push(midM);
    const adaFoto = String(r.FotoUrl || '').trim() !== '' || String(r.FotoFileId || '').trim() !== '';
    if (!adaFoto) k.fotoKurang++;
    const mt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(formatDateYMD_(r.TanggalLahir));
    if (mt) {
      const tahunNow = Number(String(hariIni).slice(0, 4));
      let num = Math.floor(Date.UTC(tahunNow, Number(mt[2]) - 1, Number(mt[3])) / 86400000);
      if (num < todayNum) num = Math.floor(Date.UTC(tahunNow + 1, Number(mt[2]) - 1, Number(mt[3])) / 86400000);
      const selisih = num - todayNum;
      if (selisih >= 0 && selisih <= 7) {
        let hp = '', ortu = 'Bapak/Ibu';
        [['Ibu', r.NoHPIbu, r.NamaIbu], ['Ayah', r.NoHPAyah, r.NamaAyah], ['Wali', r.NoHPWali, r.NamaWali]].some(x => {
          const n = _dashNormHP_(x[1]);
          if (!n) return false;
          hp = n;
          ortu = x[0] + (String(x[2] || '').trim() ? ' ' + String(x[2]).trim() : '');
          return true;
        });
        ulangTahun.push({ nama: nm, kelas: k.nama, tgl: mt[3] + '/' + mt[2], selisih: selisih, hp: hp, ortu: ortu });
      }
    }
  });
  ulangTahun.sort((a, b) => a.selisih - b.selisih);

  // ---- Penjadwalan: jadwal hari ini + hari kerja per kelas ----
  const jadwalAll = getPenjadwalanListMapped_(ss);
  Object.keys(peta).forEach(kid => {
    const k = peta[kid];
    const rec = jadwalAll
      .filter(j => j.kelasId === kid && j.semester === smt && j.tahunAjaran === taAktif)
      .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))[0];
    if (rec) {
      const h = k.hariIni;
      const grid = rec.grid || {};
      const cfg = rec.config || {};
      h.config = {
        days: Array.isArray(cfg.days) ? cfg.days : ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
        startTime: cfg.startTime || '07:15',
        jpDuration: Number(cfg.jpDuration || 35),
        jpPerDay: Number(cfg.jpPerDay || 9),
        breaks: Array.isArray(cfg.breaks) ? cfg.breaks : []
      };
      h.jadwalAda = Object.keys(grid).length > 0;
      const days = h.config.days;
      const angkaKerja = days.map(n => DASH_HARI_ISO_.indexOf(n)).filter(i => i > 0);
      if (angkaKerja.length) k.hariKerja = angkaKerja;
      Object.keys(grid).forEach(key => {
        const p = String(key).split('_');
        const c = grid[key];
        if (p[0] === namaHari && c) {
          h.jadwal.push({
            jp: Number(p[1]) || 0,
            tipe: String(c.tipe || ''),
            nama: String(c.nama || ''),
            kode: String(c.kode || '')
          });
        }
      });
      h.jadwal.sort((a, b) => a.jp - b.jp);
    }
    const h2 = k.hariIni;
    h2.libur = !!liburSet[hariIni];
    h2.hariAktif = dow !== 7 && k.hariKerja.indexOf(dow) !== -1 && !h2.libur;
  });

  // ---- Presensi: hari ini + rekap bulan ini + kalender bit 1 + tren 6 minggu ----
  const presensiAll = getPresensiListMapped_(ss);
  const periodeOk = (taR, smR) => {
    if (taR && taAktif && String(taR).trim() !== taAktif) return false;
    if (smR && String(smR).trim() !== smt) return false;
    return true;
  };
  const trenBucket = {}, riwayat = {}, tglKelas = {}, hadirBulan = {}, totalBulan = {}, alpaMurid = {};
  presensiAll.forEach(p => {
    const kid = String(p.kelasId || '');
    const k = peta[kid];
    if (!k) return;
    const mid = String(p.muridId || '');
    const kode = String(p.status || '').trim().toUpperCase().charAt(0);
    if (!mid || 'HSIA'.indexOf(kode) === -1) return;
    const tgl = formatDateYMD_(p.tanggal);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) return;
    if (!periodeOk(p.tahunAjaran, p.semester)) return;
    tglKelas[kid] = tglKelas[kid] || {}; tglKelas[kid][tgl] = true;
    riwayat[kid] = riwayat[kid] || {}; riwayat[kid][mid] = riwayat[kid][mid] || {};
    if (riwayat[kid][mid][tgl] === undefined || riwayat[kid][mid][tgl] === 'H') riwayat[kid][mid][tgl] = kode;
    if (tgl === hariIni) {
      k.hariIni.presensi.terisi = true;
      k.hariIni.presensi[kode]++;
    }
    if (tgl.slice(0, 7) === bulanIni) {
      k.bulan[kode]++;
      k.bulan.total++;
      k.kalender[tgl] = (k.kalender[tgl] || 0) | 1;
      totalBulan[kid] = totalBulan[kid] || {};
      totalBulan[kid][mid] = (totalBulan[kid][mid] || 0) + 1;
      if (kode === 'H') {
        hadirBulan[kid] = hadirBulan[kid] || {};
        hadirBulan[kid][mid] = (hadirBulan[kid][mid] || 0) + 1;
      }
      if (kode === 'A') {
        alpaMurid[kid] = alpaMurid[kid] || {};
        alpaMurid[kid][mid] = (alpaMurid[kid][mid] || 0) + 1;
      }
    }
    const num = _dashDayNum_(tgl);
    if (!isNaN(num)) {
      const idx = 5 + Math.floor((num - mondayNum) / 7);
      if (idx >= 0 && idx <= 5) {
        const arr = trenBucket[kid] = trenBucket[kid] || [];
        const b = arr[idx] = arr[idx] || { h: 0, t: 0 };
        b.t++;
        if (kode === 'H') b.h++;
      }
    }
  });
  Object.keys(peta).forEach(kid => {
    const k = peta[kid];
    for (let i = 0; i < 6; i++) {
      const b = (trenBucket[kid] || [])[i];
      const label = Utilities.formatDate(new Date((mondayNum + (i - 5) * 7) * 86400000), 'UTC', 'dd/MM');
      k.tren.push({ label: label, pct: b && b.t ? Math.round(b.h / b.t * 100) : null });
    }
  });

  // ---- Jurnal Kelas: hari ini + bulan ini + kalender bit 2 ----
  const jurnalRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.JURNAL, JURNAL_HEADERS_));
  jurnalRows.forEach(r => {
    const kid = String(r.KelasID || '');
    const k = peta[kid];
    if (!k) return;
    if (!periodeOk(r.TahunAjaran, String(r.Semester || 'Ganjil'))) return;
    const adaEntri = jurnalCleanEntries_(parseJsonSafe_(r.EntriesJson, [])).length > 0;
    const adaCatatan = String(r.CatatanUmum || '').trim() !== '' || String(r.TindakLanjut || '').trim() !== '';
    if (!adaEntri && !adaCatatan) return;
    const tgl = formatDateYMD_(r.Tanggal);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) return;
    if (tgl === hariIni) k.hariIni.jurnal = true;
    if (tgl.slice(0, 7) === bulanIni) {
      k.kalender[tgl] = (k.kalender[tgl] || 0) | 2;
    }
  });

  Object.keys(peta).forEach(kid => {
    const k = peta[kid];
    k.bulan.pct = k.bulan.total ? Math.round(k.bulan.H / k.bulan.total * 100) : null;
    k.bulan.jurnalHari = Object.keys(k.kalender).filter(d => d.slice(0, 7) === bulanIni && (k.kalender[d] & 2)).length;
  });

  // ---- Nilai intrakurikuler terisi (semester aktif) + di bawah KKTP ----
  const itemsSemua = getKurikulerItemsMapped_(ss, rombelAll);
  const itemsIntra = itemsSemua.filter(it => /intra/i.test(String(it.jenis || '')));
  const itemNama = {};
  itemsIntra.forEach(it => { itemNama[it.id] = it.namaKurikuler || it.kode || 'mapel'; });
  const nilaiRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_));
  const terisiPerKelas = {};
  const bawahKktp = {};
  nilaiRows.forEach(r => {
    const kid = String(r.KelasID || '');
    if (!peta[kid]) return;
    if (!periodeOk(r.TahunAjaran, String(r.Semester || 'Ganjil'))) return;
    if (!_dashIsiNilai_(r.NilaiMapel)) return;
    const mid = String(r.MuridID || '');
    const kurId = String(r.KurikulerID || '');
    if (!mid || !kurId) return;
    terisiPerKelas[kid] = terisiPerKelas[kid] || {};
    terisiPerKelas[kid][mid + '|' + kurId] = true;
    const kktpR = _dashIsiNilai_(r.KKTP) ? Number(String(r.KKTP).replace(',', '.')) : null;
    const nilaiR = Number(String(r.NilaiMapel).replace(',', '.'));
    if (kktpR !== null && nilaiR < kktpR) {
      bawahKktp[kid] = bawahKktp[kid] || {};
      (bawahKktp[kid][mid] = bawahKktp[kid][mid] || []).push(itemNama[kurId] || 'mapel');
    }
  });
  const normL = s => String(s || '').trim().toLowerCase();
  Object.keys(peta).forEach(kid => {
    const k = peta[kid];
    const nk = normL(k.nama);
    const ik = normL(kid);
    const itemKelas = itemsIntra.filter(it => {
      const rt = normL(it.rombelTerkait || '');
      return !rt || (nk && rt.indexOf(nk) !== -1) || rt.indexOf(ik) !== -1;
    });
    const ids = {};
    itemKelas.forEach(it => { ids[it.id] = true; });
    const terisiSet = terisiPerKelas[kid] || {};
    let terisi = 0;
    Object.keys(terisiSet).forEach(key => {
      const p = key.split('|');
      if (ids[p[1]]) terisi++;
    });
    const target = k.murid * itemKelas.length;
    k.nilai = {
      mapel: itemKelas.length,
      target: target,
      terisi: Math.min(terisi, target),
      pct: target ? Math.min(100, Math.round(terisi / target * 100)) : null
    };
  });

  // ---- Murid yang perlu perhatian ----
  Object.keys(peta).forEach(kid => {
    const tglUrut = Object.keys(tglKelas[kid] || {}).sort().reverse().slice(0, 14);
    const hasil = [];
    (aktifIds[kid] || []).forEach(mid => {
      const alasan = [];
      let skor = 0;
      const nAlpa = (alpaMurid[kid] || {})[mid] || 0;
      if (nAlpa >= 3) { alasan.push('Alpa ' + nAlpa + 'x bulan ini'); skor += nAlpa * 2; }
      let beruntun = 0;
      for (let i = 0; i < tglUrut.length; i++) {
        const st = ((riwayat[kid] || {})[mid] || {})[tglUrut[i]];
        if (st && st !== 'H') beruntun++; else break;
      }
      if (beruntun >= 3) { alasan.push('Tidak hadir ' + beruntun + ' hari berturut-turut'); skor += beruntun * 3; }
      const tot = (totalBulan[kid] || {})[mid] || 0;
      const pctM = tot ? Math.round(((hadirBulan[kid] || {})[mid] || 0) / tot * 100) : null;
      if (tot >= 4 && pctM !== null && pctM < 75) { alasan.push('Kehadiran ' + pctM + '% bulan ini'); skor += 5; }
      const bawah = (bawahKktp[kid] || {})[mid] || [];
      if (bawah.length) {
        alasan.push(bawah.length + ' mapel di bawah KKTP: ' + bawah.slice(0, 2).join(', ') + (bawah.length > 2 ? ' dll.' : ''));
        skor += bawah.length * 2;
      }
      if (alasan.length) hasil.push({ id: mid, nama: namaMurid[mid] || '(murid)', alasan: alasan, skor: skor });
    });
    peta[kid].perhatianMurid = hasil.sort((a, b) => b.skor - a.skor).slice(0, 8);
  });

  // ---- Kesiapan rapor (semester aktif) ----
  const adaIsiObj = o => !!o && typeof o === 'object' && Object.keys(o).some(x => {
    const v = o[x];
    return v !== '' && v !== null && v !== undefined && !(typeof v === 'object' && !Object.keys(v).length);
  });
  const aktifSet = {};
  Object.keys(aktifIds).forEach(kid => aktifIds[kid].forEach(mid => { aktifSet[kid + '|' + mid] = true; }));
  const rp = {};
  const tandaiRp = (kid, jenis, mid) => {
    rp[kid] = rp[kid] || {};
    rp[kid][jenis] = rp[kid][jenis] || {};
    rp[kid][jenis][mid] = true;
  };
  const periodeSama = r => String(r.Semester || 'Ganjil') === smt &&
    !(r.TahunAjaran && taAktif && String(r.TahunAjaran) !== taAktif);
  try {
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_KOKU,
      ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID', 'CapaianJson', 'UpdatedAt', 'SekolahID'])).forEach(r => {
      const kid = String(r.KelasID || ''), mid = String(r.MuridID || '');
      if (!peta[kid] || !aktifSet[kid + '|' + mid] || !periodeSama(r)) return;
      if (adaIsiObj(parseJsonSafe_(r.CapaianJson, {}))) tandaiRp(kid, 'koku', mid);
    });
  } catch (e) { /* opsional */ }
  try {
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_EKSKUL,
      ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID', 'NilaiJson', 'UpdatedAt', 'SekolahID'])).forEach(r => {
      const kid = String(r.KelasID || ''), mid = String(r.MuridID || '');
      if (!peta[kid] || !aktifSet[kid + '|' + mid] || !periodeSama(r)) return;
      if (adaIsiObj(parseJsonSafe_(r.NilaiJson, {}))) tandaiRp(kid, 'ekskul', mid);
    });
  } catch (e) { /* opsional */ }
  try {
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.RAPOR_MURID, RAPOR_HEADERS_)).forEach(r => {
      const kid = String(r.KelasID || ''), mid = String(r.MuridID || '');
      if (!peta[kid] || !aktifSet[kid + '|' + mid] || !periodeSama(r)) return;
      if (String(r.CatatanWali || '').trim()) tandaiRp(kid, 'catatan', mid);
      if (String(r.Keputusan || '').trim()) tandaiRp(kid, 'keputusan', mid);
      if (/^\d{4}-\d{2}-\d{2}$/.test(formatDateYMD_(r.TglSerah))) tandaiRp(kid, 'serah', mid);
    });
  } catch (e) { /* opsional */ }
  Object.keys(peta).forEach(kid => {
    const k = peta[kid];
    const cnt = j => Object.keys((rp[kid] || {})[j] || {}).length;
    const nk = normL(k.nama), ik = normL(kid);
    const adaItemKoku = itemsSemua.some(it => {
      if (!/koku/i.test(String(it.jenis || ''))) return false;
      const rt = normL(it.rombelTerkait || '');
      return !rt || (nk && rt.indexOf(nk) !== -1) || rt.indexOf(ik) !== -1;
    });
    k.rapor = {
      kokuAda: adaItemKoku || cnt('koku') > 0,
      koku: cnt('koku'),
      ekskul: cnt('ekskul'),
      catatan: cnt('catatan'),
      keputusan: cnt('keputusan'),
      serah: cnt('serah')
    };
  });

  // ---- Kelengkapan profil (sama dengan KELENGKAPAN_KEYS di frontend) ----
  const profilTerisi = DASH_KELENGKAPAN_KEYS_.filter(k => String(st[k] === null || st[k] === undefined ? '' : st[k]).trim() !== '').length;
  const profilPct = Math.round(profilTerisi / DASH_KELENGKAPAN_KEYS_.length * 100);

  // ---- Perlu Perhatian ----
  const perhatian = [];
  const addPerhatian = (k, level, teks, menu) => {
    perhatian.push({ kelasId: k ? k.id : '', kelas: k ? k.nama : '', level: level, teks: teks, menu: menu });
  };
  if (!taAktif) addPerhatian(null, 'merah', 'Tahun ajaran aktif belum diatur', 'tahun-ajaran');
  if (profilPct < 100) {
    addPerhatian(null, profilPct < 60 ? 'kuning' : 'info', 'Kelengkapan profil baru ' + profilPct + '%', 'profil');
  }
  Object.keys(peta).forEach(kid => {
    const k = peta[kid];
    if (k.murid === 0) addPerhatian(k, 'merah', 'Belum ada murid aktif di kelas ini', 'murid');
    else if (k.fotoKurang > 0) addPerhatian(k, 'kuning', k.fotoKurang + ' murid belum punya foto', 'murid');
    if (!k.hariIni.jadwalAda) addPerhatian(k, 'kuning', 'Jadwal semester ' + smt + ' belum disusun', 'penjadwalan');
    if (k.murid > 0 && k.nilai.mapel === 0) addPerhatian(k, 'kuning', 'Belum ada mata pelajaran intrakurikuler untuk kelas ini', 'kurikuler');
    else if (k.nilai.pct !== null && k.nilai.pct < 100) addPerhatian(k, 'info', 'Nilai intrakurikuler baru ' + k.nilai.pct + '% terisi', 'penilaian');
  });
  const rank = { merah: 0, kuning: 1, info: 2 };
  perhatian.sort((a, b) => (rank[a.level] || 9) - (rank[b.level] || 9));

  // ---- Periode semester aktif (untuk kemajuan semester) ----
  let periode = null;
  try {
    const taRows = readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN) || [];
    const baris = taRows.filter(r =>
      String(r.Tahun || '').trim() === taAktif &&
      String(r.Semester || 'Ganjil').trim() === smt
    ).sort((a, b) => (String(b.Status) === 'Aktif' ? 1 : 0) - (String(a.Status) === 'Aktif' ? 1 : 0))[0];
    if (baris) {
      const tm = formatDateYMD_(baris.TglMulai);
      const ts = formatDateYMD_(baris.TglSelesai);
      if (/^\d{4}-\d{2}-\d{2}$/.test(tm) || /^\d{4}-\d{2}-\d{2}$/.test(ts)) {
        periode = { tglMulai: tm, tglSelesai: ts };
      }
    }
  } catch (e) { /* opsional */ }

  // ---- Libur & agenda bulan ini (untuk kalender) ----
  const libur = Object.keys(liburSet).filter(d => d.slice(0, 7) === bulanIni).sort();
  const liburInfo = {};
  libur.forEach(d => { if (liburLabel[d]) liburInfo[d] = liburLabel[d]; });

  const txt = v => String(v === null || v === undefined ? '' : v);
  const result = {
    success: true,
    generatedAt: Utilities.formatDate(now, TZ, 'yyyy-MM-dd HH:mm:ss'),
    hariIni: hariIni,
    namaHari: namaHari,
    bulan: bulanIni,
    taAktif: taAktif,
    semester: smt,
    totalMurid: Object.keys(peta).reduce((a, kid) => a + peta[kid].murid, 0),
    kelas: rombel.map(r => peta[r.id]).filter(Boolean),
    perhatian: perhatian.slice(0, 15),
    ulangTahun: ulangTahun.slice(0, 6),
    backup: (typeof backupRingkas_ === 'function') ? backupRingkas_() : null,
    libur: libur,
    liburInfo: liburInfo,
    agenda: agendaBulan,
    hariKerjaKalender: kalHariKerja,
    periode: periode,
    profilPct: profilPct,
    profilTerisi: profilTerisi,
    profilTotal: DASH_KELENGKAPAN_KEYS_.length,
    counts: {
      tahunAjaran: (function () {
        const unik = {};
        (readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN) || []).forEach(t => {
          const th = _normTAStr_(t.Tahun) || String(t.Tahun || '').trim();
          if (th) unik[th] = 1;
        });
        return Object.keys(unik).length;
      })(),
      rombel: rombelAll.length,
      murid: totalMuridAll,
      kurikuler: itemsSemua.length
    },
    settings: {
      TahunAjaranAktif: taAktif,
      SemesterAktif: smt,
      SekolahAktif: sekolahAktif,
      NamaSekolah: txt(st.NamaSekolah),
      NPSN: txt(st.NPSN),
      Jenjang: txt(st.Jenjang),
      AlamatSekolah: txt(st.AlamatSekolah),
      Kabupaten: txt(st.Kabupaten),
      Provinsi: txt(st.Provinsi),
      NamaKepsek: txt(st.NamaKepsek),
      NamaGuru: txt(st.NamaGuru),
      NIP: txt(st.NIP),
      Penugasan: txt(st.Penugasan),
      KelasAktif: txt(st.KelasAktif),
      JenisSekolah: txt(st.JenisSekolah),
      LogoFileId: txt(st.LogoFileId),
      FotoGuruFileId: txt(st.FotoGuruFileId),
      TtdGuruFileId: txt(st.TtdGuruFileId),
      LogoUrl: txt(st.LogoUrl),
      FotoGuruUrl: txt(st.FotoGuruUrl),
      TtdGuruUrl: txt(st.TtdGuruUrl)
    }
  };

  if (cache) {
    try { cache.put(cacheKey, JSON.stringify(result), 90); } catch (e) { /* cache penuh: abaikan */ }
  }
  return result;
}
