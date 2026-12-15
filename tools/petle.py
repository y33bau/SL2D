"""Pętle muzyki z utworów autora.

python tools/petle.py <folder z WAV 44,1 kHz> <folder wyjściowy>   (wymaga numpy)

Szuka plików kantor, gory, piesn, walka, zamek i swit. Z każdego wycina kawałek
z tabeli, skleja jego koniec z początkiem i wyrównuje głośność. Wynik zapisz
potem jako MP3 (96 kb/s, walka 128) w assets/audio/music_<nazwa>.mp3.
Wypisane długości wpisz do MUSIC w game.js. Oba końce pliku powtarzają 0,3 s
pętli, więc opóźnienie kodera MP3 nie tworzy dziury.

Utwór tytułowy (music_tytul) to cały Muzyka/do_suno_A_cichy.wav, 48 kHz: przeliczony
na 44,1 kHz przez widmo, cut(x, 1.0, 166.0), zakodowany lameenc 96 kb/s.
"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100
# plik źródłowy: (nazwa w grze, początek, przybliżona długość w sekundach)
CUTS = {
    'kantor': ('droga', 56.2, 90.16),
    'gory': ('gory', 34.2, 68.27),
    'piesn': ('piesn', 68.3, 73.91),
    'walka': ('walka', 66.1, 85.17),
    'zamek': ('zamek', 14.8, 55.8),
    'swit': ('swit', 2.6, 83.62),
}


def load(path):
    with wave.open(str(path)) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (SR, 2, 2), 'potrzebny WAV 44,1 kHz, stereo, 16 bitów'
        return np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).astype(np.float32) / 32768


def loudness(x):
    """Głośność zbliżona do tego, co słyszy ucho: najniższy bas liczy się słabiej."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = f ** 2 / (f ** 2 + 120 ** 2) * np.sqrt((1 + (f / 1500) ** 2 * 1.58) / (1 + (f / 1500) ** 2))
    return 10 * np.log10(np.mean([(np.fft.irfft(np.fft.rfft(x[:, c]) * g, len(x)) ** 2).mean() for c in range(2)]) + 1e-12)


def beats(m, hop=128, n=1024):
    w = np.hanning(n)
    s = np.log1p(30 * np.abs(np.array([np.fft.rfft(m[i:i + n] * w) for i in range(0, len(m) - n, hop)])))
    return np.maximum(0, np.diff(s, axis=0)).sum(1)


def likeness(a, b):
    n = min(len(a), len(b))
    a, b = a[:n], b[:n]
    return float((a * b).sum() / np.sqrt((a ** 2).sum() * (b ** 2).sum()))


def cut(x, start, length):
    m = x.mean(1)
    a, rough, w = int(start * SR), int(length * SR), 5 * SR
    # najpierw dopasowanie uderzeń, potem samej fali
    first = beats(m[a:a + w])
    first -= first.mean()

    def rhythm(d):
        b = beats(m[a + rough + d * 128:][:w])
        return likeness(first, b - b.mean())

    rough += 128 * max(range(-14, 15), key=rhythm)
    tune = {d: likeness(m[a:a + w:2], m[a + rough + d:][:w:2]) for d in range(-400, 401, 2)}
    shift = max(tune, key=tune.get)
    n = rough + shift
    loop = x[a:a + n].copy()
    t = np.linspace(0, np.pi / 2, 2 * SR)[:, None]
    out, into = np.cos(t), np.sin(t)
    loop[:2 * SR] = (x[a + n:a + n + 2 * SR] * out + x[a:a + 2 * SR] * into) / np.sqrt(1 + 2 * max(0, tune[shift]) * out * into)
    gain = 10 ** ((-20.5 - loudness(loop)) / 20)
    return loop * min(gain, .9 / np.abs(loop).max())


if __name__ == '__main__':
    src, to = map(Path, sys.argv[1:3])
    to.mkdir(parents=True, exist_ok=True)
    for name, (game, start, length) in CUTS.items():
        loop = cut(load(src / (name + '.wav')), start, length)
        pad = int(.3 * SR)
        data = np.concatenate([loop[-pad:], loop, loop[:pad]])
        with wave.open(str(to / (game + '.wav')), 'wb') as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((data * 32767).astype('<i2').tobytes())
        print(game, round(len(loop) / SR, 3), 's')
