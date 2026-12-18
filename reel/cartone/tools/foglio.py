"""Foglio dei fotogrammi: python3 foglio.py <cartella> <out.jpg> [colonne] [larghezza]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
d = Path(sys.argv[1]); out = sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
tw = int(sys.argv[4]) if len(sys.argv) > 4 else 360
files = sorted(d.glob("f*.jpg"))
th = tw * 16 // 9; rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (tw + 6) + 6, rows * (th + 26) + 6), (24, 24, 24)); dr = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    x = 6 + (i % cols) * (tw + 6); y = 6 + (i // cols) * (th + 26)
    sheet.paste(Image.open(f).convert("RGB").resize((tw, th), Image.LANCZOS), (x, y + 22))
    dr.text((x + 4, y + 4), f"{int(f.stem[1:]) / 30:.1f}s", fill=(255, 255, 255))
sheet.save(out, quality=88); print(out, sheet.size)
