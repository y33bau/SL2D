"""Podmienia klatki Kata na arkusze przemalowane w Gemini.

Bazą jest dawny atlas art_src/hd/bohater/gemini/stary_atlas.webp i .js
(kopia assets/hd/kat_rys.* po pakuj.cjs i popraw.py). Arkusze wpisane do
art_src/hd/bohater/gemini/arkusze.json ({"nazwa": pierwsza klatka}) muszą
być najpierw pocięte przez
    python tools/build_moby.py art_src/hd/bohater/gemini/<nazwa>.png <nazwa>
Każdy arkusz ma 16 póz w tym samym porządku co stary arkusz s0..s9
(s1 = klatki 16-31). Wynik: assets/hd/kat_rys.webp i kat_rys.js.

Uruchom: python tools/kat_gemini.py
"""
import json
import numpy as np
from PIL import Image

SRC = 'art_src/hd/bohater/gemini/'
DENSITY = 288 / 56  # pikseli atlasu na jednostkę, jak w dawnym atlasie
WIDTH, PAD = 4096, 3

js = open(SRC + 'stary_atlas.js', encoding='utf-8').read()
frames = json.loads(js[js.index('['):js.rindex(']') + 1])
base = Image.open(SRC + 'stary_atlas.webp').convert('RGBA')
images = [base.crop((x, y, x + w, y + h)) for x, y, w, h, *_ in frames]


def torso(im, dx, dw):
    # middle of the body between 35 and 60% of its height, in game units
    a = np.array(im.getchannel('A')) > 60
    cols = np.where(a[int(im.height * .35):int(im.height * .6)])[1]
    return dx + cols.mean() * dw / im.width

for name, first in json.load(open(SRC + 'arkusze.json', encoding='utf-8')).items():
    axis = json.load(open('art_src/moby/%s/klatki.json' % name, encoding='utf-8'))['axis']
    cut, left = [], []
    for i in range(16):
        im = Image.open('art_src/moby/%s/k%02d.png' % (name, i)).convert('RGBA')
        box = im.getbbox()
        cut.append(im.crop(box))
        left.append(box[0] - axis)
    # Gemini repaints the old poses: the scale is the old height over the new one
    unit = float(np.median([frames[first + i][7] / cut[i].height for i in range(16)]))
    was = np.mean([torso(images[first + i], frames[first + i][4], frames[first + i][6]) for i in range(16)])
    for i, im in enumerate(cut):
        old = frames[first + i]
        dw, dh = im.width * unit, im.height * unit
        im = im.resize((max(1, round(dw * DENSITY)), max(1, round(dh * DENSITY))), Image.LANCZOS)
        images[first + i] = im
        # feet where the old pose had them (in the air for a leap), centre set below
        frames[first + i] = [0, 0, im.width, im.height, round(left[i] * unit, 2),
                             round(old[5] + old[7] - dh, 2), round(dw, 2), round(dh, 2)]
    # the new poses stand where the old ones stood, on average over the sheet
    now = np.mean([torso(images[first + i], frames[first + i][4], frames[first + i][6]) for i in range(16)])
    for i in range(16):
        frames[first + i][4] = round(frames[first + i][4] + was - now, 2)
    print(name, 'skala %.4f' % unit, 'przesunięcie', round(was - now, 2))

# pakowanie półkami, od najwyższych
order = sorted(range(len(images)), key=lambda n: -images[n].height)
x = y = shelf = 0
for n in order:
    w, h = images[n].size
    if x + w + PAD > WIDTH:
        x, y, shelf = 0, y + shelf + PAD, 0
    frames[n][0], frames[n][1] = x, y
    x += w + PAD
    shelf = max(shelf, h)
atlas = Image.new('RGBA', (WIDTH, y + shelf))
for n in order:
    atlas.paste(images[n], (frames[n][0], frames[n][1]))
atlas.save('assets/hd/kat_rys.webp', quality=95, alpha_quality=100, method=6)
with open('assets/hd/kat_rys.js', 'w', encoding='utf-8', newline='\n') as f:
    f.write('// tools/kat_gemini.py\nwindow.KAT_FRAMES=[\n' +
            ',\n'.join(json.dumps(a, separators=(',', ':')) for a in frames) + '\n];\n')
print('atlas', atlas.size, 'klatek', len(frames))
