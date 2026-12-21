# fix-encoding.ps1 - pulihkan UTF-8 yang ter-double-encode (CP1252), tulis ulang tanpa BOM
$cp1252 = [System.Text.Encoding]::GetEncoding(1252)
$utf8   = New-Object System.Text.UTF8Encoding($false)

function mojeBytes([int[]]$bytes) { $cp1252.GetString([byte[]]$bytes) }
function mojeCp([int[]]$cps) { -join ($cps | ForEach-Object { [string][char]$_ }) }
function emoji($cp) { [char]::ConvertFromUtf32($cp) }

# pasangan: [mojibake] => [karakter asli]
# byte di bawah adalah UTF-8 original; mojeBytes menerjemahkannya ke karakter mojibake CP1252.
$pairs = @(
  @{ From = (mojeBytes @(0xE2,0x80,0xA2)); To = [string][char]0x2022 },   # •
  @{ From = (mojeBytes @(0xE2,0x80,0x93)); To = [string][char]0x2013 },   # –
  @{ From = (mojeBytes @(0xE2,0x80,0x94)); To = [string][char]0x2014 },   # —
  @{ From = (mojeBytes @(0xE2,0x80,0x9C)); To = [string][char]0x201C },   # “
  @{ From = (mojeBytes @(0xE2,0x80,0x9D)); To = [string][char]0x201D },   # ”
  @{ From = (mojeBytes @(0xE2,0x80,0x99)); To = [string][char]0x2019 },   # '
  @{ From = (mojeBytes @(0xE2,0x80,0xA6)); To = [string][char]0x2026 },   # …
  @{ From = (mojeBytes @(0xE2,0x9C,0x93)); To = [string][char]0x2713 },     # ✓
  @{ From = (mojeBytes @(0xE2,0x9C,0xA2)); To = [string][char]0x2715 },     # ✕
  @{ From = (mojeBytes @(0xE2,0x86,0x92)); To = [string][char]0x2192 },     # →
  @{ From = (mojeBytes @(0xE2,0x86,0x90)); To = [string][char]0x2190 },     # ←
  @{ From = (mojeBytes @(0xC3,0x97));       To = [string][char]0x00D7 },    # ×
  @{ From = (mojeCp @(0xC2,0xB7));           To = [string][char]0x00B7 },    # ·
  @{ From = (mojeCp @(0xE2,0x9D,0x152));     To = [string][char]0x274C },    # ❌ (varian rusak)
  @{ From = (mojeBytes @(0xE2,0x88,0x92));  To = [string][char]0x2212 },    # −
  @{ From = (mojeBytes @(0xE2,0x9A,0xA0));  To = [string][char]0x26A0 },    # ⚠
  @{ From = (mojeBytes @(0xE2,0x9C,0x94));  To = [string][char]0x2714 },    # ✔
  @{ From = (mojeBytes @(0xE2,0x9D,0xA8));  To = [string][char]0x274C },    # ❌
  @{ From = (mojeBytes @(0xF0,0x9F,0x8E,0xA8)); To = (emoji 0x1F3A8) },    # 🎨
  @{ From = (mojeBytes @(0xF0,0x9F,0x94,0x92)); To = (emoji 0x1F512) },    # 🔒
  @{ From = (mojeBytes @(0xEF,0x8F,0x8F));   To = [string]::Empty }         # sisa jejak encoding
)

$files = Get-ChildItem -Path . -Recurse -File -Include *.html,*.gs
foreach ($f in $files) {
  $bytes = [System.IO.File]::ReadAllBytes($f.FullName)
  $txt = $utf8.GetString($bytes)
  $orig = $txt
  foreach ($p in $pairs) {
    $from = [string]$p['From']
    $to = [string]$p['To']
    if ($null -eq $from) { continue }
    $txt = $txt.Replace($from, $to)
  }
  if ($txt -ne $orig) {
    [System.IO.File]::WriteAllText($f.FullName, $txt, $utf8)
    "DIPULIHKAN: $($f.FullName)"
  }
}

'=== Sisa mojibake (harus kosong) ==='
$parts = @()
foreach ($p in $pairs) {
  $from = [string]$p['From']
  if ($from) { $parts += [regex]::Escape($from) }
}
$pattern = $parts -join '|'
$hits = Get-ChildItem -Path . -Recurse -File -Include *.html,*.gs |
  Select-String -Pattern $pattern
if ($hits) { $hits | ForEach-Object { '{0} L{1}' -f $_.Filename, $_.LineNumber } } else { '(kosong)' }