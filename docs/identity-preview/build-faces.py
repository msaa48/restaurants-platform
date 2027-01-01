#!/usr/bin/env python3
"""يبني صور الوشوش في search/faces/ من المرجع المعتمد في docs/character-references/.
شغّله من جذر المستودع:  python3 docs/identity-preview/build-faces.py
محتاج Pillow و numpy. بياخد الوش والكتف بس، فالصليب اللي في أوراق الكبار مش بيظهر."""
from PIL import Image
import numpy as np, os
from collections import deque

SRC = 'docs/character-references'
OUT = 'search/faces'
os.makedirs(OUT, exist_ok=True)


def clear_bg(im, tol=26):
    """بيشيل الأبيض اللي حوالين الوش بس، من غير ما يفتح الأبيض اللي جوه الوش."""
    a = np.array(im.convert('RGBA')); rgb = a[:, :, :3].astype(int); h, w, _ = rgb.shape
    white = (np.abs(rgb - 255).max(axis=2) < tol)
    vis = np.zeros((h, w), bool); dq = deque()
    for x in range(w):
        for y in (0, h - 1):
            if white[y, x] and not vis[y, x]: vis[y, x] = True; dq.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if white[y, x] and not vis[y, x]: vis[y, x] = True; dq.append((y, x))
    while dq:
        y, x = dq.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and white[ny, nx] and not vis[ny, nx]:
                vis[ny, nx] = True; dq.append((ny, nx))
    a[:, :, 3] = np.where(vis, 0, 255)
    return Image.fromarray(a)


def drop_small_islands(im, keep_frac=0.18, scale=2):
    """بيشيل العلامات الصغيرة اللي حوالين الوش (؟ ! قلب) ويسيب الوش نفسه."""
    a = np.array(im); h, w, _ = a.shape
    sm = (a[:, :, 3] > 0)[::scale, ::scale]; H, W = sm.shape
    lab = np.zeros((H, W), np.int32); cur = 0; sizes = {}
    for y in range(H):
        for x in range(W):
            if sm[y, x] and lab[y, x] == 0:
                cur += 1; dq = deque([(y, x)]); lab[y, x] = cur; n = 0
                while dq:
                    cy, cx = dq.popleft(); n += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < H and 0 <= nx < W and sm[ny, nx] and lab[ny, nx] == 0:
                            lab[ny, nx] = cur; dq.append((ny, nx))
                sizes[cur] = n
    if not sizes: return im
    big = max(sizes.values())
    keep = np.isin(lab, [k for k, v in sizes.items() if v >= big * keep_frac])
    full = np.repeat(np.repeat(keep, scale, axis=0), scale, axis=1)[:h, :w]
    a[:, :, 3] = np.where(full, a[:, :, 3], 0)
    return Image.fromarray(a)


def norm(im, frac=0.80, size=320):
    head = im.crop(im.split()[3].getbbox())
    side = int(max(head.width, head.height) / frac)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(head, ((side - head.width) // 2, (side - head.height) // 2), head)
    return canvas.resize((size, size), Image.LANCZOS)


def save(im, name):
    out = norm(drop_small_islands(clear_bg(im)))
    out.quantize(colors=48, method=Image.FASTOCTREE).save(f'{OUT}/{name}.png', optimize=True)
    print(name, os.path.getsize(f'{OUT}/{name}.png') // 1024, 'KB')


for name, src in [('guide', 'REF-01-boy-headwrap-master.png'),
                  ('craft', 'REF-02-girl-hijab-master.png'),
                  ('food', 'REF-03-girl-ponytail-master.png')]:
    save(Image.open(f'{SRC}/{src}'), name)

grid = Image.open(f'{SRC}/REF-09-boy-expression-grid.png')
rows = [(19, 385), (419, 799), (840, 1216)]
cols = [(25, 434), (442, 827), (848, 1236)]
for name, (r, c) in {'think': (1, 1), 'found': (0, 2), 'empty': (2, 0), 'error': (1, 0)}.items():
    y0, y1 = rows[r]; x0, x1 = cols[c]
    save(grid.crop((x0, y0, x1, y1)), f'guide-{name}')

elders = Image.open(f'{SRC}/REF-10-ponytail-grandparents-sheet.png')
save(elders.crop((13, 901, 308, 1217)), 'elder')
save(elders.crop((647, 901, 931, 1217)), 'grandma')
