"""Pasy wody z Gemini do assets/woda/woda1..5.webp.

Uzycie: python tools/build_woda.py [folder]   (domyslnie: "Woda - Gemini/gotowe")

Kazdy pas to blyski albo mgla na czarnym tle. Gra kladzie je na wode
w trybie swiatla (czern znika) i przesuwa w poziomie, wiec pas musi sie
powtarzac bez szwu. Skrypt:
- przycina pusta czern u gory i u dolu,
- wygasza gorny i dolny brzeg,
- sklada konce pasa tak, ze prawy brzeg przechodzi w lewy bez szwu,
- pomniejsza do szerokosci 2048 i zapisuje webp.
Zrodla kopiuje do art_src/woda/.
"""
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'Woda - Gemini' / 'gotowe'
OUT = ROOT / 'assets' / 'woda'
ART = ROOT / 'art_src' / 'woda'
WIDTH = 2048


def seamless(a, share=.22):
    """Blend the last part of the strip into its start, then drop that part."""
    w = a.shape[1]
    n = int(w * share)
    head, body, tail = a[:, :n], a[:, n:w - n], a[:, w - n:]
    t = np.linspace(0, 1, n, dtype=np.float32)[None, :, None]
    t = t * t * (3 - 2 * t)
    # where the strip wraps, the tail fades out as the head fades in
    joint = tail * (1 - t) + head * t
    # body ends where the tail begins, the joint ends where the body begins
    return np.concatenate([body, joint], axis=1)


def build(i, path):
    rgb = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    lum = rgb.max(2)
    rows = np.where((lum > 24).mean(1) > .004)[0]
    top, bottom = (rows[0], rows[-1] + 1) if len(rows) else (0, rgb.shape[0])
    pad = int((bottom - top) * .06)
    top, bottom = max(0, top - pad), min(rgb.shape[0], bottom + pad)
    rgb = rgb[top:bottom]
    h = rgb.shape[0]
    edge = np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / (h * .18), 0, 1)
    rgb *= (edge * edge * (3 - 2 * edge))[:, None, None]
    rgb = seamless(rgb)
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    im = im.resize((WIDTH, max(8, round(im.height * WIDTH / im.width))), Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    dst = OUT / f'woda{i}.webp'
    im.save(dst, quality=84, method=6)
    ART.mkdir(parents=True, exist_ok=True)
    shutil.copy(path, ART / f'woda{i}{path.suffix.lower()}')
    print(f'  {dst.relative_to(ROOT)} {im.size} {dst.stat().st_size // 1024} kB')


for i in range(1, 6):
    found = [p for p in SRC.iterdir() if p.stem.lower().replace('_', ' ') in (f'woda {i}', f'woda{i}')]
    if found:
        build(i, found[0])
    else:
        print(f'  brak: Woda {i}')
