from PIL import Image
import numpy as np
from scipy import ndimage
CANVAS = 128
import os
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'reference', 'reference-sheet.png')  # export: was an upload path
ALPHA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
def clean(x0, y0, x1, y1, minpart):
    A = np.array(Image.open(SRC).convert('RGBA'))
    sub = A[y0:y1, x0:x1].copy()
    m = sub[..., 3] >= 160
    lab, n = ndimage.label(m)
    sizes = ndimage.sum(m, lab, range(1, n + 1))
    keep = np.zeros_like(m)
    for i, s in enumerate(sizes, 1):
        if s >= minpart: keep |= lab == i
    out = sub.copy(); out[..., 3] = np.where(keep, 255, 0)
    img = Image.fromarray(out.astype(np.uint8), 'RGBA')
    return img.crop(img.getbbox())
def kmeans(pts, k, iters=25):
    rng = np.random.default_rng(3)
    c = pts[rng.choice(len(pts), k, replace=False)].astype(float)
    for _ in range(iters):
        d = ((pts[:, None, :] - c[None]) ** 2).sum(-1)
        lab = d.argmin(1)
        for j in range(k):
            if (lab == j).any(): c[j] = pts[lab == j].mean(0)
    return c
def mode_filter(idx):
    out = idx.copy(); H, W = idx.shape
    pad = np.pad(idx, 1, constant_values=-1)
    stack = np.stack([pad[dy:dy+H, dx:dx+W] for dy in range(3) for dx in range(3)], -1)
    for y in range(H):
        for x in range(W):
            if idx[y, x] < 0: continue
            v = stack[y, x][stack[y, x] >= 0]
            vals, cnt = np.unique(v, return_counts=True)
            out[y, x] = vals[cnt.argmax()]
    return out
def indexed(img, scale, k, filt, bottom=2):
    w = max(1, round(img.width * scale)); h = max(1, round(img.height * scale))
    small = img.resize((w, h), Image.BOX)
    canvas = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    canvas.paste(small, ((CANVAS - w) // 2, CANVAS - h - bottom))
    a = np.array(canvas).astype(float)
    op = a[..., 3] >= 128
    pal = kmeans(a[..., :3][op], k)
    idx = np.full(op.shape, -1)
    d = ((a[..., None, :3] - pal[None, None]) ** 2).sum(-1)
    idx[op] = d[op].argmin(-1)
    if filt: idx = mode_filter(idx)
    return idx, pal
def runs_count(idx):
    runs = 0
    for y in range(CANVAS):
        x = 0; row = idx[y]
        while x < CANVAS:
            v = row[x]; e = x
            while e < CANVAS and row[e] == v and e - x < 62: e += 1
            runs += 1 if v >= 0 else 0
            x = e
    return runs
