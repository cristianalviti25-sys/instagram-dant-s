"""Contact sheet of probe frames: python3 sheet.py <dir> <out.jpg> [cols] [thumb_w]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

d = Path(sys.argv[1]); out = sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
tw = int(sys.argv[4]) if len(sys.argv) > 4 else 300
files = sorted(d.glob("t*.png"), key=lambda f: float(f.stem[1:]))
th = tw * 16 // 9
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (tw + 6) + 6, rows * (th + 30) + 6), (24, 24, 24))
dr = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB").resize((tw, th), Image.LANCZOS)
    x = 6 + (i % cols) * (tw + 6); y = 6 + (i // cols) * (th + 30)
    sheet.paste(im, (x, y + 24))
    dr.text((x + 4, y + 4), f.stem[1:] + "s", fill=(255, 255, 255))
sheet.save(out, quality=88)
print(out, sheet.size)
