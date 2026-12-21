# fix-encoding.ps1 - pulihkan karakter UTF-8 yang ter-double-encode, lalu tulis ulang UTF-8 (no BOM)
$utf8 = New-Object System.Text.UTF8Encoding($false)

# helper: gabungkan char code jadi string
function moje($a,$b,$c) { [string][char]$a + [string][char]$b + [string][char]$c }

# pasangan: [mojibake] => [karakter asli]
$pairs = @()
$pairs += ,@((moje 0xE2 0x20AC 0xA2), [string][char]0x2022)   # •
$pairs += ,@((moje 0xE2 0x20AC 0x93), [string][char]0x2013)   # –
$pairs += ,@((moje 0xE2 0x20AC 0x94), [string][char]0x2014)   # —
$pairs += ,@((moje 0xE2 0x20AC 0x9C), [string][char]0x201C)   # "
$pairs += ,@((moje 0xE2 0x20AC 0x9D), [string][char]0x201D)   # "
$pairs += ,@((moje 0xE2 0x20AC 0x99), [string][char]0x2019)   # '
$pairs += ,@((moje 0xE2 0x20AC 0xA6), [string][char]0x2026)   # …
$pairs += ,@((moje 0xE2 0x9C 0x93),  [string][char]0x2713)    # ✓
$pairs += ,@((moje 0xE2 0x9C 0xA2),  [string][char]0x2715)    # ✕

Get-ChildItem *.html,*.gs | ForEach-Object {
  $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
  $txt = $utf8.GetString($bytes)
  $orig = $txt
  foreach ($p in $pairs) { $txt = $txt.Replace($p[0], $p[1]) }
  if ($txt -ne $orig) {
    [System.IO.File]::WriteAllText($_.FullName, $txt, $utf8)
    "DIPULIHKAN: $($_.Name)"
  }
}

'=== Sisa mojibake (harus kosong) ==='
$mojeChars = @()
$mojeChars += moje 0xE2 0x20AC 0xA2
$mojeChars += moje 0xE2 0x20AC 0x93
$mojeChars += moje 0xE2 0x20AC 0x94
$mojeChars += moje 0xE2 0x20AC 0x9C
$mojeChars += moje 0xE2 0x20AC 0x9D
$mojeChars += moje 0xE2 0x20AC 0x99
$mojeChars += moje 0xE2 0x20AC 0xA6
$mojeChars += moje 0xE2 0x9C 0x93
$mojeChars += moje 0xE2 0x9C 0xA2
$mojePattern = '[' + ($mojeChars -join '') + ']'
Get-ChildItem *.html,*.gs | ForEach-Object {
  Select-String -Path $_.FullName -Pattern $mojePattern -SimpleMatch:$false
} | ForEach-Object { '{0} L{1}' -f $_.Filename, $_.LineNumber }
