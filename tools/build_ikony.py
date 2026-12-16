"""Ikony gry na ekran telefonu: latarnia z gromnicą z obrazu menu.

Uruchom: python tools/build_ikony.py
Wynik: assets/ikony/ikona180.png, ikona192.png, ikona512.png
"""
from pathlib import Path
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
src = Image.open(ROOT / 'assets/interfejs/czuwanie.webp').convert('RGB')
# the lantern in the pilgrim's hands, with a little of the mask above it
crop = src.crop((955, 300, 1335, 680))
crop = ImageEnhance.Brightness(crop).enhance(1.12)
out = ROOT / 'assets/ikony'
out.mkdir(exist_ok=True)
for size in (180, 192, 512):
    im = crop.resize((size, size), Image.LANCZOS)
    if size > 192: im = im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    im.save(out / f'ikona{size}.png', optimize=True)
print('ikony gotowe')
