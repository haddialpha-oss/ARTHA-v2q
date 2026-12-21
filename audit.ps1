# audit.ps1 - konvensi: partial JS = 1 <script> + 1 </script>; Index.html = 0 script
$js = Get-ChildItem *.html | Where-Object { $_.Name -notin 'Index.html','styles.html','modals.html','modal-slot-jadwal.html' }
$fail = $false
foreach ($f in $js) {
  $c = Get-Content $f.FullName -Raw
  $o = ([regex]::Matches($c,'<script')).Count
  $x = ([regex]::Matches($c,'</script')).Count
  if ($o -ne 1 -or $x -ne 1) { "FAIL $($f.Name): <script>=$o </script>=$x (harus 1/1)"; $fail = $true }
}
$idx = Get-Content Index.html -Raw
if (([regex]::Matches($idx,'<script')).Count -ne 0) { "FAIL Index.html: masih ada <script> pembungkus - hapus, konvensi baru = partial self-contained"; $fail = $true }
if (-not $fail) { 'OK Audit bersih - aman clasp push' }
