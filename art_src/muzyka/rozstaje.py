"""Propozycja muzyki do I krainy, Rozstaje Popiołów: lament w brzmieniu konsoli 16-bitowej.

python art_src/muzyka/rozstaje.py [folder wyjściowy]   (wymaga numpy, do MP3 lameenc)

Własna melodia na fujarce w d-moll z frygijskim Es w kadencji, nad bordunem
kozy (dud) na D i A. Fisharmonia, dzwon co osiem taktów, w ostatniej zwrotce
nucący chór i cymbały. Metrum 3/4, wolno. Instrumenty i miks z motyw.py.
Koniec przechodzi w początek bez przerwy.
"""
import sys
import wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import motyw as m  # noqa: E402

SR = m.SR
rng = np.random.default_rng(11)

# zwrotka A, zwrotka A', środek B: (nuta, ćwierćnuty), po 8 taktów
A = [(69, 2), (67, 1), (65, 1), (64, 1), (62, 1), (65, 2), (67, 1), (69, 3),
     (72, 2), (70, 1), (69, 1), (67, 1), (65, 1), (67, 1), (65, 1), (63, 1), (62, 3)]
A2 = [(69, 2), (67, 1), (65, 1), (64, 1), (62, 1), (65, 2), (67, 1), (69, 3),
      (74, 2), (72, 1), (70, 1), (69, 1), (67, 1), (69, 1), (67, 1), (64, 1), (62, 3)]
B = [(69, 1), (72, 1), (74, 1), (77, 2), (76, 1), (74, 1), (72, 1), (69, 1), (72, 3),
     (70, 2), (69, 1), (67, 1), (65, 1), (67, 1), (69, 2), (67, 1), (69, 3)]
# takty: (bas, akord)
CH_A = [(38, (62, 65, 69)), (38, (62, 65, 69)), (34, (58, 62, 65)), (41, (60, 65, 69)),
        (43, (58, 62, 67)), (41, (60, 65, 69)), (39, (58, 63, 67)), (38, (57, 62, 65))]
CH_A2 = CH_A[:4] + [(34, (58, 62, 65)), (36, (60, 64, 67)), (45, (57, 61, 64)), (38, (57, 62, 65))]
CH_B = [(41, (60, 65, 69)), (36, (60, 64, 67)), (38, (62, 65, 69)), (33, (57, 60, 64)),
        (34, (58, 62, 65)), (36, (60, 64, 67)), (41, (60, 65, 69)), (45, (57, 61, 64))]


def fujarka(note, dur):
    """Drewniana fujarka: miękki ton, oddech na początku, vibrato dopiero po chwili."""
    n = int((dur + .3) * SR)
    t = np.arange(n) / SR
    vib = .006 * np.clip((t - .25) / .5, 0, 1) * np.sin(2 * np.pi * 5.2 * t + rng.uniform(0, 6))
    scoop = -.03 * np.exp(-t / .04)
    ph = 2 * np.pi * np.cumsum(m.hz(note) * (1 + vib + scoop)) / SR
    x = np.sin(ph) + .22 * np.sin(2 * ph + .3) + .09 * np.sin(3 * ph) + .03 * np.sin(4 * ph)
    breath = m.smooth(rng.normal(size=n), 3200, 900) * (.10 + .25 * np.exp(-t / .08))
    return (x + breath) * m.env(n, .06, .22, dur)


def koza(note, seconds):
    """Bordun dud: chrapliwy stroik, powoli oddychający miech."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * m.hz(note) * t
    x = sum(np.sin(k * ph + k * .7) / k ** 1.15 for k in range(1, 12))
    bellows = .82 + .18 * np.sin(2 * np.pi * t / (seconds / 7))
    return x * bellows


def build(beat=60 / 54):
    bar = 3 * beat
    intro, total_bars = 4, 4 + 8 * 4 + 2
    s = m.Song(total_bars * bar)
    at = lambda b, q=0: b * bar + q * beat
    # bordun przez cały utwór, D i A
    s.add('drone', 0, koza(38, s.n / SR), .05, -.15)
    s.add('drone', 0, koza(45, s.n / SR), .035, .15)
    # wstęp: dzwon i dwa akordy fisharmonii
    s.add('bell', at(0), m.bell(50), .14, .35)
    for b, (low, ch) in enumerate([(38, (57, 62, 65)), (38, (57, 62, 65)), (34, (58, 62, 65)), (39, (58, 63, 67))]):
        for j, n in enumerate(ch):
            s.add('organ', at(b), m.harmonium(n, bar * .97), .06, (j - 1) * .3)
        s.add('bass', at(b), m.bass(low, bar * .9), .18)
    plan = [(A, CH_A, 0), (A2, CH_A2, 1), (B, CH_B, 2), (A2, CH_A2, 3)]
    for part, (tune, chords, k) in enumerate(plan):
        start = intro + 8 * part
        q = 0
        for i, (n, d) in enumerate(tune):
            late = .015 + .03 * rng.random()
            t0 = at(start, q) + late
            length = d * beat * (.82 if d == 3 else .94)
            s.add('flute', t0, fujarka(n, length), .2, .1)
            # w ostatniej zwrotce chór nuci melodię oktawę niżej
            if k == 3 and d >= 2:
                s.add('hum', t0 + .04, m.hum(n - 12, length), .09, -.25)
            q += d
        for b, (low, ch) in enumerate(chords):
            t0 = at(start + b)
            s.add('bass', t0, m.bass(low, bar * .85), .2 if k < 2 else .24)
            for j, n in enumerate(ch):
                s.add('organ', t0, m.harmonium(n, bar * .97, .8), .045 if k == 0 else .055, (j - 1) * .3)
            if k >= 2:
                s.add('choir', t0, m.choir(ch[0], bar * .95), .06, -.4)
                # cymbały: rozłożony akord, cicho
                for j, n in enumerate((ch[0] + 12, ch[1] + 12, ch[2] + 12)):
                    s.add('key', t0 + j * beat + .02, m.pluck(n), .05, .35 - .35 * j)
            if b == 0:
                s.add('bell', t0, m.bell(50 if part % 2 == 0 else 45), .09, .4 if part % 2 else -.4)
    # koniec: zawieszony akord, który wraca w bordun początku
    end = intro + 32
    for n in (57, 62, 65):
        s.add('organ', at(end), m.harmonium(n, bar * 1.8), .055)
    s.add('bell', at(end), m.bell(50, 8), .1, .3)
    t = np.arange(s.n) / SR
    wind = m.smooth(rng.normal(size=s.n), 480, 160) * (.6 + .4 * np.sin(2 * np.pi * t * 3 / (s.n / SR)))
    s.add('wind', 0, wind, .045)
    out = s.mix(.24, {'flute': (.32, 6000, 180), 'organ': (.15, 2800, 90), 'bass': (.02, 900, 30), 'drone': (.08, 1700, 60),
                      'hum': (.34, 5200, 120), 'choir': (.4, 4600, 140), 'key': (.3, 4200, 120), 'bell': (.42, 7000, 100),
                      'wind': (0, 3000, 100)})
    out -= out.mean(1, keepdims=True)
    out = np.tanh(out / np.abs(out).max() * 1.15)
    return out / np.abs(out).max() * .84


# Wersja B: żywsza i bardziej niepokojąca, bez stałego rytmu bębna.
# Skala węgierska d-moll (gis i cis), biegnące struny w ósemkach po 8 dźwięków na takt
# 3/4 (wzór przesuwa się względem taktu), drżąca fisharmonia, bordun ze zgrzytem Es,
# głuche uderzenia tylko w kilku miejscach.
NERVE_A = [(69, .5), (70, .5), (69, 1), (68, 1), (65, 1), (64, 1), (65, .5), (64, .5), (65, 1), (68, 1), (69, 4),
           (74, .5), (73, .5), (70, 1), (69, 1), (68, 1), (65, 1), (64, .5), (65, .5), (64, 1), (63, 1), (62, 4)]
NERVE_A2 = [(74, 1), (73, .5), (74, .5), (70, 1), (69, 1), (68, 1), (69, .5), (70, .5), (69, 2), (65, 1), (64, 3),
            (65, .5), (68, .5), (69, 1), (70, 1), (73, 2), (74, 1), (70, 1), (69, .5), (68, .5), (65, 1), (62, 3)]
# środek: melodia opada półtonami, nad nią drżenie
NERVE_B = [(77, 3), (76, 2), (74, 1), (73, 3), (72, 1.5), (70, 1.5), (69, 3), (68, 2), (67, 1), (65, 1.5), (64, 1.5), (63, 3)]
RUN = [50, 53, 56, 57, 58, 57, 56, 53]          # d f gis a b a gis f
CH_N = [(38, (57, 62, 65)), (45, (57, 61, 64)), (41, (57, 60, 65)), (45, (57, 61, 64)),
        (34, (58, 62, 65)), (38, (57, 62, 65)), (45, (56, 61, 64)), (38, (57, 62, 65))]
CH_NB = [(34, (58, 62, 65)), (33, (57, 60, 64)), (32, (56, 60, 63)), (31, (55, 58, 62)),
         (30, (54, 58, 61)), (31, (55, 58, 63)), (32, (56, 61, 64)), (33, (57, 61, 64))]


def thud(seconds=1.4):
    """Głuche uderzenie w oddali, raczej czuć niż słychać."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    f = 46 + 40 * np.exp(-t / .05)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .35)
    return x + m.smooth(rng.normal(size=n), 700, 60) * np.exp(-t / .06) * .4


def tremble(note, dur, rate=7.3):
    x = m.harmonium(note, dur, 1.1)
    t = np.arange(len(x)) / SR
    return x * (.55 + .45 * np.sin(2 * np.pi * rate * t + rng.uniform(0, 6)))


def build_b(beat=60 / 88):
    bar = 3 * beat
    intro, total_bars = 4, 4 + 8 * 4 + 2
    s = m.Song(total_bars * bar)
    at = lambda b, q=0: b * bar + q * beat
    s.add('drone', 0, koza(38, s.n / SR), .045, -.15)
    s.add('drone', 0, koza(45, s.n / SR), .03, .15)
    # zgrzyt Es nad bordunem: wchodzi powoli w środku, potem znika
    es = koza(39, s.n / SR)
    t = np.arange(s.n) / SR
    mid0, mid1 = at(intro + 16), at(intro + 24)
    es *= np.clip((t - mid0 + 4) / 6, 0, 1) * np.clip((mid1 + 2 - t) / 3, 0, 1)
    s.add('drone', 0, es, .03, .3)
    # biegnące struny przez cały utwór, poza dwoma taktami ciszy przed środkiem
    eighth = beat / 2
    steps = int(s.n / SR / eighth)
    for i in range(steps):
        b = i // 6
        if intro + 14 <= b < intro + 16 or b >= total_bars - 1:
            continue
        loud = .045 if b < intro else .06 + .02 * (i % 8 == 0)
        shift = -12 if intro + 16 <= b < intro + 24 else 0
        s.add('key', i * eighth + .006 * rng.random(), m.pluck(RUN[i % 8] + 12 + shift, .9), loud, .35 if i % 2 else -.35)
    plan = [(NERVE_A, CH_N, 0), (NERVE_A2, CH_N, 1), (NERVE_B, CH_NB, 2), (NERVE_A2, CH_N, 3)]
    for b, (low, ch) in enumerate([(38, (57, 62, 65)), (38, (57, 62, 65)), (39, (58, 63, 67)), (45, (57, 61, 64))]):
        for j, n in enumerate(ch):
            s.add('organ', at(b), tremble(n, bar * .97), .045, (j - 1) * .3)
        s.add('bass', at(b), m.bass(low, bar * .9), .17)
    s.add('bell', at(0), m.bell(51), .12, .35)
    for part, (tune, chords, k) in enumerate(plan):
        start = intro + 8 * part
        q = 0
        for n, d in tune:
            t0 = at(start, q) + .012 * rng.random()
            length = d * beat * (.9 if d < 2 else .85)
            s.add('flute', t0, fujarka(n, length), .19 if k != 2 else .15, .1)
            if k == 3:
                s.add('hum', t0 + .03, m.hum(n - 12, length), .07, -.25)
            if k == 2:
                s.add('choir', t0, m.choir(n - 12, length), .05, -.35)
            q += d
        for b, (low, ch) in enumerate(chords):
            t0 = at(start + b)
            s.add('bass', t0, m.bass(low, bar * .85), .2 if k != 2 else .16)
            for j, n in enumerate(ch):
                s.add('organ', t0, tremble(n, bar * .97, 7.3 if k == 2 else 5.1), .04 if k == 0 else .05, (j - 1) * .3)
        # pojedyncze uderzenia: na wejściu każdej części i w kilku nierównych miejscach
        for b, q in {0: [(0, 0)], 1: [(0, 0), (5, 1.5)], 2: [(0, 0), (6, 2)], 3: [(0, 0), (3, 1), (7, 2.5)]}[k]:
            s.add('drum', at(start + b, q), thud(), .3 if q else .4)
        s.add('bell', at(start), m.bell(51 if part % 2 else 50), .085, .4 if part % 2 else -.4)
    end = intro + 32
    for n in (56, 62, 65):
        s.add('organ', at(end), tremble(n, bar * 1.8), .05)
    s.add('drum', at(end), thud(2), .35)
    wind = m.smooth(rng.normal(size=s.n), 520, 170) * (.6 + .4 * np.sin(2 * np.pi * t * 4 / (s.n / SR)))
    s.add('wind', 0, wind, .05)
    out = s.mix(.19, {'flute': (.3, 6200, 180), 'organ': (.15, 3000, 90), 'bass': (.02, 900, 30), 'drone': (.08, 1800, 60),
                      'hum': (.34, 5200, 120), 'choir': (.4, 4600, 140), 'key': (.28, 5200, 150), 'bell': (.42, 7000, 100),
                      'drum': (.1, 1400, 25), 'wind': (0, 3000, 100)})
    out -= out.mean(1, keepdims=True)
    out = np.tanh(out / np.abs(out).max() * 1.2)
    return out / np.abs(out).max() * .84


def mp3(path, x):
    import lameenc
    e = lameenc.Encoder()
    e.set_bit_rate(96)
    e.set_in_sample_rate(SR)
    e.set_channels(2)
    e.set_quality(2)
    pcm = (np.clip(np.concatenate([x, x], 1), -1, 1) * 32767).astype('<i2').T.copy(order='C').tobytes()
    Path(path).write_bytes(e.encode(pcm) + e.flush())


if __name__ == '__main__' and len(sys.argv) > 2 and sys.argv[2] == 'B':
    to = Path(sys.argv[1])
    x = build_b()
    mp3(to / 'rozstaje_B_2x.mp3', x)
    print('rozstaje B', round(x.shape[1] / SR, 1), 's', 'szczyt', round(float(np.abs(x).max()), 2))
    sys.exit()

if __name__ == '__main__':
    to = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent
    to.mkdir(parents=True, exist_ok=True)
    x = build()
    m.save(to / 'rozstaje.wav', x)
    print('rozstaje', round(x.shape[1] / SR, 1), 's')
    try:
        import lameenc
        e = lameenc.Encoder()
        e.set_bit_rate(96)
        e.set_in_sample_rate(SR)
        e.set_channels(2)
        e.set_quality(2)
        pcm = (np.clip(np.concatenate([x, x], 1), -1, 1) * 32767).astype('<i2').T.copy(order='C').tobytes()
        (to / 'rozstaje_2x.mp3').write_bytes(e.encode(pcm) + e.flush())
    except ImportError:
        pass
