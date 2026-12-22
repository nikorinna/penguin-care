"""Step 2 of 3. Cuts each widget picture out of the checker's sheets into promo/tiles/{es,en}/.
    python3 promo/extract_tiles.py [renders folder, default build/renders]
The shipped promo/tiles/ are the v10.3 RC1 renders used for the launch kits, so step 3 works without steps 1-2."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
REN = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'build', 'renders')
BG = np.array([180, 184, 192])   # the checker's sheet background
def tiles(path):
    a = np.array(Image.open(path).convert('RGB')).astype(int); notbg = np.abs(a - BG).sum(-1) > 12
    lab, n = ndimage.label(notbg); out = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        if sl[0].stop - sl[0].start < 150 or sl[1].stop - sl[1].start < 150: continue
        mask = ndimage.binary_fill_holes(lab[sl] == i + 1)
        out.append(((sl[0].start, sl[1].start), Image.fromarray(np.dstack([a[sl], np.where(mask, 255, 0)]).astype(np.uint8), 'RGBA')))
    out.sort(key=lambda t: (t[0][0] // 100, t[0][1])); return [t[1] for t in out]
EXAMPLES = ['en-read-study-write', 'en-draw-paint-craft', 'en-walk-yoga-sleep', 'es-cafe-te-siesta']
for name in EXAMPLES:   # the customization gallery: four sizes of each example at state s2
    os.makedirs(os.path.join(ROOT, 'promo', 'tiles', 'examples', name), exist_ok=True)
    ts = tiles(os.path.join(REN, 'examples', name, 's2', 'sheet-1.png')); assert len(ts) == 4, (name, len(ts))
    for t, nm in zip(ts, ['small', 'wide', 'tall', 'large']): t.save(os.path.join(ROOT, 'promo', 'tiles', 'examples', name, f's2-{nm}.png'))
for lang in ('es', 'en'):
    os.makedirs(os.path.join(ROOT, 'promo', 'tiles', lang), exist_ok=True)
    for st in ['s0', 's1', 's2', 's3']:
        for sh, names in [('sheet-1', ['small', 'wide', 'tall', 'large']), ('sheet-2', ['small-later', 'wide-later', 'tall-later', 'large-later']), ('sheet-4', ['small-dark', 'large-dark'])]:
            ts = tiles(os.path.join(REN, lang, st, sh + '.png')); assert len(ts) == len(names), (lang, st, sh, len(ts))
            for t, nm in zip(ts, names): t.save(os.path.join(ROOT, 'promo', 'tiles', lang, f'{st}-{nm}.png'))
print('ok: promo/tiles')
