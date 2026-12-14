"""Motyw przewodni Gromnicy w brzmieniu konsoli 16-bitowej.

python art_src/muzyka/motyw.py [folder wyjściowy]   (wymaga numpy)

Melodia to cztery wersy pieśni Kantora (SONG w game.js) w wolnym metrum 3/4.
Brakuje w niej ostatniej nuty, tak jak w grze. Koniec przechodzi w początek.
"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 32000  # tyle miała konsola
rng = np.random.default_rng(7)

# wers: (nuta, ćwierćnuty); 4 takty po 3
VERSES = [
    [(69, 2), (72, 1), (74, 2), (76, 1), (74, 1), (72, 1), (71, 1), (69, 3)],
    [(69, 2), (71, 1), (72, 2), (74, 1), (72, 1), (71, 1), (69, 1), (67, 3)],
    [(65, 2), (69, 1), (72, 2), (71, 1), (69, 1), (67, 1), (65, 1), (64, 3)],
    [(64, 2), (67, 1), (69, 2), (72, 1), (71, 3), (68, 3)],
]
# takt: (bas, akord)
CHORDS = [
    (45, (57, 60, 64)), (41, (57, 62, 65)), (44, (56, 59, 62)), (45, (57, 60, 64)),
    (43, (57, 60, 64)), (41, (57, 60, 65)), (38, (57, 60, 65)), (40, (55, 59, 64)),
    (38, (57, 62, 65)), (36, (57, 60, 64)), (34, (58, 62, 65)), (40, (57, 59, 64)),
    (36, (55, 60, 64)), (41, (57, 60, 65)), (40, (56, 59, 64)), (40, (56, 59, 62)),
]


def hz(n):
    return 440 * 2 ** ((n - 69) / 12)


def smooth(x, cut, low=0):
    """Miękki filtr dolno- i górnoprzepustowy."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / np.sqrt(1 + (f / cut) ** 6)
    if low:
        g *= (f / low) ** 2 / (1 + (f / low) ** 2)
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


def grit(x, bits=7):
    """Próbki konsoli: w każdym bloku 16 próbek tylko kilka poziomów."""
    n = len(x) // 16 * 16
    b = x[:n].reshape(-1, 16)
    top = np.abs(b).max(1, keepdims=True) + 1e-6
    q = 2 ** (bits - 1)
    out = x.copy()
    out[:n] = (np.round(b / top * q) / q * top).ravel()
    return out


def env(n, a, r, hold=None):
    t = np.arange(n) / SR
    hold = n / SR - r if hold is None else hold
    return np.clip(t / a, 0, 1) ** 1.4 * np.clip(1 - (t - hold) / r, 0, 1) ** 1.6


def hum(note, dur):
    """Nucenie przez zaciśnięte usta."""
    n = int((dur + .35) * SR)
    t = np.arange(n) / SR
    vib = .0055 * np.clip((t - .35) / .7, 0, 1) * np.sin(2 * np.pi * 4.7 * t + rng.uniform(0, 6))
    slip = -.018 * np.exp(-t / .05)
    ph = 2 * np.pi * np.cumsum(hz(note) * (1 + vib + slip)) / SR
    x = np.sin(ph) + .34 * np.sin(2 * ph + .4) + .26 * np.sin(3 * ph) + .1 * np.sin(4 * ph) + .13 * np.sin(5 * ph) + .06 * np.sin(7 * ph)
    breath = smooth(rng.normal(size=n), 1900, 500) * .035
    return (x + breath) * env(n, .09, .33, dur) * (.9 + .1 * np.cos(2 * np.pi * 4.7 * t))


def harmonium(note, dur, bright=1.0):
    """Stara fisharmonia: dwa głosy lekko rozstrojone."""
    n = int((dur + .5) * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for cents in (-5, 6):
        ph = 2 * np.pi * hz(note) * 2 ** (cents / 1200) * t + rng.uniform(0, 6)
        x += np.sin(ph + bright * np.sin(2 * ph) + .25 * np.sin(3 * ph))
    return x * .5 * env(n, .35, .5, dur)


def choir(note, dur):
    """Chór z pamięci konsoli: samogłoska „u” przechodząca w „a”."""
    n = int((dur + .9) * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(3):
        f = hz(note) * 2 ** ((k - 1) * 9 / 1200)
        vib = .004 * np.sin(2 * np.pi * (4.3 + .35 * k) * t + k * 2)
        ph = 2 * np.pi * np.cumsum(f * (1 + vib)) / SR
        for h in range(1, 15):
            fh = h * hz(note)
            shape = np.exp(-((fh - 480) / 260) ** 2) + .75 * np.exp(-((fh - 950) / 260) ** 2) + .3 * np.exp(-((fh - 2600) / 420) ** 2)
            x += np.sin(h * ph) * (shape + .12 / h)
    return x / 3 * env(n, .55, .9, dur)


def bass(note, dur):
    n = int((dur + .3) * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * hz(note) * t
    x = np.sin(ph + 1.5 * np.exp(-t / .5) * np.sin(ph)) + .3 * np.sin(2 * ph) * np.exp(-t / .7)
    return x * env(n, .015, .3, dur) * (.35 + .65 * np.exp(-t / 1.3))


def pluck(note, dur=1.6):
    """Stłumiony klawisz FM, cichy i ciemny."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * hz(note) * t
    return np.sin(ph + .9 * np.exp(-t / .18) * np.sin(2 * ph)) * np.exp(-t / .55) * np.clip(t / .004, 0, 1)


def bell(note, dur=7):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(note)
    x = np.zeros(n)
    for r, a, d in ((.5, .5, 3.2), (1, .9, 2.2), (1.19, .55, 1.6), (1.5, .25, 1.2), (2, .4, 1), (2.74, .22, .6), (4.1, .1, .25)):
        x += a * np.sin(2 * np.pi * f * r * (1 + .0007 * np.sin(2 * np.pi * .9 * t)) * t) * np.exp(-t / d)
    return x * np.clip(t / .003, 0, 1)


class Song:
    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.bus = {}

    def add(self, bus, at, x, vol, pan=0):
        """Ogon nuty zza końca pętli wraca na jej początek."""
        b = self.bus.setdefault(bus, np.zeros((2, self.n)))
        idx = (int(at * SR) + np.arange(len(x))) % self.n
        for c, p in enumerate((1 - pan, 1 + pan)):
            np.add.at(b[c], idx, x * vol * min(1, p))

    def mix(self, echo, cuts):
        out = np.zeros((2, self.n))
        wet = np.zeros((2, self.n))
        for name, b in self.bus.items():
            send, cut, low = cuts[name]
            for c in range(2):
                y = grit(smooth(b[c], cut, low))
                out[c] += y
                wet[c] += y * send
        # echo konsoli: krótkie powtórzenia, coraz ciemniejsze, na przemian w uszach
        tap = wet
        for k in range(1, 9):
            tap = np.stack([np.roll(smooth(tap[1 - c], 3600), int(echo * SR)) for c in range(2)]) * .56
            out += tap
        return out


def build(shift=0, beat=60 / 64, dark=False):
    bar = 3 * beat
    intro, rest = 4, 2
    total = intro + 32 + rest
    s = Song(total * bar)
    at = lambda b, q=0: b * bar + q * beat
    # wstęp: sam dzwon i fisharmonia
    for b, (low, ch) in enumerate([(45, (57, 60, 64)), (44, (57, 60, 64)), (43, (57, 60, 64)), (41, (57, 59, 64))]):
        for n in ch:
            s.add('organ', at(b), harmonium(n + shift, bar * .98), .085)
        s.add('bass', at(b), bass(low + shift, bar * .9), .20)
    s.add('bell', at(0), bell(57 + shift), .13, -.35)
    s.add('bell', at(2), bell(52 + shift), .10, .35)
    for turn in range(2):
        start = intro + 16 * turn
        for v, verse in enumerate(VERSES):
            q = 0
            for i, (n, d) in enumerate(verse):
                # dłuższy oddech na końcu wersu, lekkie spóźnienia jak u człowieka
                late = .02 + .035 * rng.random()
                last = i == len(verse) - 1
                t0 = at(start + 4 * v, q) + late
                length = d * beat * (.8 if last else .95)
                s.add('hum', t0, hum(n + shift, length), .23)
                if turn and d >= 2 and not last:
                    s.add('hum', t0 + .03, hum(n + shift - 12, length), .10, .25)
                if i == 0 and v:
                    s.add('hum', t0 - .09, hum(n + shift + (1 if dark else 2), .05), .09)
                q += d
        for b, (low, ch) in enumerate(CHORDS):
            t0 = at(start + b)
            s.add('bass', t0, bass(low + shift, bar * .85), .26 if turn else .21)
            for j, n in enumerate(ch):
                s.add('organ', t0, harmonium(n + shift, bar * .97), .058, (j - 1) * .3)
            if turn:
                for j, n in enumerate((ch[0], ch[2])):
                    s.add('choir', t0, choir(n + shift, bar * .95), .085, .45 * (1 - 2 * j))
            # kołysanie kujawiaka: słabe drugie i trzecie uderzenie
            if turn or b >= 8:
                s.add('key', t0 + beat, pluck(ch[1] + shift), .085, -.3)
                s.add('key', t0 + 2 * beat + .03, pluck(ch[2] + shift), .062, .3)
            if b in ((0, 8) if not turn else (0, 4, 8, 12)):
                s.add('bell', t0, bell(57 + shift if b % 8 == 0 else 52 + shift), .075, -.4 if b % 8 else .4)
    # po ostatnim wersie zostaje zawieszony akord i dzwon
    end = intro + 32
    for n in (52, 56, 59):
        s.add('organ', at(end), harmonium(n + shift, bar * 1.7), .07)
    s.add('bell', at(end), bell(52 + shift, 9), .13)
    # wiatr za oknem
    t = np.arange(s.n) / SR
    wind = smooth(rng.normal(size=s.n), 520, 180) * (.6 + .4 * np.sin(2 * np.pi * t * 5 / (s.n / SR)))
    s.add('wind', 0, wind, .05 if dark else .035)
    out = s.mix(.21, {'hum': (.34, 5200 if dark else 6800, 120), 'organ': (.15, 2600 if dark else 3800, 90), 'bass': (.02, 900, 30),
                      'choir': (.4, 4200 if dark else 5600, 140), 'key': (.34, 4200, 120), 'bell': (.4, 7000, 100), 'wind': (0, 3000, 100)})
    out -= out.mean(1, keepdims=True)
    out = np.tanh(out / np.abs(out).max() * 1.15)
    return out / np.abs(out).max() * .84


def save(path, x):
    data = (np.clip(x, -1, 1) * 32767).astype('<i2').T.copy(order='C')
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


if __name__ == '__main__':
    to = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent
    to.mkdir(parents=True, exist_ok=True)
    for name, opts in {'motyw_A_cichy': {}, 'motyw_B_ciemny': dict(shift=-5, beat=60 / 56, dark=True)}.items():
        x = build(**opts)
        save(to / (name + '.wav'), x)
        print(name, round(x.shape[1] / SR, 1), 's')
