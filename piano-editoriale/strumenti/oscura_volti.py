"""Oscura i volti con un effetto vetro satinato (sfocato e trasparente, bordo morbido).
Uso: python3 oscura_volti.py <foto> <uscita.jpg> "x,y,rx,ry;x,y,rx,ry;..."   (coordinate sulla foto gia' raddrizzata)
Il volto viene prima ridotto a pochi quadretti e poi sfocato: non si puo' ricostruire."""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageOps
im = ImageOps.exif_transpose(Image.open(sys.argv[1])).convert("RGB")
for q in sys.argv[3].split(";"):
    x, y, rx, ry = map(int, q.split(","))
    m = 14
    box = (max(0, x - rx - m), max(0, y - ry - m), min(im.width, x + rx + m), min(im.height, y + ry + m))
    t = im.crop(box); w, h = t.size
    v = t.resize((5, 5), Image.BOX).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(max(6, rx // 5)))
    v = Image.blend(v, Image.new("RGB", (w, h), "#fff6ec"), 0.10)
    a = Image.new("L", (w, h), 0)
    ImageDraw.Draw(a).ellipse((x - rx - box[0], y - ry - box[1], x + rx - box[0], y + ry - box[1]), fill=255)
    im.paste(v, box[:2], a.filter(ImageFilter.GaussianBlur(5)))
im.save(sys.argv[2], quality=93)
