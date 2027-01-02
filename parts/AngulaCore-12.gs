      semester: _prmSemUpper_(a.semester),
      minggu: _prmInt_(a.minggu, 0, 40, 0),
      tingkat: String(a.tingkat || '').trim().toUpperCase(),
      ket: String(a.ket || '').trim()
    };
  });
}
function _prmPetaTp_(ss, fase, ta, kid) {
  const out = {};
  try {
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP))
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase &&
        _prmTaSama_(r.TahunAjaran, ta) &&
        String(r.KurikulerID || '').trim() === kid)
      .forEach(r => { const id = String(r.ID || '').trim(); if (id) out[id] = { cpId: String(r.CP_ID || '').trim() }; });
  } catch (e) { /* abaikan */ }
  return out;
}
/** Upsert JSON ATP + Prota dari SATU sumber alokasi (dipakai save ATP & save Prota). */
function _prmSimpanAtpProta_(ss, fase, ta, kid, aktif, alokasi) {
  const sekarang = new Date().toISOString();
  const norm = _prmNormalisasiAlokasi_(alokasi, 1000);
  const tpById = _prmPetaTp_(ss, fase, ta, kid);
  const elemenMap = _prmElemenIdxMap_(ss, fase, ta, kid, aktif);
  const protaRows = _prmBarisProtaDariAlokasi_(norm, elemenMap, tpById);
  const atpRows = norm.map(a => ({ tpId: a.tpId, urut: a.urut, tingkat: a.tingkat, semester: a.semester, minggu: a.minggu, ket: a.ket }));
  const reqAtp = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','ATPJson','UpdatedAt','Fase','SekolahID'];
  const shAtp = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_ATP, reqAtp);
  const hAtp = _ensureSheetHeaders_(shAtp, reqAtp, reqAtp);
  const colAtp = { Fase: hAtp.indexOf('Fase'), TahunAjaran: hAtp.indexOf('TahunAjaran'), KurikulerID: hAtp.indexOf('KurikulerID'), SekolahID: hAtp.indexOf('SekolahID') };
  const idAtp = ['ATP', fase, ta, kid, aktif].join('|');
  const objAtp = {
    ID: idAtp, KelasID: '', TahunAjaran: ta, Semester: '', KurikulerID: kid,
    ATPJson: JSON.stringify(atpRows), UpdatedAt: sekarang, Fase: fase, SekolahID: aktif
  };
  _tulisUlangScope_(shAtp, hAtp, row => _prmScopeCocok_(row, colAtp, fase, ta, kid, aktif), [_prmNilaiBaris_(hAtp, objAtp)]);
  const reqPr = ['ID','KelasID','TahunAjaran','KurikulerID','ProtaJson','UpdatedAt','Fase','SekolahID'];
  const shPr = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROTA, reqPr);
  const hPr = _ensureSheetHeaders_(shPr, reqPr, reqPr);
  const colPr = { Fase: hPr.indexOf('Fase'), TahunAjaran: hPr.indexOf('TahunAjaran'), KurikulerID: hPr.indexOf('KurikulerID'), SekolahID: hPr.indexOf('SekolahID') };
  const idPr = ['PROT', fase, ta, kid, aktif].join('|');
  const objPr = {
    ID: idPr, KelasID: '', TahunAjaran: ta, KurikulerID: kid,
    ProtaJson: JSON.stringify(protaRows), UpdatedAt: sekarang, Fase: fase, SekolahID: aktif
  };
  _tulisUlangScope_(shPr, hPr, row => _prmScopeCocok_(row, colPr, fase, ta, kid, aktif), [_prmNilaiBaris_(hPr, objPr)]);
  return { idAtp: idAtp, idProta: idPr, atp: atpRows, prota: protaRows };
}

function getPerencanaanData(fase) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const ta = _prmTaNorm_(settings.TahunAjaranAktif);
  let f = String(fase || '').trim().toUpperCase();
  if (!f) {
    const rombels = getRombelList();
    const ka = String(settings.KelasAktif || '').trim();
    const t = rombels.find(r => r.namaKelas === ka) || rombels[0];
    f = t ? String(t.fase || '').trim().toUpperCase() : 'F';
  }
  if (f && !/^[A-F]$/.test(f)) f = f.charAt(0);
  const mapelList = getMapelTersediaUntukFase(f);
  const cp = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP))
    .filter(r => String(r.Fase || '').trim().toUpperCase() === f && _prmTaSama_(r.TahunAjaran, ta))
    .map(r => ({ id: String(r.ID), kurikulerId: String(r.KurikulerID || ''), elemen: String(r.Elemen || ''),
      capaian: String(r.Capaian || ''), urutan: Number(r.Urutan || 0) }));
  const tp = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_TP))
    .filter(r => String(r.Fase || '').trim().toUpperCase() === f && _prmTaSama_(r.TahunAjaran, ta))
    .map(r => ({ id: String(r.ID), kurikulerId: String(r.KurikulerID || ''), cpId: String(r.CP_ID || ''),
      kodeTP: String(r.KodeTP || ''), deskripsiTP: String(r.DeskripsiTP || ''),
      lingkupMateri: String(r.LingkupMateri || ''), urutTP: Number(r.UrutTP || 0), tingkat: String(r.Tingkat || ''),
      urutan: Number(r.Urutan || 0) }));
  return { success: true, settings: settings, fase: f, tahunAjaran: ta,
    semester: _prmSemNorm_(settings.SemesterAktif),
    rombelList: getRombelList(), mapelList: mapelList, cpList: cp, tpList: tp,
    orgList: getPengorganisasianIndex_(ss).map(o => ({
      kelasId: o.kelasId, tahunAjaran: o.tahunAjaran,
      mingguSem1: o.mingguSem1, mingguSem2: o.mingguSem2,
      intraSem1: o.intraSem1, intraSem2: o.intraSem2
    })) };
}

function savePerencanaanCP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const headers = ['ID','Fase','TahunAjaran','KurikulerID','Elemen','Capaian','Urutan','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_CP, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = { Fase: hdrs.indexOf('Fase'), TahunAjaran: hdrs.indexOf('TahunAjaran'), KurikulerID: hdrs.indexOf('KurikulerID'), SekolahID: hdrs.indexOf('SekolahID') };
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const rows = Array.isArray(payload.rows) ? payload.rows.slice(0, 200) : [];
    // ID CP lama di scope ini (untuk deteksi CP yang dihapus)
    const lamaIds = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
        if (!_prmScopeCocok_(r, col, fase, ta, kid, aktif)) return;
        const id = String(r[hdrs.indexOf('ID')] || '').trim();
        if (id) lamaIds[id] = true;
      });
    }
    const dipakai = {}; const baru = []; const simpanRows = []; const nowIso = new Date().toISOString();
    rows.forEach((row, idx) => {
      const id = String(row && row.id || '').trim() || ['CP', fase, ta, kid, idx + 1, aktif].join('|');
      if (dipakai[id]) return;
      const elemen = String(row && row.elemen || '').trim().slice(0, 300);
      const capaian = String(row && row.capaian || '').trim().slice(0, 5000);
      if (!elemen && !capaian) return;
      dipakai[id] = true;
      const obj = { ID: id, Fase: fase, TahunAjaran: ta, KurikulerID: kid, Elemen: elemen,
        Capaian: capaian, Urutan: idx + 1, UpdatedAt: nowIso, SekolahID: aktif };
      baru.push(_prmNilaiBaris_(hdrs, obj));
      simpanRows.push({ id: id, elemen: elemen, capaian: capaian, urutan: idx + 1 });
    });
    const deletedCpIds = Object.keys(lamaIds).filter(id => !dipakai[id]);
    _tulisUlangScope_(sh, hdrs, row => _prmScopeCocok_(row, col, fase, ta, kid, aktif), baru);
    // Cascade: TP yang menunjuk CP terhapus / CP tidak ada lagi ikut dihapus + bersihkan referensi
    let deletedTpIds = [];
    const reqTp = ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','LingkupMateri','UrutTP','Tingkat','Urutan','UpdatedAt','SekolahID'];
    const shTp = ss.getSheetByName(SHEET_NAMES.PERENCANAAN_TP);
    if (shTp && shTp.getLastRow() > 1) {
      const hTp = _ensureSheetHeaders_(shTp, reqTp, reqTp);
      const colTp = { Fase: hTp.indexOf('Fase'), TahunAjaran: hTp.indexOf('TahunAjaran'), KurikulerID: hTp.indexOf('KurikulerID'), SekolahID: hTp.indexOf('SekolahID') };
      const iCp = hTp.indexOf('CP_ID'), iId = hTp.indexOf('ID');
      const vals = shTp.getRange(2, 1, shTp.getLastRow() - 1, hTp.length).getValues();
      const isOrphan = r => {
        if (!_prmScopeCocok_(r, colTp, fase, ta, kid, aktif)) return false;
        const cid = String(r[iCp] || '').trim();
        return !!cid && !dipakai[cid];
      };
      vals.forEach(r => {
        if (!isOrphan(r)) return;
        const tid = String(r[iId] || '').trim();
        if (tid) deletedTpIds.push(tid);
      });
      if (deletedTpIds.length) {
        _tulisUlangScope_(shTp, hTp, isOrphan, []);
        _prmBersihkanReferensiTp_(ss, fase, ta, kid, aktif, deletedTpIds);
      }
    }
    return { success: true, count: Object.keys(dipakai).length,
      sheet: SHEET_NAMES.PERENCANAAN_CP, barisTotal: sh.getLastRow() - 1,
      hdr: hdrs.filter(Boolean).join(','), rows: simpanRows,
      deletedTp: deletedTpIds.length, deletedTpIds: deletedTpIds };
  });
}

function savePerencanaanTP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const headers = ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','LingkupMateri','UrutTP','Tingkat','Urutan','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_TP, headers);
    const hdrs = _ensureSheetHeaders_(sh, headers, headers);
    const col = { Fase: hdrs.indexOf('Fase'), TahunAjaran: hdrs.indexOf('TahunAjaran'), KurikulerID: hdrs.indexOf('KurikulerID'), SekolahID: hdrs.indexOf('SekolahID') };
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    const rows = Array.isArray(payload.rows) ? payload.rows.slice(0, 500) : [];
    // Validasi CP_ID terhadap CP yang ada di scope ini
    const cpIds = {};
    _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP))
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase &&
        _prmTaSama_(r.TahunAjaran, ta) && String(r.KurikulerID || '').trim() === kid)
      .forEach(r => { const id = String(r.ID || '').trim(); if (id) cpIds[id] = true; });
    const lamaIds = {};
    if (sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, hdrs.length).getValues().forEach(r => {
        if (!_prmScopeCocok_(r, col, fase, ta, kid, aktif)) return;
        const id = String(r[hdrs.indexOf('ID')] || '').trim();
        if (id) lamaIds[id] = true;
      });
    }
    const dipakai = {}; const baru = []; const simpanRows = []; const nowIso = new Date().toISOString();
    const urutSeen = {};
    rows.forEach((row, idx) => {
      if (!row || typeof row !== 'object') return;
      const cpId = String(row.cpId || '').trim();
      if (cpId && !cpIds[cpId]) throw new Error('Elemen CP belum tersimpan/terhapus. Simpan ulang tab CP terlebih dahulu.');
      const urut = _prmInt_(row.urutTP, 0, 99, 0);
      if (urut > 0 && urutSeen[urut]) throw new Error('No Urut TP duplikat: ' + urut + '. Perbaiki sebelum menyimpan.');
      if (urut > 0) urutSeen[urut] = true;
      const id = String(row.id || '').trim() || ['TP', fase, ta, kid, idx + 1, aktif].join('|');
      if (dipakai[id]) return;
      dipakai[id] = true;
      const obj = { ID: id, Fase: fase, TahunAjaran: ta, KurikulerID: kid, CP_ID: cpId,
        KodeTP: String(row.kodeTP || '').trim().slice(0, 60),
        DeskripsiTP: String(row.deskripsiTP || '').trim().slice(0, 5000),
        LingkupMateri: String(row.lingkupMateri || '').trim().slice(0, 1000),
        UrutTP: urut, Tingkat: String(row.tingkat || '').trim().toUpperCase().slice(0, 20),
        Urutan: idx + 1, UpdatedAt: nowIso, SekolahID: aktif };
      baru.push(_prmNilaiBaris_(hdrs, obj));
      simpanRows.push({ id: id, cpId: cpId, kodeTP: obj.KodeTP, deskripsiTP: obj.DeskripsiTP,
        lingkupMateri: obj.LingkupMateri, urutTP: urut, tingkat: obj.Tingkat, urutan: idx + 1 });
    });
    const deletedTpIds = Object.keys(lamaIds).filter(id => !dipakai[id]);
    _tulisUlangScope_(sh, hdrs, row => _prmScopeCocok_(row, col, fase, ta, kid, aktif), baru);
    _prmBersihkanReferensiTp_(ss, fase, ta, kid, aktif, deletedTpIds);
    return { success: true, count: Object.keys(dipakai).length,
      sheet: SHEET_NAMES.PERENCANAAN_TP, barisTotal: sh.getLastRow() - 1,
      hdr: hdrs.filter(Boolean).join(','), rows: simpanRows,
      deletedTp: deletedTpIds.length, deletedTpIds: deletedTpIds };
  });
}

/** Simpan ATP (urutan TP + alokasi JP) untuk satu mapel di satu fase; Prota ikut disinkronkan. */
function savePerencanaanATP(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    if (payload.alokasiCustom !== undefined) _prmSimpanAlokasi_(ss, aktif, fase, ta, payload.alokasiCustom);
    const simpan = _prmSimpanAtpProta_(ss, fase, ta, kid, aktif, payload.atp || []);
    return { success: true, id: simpan.idAtp, count: simpan.atp.length, atp: simpan.atp, prota: simpan.prota };
  });
}

/** Baca ATP + Prota (satu sumber alokasi) untuk satu mapel di satu fase. */
function getPerencanaanATP(fase, kurikulerId) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const ta = _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
  const f = String(fase || '').trim().toUpperCase();
  const kid = String(kurikulerId || '').trim();
  const aktif = _sekolahAktif_(ss);
  const idsAtp = [['ATP', f, ta, kid, aktif].join('|'), ['ATP', f, ta, kid].join('|')];
  const hitAtp = _prmPilihBarisScope_(_filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_ATP)), idsAtp, aktif);
  let atp = hitAtp ? parseJsonSafe_(hitAtp.ATPJson, []) : [];
  if (!Array.isArray(atp)) atp = [];
  atp = _prmNormalisasiAlokasi_(atp, 1000);
  let protaRows = null;
  if (!atp.length) {
    const idsPr = [['PROT', f, ta, kid, aktif].join('|'), ['PROT', f, ta, kid].join('|')];
    const hitPr = _prmPilihBarisScope_(_filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_PROTA)), idsPr, aktif);
    if (hitPr) {
      let list = parseJsonSafe_(hitPr.ProtaJson, []);
      if (!Array.isArray(list)) list = [];
      protaRows = list;
      atp = _prmNormalisasiAlokasi_(list.map((p, i) => ({
        tpId: p.tpId, urut: p.urut === undefined ? i + 1 : p.urut,
        tingkat: p.tingkat, semester: p.semester, minggu: p.minggu, ket: p.ket
      })), 1000);
    }
  }
  if (!protaRows) {
    const tpById = _prmPetaTp_(ss, f, ta, kid);
    const elemenMap = _prmElemenIdxMap_(ss, f, ta, kid, aktif);
    protaRows = _prmBarisProtaDariAlokasi_(atp, elemenMap, tpById);
  }
  return { success: true, atp: atp, prota: protaRows, tahunAjaran: ta, fase: f, kurikulerId: kid,
    alokasiCustom: _prmAlokasiCustom_(ss, aktif, f, ta) };
}

/** Sekali-jalan (jalankan dari editor GAS): skema PerencanaanCP/TP dari KelasID → Fase.
 *  Data lama disimpan di sheet *_lama_v1 (aman dihapus manual nanti). Idempoten. */
function migrasiPerencanaanFase() {
  const ss = _getSpreadsheet_();
  const defs = [
    { name: 'PerencanaanCP', hdr: ['ID','Fase','TahunAjaran','KurikulerID','Elemen','Capaian','Urutan','UpdatedAt'] },
    { name: 'PerencanaanTP', hdr: ['ID','Fase','TahunAjaran','KurikulerID','CP_ID','KodeTP','DeskripsiTP','Urutan','UpdatedAt'] }
  ];
  defs.forEach(d => {
    const sh = ss.getSheetByName(d.name);
    if (!sh) return;
    const hdr = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(x => String(x || '').trim());
    if (hdr.indexOf('Fase') !== -1) { Logger.log(d.name + ': sudah fase-based, lewati.'); return; }
    const lamaName = d.name + '_lama_v1';
    const lama = ss.getSheetByName(lamaName); if (lama) ss.deleteSheet(lama);
    sh.setName(lamaName);
    const baru = ss.insertSheet(d.name);
    baru.getRange(1, 1, 1, d.hdr.length).setValues([d.hdr]);
    Logger.log('✅ ' + d.name + ': lama → ' + lamaName + ', baru (fase-based) dibuat.');
  });
}
/* ================= R4.3 PROTA & PROMES ================= */
function getProtaData(fase, kurikulerId) {
  const res = getPerencanaanATP(fase, kurikulerId);
  return { success: true, prota: res.prota || [], atp: res.atp || [],
    fase: res.fase, kurikulerId: res.kurikulerId, tahunAjaran: res.tahunAjaran };
}

function savePerencanaanProta(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const fase = String(payload.fase || '').trim().toUpperCase();
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(getSettingsMap_(ss).TahunAjaranAktif);
    const kid = String(payload.kurikulerId || '').trim();
    if (!fase || !kid) throw new Error('Fase/mapel belum dipilih.');
    if (payload.alokasiCustom !== undefined) _prmSimpanAlokasi_(ss, aktif, fase, ta, payload.alokasiCustom);
    const simpan = _prmSimpanAtpProta_(ss, fase, ta, kid, aktif, payload.rows || []);
    return { success: true, id: simpan.idProta, count: simpan.prota.length, prota: simpan.prota, atp: simpan.atp };
  });
}

function getPromesData(kelasId, semester, kurikulerId, tahunAjaran) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const settings = getSettingsMap_(ss);
  const taInput = String(tahunAjaran || '').trim();
  const ta = _prmTaNorm_(taInput) || _prmTaNorm_(settings.TahunAjaranAktif);
  const kid = String(kurikulerId || '').trim();
  const kelasIdN = String(kelasId || '').trim();
  const sem = _prmSemNorm_(semester);
  const aktif = _sekolahAktif_(ss);
  let mingguTotal = 0;
  const org = ta ? getPengorganisasianIndex_(ss).find(o =>
    String(o.kelasId || '').trim() === kelasIdN && _prmTaNorm_(o.tahunAjaran) === ta) : null;
  if (org) mingguTotal = sem === 'Genap' ? Number(org.mingguSem2 || 0) : Number(org.mingguSem1 || 0);
  const kandidat = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_PROMES))
    .filter(r => String(r.KelasID || '').trim() === kelasIdN &&
                 _prmTaPersis_(r.TahunAjaran, ta) &&
                 _prmSemNorm_(r.Semester) === sem && String(r.KurikulerID || '').trim() === kid);
  const row = kandidat.find(r => String(r.SekolahID || '').trim() === aktif) ||
    kandidat.find(r => !String(r.SekolahID || '').trim()) || kandidat[0] || null;
  const rawSaved = row ? parseJsonSafe_(row.PromesJson, {}) : {};
  const saved = (rawSaved && typeof rawSaved === 'object' && !Array.isArray(rawSaved)) ? rawSaved : {};
  const mapIn = (saved.map && typeof saved.map === 'object' && !Array.isArray(saved.map)) ? saved.map : {};
  const map = {};
  Object.keys(mapIn).slice(0, 500).forEach(k => {
    const arr = Array.isArray(mapIn[k]) ? mapIn[k] : [];
    const weeks = [];
    arr.forEach(w => { const n = _prmInt_(w, 0, 40, 0); if (n > 0 && weeks.indexOf(n) === -1) weeks.push(n); });
    weeks.sort((a, b) => a - b);
    if (weeks.length) map[String(k)] = weeks;
  });
  const acts = (Array.isArray(saved.acts) ? saved.acts : []).slice(0, 50).map(a => {
    const weeks = [];
    (a && Array.isArray(a.weeks) ? a.weeks : []).forEach(w => { const n = _prmInt_(w, 0, 40, 0); if (n > 0 && weeks.indexOf(n) === -1) weeks.push(n); });
    weeks.sort((x, y) => x - y);
    return { id: String((a && a.id) || '').slice(0, 100), name: String((a && a.name) || '').trim().slice(0, 120), weeks: weeks };
  });
  return { success: true, kelasId: kelasIdN, kurikulerId: kid, semester: sem,
    tahunAjaran: ta, mingguTotal: mingguTotal, map: map,
    stsWeek: _prmInt_(saved.stsWeek, 0, 40, 0), sasWeek: _prmInt_(saved.sasWeek, 0, 40, 0),
    acts: acts };
}

function savePerencanaanPromes(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const aktif = _sekolahAktif_(ss);
    const settings = getSettingsMap_(ss);
    const ta = _prmTaNorm_(payload.tahunAjaran) || _prmTaNorm_(settings.TahunAjaranAktif);
    const sem = _prmSemNorm_(payload.semester);
    const kelasId = String(payload.kelasId || '').trim();
    const kid = String(payload.kurikulerId || '').trim();
    if (!kelasId || !kid) throw new Error('Rombel/mapel belum dipilih.');
    if (!ta) throw new Error('Tahun ajaran belum diatur.');
    if (!getRombelList().some(r => String(r.id) === kelasId)) throw new Error('Rombel tidak ditemukan.');
    const mapIn = (payload.map && typeof payload.map === 'object' && !Array.isArray(payload.map)) ? payload.map : {};
    const map = {};
    Object.keys(mapIn).slice(0, 500).forEach(k => {
      const arr = Array.isArray(mapIn[k]) ? mapIn[k] : [];
      const weeks = [];
      arr.forEach(w => { const n = _prmInt_(w, 0, 40, 0); if (n > 0 && weeks.indexOf(n) === -1) weeks.push(n); });
      weeks.sort((a, b) => a - b);
      if (weeks.length) map[String(k).slice(0, 200)] = weeks;
    });
    const acts = (Array.isArray(payload.acts) ? payload.acts : []).slice(0, 50).map(a => {
      const weeks = [];
      (a && Array.isArray(a.weeks) ? a.weeks : []).forEach(w => { const n = _prmInt_(w, 0, 40, 0); if (n > 0 && weeks.indexOf(n) === -1) weeks.push(n); });
      weeks.sort((x, y) => x - y);
      return { id: String((a && a.id) || '').slice(0, 100), name: String((a && a.name) || '').trim().slice(0, 120), weeks: weeks };
    });
    const stsWeek = _prmInt_(payload.stsWeek, 0, 40, 0);
    const sasWeek = _prmInt_(payload.sasWeek, 0, 40, 0);
    const req = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','PromesJson','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PERENCANAAN_PROMES, req);
    const hdrs = _ensureSheetHeaders_(sh, req, req);
    const iKelas = hdrs.indexOf('KelasID'), iTa = hdrs.indexOf('TahunAjaran');
    const iSem = hdrs.indexOf('Semester'), iKid = hdrs.indexOf('KurikulerID'), iSid = hdrs.indexOf('SekolahID');
    const id = ['PROMES', kelasId, ta, sem, kid, aktif].join('|');
    const obj = { ID: id, KelasID: kelasId, TahunAjaran: ta, Semester: sem, KurikulerID: kid,
      PromesJson: JSON.stringify({ map: map, stsWeek: stsWeek, sasWeek: sasWeek, acts: acts }),
      UpdatedAt: new Date().toISOString(), SekolahID: aktif };
    _tulisUlangScope_(sh, hdrs, row => {
      if (String(row[iKelas] || '').trim() !== kelasId) return false;
      if (!_prmTaPersis_(row[iTa], ta)) return false;
      if (_prmSemNorm_(row[iSem]) !== sem) return false;
      if (String(row[iKid] || '').trim() !== kid) return false;
      const sid = iSid >= 0 ? String(row[iSid] || '').trim() : '';
      return !sid || sid === aktif;
    }, [_prmNilaiBaris_(hdrs, obj)]);
    _applySekolahAktifSync_(ss);
    _dashCacheClear_();
    return { success: true, id: id, tahunAjaran: ta, semester: sem };
