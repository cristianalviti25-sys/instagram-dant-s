"""Rebuild shared/fonts/noto-emoji-subset.ttf with every emoji the reels use.

usage: python3 tools/emoji_subset.py [system NotoColorEmoji.ttf]
It scans the index.html, spec.json and reel.js of every reel folder for emoji, keeps those
code points (and the variation selector and joiner) and subsets the colour font to them.
"""
import sys
import unicodedata
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
SRC = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
OUT = ROOT / "shared/fonts/noto-emoji-subset.ttf"


def is_emoji(ch):
    cp = ord(ch)
    return cp >= 0x1F000 or 0x2600 <= cp <= 0x27BF or 0x2300 <= cp <= 0x23FF or 0x2B00 <= cp <= 0x2BFF or cp in (0x200D, 0xFE0F)


cps = set()
for d in sorted(ROOT.iterdir()):
    if not (d / "index.html").exists() or d.name == "shared":
        continue
    for name in ("index.html", "spec.json", "reel.js"):
        f = d / name
        if f.exists():
            cps.update(ord(c) for c in f.read_text(encoding="utf-8") if is_emoji(c))
opts = subset.Options()
opts.layout_features = ["*"]
opts.name_IDs = ["*"]
opts.notdef_outline = True
font = subset.load_font(SRC, opts)
cmap = font.getBestCmap()
keep = sorted(c for c in cps if c in cmap)
missing = sorted(c for c in cps if c not in cmap and c not in (0x200D, 0xFE0F))
sub = subset.Subsetter(opts)
sub.populate(unicodes=keep)
sub.subset(font)
font.save(OUT)
print(f"{OUT.relative_to(ROOT)}: {len(keep)} code points, {OUT.stat().st_size // 1024} KB")
print(" ".join(chr(c) for c in keep if c not in (0x200D, 0xFE0F)))
if missing:
    print("not in the font:", " ".join(f"U+{c:04X} {unicodedata.name(chr(c), '?')}" for c in missing))
