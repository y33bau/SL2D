"""Pakuje pasy doliny (środkowy i bliski) siedmiu krain.

Użycie: python tools/build_warstwy_tla.py [folder z obrazami od autora] [kraina ...]

Folder domyślny to art_src/warstwy_tla. Szuka w nim <kraina>_srodek.png i
<kraina>_blisko.png (Knieja) albo "<Nazwa> 1.png" i "<Nazwa> 2.png" (Gemini,
1 = pas środkowy, 2 = bliski). Wynik: assets/warstwy_tla/<kraina>_srodek.webp,
_blisko.webp i warstwy.js z wysokością gruntu w każdym obrazie.
Wymaga Pillow i numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'warstwy_tla'

# kraina: (nazwa pliku od autora, kolor mgły, siła zmglenia środka, jasność środka, jasność bliskiego)
LANDS = {
    'rozstaje': ('Rozstaje', (66, 36, 32),  .22, .85, .92),
    'knieja':   ('Knieja',   (34, 52, 44),  .30, .78, .92),
    'zupa':     ('Żupa',     (40, 36, 46),  .22, .85, .92),
    'poloniny': ('Połoniny', (88, 62, 38),  .22, .85, .92),
    'jura':     ('Jura',     (74, 58, 48),  .22, .85, .92),
    'pieniny':  ('Pieniny',  (38, 54, 56),  .24, .85, .92),
    'tatry':    ('Tatry',    (86, 98, 112), .22, .88, .94),
    'zrodlo':   ('Wisła',    (40, 54, 40),  .24, .85, .92),
    # Żywiec: miasto zamiast lasu na odcinku 520–637 Źródła
    'zywiec':   ('Żywiec new', (44, 48, 44), .24, .85, .92),
    # pasy jednego odcinka krainy (VALLEY_SPANS w game.js)
    'jura_grota':      ('Jura grota',     (30, 32, 36), .24, .80, .90),
    'jura_nawa':       ('Jura nawa',      (44, 32, 26), .24, .80, .90),
    'tatry_gory':      ('Tatry góry',     (86, 98, 112), .22, .88, .94),
    'zrodlo_korzenie': ('Wisła korzenie', (28, 36, 30), .24, .82, .90),
}
# pełna rozdzielczość od Gemini (2496 × 1664), mniejsze źródła bez powiększania
MAX_W = 2496


def find(folder, key, name, n, band):
    for c in (folder / f'{key}_{band}.png', folder / f'{name} {n}.png'):
        if c.exists():
            return c
    return None


def prepare(path, haze, fog, bright):
    im = Image.open(path).convert('RGBA')
    w = min(MAX_W, im.width)
    im = im.resize((w, round(w * 2 / 3)), Image.LANCZOS)
    a = np.array(im).astype(np.float32)
    alpha = a[..., 3] / 255
    # szum w pustych miejscach znika, a mgiełka dostaje kolor krainy
    alpha = np.clip((alpha - .03) / .97, 0, 1)
    rgb = a[..., :3] * bright
    soft = np.clip(1 - alpha, 0, 1)[..., None]
    h = np.array(haze, np.float32)
    rgb = rgb * (1 - fog) + h * fog
    rgb = rgb * (1 - soft * .85) + h * soft * .85
    out = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA'), alpha


def ground(alpha):
    # pierwszy wiersz, od którego prawie cała szerokość jest pełna
    cov = (alpha > .9).mean(axis=1)
    return round(float(np.argmax(cov > .97)) / alpha.shape[0], 3)


def main():
    args = sys.argv[1:]
    folder = ROOT / 'art_src' / 'warstwy_tla'
    if args and Path(args[0]).is_dir():
        folder = Path(args.pop(0))
    only = args or list(LANDS)
    OUT.mkdir(parents=True, exist_ok=True)
    manifest_path = OUT / 'warstwy.json'
    manifest = json.loads(manifest_path.read_text('utf-8')) if manifest_path.exists() else {}
    for key in only:
        name, haze, fog, mid_b, near_b = LANDS[key]
        entry = {}
        for band, n, f, b in (('srodek', 1, fog, mid_b), ('blisko', 2, 0, near_b)):
            src = find(folder, key, name, n, band)
            if not src:
                print('brak', key, band)
                continue
            im, alpha = prepare(src, haze, f, b)
            im.save(OUT / f'{key}_{band}.webp', quality=88, method=5)
            entry[band] = ground(alpha)
            print(key, band, 'grunt', entry[band], round((OUT / f'{key}_{band}.webp').stat().st_size / 1e3), 'KB')
        if entry:
            manifest[key] = entry
    manifest_path.write_text(json.dumps(manifest, indent=1), 'utf-8')
    (OUT / 'warstwy.js').write_text('window.GROMNICA_WARSTWY=' + json.dumps(manifest) + ';\n', 'utf-8')


if __name__ == '__main__':
    main()
