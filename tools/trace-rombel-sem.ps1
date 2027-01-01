Set-Location 'd:\APP ADM GURU 2025\ARTHA_V2q'
Write-Output '=== .gs: rombel + semester ==='
Select-String -Path '*.gs' -Pattern 'rombel' | Where-Object { $_.Line -match 'emester' } |
  ForEach-Object { '{0}:{1}: {2}' -f $_.Filename, $_.LineNumber, $_.Line.Trim() }
Write-Output '=== .gs: getRombelList/Semester sheets rombel filter ==='
Select-String -Path '*.gs' -Pattern 'SHEET_NAMES.ROMBEL' | ForEach-Object { '{0}:{1}: {2}' -f $_.Filename, $_.LineNumber, $_.Line.Trim() }
Write-Output '=== .html: rombel.semester / rm.semester ==='
Select-String -Path '*.html' -Pattern '(r|rm|x)\.semester' | Where-Object { $_.Filename -notmatch 'parts|frontend|backend' } |
  ForEach-Object { '{0}:{1}: {2}' -f $_.Filename, $_.LineNumber, $_.Line.Trim() }
