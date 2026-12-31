          kebutuhan: mm.jenisKebutuhanKhusus || '',
          fotoUrl: mm.fotoUrl || ''
        };
      }
    } catch (e) { /* identitas opsional */ }

    return {
      success: true,
      elemen: elemen,
      cp: matchingCP.capaian || matchingCP.id,
      cpText: matchingCP.capaian || '',
      cpId: matchingCP.id,
      rombel: rombelNama,
      murid: muridInfo,
      tpList: tpListData,
      tanggal: savedTanggal,
      profil: _slbProfil_()
    };
  } catch (e) {
    return { success: false, error: e.toString() };
  }
}

function saveKesiapanFaseSkor(data) {
  return _withLock_(() => {
    try {
      const sh = _slbSheet_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_);
      const aktif = _slbSekolahAktif_();
      const rombel = _slbRombelName_(data.rombel || '');
      const namaMurid = String(data.namaMurid || '');
      const mapel = String(data.mapel || '');
      const fase = String(data.fase || '');
      const elemen = String(data.elemen || '');
      const idAsesmen = rombel + '|' + namaMurid + '|' + mapel + '|' + fase + '|' + elemen;

      // Detail JSON: { "ATP_NO|INDIKATOR": { tp, indikator, levelSolo, skor } }
      const detailObj = {};
      const srcDetail = (data.detail && typeof data.detail === 'object') ? data.detail : {};
      Object.keys(srcDetail).forEach(k => {
        if (String(k).indexOf('__') === 0) return;
        const v = srcDetail[k] || {};
        detailObj[String(k)] = {
          tp: String(v.tp || ''),
          indikator: String(v.indikator || ''),
          levelSolo: String(v.levelSolo || 'Prestructural'),
          skor: Number(v.skor) || 0
        };
      });

      let totalSkor = 0;
      let jumlahIndikator = 0;
      Object.keys(detailObj).forEach(k => {
        jumlahIndikator++;
        totalSkor += Number(detailObj[k].skor) || 0;
      });
      const maks = Math.max(1, jumlahIndikator * 4);
      const persen = jumlahIndikator ? Math.round((totalSkor / maks) * 100) : 0;
      let kategori = 'Belum Berkembang';
      if (persen >= 76) kategori = 'Sangat Berkembang';
      else if (persen >= 51) kategori = 'Berkembang';
      else if (persen >= 26) kategori = 'Mulai Berkembang';

      const tanggalStr = String(data.tanggal || '').trim() ||
        Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
      const rowData = [
        idAsesmen,
        tanggalStr,
        rombel,
        namaMurid,
        String(data.kelas || ''),
        String(data.ttl || ''),
        String(data.jenisKelamin || ''),
        String(data.asesor || ''),
        totalSkor,
        kategori,
        JSON.stringify(detailObj),
        totalSkor,
        aktif
      ];

      const row = _slbFindRow_(sh, idAsesmen);
      if (row > 0) {
        // Pertahankan SekolahID baris lama jika sudah terisi sekolah aktif
        const oldSid = String(sh.getRange(row, SLB_HDR_KESIAPAN_.length).getValue() || '').trim();
        rowData[SLB_HDR_KESIAPAN_.length - 1] = oldSid || aktif;
        sh.getRange(row, 1, 1, rowData.length).setValues([rowData]);
      } else {
        sh.appendRow(rowData);
      }
      return { success: true, message: 'Data Kesiapan Fase berhasil disimpan!', nilaiTotal: totalSkor, maks: maks, persen: persen, kategori: kategori };
    } catch (e) {
      return { success: false, error: e.toString() };
    }
  });
}

/* ---------- 7. RPM SLB SUPPORT ---------- */
function getLatestGayaBelajar(rombel, namaMurid) {
  try {
    const ss = _getSpreadsheet_();
    const r = _slbRows_(SLB_SHEET_GAYA_, SLB_HDR_GAYA_);
    const data = r.rows.filter(row => _eqNorm_(row[2], rombel) && _eqNorm_(row[3], namaMurid));
    if (!data.length) return null;
    data.sort((a, b) => new Date(b[1]) - new Date(a[1]));
    const latest = data[0];
    return {
      hasilAkhir: _slbStr_(latest[11]),
      tanggal: _slbDate_(latest[1]),
      skorV: Number(latest[8] || 0),
      skorA: Number(latest[9] || 0),
      skorK: Number(latest[10] || 0),
      detail: _slbParseJson_(latest[12])
    };
  } catch (e) { return null; }
}

function getLatestIAP(rombel, namaMurid) {
  try {
    const ss = _getSpreadsheet_();
    const r = _slbRows_(SLB_SHEET_PERKEMBANGAN_, SLB_HDR_PERKEMBANGAN_);
    const data = r.rows.filter(row => _eqNorm_(row[2], rombel) && _eqNorm_(row[3], namaMurid));
    if (!data.length) return { hasData: false };
    data.sort((a, b) => new Date(b[1]) - new Date(a[1]));
    const latest = data[0];
    const detail = _slbParseJson_(latest[10]);
    
    // Skip drafts
    if (detail._isDraft_ === true || detail.__isDraft__ === true) return { hasData: false };
    _slbCleanDetail_(detail);
    
    const insInfo = {
      A: { nama: 'Asesmen Perkembangan Motorik', maks: 100, butir: 25 },
      B: { nama: 'Asesmen Kemampuan Persepsi',   maks: 192, butir: 48 },
      C: { nama: 'Asesmen Sosialisasi',          maks: 36,  butir: 9  },
      D: { nama: 'Asesmen Komunikasi',           maks: 64,  butir: 16 },
      E: { nama: 'Perkembangan Emosi',           maks: 16,  butir: 4  },
      F: { nama: 'Perkembangan Kemandirian',     maks: 40,  butir: 10 }
    };
    const instruments = {};
    Object.keys(insInfo).forEach(k => {
      instruments[k] = {
        nama: insInfo[k].nama, maks: insInfo[k].maks,
        butir: insInfo[k].butir, skor: 0, persen: 0,
        kategori: 'Belum Berkembang'
      };
    });
    Object.keys(detail).forEach(kode => {
      if (kode.indexOf('__') === 0) return;
      const nilai = parseInt(detail[kode]) || 0;
      const insKode = kode.charAt(0);
      if (instruments[insKode]) instruments[insKode].skor += nilai;
    });
    Object.keys(instruments).forEach(k => {
      const i = instruments[k];
      i.persen = i.maks > 0 ? Math.round((i.skor / i.maks) * 100) : 0;
      if (i.persen <= 59) i.kategori = 'Belum Berkembang';
      else if (i.persen <= 69) i.kategori = 'Mulai Berkembang';
      else if (i.persen <= 79) i.kategori = 'Berkembang';
      else i.kategori = 'Sangat Berkembang';
    });
    return {
      hasData: true,
      instruments: instruments,
      detail: detail,
      tanggal: _slbDate_(latest[1])
    };
  } catch(e) { return { hasData: false, error: e.toString() }; }
}

function getAkademikKesiapan(rombel, namaMurid, mapel, fase, elemen, tpText) {
  try {
    const ss = _getSpreadsheet_();
    const r = _slbRows_(SLB_SHEET_KESIAPAN_, SLB_HDR_KESIAPAN_);
    const rombelNama = _slbRombelName_(rombel);
    const prefix = String(rombelNama) + '|' + String(namaMurid) + '|' + String(mapel) + '|' + String(fase) + '|';
    let data;
    if (elemen) {
      const idAsesmen = prefix + String(elemen);
      data = r.rows.filter(row => String(row[0]) === idAsesmen);
    } else {
      // v5.9.28: tanpa elemen (mis. RPM SLB) → ambil semua elemen untuk mapel/fase tersebut
      data = r.rows.filter(row => String(row[0]).indexOf(prefix) === 0);
    }
    
    if (!data.length) return { list: [] };
    
    // Parse detail JSON (DETAIL_JAWABAN at col 10) — gabungkan semua baris elemen bila elemen kosong
    const list = [];
    const seen = {};
    data.forEach(row => {
      let detail = {};
      try { detail = JSON.parse(String(row[10]) || '{}'); } catch (e) { detail = {}; }
      Object.entries(detail).forEach(([key, entry]) => {
        const parts = String(key).split('|');
        if (parts.length !== 2) return;
        const atpNo = parts[0];
        const indikator = parts[1];
        if (tpText && !(_eqNorm_(entry.tp, tpText) || _eqNorm_(indikator, tpText))) return;
        const dedupe = atpNo + '|' + indikator;
        if (seen[dedupe]) return;
        seen[dedupe] = true;
        list.push({
          atpNo: atpNo,
          tp: entry.tp || '',
          indikator: indikator,
          skor: Number(entry.skor) || 0
        });
      });
    });
    list.sort((a, b) => {
      const urut = _slbCmpKode_(a.atpNo, b.atpNo);
      if (urut !== 0) return urut;
      return a.indikator.localeCompare(b.indikator);
    });
    return { list: list };
  } catch(e) { return { list: [] }; }
}

function _slbCmpKode_(a, b) {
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

function getPPIData(rombel, mapel, fase, tpText, namaMurid) {
  try {
    const ss = _getSpreadsheet_();
    const rombelNama = _slbRombelName_(rombel);
    const muridData = getMuridListMapped_(ss);
    const murid = muridData.find(m => _eqNorm_(m.namaPesertaDidik, namaMurid));
    if (!murid) return { success: false, error: 'Data murid tidak ditemukan di rombel ini.' };
    
    // 1. Get Ketunaan
    const diagnosis = getDiagnosisRingkas(rombelNama, namaMurid);
    const ketunaan = (diagnosis && diagnosis.success && diagnosis.diagnosis.length > 0)
      ? diagnosis.diagnosis.map(d => d.nama).join(', ')
      : 'Belum diasesmen';
    
    // 2. Get Elemen & CP from perencanaan (match by mapel+fase+tpText)
    const perencanaan = getPerencanaanData(fase);
    if (!perencanaan.success) return { success: false, error: perencanaan.error };
    let elemen = '-', cp = '-';
    const tpMatch = (perencanaan.tpList || []).find(t => 
      _eqNorm_(t.kurikulerId, mapel) && _eqNorm_(t.deskripsiTP, tpText)
    );
    if (tpMatch) {
      const cpMatch = (perencanaan.cpList || []).find(c => c.id === tpMatch.cpId);
      if (cpMatch) { elemen = cpMatch.elemen; cp = cpMatch.capaian || cpMatch.id; }
    }
    
    // 3. Akademik (Kekuatan & Kelemahan) from Kesiapan Fase
    const akademikData = getAkademikKesiapan(rombelNama, namaMurid, mapel, fase, elemen, tpText);
    const akKuat = [], akLemah = [];
    if (akademikData && akademikData.list) {
      akademikData.list.forEach(item => {
        let label = '';
        if (item.skor === 1) label = 'Bantuan Penuh';
        else if (item.skor === 2) label = 'Banyak Bantuan';
        else if (item.skor === 3) label = 'Sedikit Bantuan';
        else if (item.skor === 4) label = 'Mandiri';
        const text = item.indikator + ' (' + label + ')';
        if (item.skor >= 3) akKuat.push(text);
        else akLemah.push(text);
      });
    }
    
    // 4. Perkembangan (IAP) Kekuatan & Kelemahan
    const iapData = getLatestIAP(rombelNama, namaMurid);
    const iapKuat = [], iapLemah = [];
    const subUrutan = ['A1','A2','B1','B2','B3','B4','B5','C1','D1','D2','D3','D4','E1','F1'];
    const subNames = {
      'A1':'Motorik Kasar', 'A2':'Motorik Halus',
      'B1':'Pendengaran', 'B2':'Perabaan', 'B3':'Pengamatan', 'B4':'Koordinasi Mata-Tangan', 'B5':'Koordinasi Mata-Kaki',
      'C1':'Sosialisasi',
      'D1':'Kemampuan Berbicara', 'D2':'Kemampuan Mendengarkan', 'D3':'Komunikasi Non-Verbal', 'D4':'Komunikasi Lisan',
      'E1':'Perkembangan Emosi', 'F1':'Kemandirian'
    };
    const subMaks = { A1:60, A2:40, B1:52, B2:52, B3:36, B4:24, B5:28, C1:36, D1:16, D2:16, D3:16, D4:16, E1:16, F1:40 };
    const subSkor = { A1:0, A2:0, B1:0, B2:0, B3:0, B4:0, B5:0, C1:0, D1:0, D2:0, D3:0, D4:0, E1:0, F1:0 };
    
    if (iapData && iapData.hasData && iapData.detail) {
      Object.keys(iapData.detail).forEach(k => {
        if (k.indexOf('__') === 0) return;
        const insKode = k.charAt(0);
        if (insKode === 'A') { if(k.startsWith('A1')) subSkor.A1 += parseInt(iapData.detail[k])||0; else subSkor.A2 += parseInt(iapData.detail[k])||0; }
        else if (insKode === 'B') { 
          if(k.startsWith('B1')) subSkor.B1 += parseInt(iapData.detail[k])||0; 
          else if(k.startsWith('B2')) subSkor.B2 += parseInt(iapData.detail[k])||0; 
          else if(k.startsWith('B3')) subSkor.B3 += parseInt(iapData.detail[k])||0; 
          else if(k.startsWith('B4')) subSkor.B4 += parseInt(iapData.detail[k])||0; 
          else if(k.startsWith('B5')) subSkor.B5 += parseInt(iapData.detail[k])||0; 
        }
        else if (insKode === 'C') subSkor.C1 += parseInt(iapData.detail[k])||0;
        else if (insKode === 'D') { 
          if(k.startsWith('D1')) subSkor.D1 += parseInt(iapData.detail[k])||0;
          else if(k.startsWith('D2')) subSkor.D2 += parseInt(iapData.detail[k])||0;
          else if(k.startsWith('D3')) subSkor.D3 += parseInt(iapData.detail[k])||0;
          else if(k.startsWith('D4')) subSkor.D4 += parseInt(iapData.detail[k])||0;
        }
        else if (insKode === 'E') subSkor.E1 += parseInt(iapData.detail[k])||0;
        else if (insKode === 'F') subSkor.F1 += parseInt(iapData.detail[k])||0;
      });
      
      subUrutan.forEach(subK => {
        const maks = subMaks[subK] || 1;
        const persen = Math.round((subSkor[subK] / maks) * 100);
        const text = subNames[subK] + ' (' + persen + '%)';
        if (persen >= 70) iapKuat.push(text);
        else iapLemah.push(text);
      });
    }
    
    // v5.9.28: profil camelCase lengkap untuk prompt PPI (sekolah, guru, kepsek, NIP, tempat TTD)
    let profil = {};
    try {
      const st = getSettingsMap_(ss);
      profil = _getProfilSekolah_(ss, String(st.SekolahAktif || 'SCH-001'), st);
    } catch (e) { profil = {}; }
    return {
      success: true,
      profil: profil,
      murid: { nama: namaMurid, kelas: rombelNama, ketunaan: ketunaan },
      mapel: mapel,
      fase: fase,
      tp: tpText,
      elemen: elemen,
      cp: cp,
      akademik: { kuat: akKuat, lemah: akLemah },
      perkembangan: { kuat: iapKuat, lemah: iapLemah }
    };
  } catch(e) { return { success: false, error: e.toString() }; }
}
