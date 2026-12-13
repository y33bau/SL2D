"""Wyostrzone wersje malowanych teł. Wymaga Pillow, numpy i programu Real-ESRGAN.

python tools/build_tla.py <folder z realesrgan-ncnn-vulkan.exe> [nazwa ...]
python tools/build_tla.py --lancut   (osobny prototyp w natywnej rozdzielczości)
Program: https://github.com/xinntao/Real-ESRGAN/releases (v0.2.5.0, ncnn-vulkan).

Zapisuje assets/tla/duze (komputer), assets/tla/telefon (telefon) i spis
assets/tla/tla.js. Pliki źródłowe zostają bez zmian. Po podmianie obrazu
źródłowego uruchom skrypt ponownie, bo gra woli wersję z assets/tla.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'tla'
PHONE = 3      # tyle pikseli na jednostkę gry rysuje telefon
DESK = 5
WIDEST = 5600

# nazwa: (plik, wycinek lub None, szerokość i wysokość w jednostkach gry, dodatki)
# dodatki: 'a' przezroczystość, 'o' obraz się zapętla, 'z' gra wycina z niego kawałki
JOBS = {
    'niebo': ('assets/hd/tlo_niebo.webp', None, 480, 320, 'z'),
    'daleko': ('assets/hd/pan_daleko.webp', None, 480, 320, 'ao'),
    'srodek': ('assets/hd/pan_srodek.webp', None, 480, 320, 'ao'),
    'blisko': ('assets/hd/pan_blisko.webp', None, 720, 320, 'ao'),
    'kopalnia': ('assets/zupa/kopalnia.png', None, 620, 354, ''),
    'galeria': ('assets/hd/pan_galeria.webp', None, 752, 510, ''),
    'zupa': ('assets/interfejs/zupa.png', None, 680, 382, ''),
    'podpora': ('assets/zupa/props.png', (1783, 35, 2152, 685), 179, 315, 'a'),
    'laczniki': ('assets/hd/pan_laczniki.webp', None, 432, 348, 'az'),
    'sztolnia': ('assets/knieja/sztolnia.png', None, 588, 364, ''),
    'brzezina': ('assets/knieja/brzezina.png', None, 550, 340, ''),
    'topiel': ('assets/knieja/topiel.png', None, 965, 475, ''),
    'las': ('assets/knieja/las.png', None, 625, 332, ''),
    'polana': ('assets/knieja/polana.png', None, 830, 367, ''),
    'grzbiet': ('assets/poloniny/grzbiet.webp', None, 590, 198, 'a'),
    'hale': ('assets/tatry/hale.webp', None, 430, 430, 'az'),
    'dunajec': ('art_src/hd/tatry/dunajec.png', None, 640, 320, ''),
    'austria': ('art_src/hd/zrodlo/odnoga.png', (0, 4, 1254, 623), 480, 270, ''),
    'jura': ('art_src/hd/zrodlo/odnoga.png', (0, 631, 1254, 1250), 480, 270, ''),
    'czuwanie': ('assets/interfejs/czuwanie.webp', None, 480, 270, 'z'),
}
for n in range(3):
    JOBS[f'echo_{n}'] = (f'assets/hd/echo_{n}.webp', None, 480, 270, '')
for n in range(6):
    JOBS[f'kraina{n + 1}'] = (f'assets/interfejs/kraina{n + 1}.webp', None, 480, 270, '')
for n, (src, w, h) in enumerate((('buczyna', 745, 305), ('buczyna', 600, 311), ('berdo', 615, 303), ('berdo', 1350, 286))):
    top = n % 2 * 512 + 2
    JOBS[f'poloniny{n}'] = (f'art_src/hd/poloniny/{src}.png', (0, top, 1536, top + 508), w, h, '')
for n in range(6):
    top = n % 2 * 627 + 3
    src = ('doliny', 'hala', 'rysy')[n // 2]
    JOBS[f'tatry{n + 1}'] = (f'art_src/hd/tatry/{src}.png', (0, top, 1254, top + 621), 640, 320, '')
for n in range(9):
    top = n % 3 * 418 + 5
    src = ('zejscie', 'beskidy', 'grota')[n // 3]
    JOBS[f'szlak{n}'] = (f'art_src/hd/zrodlo/{src}.png', (0, top, 1254, top + 408), 909, 296, '')


def upscale(tool, im, tmp):
    """Four times larger, with a little of the plain resize against stray specks."""
    a, b = Path(tmp) / 'a.png', Path(tmp) / 'b.png'
    im.save(a)
    b.unlink(missing_ok=True)
    subprocess.run([str(tool / 'realesrgan-ncnn-vulkan.exe'), '-i', str(a), '-o', str(b), '-n', 'realesrgan-x4plus',
                    '-s', '4', '-g', '0', '-m', str(tool / 'models')], check=True, capture_output=True)
    big = Image.open(b).convert('RGB')
    return Image.blend(im.resize(big.size, Image.LANCZOS), big, .82)


def bleed(im):
    """Spread colour under the transparent parts, so edges do not pick up a halo."""
    px = np.asarray(im, np.float32)
    k = px[:, :, 3:] / 255
    col, weight = px[:, :, :3] * k, k.copy()
    out, seen = col.copy(), weight.copy()
    level = [(col, weight)]
    while min(level[-1][0].shape[:2]) > 2:
        c, w = level[-1]
        c = np.pad(c, ((0, c.shape[0] % 2), (0, c.shape[1] % 2), (0, 0)), 'edge')
        w = np.pad(w, ((0, w.shape[0] % 2), (0, w.shape[1] % 2), (0, 0)), 'edge')
        quad = lambda v: (v[::2, ::2] + v[1::2, ::2] + v[::2, 1::2] + v[1::2, 1::2]) / 4
        level.append((quad(c), quad(w)))
    c, w = level[-1]
    fill = c / np.maximum(w, 1e-4)
    for c, w in reversed(level[:-1]):
        up = fill.repeat(2, 0).repeat(2, 1)[:c.shape[0], :c.shape[1]]
        fill = c + up * (1 - w)
    return Image.fromarray(np.clip(fill, 0, 255).astype(np.uint8))


def build(tool, name, tmp):
    src, box, w, h, flags = JOBS[name]
    im = Image.open(ROOT / src).convert('RGBA' if 'a' in flags else 'RGB')
    if box:
        im = im.crop(box)
    base = im.size
    pad = 32 if 'o' in flags else 0
    if pad:
        wide = Image.new(im.mode, (base[0] + 2 * pad, base[1]))
        for x in (pad - base[0], pad, pad + base[0]):
            wide.paste(im, (x, 0))
        im = wide
    if 'a' in flags:
        big = upscale(tool, bleed(im), tmp)
        mask = upscale(tool, Image.merge('RGB', [im.getchannel('A')] * 3), tmp).convert('L')
        mask = mask.point(lambda v: 0 if v < 4 else 255 if v > 251 else v)
        big.putalpha(mask)
    else:
        big = upscale(tool, im, tmp)
    if pad:
        big = big.crop((4 * pad, 0, big.width - 4 * pad, big.height))
    made = {}
    for folder, density in (('duze', DESK), ('telefon', PHONE)):
        # the phone keeps the plain file when that one is fine enough
        if folder == 'telefon' and base[0] >= w * density * .93 and base[1] >= h * density * .93:
            continue
        if folder == 'telefon' and 'z' in flags and base[0] >= w * density * .85:
            continue
        if 'z' in flags or 'o' in flags or 'a' in flags:
            k = min(4, max(w * density / base[0], h * density / base[1]))
            size = (round(base[0] * k), round(base[1] * k))
        else:
            # the game stretches some views, so store them the way they are shown
            size = (min(base[0] * 4, w * density), min(base[1] * 4, h * density))
        if size[0] > WIDEST:
            size = (WIDEST, size[1])
        if size[0] <= base[0] and size[1] <= base[1]:
            continue
        (OUT / folder).mkdir(parents=True, exist_ok=True)
        path = OUT / folder / (name + '.webp')
        big.resize(size, Image.LANCZOS).save(path, quality=88, alpha_quality=95, method=6)
        made[folder] = base[0]
        print(f'{name:10} {folder:8} {base[0]}x{base[1]} -> {size[0]}x{size[1]}  {path.stat().st_size // 1024} KB', flush=True)
    return made


def main():
    if sys.argv[1:] == ['--wosk']:
        dest = ROOT / 'assets' / 'wosk'
        dest.mkdir(parents=True, exist_ok=True)
        for name in ('dom', 'stolek', 'ognisko', 'maciej', 'maska', 'dab', 'mnich', 'osloniety',
                     'szafot', 'klasztor'):
            with Image.open(ROOT / 'art_src' / 'hd' / 'echa' / (name + '.png')) as im:
                if name == 'stolek':
                    im.thumbnail((448, 448), Image.LANCZOS)
                im.save(dest / (name + '.webp'), quality=93, method=6)
        return
    if sys.argv[1:] == ['--lancut']:
        # Native 1984 px paintings already cover the phone view. No AI upscaling.
        dest = ROOT / 'assets' / 'lancut'
        dest.mkdir(parents=True, exist_ok=True)
        for name in ('dziedziniec', 'balowa', 'polonez', 'przodkowie', 'kaplica',
                     'krypty', 'arena', 'witraze', 'wieza', 'dwor', 'chor', 'balkon',
                     'ogrody', 'fosa', 'bastion', 'plomien'):
            with Image.open(ROOT / 'art_src' / 'hd' / 'lancut' / (name + '.png')) as im:
                im.save(dest / (name + '.webp'), quality=93, method=6)
        return
    tool = Path(sys.argv[1]).resolve()
    names = sys.argv[2:] or list(JOBS)
    listing = OUT / 'tla.js'
    index = {'duze': {}, 'telefon': {}}
    if listing.exists():
        index = json.loads(listing.read_text('utf-8').split('=', 1)[1].rstrip().rstrip(';'))
    with tempfile.TemporaryDirectory() as tmp:
        for name in names:
            for folder in index:
                index[folder].pop(name, None)
            for folder, base in build(tool, name, tmp).items():
                index[folder][name] = base
    listing.write_text('// Plik z tools/build_tla.py: szerokość obrazu przed powiększeniem.\n'
                       'window.GROMNICA_TLA=' + json.dumps(index, separators=(',', ':')) + ';\n', 'utf-8', newline='\n')


if __name__ == '__main__':
    main()
