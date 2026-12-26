    data.matriks = hitungMatriksPengorganisasian(kelasId, tahunAjaran || String(data.settings.TahunAjaranAktif || ''));
  } catch (e) {
    data.matriks = null;
  }
  return data;
}

function kkNorm_(s) {
  return String(s == null ? '' : s).toLowerCase().trim().replace(/\s+/g, ' ');
}

/* ================= PENJADWALAN (M5.2 — port ANGULA) ================= */
function getPenjadwalanData() {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  return {
    success: true,
    settings: getSettingsMap_(ss),
    rombelList: getRombelList(),
    kurikulerItems: getKurikulerItemsMapped_(ss),
    mapelKelompok: getMapelKelompokLangsung_(ss),
    orgList: getPengorganisasianListMapped_(ss),
    jadwalList: getPenjadwalanListMapped_(ss)
  };
}

/** Upsert jadwal per (rombel + TA + semester + pola). */
function savePenjadwalan(payload) {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const headers = ['ID', 'KelasID', 'TahunAjaran', 'Semester', 'PolaJadwal', 'ConfigJson', 'GridJson', 'UpdatedAt'];
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.PENJADWALAN, headers);
    const list = getPenjadwalanListMapped_(ss);
    const kelasId = String(payload.kelasId || '').trim();
    const tahunAjaran = String(payload.tahunAjaran || '').trim();
    const semester = String(payload.semester || 'Ganjil').trim();
    const pola = String(payload.polaJadwal || 'POLA_1').trim();
    if (!kelasId) throw new Error('Rombel belum dipilih.');
    const idx = list.findIndex(x => x.kelasId === kelasId && x.tahunAjaran === tahunAjaran && x.semester === semester && x.polaJadwal === pola);
    const id = idx >= 0 ? list[idx].id : ('JDW-' + Date.now());
    const rowObj = {
      ID: id, KelasID: kelasId, TahunAjaran: tahunAjaran, Semester: semester, PolaJadwal: pola,
      ConfigJson: JSON.stringify(payload.config || {}),
      GridJson: JSON.stringify(payload.grid || {}),
      UpdatedAt: new Date().toISOString()
    };
    if (idx >= 0) sh.getRange(_findRowById_(sh, id), 1, 1, headers.length).setValues([headers.map(h => rowObj[h])]);
    else sh.appendRow(headers.map(h => rowObj[h]));
    return { success: true, id: id, jadwalList: getPenjadwalanListMapped_(ss) };
  });
}

/** Idempoten: hapus SEMUA baris Sumber=Sistem, lalu tulis ulang fresh. Aman diklik berulang. */
function isiUlangDatabaseMapelFresh() {
  return _withLock_(() => {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const sh = _getOrCreateSheet_(ss, SHEET_NAMES.MASTER_MAPEL, ['ID','NamaMapel','Kategori','Sumber']);
    const last = sh.getLastRow();
    if (last > 1) {
      const rows = sh.getRange(2, 1, last - 1, 4).getValues();
      for (let i = rows.length; i >= 1; i--) {
        if (String(rows[i - 1][3] || '').trim().toLowerCase() === 'sistem') sh.deleteRow(i + 1);
      }
    }
    const fresh = getDefaultMapelList_().map((nama, i) => {
      const isML  = /muatan lokal|keminangkabauan/i.test(nama);
      const isKtr = /kelompok keterampilan/i.test(nama);
      const isPem = /peminatan|kelompok mipa|kelompok ips|kelompok bahasa/i.test(nama);
      const isKhs = /program kebutuhan khusus|pengembangan (orientasi|komunikasi|diri)/i.test(nama);
      const kategori = isML ? 'Muatan Lokal' : isKtr ? 'Pilihan Keterampilan SLB' : isPem ? 'Peminatan SMA' : isKhs ? 'Kebutuhan Khusus' : 'Standar';
      return ['MP-FR-' + String(i + 1).padStart(3, '0'), String(nama).replace(/\s+/g, ' ').trim(), kategori, 'Sistem'];
    });
    if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);
    Logger.log('Selesai: ' + fresh.length + ' mapel fresh ditulis ke MasterMapel.');
    return fresh.length;
  });
}

/** Dibungkus dengan lock + kembalikan jumlah, aman dipanggil dari UI aplikasi (google.script.run = akun pengguna). */
function isiUlangDatabaseMapelDariApp() {
  return _withLock_(function() {
    isiUlangDatabaseMapelFresh();
    const ss = _getSpreadsheet_();
    const sh = ss.getSheetByName(SHEET_NAMES.MASTER_MAPEL);
    return { success: true, jumlah: sh ? Math.max(sh.getLastRow() - 1, 0) : 0 };
  });
}

/* ================= R3 PENILAIAN — MAPEL PER MURID ================= */

const NILAI_HEADERS_INTRA_ = [
  'ID', 'KelasID', 'TahunAjaran', 'Semester', 'MuridID', 'KurikulerID',
  'KKTP', 'NilaiTPJson', 'STS', 'SAS', 'DeskripsiTP', 'NilaiMapel', 'DeskripsiMapel', 'UpdatedAt'
];

function getNilaiIntraRows_(ss, kelasId, tahunAjaran, semester) {
  const rows = readSheetObjects_(ss, SHEET_NAMES.NILAI_INTRA, NILAI_HEADERS_INTRA_);
  const taN = _normStr_(tahunAjaran || '');
  const smN = _normStr_(semester || '');
  return rows.filter(r => {
    if (kelasId && String(r.KelasID || '') !== String(kelasId)) return false;
    if (taN && _normStr_(r.TahunAjaran || '') !== taN) return false;
    if (smN && _normStr_(r.Semester || '') !== smN) return false;
    return true;
  });
}

/** Baca kolom Kelompok LANGSUNG dari sheet Kurikuler (tidak bergantung mapper). */
function getMapelKelompokLangsung_(ss) {
  const out = [];
  try {
    const shK = ss.getSheetByName(SHEET_NAMES.KURIKULER);
    if (!shK || shK.getLastRow() < 2) return out;
    const hK = shK.getRange(1, 1, 1, shK.getLastColumn()).getValues()[0]
      .map(x => String(x == null ? '' : x).trim());
    const c = n => hK.indexOf(n);
    const iId = c('ID'), iNm = c('NamaKurikuler'), iKd = c('Kode'), iJn = c('Jenis'),
          iFl = c('Fase'), iTg = c('Tingkat'), iRb = c('RombelTerkait'), iKk = c('Kelompok');
    if (iId === -1 || iKk === -1) return out;
    shK.getRange(2, 1, shK.getLastRow() - 1, shK.getLastColumn()).getValues().forEach(r => {
      const kel = String(r[iKk] || '').trim().toUpperCase();
      if (!kel) return;
      out.push({
        id: String(r[iId] || ''), namaKurikuler: String(r[iNm] || ''), kode: String(r[iKd] || ''),
        jenis: String(r[iJn] || 'Intrakurikuler'), fase: String(r[iFl] || ''), tingkat: String(r[iTg] || ''),
        rombelTerkait: String(r[iRb] || ''), kelompok: kel
      });
    });
  } catch (e) {}
  return out;
}

/** Daftar mapel untuk rombel: reguler (Kurikuler) + khusus (dari baris nilai) + flag isPilihan. */
function getMapelTersediaUntukRombel(kelasId) {
  return _withLock_(function() {
    ensureSheetsInitialized_();
    const ss = _getSpreadsheet_();
    const rombelList = getRombelList();
    const rm = rombelList.find(r => r.id === kelasId);
    if (!rm) return { reguler: [], khusus: [], semua: [] };
    const kurikulerItems = getKurikulerItemsMapped_(ss, rombelList);
    const reguler = kurikulerItems.filter(it => {
      if (_normStr_(it.jenis) !== 'intrakurikuler') return false;
      const rt = _normStr_(it.rombelTerkait);
      const kelasNorm = _normStr_(rm.namaKelas);
      const idNorm = _normStr_(rm.id);
      const rombelOk = !it.rombelTerkait || rt.indexOf(kelasNorm) !== -1 || rt.indexOf(idNorm) !== -1;
      const tingkatOk = !it.tingkat || _normStr_(it.tingkat) === _normStr_(rm.tingkat);
      const faseOk = !it.fase || _normStr_(it.fase) === _normStr_(rm.fase);
      return rombelOk && (tingkatOk || faseOk);
    });
    const nilaiRows = getNilaiIntraRows_(ss, kelasId, '', '');
    const khususMap = {};
    nilaiRows.forEach(r => {
      if (String(r.KelasID || '') !== String(kelasId)) return;
      const kid = String(r.KurikulerID || '');
      if (!kid || reguler.some(m => m.id === kid)) return;
      if (!khususMap[kid]) {
        const found = kurikulerItems.find(m => m.id === kid);
        khususMap[kid] = found ? {
          id: found.id, namaKurikuler: found.namaKurikuler, kode: found.kode,
          jenis: found.jenis, alokasiIntra: found.alokasiIntra, alokasiKoku: found.alokasiKoku,
          kktp: found.kktp, rombelTerkait: found.rombelTerkait, isKhusus: true
        } : {
          id: kid, namaKurikuler: 'Mapel Khusus #' + kid.slice(-6),
          kode: '', jenis: 'Intrakurikuler', alokasiIntra: 0, alokasiKoku: 0,
          kktp: '', rombelTerkait: '', isKhusus: true
        };
      }
    });
    const khusus = Object.values(khususMap);
    const semua = reguler.concat(khusus).map(m => {
      const nama = _normStr_(m.namaKurikuler);
      const isPilihan = /agama|seni|keterampilan|muatan lokal|mulok|pilihan|khusus/i.test(nama);
      return Object.assign({}, m, { isPilihan: isPilihan });
    });
    return { reguler: reguler, khusus: khusus, semua: semua };
  });
}

/** Daftar mapel Intrakurikuler untuk satu FASE (Perencanaan fase-based, tanpa rombel). */
function getMapelTersediaUntukFase(fase) {
  ensureSheetsInitialized_();
  const ss = _getSpreadsheet_();
  const f = String(fase || '').trim().toUpperCase();
  const items = getKurikulerItemsMapped_(ss, getRombelList());
  const kelBy = {}; getMapelKelompokLangsung_(ss).forEach(k => { kelBy[k.id] = k.kelompok; });
  return items.filter(it => {
    if (_normStr_(it.jenis) !== 'intrakurikuler') return false;
    const itF = String(it.fase || '').trim().toUpperCase();
    return !f || !itF || itF === f;
  }).map(m => Object.assign({}, m, {
    kelompok: kelBy[m.id] || '',
    isPilihan: /agama|seni|keterampilan|muatan lokal|mulok|pilihan|khusus/i.test(String(m.namaKurikuler || ''))
  }));
}

/** Batch assign mapel ke semua murid aktif di rombel (baris baru hanya yang belum ada). */
