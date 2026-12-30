# split-parts.ps1 - pecahan file > N baris agar mudah dibaca per bagian (mis. oleh AI lewat raw GitHub).
# GENERATED - jangan edit isi parts/ secara manual; edit file root lalu regenerate.
#
# Pemakaian:
#   powershell -ExecutionPolicy Bypass -File tools/split-parts.ps1
#       -> regenerate seluruh parts/ dari file root (*.gs, *.html) yang barisnya > 400.
#   powershell -ExecutionPolicy Bypass -File tools/split-parts.ps1 -File AngulaCore.gs -Lines 400
#       -> pecah satu file saja (bagian lamanya diganti).
param([string]$File = '', [int]$Lines = 400)

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$utf8 = New-Object System.Text.UTF8Encoding($false)
$partsDir = Join-Path $root 'parts'
if (-not (Test-Path $partsDir)) { New-Item -ItemType Directory -Path $partsDir | Out-Null }

function Split-One([string]$path, [int]$linesPerPart) {
  $name = [System.IO.Path]::GetFileNameWithoutExtension($path)
  $ext  = [System.IO.Path]::GetExtension($path)
  $text = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
  if ($text.Length -gt 0 -and $text[0] -eq [char]0xFEFF) { $text = $text.Substring(1) }
  $all = $text -split "\r?\n"
  if ($all.Length -gt 0 -and $all[-1] -eq '') { $all = $all[0..($all.Length - 2)] }
  $total = [int][math]::Ceiling($all.Length / $linesPerPart)
  for ($i = 0; $i -lt $total; $i++) {
    $start = $i * $linesPerPart
    $end = [math]::Min($start + $linesPerPart, $all.Length) - 1
    $chunk = $all[$start..$end]
    $out = Join-Path $partsDir ($name + ("-{0:D2}" -f ($i + 1)) + $ext)
    [System.IO.File]::WriteAllText($out, (($chunk -join "`n") + "`n"), $utf8)
  }
  return [pscustomobject]@{ File = $name + $ext; Lines = $all.Length; Parts = $total }
}

function Write-PartsReadme([object[]]$rows) {
  $md = @()
  $md += '# parts/ - GENERATED'
  $md += ''
  $md += 'Folder ini berisi pecahan file root (> ' + $Lines + ' baris) agar mudah dibaca per bagian.'
  $md += 'JANGAN edit manual - perubahan akan hilang saat regenerasi.'
  $md += ''
  $md += 'Regenerate dari root:'
  $md += ''
  $md += '    powershell -ExecutionPolicy Bypass -File tools/split-parts.ps1'
  $md += ''
  $md += 'Daftar bagian:'
  $md += ''
  foreach ($r in ($rows | Sort-Object File)) {
    $md += ('- `' + $r.File + '` (' + $r.Lines + ' baris) -> ' + $r.Parts + ' bagian')
  }
  [System.IO.File]::WriteAllText((Join-Path $partsDir 'README.md'), (($md -join "`n") + "`n"), $utf8)
}

$rows = @()
if ($File) {
  if (-not (Test-Path $File)) { Write-Error "File tidak ditemukan: $File"; exit 1 }
  $name = [System.IO.Path]::GetFileNameWithoutExtension($File)
  $ext  = [System.IO.Path]::GetExtension($File)
  Get-ChildItem $partsDir -File | Where-Object { $_.Name -match ('^' + [regex]::Escape($name) + '-\d{2}' + [regex]::Escape($ext) + '$') } | Remove-Item -Force
  $r = Split-One $File $Lines
  $rows += $r
  Write-Output ("{0} ({1} baris) -> {2} bagian" -f $r.File, $r.Lines, $r.Parts)
} else {
  Get-ChildItem $partsDir -File | Remove-Item -Force
  $sources = Get-ChildItem $root -File | Where-Object { $_.Extension -in '.gs', '.html' }
  foreach ($f in ($sources | Sort-Object Name)) {
    $lineCount = ([System.IO.File]::ReadAllLines($f.FullName, [System.Text.Encoding]::UTF8)).Length
    if ($lineCount -gt $Lines) {
      $r = Split-One $f.FullName $Lines
      $rows += $r
      Write-Output ("{0} ({1} baris) -> {2} bagian" -f $r.File, $r.Lines, $r.Parts)
    }
  }
  Write-PartsReadme $rows
  Write-Output 'parts/ berhasil diregenerasi.'
}
