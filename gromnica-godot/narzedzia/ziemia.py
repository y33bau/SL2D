"""Faktura ziemi (1024x1024, bez szwów): jasność kępek, źdźbeł i kamyków oraz mapa nierówności dla światła latarni.
Uruchomienie: python ziemia.py  ->  ../obrazy/ziemia.png i ../obrazy/ziemia_n.png"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
N, S = 1024, 2
random.seed(17)
W = N * S
kol = Image.new('L', (W, W), 176); wys = Image.new('L', (W, W), 90)
dk, dw = ImageDraw.Draw(kol), ImageDraw.Draw(wys)
def wrap(x, y, m):
    for ox in (-W, 0, W):
        for oy in (-W, 0, W):
            if -m < x + ox < W + m and -m < y + oy < W + m: yield x + ox, y + oy
def szum(okr, ziarno):
    r = np.random.default_rng(ziarno).random((okr, okr)); t = np.arange(N) * okr / N; i = t.astype(int); f = t - i; f = f * f * (3 - 2 * f); j = (i + 1) % okr
    a = r[i][:, i] * (1 - f)[None] + r[i][:, j] * f[None]; b = r[j][:, i] * (1 - f)[None] + r[j][:, j] * f[None]
    return a * (1 - f)[:, None] + b * f[:, None]
for _ in range(9000):  # źdźbła i korzonki
    v, l, r = random.randint(105, 250), random.uniform(16, 52), random.uniform(0, 6.3); x, y = random.uniform(0, W), random.uniform(0, W); w = random.randint(2, 5)
    for X, Y in wrap(x, y, 60):
        p = [(X, Y), (X + math.cos(r) * l * .6, Y + math.sin(r) * l * .6), (X + math.cos(r + .5) * l, Y + math.sin(r + .5) * l)]
        dk.line(p, fill=v, width=w, joint='curve'); dw.line(p, fill=110 + v // 5, width=w, joint='curve')
for _ in range(520):  # kamyki
    q = random.uniform(5, 19); x, y = random.uniform(0, W), random.uniform(0, W); v = random.randint(170, 235); e = random.uniform(.65, .95)
    for X, Y in wrap(x, y, 40):
        dk.ellipse([X - q * 1.2, Y - q * e + 3, X + q * 1.25, Y + q * e + 7], fill=70); dk.ellipse([X - q * 1.15, Y - q * e, X + q * 1.15, Y + q * e], fill=v)
        for k in range(5): s = 1 - k * .19; dw.ellipse([X - q * 1.15 * s, Y - q * e * s, X + q * 1.15 * s, Y + q * e * s], fill=130 + k * 24)
kol = np.asarray(kol.resize((N, N), Image.LANCZOS), float); wys = np.asarray(wys.filter(ImageFilter.GaussianBlur(1.6)).resize((N, N), Image.LANCZOS), float)
plamy = szum(6, 1) * .5 + szum(13, 2) * .3 + szum(31, 3) * .2
kol = np.clip(kol * (.72 + .56 * plamy), 0, 255); wys = wys + 95 * szum(17, 4) + 50 * szum(53, 5) + 14 * szum(190, 6)
gx = (np.roll(wys, -1, 1) - np.roll(wys, 1, 1)) / 34; gy = (np.roll(wys, -1, 0) - np.roll(wys, 1, 0)) / 34
n = np.dstack([-gx, gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'obrazy')
Image.fromarray(kol.astype('uint8')).save(os.path.join(o, 'ziemia.png')); Image.fromarray(((n * .5 + .5) * 255).astype('uint8')).save(os.path.join(o, 'ziemia_n.png'))
