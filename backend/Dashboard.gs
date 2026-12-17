/**
 * DASHBOARD — statistik halaman utama ARTHA v.2
 *
 * ════════════════════════════════════════════════════════════
 * LOG KEGIATAN
 * ═════════════════════════════════════════════════════════════
 * v3.4 (18/12/2026) M3.4: Tambah badge Kurikuler di sidebar
 * v3.2-fix (17/12/2026): PEMULIHAN getDashboardData() — fungsi ini
 *        hilang saat refactor M2.3 (pecah file), menyebabkan error
 *        "getDashboardData is not a function" di Console.
 *        Versi ini juga mengirim `settings` untuk widget
 *        Kelengkapan Profil + NPSN + role di sidebar.
 * ════════════════════════════════════════════════════════════
 */
const STAMP_DASHBOARD = 'DASHBOARD v3.4 · 18-12-2026';

function getDashboardData() {
  try {
    ensureSheetsInitialized_();
  } catch (e) {
    if (String(e && e.message).indexOf('WORKSPACE_BELUM_SIAP') !== -1) {
      return { success: false, needSetup: true };
    }
    throw e;
  }
  const ss = _getSpreadsheet_();
  const taList = readSheetObjects_(ss, SHEET_NAMES.TAHUN_AJARAN);
  const rombelList = readSheetObjects_(ss, SHEET_NAMES.ROMBEL);
  const muridList = readSheetObjects_(ss, SHEET_NAMES.MURID);
  const kurikulerList = readSheetObjects_(ss, SHEET_NAMES.KURIKULER);

  return {
    success: true,
    counts: {
      tahunAjaran: taList.length,
      rombel: rombelList.length,
      murid: muridList.filter(m => String(m.StatusMurid || 'Aktif') === 'Aktif').length,
      kurikuler: kurikulerList.length
    },
    settings: getSettingsMap_(ss)
  };
}
