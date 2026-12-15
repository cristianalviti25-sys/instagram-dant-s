#!/usr/bin/env python3
"""Christmas sleigh bells on the beat grid of make_cafe_bed.py, mixed into a music bed.

Usage: python3 make_sonagli.py <bed.wav> <out.wav> [bpm] [--duck narration.wav]
The bells shake in swung 8ths, with an accent on beats 2 and 4, like in a Christmas song. They are
built from scratch (inharmonic metal partials and a little noise), so they are free to use anywhere.
Use the same bpm as the bed (make_cafe_bed.py: 96 unless given).
"""
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

bed_path, out = sys.argv[1], sys.argv[2]
bpm = float(sys.argv[3]) if len(sys.argv) > 3 and not sys.argv[3].startswith("--") else 96
duck = sys.argv[sys.argv.index("--duck") + 1] if "--duck" in sys.argv else None
SR = 48000
SW = 0.64  # the same swing as the bed
bed, sr = sf.read(bed_path, dtype="float64")
assert sr == SR, "the bed must be at 48 kHz"
if bed.ndim == 1:
    bed = np.stack([bed, bed], axis=1)
n = len(bed)
dur = n / SR
beat = 60 / bpm
rng = np.random.default_rng(25)
bells = np.zeros((n, 2))


def hp(x, fc):
    return sosfilt(butter(2, fc, "highpass", fs=SR, output="sos"), x)


def jingle(vel):
    """One shake: a handful of small bells, each a few inharmonic partials, slightly out of time."""
    t = np.arange(int(0.35 * SR)) / SR
    s = np.zeros(len(t))
    for _ in range(5):
        f0 = rng.uniform(2600, 3600)
        d0 = int(rng.uniform(0, 0.018) * SR)
        part = sum(a * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6.28))
                   for r, a in ((1.0, 1.0), (1.47, 0.6), (2.09, 0.4), (2.56, 0.25)))
        env = np.exp(-t * rng.uniform(14, 22)) * np.minimum(1, t / 0.0015)
        s[d0:] += (part * env)[: len(t) - d0]
    noise = hp(rng.standard_normal(len(t)), 6000) * np.exp(-t * 40) * 0.5
    return (s * 0.2 + noise) * vel


def add(sig, start, pan):
    i = int(round(start * SR))
    if i >= n:
        return
    sig = sig[: n - i]
    bells[i:i + len(sig), 0] += sig * np.cos((pan + 1) * np.pi / 4)
    bells[i:i + len(sig), 1] += sig * np.sin((pan + 1) * np.pi / 4)


q = 0
while q * beat < dur:
    accent = q % 2 == 1  # beats 2 and 4
    add(jingle(1.0 if accent else 0.55), q * beat, pan=0.45)
    add(jingle(0.4), (q + SW) * beat, pan=0.45)
    q += 1

fi = np.minimum(1, np.arange(n) / (0.8 * SR))
fo = np.minimum(1, (n - np.arange(n)) / (1.6 * SR))
bells *= (fi * fo)[:, None]
bells *= 0.33 * np.abs(bed).max() / (np.abs(bells).max() + 1e-9)

if duck:  # the same ducking as the bed: the bells step back under the voice
    v, vsr = sf.read(duck, dtype="float64")
    if v.ndim > 1:
        v = v.mean(axis=1)
    if vsr != SR:
        v = np.interp(np.arange(int(len(v) * SR / vsr)) * vsr / SR, np.arange(len(v)), v)
    v = np.pad(v, (0, max(0, n - len(v))))[:n]
    win = int(0.05 * SR)
    rms = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, mode="same"))
    act = np.clip(rms / (np.percentile(rms[rms > 1e-4], 60) + 1e-9), 0, 1)
    g = np.empty_like(act)
    a_att, a_rel = np.exp(-1 / (0.03 * SR)), np.exp(-1 / (0.35 * SR))
    s = 0.0
    for i, x in enumerate(act):
        a = a_att if x > s else a_rel
        s = a * s + (1 - a) * x
        g[i] = s
    bells *= (1 - 0.5 * g)[:, None]

y = bed + bells
y /= np.abs(y).max() * 1.12
sf.write(out, y.astype(np.float32), SR, subtype="PCM_16")
print("wrote", out, round(n / SR, 2), "s")
