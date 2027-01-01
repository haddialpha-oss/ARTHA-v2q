/**
 * DASHBOARD — statistik halaman utama ARTHA v.2
 * ════════════════════════════════════════════════════
 * LOG (3 entri terakhir)
 * v3.5 18-12-2026: Badge Kurikuler di sidebar.
 * v3.4.1 18-12-2026: Hydrate media di settings dashboard.
 * v3.2-fix 17-12-2026: Pemulihan getDashboardData() pasca refactor.
 * ════════════════════════════════════════════════════
 */
const STAMP_DASHBOARD = 'DASHBOARD v3.5 · 18-12-2026';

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
  const rombelList = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.ROMBEL));
  const muridList = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.MURID));
  const kurikulerList = _filterSekolahAktif_(readSheetObjects_(ss, SHEET_NAMES.KURIKULER));

  const settings = getSettingsMap_(ss);
  hydrateSettingsMedia_(settings);

  return {
    success: true,
    counts: {
      tahunAjaran: taList.length,
      rombel: rombelList.length,
      murid: muridList.filter(m => String(m.StatusMurid || 'Aktif') === 'Aktif').length,
      kurikuler: kurikulerList.length
    },
    settings: settings
  };
}
