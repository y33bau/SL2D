"""Tnie arkusz wroga z Gemini (siatka 4x4 na purpurze) na 16 klatek.

Użycie: python tools/build_moby.py <arkusz.png|jpg> <nazwa> [--osobno 14,15]

- bierze prawdziwą przezroczystość z PNG, a gdy jej nie ma, wycina purpurę
  #FF00FF razem z różową obwódką (także z plików JPEG); przerywa, gdy tło
  to namalowana szachownica,
- dzieli arkusz na 16 pól; kapelusze, krople i pióra zostają w klatce, a w
  klatkach z --osobno (liczone od 1) wszystko poza postacią idzie do osobnych
  plików, np. kruk Krukarza, który w grze leci jako pocisk,
- mierzy stopy: klatki na ziemi stają na jednej linii, klatki w powietrzu
  zachowują wysokość nad ziemią ze swojego pola,
- zapisuje art_src/moby/<nazwa>/k00..k15.png, dodatki, podgląd i ruch.
Wymaga Pillow, numpy i opencv-python.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
import cv2

ROOT = Path(__file__).resolve().parents[1]


def key(rgb):
    """Przezroczystość z odległości od purpury, kolor bez różowej poświaty."""
    c = rgb.astype(np.float32)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    m = np.minimum(r, b) - g  # jak bardzo piksel jest purpurowy
    # tło ma zielony 0, więc przy szarym kolorze postaci m = (1 - alfa) * 255;
    # mgła i woda są półprzezroczyste i jasne, więc liczymy alfę wprost z tego
    alpha = 1 - np.clip((m - 20) / 225, 0, 1)
    a = np.maximum(alpha, 1e-3)[..., None]
    pure = (c - (1 - a) * np.array([255, 0, 255], np.float32)) / a
    out = np.clip(pure, 0, 255)
    # resztki purpury: czerwony i niebieski razem ponad zielonym, wszędzie
    # (skóra ma niebieski pod zielonym, pióra czerwony przy zielonym, więc zostają)
    over = np.clip(np.minimum(out[..., 0], out[..., 2]) - out[..., 1] - 6, 0, None)
    out[..., 0] -= over
    out[..., 2] -= over
    # brzeg o pół piksela węższy, bo tam siedzi najwięcej poświaty
    alpha = cv2.erode(alpha, np.ones((3, 3), np.uint8)) * .5 + alpha * .5
    alpha[alpha < .04] = 0
    return np.dstack([out, alpha * 255]).astype(np.uint8)


def load(src):
    im = Image.open(src)
    if 'A' in im.getbands() or 'transparency' in im.info:
        rgba = np.array(im.convert('RGBA'))
        if (rgba[..., 3] < 8).mean() > .2:  # co najmniej piąta część obrazu przezroczysta
            rgba[rgba[..., 3] < 8] = 0
            return rgba
    rgb = np.array(im.convert('RGB'))
    corner = rgb[:64, :64].reshape(-1, 3).astype(int)
    if (np.abs(corner - [255, 0, 255]).sum(axis=1) < 90).mean() < .5:
        sys.exit('Tło nie jest ani przezroczyste, ani purpurowe. Szachownica namalowana zamiast prawdziwej przezroczystości? '
                 'Poproś Gemini: "Real transparent background (alpha), PNG, no checkerboard".')
    return key(rgb)


def main():
    src, name = Path(sys.argv[1]), sys.argv[2]
    apart = {int(x) for x in sys.argv[sys.argv.index('--osobno') + 1].split(',')} if '--osobno' in sys.argv else set()
    out = ROOT / 'art_src' / 'moby' / name
    out.mkdir(parents=True, exist_ok=True)
    sheet = load(src)
    H, W = sheet.shape[:2]
    cw, ch = W // 4, H // 4
    frames, extras = [], []
    for i in range(16):
        r, c = divmod(i, 4)
        cell = sheet[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]
        solid = cell[..., 3] > 60
        grown = cv2.dilate(solid.astype(np.uint8), np.ones((7, 7), np.uint8))
        n, lab = cv2.connectedComponents(grown)
        n -= 1
        sizes = [int((solid & (lab == k)).sum()) for k in range(1, n + 1)]
        body = 1 + int(np.argmax(sizes))
        drop = np.zeros_like(solid)  # tylko pyłki i części wycięte osobno; mgła i krople zostają
        for j, size in enumerate(sizes):
            if j + 1 == body:
                continue
            if size < 30:  # pyłki z brzegu purpury odpadają
                drop |= lab == j + 1
                continue
            if i + 1 in apart and size > 400:
                ys, xs = np.nonzero(lab == j + 1)
                part = cell.copy(); part[lab != j + 1, 3] = 0
                part = part[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
                extras.append((i, part, int(xs.min()), int(ys.min())))
                drop |= lab == j + 1
        cell = cell.copy(); cell[drop, 3] = 0
        ys, xs = np.nonzero(cell[..., 3] > 60)
        touch = ys.min() == 0 or xs.min() == 0 or ys.max() == ch - 1 or xs.max() == cw - 1
        frames.append(dict(img=cell, top=int(ys.min()), bottom=int(ys.max()), left=int(xs.min()), right=int(xs.max()), touch=bool(touch)))
    # ziemia każdego rzędu: najczęstsza dolna krawędź klatek stojących
    for r in range(4):
        row = [frames[r * 4 + c]['bottom'] for c in range(4)]
        ground = int(np.median(sorted(row)[1:]))
        for c in range(4):
            f = frames[r * 4 + c]
            f['air'] = max(0, ground - f['bottom']) if ground - f['bottom'] > ch * .04 else 0
    # oś ciała: środek masy w pasie bioder (40–75% wysokości postaci)
    for f in frames:
        a = f['img'][..., 3].astype(np.float32)
        h = f['bottom'] - f['top']
        band = a[f['top'] + int(h * .4):f['top'] + int(h * .75)]
        cols = band.sum(axis=0)
        f['axis'] = float((cols * np.arange(len(cols))).sum() / max(cols.sum(), 1))
    # wspólne płótno: stopy na 90%, oś na środku
    left = max(f['axis'] - f['left'] for f in frames) + 8
    right = max(f['right'] - f['axis'] for f in frames) + 8
    up = max(f['bottom'] + f['air'] - f['top'] for f in frames) + 8
    w, h = int(left + right), int(up / .9)
    info = []
    for i, f in enumerate(frames):
        im = Image.fromarray(f['img'])
        canvas = Image.new('RGBA', (w, h))
        dx = int(round(left - f['axis']))
        dy = int(round(h * .9 - f['air'] - f['bottom']))
        canvas.alpha_composite(im, (dx, dy))
        canvas.save(out / f'k{i:02d}.png')
        info.append(dict(frame=i, air=f['air'], touches_edge=f['touch']))
    for k, (i, part, x, y) in enumerate(extras):
        Image.fromarray(part).save(out / f'dodatek{k}_z_klatki{i:02d}.png')
    (out / 'klatki.json').write_text(json.dumps(dict(size=[w, h], ground=round(h * .9), axis=round(left), stand=round(h * .9 - (frames[0]['top'] + round(h * .9 - frames[0]['bottom']) )), frames=info), indent=1), 'utf-8')
    # podgląd: 16 klatek na ciemnym tle z linią ziemi
    s = 220 / h
    pw, ph = int(w * s), 220
    prev = Image.new('RGB', (pw * 4, ph * 4), (22, 18, 20))
    d = ImageDraw.Draw(prev)
    for i in range(16):
        im = Image.open(out / f'k{i:02d}.png').resize((pw, ph), Image.LANCZOS)
        x, y = i % 4 * pw, i // 4 * ph
        d.line([(x, y + int(ph * .9)), (x + pw, y + int(ph * .9))], fill=(90, 60, 40))
        d.line([(x + int(left * s), y), (x + int(left * s), y + ph)], fill=(45, 40, 50))
        prev.paste(im, (x, y), im)
        d.text((x + 4, y + 4), str(i + 1), fill=(230, 200, 120))
    prev.save(out / 'podglad.png')
    print(name, 'płótno', w, h, 'dodatki', len(extras), 'w powietrzu', [i + 1 for i, f in enumerate(frames) if f['air']],
          'dotyka brzegu', [i + 1 for i, f in enumerate(frames) if f['touch']])


if __name__ == '__main__':
    main()
