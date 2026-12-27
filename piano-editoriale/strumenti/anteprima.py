"""Rifà piano-editoriale/anteprima-settimana.jpg dalle grafiche dei giorni. Uso: python3 anteprima.py <primo giorno> <ultimo giorno>"""
import glob, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
R = subprocess.check_output(["git", "-C", os.path.dirname(os.path.abspath(__file__)), "rev-parse", "--show-toplevel"], text=True).strip()
P = R + "/piano-editoriale"
A, B = int(sys.argv[1]), int(sys.argv[2])
H = 300
font = ImageFont.load_default(size=34)
righe, GG = [], []
for n in range(A, B + 1):
    d = f"{P}/giorno-{n:02d}"
    m = re.search(r"· (\w{3})\w* (\d+)", open(d + "/PIANO.md").read()); GG.append(f"{m[1]} {m[2]}")
    f = sorted(glob.glob(d + "/post-*.jpg")) + sorted(glob.glob(d + "/storia-*.jpg")) + sorted(glob.glob(d + "/feste/*.jpg"))
    im = []
    for x in f:
        i = Image.open(x).convert("RGB")
        im.append(i.resize((round(i.width * H / i.height), H)))
    righe.append(im)
W = 180 + max(sum(i.width + 12 for i in r) for r in righe) + 12
s = Image.new("RGB", (W, len(righe) * (H + 16) + 16), "#0B0810")
dr = ImageDraw.Draw(s)
for k, r in enumerate(righe):
    y = 16 + k * (H + 16)
    dr.text((24, y + H // 2 - 20), GG[k], fill="#FFB547", font=font)
    x = 180
    for i in r:
        s.paste(i, (x, y)); x += i.width + 12
s.save(P + "/anteprima-settimana.jpg", quality=88)
