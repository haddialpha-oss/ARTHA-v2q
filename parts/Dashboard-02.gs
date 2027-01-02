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
