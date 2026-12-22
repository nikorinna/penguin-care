#!/usr/bin/env bash
# Runs every local check of this repository. Usage, from the repository root:
#   bash tools/run_all_tests.sh            # code, tests, labels, sprites (under a minute)
#   bash tools/run_all_tests.sh --promo    # also regenerates both launch kits and compares them with launch-kits/ (about 2 more minutes)
# Needs Node.js 22, Python 3 with Pillow, numpy and scipy, and for --promo ffmpeg. Exits non-zero on the first failure.
set -euo pipefail
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")/.."
T=source/tests; E=source/tests/en; L=build/legacy
step() { printf '\n== %s\n' "$1"; }

step "1. v10.2 rebuilds byte for byte from v10.1.2 and the reference sheet; the customizable edition from v10.2"
python3 tools/build_v10_2.py --check
python3 tools/build_customizable.py --check

step "2. The customizable edition with v10.2's activities (Spanish and English), for the v10.2 test suites"
node tools/configure.mjs $T/fixtures-v10.2-es.json $L/es > /dev/null
node tools/configure.mjs $T/fixtures-v10.2-en.json $L/en > /dev/null
echo "built $L/es and $L/en"

step "3. Spanish: button combinations, renders, streaks, upgrades from v10, behaviour identical to v10.2"
node $T/run.js $L/es/widget.js
node $T/render.js $L/es/widget.js
node $T/streak.test.js $L/es/widget.js
node $T/regression.test.js $L/es/widget.js source/history/v10/widget.js
node $T/equivalence.test.js source/history/v10.2/widget.js $L/es/widget.js

step "4. English: button combinations, renders, streaks, behaviour identical to the v10.2 English demo"
node $E/run.js $L/en/widget.js
node $E/render.js $L/en/widget.js
node $E/streak.test.js $L/en/widget.js
node $E/equivalence.test.js source/history/en-demo-v10.2/widget.js $L/en/widget.js

step "5. Customization: every example, all four stages, 10 sizes, rollover, streaks, labels and ids that change"
node $T/custom.test.js source/widget/widget.js

step "6. Label check: examples, known results of the widget checker, the shipped configuration"
node $T/labels.test.mjs
node tools/check-labels.mjs

step "7. Sprite PNGs decode exactly from source/widget/widget.js (rewrites assets/sprites/ with identical files)"
TMP=$(mktemp -d); cp -r assets/sprites "$TMP/before"
python3 tools/export_assets.py > /dev/null
python3 - "$TMP/before" <<'EOF'
import sys, glob, os
import numpy as np
from PIL import Image
bad = [f for f in glob.glob(sys.argv[1] + '/**/*.png', recursive=True)
       if not (np.array(Image.open(f).convert('RGBA')) == np.array(Image.open(os.path.join('assets/sprites', os.path.relpath(f, sys.argv[1]))).convert('RGBA'))).all()]
print('sprites identical' if not bad else 'DIFFERENT: %s' % bad); sys.exit(1 if bad else 0)
EOF

if [ "${1:-}" = "--promo" ]; then
  step "8. Launch kits regenerate identically from promo/ (images pixel for pixel, videos byte for byte)"
  OUT=$(mktemp -d)
  python3 promo/make_kit.py en "$OUT" > /dev/null
  python3 promo/make_kit.py es "$OUT" > /dev/null
  python3 - "$OUT" <<'EOF'
import sys, glob, os, filecmp
import numpy as np
from PIL import Image
out, bad, n = sys.argv[1], [], 0
for kit in ('english', 'spanish-items'):
    for f in glob.glob(f'{out}/{kit}/**/*', recursive=True):
        if os.path.isdir(f): continue
        ref = os.path.join('launch-kits', kit, os.path.relpath(f, f'{out}/{kit}')); n += 1
        if f.endswith(('.png', '.webp')): same = (np.array(Image.open(f).convert('RGBA')) == np.array(Image.open(ref).convert('RGBA'))).all()
        else: same = filecmp.cmp(f, ref, shallow=False)
        if not same: bad.append(ref)
print(f'{n} generated files compared; ' + ('all identical' if not bad else 'DIFFERENT: %s' % bad)); sys.exit(1 if bad else 0)
EOF
fi
printf '\nAll checks passed.\n'
