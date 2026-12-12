"""Wycina ikony interfejsu z art_src/rekwizyty/ikony.png do assets/ui.png.

Użycie: python tools/build_ui.py
Wynik (w rzędzie): gromnica zapalona 7x24, gromnica zużyta 7x24, urna 19x24.
"""

import glob
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOCK = 4
FLAME = 5  # tyle górnych wierszy świecy zajmuje płomień

src = Image.open(os.path.join(ROOT, 'art_src', 'rekwizyty', 'ikony.png')).convert('RGBA')
src = src.resize((src.width // BLOCK, src.height // BLOCK), Image.NEAREST)


def cut(x0, x1):
    c = src.crop((x0, 0, x1 + 1, src.height))
    return c.crop(c.getbbox())


candle, urn = cut(45, 51), cut(135, 153)
spent = candle.copy()
for y in range(spent.height):
    for x in range(spent.width):
        r, g, b, a = spent.getpixel((x, y))
        if y < FLAME:
            a = 0
        m = (r + g + b) // 3
        spent.putpixel((x, y), (int(m * 0.30 + 14), int(m * 0.24 + 8), int(m * 0.26 + 10), a))
out = Image.new('RGBA', (33, 24))
for im, x in ((candle, 0), (spent, 7), (urn, 14)):
    out.paste(im, (x, 0))
out.save(os.path.join(ROOT, 'assets', 'ui.png'), optimize=True)
print('assets/ui.png', out.size)

# Ramki pasków i okien z NightBrand (pikselowy zestaw HUD). Uruchamiane tylko,
# gdy podasz folder assets gry NightBrand: python tools/build_ui.py <assets>
FRAMES = (  # początek nazwy pliku w assets/ui, wycinek x (None = całość)
    ('8292c0cd9b', None),  # lewy koniec z rubinem
    ('da36bba361', (12, 22)),  # listwa paska życia
    ('5220bb73d7', None),  # prawy koniec
    ('10072147e3', None),  # czaszka lewa
    ('17d7e86d02', (28, 38)),  # listwa paska bossa
    ('408eed1681', None),  # czaszka prawa
    ('31487a9c4d', None),  # narożnik okna
)
if len(sys.argv) > 1:
    parts = []
    for name, crop in FRAMES:
        im = Image.open(glob.glob(os.path.join(sys.argv[1], 'ui', name + '*.png'))[0]).convert('RGBA')
        parts.append(im.crop((crop[0], 0, crop[1], im.height)) if crop else im)
    sheet = Image.new('RGBA', (sum(p.width for p in parts), max(p.height for p in parts)))
    x = 0
    for p in parts:
        sheet.paste(p, (x, 0))
        print('x', x, p.size)
        x += p.width
    sheet.save(os.path.join(ROOT, 'assets', 'ui_ramki.png'), optimize=True)
