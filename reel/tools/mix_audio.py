#!/usr/bin/env python3
"""Mix the <audio> tracks of a composition (src, data-start, data-duration, data-volume) into one WAV,
the way the HyperFrames render does: each clip placed at its start, cut to its duration, scaled by
its volume and summed. Used with tools/render_frames.cjs on machines without a GPU.

Usage: python3 mix_audio.py <project_dir> <out.wav> [gain_db]
"""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
proj = Path(sys.argv[1]).resolve()
out = Path(sys.argv[2])
gain_db = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
html = (proj / "index.html").read_text(encoding="utf-8")
total = float(re.search(r'id="root"[^>]*data-duration="([\d.]+)"', html).group(1))
mix = np.zeros((int(round(total * SR)), 2), dtype=np.float64)

for tag in re.findall(r"<audio\b[^>]*>", html):
    attr = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
    start = float(attr.get("data-start", 0))
    dur = float(attr.get("data-duration", total - start))
    vol = float(attr.get("data-volume", 1))
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(proj / attr["src"]), "-ar", str(SR), "-c:a", "pcm_f32le", tmp.name], check=True)
        clip, _ = sf.read(tmp.name, dtype="float64", always_2d=True)
    # mono goes to both channels at full level, as the browser does (ffmpeg's -ac 2 would drop it 3 dB)
    clip = np.repeat(clip, 2, axis=1) if clip.shape[1] == 1 else clip[:, :2]
    a = int(round(start * SR))
    n = min(len(clip), int(round(dur * SR)), len(mix) - a)
    if n > 0:
        mix[a : a + n] += clip[:n] * vol

mix *= 10 ** (gain_db / 20)
peak = float(np.max(np.abs(mix)))
sf.write(out, mix.astype(np.float32), SR, subtype="FLOAT")
print(f"{out}: {total:.2f}s, peak {20 * np.log10(max(peak, 1e-9)):.1f} dBFS")
