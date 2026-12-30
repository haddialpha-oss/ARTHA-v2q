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
  const rombelObj = getRombelList().find(r=>String(r.id)===String(rombel)||String(r.namaKelas||'')===String(rombel));
  const kelasId = rombelObj ? rombelObj.id : '';
  base.muridList = (getMuridData(kelasId)||[]).map(m => ({
    nama: String(m.namaPesertaDidik||''), hambatan: String(m.jenisKebutuhanKhusus||'Tidak Ada'),
    kebutuhan: String(m.catatan||'')
  })).filter(x=>x.nama);
  return base;
}

