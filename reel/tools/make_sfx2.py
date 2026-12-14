#!/usr/bin/env python3
"""More synthesized sound effects for the reels 2-10 (no samples: free to use anywhere).

Usage: python3 make_sfx2.py <out_dir>
"""
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(42)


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


def fade(x, a=0.004, r=0.03):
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


def tone(t, f, k):
    return np.sin(2 * np.pi * f * t) * np.exp(-t * k)


def at(buf, x, t0):
    i = int(t0 * SR)
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n]


def chirp(t, f0, f1):
    f = f0 * (f1 / f0) ** (t / t[-1])
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


# grinder: a motor buzz with the crunch of the beans
d = 1.5
t = tt(d)
motor = np.sign(np.sin(2 * np.pi * 118 * t)) * 0.35 + np.sin(2 * np.pi * 236 * t) * 0.4
motor = band(motor, 80, 2500)
crunch = band(noise(d), 1200, 7000) * (rng.random(len(t)) < 0.004).astype(float)
crunch = np.convolve(crunch, np.hanning(int(0.004 * SR)), "same") * 30
x = (motor + band(noise(d), 300, 4000) * 0.25 + crunch) * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.12)
save("macinino", x, -5)

# tamper: a firm press, a dull thud and a tiny creak
d = 0.45
t = tt(d)
f = 95 + 60 * np.exp(-t * 25)
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16)
x += 0.25 * band(noise(d), 400, 3000) * np.exp(-t * 60)
x += 0.08 * chirp(t, 900, 1400) * np.exp(-((t - 0.12) / 0.05) ** 2)
save("pressa", x, -4)

# fountain: a gushing jet with spray
d = 1.6
t = tt(d)
x = band(noise(d), 500, 6000) * (0.8 + 0.2 * np.sin(2 * np.pi * 11 * t))
x += 0.5 * band(noise(d), 80, 600)
spl = np.zeros(len(t))
for _ in range(60):
    st = rng.uniform(0.05, d - 0.1)
    bd = rng.uniform(0.01, 0.03)
    tb = tt(bd)
    at(spl, np.sin(2 * np.pi * rng.uniform(600, 2000) * (1 + tb / bd) * tb) * np.exp(-tb * 4 / bd), st)
x += 0.6 * spl
x *= np.minimum(1, t / 0.04) * np.where(t < 1.0, 1, np.exp(-(t - 1.0) * 5))
save("fontana", x, -4)

# a thick slow drip: "plip"
d = 0.35
t = tt(d)
f = 700 * (1 + 1.2 * t / d)
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22) + 0.2 * band(noise(d), 2000, 8000) * np.exp(-t * 200)
save("goccia", x, -6)

# a slow pour of thick coffee, almost honey
d = 2.2
t = tt(d)
x = 0.45 * band(noise(d), 200, 1400) * (0.75 + 0.25 * np.sin(2 * np.pi * 3.1 * t))
for _ in range(26):
    st = rng.uniform(0.05, d - 0.2)
    bd = rng.uniform(0.02, 0.05)
    tb = tt(bd)
    at(x, 0.5 * np.sin(2 * np.pi * rng.uniform(250, 600) * (1 + 0.8 * tb / bd) * tb) * np.exp(-tb * 4 / bd), st)
x *= np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.4)
save("colata", x, -5)

# clock ticking: tick, tock
d = 2.4
x = np.zeros(int(d * SR))
for k in range(5):
    tb = tt(0.05)
    f = 3100 if k % 2 == 0 else 2400
    at(x, tone(tb, f, 160) + 0.5 * band(noise(0.05), 2000, 9000) * np.exp(-tb * 300), 0.05 + k * 0.5)
save("tic-tac", x, -6)

# alarm clock: a fast bell
d = 1.3
t = tt(d)
gate = (np.sin(2 * np.pi * 18 * t) > 0).astype(float)
bell = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1750, 1.0), (2630, 0.6), (4100, 0.35), (5300, 0.2)))
x = bell * gate * np.minimum(1, (d - t) / 0.25)
x = np.convolve(x, np.hanning(int(0.002 * SR)), "same")
save("sveglia", x, -7)

# cough: two short bursts with a throat formant
d = 0.75
x = np.zeros(int(d * SR))
for st, g in ((0.0, 1.0), (0.32, 0.8)):
    tb = tt(0.28)
    burst = band(noise(0.28), 250, 1800) + 0.6 * band(noise(0.28), 2000, 5000)
    burst += 0.5 * np.sin(2 * np.pi * 140 * tb) * np.exp(-tb * 20)
    at(x, g * burst * np.minimum(1, tb / 0.008) * np.exp(-tb * 13), st)
save("tosse", x, -4)

# puff of powder: a soft "poof"
d = 0.7
t = tt(d)
x = band(noise(d), 150, 3500) * np.minimum(1, t / 0.006) * np.exp(-t * 8)
x += 0.4 * np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 6) + 50) / SR) * np.exp(-t * 14)
save("sbuffo", x, -4)

# splat of cream
d = 0.55
t = tt(d)
x = band(noise(d), 120, 2200) * np.minimum(1, t / 0.003) * np.exp(-t * 18)
x += 0.6 * np.sin(2 * np.pi * np.cumsum(220 * np.exp(-t * 9) + 60) / SR) * np.exp(-t * 11)
for _ in range(8):
    st = rng.uniform(0.04, 0.3)
    tb = tt(0.03)
    at(x, 0.3 * np.sin(2 * np.pi * rng.uniform(500, 1200) * tb) * np.exp(-tb * 120), st)
save("splat", x, -4)

# coin: drops in a jar and rings
d = 0.9
t = tt(d)
x = np.zeros(len(t))
for st, g in ((0.0, 1.0), (0.09, 0.55), (0.15, 0.3)):
    tb = tt(d - st)
    ring = sum(a * np.sin(2 * np.pi * f * tb) * np.exp(-tb * k) for f, a, k in ((4100, 1.0, 9), (6230, 0.6, 12), (8700, 0.35, 16), (2950, 0.4, 10)))
    at(x, g * (ring + 0.5 * band(noise(d - st), 3000, 12000) * np.exp(-tb * 400)), st)
save("moneta", x, -5)

# rubber stamp on the counter: a hard thud
d = 0.35
t = tt(d)
f = 120 + 90 * np.exp(-t * 45)
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 20) + 0.6 * band(noise(d), 300, 5000) * np.exp(-t * 90)
x += 0.4 * tone(t, 410, 40)
save("timbro", x, -3)

# shop door bell: two small bells
d = 1.4
x = np.zeros(int(d * SR))
for st in (0.0, 0.13, 0.31):
    tb = tt(d - st)
    at(x, sum(a * np.sin(2 * np.pi * f * tb) * np.exp(-tb * k) for f, a, k in ((2210, 1.0, 4), (3320, 0.5, 6), (5040, 0.3, 8))), st)
save("campanello", x, -6)

# frost: icy crackle
d = 0.9
t = tt(d)
x = np.zeros(len(t))
for _ in range(90):
    st = rng.uniform(0, d - 0.03)
    tb = tt(0.012)
    at(x, band(noise(0.012), 3000, 14000) * np.exp(-tb * 500) * rng.uniform(0.2, 1), st)
x += 0.15 * band(noise(d), 6000, 15000) * np.exp(-t * 3)
save("brina", x, -6)

# fridge door: a suction pop and the hum
d = 1.0
t = tt(d)
x = 0.8 * band(noise(d), 100, 1500) * np.exp(-t * 30) + 0.5 * np.sin(2 * np.pi * np.cumsum(60 + 40 * np.exp(-t * 30)) / SR) * np.exp(-t * 15)
x += 0.25 * (np.sin(2 * np.pi * 50 * t) + 0.4 * np.sin(2 * np.pi * 100 * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3)
save("frigo", x, -4)

# warm shimmer: a soft rising glow
d = 1.4
t = tt(d)
x = sum(np.sin(2 * np.pi * f * t * (1 + 0.15 * t / d)) / (i + 1) for i, f in enumerate((523, 659, 784, 1046)))
x *= (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t)) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.5)
x += 0.08 * band(noise(d), 4000, 12000) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.5)
save("tepore", x, -9)

# slide whistle down (the thermometer falls) and up (a jump)
d = 0.8
t = tt(d)
x = chirp(t, 1500, 260) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.08)
x += 0.15 * np.sin(2 * np.pi * np.cumsum(1500 * (260 / 1500) ** (t / d) * 2) / SR)
save("fischio-giu", x, -8)
d = 0.5
t = tt(d)
x = chirp(t, 350, 1400) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.06)
save("fischio-su", x, -9)

# boing: a cartoon spring
d = 0.6
t = tt(d)
f = 220 * (1 + 0.6 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 5))
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)
save("boing", x, -7)

# glass tink, a little one
d = 0.5
t = tt(d)
x = sum(a * tone(t, f, k) for f, a, k in ((3520, 1.0, 10), (5280, 0.5, 14), (7900, 0.3, 20)))
x += 0.3 * band(noise(d), 5000, 14000) * np.exp(-t * 500)
save("tink", x, -6)

# ice cubes in a glass
d = 0.9
x = np.zeros(int(d * SR))
for st in (0.0, 0.07, 0.16, 0.3, 0.41):
    tb = tt(0.2)
    at(x, sum(a * tone(tb, f, k) for f, a, k in ((rng.uniform(2200, 3400), 1.0, 30), (rng.uniform(4500, 6000), 0.5, 40))) * rng.uniform(0.5, 1), st)
save("ghiaccio", x, -6)

# cash register: ka-ching
d = 1.2
t = tt(d)
x = np.zeros(len(t))
at(x, 0.8 * band(noise(0.08), 500, 4000) * np.exp(-tt(0.08) * 50), 0.0)
at(x, 0.6 * band(noise(0.06), 300, 3000) * np.exp(-tt(0.06) * 60), 0.1)
tb = tt(d - 0.18)
at(x, sum(a * np.sin(2 * np.pi * f * tb) * np.exp(-tb * k) for f, a, k in ((2637, 1.0, 3.5), (3951, 0.6, 5), (5274, 0.3, 7))), 0.18)
save("cassa", x, -5)

# heart: a soft double "dum-dum"
d = 0.7
x = np.zeros(int(d * SR))
for st, g in ((0.0, 1.0), (0.2, 0.7)):
    tb = tt(0.25)
    at(x, g * np.sin(2 * np.pi * np.cumsum(70 + 40 * np.exp(-tb * 30)) / SR) * np.exp(-tb * 16), st)
save("cuore", x, -4)

# sweep across the counter
d = 0.6
t = tt(d)
nz = noise(d)
x = np.zeros_like(nz)
for c in range(20):
    a, b = int(c * len(nz) / 20), int((c + 1) * len(nz) / 20)
    fc = 800 + 6000 * np.sin(np.pi * c / 20)
    x[a:b] = band(nz, 300, fc)[a:b]
x *= np.sin(np.pi * t / d) ** 1.5
save("spazzata", x, -5)
