#!/usr/bin/env python3
"""Tempi di un reel della settimana 22-28: mette in fila le battute (voci/<reel>/R*.mp3)
con una pausa tra l'una e l'altra, scrive voce.wav e timeline.json con inizio, fine e
apertura della bocca (inviluppo RMS) a 30 fps per ogni battuta.
Uso: python3 timeline.py <reel> <cartella_out>
"""
import json, os, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf

SR, FPS = 48000, 30
reel, out = sys.argv[1], Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
base = Path(__file__).resolve().parents[2] / os.environ.get("SETTIMANA", "settimana-22-28")
voci = json.load(open(base / "voci.json", encoding="utf-8"))
righe = [v for v in voci if v["reel"] == reel]
files = sorted((base / "voci" / reel).glob("R*.mp3"))
assert len(files) == len(righe), (len(files), len(righe))
LEAD, GAP, TAIL = 0.25, 0.32, 1.1
clips = []
for f in files:
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-ac", "1", "-ar", str(SR), t.name], check=True)
        a, _ = sf.read(t.name, dtype="float64")
    # togli il silenzio in testa e in coda (soglia -45 dB), lasciando 40 ms
    thr = 10 ** (-45 / 20) * max(1e-9, np.abs(a).max())
    idx = np.where(np.abs(a) > thr)[0]
    s, e = max(0, idx[0] - int(0.04 * SR)), min(len(a), idx[-1] + int(0.06 * SR))
    clips.append(a[s:e])
t = LEAD
lines = []
for v, c in zip(righe, clips):
    d = len(c) / SR
    n = int(np.ceil(d * FPS))
    env = []
    for k in range(n):
        seg = c[int(k / FPS * SR): int((k + 1) / FPS * SR)]
        env.append(float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0)
    env = np.array(env)
    env = np.clip(env / (np.percentile(env, 90) + 1e-9), 0, 1.2)
    lines.append({"codice": v["codice"], "chi": v["chi"].lower(), "testo": v["testo"], "t0": round(t, 4), "t1": round(t + d, 4), "bocca": [round(float(x), 3) for x in env]})
    t += d + GAP
total = t - GAP + TAIL
mix = np.zeros(int(np.ceil(total * SR)) + 10)
for L, c in zip(lines, clips):
    i = int(round(L["t0"] * SR)); mix[i:i + len(c)] += c
sf.write(out / "voce.wav", mix, SR, subtype="PCM_24")
frames = int(round(total * FPS))
json.dump({"reel": reel, "durata": round(total, 3), "frames": frames, "battute": lines}, open(out / "timeline.json", "w", encoding="utf-8"), ensure_ascii=False)
print(f"reel {reel}: {len(lines)} battute, {total:.2f} s, {frames} fotogrammi")
for L in lines: print(f"  {L['codice']} {L['chi']:9s} {L['t0']:6.2f}-{L['t1']:6.2f}  {L['testo'][:60]}")
