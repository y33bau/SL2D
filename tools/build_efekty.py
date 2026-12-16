"""Efekty z arkuszy Gemini (art_src/efekty/) do lekkich atlasow w assets/efekty/.

Uzycie: python tools/build_efekty.py [nazwa ...]   (bez nazw: wszystkie arkusze)

Kazdy arkusz ma jednolite tlo i po jednym efekcie w polu siatki
(2x2, a otoczenie i swiatla 3x3).
- Tlo czarne: efekt swieci. Atlas zostaje na czerni, gra dodaje go jak swiatlo.
- Tlo purpurowe (#FF00FF): efekt z materii. Skrypt zdejmuje purpure,
  odzyskuje prawdziwe kolory brzegow i zapisuje przezroczystosc.
Skrypt znajduje efekt w polu, wycina z zapasem, wygasza brzegi, pomniejsza
i uklada w atlas. Na koncu wypisuje prostokaty do tablicy FX_RECTS w game.js.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'art_src/efekty'
GRID = {'otoczenie': 3, 'swiatla': 3, 'wrogowie_zapowiedzi': 3, 'wrogowie_swiatla': 3, 'wrogowie_materia': 3, 'dodatki': 3}
SCALE = 0.7


def key_magenta(rgb):
    """Alpha from how much a pixel is the magenta background, colours unmixed.

    Magenta adds to red and blue alike and nothing to green, so what red and
    blue both have above green is the share of the background in the pixel.
    """
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    spill = np.clip(np.minimum(r, b) - g, 0, 255)
    alpha = np.clip((250 - spill) / 225, 0, 1)
    alpha[alpha < .04] = 0
    a = np.maximum(alpha, 1e-3)[..., None]
    bg = np.array([255, 0, 255], np.float32)
    fg = np.clip((rgb - (1 - a) * bg) / a, 0, 255)
    # any pink left goes grey
    left = np.clip(np.minimum(fg[..., 0], fg[..., 2]) - fg[..., 1], 0, None)
    fg[..., 0] -= left
    fg[..., 2] -= left
    return np.clip(fg, 0, 255), alpha


def build(name):
    src = next(SRC.glob(name + '.*'))
    rgb = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
    H, W = rgb.shape[:2]
    corner = rgb[4, 4]
    matter = corner[1] < 60 and corner[0] > 180 and corner[2] > 180
    if matter:
        rgb, alpha = key_magenta(rgb)
        seen = alpha > .12
    else:
        alpha = None
        seen = rgb.max(2) > 30
    grid = GRID.get(name, 2)
    cw, ch = W // grid, H // grid
    pieces = []
    for gy in range(grid):
        for gx in range(grid):
            ys, xs = np.where(seen[gy * ch:(gy + 1) * ch, gx * cw:(gx + 1) * cw])
            pad = 26
            x0 = max(0, gx * cw + xs.min() - pad)
            x1 = min(W, gx * cw + xs.max() + pad)
            y0 = max(0, gy * ch + ys.min() - pad)
            y1 = min(H, gy * ch + ys.max() + pad)
            h, w = y1 - y0, x1 - x0
            fy = np.clip(np.minimum(np.arange(h), np.arange(h)[::-1]) / 14, 0, 1)
            fx = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / 14, 0, 1)
            fade = fy[:, None] * fx[None, :]
            if matter:
                part = np.dstack([rgb[y0:y1, x0:x1], alpha[y0:y1, x0:x1] * fade * 255])
                img = Image.fromarray(part.clip(0, 255).astype(np.uint8), 'RGBA')
            else:
                part = rgb[y0:y1, x0:x1] * fade[..., None]
                img = Image.fromarray(part.clip(0, 255).astype(np.uint8))
            pieces.append(img.resize((round(w * SCALE), round(h * SCALE)), Image.LANCZOS))

    # shelf packing, rows about as wide as the widest pieces side by side
    gap = 4
    limit = max(p.width for p in pieces) * (3 if grid == 3 else 2) + gap * 2
    rects, x, y, row = [], 0, 0, 0
    for p in pieces:
        if x + p.width > limit:
            x, y, row = 0, y + row + gap, 0
        rects.append((x, y, p.width, p.height))
        x += p.width + gap
        row = max(row, p.height)
    size = (max(r[0] + r[2] for r in rects), max(r[1] + r[3] for r in rects))
    atlas = Image.new('RGBA' if matter else 'RGB', size)
    for p, r in zip(pieces, rects):
        atlas.paste(p, r[:2])
    out = ROOT / 'assets/efekty' / (name + '.webp')
    out.parent.mkdir(parents=True, exist_ok=True)
    atlas.save(out, quality=90, method=6, exact=matter)
    print(f'  {out.relative_to(ROOT)} {atlas.size} {out.stat().st_size // 1024} kB', file=sys.stderr)
    return f"{name}:[{int(not matter)},{str([list(r) for r in rects]).replace(' ', '')}]"


names = sys.argv[1:] or sorted(p.stem for p in SRC.iterdir())
print('  const FX_RECTS = {' + ',\n    '.join(build(n) for n in names) + '};')
