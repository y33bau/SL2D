"""Propozycje muzyki do krain II–VIII, na wzór wersji B Rozstajów (rozstaje.py).

python art_src/muzyka/krainy.py <folder> [nazwy]   (numpy, lameenc)

Każda kraina ma własną skalę, tempo, instrument prowadzący i bieg strun, ale
wspólne zasady: brzmienie konsoli z motyw.py, bez stałego rytmu bębna, wzór
strun nie zgrywa się z taktem, pojedyncze głuche uderzenia, dzwon co część.
Melodia powstaje z motywu (A, A', B, A'), więc się powtarza i da się ją zapamiętać.
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import motyw as m  # noqa: E402
import rozstaje as r  # noqa: E402

SR = m.SR


def fiddle(note, dur, rng):
    """Skrzypce podhalańskie: szorstki smyczek, szybkie vibrato."""
    n = int((dur + .15) * SR)
    t = np.arange(n) / SR
    vib = .007 * np.clip((t - .12) / .2, 0, 1) * np.sin(2 * np.pi * 6.3 * t + rng.uniform(0, 6))
    ph = 2 * np.pi * np.cumsum(m.hz(note) * (1 + vib)) / SR
    x = sum(np.sin(k * ph) / k * (1 if k % 2 else .7) for k in range(1, 10))
    bow = m.smooth(rng.normal(size=n), 4500, 1500) * .06
    return (x * .55 + bow) * m.env(n, .03, .12, dur)


def horn(note, dur, rng):
    """Trembita: długi drewniany róg, matowy, z wolnym podjazdem dźwięku."""
    n = int((dur + .4) * SR)
    t = np.arange(n) / SR
    slide = -.03 * np.exp(-t / .12)
    ph = 2 * np.pi * np.cumsum(m.hz(note) * (1 + slide + .003 * np.sin(2 * np.pi * 4 * t))) / SR
    x = sum(np.sin(k * ph) * np.exp(-((k - 3) / 2.5) ** 2) for k in range(1, 9))
    return x * .5 * m.env(n, .15, .35, dur)


def drip(rng):
    """Kropla w sztolni."""
    n = int(.5 * SR)
    t = np.arange(n) / SR
    f = 1400 + 900 * np.exp(-t / .02) + rng.uniform(-200, 200)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .07)


LEADS = {'flute': lambda n, d, rng: r.fujarka(n, d), 'hum': lambda n, d, rng: m.hum(n, d), 'choir': lambda n, d, rng: m.choir(n, d) * .8,
         'fiddle': fiddle, 'horn': horn}


def phrase(scale, rng, beats, start, end, leap=.25, quick=.45):
    """Fraza po skali: krótkie wartości blisko siebie, skoki rzadko, koniec na nucie end."""
    out, q, i = [], 0, start
    while q < beats - 3:
        d = rng.choice([.5, .5, 1, 1, 1, 1.5, 2]) if rng.random() < quick else rng.choice([1, 1, 2, 2, 3])
        d = min(d, beats - 3 - q)
        out.append((scale[i], d))
        q += d
        step = rng.choice([-1, 1]) * (rng.choice([2, 3, 4]) if rng.random() < leap else 1)
        i = int(np.clip(i + step, 1, len(scale) - 2))
    out.append((scale[end], 3))
    return out


def build(c):
    rng = np.random.default_rng(c['seed'])
    beat = 60 / c['tempo']
    bar = 3 * beat
    intro, total_bars = 4, 4 + 8 * 4 + 2
    s = m.Song(total_bars * bar)
    at = lambda b, q=0: b * bar + q * beat
    root, scale = c['root'], [c['root'] + x for x in c['scale']]
    tonic = scale.index(root)
    a = phrase(scale, rng, 24, tonic + 2, tonic, quick=c.get('quick', .45))
    a2 = a[:len(a) // 2] + phrase(scale, rng, 24 - sum(d for _, d in a[:len(a) // 2]), tonic + 1, tonic, quick=c.get('quick', .45))
    b = phrase(scale, rng, 24, tonic + 4, tonic + 4, leap=.15, quick=.2)
    lead = LEADS[c['lead']]
    t = np.arange(s.n) / SR
    # bordun
    for note, vol, pan in c['drone']:
        s.add('drone', 0, r.koza(note, s.n / SR), vol, pan)
    # biegnące struny, wzór nie mieści się w takcie
    run, step = c['run'], beat / 2
    for i in range(int(s.n / SR / step)):
        bb = i // 6
        if intro + 14 <= bb < intro + 16 or bb >= total_bars - 1 or bb < c.get('run_from', 0):
            continue
        low = -12 if intro + 16 <= bb < intro + 24 else 0
        loud = c.get('run_vol', .055) + .02 * (i % len(run) == 0)
        s.add('key', i * step + .006 * rng.random(), m.pluck(root + run[i % len(run)] + 12 + low, c.get('run_len', .9)), loud,
              .35 if i % 2 else -.35)
    chords = c['chords']
    plan = [(a, 0), (a2, 1), (b, 2), (a2, 3)]
    for bb in range(4):
        low, ch = chords[bb % 2]
        for j, n in enumerate(ch):
            s.add('organ', at(bb), r.tremble(root + n, bar * .97, c.get('tremble', 5.1)), .045, (j - 1) * .3)
        s.add('bass', at(bb), m.bass(root + low, bar * .9), .17)
    s.add('bell', at(0), m.bell(root + c.get('bell', 12)), .12, .35)
    for part, (tune, k) in enumerate(plan):
        start = intro + 8 * part
        q = 0
        for n, d in tune:
            t0 = at(start, q) + .012 * rng.random()
            length = d * beat * (.9 if d < 2 else .85)
            s.add('lead', t0, lead(n, length, rng), .19 if k != 2 else .15, .1)
            if k == 3:
                s.add('hum', t0 + .03, m.hum(n - 12, length), .07, -.25)
            if k == 2 and c.get('choir_b', True):
                s.add('choir', t0, m.choir(n - 12, length), .05, -.35)
            q += d
        rows = chords if k != 2 else c.get('chords_b', chords[::-1])
        for bb in range(8):
            low, ch = rows[bb % len(rows)]
            t0 = at(start + bb)
            s.add('bass', t0, m.bass(root + low, bar * .85), .2 if k != 2 else .16)
            for j, n in enumerate(ch):
                s.add('organ', t0, r.tremble(root + n, bar * .97, c.get('tremble', 5.1) if k != 2 else 7.3), .04 if k == 0 else .05,
                      (j - 1) * .3)
        for bb, qq in {0: [(0, 0)], 1: [(0, 0), (5, 1.5)], 2: [(0, 0), (6, 2)], 3: [(0, 0), (3, 1), (7, 2.5)]}[k]:
            s.add('drum', at(start + bb, qq), r.thud(), c.get('thud', .35) * (.8 if qq else 1))
        s.add('bell', at(start), m.bell(root + c.get('bell', 12) - (5 if part % 2 else 0)), .085, .4 if part % 2 else -.4)
    end = intro + 32
    for n in chords[0][1]:
        s.add('organ', at(end), r.tremble(root + n, bar * 1.8), .05)
    s.add('drum', at(end), r.thud(2), .3)
    # tło miejsca
    noise = m.smooth(rng.normal(size=s.n), c.get('air_cut', 520), c.get('air_low', 170))
    s.add('wind', 0, noise * (.6 + .4 * np.sin(2 * np.pi * t * 4 / (s.n / SR))), c.get('air', .05))
    for _ in range(c.get('drips', 0)):
        s.add('drip', rng.uniform(0, s.n / SR), drip(rng), .05 * rng.uniform(.4, 1), rng.uniform(-.7, .7))
    out = s.mix(c.get('echo', .19), {'lead': (.3, 6200, 180), 'organ': (.15, 3000, 90), 'bass': (.02, 900, 30), 'drone': (.08, 1800, 60),
                                     'hum': (.34, 5200, 120), 'choir': (.4, 4600, 140), 'key': (.28, 5200, 150), 'bell': (.42, 7000, 100),
                                     'drum': (.1, 1400, 25), 'wind': (0, 3000, 100), 'drip': (.6, 7000, 300)})
    out -= out.mean(1, keepdims=True)
    out = np.tanh(out / np.abs(out).max() * 1.2)
    return out / np.abs(out).max() * .84


MINOR = [-12, -10, -9, -7, -5, -4, -2, 0, 2, 3, 5, 7, 8, 10, 12, 14, 15]
PHRYG = [-12, -11, -9, -7, -5, -4, -2, 0, 1, 3, 5, 7, 8, 10, 12, 13, 15]
DORIAN = [-12, -10, -9, -7, -5, -3, -2, 0, 2, 3, 5, 7, 9, 10, 12, 14, 15]
LYDIAN = [-12, -10, -8, -6, -5, -3, -1, 0, 2, 4, 6, 7, 9, 11, 12, 14, 16]   # skala podhalańska
UKR = [-12, -10, -9, -6, -5, -3, -2, 0, 2, 3, 6, 7, 9, 10, 12, 14, 15]      # dorycka z podwyższoną kwartą
HUNG = [-12, -10, -9, -6, -5, -4, -1, 0, 2, 3, 6, 7, 8, 11, 12, 14, 15]

LANDS = {
    # II Żupa Łez: głęboko pod ziemią, frygijska, krople, nucenie zamiast fujarki, wolniej i niżej
    'zupa': dict(seed=21, tempo=76, root=62, scale=PHRYG, lead='hum', run=[0, 1, 7, 3, 12, 7, 1, 3, 8], run_vol=.045, run_len=1.4,
                 drone=[(38, .05, -.15), (39, .02, .3)], chords=[(-24, (-5, 0, 3)), (-23, (-4, 1, 5))],
                 chords_b=[(-20, (-4, 0, 3)), (-19, (-5, 1, 3)), (-21, (-3, 0, 5)), (-23, (-4, 1, 5))],
                 drips=26, air=.04, air_cut=300, echo=.28, tremble=4.2, bell=0),
    # III Knieja: fujarka w lesie, węgierska skala, szelest, bieg strun nieregularny jak kroki w krzakach
    'knieja': dict(seed=31, tempo=92, root=64, scale=HUNG, lead='flute', run=[0, 3, 7, 6, 12, 7, 3, -1, 2, 7], run_vol=.05,
                   drone=[(40, .045, -.15), (47, .03, .15)], chords=[(-24, (-5, 0, 3)), (-25, (-6, -1, 3))],
                   chords_b=[(-28, (-4, 0, 3)), (-27, (-5, -1, 2)), (-26, (-6, -1, 3)), (-25, (-6, -1, 2))],
                   air=.06, air_cut=1800, air_low=600, echo=.21),
    # IV Połoniny: trembita nad wiatrem, dorycka ukraińska, szeroko i pusto
    'poloniny': dict(seed=41, tempo=72, root=60, scale=UKR, lead='horn', run=[0, 7, 12, 14, 12, 7, 3], run_vol=.04, run_len=1.6,
                     drone=[(36, .05, -.2), (43, .035, .2)], chords=[(-24, (-5, 0, 3)), (-22, (-3, 2, 6))], quick=.3,
                     air=.09, air_cut=900, air_low=250, echo=.26, choir_b=True),
    # V Jura: spalony klasztor, chór prowadzi, organy drżą, moll
    'jura': dict(seed=51, tempo=66, root=62, scale=MINOR, lead='choir', run=[0, 3, 7, 10, 12, 10, 7, 3, 2], run_vol=.04, run_len=1.3,
                 drone=[(38, .04, -.1), (45, .03, .1)], chords=[(-24, (-5, 0, 3)), (-26, (-5, -2, 3))],
                 chords_b=[(-28, (-4, 0, 3)), (-29, (-5, -2, 2)), (-27, (-3, 0, 5)), (-24, (-5, 0, 3))],
                 quick=.25, air=.035, echo=.3, tremble=3.6, choir_b=False),
    # VI Pieniny: rzeka, struny płyną szybciej, dorycka, fujarka
    'pieniny': dict(seed=61, tempo=96, root=67, scale=DORIAN, lead='flute', run=[0, 2, 3, 7, 10, 7, 3, 2, 0, -2, -5], run_vol=.055,
                    run_len=.7, drone=[(43, .04, -.15), (50, .03, .15)], chords=[(-24, (-5, 0, 3)), (-26, (-3, 2, 5))],
                    air=.07, air_cut=1400, air_low=500, echo=.22),
    # VII Tatry: skrzypce podhalańskie, skala lidyjska, żywiej, ostry bordun kwintowy
    'tatry': dict(seed=71, tempo=104, root=67, scale=LYDIAN, lead='fiddle', run=[0, 4, 7, 6, 7, 12, 11, 7, 6], run_vol=.05,
                  run_len=.6, drone=[(43, .055, -.15), (50, .045, .15)], chords=[(-24, (-5, 0, 4)), (-22, (-3, 2, 6))],
                  chords_b=[(-19, (-5, -1, 2)), (-22, (-3, 2, 6)), (-20, (-1, 4, 7)), (-24, (-5, 0, 4))],
                  quick=.6, air=.06, air_cut=900, echo=.18, thud=.42),
    # VIII Źródło Wisły: woda, dzwony, nucenie, spokojniej, ale z drżeniem
    'zrodlo': dict(seed=81, tempo=80, root=65, scale=DORIAN, lead='hum', run=[0, 7, 12, 14, 15, 14, 12, 7, 3, 2], run_vol=.05,
                   run_len=1.5, drone=[(41, .04, -.15), (48, .03, .15)], chords=[(-24, (-5, 0, 3)), (-22, (-3, 2, 5))],
                   drips=18, air=.05, air_cut=1200, air_low=400, echo=.27, bell=7),
}


if __name__ == '__main__':
    to = Path(sys.argv[1])
    to.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[2:] or LANDS:
        x = build(LANDS[name])
        r.mp3(to / f'{name}_2x.mp3', x)
        print(name, round(x.shape[1] / SR, 1), 's')
