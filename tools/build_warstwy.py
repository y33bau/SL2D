"""Warstwa z przodu (art_src/warstwy_przod/<kraina>.png) do atlasow w assets/warstwy/.

Uzycie: python tools/build_warstwy.py [kraina ...]   (bez nazw: wszystkie)

Kazdy arkusz z ChatGPT ma przezroczyste tlo, u gory elementy zwisajace od
gornej krawedzi, na dole elementy wyrastajace od dolnej (art_src/ZLECENIE_WARSTWY_PRZOD.md).
Skrypt:
- znajduje elementy (sasiednie listki laczy w jeden element),
- ustala, czy element wisi u gory, czy stoi na dole,
- sciemnia go prawie do sylwetki, dodaje cienka ciepla obwodke od prawej gory
  (swiatlo zacmienia) i lekko rozmywa, bo jest tuz przy kamerze,
- pomniejsza i uklada w atlas,
- wypisuje tablice FG_RECTS do game.js: [x, y, szer, wys, 1 = gora / 0 = dol].
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'art_src/warstwy_przod'
OUT = ROOT / 'assets/warstwy'
SCALE = 0.62     # wysokie elementy maja w grze ok. 50 jednostek, 6 px na jednostke
DARK = 0.58      # ile jasnosci zostaje
TINT = np.array([16, 9, 15], np.float32)    # sliwkowa czern, w ktora schodza kolory
RIM = np.array([255, 150, 90], np.float32)  # cieple swiatlo od prawej gory
PAD = 6
WIDEST = 720     # szerszy element to dwa stykajace sie elementy


def elements(alpha):
    """Boxes of the separate elements: in each row (upper and lower half of the
    sheet) the elements are told apart by empty columns between them."""
    H = alpha.shape[0]
    mask = alpha > 8
    boxes = []
    for top, rows in ((1, slice(0, H // 2)), (0, slice(H // 2, H))):
        half = mask[rows]
        cols = half.sum(0)
        on = cols > 0
        runs, x = [], 0
        while x < len(on):
            if not on[x]:
                x += 1
                continue
            x0 = x
            while x < len(on) and on[x]:
                x += 1
            if runs and x0 - runs[-1][1] < 14:
                runs[-1][1] = x
            else:
                runs.append([x0, x])
        # elements that touch each other: split a too wide group where it is thinnest
        soft = np.convolve(cols, np.ones(9) / 9, 'same')
        i = 0
        while i < len(runs):
            x0, x1 = runs[i]
            lo, hi = x0 + max(150, (x1 - x0) // 5), x1 - max(150, (x1 - x0) // 5)
            if hi > lo:
                cut = lo + int(np.argmin(soft[lo:hi]))
                # too wide for one element, or nearly empty at its thinnest
                if x1 - x0 > WIDEST or soft[cut] < .06 * soft[x0:x1].max():
                    runs[i:i + 1] = [[x0, cut], [cut, x1]]
                    continue
            i += 1
        for x0, x1 in runs:
            if cols[x0:x1].sum() < 1500:
                continue
            ys = np.nonzero(half[:, x0:x1].any(1))[0]
            off = rows.start
            boxes.append((x0, off + ys.min(), x1, off + ys.max() + 1, top))
    return boxes


def treat(rgba):
    """Near-silhouette with a warm rim from the upper right, softly out of focus."""
    rgb = rgba[..., :3].astype(np.float32)
    a = rgba[..., 3].astype(np.float32) / 255
    # premultiplied blur keeps the edges from going dark or haloed
    pre = np.dstack([rgb * a[..., None], a])
    pre = cv2.GaussianBlur(pre, (0, 0), 1.6)
    a = pre[..., 3]
    rgb = pre[..., :3] / np.maximum(a, 1e-4)[..., None]
    lum = rgb @ np.array([.3, .59, .11], np.float32)
    col = TINT + (rgb * .55 + lum[..., None] * .45) * DARK
    # rim: where the element ends towards the upper right
    shifted = np.zeros_like(a)
    s = 7
    shifted[s:, :-s] = a[:-s, s:]
    rim = np.clip(a - shifted, 0, 1)
    rim = cv2.GaussianBlur(rim, (0, 0), 1.2) * a
    col = col + RIM[None, None] * rim[..., None] * .7
    out = np.dstack([np.clip(col, 0, 255), np.clip(a * 255, 0, 255)])
    return out.astype(np.uint8)


def build(name):
    src = np.array(Image.open(SRC / f'{name}.png').convert('RGBA'))
    H = src.shape[0]
    boxes = elements(src[..., 3])
    # the whole sheet is treated at once, carried on past its top and bottom
    # edge, so the rim lights only real outlines, never a cut
    E = 24
    look = treat(np.pad(src, ((E, E), (0, 0), (0, 0)), mode='edge'))[E:-E]
    parts = []
    for x0, y0, x1, y1, top in boxes:
        if not (y0 < H * .03 if top else y1 > H * .97):
            print(f'  {name}: pominieto element {x0},{y0}-{x1},{y1} (nie dotyka krawedzi obrazu)')
            continue
        cut = look[y0:y1, x0:x1].copy()
        # a side where two touching elements were parted fades out softly
        ramp = np.linspace(0, 1, 18, dtype=np.float32)
        a = cut[..., 3].astype(np.float32)
        if cut[:, 0, 3].max() > 8:
            a[:, :18] *= ramp
        if cut[:, -1, 3].max() > 8:
            a[:, -18:] *= ramp[::-1]
        cut[..., 3] = a.astype(np.uint8)
        cut = np.pad(cut, ((PAD, PAD), (PAD, PAD), (0, 0)))
        im = Image.fromarray(cut, 'RGBA')
        im = im.resize((max(1, round(im.width * SCALE)), max(1, round(im.height * SCALE))), Image.LANCZOS)
        # the edge it hangs from or stands on stays flat: trim the padding there
        p = round(PAD * SCALE)
        im = im.crop((0, p, im.width, im.height)) if top else im.crop((0, 0, im.width, im.height - p))
        parts.append((im, 1 if top else 0, x0))
    parts.sort(key=lambda q: (-q[1], q[2]))
    # shelf pack
    width = 1400
    x = y = shelf = 0
    rects = []
    for im, top, _ in parts:
        if x + im.width > width:
            x, y, shelf = 0, y + shelf + 4, 0
        rects.append([x, y, im.width, im.height, top])
        x += im.width + 4
        shelf = max(shelf, im.height)
    atlas = Image.new('RGBA', (width, y + shelf), (0, 0, 0, 0))
    for (im, _, _), r in zip(parts, rects):
        atlas.alpha_composite(im, (r[0], r[1]))
    used = max(r[0] + r[2] for r in rects)
    atlas = atlas.crop((0, 0, used, atlas.height))
    OUT.mkdir(parents=True, exist_ok=True)
    atlas.save(OUT / f'{name}.webp', quality=88, method=6, exact=True)
    kb = (OUT / f'{name}.webp').stat().st_size // 1024
    print(f'  {name}: {sum(r[4] for r in rects)} u gory, {sum(1 - r[4] for r in rects)} na dole, '
          f'{atlas.width}x{atlas.height}, {kb} kB')
    return rects


def main():
    names = sys.argv[1:] or sorted(p.stem for p in SRC.glob('*.png'))
    table = {n: build(n) for n in names}
    print('const FG_RECTS = {')
    for n, rects in table.items():
        print(f"    {n}:{rects},".replace(' ', ''))
    print('  };')


if __name__ == '__main__':
    main()
