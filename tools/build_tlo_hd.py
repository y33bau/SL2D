"""Przygotuj warstwy Rozstajów do przewijania. Wymaga Pillow."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]


def build():
    for name in ('niebo', 'daleko', 'srodek', 'blisko'):
        im = Image.open(ROOT / 'art_src' / 'hd' / 'tlo1' / (name + '.png'))
        if name != 'niebo':
            # Usuń szum w pustych miejscach i domknij krycie gruntu.
            im.putalpha(im.getchannel('A').point(lambda a: round((a - 12) * 255 / 236)))
            w, h = im.size
            # Wspólny profil brzegów, przejście tylko na skraju obrazu.
            n = 64 if name == 'daleko' else 16
            left = im.crop((0, 0, n, h))
            right = ImageOps.mirror(im.crop((w-n, 0, w, h)))
            mask = Image.new('L', (n, 1))
            mask.putdata([round(255 * (1-x/(n-1))**2) for x in range(n)])
            mask = mask.resize((n, h))
            shared = Image.blend(left.convert('RGBa'), right.convert('RGBa'), .5)
            for edge, x in ((left, 0), (right, w-n)):
                strip = Image.composite(shared, edge.convert('RGBa'), mask).convert('RGBA')
                im.paste(ImageOps.mirror(strip) if x else strip, (x, 0))
            if name == 'blisko':
                # Odstęp między ruiną a kolejnym dębem odsłania dalsze plany.
                ground = im.crop((770, 0, 834, h))
                wide = Image.new('RGBA', (w+768, h))
                wide.paste(im)
                for x in range(w, wide.width, 64):
                    wide.paste(ground if (x-w) % 128 else ImageOps.mirror(ground), (x, 0))
                # Zachowaj identyczny profil na obu granicach przerwy.
                for i in range(16):
                    edge = im.crop((0, 0, 1, h))
                    for x in (w+i, wide.width-1-i):
                        col = wide.crop((x, 0, x+1, h))
                        wide.paste(Image.blend(edge, col, i/15), (x, 0))
                im = wide
        im.save(ROOT / 'assets' / 'hd' / ('tlo_' + name + '.webp'), quality=94, method=5)


if __name__ == '__main__':
    build()
