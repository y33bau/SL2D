"""Przygotowuje tło krainy z grafik 1536x1024 z art_src/<pakiet>/.

Użycie: python tools/build_backgrounds.py [pakiet]      (domyślnie tlo1)

Jeden piksel sztuki to blok 4x4 obrazu, więc obrazy są zmniejszane do 384x256
najbliższym sąsiadem i rysowane w grze 1:1. Niebo jest dopełniane do 480x270.
Warstwy są przedłużane w dół pełnym kolorem, żeby kamera nie odsłoniła dziury.
Wynik: assets/<pakiet>_<nazwa>.png
"""

import os
import random
import sys
from collections import Counter

from PIL import Image

W, H = 480, 270
BLOCK = 4
LAYER_H = H + 160
PERIOD = 8  # okres wzoru ditheringu nieba
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(pack, name):
    im = Image.open(os.path.join(ROOT, 'art_src', pack, name + '.png')).convert('RGBA')
    return im.resize((im.width // BLOCK, im.height // BLOCK), Image.NEAREST)


def build_sky(src):
    """Dokłada paski po bokach z samego gradientu (bez kopiowania chmur i gwiazd)."""
    src = src.convert('RGB')
    sw, sh = src.size
    left = (W - sw) // 2
    out = Image.new('RGB', (W, H))
    out.paste(src, (left, 0))
    for y in range(sh):
        row = [src.getpixel((x, y)) for x in range(sw)]
        for x in list(range(left)) + list(range(left + sw, W)):
            phase = (x - left) % PERIOD
            out.putpixel((x, y), Counter(row[phase::PERIOD]).most_common(1)[0][0])
    rnd = random.Random(9)
    for _ in range(12):
        x = rnd.randrange(left)
        out.putpixel((x if rnd.random() < 0.5 else W - 1 - x, rnd.randrange(80)), (0xD8, 0xC8, 0xB8))
    for y in range(sh, H):
        out.paste(out.crop((0, y - PERIOD, W, y - PERIOD + 1)), (0, y))
    return out


def build_layer(src):
    out = Image.new('RGBA', (src.width, LAYER_H))
    for p in src.get_flattened_data() if hasattr(src, 'get_flattened_data') else src.getdata():
        if 0 < p[3] < 255:
            raise SystemExit('Warstwa ma półprzezroczyste piksele: trzeba ją najpierw oczyścić.')
    out.paste(src, (0, 0))
    out.paste(src.crop((0, src.height - 1, src.width, src.height)).resize((src.width, LAYER_H - src.height)), (0, src.height))
    return out


def main():
    pack = sys.argv[1] if len(sys.argv) > 1 else 'tlo1'
    for name in ('niebo', 'daleko', 'srodek', 'blisko'):
        src = load(pack, name)
        out = build_sky(src) if name == 'niebo' else build_layer(src)
        path = os.path.join(ROOT, 'assets', f'{pack}_{name}.png')
        out.save(path, optimize=True)
        print(os.path.relpath(path, ROOT), out.size, os.path.getsize(path), 'B')


main()
