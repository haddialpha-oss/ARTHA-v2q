Set-Location 'd:\APP ADM GURU 2025\ARTHA_V2q'
Write-Output '=== SemesterAktif usage (AngulaCore) ==='
Select-String -Path 'AngulaCore.gs' -Pattern 'SemesterAktif' | ForEach-Object { '{0}: {1}' -f $_.LineNumber, $_.Line.Trim() }
Write-Output '=== rombel find by semester in AngulaCore ==='
Select-String -Path 'AngulaCore.gs' -Pattern "\.semester ===" | ForEach-Object { '{0}: {1}' -f $_.LineNumber, $_.Line.Trim() }
Write-Output '=== getParalelContext + getMuridListMapped_ ==='
Get-Content AngulaCore.gs | Select-Object -Skip 518 -First 55
Write-Output '=== getParalelContext body ==='
Get-Content AngulaCore.gs | Select-Object -Skip 3920 -First 35
Write-Output '=== frontend rombel render pill semester region 04 ==='
Get-Content 04_ta_rombel.html | Select-Object -Skip 80 -First 40
Write-Output '=== modals rombel form region ==='
Get-Content modals.html | Select-Object -Skip 20 -First 30
