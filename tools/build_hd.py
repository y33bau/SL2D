"""Buduje grafikę HD gry: malowane tła, tekstury podłoża, rekwizyty i postacie.

Użycie: python tools/build_hd.py <folder assets gry NightBrand>
Wynik: assets/hd/*.webp i assets/hd/hd.js (położenie rekwizytów w atlasie).

Tła, tekstury i rekwizyty pochodzą z NightBrand. Bohater, Mamuna, dzwon
i gromnica to pikselowe grafiki z art_src/ powiększone z wygładzeniem (Scale2x).
Docelowo zastąpią je malowane arkusze z art_src/hd/ (patrz ZLECENIE_HD.md).
"""

import glob
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'hd')
NB = sys.argv[1]
PX = 4  # piksele atlasu na jednostkę świata gry


def nb(folder, name):
    return Image.open(glob.glob(os.path.join(NB, folder, name + '*'))[0])


def save(im, name, q=86):
    path = os.path.join(OUT, name + '.webp')
    im.save(path, quality=q, method=6)
    print(name, im.size, os.path.getsize(path) // 1024, 'KB')


# ------------------------------------------------------------------ tła
def eclipse(im, cx, cy, r):
    """Maluje czarne słońce ze złotą obręczą i czerwoną koroną."""
    w, h = im.size
    x, y, s = cx * w, cy * h, 4
    ring = lambda size, rad: (x - rad, y - rad, x + rad, y + rad)
    for rad, blur, col in ((r * 3.4, r * 1.5, (92, 22, 14)), (r * 1.9, r * 0.6, (150, 52, 24)), (r * 1.18, r * 0.12, (236, 150, 78))):
        glow = Image.new('RGB', im.size)
        ImageDraw.Draw(glow).ellipse(ring(im.size, rad), fill=col)
        im = ImageChops.screen(im, glow.filter(ImageFilter.GaussianBlur(blur)))
    disc = Image.new('L', (w, h))
    big = Image.new('L', (int(r * 2.4) * s, int(r * 2.4) * s))
    c = big.width / 2
    ImageDraw.Draw(big).ellipse((c - r * s, c - r * s, c + r * s, c + r * s), fill=255)
    small = big.resize((big.width // s, big.height // s), Image.LANCZOS)
    disc.paste(small, (int(x - small.width / 2), int(y - small.height / 2)))
    im.paste((6, 2, 5), (0, 0), disc)
    return im


def warm(im, mul):
    r, g, b = im.convert('RGB').split()
    return Image.merge('RGB', [c.point(lambda v, m=m: min(255, int(v * m))) for c, m in zip((r, g, b), mul)])


save(eclipse(warm(nb('tla', '97b8d8b5'), (1.08, 0.88, 0.86)), 0.47, 0.115, 46), 'tlo_wies')
save(eclipse(warm(nb('tla', 'c8c3968e'), (1.05, 0.86, 0.84)), 0.655, 0.115, 52), 'tlo_pozar')

# ------------------------------------------------------------------ tekstury podłoża
for src, name, mul, sat in (
    ('41f155', 'ziemia', (0.98, 0.72, 0.62), 0.8),
    ('fddc73', 'skala', (0.95, 0.80, 0.80), 0.9),
    ('1fa4f8', 'popiol', (1.05, 0.88, 0.86), 0.8),
    ('971125', 'drewno', (1.0, 0.82, 0.70), 0.9),
):
    im = warm(nb('tekstury', src), mul).resize((1024, 1024), Image.LANCZOS)
    save(ImageEnhance.Color(im).enhance(sat), name, 80)


# ------------------------------------------------------------------ powiększanie grafik pikselowych
def scale2x(im):
    """Scale2x: podwaja rozmiar i wygładza ukośne krawędzie."""
    w, h = im.size
    p = im.load()
    out = Image.new('RGBA', (w * 2, h * 2))
    q = out.load()
    clear = (0, 0, 0, 0)
    for y in range(h):
        for x in range(w):
            e = p[x, y]
            b = p[x, y - 1] if y else clear
            d = p[x - 1, y] if x else clear
            f = p[x + 1, y] if x < w - 1 else clear
            k = p[x, y + 1] if y < h - 1 else clear
            split = b != k and d != f
            q[2 * x, 2 * y] = d if split and d == b else e
            q[2 * x + 1, 2 * y] = f if split and b == f else e
            q[2 * x, 2 * y + 1] = d if split and d == k else e
            q[2 * x + 1, 2 * y + 1] = f if split and k == f else e
    return out


def premul_filter(im, fn):
    """Filtr bez ciemnej obwódki wokół przezroczystości."""
    a = im.getchannel('A')
    rgb = Image.composite(im.convert('RGB'), Image.new('RGB', im.size), a)
    rgb, a2 = fn(rgb), fn(a)
    pr, pa = rgb.load(), a2.load()
    out = Image.new('RGBA', rgb.size)
    po = out.load()
    for y in range(out.height):
        for x in range(out.width):
            al = pa[x, y]
            if al > 4:
                po[x, y] = tuple(min(255, v * 255 // al) for v in pr[x, y]) + (al,)
    return out


def hd_from_pixels(im, k):
    im = im.convert('RGBA')
    im.putdata([c if c[3] else (0, 0, 0, 0) for c in im.getdata()])
    w, h = im.size
    for _ in range(3):
        im = scale2x(im)
    return premul_filter(
        im, lambda c: c.filter(ImageFilter.GaussianBlur(2.6)).resize((w * k, h * k), Image.LANCZOS)
        .filter(ImageFilter.UnsharpMask(1.6, 90, 2)))


def art(*path):
    im = Image.open(os.path.join(ROOT, 'art_src', *path)).convert('RGBA')
    return im.resize((im.width // 4, im.height // 4), Image.NEAREST)


# ------------------------------------------------------------------ rekwizyty
ikony = art('rekwizyty', 'ikony.png')
spent = Image.open(os.path.join(ROOT, 'assets', 'ui.png')).convert('RGBA').crop((7, 0, 14, 24))
wood = warm(nb('tekstury', '971125'), (1.15, 0.9, 0.76)).resize((300, 300), Image.LANCZOS)


def cross():
    im = Image.new('RGBA', (40 * PX, 70 * PX))
    for box, rot in (((16, 0, 23, 70), 90), ((1, 14, 38, 21), 0)):
        x0, y0, x1, y1 = (v * PX for v in box)
        beam = wood.rotate(rot).crop((20, 20, 20 + x1 - x0, 20 + y1 - y0)).convert('RGBA')
        shade = Image.new('RGBA', beam.size)
        d = ImageDraw.Draw(shade)
        n = beam.width if rot else beam.height
        for i in range(n):  # światło z prawej i z góry
            a = int(150 * ((1 - i / n) if rot else i / n))
            line = (i, 0, i, beam.height) if rot else (0, i, beam.width, i)
            d.line(line, fill=(6, 2, 4, a))
        beam.alpha_composite(shade)
        d = ImageDraw.Draw(beam)
        d.rectangle((0, 0, beam.width - 1, beam.height - 1), outline=(12, 5, 6, 255), width=2)
        im.alpha_composite(beam, (x0, y0))
    return im


def prop(folder, name, height, mul=(0.95, 0.78, 0.70)):
    im = nb(folder, name).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
    h = height * PX
    im = im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)
    out = warm(im, mul).convert('RGBA')
    out.putalpha(im.getchannel('A'))
    return out


props = {
    'kapliczka0': prop('rekwizyty', '3fcc5e', 64, (0.95, 0.85, 0.80)),
    'kapliczka1': prop('rekwizyty', 'e9ac76', 64, (1, 0.92, 0.85)),
    'dzwon': hd_from_pixels(art('rekwizyty', 'dzwon.png').crop(art('rekwizyty', 'dzwon.png').getbbox()), PX),
    'krzyz': cross(),
    'drogowskaz': prop('rekwizyty', 'a4bd96', 34),
    'drzewo1': prop('rekwizyty', '0f9b64', 118),
    'drzewo2': prop('rekwizyty', '1aa77d', 140),
    'drzewo3': prop('rekwizyty', 'c10111', 136),
    'drzewo4': prop('rekwizyty', 'e03d0a', 100),
    'czaszka': prop('rekwizyty', '50a6fc', 48),
    'totem': prop('rekwizyty', '532fba', 52),
    'plot': prop('rekwizyty', '7d7988', 34),
    'pien': prop('rekwizyty', '98906c', 24),
    'kamien': prop('rekwizyty', 'c60286', 44),
    'trawa1': prop('rekwizyty', 'c41648', 20, (0.80, 0.60, 0.50)),
    'trawa2': prop('rekwizyty', 'ffe87b', 18, (0.80, 0.60, 0.50)),
    'trawa3': prop('rekwizyty', '4f3862', 16, (0.85, 0.66, 0.56)),
    'trzcina': prop('rekwizyty', '64d4b8', 30, (0.80, 0.62, 0.54)),
    'gromnica1': hd_from_pixels(ikony.crop((45, 116, 52, 140)), PX),
    'gromnica0': hd_from_pixels(spent, PX),
    'urna': prop('ui', 'bec1ed', 27, (1.15, 1, 0.9)),
}
x = y = row = 0
W = 2048
pos = {}
for name, im in sorted(props.items(), key=lambda p: -p[1].height):
    if x + im.width > W:
        x, y, row = 0, y + row + 2, 0
    pos[name] = [x, y, im.width, im.height]
    x += im.width + 2
    row = max(row, im.height)
atlas = Image.new('RGBA', (W, y + row))
for name, (px, py, _, _) in pos.items():
    atlas.paste(props[name], (px, py))
save(atlas, 'rekwizyty', 90)
with open(os.path.join(OUT, 'hd.js'), 'w', encoding='utf-8') as f:
    f.write('// Plik z tools/build_hd.py. Nie edytuj ręcznie.\n')
    f.write('window.GROMNICA_HD = ' + json.dumps({'scale': PX, 'props': pos}, separators=(',', ':')) + ';\n')

# ------------------------------------------------------------------ postacie (3 piksele na jednostkę)
save(hd_from_pixels(Image.open(os.path.join(ROOT, 'assets', 'bohater.png')), 3), 'bohater', 92)
save(hd_from_pixels(art('mamuna', 'mamuna_arkusz.png'), 3), 'mamuna', 92)
