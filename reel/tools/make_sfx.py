#!/usr/bin/env python3
"""Synthesized sound effects for the Dantès reel (no samples: free to use anywhere).

Usage: python3 make_sfx.py <out_dir>
"""
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(24)


def tt(d):
    return np.arange(int(d * SR)) / SR


def band(x, lo, hi, order=4):
    if lo <= 0:
        sos = butter(order, hi, "lowpass", fs=SR, output="sos")
    elif hi >= SR / 2:
        sos = butter(order, lo, "highpass", fs=SR, output="sos")
    else:
        sos = butter(order, [lo, hi], "bandpass", fs=SR, output="sos")
    return sosfilt(sos, x)


def noise(d):
    return rng.standard_normal(int(d * SR))


def fade(x, a=0.005, r=0.02):
    n = len(x)
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return x * e


def save(name, x, peak_db=-3.0):
    x = fade(np.asarray(x, dtype=np.float64))
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)
    sf.write(OUT / f"{name}.wav", x.astype(np.float32), SR, subtype="PCM_16")
    print(f"{name:14s} {len(x) / SR:5.2f}s")


def bubbles(d, rate, f_lo, f_hi, dur_lo=0.012, dur_hi=0.035, seed=1):
    r = np.random.default_rng(seed)
    out = np.zeros(int(d * SR))
    n = int(rate * d)
    for _ in range(n):
        st = r.uniform(0, d - 0.05)
        bd = r.uniform(dur_lo, dur_hi)
        f0 = r.uniform(f_lo, f_hi)
        t = tt(bd)
        f = f0 * (1 + 0.9 * t / bd)  # a bubble rises in pitch as it closes
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = np.sin(ph) * np.exp(-t * (4.5 / bd)) * r.uniform(0.3, 1.0)
        i = int(st * SR)
        out[i:i + len(s)] += s
    return out


# 1. steam purge: a quick "pshhh" with a soft low push at the start
d = 1.15
t = tt(d)
env = np.minimum(1, t / 0.025) * np.where(t < 0.25, 1, np.exp(-(t - 0.25) * 3.6))
x = band(noise(d), 1400, 11000) * env
x += 0.6 * band(noise(d), 0, 380) * np.exp(-t * 14) * np.minimum(1, t / 0.01)
save("vapore-soffio", x)

# 2. stretching hiss: steady air hiss with the "paper tearing" chirps, quieter at the end
d = 4.7
t = tt(d)
base = band(noise(d), 2600, 11500) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.9 * t))
chirps = np.zeros_like(t)
for k in range(int(d * 16)):
    st = k / 16 + rng.uniform(-0.02, 0.02)
    if st < 0 or st > 3.2:
        continue
    bd = rng.uniform(0.006, 0.018)
    seg = band(noise(bd + 0.01), 1800, 7000)[: int(bd * SR)] * rng.uniform(0.6, 1.4)
    i = int(st * SR)
    chirps[i:i + len(seg)] += seg * np.hanning(len(seg))
env = np.minimum(1, t / 0.12) * np.where(t < 3.2, 1, np.maximum(0.45, 1 - (t - 3.2) * 0.4))
env *= np.minimum(1, (d - t) / 0.3)
save("vapore-sibilo", (base + 1.6 * chirps) * env)

# 3. vortex: a rolling swirl, low and smooth
d = 1.7
t = tt(d)
x = band(noise(d), 120, 1300) * (0.65 + 0.35 * np.sin(2 * np.pi * 5.5 * t))
x += 0.35 * band(noise(d), 2500, 8000)
x *= np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.4)
save("vortice", x, -5)

# 4. tap on the counter: wooden knock plus a short metal ring of the pitcher
d = 0.6
t = tt(d)
x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in
        ((185, 1.0, 26), (410, 0.6, 34), (770, 0.35, 48), (1240, 0.2, 60)))
x += 0.5 * band(noise(d), 1500, 9000) * np.exp(-t * 420)
x += 0.16 * sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 9) for f in (1960, 2710, 3580))
save("colpetto", x)

# 5. landing: a soft feathered thump
d = 0.35
t = tt(d)
f = 70 + 50 * np.exp(-t * 30)
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 13) + 0.25 * band(noise(d), 200, 2500) * np.exp(-t * 40)
save("atterraggio", x, -4)

# 6. milk pour: a stream with small bubbles
d = 1.8
t = tt(d)
x = 0.55 * band(noise(d), 350, 2600) * (0.8 + 0.2 * np.sin(2 * np.pi * 7.3 * t))
x += bubbles(d, 55, 380, 1300, seed=5)
x *= np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.35)
save("versata", x, -4)

# 7. foam: many small bubbles and a soft rumble
d = 1.9
t = tt(d)
x = bubbles(d, 140, 700, 2400, 0.006, 0.02, seed=9) + 0.25 * band(noise(d), 60, 500)
x *= np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.4)
save("schiuma", x, -5)

# 8. deflate: "pfffff" with a falling filter
d = 0.95
t = tt(d)
nz = noise(d)
x = np.zeros_like(nz)
chunks = 24
for c in range(chunks):
    a, b = int(c * len(nz) / chunks), int((c + 1) * len(nz) / chunks)
    fc = 5200 * (1 - c / chunks) ** 1.6 + 300
    x[a:b] = band(nz, 0, fc)[a:b]
x *= np.minimum(1, t / 0.03) * np.exp(-t * 1.6)
save("sgonfia", x, -4)

# 9. "hot!": a short sizzle and a cartoon boing
d = 0.8
t = tt(d)
f = 330 * (1 + 0.3 * np.sin(2 * np.pi * 17 * t) * np.exp(-t * 4))
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * 0.8
x += band(noise(d), 3500, 12000) * np.exp(-t * 9) * 0.8
save("scotta", x)

# 10. sad trombone: wah, wah, wah, waaah (muted brass by additive synthesis)
notes = [(0.0, 0.2, 196.0), (0.22, 0.2, 185.0), (0.44, 0.42, 174.6)]
d = 0.9
t = tt(d)
x = np.zeros_like(t)
for st, du, f0 in notes:
    i0, n = int(st * SR), int(du * SR)
    lt = np.arange(n) / SR
    vib = 1 + (0.018 * np.sin(2 * np.pi * 5.5 * lt) * np.minimum(1, lt / 0.35) if du > 0.5 else 0)
    ph = 2 * np.pi * np.cumsum(f0 * vib) / SR
    wah = 0.5 - 0.5 * np.cos(2 * np.pi * np.minimum(1, lt / du))  # mute opens and closes
    s = np.zeros(n)
    for k in range(1, 16):
        cutoff = 350 + 1400 * wah
        a = 1 / k * np.exp(-np.maximum(0, k * f0 - cutoff) / 500)
        s += a * np.sin(k * ph)
    e = np.minimum(1, lt / 0.03) * np.minimum(1, (du - lt) / 0.06)
    x[i0:i0 + n] += s * e
save("trombone-triste", x, -4)

# 11. clink of two cups
d = 0.9
t = tt(d)
x = sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t * k) for f, a, k, p in
        ((2930, 1.0, 7, 0), (4120, 0.7, 9, 1), (5610, 0.5, 12, 2), (7340, 0.3, 16, 3), (3011, 0.6, 8, 4)))
x += 0.4 * band(noise(d), 4000, 14000) * np.exp(-t * 300)
save("brindisi", x)

# 12. neon buzz-on: the sign lights up with a couple of flickers
d = 1.3
t = tt(d)
hum = np.sin(2 * np.pi * 100 * t) + 0.5 * np.sin(2 * np.pi * 200 * t) + 0.3 * np.sign(np.sin(2 * np.pi * 100 * t))
gate = np.zeros_like(t)
for a, b in ((0.0, 0.06), (0.14, 0.2), (0.3, 1.3)):
    gate[int(a * SR):int(b * SR)] = 1
x = hum * gate * np.minimum(1, (d - t) / 0.6) * 0.5 + band(noise(d), 2000, 9000) * gate * 0.05
x += np.concatenate([band(noise(0.02), 1000, 9000) * 2, np.zeros(len(t) - int(0.02 * SR))])
save("neon", x, -6)
