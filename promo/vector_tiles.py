"""Widget pictures straight from the widget runtime's vector output, rasterized once at the density each layout needs.

Why: the checker's PNG sheets are rasterized at 2 px/dp (Large, Tall) and 3 px/dp (Small, Wide). Resizing those PNGs by a
non-whole factor resamples pixel art that is already anti-aliased, so some sprite pixels stay crisp while their
neighbours smear; the face, drawn at twice the body's resolution, suffers first. Here each widget is rasterized once,
from the same vector drawing, at the exact size it is shown. For the penguin's own layouts we also pick densities at
which one face pixel is a whole number of screen pixels and the sprite grid starts on a pixel boundary, as a sharp phone
screen would show it. Nothing in the drawing is changed: the SVG is the checker's own, only its viewport is set.
Needs rsvg-convert (librsvg). To refresh promo/svg, run the widget checker with tools/keep-svg first on PATH
(see promo/README.md)."""
import os, re, subprocess, tempfile
from collections import Counter
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SVG = os.path.join(HERE, 'svg') + '/'   # promo/svg/<lang>/<state>/sheet-N.svg and promo/svg/examples/<name>/sheet-1.svg
SHEETS = {'sheet-1': ['small', 'wide', 'tall', 'large'], 'sheet-4': ['small-dark', 'large-dark']}
# Penguin size p in dp at the usual cell of each layout (widget.js, render()); the sprite grid step is p / 96 dp.
PEN_DP = {'small': 67, 'wide': 149, 'tall': 83, 'large': 169}

def segments(path):
    s = open(path, encoding='utf8').read(); st = [m.start() for m in re.finditer(r'<svg x=', s)]
    return [s[a:(st[i + 1] if i + 1 < len(st) else s.rindex('</svg>'))] for i, a in enumerate(st)]

def source(folder, name):
    for sheet, names in SHEETS.items():
        if name in names:
            seg = segments(f'{SVG}{folder}/{sheet}.svg')[names.index(name)]
            w, h = map(float, re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', seg).group(1, 2))
            return seg, w, h
    raise KeyError(name)

def phase(seg, step):
    """Where the sprite grid sits, modulo half a sprite pixel (one face pixel): the most common offset of path starts."""
    half = step / 2; xs, ys = Counter(), Counter()
    for x, y in re.findall(r'M(-?[\d.]+) (-?[\d.]+)', seg):
        xs[round(float(x) % half, 2) % round(half, 2)] += 1; ys[round(float(y) % half, 2) % round(half, 2)] += 1
    return xs.most_common(1)[0][0], ys.most_common(1)[0][0]

def face_density(name, n):
    """Density (px per dp) at which one face pixel of this layout's penguin is exactly n screen pixels."""
    return 192 * n / PEN_DP[name.split('-')[0]]

def render(folder, name, d, align=True):
    seg, w, h = source(folder, name)
    W, H = round(w * d), round(h * d); sx = sy = 0.0
    if align and name.split('-')[0] in PEN_DP:
        px, py = phase(seg, PEN_DP[name.split('-')[0]] / 96)
        sx = (-(px * d) % 1) / d; sy = (-(py * d) % 1) / d   # shift by under one screen pixel so the grid starts on a pixel
    inner = re.sub(r'^<svg x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*" viewBox="[^"]*"', '', seg)
    doc = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="{-sx:.5f} {-sy:.5f} {W / d:.5f} {H / d:.5f}">'
           f'<svg x="0" y="0" width="{w}" height="{h}" viewBox="0 0 {w} {h}"' + inner + '</svg>')
    with tempfile.TemporaryDirectory() as t:
        open(t + '/t.svg', 'w', encoding='utf8').write(doc)
        subprocess.run(['rsvg-convert', '-o', t + '/t.png', t + '/t.svg'], check=True)
        return Image.open(t + '/t.png').convert('RGBA').copy()
