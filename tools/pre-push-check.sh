#!/usr/bin/env bash
# Pre-push verification gate for ARTHA v.2 partial architecture.
set -u

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
TMP_JS="$ROOT/artha_check.js"
trap 'rm -f "$TMP_JS"' EXIT

FAIL=0
PY_CMD=()
if command -v python3 >/dev/null 2>&1 && python3 -c "import sys" >/dev/null 2>&1; then
  PY_CMD=(python3)
elif command -v python >/dev/null 2>&1 && python -c "import sys" >/dev/null 2>&1; then
  PY_CMD=(python)
elif command -v py >/dev/null 2>&1 && py -3 -c "import sys" >/dev/null 2>&1; then
  PY_CMD=(py -3)
else
  echo "Python not found (need python3, python, or py -3)"
  exit 1
fi
command -v node >/dev/null 2>&1 || { echo "node not found"; exit 1; }

JS_PARTIALS=(
  00_helpers 01_state 02_dashboard 03_profil 04_ta_rombel 05_murid
  06_kurikuler 07_kelengkapan 08_pengorganisasian 09_penjadwalan
  10_presensi 11_kaih 12_jurnal 90_boot
)
HTML_PARTIALS=(styles modals modal-slot-jadwal)

echo "== 1) UTF-8 =="
"${PY_CMD[@]}" - <<'PY' || FAIL=1
import glob, sys
bad = []
for pattern in ('**/*.html', '**/*.gs'):
    for p in glob.glob(pattern, recursive=True):
        if '/node_modules/' in p or p.startswith('node_modules/'):
            continue
        if '/REFERENSI_ARTHA/' in p or p.startswith('REFERENSI_ARTHA/'):
            continue
        try:
            open(p, 'rb').read().decode('utf-8')
        except UnicodeDecodeError as e:
            bad.append((p, e.start))
if bad:
    print('encoding INVALID:', bad)
    sys.exit(1)
print('encoding OK')
PY

echo "== 2) JS partial parse =="
for n in "${JS_PARTIALS[@]}"; do
  f="frontend/$n.html"
  ARTHA_CHECK_JS="$TMP_JS" "${PY_CMD[@]}" -c 'import os,re,sys; t=open(sys.argv[1],encoding="utf-8").read(); m=re.search(r"<script[^>]*>(.*)</script>", t, re.S); open(os.environ["ARTHA_CHECK_JS"],"w",encoding="utf-8").write(m.group(1) if m else t)' "$f" || { echo "EXTRACT FAIL: $f"; FAIL=1; continue; }
  node --check "$TMP_JS" || { echo "PARSE FAIL: $f"; FAIL=1; }
done

echo "== 3) script wrappers =="
for n in "${JS_PARTIALS[@]}"; do
  f="frontend/$n.html"
  opens=$(grep -c '<script' "$f" || true)
  closes=$(grep -c '</script>' "$f" || true)
  if [ "$opens" -ne 1 ] || [ "$closes" -ne 1 ]; then
    echo "SCRIPT WRAPPER: $f ($opens open/$closes close)"
    FAIL=1
  fi
done
for n in "${HTML_PARTIALS[@]}"; do
  f="frontend/$n.html"
  closes=$(grep -c '</script>' "$f" || true)
  if [ "$closes" -ne 0 ]; then
    echo "STRAY CLOSE TAG: $f ($closes)"
    FAIL=1
  fi
done

echo "== 4) root mirrors =="
for f in backend/*.gs; do
  b=$(basename "$f")
  cmp -s "$f" "$b" || { echo "DRIFT: $b"; FAIL=1; }
done
cmp -s frontend/Index.html Index.html || { echo "DRIFT: Index.html"; FAIL=1; }
for f in frontend/*.html; do
  b=$(basename "$f")
  [ "$b" = "Index.html" ] && continue
  cmp -s "$f" "$b" || { echo "DRIFT: $b"; FAIL=1; }
done

echo "== 5) Index/Code.gs guards =="
if grep -qE '<\?=[^!]' Index.html; then echo "ESCAPED INCLUDE: Index.html"; FAIL=1; fi
if grep -q 'includeRaw' Index.html backend/Code.gs; then echo "includeRaw remains"; FAIL=1; fi
if grep -q '</script>' Index.html; then echo "STRAY </script>: Index.html"; FAIL=1; fi
if [ "$(grep -c 'function include(' backend/Code.gs)" -ne 1 ]; then echo "CODE INCLUDE COUNT"; FAIL=1; fi

if [ "$FAIL" -ne 0 ]; then
  echo "PRE-PUSH CHECK: FAIL"
  exit 1
fi
echo "PRE-PUSH CHECK: PASS"
