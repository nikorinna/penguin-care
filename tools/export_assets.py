"""Written for this package (not part of the widget). Decodes the exported sprite matrices
(source/widget/widget.js) into PNG files, exactly as stored: no redrawing, no filtering.
Sprite PNGs show the light-mode colours; dark-mode overrides are listed in assets/palette/palette.json."""
import json, os, re, sys
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
js = open(os.path.join(ROOT, 'source', 'widget', 'widget.js'), encoding='utf8').read()

def block(name):  # pull one object literal out of the widget source
    i = js.index('const %s = ' % name) + len('const %s = ' % name); depth = 0
    for j in range(i, len(js)):
        depth += js[j] == '{'; depth -= js[j] == '}'
        if depth == 0: return js[i:j + 1]

spr_src = block('SPR')
SPR = {}
for name in ('pose0', 'pose1', 'pose2', 'pose3', 'igloo'):
    m = re.search(name + r': \{\s*pal: "([^"]+)",\s*(?:night: \{([^}]*)\},\s*)?rows: \[(.*?)\]\.join\(""\)', spr_src, re.S)
    # v10.2: an optional `night` map gives a palette slot its dark-mode colour (the softened outline pixels)
    SPR[name] = {'pal': m.group(1), 'night': {k: v for k, v in re.findall(r'(\d+): "([0-9A-F]{6})"', m.group(2) or '')}, 'rows': ''.join(re.findall(r'"([^"]*)"', m.group(3)))}
FACE = json.loads(block('FACE'))
COLD = {int(k): v for k, v in re.findall(r'(\d+): "(#[0-9A-F]{6})"', re.search(r'const COLD = \{[^}]*\}', js).group(0))}

def grid(sp):
    rows = [r for r in sp['rows'].split('|') if r]; out = []
    for row in rows:
        r = []
        for i in range(0, len(row), 2):
            n = CH.index(row[i + 1]) + 1; r += [-1 if row[i] == '-' else CH.index(row[i])] * n
        out.append(r)
    return out
def rgba(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
def paint(sp, cold=False, size=96, face=None):
    pal = [rgba(COLD[i]) if cold and i in COLD else rgba(h) for i, h in enumerate(sp['pal'].split())]
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); k = size // 96
    for y, r in enumerate(grid(sp)):
        for x, c in enumerate(r):
            if c >= 0:
                for dy in range(k):
                    for dx in range(k): im.putpixel((x * k + dx, y * k + dy), pal[c])
    if face:
        fpal = [rgba(h) for h in face['pal'].split()]
        for y, r in enumerate(grid(face)):
            for x, c in enumerate(r):
                if c >= 0: im.putpixel((face['x'] + x, face['y'] + y), fpal[c])
    return im
out = os.path.join(ROOT, 'assets', 'sprites')
def save(im, name, big):
    im.save(os.path.join(out, name + '.png'))
    im.resize((big, big), Image.NEAREST).save(os.path.join(out, 'large', name + '@8x.png' if im.width == 96 else name + '@4x.png'))
names = {0: 'sleeping', 1: 'rod-ready', 2: 'fishing', 3: 'celebrating'}
for i in range(4):
    sp = SPR['pose%d' % i]
    save(paint(sp), 'pose%d-%s-96' % (i, names[i]), 768)
    save(paint(sp, size=192, face=FACE[str(i)]), 'pose%d-%s-final-96-plus-face-192' % (i, names[i]), 768)
save(paint(SPR['igloo'], cold=True), 'igloo-off-96', 768)
save(paint(SPR['igloo']), 'igloo-lit-96', 768)
# fish button icon (25 x 15 characters in the source)
fish = re.findall(r'"([.obsw]{25})"', js)
for state, colors in {'pending': {'b': '#C9ADF5', 's': '#A98BE3', 'o': '#5B2C83', 'w': '#FFFFFF'}, 'done': {'b': '#F1EBFF', 's': '#D8C8F7', 'o': '#3D1A66', 'w': '#FFFFFF'}}.items():
    im = Image.new('RGBA', (25, 15), (0, 0, 0, 0))
    for y, row in enumerate(fish):
        for x, ch in enumerate(row):
            if ch in colors: im.putpixel((x, y), rgba(colors[ch]))
    im.save(os.path.join(out, 'fish-icon-%s-25x15.png' % state)); im.resize((400, 240), Image.NEAREST).save(os.path.join(out, 'large', 'fish-icon-%s@16x.png' % state))
# palettes
pal = {'ui': {}, 'sprites': {k: ['#' + h for h in v['pal'].split()] for k, v in SPR.items()}, 'sprites_dark_mode_override': {k: {i: '#' + h for i, h in v['night'].items()} for k, v in SPR.items() if v['night']}, 'igloo_door_off_override': {str(k): v for k, v in COLD.items()}}
for name, day, night in re.findall(r'(\w+): P\("(#[0-9A-F]{6})", "(#[0-9A-F]{6})"\)', js): pal['ui'][name] = {'light': day, 'dark': night}
json.dump(pal, open(os.path.join(ROOT, 'assets', 'palette', 'palette.json'), 'w'), indent=1)
# contact sheet: the four final poses (96 px sprite + 192 px face) and both igloo states, on the widget's light ground
tiles = [paint(sp, size=192, face=FACE[str(i)]) for i, sp in enumerate(SPR[p] for p in ('pose0', 'pose1', 'pose2', 'pose3'))]
tiles += [paint(SPR['igloo'], cold=True, size=192), paint(SPR['igloo'], size=192)]
sheet = Image.new('RGBA', (260 * len(tiles), 270), (236, 229, 251, 255))
for n, t in enumerate(tiles):
    t = t.resize((256, 256), Image.NEAREST); sheet.alpha_composite(t, (260 * n + 2, 7))
sheet.save(os.path.join(out, 'contact-sheet.png'))
print('ok', sorted(os.listdir(out)))
