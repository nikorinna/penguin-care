"""Rebuilds v10.2 from v10.1.2, byte for byte. Written for this package (not part of the widget).

    python3 tools/build_v10_2.py                   # writes build/v10.2/widget.js and build/v10.2-en-demo/widget.js
    python3 tools/build_v10_2.py --check           # also compares them with source/history/v10.2 and en-demo-v10.2

Two changes, nothing else:
1. Refined 96 px contour. For each penguin pose, the outer outline follows a gently smoothed version of the reference
   sheet's contour (Gaussian, 0.7 sprite px), and outline pixels on a stair's outer corner that the smooth contour only
   partly covers get a new palette slot: a darker body purple by day, the outline colour itself by night (`night`).
   The face box, accessories, interior pixels and the igloo are never touched.
2. Fish button icons: within each drawn path (groups of 36 runs, as before), runs that repeat on the next row merge
   into one taller block. Each path covers exactly the same area with fewer steps.
Needs: Python 3 with numpy, scipy and Pillow; Node.js (to read the object literals out of widget.js)."""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sys.path.insert(0, os.path.join(ROOT, 'source', 'sprite-pipeline'))
from lib import clean  # reads assets/reference/reference-sheet.png

CH = '0123456789abcdefghijklmnopqrstuvwxyz' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
CROPS = {'0': ((100, 95, 470, 490, 60), 0.24), '1': ((520, 90, 900, 490, 40), 0.24),
         '2': ((60, 520, 500, 940, 60), 0.24), '3': ((520, 515, 905, 930, 60), 0.24)}   # same as the 96 px sprites
SIG = 0.7

def literals(path):
    js = r'''const fs=require("fs");const src=fs.readFileSync(process.argv[1],"utf8");
const grab=n=>{const i=src.indexOf("const "+n+" = ");let j=src.indexOf("{",i),d=0,k=j;for(;k<src.length;k++){if(src[k]=="{")d++;else if(src[k]=="}"){d--;if(!d)break;}}return eval("("+src.slice(j,k+1)+")")};
console.log(JSON.stringify({SPR:grab("SPR"),FACE:grab("FACE")}))'''
    return json.loads(subprocess.run(['node', '-e', js, path], capture_output=True, text=True, check=True).stdout)
def dec(sp):
    g = []
    for row in [r for r in sp['rows'].split('|') if r]:
        r = []
        for i in range(0, len(row), 2): r += [-1 if row[i] == '-' else CH.index(row[i])] * (CH.index(row[i + 1]) + 1)
        g.append(r)
    return g
def enc(g):
    rows = []
    for r in g:
        s = ''; x = 0
        while x < len(r):
            v = r[x]; e = x
            while e < len(r) and r[e] == v and e - x < 62: e += 1
            s += ('-' if v < 0 else CH[v]) + CH[e - x - 1]; x = e
        rows.append(s)
    return '|'.join(rows) + '|'
def coverage(p, sig=0.0):
    (c, sc) = CROPS[p]; img = clean(*c); w, h = max(1, round(img.width * sc)), max(1, round(img.height * sc)); ox, oy = (96 - w) // 2, 96 - h - 2
    a = Image.fromarray((np.array(img)[..., 3] >= 128).astype(np.uint8) * 255, 'L').resize((8 * w, 8 * h), Image.BOX)
    hi = np.zeros((768, 768)); hi[8 * oy:8 * oy + 8 * h, 8 * ox:8 * ox + 8 * w] = np.array(a) / 255
    if sig > 0: hi = ndimage.gaussian_filter(hi, sig * 8)
    return hi.reshape(96, 8, 96, 8).mean(axis=(1, 3))
def lum(h): r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return 0.2126 * r + 0.7152 * g + 0.0722 * b

def refine(D, p):
    spr = D['SPR']['pose' + p]; pal = spr['pal'].split(); L = np.array([lum(h) for h in pal])
    g = np.array([r + [-1] * (96 - len(r)) for r in dec(spr)]); face = D['FACE'][p]; fd = dec(face)
    fx0, fy0 = face['x'], face['y']; fx1 = fx0 + max(len(r) for r in fd); fy1 = fy0 + len(fd)
    fb = np.zeros((96, 96), bool); fb[fy0 // 2 - 1:(fy1 + 1) // 2 + 1, fx0 // 2 - 1:(fx1 + 1) // 2 + 1] = True   # face box, kept
    scov = coverage(p, SIG); op = g >= 0
    lab, n = ndimage.label(op); sz = ndimage.sum(op, lab, range(1, n + 1)); body = lab == (np.argmax(sz) + 1); acc = op & ~body
    guard = fb | ndimage.binary_dilation(acc, iterations=2)                                                    # accessories, kept
    isdark = lambda G: np.where(G >= 0, L[np.clip(G, 0, None)] < 0.17, False)                                   # the outline purples
    OUT = int(np.argmin(np.where(L < 0.17, -np.bincount(g[op], minlength=len(pal)), 1e9)))
    mids = sorted([i for i in range(len(pal)) if 0.2 <= L[i] <= 0.32 and int(pal[i][4:], 16) > int(pal[i][2:4], 16) and int(pal[i][4:], 16) >= int(pal[i][:2], 16)], key=lambda i: L[i])
    MID = mids[0]
    g2 = g.copy(); bz = ndimage.binary_dilation(body, iterations=2) & ~guard
    removed = op & body & isdark(g) & ndimage.binary_dilation(~op) & bz & (scov < 0.5)
    add = (~op) & bz & ndimage.binary_dilation(isdark(g)) & (scov >= 0.5) & ndimage.binary_dilation(body)
    g2[removed] = -1; g2[add] = OUT
    op2 = g2 >= 0; exposed = op2 & op & ~isdark(g2) & ndimage.binary_dilation(removed) & ndimage.binary_dilation(~op2) & bz
    g2[exposed] = OUT                                                                                            # keep the outline closed
    op2 = g2 >= 0; e2 = op2 & ndimage.binary_dilation(~op2) & bz & isdark(g2)
    h = np.zeros_like(e2); v = np.zeros_like(e2); h[:, 1:] |= op2[:, :-1]; h[:, :-1] |= op2[:, 1:]; v[1:] |= op2[:-1]; v[:-1] |= op2[1:]
    soft = e2 & (scov < 0.62) & h & v                                                                            # stair corners
    g2[soft] = len(pal)
    return g2, pal[MID], pal[OUT]

FISH_NEW = '''const fishChunks = ch => {
  const runs = [];
  FISH.forEach((row, j) => {
    let i = 0;
    while (i < row.length) {
      if (row[i] !== ch) { i++; continue; }
      const s = i;
      while (i < row.length && row[i] === ch) i++;
      runs.push([s, i, j]);
    }
  });
  // The same groups of 36 runs as before (each group is one drawn path), but inside a group a run that repeats on
  // the next row grows into one taller block: each path covers exactly the same area with fewer steps.
  const out = [];
  for (let g = 0; g < runs.length; g += 36) {
    const open = new Map(), segs = [], put = ([s, e, j0, j1]) => segs.push(`M${(7.5 + s).toFixed(2)} ${(12.5 + j0).toFixed(2)}h${((e - s) + 0.05).toFixed(2)}v${((j1 - j0) + 0.05).toFixed(2)}h-${((e - s) + 0.05).toFixed(2)}z`);
    for (const [s, e, j] of runs.slice(g, g + 36)) {
      const k = s + "," + e, o = open.get(k);
      if (o && o[3] === j) o[3] = j + 1; else { if (o) put(o); open.set(k, [s, e, j, j + 1]); }
    }
    open.forEach(put);
    out.push(segs.join(""));
  }
  return out;
};'''
PAL_OLD = 'const pal = sp.pal.split(" ").map((h, i) => (cold && COLD[i]) || "#" + h);'
PAL_NEW = ('// Softened outline pixels: a body purple by day, the outline colour itself by night (where the outline already blends into the ground).\n'
           '  const pal = sp.pal.split(" ").map((h, i) => (cold && COLD[i]) || (sp.night && sp.night[i] ? ColorProvider("#" + h, "#" + sp.night[i]) : "#" + h));')

def build(src, dst, en=False):
    s = open(src, encoding='utf8').read(); D = literals(src)
    i = s.index('const SPR = {'); j = s.index('\n};', i) + 3; spr = s[i:j]
    for p in '0123':
        g2, mid, out = refine(D, p)
        m = re.search(r'pose' + p + r': \{\s*pal: "([^"]+)",\s*rows: \[(.*?)\]\.join\(""\)', spr, re.S)
        rows = enc(g2); chunks = [rows[k:k + 900] for k in range(0, len(rows), 900)]
        spr = (spr[:m.start()] + 'pose' + p + ': {\n    pal: "' + m.group(1) + ' ' + mid + '",\n    night: { ' + str(len(m.group(1).split())) + ': "' + out + '" },\n    rows: [\n'
               + ',\n'.join('      "' + c + '"' for c in chunks) + '\n    ].join("")' + spr[m.end():])
    s = s[:i] + spr + s[j:]
    assert s.count(PAL_OLD) == 1; s = s.replace(PAL_OLD, PAL_NEW)
    a = s.index('const fishChunks = ch => {'); b = s.index('};', a) + 2; s = s[:a] + FISH_NEW + s[b:]
    s = s.replace('(sprites de 96 x 96, cara a 192)', '(sprites de 96 x 96, cara a 192; v10.2: contorno refinado)', 1)
    if en: s = s.replace('translation of the v10.1.2 public edition', 'translation of the v10.2 public edition', 1)
    os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'w', encoding='utf8').write(s); return dst

if __name__ == '__main__':
    H = os.path.join(ROOT, 'source', 'history'); B = os.path.join(ROOT, 'build')
    pairs = [(build(os.path.join(H, 'v10.1.2', 'widget.js'), os.path.join(B, 'v10.2', 'widget.js')), os.path.join(H, 'v10.2', 'widget.js')),
             (build(os.path.join(H, 'en-demo-v10.1.2', 'widget.js'), os.path.join(B, 'v10.2-en-demo', 'widget.js'), en=True), os.path.join(H, 'en-demo-v10.2', 'widget.js'))]
    ok = True
    for built, shipped in pairs:
        same = open(built, 'rb').read() == open(shipped, 'rb').read(); ok &= same
        print(os.path.relpath(built, ROOT), 'identical to' if same else 'DIFFERS from', os.path.relpath(shipped, ROOT))
    if '--check' in sys.argv and not ok: sys.exit(1)
