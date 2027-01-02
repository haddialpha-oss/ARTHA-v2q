  try {
    const perData = getPerencanaanData(fase);
    const perTP = (perData.tpList || []).find(t =>
      _normTP_(t.deskripsiTP) === _normTP_(tpVal) && _normTP_(t.kurikulerId) === _normTP_(tpObj.kurikulerId)
    ) || (perData.tpList || []).find(t => _normTP_(t.deskripsiTP) === _normTP_(tpVal));
    if (perTP) {
      lingkupMateri = perTP.lingkupMateri || '';
      const pr = getProtaData(fase, tpObj.kurikulerId);
      const protaRows = (pr && pr.prota) || [];
      const hit = protaRows.find(p => String(p.tpId) === String(perTP.id) &&
        (semNorm === 'semua' || _normTP_(p.semester) === semNorm));
      if (hit && hit.minggu) { jumlahMinggu = Number(hit.minggu); sumber = 'Prota'; }
    }
  } catch (e) { /* fallback TP */ }

  // 4. Durasi JP dari jenis sekolah
  const shSek = ss.getSheetByName('Sekolah');
  let namaSek='', kepsek='', nipKep='', jenisSek='';
  if (shSek && shSek.getLastRow() > 1) {
    const hs = shSek.getRange(1,1,1,shSek.getLastColumn()).getValues()[0].map(x=>String(x==null?'':x).trim());
    const iId=hs.indexOf('ID'),iN=hs.indexOf('Nama'),iK=hs.indexOf('KepalaSekolah'),iNk=hs.indexOf('NIPKepsek'),iJ=hs.indexOf('JenisSekolah');
    const rows=shSek.getRange(2,1,shSek.getLastRow()-1,Math.max(1,hs.length)).getValues();
    for (let i=0;i<rows.length;i++) if (String(rows[i][iId])===sekolahAktif) {
      namaSek=String(rows[i][iN]||''); kepsek=iK>=0?String(rows[i][iK]||''):'';
      nipKep=iNk>=0?String(rows[i][iNk]||''):''; jenisSek=iJ>=0?String(rows[i][iJ]||''):''; break;
    }
  }
  const durasiJP = _getDurasiJP_(tingkat || rombelObj.tingkat, jenisSek);

  // 5. JP per pertemuan + total menit
  const alokasiJP = tpObj.alokasiJP || (jumlahMinggu * 2);
  const jpPerPertemuan = Math.max(1, Math.round(alokasiJP / jumlahMinggu));
  const totalMenit = jpPerPertemuan * durasiJP;

  // 6. Murid
  const _mr = getMuridData(kelasId);
  const muridArr = Array.isArray(_mr) ? _mr : ((_mr && (_mr.muridList || _mr.data || _mr.items)) || []);
  const muridNames = muridArr.filter(m=>String(m.statusMurid||'Aktif')!=='Nonaktif')
    .map(m=>String(m.namaPesertaDidik||'')).filter(Boolean);

  return {
    success:true, mapel, fase, tpText:tpVal, tpNo:String(tpObj.tpNo||'').replace(/^TP-?/i,''),
    tingkat, semester, rombel:rombelObj.namaKelas||rombel,
    jumlahMinggu, sumberJumlahMinggu:sumber, jpPerPertemuan, alokasiJP, durasiJP, totalMenit,
    elemen: tpObj.elemen || lingkupMateri || '',
    cpText: tpObj.cpText || '',
    lingkupMateri: lingkupMateri || tpObj.elemen || tpVal,
    muridNames: muridNames,
    profil: { namaSekolah:namaSek, namaGuru:String(st.NamaGuru||''), nipGuru:String(st.NIP||''),
              namaKepalaSekolah:kepsek, nipKepalaSekolah:nipKep, tempatTTD:String(st.TempatTTD||st.KotaTTD||'') }
  };
}


/**
 * v5.8.11: Ambil data RPM SEMUA TP untuk 1 mapel + 1 rombel + 1 semester sekaligus.
 * Dipakai fitur Download Bundle RPM (1 RPC; shape tiap item sama dengan getRPMData).
 * @param {string} mapel - Nama mapel
 * @param {string} fase - Fase (A/B/C/D/E/F)
 * @param {string} tingkat - Tingkat kelas
 * @param {string} semester - Ganjil/Genap/Semua
 * @param {string} rombel - ID atau nama rombel
 */
function getRPMBundleData(mapel, fase, tingkat, semester, rombel) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const st = getSettingsMap_(ss);
  const sekolahAktif = String(st.SekolahAktif || 'SCH-001');
  const tahunAjaran = String(st.TahunAjaranAktif || '2026/2027');
  const semNorm = _normTP_(semester);

  // 1. Rombel -> kelasId
  const rombelList = getRombelList().filter(r => String(r.SekolahID||'')===sekolahAktif || String(r.SekolahID||'')==='');
  const rombelObj = rombelList.find(r => String(r.id)===String(rombel) || String(r.namaKelas||'')===String(rombel));
  if (!rombelObj) throw new Error('Rombel tidak ditemukan: ' + rombel);
  const kelasId = rombelObj.id;
  const tingkatN = String(tingkat || rombelObj.tingkat || '').trim();
  const faseN = String(fase || rombelObj.fase || '').trim().toUpperCase();

  // 2. Semua TP satu mapel (gabung Ganjil+Genap bila semester Semua)
  const _m = _normTP_(mapel);
  let tpList = getTPIntraData(kelasId, tahunAjaran, semester === 'Semua' ? 'Ganjil' : semester)
    .filter(t => _normTP_(t.namaMapel) === _m);
  if (semester === 'Semua') {
    tpList = tpList.concat(
      getTPIntraData(kelasId, tahunAjaran, 'Genap').filter(t => _normTP_(t.namaMapel) === _m)
    );
  }
  const seen = {};
  const tpUniq = [];
  tpList.forEach(t => {
    const k = _normTP_(t.tpText);
    if (seen[k]) return;
    seen[k] = true;
    tpUniq.push(t);
  });
  if (!tpUniq.length) throw new Error('Belum ada TP untuk mapel "' + mapel + '" / semester "' + semester + '".');
  tpUniq.sort((a, b) => Number(a.urutan || 0) - Number(b.urutan || 0));

  // 3. Profil + murid + durasi JP dihitung sekali
  const profilBase = _getProfilSekolah_(ss, sekolahAktif, st);
  const durasiJP = _getDurasiJP_(tingkatN, profilBase.jenisSekolah);
  const _mr = getMuridData(kelasId);
  const muridArr = Array.isArray(_mr) ? _mr : ((_mr && (_mr.muridList || _mr.data || _mr.items)) || []);
  const muridNames = muridArr.filter(m=>String(m.statusMurid||'Aktif')!=='Nonaktif')
    .map(m=>String(m.namaPesertaDidik||'')).filter(Boolean);
  const profil = {
    namaSekolah: profilBase.namaSekolah, namaGuru: profilBase.namaGuru, nipGuru: profilBase.nipGuru,
    namaKepalaSekolah: profilBase.namaKepalaSekolah, nipKepalaSekolah: profilBase.nipKepalaSekolah,
    tempatTTD: profilBase.tempatTTD
  };

  // 4. Perencanaan & Prota (cache per mapel)
  let perData = { tpList: [] };
  try { perData = getPerencanaanData(faseN) || { tpList: [] }; }
  catch (e) { Logger.log('⚠ getRPMBundleData perencanaan: ' + e.message); }
  const protaCache = {};
  const getProtaRows = kid => {
    const key = String(kid || '');
    if (!(key in protaCache)) {
      try { protaCache[key] = (getProtaData(faseN, kid) || {}).prota || []; }
      catch (e) { Logger.log('⚠ getRPMBundleData prota: ' + e.message); protaCache[key] = []; }
    }
    return protaCache[key];
  };

  // 5. Susun payload tiap TP (identik dengan getRPMData)
  const items = tpUniq.map(tpObj => {
    let jumlahMinggu = tpObj.jumlahMinggu || 2, sumber = 'TP';
    let lingkupMateri = '';
    const perTP = (perData.tpList || []).find(t =>
      _normTP_(t.deskripsiTP) === _normTP_(tpObj.tpText) && _normTP_(t.kurikulerId) === _normTP_(tpObj.kurikulerId)
    ) || (perData.tpList || []).find(t => _normTP_(t.deskripsiTP) === _normTP_(tpObj.tpText));
    if (perTP) {
      lingkupMateri = perTP.lingkupMateri || '';
      const protaRows = getProtaRows(tpObj.kurikulerId);
      const hit = protaRows.find(p => String(p.tpId) === String(perTP.id) &&
        (semNorm === 'semua' || _normTP_(p.semester) === semNorm));
      if (hit && hit.minggu) { jumlahMinggu = Number(hit.minggu); sumber = 'Prota'; }
    }
    const alokasiJP = tpObj.alokasiJP || (jumlahMinggu * 2);
    const jpPerPertemuan = Math.max(1, Math.round(alokasiJP / jumlahMinggu));
    const totalMenit = jpPerPertemuan * durasiJP;
    return {
      id: tpObj.id,
      success: true, mapel, fase: faseN,
      tpText: tpObj.tpText,
      tpNo: String(tpObj.tpNo || '').replace(/^TP-?/i, ''),
      kodeTP: String(tpObj.tpNo || tpObj.kodeTP || ''),
      tingkat: tingkatN, semester: semester,
      rombel: rombelObj.namaKelas || rombel,
      jumlahMinggu, sumberJumlahMinggu: sumber, jpPerPertemuan, alokasiJP, durasiJP, totalMenit,
      elemen: tpObj.elemen || lingkupMateri || '',
      cpText: tpObj.cpText || '',
      lingkupMateri: lingkupMateri || tpObj.elemen || tpObj.tpText,
      muridNames: muridNames,
      profil: profil
    };
  });

  return {
    success: true, mapel, fase: faseN, tingkat: tingkatN, semester,
    tahunAjaran, rombelId: kelasId, rombel: rombelObj.namaKelas || rombel,
    profil, muridNames, items
  };
}

function getRPMDataSLB(mapel, fase, tpVal, tingkat, semester, rombel) {
  const base = getRPMData(mapel, fase, tpVal, tingkat, semester, rombel);
  const ss = _getSpreadsheet_(); const st = getSettingsMap_(ss);
  const sekolahAktif = String(st.SekolahAktif || 'SCH-001');
  const rombelList = getRombelList();
  const rombelObj = rombelList.find(r=>String(r.id)===String(rombel)||String(r.namaKelas||'')===String(rombel));
  const kelasId = rombelObj ? rombelObj.id : '';
  const rombelNama = rombelObj ? String(rombelObj.namaKelas || rombel) : String(rombel || '');
  // v5.9.27: perbaiki getMuridData(kelasId) -> daftar murid mapped kelas ini
  const muridList = getMuridListMapped_(ss, false, rombelList)
    .filter(m => String(m.kelasId) === String(kelasId) && String(m.statusMurid || 'Aktif') !== 'Nonaktif')
    .map(m => ({
      nama: String(m.namaPesertaDidik || ''),
      hambatan: String(m.jenisKebutuhanKhusus || 'Tidak Ada'),
      kebutuhan: String(m.catatan || '')
    })).filter(x => x.nama);

  // Enrich elemen & CP dari Perencanaan (v5.9.27)
  try {
    const perDataEn = getPerencanaanData(fase);
    const perTP = (perDataEn.tpList || []).find(t =>
      _normTP_(t.deskripsiTP) === _normTP_(tpVal) &&
      (_normTP_(t.kurikulerId) === _normTP_(mapel) || !mapel));
    if (perTP) {
      const cpEn = (perDataEn.cpList || []).find(c => String(c.id) === String(perTP.cpId));
      if (cpEn) {
        base.elemen = cpEn.elemen || base.elemen;
        base.cpText = cpEn.capaian || base.cpText;
      }
    }
  } catch (e) {}

  // Add asesmenPerMurid: ketunaan, gaya belajar, IAP, akademik kesiapan
  const asesmenPerMurid = muridList.map(m => {
    // 1. Ketunaan dari diagnosis disabilitas
    const diag = getDiagnosisRingkas(rombelNama, m.nama);
    const ketunaan = (diag && diag.success && diag.diagnosis && diag.diagnosis.length > 0)
      ? diag.diagnosis.map(d => d.nama).join(', ')
      : 'Belum diasesmen';

    // 2. Gaya belajar terkini
    const gb = getLatestGayaBelajar(rombelNama, m.nama);
    const gayaBelajar = gb ? {
      visual: gb.skorV, auditor: gb.skorA, kinestetik: gb.skorK, hasilAkhir: gb.hasilAkhir
    } : { visual: 0, auditor: 0, kinestetik: 0, hasilAkhir: '' };

    // 3. IAP terkini
    const iap = getLatestIAP(rombelNama, m.nama);
    const iapData = iap && iap.hasData ? iap : { hasData: false, instruments: {}, tanggal: '' };

    // 4. Akademik kesiapan (filter Kesiapan by rombel/murid/mapel/fase/elemen/tp)
    const akademik = getAkademikKesiapan(rombelNama, m.nama, mapel, fase, '', tpVal);
    const akademikKesiapan = akademik && akademik.list ? {
      kuat: akademik.list.filter(i => i.skor >= 3).map(i => {
        let label = '';
        if (i.skor === 1) label = 'Bantuan Penuh';
        else if (i.skor === 2) label = 'Banyak Bantuan';
        else if (i.skor === 3) label = 'Sedikit Bantuan';
        else if (i.skor === 4) label = 'Mandiri';
        return i.indikator + ' (' + label + ')';
      }),
      lemah: akademik.list.filter(i => i.skor > 0 && i.skor < 3).map(i => {
        let label = '';
        if (i.skor === 1) label = 'Bantuan Penuh';
        else if (i.skor === 2) label = 'Banyak Bantuan';
        else if (i.skor === 3) label = 'Sedikit Bantuan';
        else if (i.skor === 4) label = 'Mandiri';
        return i.indikator + ' (' + label + ')';
      })
    } : { kuat: [], lemah: [] };

    return {
      nama: m.nama,
      ketunaan: ketunaan,
      gayaBelajar: gayaBelajar,
      iap: iapData,
      akademikKesiapan: akademikKesiapan
    };
  });

  base.muridList = asesmenPerMurid;
  return base;
}

/* ================= TAHAP 1 (v5.9.31): KKTP INTERVAL + RAPOR ================= */
const KKTP_SKALA_DEFAULT_SRV_ = [[1, 70], [71, 74], [75, 85], [86, 100]];

/** Skala interval KKTP global (Settings.KKTPSkala) — 4 pasang [min,max]. */
function getKKTPSkalaGlobal_(ss) {
  try {
    const st = getSettingsMap_(ss);
    const p = JSON.parse(st.KKTPSkala || 'null');
    if (Array.isArray(p) && p.length === 4) {
      const ok = p.every((x, i) => Array.isArray(x) && x.length === 2 &&
        Number(x[0]) >= 1 && Number(x[1]) <= 100 && Number(x[0]) <= Number(x[1]) &&
        (i === 0 || Number(x[0]) > Number(p[i - 1][1])));
      if (ok) return p.map(x => [Number(x[0]), Number(x[1])]);
    }
  } catch (e) { /* skala tidak valid: pakai default */ }
  return KKTP_SKALA_DEFAULT_SRV_.map(x => x.slice());
}

/** Semua override KKTP per TP (Fase+TA+Kurikuler+TP_ID) untuk sekolah aktif + resolusi KodeTP. */
function getKKTPIntervalInfo_(ss) {
  const skala = getKKTPSkalaGlobal_(ss);
  const aktif = _sekolahAktif_(ss);
  const perTP = {};
  try {
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP)).forEach(r => {
      const id = String(r.ID || '').trim();
      if (!id) return;
      perTP[id] = {
        kodeTP: String(r.KodeTP || '').trim(),
        kurikulerId: String(r.KurikulerID || '').trim(),
        fase: String(r.Fase || '').trim().toUpperCase(),
        tahunAjaran: String(r.TahunAjaran || '').trim()
      };
    });
  } catch (e) { Logger.log('⚠ getKKTPIntervalInfo_ TP: ' + e.message); }
  const overrides = [];
  const sh = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
  if (sh && sh.getLastRow() > 1) {
    const hdrs = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const col = n => hdrs.indexOf(n);
    const iFase = col('Fase'), iTa = col('TahunAjaran'), iKid = col('KurikulerID'), iTp = col('TP_ID');
    const iKktp = col('KKTP'), iInterval = col('IntervalJson'), iSid = col('SekolahID');
    if (iTp >= 0) {
      sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
        const sid = iSid >= 0 ? String(r[iSid] || '').trim() : '';
        if (sid && sid !== aktif) return;
        const tpId = String(r[iTp] || '').trim();
        if (!tpId) return;
        const meta = perTP[tpId] || {};
        let names = ['', '', '', ''], ket = '', skalaRow = null;
        try {
          const j = JSON.parse(String((iInterval >= 0 ? r[iInterval] : '') || '{}'));
          if (Array.isArray(j.names)) names = j.names;
          ket = String(j.ket || '');
          if (Array.isArray(j.skala) && j.skala.length === 3) skalaRow = j.skala.map(Number);
        } catch (e) { /* IntervalJson kosong/rusak: pakai default */ }
        const kktpRaw = iKktp >= 0 ? r[iKktp] : '';
        overrides.push({
          fase: String((iFase >= 0 ? r[iFase] : '') || meta.fase || '').trim().toUpperCase(),
          tahunAjaran: String((iTa >= 0 ? r[iTa] : '') || meta.tahunAjaran || '').trim(),
          kurikulerId: String((iKid >= 0 ? r[iKid] : '') || meta.kurikulerId || '').trim(),
          tpId: tpId,
          kodeTP: meta.kodeTP || '',
          kktp: String(kktpRaw == null ? '' : kktpRaw).trim(),
          names: names,
          ket: ket,
          skala: skalaRow
        });
      });
    }
  }
  return { skala: skala, overrides: overrides };
}

/* ---------- RAPOR (catatan wali, kenaikan kelas, serah terima) ---------- */
const RAPOR_HEADERS_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID',
  'CatatanWali', 'Keputusan', 'KelasTujuan', 'KeputusanCatatan',
  'TglSerah', 'Penerima', 'Hubungan', 'KetSerah', 'UpdatedAt', 'DeskripsiKoku', 'SekolahID'
];
const RAPOR_JENIS_ = {
  catatan: ['CatatanWali', 'DeskripsiKoku'],
  kenaikan: ['Keputusan', 'KelasTujuan', 'KeputusanCatatan'],
  serah: ['TglSerah', 'Penerima', 'Hubungan', 'KetSerah']
};
const RAPOR_KEPUTUSAN_ = ['Naik Kelas', 'Tidak Naik Kelas', 'Lulus', 'Tidak Lulus'];
const RAPOR_HUBUNGAN_ = ['Ayah', 'Ibu', 'Wali', 'Murid', 'Peserta Didik', 'Lainnya'];

function getRaporListMapped_(ss, kelasId) {
  return _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.RAPOR_MURID, RAPOR_HEADERS_))
    .filter(r => String(r.KelasID || '') === String(kelasId))
    .map(r => ({
      muridId: String(r.MuridID || ''),
      tahunAjaran: String(r.TahunAjaran || ''),
      semester: String(r.Semester || 'Ganjil'),
      catatanWali: String(r.CatatanWali || ''),
      deskripsiKoku: String(r.DeskripsiKoku || ''),
      keputusan: String(r.Keputusan || ''),
      kelasTujuan: String(r.KelasTujuan || ''),
      keputusanCatatan: String(r.KeputusanCatatan || ''),
      tglSerah: formatDateYMD_(r.TglSerah),
      penerima: String(r.Penerima || ''),
      hubungan: String(r.Hubungan || ''),
      ketSerah: String(r.KetSerah || '')
    }));
}

/** Jumlah Hadir/Sakit/Izin/Alpa per murid per TA + semester (dihitung di server). */
function getRaporPresensiRekap_(ss, kelasId) {
  const agg = {};
  getPresensiListMapped_(ss).forEach(p => {
    if (String(p.kelasId) !== String(kelasId) || !p.muridId) return;
    const k = String(p.status || '').trim().toUpperCase().charAt(0);
    if (!k || 'HSIA'.indexOf(k) === -1) return;
    const key = [p.muridId, p.tahunAjaran, p.semester].join('|');
    const a = agg[key] || (agg[key] = { muridId: p.muridId, tahunAjaran: p.tahunAjaran, semester: p.semester, h: 0, s: 0, i: 0, a: 0 });
    a[k.toLowerCase()]++;
  });
  return Object.keys(agg).map(k => agg[k]);
}

/** Semua data menu Rapor: data penilaian + settings lengkap (media/logo/TTD) + presensi + rapor + org. */
function getRaporData(kelasId) {
  ensureSheetsInitialized_();
  const data = getPenilaianData(kelasId);
  const ss = _getSpreadsheet_();
  data.settings = hydrateSettingsMedia_(getSettingsMap_(ss));
  data.kelasId = data.kelasId || String(kelasId || '').trim();
  data.presensiRekap = data.kelasId ? getRaporPresensiRekap_(ss, data.kelasId) : [];
  data.raporList = data.kelasId ? getRaporListMapped_(ss, data.kelasId) : [];
  data.orgList = (getPengorganisasianListMapped_(ss, { matrix: false, ekskul: true }) || [])
    .filter(o => String(o.kelasId || '') === String(data.kelasId || ''));
  return data;
}

/** Pas foto murid aktif satu rombel (dimuat terpisah karena berukuran besar): { muridId: dataUrl }. */
function getRaporFoto(kelasId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const out = {};
  _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID)).forEach(r => {
    if (String(r.KelasID || '') !== String(kelasId)) return;
    if (String(r.StatusMurid || 'Aktif') !== 'Aktif') return;
    let url = String(r.FotoUrl || '');
    const fid = String(r.FotoFileId || '');
    if (fid) {
      const fresh = driveFileToDataUrl_(fid, 'image/jpeg');
      if (fresh) url = fresh;
