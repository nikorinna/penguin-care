"""Step 3 of 3. Little Creatures / Penguin Care launch kit, v10.3. Composes real v10.3 widget renders
(promo/tiles, fictional demo data) and the decoded v10.3 sprites (assets/sprites) with the optimized export pipeline.
Usage: python3 promo/make_kit.py es|en [output folder, default build/launch-kits]   (needs ffmpeg on PATH)
Optimized pipeline: widget renders are resized by area averaging (exact at 1/2, 1/3 and 1:1, no Lanczos ringing),
sprites only by whole-number nearest-neighbour scaling, WebP files are lossless, the GIF is scaled by area."""
import os, sys, random, subprocess
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
from PIL import Image, ImageDraw, ImageFont, ImageFilter

LANG = sys.argv[1]
TILES = os.path.join(ROOT, 'promo', 'tiles', LANG) + '/'
ITEMS = {'es': ['Agua', 'Medi', 'Activa'], 'en': ['Water', 'Meds', 'Move']}[LANG]
NAME = 'Penguin Care'
FEAT = 'Any three daily habits \u00b7 daily streak \u00b7 15-day history'
BUILD = {'es': 'real v10.3 renders', 'en': 'real v10.3 renders in English'}[LANG]
SPR = os.path.join(ROOT, 'assets', 'sprites') + '/'
OUT = os.path.join(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'build', 'launch-kits'), 'spanish-items' if LANG == 'es' else 'english') + '/'
F = os.path.join(ROOT, 'promo', 'fonts') + '/'   # Poppins, SIL Open Font License 1.1 (OFL.txt)
INK, SOFT, DEEP = (75, 35, 132), (106, 75, 160), (142, 111, 208)
BG, BG2, NIGHT = (228, 218, 248), (236, 229, 251), (30, 20, 48)
SCALE = {'small': 1 / 3, 'wide': 1 / 3, 'tall': 0.5, 'large': 0.5}   # px per dp in the source tiles -> dp
POSES = ['pose0-sleeping', 'pose1-rod-ready', 'pose2-fishing', 'pose3-celebrating']
TAG1, TAG2 = 'A cozy little companion', 'for your daily self-care routine.'
BTN = [(146, 573), (374, 573), (602, 573)]   # Large tile button centres (px), measured from the renders

def font(w, s): return ImageFont.truetype(F + f'Poppins-{w}.ttf', s)
def tile(state, name, px_per_dp):
    im = Image.open(f'{TILES}{state}-{name}.png'); f = SCALE[name.split('-')[0]] * px_per_dp
    w, h = round(im.width * f), round(im.height * f)
    if (w, h) == im.size: return im.copy()
    k = w / im.width
    if k > 1 and abs(k - round(k)) < 1e-9: return im.resize((w, h), Image.NEAREST)
    return im.resize((w, h), Image.BOX)   # area averaging: exact for 1/2 and 1/3, no ringing at other factors
import vector_tiles
FD = vector_tiles.face_density   # FD('large', 2): density at which one face pixel of that layout = 2 screen pixels
def vtile(state, name, d):
    """GitHub banner, social preview and galleries: one render from the widget's own vector output (promo/svg) at d px/dp,
    never resized afterwards, with the sprite grid on pixel boundaries (see vector_tiles.py)."""
    return vector_tiles.render(f'{LANG}/{state}', name, d)
def sprite(name, k): im = Image.open(SPR + name + '-final-96-plus-face-192.png'); return im.resize((im.width * k, im.height * k), Image.NEAREST)
def canvas(w, h, seed=3, dark=False):
    im = Image.new('RGBA', (w, h), (NIGHT if dark else BG) + (255,)); d = ImageDraw.Draw(im); r = random.Random(seed)
    for _ in range(w * h // 9000):
        x, y, s = r.randrange(w), r.randrange(h), r.choice([4, 4, 6, 8])
        d.rectangle([x, y, x + s - 1, y + s - 1], fill=(255, 255, 255, r.choice([40, 60]) if dark else r.choice([90, 120, 150])))
    return im
def place(c, im, xy, shadow=True):
    if shadow:
        a = im.split()[3]; sh = Image.new('RGBA', im.size, INK + (0,)); sh.putalpha(a.point(lambda v: int(v * 0.22)))
        pad = 40; big = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0)); big.alpha_composite(sh, (pad, pad))
        c.alpha_composite(big.filter(ImageFilter.GaussianBlur(14)), (xy[0] - pad, xy[1] - pad + 10))
    c.alpha_composite(im, xy)
def text(c, xy, s, f, fill=INK, anchor='la'): ImageDraw.Draw(c).text(xy, s, font=f, fill=fill, anchor=anchor)
def tw(s, f): return ImageDraw.Draw(Image.new('RGB', (1, 1))).textlength(s, font=f)
def header(c, x, y, t, sub, dark=False, size=56):
    f = font('Bold', size); text(c, (x, y), t, f, (241, 230, 255) if dark else INK)
    text(c, (x + tw(t, f) + 28, y + size * 0.4), sub, font('Medium', round(size * 0.46)), (215, 184, 232) if dark else SOFT)

def signature(c, x, y, anchor='l', dark=False, size=20, demo=True):
    """Brand signature: LITTLE CREATURES (collection, letterspaced) · Penguin Care (widget)."""
    f1, f2 = font('Medium', size), font('Bold', size)
    col1 = (215, 184, 232) if dark else DEEP; col2 = (241, 230, 255) if dark else INK
    parts = [('LITTLE CREATURES', f1, col1, size * 0.18), ('   \u00b7   ', f1, col1, 0), (NAME, f2, col2, 0)] + ([('   \u00b7   Fictional demo data', font('Regular', size), col1, 0)] if demo else [])
    width = sum(tw(s, f) + sp * len(s) for s, f, _, sp in parts)
    cx = x - width if anchor == 'r' else (x - width / 2 if anchor == 'm' else x)
    d = ImageDraw.Draw(c)
    for s, f, col, sp in parts:
        for ch in s if sp else [s]:
            d.text((cx, y), ch, font=f, fill=col, anchor='ls'); cx += tw(ch, f) + sp

def save(c, path):
    os.makedirs(os.path.dirname(OUT + path), exist_ok=True); rgb = c.convert('RGB')
    rgb.save(OUT + path); os.makedirs(OUT + 'web', exist_ok=True)
    rgb.save(OUT + 'web/' + path.replace('/', '-').replace('.png', '.webp'), lossless=True, quality=100, method=6)   # folder-prefixed: two posts share a size
    print(path, c.size)

def poses_row(c, x, y, k=1, step=170):
    for n in POSES: place(c, sprite(n, k), (x - 20 * k, y), shadow=False); x += step * k

# ---------- GitHub ----------
c = canvas(1600, 680)
text(c, (90, 130), NAME, font('Bold', 104)); text(c, (94, 268), TAG1, font('Medium', 34), SOFT); text(c, (94, 316), TAG2, font('Medium', 34), SOFT)
text(c, (94, 384), 'A pixel-art Android widget for the Claude app', font('Regular', 24), DEEP)
poses_row(c, 94, 440); w = vtile('s2', 'large', FD('large', 1)); place(c, w, (1600 - w.width - 90, (680 - w.height) // 2 - 14))
signature(c, 1600 - 90, 680 - 22, 'r', size=18); save(c, 'github/readme-banner-1600x680.png')

c = canvas(1280, 640, seed=7)
text(c, (80, 64), NAME, font('Bold', 84)); text(c, (84, 182), 'A cozy little companion for', font('Medium', 30), SOFT)
text(c, (84, 222), 'your daily self-care routine', font('Medium', 30), SOFT)
text(c, (84, 280), FEAT, font('Regular', 23), DEEP)
w = vtile('s3', 'wide', FD('wide', 1)); place(c, w, (80, 640 - w.height - 44))
sp = sprite('pose2-fishing', 2); place(c, sp, (1280 - sp.width - 40, (640 - sp.height) // 2 - 10), shadow=False)
signature(c, 1280 - 60, 640 - 50, 'r', size=18); save(c, 'github/social-preview-1280x640.png')

# ---------- LinkedIn ----------
c = canvas(1200, 627, seed=17)
text(c, (70, 70), NAME, font('Bold', 76)); text(c, (74, 180), TAG1, font('Medium', 27), SOFT); text(c, (74, 218), TAG2, font('Medium', 27), SOFT)
poses_row(c, 74, 300, 1, 150); w = tile('s2', 'large', 1.2); place(c, w, (1200 - w.width - 70, (627 - w.height) // 2))
signature(c, 74, 627 - 40, size=18); save(c, 'linkedin/post-landscape-1200x627.png')

c = canvas(1080, 1350, seed=19)
text(c, (540, 90), NAME, font('Bold', 92), INK, 'ma'); text(c, (540, 222), TAG1, font('Medium', 32), SOFT, 'ma'); text(c, (540, 264), TAG2, font('Medium', 32), SOFT, 'ma')
w = tile('s3', 'large', 1.9); place(c, w, ((1080 - w.width) // 2, 350))
text(c, (540, 350 + w.height + 50), FEAT, font('Regular', 26), DEEP, 'ma')
signature(c, 540, 1350 - 56, 'm', size=20); save(c, 'linkedin/post-portrait-1080x1350.png')

c = canvas(1584, 396, seed=23)   # profile banner: the profile photo covers the lower left, so text sits top left and art on the right
text(c, (80, 46), NAME, font('Bold', 72)); text(c, (84, 150), TAG1 + ' ' + TAG2, font('Medium', 24), SOFT)
for i, n in enumerate(POSES): place(c, sprite(n, 1), (930 + i * 150, 180), shadow=False)
signature(c, 1584 - 60, 60, 'r', size=18); save(c, 'linkedin/banner-1584x396.png')

# ---------- Galleries ----------
M, G = 80, 56
D = FD('large', 2)   # one density for the four formats, so they compare; Large's face pixel = 2 px
sm, wd, tl, lg = vtile('s2', 'small', D), vtile('s2', 'wide', D), vtile('s2', 'tall', D), vtile('s2', 'large', D)
W = M * 2 + sm.width + G + wd.width; H = 170 + sm.height + 90 + G + lg.height + 150
c = canvas(W, H, seed=11); header(c, M, 60, 'Four sizes', 'Same fictional day in every size: 2 of 3 done, 12-day streak')
y = 170
for im, nm, x in [(sm, 'Small', M), (wd, 'Wide', M + sm.width + G)]: place(c, im, (x, y)); text(c, (x + im.width // 2, y + im.height + 24), nm, font('Medium', 26), SOFT, 'ma')
y += sm.height + 90 + G
for im, nm, x in [(tl, 'Tall', M), (lg, 'Large', M + sm.width + G)]: place(c, im, (x, y)); text(c, (x + im.width // 2, y + im.height + 24), nm, font('Medium', 26), SOFT, 'ma')
signature(c, M, H - 44); save(c, 'gallery/sizes.png')

a, b = vtile('s3', 'small-dark', D), vtile('s3', 'large-dark', D); W = M * 2 + a.width + G + b.width; H = 170 + b.height + 150
c = canvas(W, H, seed=5, dark=True); header(c, M, 60, 'Dark mode', 'Follows the phone\u2019s theme', dark=True)
for im, nm, x in [(a, 'Small', M), (b, 'Large', M + a.width + G)]:
    place(c, im, (x, 170 + b.height - im.height)); text(c, (x + im.width // 2, 170 + b.height + 24), nm, font('Medium', 26), (215, 184, 232), 'ma')
signature(c, M, H - 44, dark=True); save(c, 'gallery/dark-mode.png')

caps = [('Sleeping', '0 of 3'), ('Ready to fish', '1 of 3'), ('Fishing', '2 of 3'), ('Catch of the day!', '3 of 3')]
ts = [vtile(f's{n}', 'large', FD('large', 1)) for n in range(4)]; W = M * 2 + sum(t.width for t in ts) + 40 * 3; H = 190 + ts[0].height + 190
c = canvas(W, H, seed=9); header(c, M, 60, 'The penguin follows your day', '')
text(c, (M, 132), 'Each check moves the scene forward; the igloo lights up when all three are done', font('Medium', 26), SOFT)
x = M
for t, (a1, a2) in zip(ts, caps):
    place(c, t, (x, 190)); text(c, (x + t.width // 2, 190 + t.height + 22), a1, font('Bold', 30), INK, 'ma'); text(c, (x + t.width // 2, 190 + t.height + 64), a2, font('Medium', 26), SOFT, 'ma'); x += t.width + 40
signature(c, M, H - 40); save(c, 'gallery/daily-states.png')

cast = [('pose0-sleeping', 'Sleeping', 'Durmiendo' if LANG == 'es' else ''), ('pose1-rod-ready', 'Ready to fish', 'Ca\u00f1a lista' if LANG == 'es' else ''), ('pose2-fishing', 'Fishing', 'Pescando' if LANG == 'es' else ''), ('pose3-celebrating', 'Catch of the day!', '\u00a1Pesca lograda!' if LANG == 'es' else ''), ('igloo-off-96', 'Igloo, waiting', ''), ('igloo-lit-96', 'Igloo, all done', '')]
cell = 384; W = M * 2 + 3 * cell + 2 * 40; H = 170 + 2 * (cell + 110) + 40 + 90
c = canvas(W, H, seed=13); header(c, M, 60, 'Cast', 'Pixel art from the original illustration, 96 px sprites with a 2\u00d7 face layer')
for i, (f, en, es) in enumerate(cast):
    im = Image.open(SPR + (f if f.startswith('igloo') else f + '-final-96-plus-face-192') + '.png'); k = cell // im.width; sp = im.resize((im.width * k, im.height * k), Image.NEAREST)
    x = M + (i % 3) * (cell + 40); y = 170 + (i // 3) * (cell + 110 + 40)
    ImageDraw.Draw(c).rounded_rectangle([x, y, x + cell, y + cell], radius=36, fill=BG2 + (255,)); c.alpha_composite(sp, (x, y))
    text(c, (x + cell // 2, y + cell + 18), en, font('Bold', 30), INK, 'ma')
    if es: text(c, (x + cell // 2, y + cell + 60), es, font('Medium', 26), SOFT, 'ma')
signature(c, M, H - 44, demo=False); save(c, 'gallery/cast.png')

# ---------- Phone mockup ----------
def phone(k):
    """An unbranded Android-style phone, k px per dp, showing the real Large and Wide renders."""
    SW, SH, B = 412, 892, 12
    ph = Image.new('RGBA', (round((SW + 2 * B) * k), round((SH + 2 * B) * k)), (0, 0, 0, 0)); d = ImageDraw.Draw(ph)
    d.rounded_rectangle([0, 0, ph.width - 1, ph.height - 1], radius=round(52 * k), fill=(31, 23, 48, 255))
    scr = Image.new('RGBA', (round(SW * k), round(SH * k)))
    top, bot = (201, 184, 240), (236, 229, 251)
    for yy in range(scr.height):
        t = yy / scr.height; ImageDraw.Draw(scr).line([(0, yy), (scr.width, yy)], fill=tuple(round(top[i] + (bot[i] - top[i]) * t) for i in range(3)) + (255,))
    ds = ImageDraw.Draw(scr); r = random.Random(42); px = max(2, round(3 * k))
    for _ in range(140):
        x, y = r.randrange(scr.width), r.randrange(int(scr.height * 0.8)); ds.rectangle([x, y, x + px, y + px], fill=(255, 255, 255, 170))
    ink = INK + (255,)
    ds.text((round(24 * k), round(26 * k)), '10:30', font=font('Medium', round(15 * k)), fill=ink, anchor='lm')
    bx = scr.width - round(24 * k)
    ds.rounded_rectangle([bx - round(24 * k), round(20 * k), bx, round(32 * k)], radius=round(3 * k), outline=ink, width=max(1, round(1.5 * k)))
    ds.rectangle([bx - round(21 * k), round(23 * k), bx - round(7 * k), round(29 * k)], fill=ink)
    for j in range(4):
        x0 = bx - round((60 - j * 6) * k); ds.rectangle([x0, round((31 - 3 * j) * k), x0 + round(3.5 * k), round(32 * k)], fill=ink)
    L = tile('s2', 'large', k); Wd = tile('s2', 'wide', k)
    place(scr, L, (round(19 * k), round(64 * k))); place(scr, Wd, (round(19 * k), round((64 + 419 + 16) * k)))
    y0 = round(792 * k)
    ds.rounded_rectangle([round(19 * k), y0, scr.width - round(19 * k), y0 + round(52 * k)], radius=round(26 * k), fill=(255, 255, 255, 215))
    ds.ellipse([round(40 * k), y0 + round(16 * k), round(58 * k), y0 + round(34 * k)], outline=SOFT + (255,), width=max(1, round(2 * k)))
    ds.line([round(56 * k), y0 + round(32 * k), round(62 * k), y0 + round(38 * k)], fill=SOFT + (255,), width=max(1, round(2 * k)))
    ds.rounded_rectangle([scr.width // 2 - round(54 * k), scr.height - round(14 * k), scr.width // 2 + round(54 * k), scr.height - round(10 * k)], radius=round(2 * k), fill=(31, 23, 48, 200))
    mask = Image.new('L', scr.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, scr.width - 1, scr.height - 1], radius=round(42 * k), fill=255)
    ph.paste(scr, (round(B * k), round(B * k)), mask); return ph

def badge(c, x, y, s='MOCKUP', dark=False):
    f = font('Bold', 20); w = tw(s, f) + 6 * len(s)
    ImageDraw.Draw(c).rounded_rectangle([x, y, x + w + 36, y + 40], radius=20, fill=INK + (255,))
    cx = x + 18
    for ch in s: ImageDraw.Draw(c).text((cx, y + 20), ch, font=f, fill=(241, 230, 255), anchor='lm'); cx += tw(ch, f) + 6

NOTE = 'Illustrative home screen. The widgets are ' + BUILD + ' with fictional data.'
c = canvas(1920, 1080, seed=29); ph = phone(1.0)
place(c, ph, (1920 - ph.width - 200, (1080 - ph.height) // 2))
badge(c, 140, 200); text(c, (140, 290), NAME, font('Bold', 96)); text(c, (144, 420), TAG1, font('Medium', 34), SOFT); text(c, (144, 468), TAG2, font('Medium', 34), SOFT)
poses_row(c, 144, 560)
text(c, (144, 840), NOTE, font('Regular', 22), DEEP); signature(c, 144, 1080 - 70, size=20); save(c, 'mockup/phone-landscape-1920x1080.png')

c = canvas(1080, 1920, seed=31); ph = phone(1.6)
place(c, ph, ((1080 - ph.width) // 2, 140)); badge(c, 60, 52)
text(c, (540, 150 + ph.height + 50), NOTE.split('. ')[0] + '.', font('Regular', 24), DEEP, 'ma')
text(c, (540, 150 + ph.height + 86), NOTE.split('. ')[1], font('Regular', 24), DEEP, 'ma')
signature(c, 540, 1920 - 50, 'm', size=22); save(c, 'mockup/phone-vertical-1080x1920.png')

# ---------- Demo video (composed from renders; no animation is implied: scenes cut on each tap) ----------
FPS, DUR = 30, 13.0
TAPS = [(2.5, 3.0, 0), (5.5, 6.0, 1), (8.5, 9.0, 2)]   # (ring starts, cut to next state, button index)
STEP = ['A new day: 0 of 3', f'Log {ITEMS[0]}: 1 of 3', f'Log {ITEMS[1]}: 2 of 3', f'Log {ITEMS[2]}: all done, the igloo lights up']
LABEL = 'Composed demonstration from real widget renders and fictional data. Not a screen recording.'
def video(W, H, scale, top, name):
    tiles_ = [tile(f's{n}', 'large', scale) for n in range(4)]; tx = (W - tiles_[0].width) // 2
    bases = []
    for n in range(4):
        c = canvas(W, H, seed=41)
        if H > W:
            text(c, (W // 2, 170), NAME, font('Bold', 92), INK, 'ma'); text(c, (W // 2, 300), TAG1, font('Medium', 32), SOFT, 'ma'); text(c, (W // 2, 342), TAG2, font('Medium', 32), SOFT, 'ma')
        else:
            text(c, (W // 2, 40), NAME, font('Bold', 58), INK, 'ma')
        place(c, tiles_[n], (tx, top))
        text(c, (W // 2, top + tiles_[n].height + (40 if H > W else 26)), STEP[n], font('Bold', 34 if H > W else 28), INK, 'ma')
        if H > W: poses_row(c, (W - 4 * 170 - 22) // 2 + 20, top + tiles_[n].height + 150)
        text(c, (W // 2, H - (150 if H > W else 74)), LABEL, font('Regular', 24 if H > W else 19), DEEP, 'ma')
        signature(c, W // 2, H - (70 if H > W else 26), 'm', size=22 if H > W else 18); bases.append(c.convert('RGB'))
    os.makedirs(OUT + 'video', exist_ok=True); path = OUT + 'video/' + name
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path], stdin=subprocess.PIPE)
    k = scale * 0.5   # tile px per source px
    for i in range(int(FPS * DUR)):
        t = i / FPS; n = sum(1 for _, cut, _ in TAPS if t >= cut); fr = bases[n]
        for start, cut, b in TAPS:
            if start <= t < cut:
                fr = fr.copy(); d = ImageDraw.Draw(fr, 'RGBA'); u = (t - start) / (cut - start)
                cx, cy = tx + BTN[b][0] * k, top + BTN[b][1] * k; r = 30 * scale + 40 * scale * u
                d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=INK + (int(200 * (1 - u)),), width=max(3, round(4 * scale)))
                f = 16 * scale; d.ellipse([cx - f, cy - f, cx + f, cy + f], fill=(255, 255, 255, 200), outline=INK + (230,), width=max(2, round(3 * scale)))
        p.stdin.write(fr.tobytes())
    p.stdin.close(); p.wait(); print('video/' + name, W, H)
    return path
sq = video(1080, 1080, 1.66, 120, 'demo-square-1080x1080.mp4')
video(1080, 1920, 2.0, 430, 'demo-vertical-1080x1920.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', sq, '-vf', 'fps=15,scale=600:-1:flags=area,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none',
                OUT + 'video/demo-square-600x600.gif'], check=True); print('video/demo-square-600x600.gif')

# ---------- Instagram ----------
def pills(c, cy, items):
    f = font('Bold', 30); ws = [tw(t, f) + 56 for t in items]; x = (c.width - sum(ws) - 20 * (len(items) - 1)) // 2
    for t, w in zip(items, ws):
        ImageDraw.Draw(c).rounded_rectangle([x, cy - 30, x + w, cy + 30], radius=30, fill=BG2 + (255,), outline=DEEP + (255,), width=3)
        text(c, (x + w // 2, cy), t, f, INK, 'mm'); x += w + 20
c = canvas(1080, 1080, seed=51)
text(c, (540, 70), NAME, font('Bold', 84), INK, 'ma'); text(c, (540, 186), TAG1 + ' ' + TAG2, font('Medium', 30), SOFT, 'ma')
w = tile('s3', 'large', 1.5); place(c, w, ((1080 - w.width) // 2, 260))
signature(c, 540, 1080 - 40, 'm', size=20); save(c, 'instagram/post-square-1080x1080.png')

c = canvas(1080, 1350, seed=53)
text(c, (540, 80), NAME, font('Bold', 92), INK, 'ma'); text(c, (540, 210), TAG1, font('Medium', 34), SOFT, 'ma'); text(c, (540, 256), TAG2, font('Medium', 34), SOFT, 'ma')
pills(c, 360, ITEMS)
w = tile('s2', 'large', 1.62); place(c, w, ((1080 - w.width) // 2, 440))
signature(c, 540, 1350 - 50, 'm', size=20); save(c, 'instagram/post-portrait-1080x1350.png')

c = canvas(1080, 1920, seed=57)
text(c, (540, 200), NAME, font('Bold', 100), INK, 'ma'); text(c, (540, 340), TAG1, font('Medium', 38), SOFT, 'ma'); text(c, (540, 390), TAG2, font('Medium', 38), SOFT, 'ma')
pills(c, 500, ITEMS)
w = tile('s3', 'large', 1.9); place(c, w, ((1080 - w.width) // 2, 600))
poses_row(c, (1080 - 4 * 170 - 22) // 2 + 20, 600 + w.height + 70)
signature(c, 540, 1920 - 80, 'm', size=24); save(c, 'instagram/story-1080x1920.png')

# ---------- Sprite sheet (the decoded v10.3 sprites, exactly as stored) ----------
rows = [[('pose0-sleeping-96.png', 'pose0 sleeping, 96 px'), ('pose1-rod-ready-96.png', 'pose1 ready to fish, 96 px'), ('pose2-fishing-96.png', 'pose2 fishing, 96 px'), ('pose3-celebrating-96.png', 'pose3 catch of the day, 96 px')],
        [('pose0-sleeping-final-96-plus-face-192.png', 'pose0 + 2\u00d7 face'), ('pose1-rod-ready-final-96-plus-face-192.png', 'pose1 + 2\u00d7 face'), ('pose2-fishing-final-96-plus-face-192.png', 'pose2 + 2\u00d7 face'), ('pose3-celebrating-final-96-plus-face-192.png', 'pose3 + 2\u00d7 face')],
        [('igloo-off-96.png', 'igloo, waiting'), ('igloo-lit-96.png', 'igloo, all done'), ('fish-icon-pending-25x15.png', 'button fish, not done'), ('fish-icon-done-25x15.png', 'button fish, done')]]
cell = 288; W = M * 2 + 4 * cell + 3 * 32; H = 170 + 3 * (cell + 80) + 80
c = canvas(W, H, seed=61); header(c, M, 60, 'Sprite sheet', 'Decoded v10.3 sprites, enlarged without smoothing')
for r, row in enumerate(rows):
    for i, (f, cap) in enumerate(row):
        im = Image.open(SPR + f); k = max(1, (cell - 24) // max(im.width, im.height)); sp = im.resize((im.width * k, im.height * k), Image.NEAREST)
        x = M + i * (cell + 32); y = 170 + r * (cell + 80)
        ImageDraw.Draw(c).rounded_rectangle([x, y, x + cell, y + cell], radius=28, fill=BG2 + (255,))
        c.alpha_composite(sp, (x + (cell - sp.width) // 2, y + (cell - sp.height) // 2))
        text(c, (x + cell // 2, y + cell + 14), cap, font('Medium', 22), SOFT, 'ma')
signature(c, M, H - 40, demo=False); save(c, 'gallery/sprite-sheet.png')

# ---------- Customization: the same widget with other daily habits (real renders of examples/*.json at state s2) ----------
EX = [('own', ' \u00b7 '.join(ITEMS), 'This kit\u2019s demonstration activities'), ('en-read-study-write', 'Read \u00b7 Study \u00b7 Write', 'English interface'),
      ('en-draw-paint-craft', 'Draw \u00b7 Paint \u00b7 Craft', 'English interface'), ('en-walk-yoga-sleep', 'Walk \u00b7 Yoga \u00b7 Sleep', 'English interface'),
      ('es-cafe-te-siesta', 'Caf\u00e9 \u00b7 T\u00e9 \u00b7 Siesta', 'Spanish interface')]
def example(name, px_per_dp):
    if name == 'own': return tile('s2', 'wide', px_per_dp)
    im = Image.open(os.path.join(ROOT, 'promo', 'tiles', 'examples', name, 's2-wide.png')); f = SCALE['wide'] * px_per_dp
    w, h = round(im.width * f), round(im.height * f)
    return im.copy() if (w, h) == im.size else im.resize((w, h), Image.BOX)
def vexample(name, d): return vtile('s2', 'wide', d) if name == 'own' else vector_tiles.render('examples/' + name, 'wide', d)
ts = [vexample(n, FD('wide', 2)) for n, _, _ in EX]; tw0, th0 = ts[0].size
W = M * 2 + 2 * tw0 + G; H = 190 + 3 * (th0 + 110) + 60
c = canvas(W, H, seed=67); header(c, M, 60, 'Any three daily habits', '')
text(c, (M, 132), 'Choose your own activities: the penguin, the igloo, the streak and the history work the same', font('Medium', 26), SOFT)
for i, (t, (n, labels, note)) in enumerate(zip(ts, EX)):
    x = M + ((i + 1) % 2) * (tw0 + G); y = 190 + ((i + 1) // 2) * (th0 + 110)
    if i == 0: x = M + (W - 2 * M - tw0) // 2
    place(c, t, (x, y)); text(c, (x + t.width // 2, y + t.height + 16), labels, font('Bold', 28), INK, 'ma'); text(c, (x + t.width // 2, y + t.height + 56), note, font('Medium', 22), SOFT, 'ma')
signature(c, M, H - 44); save(c, 'gallery/customization.png')

c = canvas(1080, 1350, seed=71)
text(c, (540, 64), NAME, font('Bold', 80), INK, 'ma'); text(c, (540, 178), 'Choose your own three daily habits', font('Medium', 32), SOFT, 'ma')
y = 250
for n, labels, note in [EX[0], EX[1], EX[4]]:
    t = example(n, 1.35); place(c, t, ((1080 - t.width) // 2, y)); text(c, (540, y + t.height + 10), labels, font('Bold', 26), INK, 'ma'); y += t.height + 62
signature(c, 540, 1350 - 44, 'm', size=20); save(c, 'instagram/post-customize-1080x1350.png')
