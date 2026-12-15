"""Pakuje tła dalekie krain z Gemini do assets/krainy/.

Użycie: python tools/build_krainy.py <folder z obrazami>

Szuka w folderze plików "<Kraina> tło N.png" (Żupa 0–3, Knieja 0–4, Jura 0–4, Pieniny 0–2,
Połoniny 0–3, Tatry 0–6, Wisła 1–9) i zapisuje je jako
assets/krainy/<klucz>N.webp w 1920×1080. Wymaga Pillow.
"""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'krainy'
LANDS = {'zupa': 'Żupa', 'knieja': 'Knieja', 'jura': 'Jura', 'pieniny': 'Pieniny', 'poloniny': 'Połoniny', 'tatry': 'Tatry', 'wisla': 'Wisła'}


def main():
    folder = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    for key, name in LANDS.items():
        for n in range(10):
            src = folder / f'{name} tło {n}.png'
            if not src.exists():
                continue
            im = Image.open(src).convert('RGB').resize((1920, 1080), Image.LANCZOS)
            dst = OUT / f'{key}{n}.webp'
            im.save(dst, quality=86, method=5)
            print(dst.name, round(dst.stat().st_size / 1e3), 'KB')


if __name__ == '__main__':
    main()
