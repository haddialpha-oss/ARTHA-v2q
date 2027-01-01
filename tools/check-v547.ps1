$ErrorActionPreference = 'Stop'
Set-Location 'd:\APP ADM GURU 2025\ARTHA_V2q'
New-Item -ItemType Directory -Path .tmp_check -Force | Out-Null
Copy-Item AngulaCore.gs .tmp_check\ac.js -Force
Copy-Item Code.gs .tmp_check\cd.js -Force
foreach ($f in @('04_ta_rombel.html','00_helpers.html','01_state.html','modals.html','Index.html')) {
  $c = Get-Content $f -Raw
  $js = [regex]::Match($c, '(?s)<script>(.*)</script>').Groups[1].Value
  $out = Join-Path (Get-Location) ('.tmp_check\' + ($f -replace '\.html$', '.js'))
  [IO.File]::WriteAllText($out, $js)
}
Get-ChildItem .tmp_check | ForEach-Object {
  node --check $_.FullName
  if ($LASTEXITCODE -eq 0) { Write-Output ($_.Name + ' OK') } else { Write-Output ($_.Name + ' FAIL') }
}
Start-Sleep -Milliseconds 800
Remove-Item .tmp_check -Recurse -Force -ErrorAction SilentlyContinue
