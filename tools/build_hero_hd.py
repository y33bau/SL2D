"""Składa malowane arkusze art_src/hd/bohater/bohater_A..E.png w assets/hd/bohater.webp.

Użycie: python tools/build_hero_hd.py   (wymaga Pillow i numpy)
Generator nie trzyma się równo siatki 4x2, więc każda postać jest wycinana jako
osobny kształt i wyrównywana do tej samej klatki starego, pikselowego arkusza
z art_src/bohater/. Wynik: 8 kolumn x 5 wierszy (A..E), klatka 96x128 jednostek
świata, 4 piksele na jednostkę, stopy na wysokości 115.
"""

import os

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = 4
CW, CH, FEET = 96, 128, 115


def blobs(mask):
    """Etykiety połączonych obszarów (liczone na obrazie zmniejszonym 2x)."""
    h, w = mask.shape
    m = mask.reshape(h // 2, 2, w // 2, 2).any((1, 3))
    lab = np.zeros(m.shape, int)
    n = 0
    for sy, sx in zip(*np.nonzero(m)):
        if lab[sy, sx]:
            continue
        n += 1
        lab[sy, sx] = n
        stack = [(sy, sx)]
        while stack:
            y, x = stack.pop()
            for a in range(max(0, y - 1), min(m.shape[0], y + 2)):
                for b in range(max(0, x - 1), min(m.shape[1], x + 2)):
                    if m[a, b] and not lab[a, b]:
                        lab[a, b] = n
                        stack.append((a, b))
    return lab.repeat(2, 0).repeat(2, 1) * mask, n


def figures(sheet):
    """Osiem postaci: (wycinek, wycinek samego ciała do wyrównania)."""
    px = np.array(sheet)
    px[px[..., 3] < 12] = 0
    lab, n = blobs(px[..., 3] > 40)
    size = np.bincount(lab.ravel(), minlength=n + 1)
    size[0] = 0
    main = sorted(np.argsort(size)[-8:])
    box = {}
    for i in main:
        ys, xs = np.nonzero(lab == i)
        box[i] = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    order = sorted(main, key=lambda i: (box[i][3] > 600, box[i][0] + box[i][2]))
    assert [box[i][3] > 600 for i in order] == [False] * 4 + [True] * 4, [box[i] for i in order]
    owner = np.zeros(n + 1, int)
    for i in range(1, n + 1):
        if i in box:
            owner[i] = i
        elif size[i] > 6:  # iskry i dym należą do najbliższej postaci
            ys, xs = np.nonzero(lab == i)
            x, y = xs.mean(), ys.mean()
            owner[i] = min(main, key=lambda j: max(box[j][0] - x, 0, x - box[j][2]) + max(box[j][1] - y, 0, y - box[j][3]))
    own = owner[lab]
    # miękkie brzegi (alfa 12-40) dostaje postać, do której przylegają
    for _ in range(3):
        for ax in (0, 1):
            for d in (1, -1):
                near = np.roll(own, d, ax)
                own = np.where((own == 0) & (px[..., 3] > 0), near, own)
    out = []
    for i in order:
        a = px.copy()
        a[own != i] = 0
        ys, xs = np.nonzero(a[..., 3])
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        out.append((Image.fromarray(a[y0:y1, x0:x1]), tuple(int(v) for v in (box[i][0] - x0, box[i][1] - y0, box[i][2] - x0, box[i][3] - y0))))
    return out


def other_leg(cell):
    """Trzecia klatka biegu: na arkuszu prowadzi ta sama noga co w pierwszej.

    Dalsza noga jest w cieniu, więc przyciemniamy przednią i rozjaśniamy tylną.
    """
    a = np.array(cell).astype(float)
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]] / K
    steel = a[..., 0] - a[..., 2] < 60  # bez płaszcza i tabardu
    ramp = lambda v: np.clip(v, 0, 1)
    front = ramp((y - 90) / 5) * ramp((x - 53) / 4) * steel
    back = ramp((y - 97) / 4) * ramp((x - 37) / 2) * ramp((52 - x) / 4) * steel
    a[..., :3] *= (1 - 0.45 * front + 0.55 * back)[..., None]
    return Image.fromarray(a.clip(0, 255).astype('uint8'))


def old_frame(sheet, i):
    c = sheet.crop((i % 4 * 384, i // 4 * 512, i % 4 * 384 + 384, i // 4 * 512 + 512))
    return np.array(c.resize((CW, CH), Image.NEAREST).getchannel('A')) > 128


atlas = Image.new('RGBA', (CW * K * 8, CH * K * 5))
for row, name in enumerate('ABCDE'):
    new = figures(Image.open(os.path.join(ROOT, 'art_src', 'hd', 'bohater', f'bohater_{name}.png')).convert('RGBA'))
    old_sheet = Image.open(os.path.join(ROOT, 'art_src', 'bohater', f'bohater_{name}.png')).convert('RGBA')
    old = [old_frame(old_sheet, i) for i in range(8)]
    # jedna skala dla całego ruchu, żeby postać w nim nie rosła i nie malała
    ratio = []
    for (im, b), o in zip(new, old):
        ys, xs = np.nonzero(o)
        ratio.append((o.sum() / (np.array(im.getchannel('A')) > 128).sum()) ** 0.5)
    scale = [float(np.median(ratio[:4]))] * 4 + [float(np.median(ratio[4:]))] * 4
    if name == 'D':  # skok, spadanie i blok to osobne pozy
        scale[6:] = [float(np.median(ratio[:4]))] * 2
    if name == 'E':  # śmierć wychodziła większa od reszty
        scale[4:] = [(scale[0] + scale[4]) / 2] * 4
    print(name, 'jednostek na piksel', [round(v, 3) for v in scale])
    for i, ((im, b), o) in enumerate(zip(new, old)):
        s = scale[i]
        size = [max(1, round(v * s * K)) for v in im.size]
        big = im.resize(size, Image.LANCZOS)
        small = np.array(im.resize([max(1, round(v * s)) for v in im.size], Image.BOX).getchannel('A')) > 100
        top = FEET - b[3] * s  # najniższy punkt ciała na linii stóp
        # przesunięcie w poziomie: największe pokrycie ze starą klatką
        t = round(top)
        y0, y1 = max(0, t), min(CH, t + small.shape[0])
        best, x = -1, 0
        for tx in range(-20, CW):
            x0, x1 = max(0, tx), min(CW, tx + small.shape[1])
            if x1 <= x0 or y1 <= y0:
                continue
            hit = (small[y0 - t:y1 - t, x0 - tx:x1 - tx] & o[y0:y1, x0:x1]).sum()
            if hit > best:
                best, x = hit, tx
        cell = Image.new('RGBA', (CW * K, CH * K))
        px, py = x * K, round(top * K)
        if px < 0 or px + size[0] > CW * K or py < 0:
            print('  klatka', row * 8 + i, 'wychodzi poza komórkę:', px, px + size[0], py)
        cell.paste(big, (px, py))
        if name == 'A' and i == 6:
            cell = other_leg(cell)
        atlas.paste(cell, (i * CW * K, row * CH * K))
path = os.path.join(ROOT, 'assets', 'hd', 'bohater.webp')
atlas.save(path, quality=92, method=6)
print(atlas.size, os.path.getsize(path) // 1024, 'KB')
