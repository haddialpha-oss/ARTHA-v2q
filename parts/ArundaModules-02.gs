    const kelasId = rombelObj ? rombelObj.id : '';
    const namaRombel = rombelObj ? rombelObj.namaKelas : String(rombel);
    const muridList = getMuridListMapped_(ss, false, rombelList)
      .filter(m => !kelasId || String(m.kelasId) === String(kelasId));
    if (!muridList.length) return { success: false, error: 'Belum ada murid di rombel ini.' };

    // 1) Identifikasi — terbaru per murid
    const idData = {};
    _slbRows_(SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_).rows.forEach(row => {
      if (!_eqNorm_(row[2], namaRombel)) return;
      const nama = _slbStr_(row[3]);
      const tglMs = new Date(_slbDate_(row[1])).getTime();
      if (isNaN(tglMs) || (idData[nama] && tglMs <= idData[nama]._tgl)) return;
      const skorArr = [row[5],row[6],row[7],row[8],row[9],row[10],row[11],row[12],row[13],row[14],row[15],row[16],row[17],row[18]].map(v => Number(v) || 0);
      const diagnosis = [];
      SLB_DIAGNOSIS_LABELS_.forEach((l, i) => { if (skorArr[i] >= l.t) diagnosis.push(l.nama); });
      idData[nama] = {
        _tgl: tglMs, tanggal: _slbDate_(row[1]), asesor: _slbStr_(row[4]),
        diagnosis: diagnosis,
        diagnosisText: diagnosis.length ? diagnosis.join(', ') : 'Tidak Teridentifikasi'
      };
    });

    // 2) Perkembangan — terbaru per murid, draft dilewati
    const perkData = {};
    _slbRows_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_).rows.forEach(row => {
      if (!_eqNorm_(row[2], namaRombel)) return;
      const nama = _slbStr_(row[3]);
      const tglMs = new Date(_slbDate_(row[1])).getTime();
      if (isNaN(tglMs)) return;
      const detail = _slbParseJson_(row[10]);
      if (detail._isDraft_ === true || detail.__isDraft__ === true) return;
      _slbCleanDetail_(detail);
      if (perkData[nama] && tglMs <= perkData[nama]._tgl) return;
      const nilaiTotal = Number(row[8] || 0);
      perkData[nama] = {
        _tgl: tglMs, tanggal: _slbDate_(row[1]), asesor: _slbStr_(row[7]),
        nilaiTotal: nilaiTotal, persen: Math.round((nilaiTotal / 448) * 100),
        kategori: _slbStr_(row[9]), detail: detail
      };
    });

    // 3) Gaya Belajar — terbaru per murid
    const gbData = {};
    _slbRows_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_).rows.forEach(row => {
      if (!_eqNorm_(row[2], namaRombel)) return;
      const nama = _slbStr_(row[3]);
      const tglMs = new Date(_slbDate_(row[1])).getTime();
      if (isNaN(tglMs) || (gbData[nama] && tglMs <= gbData[nama]._tgl)) return;
      gbData[nama] = {
        _tgl: tglMs, tanggal: _slbDate_(row[1]), asesor: _slbStr_(row[7]),
        skorV: Number(row[8] || 0), skorA: Number(row[9] || 0), skorK: Number(row[10] || 0),
        hasilAkhir: _slbStr_(row[11])
      };
    });

    // 4) Kesiapan Fase — terbaru per murid (v5.9.27)
    const kesData = {};
    _slbRows_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_).rows.forEach(row => {
      if (!_eqNorm_(row[2], namaRombel)) return;
      const nama = _slbStr_(row[3]);
      const tglMs = new Date(_slbDate_(row[1])).getTime();
      if (isNaN(tglMs) || (kesData[nama] && tglMs <= kesData[nama]._tgl)) return;
      const detail = _slbParseJson_(row[10]);
      const keys = Object.keys(detail || {}).filter(k => k.indexOf('__') !== 0);
      const nilaiTotal = Number(row[8] || 0);
      const maks = Math.max(1, keys.length * 4);
      kesData[nama] = {
        _tgl: tglMs, tanggal: _slbDate_(row[1]), asesor: _slbStr_(row[7]),
        nilaiTotal: nilaiTotal, maks: keys.length ? maks : 0,
        persen: keys.length ? Math.round((nilaiTotal / maks) * 100) : 0,
        kategori: _slbStr_(row[9]) || '-'
      };
    });

    const hasil = muridList.map(m => ({
      nama: m.namaPesertaDidik, nisn: m.nisn || '', fotoUrl: m.fotoUrl || '',
      kebutuhanKhusus: m.jenisKebutuhanKhusus || 'Tidak Ada',
      identifikasi: idData[m.namaPesertaDidik] || null,
      perkembangan: perkData[m.namaPesertaDidik] || null,
      gayaBelajar: gbData[m.namaPesertaDidik] || null,
      kesiapan: kesData[m.namaPesertaDidik] || null
    }));

    return { success: true, rombel: namaRombel, profil: _slbProfil_(), data: hasil };
  } catch (e) { return { success: false, error: e.toString() } }
}

/** Sekali jalan dari editor: baris lama tanpa SekolahID diberi sekolah yang SEDANG aktif. */
function slbMigrasiSekolahID() {
  return _withLock_(() => {
    const aktif = _slbSekolahAktif_();
    [[SLB_SHEET_DISABILITAS_, SLB_HDR_DISABILITAS_],
     [SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_],
     [SLB_SHEET_GAYA_, SLB_HDR_GAYA_],
     [SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_],
     [SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_]].forEach(p => {
      const sh = _slbSheet_(p[0], p[1]);
      let n = 0;
      for (let r = 2; r <= sh.getLastRow(); r++) {
        const sel = sh.getRange(r, p[1].length);
        if (String(sel.getValue()).trim() === '') { sel.setValue(aktif); n++; }
      }
      Logger.log(p[0] + ': ' + n + ' baris diisi ' + aktif);
    });
  });
}

/* ---------- 5. INDIKATOR TP ---------- */
function setupSheetIndikatorTPOnly() {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_);
      return { success: true, message: 'Sheet Data_Indikator_TP siap.' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

function getIndikatorTPData(mapel, fase) {
  try {
    const ss = _getSpreadsheet_();
    const perencanaan = getPerencanaanData(fase);
    if (!perencanaan.success) return { success: false, error: perencanaan.error };
    
    const mKey = String(mapel || '').trim();
    const cpList = (perencanaan.cpList || []).filter(cp => !mKey || String(cp.kurikulerId || '') === mKey);
    const tpList = (perencanaan.tpList || []).filter(tp => !mKey || String(tp.kurikulerId || '') === mKey);
    const mapelNama = (perencanaan.mapelList || []).reduce((acc, m) => {
      if (String(m.id || m.kurikulerId || '') === mKey) return m.namaKurikuler || m.nama || acc;
      return acc;
    }, '');
    
    // Build CP map: cpId -> cp
    const cpMap = {};
    cpList.forEach(cp => { cpMap[cp.id] = cp; });
    
    // Build elemenGroups from tpList, grouped by elemen (via cpId -> cp.elemen)
    const elemenGroups = {};
    const elemenOrder = [];
    tpList.forEach(tp => {
      const cp = cpMap[tp.cpId];
      if (!cp) return;
      const elemen = cp.elemen;
      if (!elemenGroups[elemen]) {
        elemenGroups[elemen] = { noEl: tp.urutTP || 0, elemen: elemen, cp: cp.id, cpText: cp.capaian || '', tpList: [] };
        elemenOrder.push(elemen);
      }
      elemenGroups[elemen].tpList.push({
        atpNo: tp.kodeTP || '',
        tp: tp.deskripsiTP || '',
        indikatorList: []
      });
    });
    
    // Load saved indicator data from sheet (active school only)
    const sh = _slbSheet_(SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_);
    const savedData = [];
    if (sh.getLastRow() > 1) {
      const rows = sh.getRange(2, 1, sh.getLastRow() - 1, SLB_HDR_INDIKATOR_.length).getValues();
      const aktif = _slbSekolahAktif_();
      rows.forEach(r => {
        if (r[1] === mapel && r[2] === fase && r[9] === aktif) {
          savedData.push(r);
        }
      });
    }
    
    // Merge saved indicators into TP items
    elemenOrder.forEach(elemen => {
      const group = elemenGroups[elemen];
      group.tpList.forEach(tpItem => {
        const matched = savedData.filter(r => 
          String(r[5]) === String(tpItem.atpNo) && String(r[6]) === String(tpItem.tp)
        );
        if (matched.length > 0) {
          tpItem.indikatorList = matched.map(r => ({
            indikator: r[7] || '',
            levelSolo: r[8] || 'Prestructural'
          }));
        } else {
          // Default: one empty indicator row with Prestructural
          tpItem.indikatorList.push({ indikator: '', levelSolo: 'Prestructural' });
        }
      });
    });
    
    const resultData = elemenOrder.map(el => elemenGroups[el]);
    return { success: true, data: resultData, profil: _slbProfil_() };
  } catch (e) {
    return { success: false, error: e.toString() };
  }
}

function saveIndikatorTPData(mapel, fase, data) {
  return _withLock_(() => {
    try {
      const ss = _getSpreadsheet_();
      const sh = _slbSheet_(SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_);
      const aktif = _slbSekolahAktif_();
      const rows = sh.getDataRange().getValues();
      const header = rows[0];
      
      const mapelCol = header.indexOf('MATA_PELAJARAN');
      const faseCol = header.indexOf('FASE');
      const sekolahCol = header.indexOf('SekolahID');
      
      // Find active-school rows to delete (this mapel+fase in active school)
      const rowsToDelete = [];
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][mapelCol] === mapel && rows[i][faseCol] === fase && rows[i][sekolahCol] === aktif) {
          rowsToDelete.push(i + 1);
        }
      }
      
      // Delete in reverse order
      rowsToDelete.sort((a, b) => b - a).forEach(rowIdx => sh.deleteRow(rowIdx));
      
      // Prepare new rows
      const vals = [];
      data.forEach(elGroup => {
        elGroup.tpList.forEach(tp => {
          tp.indikatorList.forEach(ind => {
            vals.push([
              elGroup.noEl,
              mapel,
              fase,
              elGroup.elemen,
              elGroup.cp,
              String(tp.atpNo),
              tp.tp,
              ind.indikator,
              ind.levelSolo,
              aktif
            ]);
          });
        });
      });
      
      // Append new rows with ATP_NO column format '@'
      if (vals.length > 0) {
        const startRow = sh.getLastRow() + 1;
        // Column 6 (F) is ATP_NO (0-based index 5)
        sh.getRange(startRow, 6, vals.length, 1).setNumberFormat('@');
        sh.getRange(startRow, 1, vals.length, SLB_HDR_INDIKATOR_.length).setValues(vals);
      }
      
      return { success: true, message: 'Data Indikator TP berhasil disimpan! (' + vals.length + ' baris)' };
    } catch (e) {
      return { success: false, error: e.toString() };
    }
  });
}

/* ---------- 6. KESEPANAN FASE ---------- */
function setupSheetKesiapanFaseOnly() {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_);
      return { success: true, message: 'Sheet Asesmen_Kesiapan_Fase siap.' };
    } catch (e) { return { success: false, error: e.toString() }; }
  });
}

function getElemenForMapel(mapel, fase) {
  try {
    const ss = _getSpreadsheet_();
    const perencanaan = getPerencanaanData(fase);
    if (!perencanaan.success) return { success: false, error: perencanaan.error };
    
    const mKey = String(mapel || '').trim();
    const cpList = (perencanaan.cpList || []).filter(cp => !mKey || String(cp.kurikulerId || '') === mKey);
    
    // Get unique elemen from CP list
    const elemenSet = new Set();
    cpList.forEach(cp => elemenSet.add(cp.elemen));
    
    const elemenList = Array.from(elemenSet);
    
    return { success: true, elemen: elemenList, profil: _slbProfil_() };
  } catch (e) {
    return { success: false, error: e.toString() };
  }
}

function getKesiapanFaseData(mapel, fase, elemen, rombel, namaMurid) {
  try {
    const ss = _getSpreadsheet_();
    const perencanaan = getPerencanaanData(fase);
    if (!perencanaan.success) return { success: false, error: perencanaan.error };
    
    const mKey = String(mapel || '').trim();
    const cpList = (perencanaan.cpList || []).filter(cp => !mKey || String(cp.kurikulerId || '') === mKey);
    const tpList = (perencanaan.tpList || []).filter(tp => !mKey || String(tp.kurikulerId || '') === mKey);
    
    // Find the matching CP for this elemen
    const matchingCP = cpList.find(cp => String(cp.elemen || '').trim().toLowerCase() === String(elemen || '').trim().toLowerCase());
    if (!matchingCP) return { success: true, elemen: elemen, cp: '', cpText: '', cpId: '', tpList: [], tanggal: '', profil: _slbProfil_() };
    // Build TP list from tpList where cpId matches
    const tpListData = tpList
      .filter(tp => tp.cpId === matchingCP.id)
      .map(tp => ({
        atpNo: tp.kodeTP || '',
        tp: tp.deskripsiTP || '',
        materiEsensial: tp.lingkupMateri || '',
        indikatorList: []
      }));
    
    // Load saved scores from sheet
    const sh = _slbSheet_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_);
    const savedSkor = {};
    let savedTanggal = '';
    const rombelNama = _slbRombelName_(rombel);
    const idAsesmen = rombelNama + '|' + namaMurid + '|' + mapel + '|' + fase + '|' + elemen;
    
    if (sh.getLastRow() > 1) {
      const rows = sh.getRange(2, 1, sh.getLastRow() - 1, SLB_HDR_KESIAPAN_.length).getValues();
      rows.forEach(r => {
        if (String(r[0]) === idAsesmen) {
          // DETAIL_JAWABAN holds JSON: { "ATP_NO|IND": {tp, indikator, levelSolo, skor} }
          let detail = {};
          try { detail = JSON.parse(String(r[10]) || '{}'); } catch (e) { detail = {}; }
          Object.entries(detail).forEach(([k, v]) => {
            const parts = String(k).split('|');
            if (parts.length === 2) {
              savedSkor[parts[0] + '|' + parts[1]] = (v && v.skor) ? Number(v.skor) : 0;
            }
          });
          if (!savedTanggal && r[1]) {
            savedTanggal = _slbDate_(r[1]);
          }
        }
      });
    }
    
    // Load indicators from Indikator TP sheet
    const indSh = _slbSheet_(SLB_SHEET_INDIKATOR_, SLB_HDR_INDIKATOR_);
    const indData = [];
    if (indSh.getLastRow() > 1) {
      const rows = indSh.getRange(2, 1, indSh.getLastRow() - 1, SLB_HDR_INDIKATOR_.length).getValues();
      const aktif = _slbSekolahAktif_();
      rows.forEach(r => {
        if (_eqNorm_(r[1], mapel) && _eqNorm_(r[2], fase) && _eqNorm_(r[3], elemen) && _eqNorm_(r[9], aktif)) {
          indData.push(r);
        }
      });
    }
    
    // Sort TP by atpNo using cmpKode_
    function cmpKode_(a, b) {
      const pa = String(a).split('.').map(Number);
      const pb = String(b).split('.').map(Number);
      const len = Math.max(pa.length, pb.length);
      for (let i = 0; i < len; i++) {
        const na = pa[i] || 0;
        const nb = pb[i] || 0;
        if (na !== nb) return na - nb;
      }
      return 0;
    }
    
    tpListData.sort((a, b) => cmpKode_(a.atpNo, b.atpNo));
    
    // Merge indicators into TP items (match by atpNo and tp text)
    tpListData.forEach(tpItem => {
      indData.forEach(r => {
        if (String(r[5]) === String(tpItem.atpNo) && String(r[6]) === String(tpItem.tp)) {
          const skorKey = String(r[5]) + '|' + String(r[7]);
          tpItem.indikatorList.push({
            indikator: r[7] || '',
            levelSolo: r[8] || 'Prestructural',
            skor: savedSkor[skorKey] || 0
          });
        }
      });
    });
    
    // Fallback: if no indicators for a TP, add one placeholder
    tpListData.forEach(tpItem => {
      if (tpItem.indikatorList.length === 0) {
        tpItem.indikatorList.push({
          indikator: '(Indikator belum diisi di menu Indikator TP)',
          levelSolo: 'Prestructural',
          skor: 0
        });
      }
    });
    
    // v5.9.27: identitas murid untuk kartu identitas & payload simpan
    let muridInfo = null;
    try {
      const mm = getMuridListMapped_(ss, true, getRombelList()).find(m =>
        _eqNorm_(m.namaPesertaDidik, namaMurid) &&
        (!rombelNama || _eqNorm_(m.namaKelas, rombelNama) || String(m.kelasId) === String(rombel)));
      if (mm) {
        muridInfo = {
          nama: mm.namaPesertaDidik,
          kelas: mm.namaKelas || rombelNama,
          tempatLahir: mm.tempatLahir || '',
          tanggalLahir: mm.tanggalLahir || '',
          jenisKelamin: mm.jenisKelamin || '',
