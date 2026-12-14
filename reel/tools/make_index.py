#!/usr/bin/env python3
"""Write a kit reel's index.html from a small spec (spec.json in the reel folder).

Usage: python3 tools/make_index.py <reel-dir>
Then run tools/inject_reel.py <reel-dir> 30 to fill in the voice data and the sound times.

spec.json:
  title        page title
  hook         [[class, html], ...]  rows of the opening title ("r", "r big", "r cy")
  tag          html of the series tag
  labels       [[id, num, num_class, html], ...]  the numbered step labels
  pills        [[id, class, html, left, top], ...]  small labels anywhere
  css          extra CSS
  html         extra HTML (placed before the logo)
  sfx          [[file, at, offset, volume], ...]  sound effects; at is a time spec
The overlay settings (window.REEL) live in reel.js next to it.
"""
import json
import subprocess
import sys
from pathlib import Path

proj = Path(sys.argv[1])
spec = json.loads((proj / "spec.json").read_text())
timing = json.loads((proj / "assets/vo/timing.json").read_text())
END = timing["end"]
sfx_dir = proj / "assets/sfx"


def length(f):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(sfx_dir / f)], capture_output=True, text=True).stdout
    return round(float(out.strip()), 3)


hook = "\n".join(f'        <span class="{c}">{h}</span>' for c, h in spec["hook"])
labels = "\n".join(f'      <div id="{i}" class="label"><div class="num{(" " + nc) if nc else ""}">{n}</div><div class="txt">{h}</div></div>' for i, n, nc, h in spec.get("labels", []))
pills = "\n".join(f'      <div id="{i}" class="pill {c}" style="left: {x}px; top: {y}px">{h}</div>' for i, c, h, x, y in spec.get("pills", []))
audio = []
for n, (f, at, off, vol) in enumerate(spec["sfx"], 1):
    d = length(f)
    o = f' data-off="{off:g}"' if off else ""
    audio.append(f'      <audio id="s{n:02d}" src="assets/sfx/{f}" data-at="{at}"{o} data-start="0" data-length="{d:g}" data-duration="{d:.3f}" data-track-index="{11 + (n - 1) % 8}" data-volume="{vol:g}"></audio>')
audio = "\n".join(audio)

page = f"""<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>{spec["title"]}</title>
    <script type="importmap">
      {{
        "imports": {{
          "three": "./assets/vendor/three.module.min.js",
          "three/addons/": "./assets/vendor/addons/"
        }}
      }}
    </script>
    <script src="assets/vendor/gsap.min.js"></script>
    <link rel="stylesheet" href="assets/kit/base.css" />
    <style>
{spec.get("css", "")}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END:g}" data-width="1080" data-height="1920">
      <canvas id="gl" width="1080" height="1920"></canvas>
      <div id="vignette" class="full"></div>
      <div id="shade" class="full"></div>
      <div id="dim" class="full"></div>

      <div id="hook">
{hook}
      </div>

      <div id="tag">{spec["tag"]}</div>
{labels}
{pills}
{spec.get("html", "")}
      <div id="logo"><img src="assets/logo/dantes-logo.svg" alt="Dantès Cafè" /></div>
      <div id="h24">Aperti <b>H24</b> · Frattocchie</div>

      <div id="caps"></div>

      <audio id="vo" src="assets/vo/narration.wav" data-start="0" data-duration="{END:g}" data-track-index="10" data-volume="1"></audio>
      <audio id="bgm" src="assets/music/base-cafe.wav" data-start="0" data-duration="{END:g}" data-track-index="9" data-volume="0.3"></audio>
{audio}
    </div>

    <!-- voice timings, word timings and mouth envelopes (written by tools/inject_reel.py) -->
    <script>
      /*DATA-BEGIN*/ const DATA = {{}}; /*DATA-END*/
      window.DATA = DATA;
    </script>
    <script src="assets/kit/data.js"></script>
    <!-- 3D hold: registered synchronously so the runtime waits for the WebGL scene -->
    <script>
      window.__hf = window.__hf || {{}};
      window.__hf.buildReady = window.__hf.buildReady || {{}};
      window.__hf.buildReady["dantes-three"] = new Promise((resolve) => {{
        window.__resolveThree = resolve;
      }});
    </script>
    <script src="reel.js"></script>
    <script src="assets/kit/overlay.js"></script>
    <script type="module" src="scene.js"></script>
  </body>
</html>
"""
(proj / "index.html").write_text(page)
print(f"wrote {proj / 'index.html'}: {len(spec['sfx'])} sound effects, {END:g} s")
