#!/usr/bin/env python3
"""Audio di un reel: voce (work/<r>/voce.wav) + tappeto jazz da bar + effetti (sfx/<r>.json).
Musica a -6 dB dalla voce (RMS sopra soglia), effetti con picchi a metà della voce. Poi un solo
guadagno lineare fino a circa -14 LUFS e limitatore a -1 dBFS. Uso: python3 audio.py <reel> [bpm] [seed]
Cue: [["L3+0.4", "scotta.wav", 1.0], [12.5, "ping.mp3", 0.8], ...]  (L3 = inizio battuta 3, contando da 0)
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
R = sys.argv[1]; bpm = sys.argv[2] if len(sys.argv) > 2 else "92"; seed = sys.argv[3] if len(sys.argv) > 3 else "3"
here = Path(__file__).resolve().parents[1]; work = here / "work" / R; SFX = here.parent / "shared" / "sfx"
SR = 48000
tl = json.load(open(work / "timeline.json", encoding="utf-8"))
def load(p):
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-ac", "1", "-ar", str(SR), t.name], check=True)
        return sf.read(t.name, dtype="float64")[0]
voice = load(work / "voce.wav"); N = len(voice)
def grms(x):  # RMS sui blocchi da 50 ms sopra -40 dB dal massimo
    b = x[: len(x) // 2400 * 2400].reshape(-1, 2400); r = np.sqrt((b ** 2).mean(1)); r = r[r > r.max() * 0.01]; return float(np.sqrt((r ** 2).mean()))
vr, vp = grms(voice), np.abs(voice).max()
bedf = work / "bed.wav"
subprocess.run([sys.executable, str(here.parent / "tools" / "make_cafe_bed.py"), str(N / SR), str(bedf), bpm, seed], check=True, capture_output=True)
bed = load(bedf)[:N]; bed = np.pad(bed, (0, N - len(bed)))
fade = int(1.5 * SR); bed[-fade:] *= np.linspace(1, 0, fade); bed[: int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))
bed *= 0.5 * vr / grms(bed)
fx = np.zeros(N)
cues = json.load(open(here / "sfx" / f"{R}.json", encoding="utf-8"))
for when, name, g in cues:
    if isinstance(when, str):
        m = re.match(r"L(\d+)([+-][\d.]+)?$", when); t = tl["battute"][int(m.group(1))]["t0"] + float(m.group(2) or 0)
    else: t = float(when)
    s = load(SFX / name); s = s / (np.abs(s).max() + 1e-9) * 0.5 * vp * g
    i = int(t * SR); n = min(len(s), N - i)
    if n > 0: fx[i:i + n] += s[:n]
if np.abs(fx).max() > 0.7 * vp: fx *= 0.7 * vp / np.abs(fx).max()
if fx.any() and grms(fx) > 0.5 * vr: fx *= 0.5 * vr / grms(fx)
print(f"musica {20*np.log10(grms(bed)/vr):+.1f} dB, effetti {20*np.log10(grms(fx)/vr) if fx.any() else -99:+.1f} dB rispetto alla voce")
mix = voice + bed + fx
sf.write(work / "mix.wav", mix, SR, subtype="FLOAT")
out = subprocess.run(["ffmpeg", "-nostats", "-i", str(work / "mix.wav"), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1]); gain = -14 - I
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(work / "mix.wav"), "-af", f"volume={gain:.2f}dB,alimiter=limit=0.89:attack=5:release=60:level=false", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", str(work / "audio.m4a")], check=True)
print(f"loudness {I:.1f} -> -14 LUFS (guadagno {gain:+.1f} dB): {work/'audio.m4a'}")
