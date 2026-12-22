import numpy as np, json
from PIL import Image
src = open('build96b.py').read().split("out = {}")[0]
g = {}
exec(src, g)
make2, clean, CANVAS, ALPHA = g['make2'], g['clean'], 96, g['ALPHA']
EYES = {  # (cx, cy, r) in 96 px coordinates, measured from pose images
    'pose1': [(33, 40, 5.0), (55, 35, 4.6)],
    'pose2': [(31, 40, 5.4), (53, 36, 4.8)],
}
# target colours of the painted eye (RGB)
C_RING = (40, 28, 62); C_IRIS = (120, 88, 160); C_LOW = (190, 150, 200); C_SHINE = (250, 246, 250)
def paint_eye(idx, pal, cx, cy, r):
    H, W = idx.shape
    def near(rgb):
        return int(((pal - np.array(rgb)) ** 2).sum(1).argmin())
    ring, iris, low, shine = near(C_RING), near(C_IRIS), near(C_LOW), near(C_SHINE)
    for y in range(int(cy - r - 2), int(cy + r + 3)):
        for x in range(int(cx - r - 2), int(cx + r + 3)):
            if not (0 <= x < W and 0 <= y < H): continue
            d = np.hypot(x - cx, y - cy)
            if d > r + 0.4: continue
            idx[y, x] = ring if d > r - 0.9 else iris
    # highlight: 2x2 upper right, lilac reflection lower left
    for (x, y) in [(int(cx + 1), int(cy - 2)), (int(cx + 2), int(cy - 2)), (int(cx + 1), int(cy - 1))]:
        idx[y, x] = shine
    idx[int(cy + 1), int(cx - 2)] = low
    return idx

import builtins
def make_with_eyes(img, scale, k, eyes):
    # re-run make2 but patch the index map before the run-length encoding
    orig = g['mode_filter'] if 'mode_filter' in g else None
    data, prev = make2(img, scale, k)
    # rebuild idx from the stored preview to keep one palette: re-quantise identically
    w = max(1, round(img.width * scale)); h = max(1, round(img.height * scale))
    small = img.resize((w, h), Image.BOX)
    canvas = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    canvas.paste(small, ((CANVAS - w) // 2, CANVAS - h - 2))
    a = np.array(canvas).astype(float)
    op = a[..., 3] >= 128
    pal = g['kmeans'](a[..., :3][op], k)
    idx = np.full(op.shape, -1)
    d = ((a[..., None, :3] - pal[None, None]) ** 2).sum(-1)
    idx[op] = d[op].argmin(-1)
    if eyes is None:
        idx = g['mode_filter'](idx)  # poses 0 and 3 only
    for (cx, cy, r) in (eyes or []):
        idx = paint_eye(idx, pal, cx, cy, r)
    rows = []
    for y in range(CANVAS):
        s = ''; x = 0; row = idx[y]
        while x < CANVAS:
            v = row[x]; e = x
            while e < CANVAS and row[e] == v and e - x < 62: e += 1
            s += ('-' if v < 0 else ALPHA[v]) + ALPHA[e - x - 1]
            x = e
        rows.append(s)
    hexes = ['%02X%02X%02X' % tuple(int(round(v)) for v in p) for p in pal]
    prev = np.zeros((CANVAS, CANVAS, 4), np.uint8)
    for c in range(k):
        mk = idx == c
        prev[mk, :3] = np.clip(np.round(pal[c]), 0, 255); prev[mk, 3] = 255
    return {'pal': hexes, 'rows': rows}, Image.fromarray(prev, 'RGBA')

jobs = {
    'pose0': (clean(100, 95, 470, 490, 60), 0.24, 16, None),
    'pose1': (clean(520, 90, 900, 490, 40), 0.24, 16, []),
    'pose2': (clean(60, 520, 500, 940, 60), 0.24, 16, []),
    'pose3': (clean(520, 515, 905, 930, 60), 0.24, 16, None),
    'igloo': (clean(930, 320, 1515, 750, 200), 0.177, 24, []),
}
NOFILT = []
out = {}
for name, (img, sc, k, eyes) in jobs.items():
    data, prev = make_with_eyes(img, sc, k, eyes)
    out[name] = data
    prev.save(name + '_96g.png')
    prev.resize((288, 288), Image.NEAREST).save(name + '_96gx3.png')
    print(name, 'chars', len(''.join(data['rows'])))
json.dump(out, open('sprites96g.json', 'w'), separators=(',', ':'))
print('total', len(json.dumps(out, separators=(',', ':'))))
