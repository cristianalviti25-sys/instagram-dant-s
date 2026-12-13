#!/usr/bin/env python3
"""Synthesized night-café jazz bed (electric piano, pizzicato walking bass, brushes, glockenspiel).

Usage: python3 make_cafe_bed.py <seconds> <out.wav> [bpm] [seed] [--duck narration.wav]
Deterministic and built from scratch (no samples), so it is free to use on any platform.
With --duck, the bed dips about 5 dB under the voice.
"""
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

dur = float(sys.argv[1])
out = sys.argv[2]
bpm = float(sys.argv[3]) if len(sys.argv) > 3 and not sys.argv[3].startswith("--") else 96
seed = int(sys.argv[4]) if len(sys.argv) > 4 and not sys.argv[4].startswith("--") else 3
duck = sys.argv[sys.argv.index("--duck") + 1] if "--duck" in sys.argv else None
SR = 48000
n = int((dur + 1.5) * SR)
mix = np.zeros((n, 2))
beat = 60 / bpm
bar = 4 * beat
SW = 0.64  # swing: the off-beat 8th lands at 64% of the beat
rng = np.random.default_rng(seed)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)


def add(sig, start, pan=0.0, gain=1.0):
    i = int(round(start * SR))
    if i >= n or i < 0:
        return
    sig = sig[: n - i] * gain
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mix[i:i + len(sig), 0] += sig * l
    mix[i:i + len(sig), 1] += sig * r


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, "lowpass", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "bandpass", fs=SR, output="sos"), x)


def epiano(m, d, vel=1.0):
    f = midi(m)
    t = np.arange(int((d + 0.6) * SR)) / SR
    tine = np.sin(2 * np.pi * f * 7.02 * t) * np.exp(-t * 28) * 0.18
    body = np.sin(2 * np.pi * f * t + 0.6 * np.exp(-t * 6) * np.sin(2 * np.pi * f * t)) \
        + 0.12 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 2.5)
    env = np.minimum(1, t / 0.004) * np.exp(-t * 1.5) * np.minimum(1, np.maximum(0, (d + 0.6 - t) / 0.35))
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.2 * t)
    return (body + tine) * env * trem * vel


def pizz(m, d):
    f = midi(m)
    t = np.arange(int((d + 0.25) * SR)) / SR
    s = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 8) \
        + 0.15 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 14)
    env = np.minimum(1, t / 0.006) * np.exp(-t * 3.4) * np.minimum(1, np.maximum(0, (d + 0.25 - t) / 0.12))
    return s * env


def glock(m):
    f = midi(m)
    t = np.arange(int(1.6 * SR)) / SR
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7) \
        + 0.08 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)
    return s * np.minimum(1, t / 0.002) * np.exp(-t * 3.2)


def brush(d, lo, hi, decay):
    t = np.arange(int(d * SR)) / SR
    return bp(rng.standard_normal(len(t)), lo, hi) * np.exp(-t * decay) * np.minimum(1, t / 0.003)


# Cmaj9 | Am9 | Dm9 | G13   (bass root, voicing, walking line)
prog = [
    (36, [52, 55, 59, 62], [36, 40, 43, 44]),
    (33, [55, 59, 60, 64], [33, 36, 40, 37]),
    (38, [53, 57, 60, 64], [38, 41, 45, 42]),
    (31, [53, 59, 64, 69], [31, 35, 38, 35]),
]
# glockenspiel motif (C major pentatonic, 2 bars), beats with swing positions
motif = [(0, 88), (1.5, 91), (2, 93), (3, 91), (3.5, 88), (4, 86), (5.5, 84), (6, 86)]

nbars = int(np.ceil(dur / bar)) + 1
for b in range(nbars):
    root, voicing, walk = prog[b % 4]
    t0 = b * bar
    # piano comping: beat 1 (held) and the swung "and" of 2 (short)
    for (pos, d, vel) in ((0, 1.6 * beat, 0.9), (1 + SW, 0.6 * beat, 0.6)):
        for j, m in enumerate(voicing):
            add(epiano(m, d, vel), t0 + pos * beat + 0.004 * j, pan=-0.25 + 0.15 * j, gain=0.05)
    # walking bass, quarter notes
    for q, m in enumerate(walk):
        add(pizz(m, beat * 0.95), t0 + q * beat, pan=0.0, gain=0.23 if q == 0 else 0.19)
    # brushes: swung 8ths (soft), snare brush on 2 and 4, felt kick on 1 and 3
    for q in range(4):
        add(brush(0.09, 5000, 11000, 45), t0 + q * beat, pan=0.3, gain=0.035)
        add(brush(0.07, 5000, 11000, 55), t0 + (q + SW) * beat, pan=0.3, gain=0.025)
        if q in (1, 3):
            add(brush(0.22, 900, 5000, 14), t0 + q * beat, pan=-0.1, gain=0.05)
        if q in (0, 2):
            tk = np.arange(int(0.3 * SR)) / SR
            fk = 48 + 60 * np.exp(-tk * 32)
            add(np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-tk * 12), t0 + q * beat, gain=0.16)
    # glockenspiel motif every other pair of bars, from bar 2
    if b % 4 == 2:
        for pos, m in motif:
            pos_b = int(pos) + (SW if pos % 1 else 0)
            add(glock(m), t0 + pos_b * beat, pan=0.35, gain=0.04)

# vinyl crackle: sparse soft clicks
for _ in range(int(dur * 9)):
    st = rng.uniform(0, dur)
    c = rng.standard_normal(int(0.002 * SR)) * rng.uniform(0.2, 1)
    add(c, st, pan=rng.uniform(-0.6, 0.6), gain=0.012)

y = np.stack([lp(mix[:, 0], 7500), lp(mix[:, 1], 7500)], axis=1)[: int(dur * SR)]
fi = np.minimum(1, np.arange(len(y)) / (0.6 * SR))
fo = np.minimum(1, (len(y) - np.arange(len(y))) / (1.6 * SR))
y *= (fi * fo)[:, None]

if duck:
    v, vsr = sf.read(duck, dtype="float64")
    if v.ndim > 1:
        v = v.mean(axis=1)
    if vsr != SR:
        v = np.interp(np.arange(int(len(v) * SR / vsr)) * vsr / SR, np.arange(len(v)), v)
    v = np.pad(v, (0, max(0, len(y) - len(v))))[: len(y)]
    win = int(0.05 * SR)
    rms = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, mode="same"))
    act = np.clip(rms / (np.percentile(rms[rms > 1e-4], 60) + 1e-9), 0, 1)
    # smooth: fast attack, slow release
    g = np.empty_like(act)
    a_att, a_rel = np.exp(-1 / (0.03 * SR)), np.exp(-1 / (0.35 * SR))
    s = 0.0
    for i, x in enumerate(act):
        a = a_att if x > s else a_rel
        s = a * s + (1 - a) * x
        g[i] = s
    y *= (1 - 0.44 * g)[:, None]

y /= np.abs(y).max() * 1.12
sf.write(out, y.astype(np.float32), SR, subtype="PCM_16")
print("wrote", out, round(len(y) / SR, 2), "s")
