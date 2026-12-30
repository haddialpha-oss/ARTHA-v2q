    });

    const hasil = muridList.map(m => ({
      nama: m.namaPesertaDidik, nisn: m.nisn || '', fotoUrl: m.fotoUrl || '',
      kebutuhanKhusus: m.jenisKebutuhanKhusus || 'Tidak Ada',
      identifikasi: idData[m.namaPesertaDidik] || null,
      perkembangan: perkData[m.namaPesertaDidik] || null,
      gayaBelajar: gbData[m.namaPesertaDidik] || null
    }));

    return { success: true, rombel: namaRombel, profil: _slbProfil_(), data: hasil };
  } catch (e) { return { success: false, error: e.toString() }; }
}
