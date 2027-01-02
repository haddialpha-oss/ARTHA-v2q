    const curLast = sh.getLastRow();
    if (curLast > 1) {
      const toDelete = [];
      sh.getRange(2, 1, curLast - 1, headers.length).getValues().forEach((r, i) => {
        if (String(r[iKelas]) !== kelasId || String(r[iTa]) !== ta || String(r[iSem]) !== sem) return;
        const key = String(r[iMurid]) + '|' + String(r[iKur]);
        if (!incomingKeys[key]) toDelete.push(i + 2);
      });
      toDelete.sort((a, b) => b - a).forEach(rr => sh.deleteRow(rr));
    }
    return { success: true, saved: rows.length };
  });
}

/** Auto-seed enrollment from Murid.Agama & jenisKebutuhanKhusus. Supports dryRun. */
function autoSeedMapelMurid(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const kelasId = String(payload && payload.kelasId || '').trim();
    const ta = String(payload && payload.tahunAjaran || '').trim();
    const sem = String(payload && payload.semester || 'Ganjil').trim();
    const dryRun = !!(payload && payload.dryRun);
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const rombelList = getRombelList();
    const rm = rombelList.find(r => r.id === kelasId);
    const rmName = rm ? _normStr_(rm.namaKelas) : '';
    const muridList = getMuridListMapped_(ss, true, rombelList).filter(m =>
      String(m.kelasId) === kelasId && (m.statusMurid || 'Aktif') === 'Aktif');
    const mapelKelompok = getMapelKelompokLangsung_(ss).filter(it => {
      if (!it.rombelTerkait) return true;
      return _normStr_(it.rombelTerkait).indexOf(rmName) !== -1;
    });
    const existing = {};
    const sh = ss.getSheetByName(SHEET_NAMES.MAPEL_MURID);
    if (sh && sh.getLastRow() > 1) {
      const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]
        .map(x => String(x == null ? '' : x).trim());
      sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues().forEach(r => {
        if (String(r[1]) !== kelasId || String(r[2]) !== ta || String(r[3]) !== sem) return;
        existing[String(r[4]) + '|' + String(r[5])] = true;
      });
    }
    const seeds = [];
    const conflicts = [];
    const AGAMA_KATA_ = {
      islam: ['islam','muslim'], kristen: ['kristen','protestan'], katolik: ['katolik'],
      hindu: ['hindu'], buddha: ['buddha','budha'], khonghucu: ['khonghucu','konghucu'],
      kepercayaan: ['kepercayaan','aliran']
    };
    const normKel_ = v => {
      const s = String(v || '').trim().toUpperCase();
      return s === 'PKK' ? 'PROGSUS' : s;
    };
    muridList.forEach(m => {
      const agama = _normStr_(m.agama || '');
      const jk = _normStr_(m.jenisKebutuhanKhusus || '');
      mapelKelompok.forEach(mp => {
        const kel = normKel_(mp.kelompok);
        const anggota = mapelKelompok.filter(x => normKel_(x.kelompok) === kel);
        const nama = _normStr_(mp.namaKurikuler || '');
        let ikut = false, sumber = 'AUTO_KELOMPOK';
        if (kel === 'PROGSUS') {
          ikut = !!(jk && jk !== 'tidak ada');
          if (ikut) sumber = 'AUTO_PROGSUS';
        } else if (anggota.length === 1) {
          ikut = true;                       // kelompok berisi 1 mapel → semua murid ikut (PAI/SDB/KK generik)
        } else if (kel === 'AGAMA') {
          const kata = AGAMA_KATA_[agama] || [];
          ikut = kata.some(w => w.length > 2 && nama.indexOf(w) !== -1);
          if (ikut) sumber = 'AUTO_AGAMA';
        } else if (kel === 'KETERAMPILAN') {
          ikut = !!(jk && jk !== 'tidak ada' && nama.split(' ').some(w => w.length > 3 && jk.indexOf(w) !== -1));
          if (ikut) sumber = 'AUTO_KETERAMPILAN';
        }
        if (!ikut) return;
        const key = m.id + '|' + mp.id;
        if (existing[key]) { conflicts.push({ muridId: m.id, kurikulerId: mp.id, reason: 'sudah ada' }); return; }
        seeds.push({ muridId: m.id, kurikulerId: mp.id, kelompok: kel, sumber: sumber });
      });
    });
    if (dryRun) {
      return { success: true, dryRun: true, seeded: seeds.length, skipped: conflicts.length, conflicts: conflicts, preview: seeds };
    }
    if (seeds.length) {
      saveMapelMurid({ kelasId: kelasId, tahunAjaran: ta, semester: sem, rows: seeds });
    }
    return { success: true, dryRun: false, seeded: seeds.length, skipped: conflicts.length, conflicts: conflicts };
  });
}
/** Simpan nilai kokurikuler (capaian per subdimensi). Upsert via ID K|koku|kelas|TA|sem|murid. */
function saveNilaiKokurikuler(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const req = ['ID','KelasID','TahunAjaran','Semester','MuridID','CapaianJson','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_KOKU, req);
    const headers = _ensureSheetHeaders_(sh, req, req);
    const col = n => headers.indexOf(n);
    const aktif = _sekolahAktif_(ss);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const nowIso = new Date().toISOString();
    const lastRow = sh.getLastRow();
    const index = {}; const indexSid = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, headers.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        const sid = col('SekolahID') >= 0 ? String(row[col('SekolahID')] || '').trim() : '';
        if (sid && sid !== aktif) return;
        if (String(row[col('KelasID')]) !== kelasId || String(row[col('TahunAjaran')]) !== tahunAjaran ||
            String(row[col('Semester')]) !== semester) return;
        const mid = String(row[col('MuridID')] || '');
        index[mid] = i + 2; indexSid[mid] = sid;
      });
    }
    const tambahan = [];
    rows.forEach(r => {
      const mid = String(r.muridId || '').trim();
      if (!mid) return;
      const rowObj = {
        ID: ['K', 'koku', kelasId, tahunAjaran, semester, mid].join('|'),
        KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester, MuridID: mid,
        CapaianJson: JSON.stringify(r.capaian || {}), UpdatedAt: nowIso,
        SekolahID: indexSid[mid] || aktif
      };
      const values = headers.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
      const tr = index[mid];
      if (tr) sh.getRange(tr, 1, 1, headers.length).setValues([values]);
      else tambahan.push(values);
    });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      if (sh.getMaxRows() < start + tambahan.length - 1) sh.insertRowsAfter(sh.getMaxRows(), tambahan.length);
      sh.getRange(start, 1, tambahan.length, headers.length).setValues(tambahan);
    }
    return { success: true, count: rows.length };
  });
}

/** Simpan nilai ekstrakurikuler (predikat A/B/C). Upsert via ID K|ekskul|kelas|TA|sem|murid. */
function saveNilaiEkskul(payload) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const req = ['ID','KelasID','TahunAjaran','Semester','MuridID','NilaiJson','UpdatedAt','SekolahID'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.NILAI_EKSKUL, req);
    const headers = _ensureSheetHeaders_(sh, req, req);
    const col = n => headers.indexOf(n);
    const aktif = _sekolahAktif_(ss);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const nowIso = new Date().toISOString();
    const lastRow = sh.getLastRow();
    const index = {}; const indexSid = {};
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, headers.length).getValues().forEach((row, i) => {
        if (row.every(c => String(c === null || c === undefined ? '' : c).trim() === '')) return;
        const sid = col('SekolahID') >= 0 ? String(row[col('SekolahID')] || '').trim() : '';
        if (sid && sid !== aktif) return;
        if (String(row[col('KelasID')]) !== kelasId || String(row[col('TahunAjaran')]) !== tahunAjaran ||
            String(row[col('Semester')]) !== semester) return;
        const mid = String(row[col('MuridID')] || '');
        index[mid] = i + 2; indexSid[mid] = sid;
      });
    }
    const tambahan = [];
    rows.forEach(r => {
      const mid = String(r.muridId || '').trim();
      if (!mid) return;
      const rowObj = {
        ID: ['K', 'ekskul', kelasId, tahunAjaran, semester, mid].join('|'),
        KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester, MuridID: mid,
        NilaiJson: JSON.stringify(r.nilai || {}), UpdatedAt: nowIso,
        SekolahID: indexSid[mid] || aktif
      };
      const values = headers.map(h => (rowObj[h] === undefined ? '' : String(rowObj[h])));
      const tr = index[mid];
      if (tr) sh.getRange(tr, 1, 1, headers.length).setValues([values]);
      else tambahan.push(values);
    });
    if (tambahan.length > 0) {
      const start = sh.getLastRow() + 1;
      if (sh.getMaxRows() < start + tambahan.length - 1) sh.insertRowsAfter(sh.getMaxRows(), tambahan.length);
      sh.getRange(start, 1, tambahan.length, headers.length).setValues(tambahan);
    }
    return { success: true, count: rows.length };
  });
}
/* ================= R4 PERENCANAAN (CP & TP manual — opsi B, fase-based) ================= */
/* ---------- Helper internal Perencanaan (v5.9.69) ---------- */
function _prmTaNorm_(v) { return _normTAStr_(v) || String(v == null ? '' : v).trim(); }
function _prmSemNorm_(v) { return (String(v || '').trim().toLowerCase().indexOf('genap') === 0) ? 'Genap' : 'Ganjil'; }
function _prmSemUpper_(v) { return _prmSemNorm_(v).toUpperCase(); }
function _prmTaSama_(rowTa, ta) {
  const a = _prmTaNorm_(rowTa), b = _prmTaNorm_(ta);
  if (!b || !a) return true;
  return a === b;
}
function _prmTaPersis_(rowTa, ta) {
  const a = _prmTaNorm_(rowTa), b = _prmTaNorm_(ta);
  return !!b && a === b;
}
function _prmClamp_(v, min, max, def) {
  const n = Number(v);
  if (!isFinite(n)) return def;
  return Math.max(min, Math.min(max, n));
}
function _prmInt_(v, min, max, def) { return Math.round(_prmClamp_(v, min, max, def)); }
function _kktpSkalaValid_(p) {
  if (!Array.isArray(p) || p.length !== 4) return false;
  let prev = 0;
  for (let i = 0; i < 4; i++) {
    const x = p[i];
    if (!Array.isArray(x) || x.length < 2) return false;
    const a = Number(x[0]), b = Number(x[1]);
    if (!isFinite(a) || !isFinite(b) || a < 1 || b > 100 || a > b) return false;
    if (i > 0 && a <= prev) return false;
    prev = b;
  }
  return true;
}
function _kktpSkala3Valid_(sk) {
  if (!Array.isArray(sk) || sk.length !== 3) return false;
  const a = sk.map(Number);
  return a.every(x => isFinite(x) && x >= 1 && x <= 99) && a[0] < a[1] && a[1] < a[2];
}
function _kktpSkalaKey_(sid) { return 'KKTPSkala_' + String(sid || SEKOLAH_DEFAULT_); }
function _kktpSkalaBaca_(ss, sid) {
  try {
    const st = getSettingsMap_(ss);
    const raw = st[_kktpSkalaKey_(sid)] || st.KKTPSkala || '';
    const p = JSON.parse(raw || 'null');
    if (_kktpSkalaValid_(p)) return p.map(x => [Number(x[0]), Number(x[1])]);
  } catch (e) { /* skala tidak valid: pakai default */ }
  return [[1, 70], [71, 74], [75, 85], [86, 100]];
}
function _prmAlokasiKey_(sid, fase, ta) {
  return [String(sid || SEKOLAH_DEFAULT_), String(fase || '').toUpperCase(), _prmTaNorm_(ta)].join('|');
}
function _prmAlokasiCustom_(ss, sid, fase, ta) {
  try {
    const st = getSettingsMap_(ss);
    const map = JSON.parse(st.PerencanaanAlokasi || '{}') || {};
    const v = map[_prmAlokasiKey_(sid, fase, ta)];
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : null;
  } catch (e) { return null; }
}
function _prmSimpanAlokasi_(ss, sid, fase, ta, alokasi) {
  if (!alokasi || typeof alokasi !== 'object' || Array.isArray(alokasi)) return;
  const bersih = {};
  Object.keys(alokasi).slice(0, 20).forEach(lv => {
    const a = alokasi[lv];
    if (!Array.isArray(a) || a.length < 2) return;
    bersih[String(lv || '').trim().toUpperCase()] = [
      _prmInt_(a[0], 1, 40, 20), _prmInt_(a[1], 1, 40, 16)
    ];
  });
  const st = getSettingsMap_(ss);
  let map = {};
  try { map = JSON.parse(st.PerencanaanAlokasi || '{}') || {}; } catch (e) { map = {}; }
  map[_prmAlokasiKey_(sid, fase, ta)] = bersih;
  st.PerencanaanAlokasi = JSON.stringify(map);
  saveSettingsMap_(ss, st);
}
/** Tulis ulang baris sheet: buang baris yang cocok scopeRowFn, lalu tambah rowsBaru (1 tulis batch). */
function _tulisUlangScope_(sh, hdrs, scopeRowFn, rowsBaru) {
  const nCol = hdrs.length;
  const lastRow = sh.getLastRow();
  let kept = [];
  if (lastRow >= 2) {
    kept = sh.getRange(2, 1, lastRow - 1, nCol).getValues().filter(r => !scopeRowFn(r));
  }
  const semua = kept.concat(rowsBaru || []);
  if (semua.length) {
    const butuh = semua.length + 1;
    if (sh.getMaxRows() < butuh) sh.insertRowsAfter(sh.getMaxRows(), butuh - sh.getMaxRows());
    const rng = sh.getRange(2, 1, semua.length, nCol);
    rng.setNumberFormat('@');
    rng.setValues(semua);
  }
  const sisa = sh.getLastRow();
  if (sisa > semua.length + 1) sh.deleteRows(semua.length + 2, sisa - (semua.length + 1));
}
function _prmNilaiBaris_(hdrs, obj) {
  return hdrs.map(h => {
    if (!h) return '';
    const v = obj[h];
    return (v === undefined || v === null) ? '' : String(v);
  });
}
function _prmTaScopeCocok_(rowTa, ta) {
  const a = _prmTaNorm_(rowTa), b = _prmTaNorm_(ta);
  if (!b) return !a;
  return !a || a === b; // migrasi baris legacy tanpa TA
}
/** Scope baris fase-based (Fase + TA [legacy kosong ikut] + KurikulerID + SekolahID aktif/kosong). */
function _prmScopeCocok_(rowVals, col, fase, ta, kid, aktif) {
  if (col.Fase >= 0 && String(rowVals[col.Fase] || '').trim().toUpperCase() !== fase) return false;
  if (col.TahunAjaran >= 0 && !_prmTaScopeCocok_(rowVals[col.TahunAjaran], ta)) return false;
  if (col.KurikulerID >= 0 && String(rowVals[col.KurikulerID] || '').trim() !== kid) return false;
  const sid = col.SekolahID >= 0 ? String(rowVals[col.SekolahID] || '').trim() : '';
  return !sid || sid === aktif;
}
function _prmPilihBarisScope_(rows, ids, aktif) {
  const kandidat = rows.filter(r => ids.indexOf(String(r.ID || '')) !== -1);
  if (!kandidat.length) return null;
  const own = kandidat.find(r => String(r.SekolahID || '').trim() === aktif);
  if (own) return own;
  return kandidat.find(r => !String(r.SekolahID || '').trim()) || kandidat[0];
}
/** Hapus referensi TP yang sudah tidak ada dari ATP/Prota/KKTPPerTP (scope mapel/fase/TA). */
function _prmBersihkanReferensiTp_(ss, fase, ta, kid, aktif, removedIds) {
  const hapus = {};
  (removedIds || []).forEach(id => { if (id) hapus[String(id)] = true; });
  if (!Object.keys(hapus).length) return;
  const bersihkanJson = (sheetName, req, jsonField, idParts) => {
    const sh = ss.getSheetByName(sheetName);
    if (!sh || sh.getLastRow() < 2) return;
    const h = _ensureSheetHeaders_(sh, req, req);
    const col = { Fase: h.indexOf('Fase'), TahunAjaran: h.indexOf('TahunAjaran'), KurikulerID: h.indexOf('KurikulerID'), SekolahID: h.indexOf('SekolahID') };
    const iJson = h.indexOf(jsonField), iUpd = h.indexOf('UpdatedAt');
    if (iJson < 0) return;
    const vals = sh.getRange(2, 1, sh.getLastRow() - 1, h.length).getValues();
    vals.forEach((r, i) => {
      if (!_prmScopeCocok_(r, col, fase, ta, kid, aktif)) return;
      const list = parseJsonSafe_(String(r[iJson] || '[]'), []);
      if (!Array.isArray(list)) return;
      const next = list.filter(a => a && !hapus[String(a.tpId || '')]);
      if (next.length === list.length) return;
      sh.getRange(i + 2, iJson + 1).setValue(JSON.stringify(next));
      if (iUpd >= 0) sh.getRange(i + 2, iUpd + 1).setValue(new Date().toISOString());
    });
  };
  bersihkanJson(SHEET_NAMES.PERENCANAAN_ATP,
    ['ID','KelasID','TahunAjaran','Semester','KurikulerID','ATPJson','UpdatedAt','Fase','SekolahID'], 'ATPJson');
  bersihkanJson(SHEET_NAMES.PERENCANAAN_PROTA,
    ['ID','KelasID','TahunAjaran','KurikulerID','ProtaJson','UpdatedAt','Fase','SekolahID'], 'ProtaJson');
  const shK = ss.getSheetByName(SHEET_NAMES.KKTP_PER_TP);
  if (shK && shK.getLastRow() > 1) {
    const reqK = ['ID','KelasID','TahunAjaran','Semester','KurikulerID','TP_ID','KKTP','UpdatedAt','Fase','IntervalJson','SekolahID'];
    const hK = _ensureSheetHeaders_(shK, reqK, reqK);
    const colK = { Fase: hK.indexOf('Fase'), TahunAjaran: hK.indexOf('TahunAjaran'), KurikulerID: hK.indexOf('KurikulerID'), SekolahID: hK.indexOf('SekolahID') };
    const iTp = hK.indexOf('TP_ID');
    if (iTp >= 0) {
      _tulisUlangScope_(shK, hK, row => {
        if (!_prmScopeCocok_(row, colK, fase, ta, kid, aktif)) return false;
        return !!hapus[String(row[iTp] || '').trim()];
      }, []);
    }
  }
}
/** Normalisasi daftar alokasi ATP/Prota (tpId, urut, tingkat, semester, minggu, ket). */
function _prmNormalisasiAlokasi_(list, maxLen) {
  const out = []; const seen = {};
  (Array.isArray(list) ? list : []).slice(0, maxLen || 1000).forEach((a, i) => {
    if (!a || typeof a !== 'object') return;
    const tpId = String(a.tpId || '').trim();
    if (!tpId || seen[tpId]) return;
    seen[tpId] = true;
    out.push({
      tpId: tpId,
      urut: _prmInt_(a.urut === undefined ? i + 1 : a.urut, 1, 9999, i + 1),
      tingkat: String(a.tingkat || '').trim().toUpperCase(),
      semester: _prmSemUpper_(a.semester),
      minggu: _prmInt_(a.minggu, 0, 40, 0),
      ket: String(a.ket || '').trim().slice(0, 300)
    });
  });
  out.sort((x, y) => (x.urut || 0) - (y.urut || 0));
  out.forEach((a, i) => { a.urut = i + 1; });
  return out;
}
/** Elemen index map (ID CP -> urutan 1-based) untuk baris Prota. */
function _prmElemenIdxMap_(ss, fase, ta, kid, aktif) {
  const map = {};
  try {
    const rows = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.PERENCANAAN_CP))
      .filter(r => String(r.Fase || '').trim().toUpperCase() === fase &&
        _prmTaSama_(r.TahunAjaran, ta) &&
        String(r.KurikulerID || '').trim() === kid)
      .sort((a, b) => (Number(a.Urutan) || 0) - (Number(b.Urutan) || 0));
    rows.forEach((c, i) => { if (String(c.ID || '').trim()) map[String(c.ID).trim()] = i + 1; });
  } catch (e) { /* abaikan */ }
  return map;
}
function _prmBarisProtaDariAlokasi_(alokasi, elemenMap, tpById) {
  return (alokasi || []).map((a, i) => {
    const tp = (tpById && tpById[a.tpId]) || {};
    return {
      urut: i + 1, tpId: a.tpId,
      elemenIdx: elemenMap[String(tp.cpId || '')] || -1,
      semester: _prmSemUpper_(a.semester),
      minggu: _prmInt_(a.minggu, 0, 40, 0),
