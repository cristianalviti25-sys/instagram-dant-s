"""Immagine profilo Instagram di Dantès Cafè, con il font del logo del sito (Chewy).

Ricrea il logo del sito (index.html del repository repos1, classi .brand e .logo-txt):
- cupola marrone con bordo rosa neon e la scritta "h24";
- "Dantès Cafè" in Chewy, bianco con contorno rosa tenue e alone rosa neon;
- fondo notte del sito (#0B0810).

Il testo viene convertito in tracciati: l'SVG si vede uguale ovunque, anche senza il font installato.

Uso (dalla cartella sorgente/):
    pip install fonttools brotli uharfbuzz
    python genera_profilo.py font/chewy-latin.woff2 ../dantes-cafe-profilo.svg
Poi per il PNG da caricare su Instagram:
    node render-profilo.cjs ../dantes-cafe-profilo.svg ../dantes-cafe-profilo-1080.png ../anteprima-cerchio.png
"""
import sys
from io import BytesIO

import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONT, OUT = sys.argv[1], sys.argv[2]
LATO = 1080  # Instagram mostra la foto profilo in un cerchio: si carica quadrata 1080x1080

# Colori del sito (index.html, :root)
NOTTE, NOTTE_3 = "#0B0810", "#1E1726"
ROSA, ROSA_TENUE, MARRONE, BIANCO = "#FF4DB8", "#F3A6D3", "#3A302E", "#FFFFFF"

# Il font del sito è un woff2: lo si decomprime in memoria (serve brotli)
ft = TTFont(FONT)
ft.flavor = None
dati = BytesIO()
ft.save(dati)
dati = dati.getvalue()
ft = TTFont(BytesIO(dati))
gs = ft.getGlyphSet()
ordine = ft.getGlyphOrder()
UPM = ft["head"].unitsPerEm
hb_font = hb.Font(hb.Face(hb.Blob(dati)))


def misura(stringa, size, spaziatura_em=0.01):
    """Compone il testo con crenatura (kerning). Restituisce glifi, riquadro dell'inchiostro in px e scala."""
    buf = hb.Buffer()
    buf.add_str(stringa)
    buf.guess_segment_properties()
    hb.shape(hb_font, buf, {"kern": True, "liga": True})
    x, glifi, box = 0, [], [1e9, 1e9, -1e9, -1e9]
    n = len(buf.glyph_infos)
    for i, (info, p) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        nome = ordine[info.codepoint]
        gx, gy = x + p.x_offset, p.y_offset
        glifi.append((nome, gx, gy))
        bp = BoundsPen(gs)
        gs[nome].draw(bp)
        if bp.bounds:
            a, b, c, d = bp.bounds
            box = [min(box[0], gx + a), min(box[1], gy + b), max(box[2], gx + c), max(box[3], gy + d)]
        x += p.x_advance + (spaziatura_em * UPM if i < n - 1 else 0)  # letter-spacing .01em come .logo-txt
    s = size / UPM
    return glifi, [v * s for v in box], s


def tracciato(glifi, s, cx, linea_base, box):
    """Tracciato SVG del testo centrato in orizzontale su cx (sull'inchiostro), con la linea di base a linea_base."""
    sx = cx - (box[0] + box[2]) / 2
    parti = []
    for nome, gx, gy in glifi:
        pen = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
        gs[nome].draw(TransformPen(pen, (s, 0, 0, -s, sx + gx * s, linea_base - gy * s)))
        parti.append(pen.getCommands())
    return " ".join(parti)


# --- misure (proporzioni del logo nel menu del sito, ingrandite per il cerchio) ---
CX = LATO / 2
K = 1.115                                   # scala del logo nel cerchio
S_NOME, S_CAFE, S_H24 = 262 * K, 128 * K, 104 * K
CONT_NOME, CONT_CAFE, CONT_H24 = 0.062, 0.07, 0.085   # contorno rosa tenue, in em
R = 168 * K                                 # raggio della cupola "h24"
SPESSORE_CUPOLA = 13 * K
SPAZIO_1, SPAZIO_2 = 34 * K, 30 * K         # cupola → Dantès, Dantès → Cafè

g_nome, b_nome, s_nome = misura("Dantès", S_NOME)
g_cafe, b_cafe, s_cafe = misura("Cafè", S_CAFE)
g_h24, b_h24, s_h24 = misura("h24", S_H24, 0.0)

altezza = R + SPAZIO_1 + b_nome[3] + SPAZIO_2 + b_cafe[3]
cima = (LATO - altezza) / 2 - 6             # 6 px sopra il centro: centro ottico
base_cupola = cima + R
base_nome = base_cupola + SPAZIO_1 + b_nome[3]
base_cafe = base_nome + SPAZIO_2 + b_cafe[3]
base_h24 = base_cupola - 0.15 * R

d_nome = tracciato(g_nome, s_nome, CX, base_nome, b_nome)
d_cafe = tracciato(g_cafe, s_cafe, CX, base_cafe, b_cafe)
d_h24 = tracciato(g_h24, s_h24, CX, base_h24, b_h24)
cupola = f"M{CX - R:.1f} {base_cupola:.1f}A{R:.1f} {R:.1f} 0 0 1 {CX + R:.1f} {base_cupola:.1f}Z"

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{LATO}" height="{LATO}" viewBox="0 0 {LATO} {LATO}">
  <title>Dantès Cafè – immagine profilo Instagram</title>
  <defs>
    <radialGradient id="fondo" cx="50%" cy="47%" r="62%">
      <stop offset="0" stop-color="{NOTTE_3}"/>
      <stop offset="0.62" stop-color="#120D18"/>
      <stop offset="1" stop-color="{NOTTE}"/>
    </radialGradient>
    <!-- grana leggerissima: evita gli "scalini" della sfumatura quando Instagram comprime la foto -->
    <filter id="grana" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <filter id="alone" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="22"/>
    </filter>
    <filter id="alone-stretto" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="9"/>
    </filter>
  </defs>
  <rect width="{LATO}" height="{LATO}" fill="url(#fondo)"/>
  <rect width="{LATO}" height="{LATO}" filter="url(#grana)" opacity="0.03"/>
  <!-- alone al neon dietro la scritta e la cupola -->
  <g fill="{ROSA}" opacity="0.55" filter="url(#alone)">
    <path d="{d_nome}"/><path d="{d_cafe}"/>
  </g>
  <path d="{cupola}" fill="none" stroke="{ROSA}" stroke-width="{SPESSORE_CUPOLA * 2.2:.1f}" opacity="0.7" filter="url(#alone-stretto)"/>
  <!-- cupola h24 -->
  <path d="{cupola}" fill="{MARRONE}" stroke="{ROSA}" stroke-width="{SPESSORE_CUPOLA:.1f}" stroke-linejoin="round"/>
  <path d="{d_h24}" fill="{BIANCO}" stroke="{ROSA_TENUE}" stroke-width="{S_H24 * CONT_H24 * 2:.1f}" stroke-linejoin="round" paint-order="stroke"/>
  <!-- Dantès Cafè -->
  <path d="{d_nome}" fill="{BIANCO}" stroke="{ROSA_TENUE}" stroke-width="{S_NOME * CONT_NOME * 2:.1f}" stroke-linejoin="round" paint-order="stroke"/>
  <path d="{d_cafe}" fill="{BIANCO}" stroke="{ROSA_TENUE}" stroke-width="{S_CAFE * CONT_CAFE * 2:.1f}" stroke-linejoin="round" paint-order="stroke"/>
</svg>
'''
with open(OUT, "w", encoding="utf-8") as f:
    f.write(svg)
print(f"Scritto {OUT}: 'Dantès' largo {b_nome[2] - b_nome[0]:.0f} px, logo da y={cima:.0f} a y={base_cafe - b_cafe[1]:.0f}")
