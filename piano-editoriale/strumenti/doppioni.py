#!/usr/bin/env python3
"""Trova le foto doppie o quasi uguali (raffiche, stessa inquadratura).

Uso: python3 doppioni.py <cartella> [soglia]
Confronta un'impronta visiva di ogni foto (dHash 16x16): due foto con
distanza <= soglia (predefinita 20 su 256) sono considerate doppie.
Di ogni gruppo tiene la foto più nitida e grande, le altre le elenca come scarti.
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps, ImageStat

try:
    import pillow_heif  # foto HEIC dell'iPhone, se il pacchetto c'è
    pillow_heif.register_heif_opener()
except ImportError:
    pass

EST = {".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp"}


def impronta(im, n=16):
    g = im.convert("L").resize((n + 1, n), Image.LANCZOS)
    px = list(g.tobytes())
    return sum(1 << i for i, (a, b) in enumerate(
        (px[r * (n + 1) + c], px[r * (n + 1) + c + 1]) for r in range(n) for c in range(n)) if a > b)


def nitidezza(im):
    g = im.convert("L")
    g.thumbnail((800, 800))
    return ImageStat.Stat(g.filter(ImageFilter.FIND_EDGES)).var[0]


def main():
    cart = Path(sys.argv[1])
    soglia = int(sys.argv[2]) if len(sys.argv) > 2 else 20
    foto = []
    for f in sorted(p for p in cart.rglob("*") if p.suffix.lower() in EST):
        try:
            im = ImageOps.exif_transpose(Image.open(f))
        except Exception as e:
            print(f"non leggibile: {f} ({e})")
            continue
        foto.append((f, impronta(im), nitidezza(im) * im.width * im.height))
    gruppi, visti = [], set()
    for i, (f, h, q) in enumerate(foto):
        if i in visti:
            continue
        g = [i] + [j for j in range(i + 1, len(foto))
                   if j not in visti and bin(h ^ foto[j][1]).count("1") <= soglia]
        visti.update(g)
        gruppi.append(g)
    scarti = 0
    for g in gruppi:
        if len(g) < 2:
            continue
        g.sort(key=lambda k: -foto[k][2])
        print(f"TIENI   {foto[g[0]][0]}")
        for k in g[1:]:
            print(f"  scarta {foto[k][0]}")
            scarti += 1
    print(f"{len(foto)} foto, {scarti} doppie da scartare")


if __name__ == "__main__":
    main()
