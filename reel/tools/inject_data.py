#!/usr/bin/env python3
"""Put the voice timings, word timings and mouth envelopes into index.html (between DATA markers).

Usage: python3 inject_data.py <project_dir> [fps]

The 3D animation, the cuts and the sound effects were authored against the first voice take,
kept in assets/vo/timing-ref.json, for a video of REF_END seconds. DATA.warp maps real time onto that reference time, so a new take
keeps everything in sync without touching the animation. The map is a smooth curve fitted through
anchor words (the first and last word of each line, the words the animation reacts to) whose speed
stays between MIN_SPEED and MAX_SPEED: where a take is much slower or faster than the reference,
the difference is spread over the neighbourhood instead of making the animation crawl or rush.
  - the 3D layer renders at toRef(t) and reads DATA.ref and DATA.mouth (mouth is in reference time)
  - the 2D timeline places its fixed moments with toReal(...)
  - every <audio data-ref-start="..."> gets data-start = toReal(data-ref-start)
Captions read DATA.words, in real time.
A take can be longer than the reference: timing.json "end" is then the length of the video, the warp
maps it onto REF_END, and the root and the music bed get that length (DATA.end for the 2D timeline).
Mouth envelopes: per character, one value 0-99 per frame, from the processed line files.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.optimize import lsq_linear

REF_END = 32.2  # length of the composition the animation was authored for, in reference time
# the words the 3D animation reacts to (wordAt in index.html: a word whose text contains the key)
EVENTS = ["fermo", "esplodere", "uno:", "freddi", "attacco", "soffio", "lancia", "senti", "pochi", "tre:",
          "quando", "scotta", "basta", "colpetto", "bolle", "l'ho", "cornetto,", "riesce", "noi."]
# more words the curve goes through; the first and last word of every line are anchors too
ANCHORS = ["beccuccio.", "prima,", "superficie.", "cornelio.", "cappuccino"]
STEP = 0.1  # the curve has a point every STEP seconds of reference time
MIN_SPEED, MAX_SPEED = 0.72, 1.45  # reference seconds per real second

proj = Path(sys.argv[1]).resolve()
FPS = int(sys.argv[2]) if len(sys.argv) > 2 else 30
vo = proj / "assets" / "vo"
timing = json.loads((vo / "timing.json").read_text())
words = json.loads((proj / "transcript.json").read_text())
ref = json.loads((vo / "timing-ref.json").read_text())
total = timing["total"]
END = float(timing.get("end", REF_END))  # length of the video, in real time: the warp maps it onto REF_END

# ---- the warp: real time of every reference grid point, fitted through the anchors ----
pts = []  # (real time, reference time, weight, label)
for L in timing["lines"]:
    nw = [w for w in words if w["line"] == L["id"]]
    rw = [w for w in ref["words"] if w["line"] == L["id"]]
    assert [w["text"] for w in nw] == [w["text"] for w in rw], L["id"]
    pts += [(nw[0]["start"], rw[0]["start"], 3.0, nw[0]["text"]), (nw[-1]["end"], rw[-1]["end"], 3.0, nw[-1]["text"] + " (end)")]
    for a, b in list(zip(nw, rw))[1:-1]:
        low = a["text"].lower()
        if any(k in low for k in EVENTS):
            pts.append((a["start"], b["start"], 3.0, a["text"]))
        elif low in ANCHORS:
            pts.append((a["start"], b["start"], 1.5, a["text"]))
grid = np.arange(0, REF_END + STEP / 2, STEP)
grid[-1] = REF_END
n = len(grid) - 1
# unknowns: d[i], the real time spent on reference step i; real(grid[k]) = d[0] + ... + d[k-1]
rows, rhs = [], []
for real, rt, w, _ in pts:
    k = min(int(np.searchsorted(grid, rt, side="right")) - 1, n - 1)
    r = np.zeros(n)
    r[:k] = 1
    r[k] = (rt - grid[k]) / (grid[k + 1] - grid[k])
    rows.append(w * r)
    rhs.append(w * real)
rows.append(10.0 * np.ones(n))  # and the end stays the end
rhs.append(10.0 * END)
# no sudden changes of speed, except at a cut (the shot times C in index.html), where nobody sees them
html = (proj / "index.html").read_text()
cuts = [float(v) for k, v in re.findall(r"(\w+): ([0-9.]+),", re.search(r"const C = \{(.*?)\};", html, re.S).group(1)) if k != "END"]
for i in range(n - 1):
    if any(abs(grid[i + 1] - c) <= STEP / 2 for c in cuts):
        continue
    r = np.zeros(n)
    r[i], r[i + 1] = -4.0, 4.0
    rows.append(r)
    rhs.append(0.0)
steps = np.diff(grid)
fit = lsq_linear(np.array(rows), np.array(rhs), bounds=(steps / MAX_SPEED, steps / MIN_SPEED))
real_at = np.concatenate([[0], np.cumsum(fit.x)])
warp = list(zip(real_at, grid))
W = np.array(warp)
to_real = lambda t: np.interp(t, W[:, 1], W[:, 0])  # noqa: E731
speed = steps / fit.x
miss = [(lab, real - float(to_real(rt))) for real, rt, _, lab in pts]
worst = max(miss, key=lambda m: abs(m[1]))
print(f"warp: {len(pts)} anchors, {len(cuts)} cuts, speed {speed.min():.2f}-{speed.max():.2f}, "
      f"anchors off by up to {abs(worst[1]):.3f}s ({worst[0]})")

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
nf = int(np.ceil(REF_END * FPS)) + 1
at_real = to_real(np.arange(nf) / FPS) * FPS
for k, v in mouth.items():
    ref90 = np.percentile(v[v > 1e-4], 90) if np.any(v > 1e-4) else 1
    v = np.clip(v / ref90, 0, 1) ** 0.7
    v = np.interp(at_real, np.arange(nr), v)
    mouth[k] = [int(round(x * 99)) for x in v]

data = {
    "fps": FPS,
    "total": total,
    "end": END,
    "lines": timing["lines"],
    "words": [{k: w[k] for k in ("line", "who", "text", "start", "end")} for w in words],
    "ref": {"lines": ref["lines"], "words": ref["words"]},
    "warp": [[round(a, 3), round(b, 3)] for a, b in warp],
    "mouth": mouth,
}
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
for el in ("root", "bgm"):  # the video and the music bed last END
    html, k = re.subn(rf'(id="{el}"[^>]*?data-duration=")[0-9.]+(")', lambda m: f"{m.group(1)}{END:g}{m.group(2)}", html)
    assert k == 1, el
html, nv = re.subn(r'(<audio id="vo"[^>]*data-duration=")[0-9.]+(")', lambda m: f"{m.group(1)}{min(total, END):.3f}{m.group(2)}", html)
assert nv == 1, nv
(proj / "index.html").write_text(html)
print(f"injected: {len(data['words'])} words, video {END}s (reference {REF_END}s), narration {total}s, {ns} sound effects placed")
