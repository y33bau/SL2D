"""Składa klatki wrogów z art_src/moby/<nazwa>/ w atlasy gry.

Użycie: python tools/pakuj_moby.py [nazwy...]   (domyślnie wszystkie)

Każdy wróg dostaje assets/moby/<nazwa>.webp: 16 klatek w siatce 4x4, a
dodatki (kruk Krukarza) w piątym rzędzie. Opis siatki trafia do
assets/moby/moby.js (window.GROMNICA_MOBY), w pikselach atlasu:
cw, ch  wielkość klatki,
axis    oś ciała od lewego brzegu klatki,
ground  linia stóp od góry klatki,
stand   wysokość postaci w pierwszej klatce (od stóp do czubka),
extra   prostokąty dodatków [x, y, w, h],
scale   piksele atlasu na piksel arkusza (arkusze jednego bossa mają wspólną skalę).
Uruchom po każdym tools/build_moby.py. Wymaga Pillow.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
CH = 280  # wysokość klatki w atlasie
# bossowie bez zmniejszania: są duzi, a w 280 px mieli o połowę mniej pikseli na jednostkę niż Kat
FULL = ('strzyga', 'wdowa', 'leszy', 'pani', 'kantor', 'flisak', 'gazda', 'matka')
ALL = ['krukarz', 'halabardnik', 'rusalka', 'zbojnik', 'planetnik', 'skalnik', 'juhas', 'dziad', 'owczarz',
       'wilkolak', 'skarbnik', 'posag', 'poludnica', 'pokutnik', 'wodnik']


def dim(im):
    """Trochę ciemniej i chłodniej, jak reszta wrogów pod zaćmieniem."""
    a = im.getchannel('A')
    rgb = ImageEnhance.Brightness(im.convert('RGB')).enhance(.86)
    rgb = ImageEnhance.Color(rgb).enhance(.9)
    rgb.putalpha(a)
    return rgb


def pack(name):
    src = ROOT / 'art_src' / 'moby' / name
    info = json.loads((src / 'klatki.json').read_text('utf-8'))
    w, h = info['size']
    k = 1 if name.startswith(FULL) else CH / h
    cw = round(w * k)
    extras = sorted(src.glob('dodatek*.png'))
    rows = 4 + (1 if extras else 0)
    ch = round(h * k)
    atlas = Image.new('RGBA', (cw * 4, ch * rows))
    for i in range(16):
        fr = dim(Image.open(src / f'k{i:02d}.png').convert('RGBA')).resize((cw, ch), Image.LANCZOS)
        atlas.alpha_composite(fr, (i % 4 * cw, i // 4 * ch))
    rects, x = [], 0
    for e in extras:
        im = dim(Image.open(e).convert('RGBA'))
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        atlas.alpha_composite(im, (x, ch * 4))
        rects.append([x, ch * 4, im.width, im.height])
        x += im.width + 4
    out = ROOT / 'assets' / 'moby'
    out.mkdir(parents=True, exist_ok=True)
    atlas.save(out / f'{name}.webp', quality=90, method=6)
    meta = dict(cw=cw, ch=ch, axis=round(info['axis'] * k, 1), ground=round(info['ground'] * k, 1),
                stand=round(info['stand'] * k, 1), extra=rects, scale=round(k, 5))
    print(name, atlas.size, round((out / f'{name}.webp').stat().st_size / 1024), 'KB')
    return meta


def main():
    names = sys.argv[1:] or ALL
    js = ROOT / 'assets' / 'moby' / 'moby.json'
    meta = json.loads(js.read_text('utf-8')) if js.exists() else {}
    for n in names:
        meta[n] = pack(n)
    js.write_text(json.dumps(meta, indent=1), 'utf-8')
    (js.parent / 'moby.js').write_text('window.GROMNICA_MOBY=' + json.dumps(meta) + ';\n', 'utf-8')


if __name__ == '__main__':
    main()
