# Capa de cara al doble de resolución: misma referencia, mismo encuadre y misma paleta que el sprite de 96 px.
import json, sys, numpy as np
from PIL import Image
from lib import clean, ALPHA
pose, box = sys.argv[1], [int(v) for v in sys.argv[2].split(',')]   # x0,y0,x1,y1 en coordenadas de 96
crops = {'pose0': ((100, 95, 470, 490, 60), 0.24), 'pose1': ((520, 90, 900, 490, 40), 0.24),
         'pose2': ((60, 520, 500, 940, 60), 0.24), 'pose3': ((520, 515, 905, 930, 60), 0.24)}
(c, sc) = crops[pose]; img = clean(*c)
w, h = max(1, round(img.width * sc)), max(1, round(img.height * sc))
ox, oy = (96 - w) // 2, 96 - h - 2
big = img.resize((2 * w, 2 * h), Image.BOX)
canvas = Image.new('RGBA', (192, 192), (0, 0, 0, 0)); canvas.paste(big, (2 * ox, 2 * oy))
a = np.array(canvas).astype(float)
S = json.load(open('sprites96g.json'))[pose]; S = {'pal': ' '.join(S['pal']), 'rows': '|'.join(S['rows'])}
pal = np.array([[int(p[i:i+2], 16) for i in (0, 2, 4)] for p in S['pal'].split()], float)
# base de 96 decodificada, para no repetir celdas que ya son iguales
base = np.full((96, 96), -1)
for y, row in enumerate(S['rows'].split('|')[:96]):
    x = 0
    for i in range(0, len(row), 2):
        n = ALPHA.index(row[i + 1]) + 1; v = -1 if row[i] == '-' else ALPHA.index(row[i]); base[y, x:x+n] = v; x += n
d = ((a[..., None, :3] - pal[None, None]) ** 2).sum(-1); idx = d.argmin(-1)
idx[a[..., 3] < 128] = -1
x0, y0, x1, y1 = box
out = np.full((192, 192), -1)
for Y in range(2 * y0, 2 * y1):
    for X in range(2 * x0, 2 * x1):
        if idx[Y, X] >= 0 and idx[Y, X] != base[Y // 2, X // 2]: out[Y, X] = idx[Y, X]
# solo se guarda el recuadro, con su posición en unidades de 192
X0, Y0, X1, Y1 = 2 * x0, 2 * y0, 2 * x1, 2 * y1
rows = []
for y in range(Y0, Y1):
    s = ''; x = X0
    while x < X1:
        v = out[y, x]; e = x
        while e < X1 and out[y, e] == v and e - x < 62: e += 1
        s += ('-' if v < 0 else ALPHA[v]) + ALPHA[e - x - 1]; x = e
    rows.append(s)
json.dump({'pal': S['pal'], 'x': X0, 'y': Y0, 'rows': '|'.join(rows)}, open(f'face_{pose}.json', 'w'))
# vista previa de la combinación a 192
prev = np.zeros((192, 192, 3), np.uint8) + np.array([236, 229, 251], np.uint8)
for y in range(192):
    for x in range(192):
        v = out[y, x] if out[y, x] >= 0 else base[y // 2, x // 2]
        if v >= 0: prev[y, x] = pal[v]
Image.fromarray(prev).save(f'face_{pose}_prev.png')
print(pose, 'celdas nuevas:', int((out >= 0).sum()))
