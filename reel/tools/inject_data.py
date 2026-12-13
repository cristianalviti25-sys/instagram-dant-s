#!/usr/bin/env python3
"""Put the voice timings, word timings and mouth envelopes into index.html (between DATA markers).

Usage: python3 inject_data.py <project_dir> [fps]

The 3D animation, the cuts and the sound effects were authored against the first voice take,
kept in assets/vo/timing-ref.json. DATA.warp maps real time onto that reference time through a few
anchor words, so a new take keeps everything in sync without touching the animation:
  - the 3D layer renders at toRef(t) and reads DATA.ref and DATA.mouth (mouth is in reference time)
  - the 2D timeline places its fixed moments with toReal(...)
  - every <audio data-ref-start="..."> gets data-start = toReal(data-ref-start)
Captions read DATA.words, in real time.
Mouth envelopes: per character, one value 0-99 per frame, from the processed line files.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

END = 32.2  # length of the composition
# words the animation follows; the first and last word of every line are anchors too
# (not the word right after a one-word opener like "Due:": in the first take those starts came late)
ANCHORS = {"esplodere.", "freddi,", "beccuccio.", "prima,", "soffio", "superficie.", "senti", "pochi",
           "quando", "scotta,", "basta.", "colpetto", "bolle.", "cornetto,", "cornelio.", "cappuccino", "noi."}

proj = Path(sys.argv[1]).resolve()
FPS = int(sys.argv[2]) if len(sys.argv) > 2 else 30
vo = proj / "assets" / "vo"
timing = json.loads((vo / "timing.json").read_text())
words = json.loads((proj / "transcript.json").read_text())
ref = json.loads((vo / "timing-ref.json").read_text())
total = timing["total"]

# ---- the warp: (real, reference) pairs, strictly increasing on both clocks ----
pairs = [(0.0, 0.0), (END, END)]
for L in timing["lines"]:
    nw = [w for w in words if w["line"] == L["id"]]
    rw = [w for w in ref["words"] if w["line"] == L["id"]]
    assert [w["text"] for w in nw] == [w["text"] for w in rw], L["id"]
    pairs += [(nw[0]["start"], rw[0]["start"]), (nw[-1]["end"], rw[-1]["end"])]
    pairs += [(a["start"], b["start"]) for a, b in zip(nw[1:-1], rw[1:-1]) if a["text"].lower() in ANCHORS]
warp = []
for p in sorted(pairs):
    if not warp or (p[0] > warp[-1][0] + 0.06 and p[1] > warp[-1][1] + 0.06):
        warp.append(p)
W = np.array(warp)
to_real = lambda t: np.interp(t, W[:, 1], W[:, 0])  # noqa: E731
stretch = np.diff(W[:, 1]) / np.diff(W[:, 0])
print(f"warp: {len(warp)} anchors, reference/real speed {stretch.min():.2f}-{stretch.max():.2f}")

# ---- mouth envelopes, measured in real time, stored in reference time ----
nr = int(np.ceil(max(total, END) * FPS)) + 1
mouth = {"ugo": np.zeros(nr), "cornelio": np.zeros(nr)}
for L in timing["lines"]:
    a, sr = sf.read(vo / f"{L['id']}.wav", dtype="float64")
    hop = sr / FPS
    for f in range(nr):
        t = f / FPS - L["start"]
        if t < 0 or t * sr >= len(a):
            continue
        i0 = int(max(0, t * sr - hop * 0.75))
        i1 = int(min(len(a), t * sr + hop * 0.75))
        if i1 > i0:
            mouth[L["who"]][f] = max(mouth[L["who"]][f], np.sqrt(np.mean(a[i0:i1] ** 2)))
nf = int(np.ceil(END * FPS)) + 1
at_real = to_real(np.arange(nf) / FPS) * FPS
for k, v in mouth.items():
    ref90 = np.percentile(v[v > 1e-4], 90) if np.any(v > 1e-4) else 1
    v = np.clip(v / ref90, 0, 1) ** 0.7
    v = np.interp(at_real, np.arange(nr), v)
    mouth[k] = [int(round(x * 99)) for x in v]

data = {
    "fps": FPS,
    "total": total,
    "lines": timing["lines"],
    "words": [{k: w[k] for k in ("line", "who", "text", "start", "end")} for w in words],
    "ref": {"lines": ref["lines"], "words": ref["words"]},
    "warp": [[round(a, 3), round(b, 3)] for a, b in warp],
    "mouth": mouth,
}
html = (proj / "index.html").read_text()
block = "/*DATA-BEGIN*/ const DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "; /*DATA-END*/"
html, n = re.subn(r"/\*DATA-BEGIN\*/.*?/\*DATA-END\*/", lambda m: block, html, flags=re.S)
assert n == 1, n


def place(m):
    """data-start = toReal(data-ref-start); a clip that would run past the end is shortened."""
    tag = m.group(0)
    t = to_real(float(re.search(r'data-ref-start="([0-9.]+)"', tag).group(1)))
    tag = re.sub(r'data-start="[0-9.]+"', f'data-start="{t:.3f}"', tag)
    if "data-ref-duration" not in tag:
        tag = re.sub(r'data-duration="([0-9.]+)"', r'data-ref-duration="\1" data-duration="\1"', tag)
    d = float(re.search(r'data-ref-duration="([0-9.]+)"', tag).group(1))
    return re.sub(r' data-duration="[0-9.]+"', f' data-duration="{min(d, END - t):.3f}"', tag)


html, ns = re.subn(r"<audio\b[^>]*\bdata-ref-start=\"[0-9.]+\"[^>]*>", place, html)
html, nv = re.subn(r'(<audio id="vo"[^>]*data-duration=")[0-9.]+(")', lambda m: f"{m.group(1)}{min(total, END):.3f}{m.group(2)}", html)
assert nv == 1, nv
(proj / "index.html").write_text(html)
print(f"injected: {len(data['words'])} words, {nf} frames, total {total}s, {ns} sound effects placed")
