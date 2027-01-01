    const j = String(r.Jenis || '').trim();
    if (!j) return;
    try { saved[j] = JSON.parse(String(r.DataJson || '{}')); } catch (e) { saved[j] = {}; }
  });

  return {
    sekolahId: sekolahId,
    kelasId: kId,
    tahunAjaranAktif: String(settings.TahunAjaranAktif || ''),
    semesterAktif: String(settings.SemesterAktif || 'Ganjil'),
    rombelList: rombelList,
    muridList: muridList,
    saved: saved,
    settings: settings,
    sekolahInfo: sekolahInfo
  };
}

function saveDokumenKelasData(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const p = payload || {};
    const sekolahId = _sekolahAktif_(ss);
    const kId = String(p.kelasId || '').trim();
    const jenis = String(p.jenis || '').trim().toLowerCase();
    if (!kId) throw new Error('Kelas wajib dipilih.');
    if (!{ struktur: 1, denah: 1, inventaris: 1, cover: 1 }[jenis]) throw new Error('Jenis dokumen tidak valid.');

    const sh = dokGetSheet_(ss);
    const id = ['DOK', sekolahId, kId, jenis].join('|');
    const nowIso = new Date().toISOString();
    const rowValues = [id, sekolahId, kId, jenis, JSON.stringify(p.data || {}), nowIso];
    const rowIdx = _findRowById_(sh, id);
    if (rowIdx > 0) {
      const rng = sh.getRange(rowIdx, 1, 1, DOK_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    } else {
      const nextRow = sh.getLastRow() + 1;
      if (sh.getMaxRows() < nextRow) sh.insertRowsAfter(sh.getMaxRows(), 10);
      const rng = sh.getRange(nextRow, 1, 1, DOK_HEADERS_.length);
      rng.setNumberFormat('@');
      rng.setValues([rowValues]);
    }
    return { success: true, id: id, jenis: jenis, kelasId: kId, updatedAt: nowIso };
  });
}

