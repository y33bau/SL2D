"""Poprawki atlasu Kata po pakuj.cjs: dziurki w rysunku i nogi w biegu.

Uruchom z katalogu glownego gry: python art_src/hd/bohater/rys/v7/popraw.py
Wymaga Pillow, numpy i opencv-python. Czyta i zapisuje assets/hd/kat_rys.webp
oraz kat_rys.js. Uruchamiaj raz, na atlasie prosto z pakuj.cjs.
"""
import json, re, sys
import cv2
import numpy as np
from PIL import Image

ATLAS, DATA = 'assets/hd/kat_rys.webp', 'assets/hd/kat_rys.js'
CELL = 292
MARK = '// popraw.py'

text = open(DATA, encoding='utf-8').read()
if MARK in text:
    sys.exit('Atlas jest juz poprawiony. Najpierw uruchom pakuj.cjs.')
frames = json.loads(re.search(r'\[\s*\[.*\]\s*\]', text, re.S).group(0))
atlas = np.array(Image.open(ATLAS).convert('RGBA'))


def cell(i):
    x, y, w, h = frames[i][:4]
    return atlas[y:y + h, x:x + w].copy()


def area(shape, points, soft=0.0):
    m = np.zeros(shape[:2], np.float32)
    cv2.fillPoly(m, [np.int32(points)], 1.0, cv2.LINE_8)
    return cv2.GaussianBlur(m, (0, 0), soft) if soft else m


def mend(im, matte):
    """Fill pinholes left by the removed light background. Keep real openings,
    for example between the arm and the axe. Larger holes occur only in frames
    cut out of a light sheet (matte)."""
    a = im[:, :, 3]
    gaps = np.pad((a < 128).astype(np.uint8), 1, constant_values=1)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(gaps, connectivity=4)
    solid = gaps == 0
    for k in range(1, n):
        x, y, _, _, size = stats[k]
        if k != lab[0, 0] and (size < 40 or matte and size <= 100 and not (x > 110 and y > 115)):
            solid |= lab == k
    solid = solid[1:-1, 1:-1].astype(np.uint8)
    core = cv2.erode(solid, np.ones((5, 5), np.uint8), borderValue=0)
    holes = ((core > 0) & (a < 235)).astype(np.uint8)
    if holes.any():
        near = cv2.dilate(holes, np.ones((3, 3), np.uint8)) & solid
        rgb = im[:, :, :3].copy()
        im[:, :, :3] = cv2.inpaint(rgb, near, 3, cv2.INPAINT_TELEA)
        im[:, :, 3][near > 0] = 255
    return im


def over(base, top):
    a = top[:, :, 3:4] / 255.0
    b = base[:, :, 3:4] / 255.0 * (1 - a)
    out = a + b
    rgb = (top[:, :, :3] * a + base[:, :, :3] * b) / np.maximum(out, 1e-5)
    return np.dstack([rgb, out * 255]).round().astype(np.uint8)


def keep(im, mask):
    im = im.copy()
    im[:, :, 3] = (im[:, :, 3] * np.clip(mask, 0, 1)).round()
    return im


def grow(im, h, w, dx=0, dy=0):
    m = np.float32([[1, 0, dx], [0, 1, dy]])
    p = im.astype(np.float32)
    p[:, :, :3] *= p[:, :, 3:4] / 255
    p = cv2.warpAffine(p, m, (w, h), flags=cv2.INTER_LINEAR)
    p[:, :, :3] /= np.maximum(p[:, :, 3:4] / 255, 1e-4)
    return np.clip(p, 0, 255).round().astype(np.uint8)


for i in range(len(frames)):
    x, y, w, h = frames[i][:4]
    atlas[y:y + h, x:x + w] = mend(cell(i), 16 <= i < 32)

# ---------------------------------------------------------------- run
# Both halves of the cycle were drawn with the near leg on the ground. In the
# second half the near leg has to swing in front and the far one, in shade,
# carries the weight. Polygons are in pixels of a single frame.
FAR = {
    31: [(0, 200), (40, 209), (60, 213), (85, 218), (105, 222), (118, 222), (116, 234), (85, 246), (0, 275)],
    17: [(5, 211), (40, 211), (62, 209), (72, 222), (74, 232), (72, 246), (35, 246), (35, 278), (5, 278)],
    18: [(24, 215), (45, 215), (43, 232), (41, 245), (37, 258), (24, 262)],
    19: [(142, 173), (158, 162), (172, 178), (170, 200), (150, 222), (158, 255), (145, 262), (90, 232), (97, 221), (111, 206), (123, 193)],
    20: [(128, 178), (140, 168), (158, 159), (176, 165), (174, 190), (165, 215), (185, 232), (185, 248), (122, 248), (122, 228), (130, 210), (127, 200), (117, 197)],
    21: [(134, 181), (148, 169), (166, 169), (182, 178), (184, 195), (187, 210), (232, 210), (232, 235), (185, 264), (172, 264), (168, 240), (148, 212), (135, 203), (122, 203)],
    29: [(128, 199), (150, 192), (166, 189), (192, 192), (196, 212), (200, 228), (240, 222), (240, 245), (195, 275), (184, 275), (178, 250), (155, 222), (140, 217), (124, 213)],
    24: [(140, 192), (153, 187), (157, 200), (153, 222), (148, 248), (182, 256), (182, 288), (110, 288), (110, 262), (104, 240), (103, 222), (109, 214), (125, 206)],
    25: [(64, 204), (95, 197), (125, 198), (140, 206), (140, 216), (105, 240), (90, 262), (116, 268), (116, 292), (40, 292), (44, 265), (58, 250), (61, 225), (67, 216)],
    26: [(33, 209), (77, 213), (73, 232), (62, 246), (50, 262), (75, 275), (75, 290), (8, 290), (8, 250), (28, 232)],
    27: [(38, 205), (60, 201), (80, 205), (92, 207), (97, 218), (80, 226), (72, 236), (45, 256), (66, 270), (66, 290), (0, 290), (0, 252), (35, 215)],
    16: [(36, 219), (60, 217), (95, 223), (138, 221), (145, 234), (125, 246), (60, 247), (40, 262), (42, 290), (12, 290), (0, 250), (0, 235)],
}
run = {i: cell(i) for i in FAR}

# 25: the folded leg of 24 passes in front of the supporting one
src, dst = run[24], run[25]
h, w = dst.shape[:2]
leg = keep(src, area(src.shape, [(3, 200), (40, 198), (60, 192), (75, 184), (92, 180), (106, 206), (106, 214),
                                 (101, 222), (95, 234), (50, 238), (30, 264), (3, 264)], .7))
turn = cv2.getRotationMatrix2D((84, 218), 9, 1)
turn[:, 2] += (33, 2)
p = leg.astype(np.float32)
p[:, :, :3] *= p[:, :, 3:4] / 255
p = cv2.warpAffine(p, turn, (w, h), flags=cv2.INTER_CUBIC)
p[:, :, :3] /= np.maximum(p[:, :, 3:4] / 255, 1e-4)
leg = np.clip(p, 0, 255).round().astype(np.uint8)
stance = area(dst.shape, FAR[25], .7)
old = area(dst.shape, [(25, 202), (64, 204), (68, 216), (62, 225), (59, 250), (48, 264), (25, 258)])
body = keep(dst, 1 - np.maximum(area(dst.shape, FAR[25]), old))


def shade(im, mask):
    im = im.copy()
    k = 1 - mask[:, :, None] * (1 - np.array([.64, .63, .70]))
    im[:, :, :3] = (im[:, :, :3] * k).round()
    return im


run[25] = over(over(shade(keep(dst, stance), np.ones((h, w))), leg), body)

# 31: the free arm of 16, so it does not jump forward for a single pose
src, legs = run[16], shade(run[31], area(run[31].shape, FAR[31], .8))
h, w = legs.shape[:2]
legs = keep(legs, area(legs.shape, [(0, 200), (40, 208), (60, 212), (85, 217), (105, 221), (124, 221), (132, 241),
                                    (152, 234), (172, 225), (w, 225), (w, h), (0, h)], .5))
off = area(src.shape, FAR[16]) + area(src.shape, [(95, 222), (138, 220), (144, 238), (153, 239), (166, 233), (178, 227),
                                                  (189, 215), (205, 225), (264, 225), (264, 290), (165, 290), (160, 262), (138, 246)])
# the thigh behind the cloth, which hangs a little further back in 16
cloth = run[17][208:236, 78:124]
thigh = np.zeros_like(legs)
thigh[214:242, 100:146] = cloth
thigh = keep(thigh, area(thigh.shape, [(108, 212), (145, 212), (145, 241), (134, 241), (122, 231), (112, 226)], .7))
legs = over(thigh, legs)
run[31] = over(legs, grow(keep(src, 1 - np.minimum(off, 1)), h, w, -4.85, 3))

for i in FAR:
    if i not in (25, 31):
        run[i] = shade(run[i], area(run[i].shape, FAR[i], .8))

# The trunk sways a little over the hips, so the axe does not travel like
# a figure on a stick. Forward on the push, upright when a foot lands.
SWAY = {31: -.016, 17: .004, 18: .02, 19: .026, 20: .018, 21: -.004,
        29: -.018, 24: -.002, 25: .018, 26: .026, 27: .02, 16: -.004}
for i, k in SWAY.items():
    im = run[i]
    x, y, w, h, ox, oy, dw, dh = frames[i]
    pad = 5
    im = cv2.copyMakeBorder(im, 0, 0, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    rows, cols = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(np.float32)
    hip = h * .62
    shift = np.clip(hip - rows, 0, None) * k
    p = im.astype(np.float32)
    p[:, :, :3] *= p[:, :, 3:4] / 255
    p = cv2.remap(p, cols - shift, rows, cv2.INTER_CUBIC)
    p[:, :, :3] /= np.maximum(p[:, :, 3:4] / 255, 1e-4)
    im = np.clip(p, 0, 255).round().astype(np.uint8)
    s = dw / w
    frames[i] = [x, y, w + 2 * pad, h, round(ox - pad * s, 2), oy, round(dw + 2 * pad * s, 2), dh]
    atlas[y - 2:y + CELL - 2, x - 2:x + CELL - 2] = 0
    atlas[y:y + h, x:x + w + 2 * pad] = im

Image.fromarray(atlas).save(ATLAS, quality=95, alpha_quality=100, method=6)
with open(DATA, 'w', encoding='utf-8', newline='\n') as f:
    f.write(MARK + '\nwindow.KAT_FRAMES=[\n' + ',\n'.join(json.dumps(a, separators=(',', ':')) for a in frames) + '\n];\n')
