/**
 * DASHBOARD — statistik halaman utama ARTHA v.2
 * ════════════════════════════════════════════════════
 * LOG (3 entri terakhir)
 * v3.6 01-01-2027: Tahap A Dashboard Hidup — getDashboardRingkasan() 1 panggilan (multi-sekolah + cache): kelas, hari ini (jadwal/presensi/jurnal), bulan, nilai intra, perhatian, libur Kalender Pendidikan.
 * v3.5 18-12-2026: Badge Kurikuler di sidebar.
 * v3.4.1 18-12-2026: Hydrate media di settings dashboard.
 * ════════════════════════════════════════════════════
 */
const STAMP_DASHBOARD = 'DASHBOARD v3.6 · 01-01-2027';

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

  return {
    success: true,
    counts: {
      tahunAjaran: taList.length,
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
  const taAktif = String(st.TahunAjaranAktif || '').trim();
  const smt = String(st.SemesterAktif || 'Ganjil').trim() || 'Ganjil';
  const sekolahAktif = String(st.SekolahAktif || SEKOLAH_DEFAULT_).trim() || SEKOLAH_DEFAULT_;
  const TZ = 'Asia/Jakarta';
  const now = new Date();
  const hariIni = Utilities.formatDate(now, TZ, 'yyyy-MM-dd');
  const bulanIni = hariIni.slice(0, 7);
  const dow = Number(Utilities.formatDate(now, TZ, 'u')) || 1; // 1=Senin .. 7=Minggu
  const namaHari = DASH_HARI_ISO_[dow] || 'Senin';

  const cacheKey = ['dsh2', sekolahAktif, taAktif || '-', smt, hariIni].join('|');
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
    const nonEfektif = { libur_nasional: 1, libur_semester: 1, tidak_efektif: 1 };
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
      kalender: {},
      hariKerja: hariKerjaDefault.slice(),
      nilai: { mapel: 0, target: 0, terisi: 0, pct: null }
    };
  });

  // ---- Murid aktif ----
  const muridRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID));
  let totalMuridAll = 0;
  muridRows.forEach(r => {
    if (String(r.StatusMurid || 'Aktif') !== 'Aktif') return;
    totalMuridAll++;
    const kid = String(r.KelasID || '');
    const k = peta[kid];
    if (!k) return;
    k.murid++;
    const adaFoto = String(r.FotoUrl || '').trim() !== '' || String(r.FotoFileId || '').trim() !== '';
    if (!adaFoto) k.fotoKurang++;
  });

  // ---- Penjadwalan: jadwal hari ini + hari kerja per kelas ----
  const jadwalAll = getPenjadwalanListMapped_(ss);
  Object.keys(peta).forEach(kid => {
    const k = peta[kid];
    const rec = jadwalAll
      .filter(j => j.kelasId === kid && j.semester === smt && (!j.tahunAjaran || !taAktif || j.tahunAjaran === taAktif))
      .sort((a, b) => (String(a.updatedAt || '') < String(b.updatedAt || '') ? 1 : -1))[0];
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

  // ---- Presensi: hari ini + rekap bulan ini + kalender bit 1 ----
  const presensiAll = getPresensiListMapped_(ss);
  const periodeOk = (taR, smR) => {
    if (taR && taAktif && String(taR).trim() !== taAktif) return false;
    if (smR && String(smR).trim() !== smt) return false;
    return true;
  };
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
    if (tgl === hariIni) {
      k.hariIni.presensi.terisi = true;
      k.hariIni.presensi[kode]++;
    }
    if (tgl.slice(0, 7) === bulanIni) {
      k.bulan[kode]++;
      k.bulan.total++;
      k.kalender[tgl] = (k.kalender[tgl] || 0) | 1;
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

  // ---- Nilai intrakurikuler terisi (semester aktif) ----
  const itemsSemua = getKurikulerItemsMapped_(ss, rombelAll);
  const itemsIntra = itemsSemua.filter(it => /intra/i.test(String(it.jenis || '')));
  const nilaiRows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_));
  const terisiPerKelas = {};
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
    libur: libur,
    liburInfo: liburInfo,
    agenda: agendaBulan,
    hariKerjaKalender: kalHariKerja,
    periode: periode,
    profilPct: profilPct,
    profilTerisi: profilTerisi,
    profilTotal: DASH_KELENGKAPAN_KEYS_.length,
    counts: {
      tahunAjaran: (readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN) || []).length,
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
