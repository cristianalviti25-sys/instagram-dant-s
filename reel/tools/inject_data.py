#!/usr/bin/env python3
"""Put the voice timings, word timings and mouth envelopes into index.html (between DATA markers).

Usage: python3 inject_data.py <project_dir> [fps]
Mouth envelopes: per character, one value 0-99 per frame, from the processed line files.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

proj = Path(sys.argv[1]).resolve()
FPS = int(sys.argv[2]) if len(sys.argv) > 2 else 30
vo = proj / "assets" / "vo"
timing = json.loads((vo / "timing.json").read_text())
words = json.loads((proj / "transcript.json").read_text())
total = timing["total"]
nf = int(np.ceil(total * FPS)) + 1
mouth = {"ugo": np.zeros(nf), "cornelio": np.zeros(nf)}
for L in timing["lines"]:
    a, sr = sf.read(vo / f"{L['id']}.wav", dtype="float64")
    hop = sr / FPS
    for f in range(nf):
        t = f / FPS - L["start"]
        if t < 0 or t * sr >= len(a):
            continue
        i0 = int(max(0, t * sr - hop * 0.75))
        i1 = int(min(len(a), t * sr + hop * 0.75))
        if i1 > i0:
            mouth[L["who"]][f] = max(mouth[L["who"]][f], np.sqrt(np.mean(a[i0:i1] ** 2)))
for k, v in mouth.items():
    ref = np.percentile(v[v > 1e-4], 90) if np.any(v > 1e-4) else 1
    v = np.clip(v / ref, 0, 1) ** 0.7
    mouth[k] = [int(round(x * 99)) for x in v]
data = {
    "fps": FPS,
    "total": total,
    "lines": timing["lines"],
    "words": [{k: w[k] for k in ("line", "who", "text", "start", "end")} for w in words],
    "mouth": mouth,
}
html = (proj / "index.html").read_text()
block = "/*DATA-BEGIN*/ const DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "; /*DATA-END*/"
new, n = re.subn(r"/\*DATA-BEGIN\*/.*?/\*DATA-END\*/", lambda m: block, html, flags=re.S)
assert n == 1, n
(proj / "index.html").write_text(new)
print(f"injected: {len(data['words'])} words, {nf} frames, total {total}s")
