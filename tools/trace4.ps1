Set-Location 'd:\APP ADM GURU 2025\ARTHA_V2q'
$names = 'NILAI_INTRA','MAPEL_MURID','JURNAL','PRESENSI','PENJADWALAN','TP_INTRA','NILAI_KOKU','NILAI_EKSKUL','ROMBEL','MURID'
foreach ($n in $names) {
  $hits = Select-String -Path 'AngulaCore.gs','Code.gs','WisnuLib.gs','Dashboard.gs' -Pattern ("SHEET_NAMES." + $n) -List
  $first = $hits | Select-Object -First 1
  if ($first) { Write-Output ($n + ' -> OK ' + $first.Filename + ':' + $first.LineNumber) }
  else { Select-String -Path '*.gs' -Pattern $n -List | ForEach-Object { Write-Output ($n + ' ?? ' + $_.Filename + ':' + $_.LineNumber + ' ' + $_.Line.Trim()) } }
}
Write-Output '=== SHEET_NAMES definition ==='
Select-String -Path '*.gs' -Pattern 'SHEET_NAMES\s*=' | ForEach-Object { '{0}:{1}: {2}' -f $_.Filename, $_.LineNumber, $_.Line.Trim() }
