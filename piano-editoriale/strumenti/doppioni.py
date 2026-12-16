#!/usr/bin/env python3
"""Trova le copie identiche delle foto.

Uso: python3 doppioni.py <cartella>
Due foto sono copie identiche se hanno esattamente gli stessi pixel
(stesso file, o lo stesso scatto salvato due volte con un altro nome).
Le foto solo simili (raffiche, stessa inquadratura, versioni rimpicciolite
o ritagliate) NON sono copie: restano tutte.
Di ogni gruppo tiene il primo file in ordine di nome e elenca gli altri come scarti.
"""
import hashlib
import sys
from pathlib import Path
from PIL import Image, ImageOps

try:
    import pillow_heif  # foto HEIC dell'iPhone, se il pacchetto c'è
    pillow_heif.register_heif_opener()
except ImportError:
    pass

EST = {".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp"}


def impronta(f):
    im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    return hashlib.sha256(f"{im.size}".encode() + im.tobytes()).hexdigest()


def main():
    cart = Path(sys.argv[1])
    gruppi, n = {}, 0
    for f in sorted(p for p in cart.rglob("*") if p.suffix.lower() in EST):
        try:
            h = impronta(f)
        except Exception as e:
            print(f"non leggibile: {f} ({e})")
            continue
        n += 1
        gruppi.setdefault(h, []).append(f)
    scarti = 0
    for g in gruppi.values():
        if len(g) > 1:
            print(f"TIENI   {g[0]}")
            for f in g[1:]:
                print(f"  scarta {f}")
                scarti += 1
    print(f"{n} foto, {scarti} copie identiche da scartare")


if __name__ == "__main__":
    main()
