"""Składa arkusze bohatera art_src/bohater/bohater_A..E.png w assets/bohater.png.

Użycie: python tools/build_hero.py
Wejście: 1536x1024, siatka 4x2, komórka 384x512, piksel sztuki = blok 4x4,
linia podłoża na 460 px komórki. Wynik: 8 kolumn x 5 wierszy (A..E), komórka
96x128, 1 piksel = 1 piksel sztuki, stopy na wysokości 115.
"""

import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CW, CH = 96, 128

out = Image.new('RGBA', (CW * 8, CH * 5))
for row, name in enumerate('ABCDE'):
    src = Image.open(os.path.join(ROOT, 'art_src', 'bohater', f'bohater_{name}.png')).convert('RGBA')
    if src.size != (1536, 1024):
        raise SystemExit(f'bohater_{name}.png ma rozmiar {src.size}, a powinien 1536x1024.')
    src = src.resize((384, 256), Image.NEAREST)
    for i in range(8):
        x, y = i % 4 * CW, i // 4 * CH
        out.paste(src.crop((x, y, x + CW, y + CH)), (i * CW, row * CH))
out.save(os.path.join(ROOT, 'assets', 'bohater.png'), optimize=True)
print('assets/bohater.png', out.size)
