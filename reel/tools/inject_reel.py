#!/usr/bin/env python3
"""Put the voice timings, word timings and mouth envelopes into the index.html of a reel made with the
shared kit (reel/shared/kit), and place its sound effects on the words they belong to.

Usage: python3 inject_reel.py <project_dir> [fps]

Unlike lezione-01 (animated on a first voice take, see inject_data.py) the reels made with the kit are
animated directly on the final voice: the scene and the effects name the words they react to.

Sound effects: <audio data-at="SPEC" data-off="0.1" ...> gets data-start = time(SPEC) + off, and its
data-duration is cut where the video ends. SPEC is the same as at() in shared/kit/engine.js:
  "12.5"            a time in seconds
  "T01-03"          the start of a line, "T01-03$" its end
  "secondi#2"       the second word "secondi" (lower case, without punctuation), "secondi#2$" its end
  "L02-07:secondi"  the word "secondi" inside line L02-07
Mouth envelopes: per character, one value 0-99 per frame.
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
total, END = timing["total"], float(timing["end"])


def bare(w):
    return re.sub(r"[^\w']", "", w.lower()).strip("'")


def at(spec):
    spec = spec.strip()
    if re.fullmatch(r"-?[\d.]+", spec):
        return float(spec)
    end = spec.endswith("$")
    spec = spec.rstrip("$")
    lines = {L["id"]: L for L in timing["lines"]}
    if spec in lines:
        return lines[spec]["end" if end else "start"]
    line, _, word = spec.rpartition(":")
    word, _, nth = word.partition("#")
    hits = [w for w in words if bare(w["text"]) == bare(word) and (not line or w["line"] == line)]
    n = int(nth or 1)
    if len(hits) < n:
        raise SystemExit(f"no word for {spec!r}")
    return hits[n - 1]["end" if end else "start"]


# ---- mouth envelopes ----
nr = int(np.ceil(max(total, END) * FPS)) + 1
mouth = {}
for L in timing["lines"]:
    for who, f in [(L["who"], f"{L['id']}.wav")] + [(a["who"], a["file"]) for a in L.get("also", [])]:
        a, sr = sf.read(vo / f, dtype="float64")
        v = mouth.setdefault(who, np.zeros(nr))
        hop = sr / FPS
        for k in range(nr):
            t = k / FPS - L["start"]
            if t < 0 or t * sr >= len(a):
                continue
            i0, i1 = int(max(0, t * sr - hop * 0.75)), int(min(len(a), t * sr + hop * 0.75))
            if i1 > i0:
                v[k] = max(v[k], np.sqrt(np.mean(a[i0:i1] ** 2)))
for k, v in mouth.items():
    ref90 = np.percentile(v[v > 1e-4], 90) if np.any(v > 1e-4) else 1
    mouth[k] = [int(round(x * 99)) for x in np.clip(v / ref90, 0, 1) ** 0.7]

data = {
    "fps": FPS,
    "total": total,
    "end": END,
    "lines": timing["lines"],
    "words": [{k: w[k] for k in ("line", "who", "text", "start", "end")} for w in words],
    "mouth": mouth,
}
html = (proj / "index.html").read_text()
block = "/*DATA-BEGIN*/ const DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "; /*DATA-END*/"
html, n = re.subn(r"/\*DATA-BEGIN\*/.*?/\*DATA-END\*/", lambda m: block, html, flags=re.S)
assert n == 1, n


def place(m):
    tag = m.group(0)
    a = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
    t = max(0.0, at(a["data-at"]) + float(a.get("data-off", 0)))
    d = float(a.get("data-length", a.get("data-duration", 1)))
    if "data-length" not in a:  # the clip's own length, kept for the next run
        tag = tag.replace(" data-duration=", f' data-length="{d:g}" data-duration=', 1)
    tag = re.sub(r'data-start="[^"]*"', f'data-start="{t:.3f}"', tag)
    return re.sub(r' data-duration="[^"]*"', f' data-duration="{max(0.05, min(d, END - t)):.3f}"', tag)


html, ns = re.subn(r"<audio\b[^>]*\bdata-at=\"[^\"]+\"[^>]*>", place, html)
for el in ("root", "bgm"):  # the video and the music bed last END
    html, k = re.subn(rf'(id="{el}"[^>]*?data-duration=")[0-9.]+(")', lambda m: f"{m.group(1)}{END:g}{m.group(2)}", html)
    assert k == 1, el
html, nv = re.subn(r'(<audio id="vo"[^>]*data-duration=")[0-9.]+(")', lambda m: f"{m.group(1)}{min(total, END):.3f}{m.group(2)}", html)
assert nv == 1, nv
(proj / "index.html").write_text(html)
print(f"injected: {len(words)} words, video {END}s, narration {total}s, {ns} sound effects placed, mouths: {', '.join(mouth)}")
