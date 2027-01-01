Set-Location 'd:\APP ADM GURU 2025\ARTHA_V2q'
Write-Output '=== .gs: rombelList lookup by TA + semester ==='
Select-String -Path '*.gs' -Pattern 'tahunAjaran' | Where-Object { $_.Filename -eq 'AngulaCore.gs' -and $_.Line -match 'semester' } |
  ForEach-Object { '{0}:{1}: {2}' -f $_.Filename, $_.LineNumber, $_.Line.Trim() }
Write-Output '=== .gs: SemesterAktif usage ==='
Select-String -Path 'AngulaCore.gs','Dashboard.gs' -Pattern 'SemesterAktif' |
  ForEach-Object { '{0}:{1}: {2}' -f $_.Filename, $_.LineNumber, $_.Line.Trim() }
Write-Output '=== .gs: ensureSheetsInitialized_ Rombel seeding region ==='
Get-Content AngulaCore.gs | Select-Object -Skip 890 -First 40
Write-Output '=== .gs: migrasi rombel region 1040-1120 ==='
Get-Content AngulaCore.gs | Select-Object -Skip 1040 -First 80
