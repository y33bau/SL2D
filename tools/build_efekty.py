"""Efekty z arkuszy Gemini (art_src/efekty/) do lekkiego atlasu w assets/efekty/.

Uzycie: python tools/build_efekty.py strzyga [siatka=2] [skala=0.7]

Arkusz ma jednolite czarne tlo i po jednym efekcie w kazdym polu siatki.
Skrypt znajduje efekt w polu, wycina go z zapasem, wygasza brzegi do czerni,
pomniejsza i uklada w jeden atlas. Na koncu wypisuje prostokaty do wklejenia
w game.js (FX_RECTS). Gra rysuje te efekty jak swiatlo ('lighter'),
wiec czarne tlo znika samo.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
name = sys.argv[1]
grid = int(sys.argv[2]) if len(sys.argv) > 2 else 2
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 0.7

src = next(p for p in (ROOT / 'art_src/efekty').glob(name + '.*'))
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
H, W = im.shape[:2]
lum = im.max(2)
cw, ch = W // grid, H // grid

pieces = []
for gy in range(grid):
    for gx in range(grid):
        cell = lum[gy * ch:(gy + 1) * ch, gx * cw:(gx + 1) * cw]
        ys, xs = np.where(cell > 30)
        pad = 26
        x0 = max(0, gx * cw + xs.min() - pad)
        x1 = min(W, gx * cw + xs.max() + pad)
        y0 = max(0, gy * ch + ys.min() - pad)
        y1 = min(H, gy * ch + ys.max() + pad)
        part = im[y0:y1, x0:x1].copy()
        # fade the borders to black so no edge of the cut ever shows
        h, w = part.shape[:2]
        fy = np.clip(np.minimum(np.arange(h), np.arange(h)[::-1]) / 14, 0, 1)
        fx = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / 14, 0, 1)
        part *= (fy[:, None] * fx[None, :])[..., None]
        img = Image.fromarray(part.clip(0, 255).astype(np.uint8))
        img = img.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
        pieces.append(img)

# shelf packing, rows as wide as the two widest pieces
gap = 4
limit = max(p.width for p in pieces) * 2 + gap
rects, x, y, row = [], 0, 0, 0
for p in pieces:
    if x + p.width > limit:
        x, y, row = 0, y + row + gap, 0
    rects.append((x, y, p.width, p.height))
    x += p.width + gap
    row = max(row, p.height)
atlas = Image.new('RGB', (max(r[0] + r[2] for r in rects), max(r[1] + r[3] for r in rects)))
for p, r in zip(pieces, rects):
    atlas.paste(p, r[:2])
out = ROOT / 'assets/efekty' / (name + '.webp')
out.parent.mkdir(parents=True, exist_ok=True)
atlas.save(out, quality=90, method=6)
print(out.relative_to(ROOT), atlas.size, out.stat().st_size // 1024, 'kB')
print('FX_RECTS.' + name + '=' + str([list(r) for r in rects]).replace(' ', ''))
