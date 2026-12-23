param([string]$File, [int]$Lines = 400)
$name = [System.IO.Path]::GetFileNameWithoutExtension($File)
$ext  = [System.IO.Path]::GetExtension($File)
$all  = Get-Content $File -Encoding UTF8
$total = [math]::Ceiling($all.Count / $Lines)
New-Item -ItemType Directory -Force -Path parts | Out-Null
for ($i = 0; $i -lt $total; $i++) {
  $end = [math]::Min(($i + 1) * $Lines, $all.Count) - 1
  $chunk = $all[($i * $Lines)..$end]
  $out = "parts/" + $name + ("-{0:D2}" -f ($i + 1)) + $ext
  Set-Content -Path $out -Value $chunk -Encoding UTF8
}
"$File -> $total bagian (parts/$name-XX$ext)"
