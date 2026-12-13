"""Zapisz lżejsze kopie obrazów PNG, których używa gra.

Użycie: python tools/build_lekkie.py   (potrzebne Pillow i numpy)

Obok każdego pliku z listy powstaje plik .webp zapisany bezstratnie, czyli
z dokładnie tymi samymi pikselami. Gra bierze .webp, a gdy go brakuje, .png.
Uruchom ponownie po każdej podmianie pliku .png z listy.
"""

import io
import os

import numpy as np
from PIL import Image

FILES = [
    'zgromadzenia', 'hd/pomosty', 'hd/grunt', 'hd/popielnik',
    'interfejs/okucia', 'interfejs/kapliczka', 'interfejs/mlyn',
    'knieja/moby', 'knieja/leszy', 'knieja/rekwizyty', 'knieja/mamuna_arkusz',
    'zupa/obsada', 'zupa/ruch', 'zupa/props', 'zupa/pomosty', 'zupa/wywiew',
]


def main():
    assets = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
    before = after = 0
    for name in FILES:
        path = os.path.join(assets, *name.split('/'))
        image = Image.open(path + '.png').convert('RGBA')
        data = io.BytesIO()
        image.save(data, 'WEBP', lossless=True, method=6, quality=100)
        a = np.array(image)
        b = np.array(Image.open(io.BytesIO(data.getvalue())).convert('RGBA'))
        seen = a[..., 3] > 0
        if not (a[..., 3] == b[..., 3]).all() or not (a[seen] == b[seen]).all():
            raise SystemExit(name + ': piksele się różnią, nie zapisano')
        with open(path + '.webp', 'wb') as out:
            out.write(data.getvalue())
        before += os.path.getsize(path + '.png')
        after += len(data.getvalue())
        print(name, os.path.getsize(path + '.png') // 1024, '->', len(data.getvalue()) // 1024, 'KB')
    print('razem', before // 1024, '->', after // 1024, 'KB')


if __name__ == '__main__':
    main()
