"""Logo di Dantès Cafè: la corona capovolta con la S al centro, in otto stili.

Le corone sono in corone.py (la prima è quella della foto, ridisegnata in vettoriale);
qui ognuna prende lo stile Dantès: neon rosa del sito, marrone caffè, bianco con il contorno rosa,
più il ciano e l'ambra del reel. Le lettere sono già convertite in tracciati: gli SVG si vedono
uguali ovunque, anche senza i font installati.

Uso (dalla cartella logo/sorgente/):
    pip install fonttools brotli uharfbuzz skia-pathops
    python genera_logo.py          # scrive gli SVG in ../svg/
    node render_logo.cjs           # PNG 2048 × 2048 in ../png/ e le anteprime
"""
import math
from pathlib import Path as Percorso

from corone import giullare, goccia, reale, tre_punte
from geometria import (Font, adatta, allarga, cerchio, d, ellisse, limiti, poligono, rettangolo,
                       sottrai, testo_su_arco, trasforma, unisci)

QUI = Percorso(__file__).resolve().parent
USCITA = QUI.parent / "svg"
LATO = 1024
# Grandezza della S al centro: 1.0 era la prima versione, 0.45 la rende piccola, meno della metà.
# Con la lettera si rimpicciolisce anche il suo tubo al neon, così resta uguale, solo più piccola.
SCALA_S = 0.45

# Colori del sito (index.html, :root) e del reel
NOTTE, NOTTE_2, NOTTE_3 = "#0B0810", "#120D18", "#1E1726"
ROSA, ROSA_TENUE, ROSA_ANIMA = "#FF4DB8", "#F3A6D3", "#FFE4F4"
CIANO, CIANO_ANIMA = "#45E6FF", "#E8FDFF"
AMBRA, AMBRA_ANIMA = "#FFB547", "#FFF4DE"
MARRONE, BIANCO, CREMA = "#3A302E", "#FFFFFF", "#FFF6EC"

CHEWY = Font("chewy-latin.woff2")
TILT = Font("tilt-neon-latin.woff2")
OUTFIT = Font("outfit-latin.woff2", peso=800)


# ------------------------------------------------------------------ impaginazione
class Posa:
    """Porta una corona dalle unità di disegno al foglio 1024 × 1024: la scala e la centra."""

    def __init__(self, corona, larghezza, altezza, cx=LATO / 2, cy=LATO / 2 + 8):
        x0, y0, x1, y1 = limiti(corona["tutto"])
        self.s = min(larghezza / (x1 - x0), altezza / (y1 - y0))
        self.dx = cx - (x0 + x1) / 2 * self.s
        self.dy = cy - (y0 + y1) / 2 * self.s
        self.corona = corona

    def __call__(self, p):
        return trasforma(p, self.s, 0, 0, self.s, self.dx, self.dy)

    def punto(self, x, y):
        return self.dx + x * self.s, self.dy + y * self.s

    def S(self, font, ingrandisci=1.0, lettera="S"):
        """La lettera S centrata dove la corona la vuole, alta quanto previsto.

        Con Chewy si usa la «s» minuscola portata all'altezza della maiuscola: è la stessa «s» di
        «Dantès» nel logo del sito, più larga e leggibile della S maiuscola di Chewy, che è molto stretta.
        """
        sx, sy, h = self.corona["S"]
        cx, cy = self.punto(sx, sy)
        return adatta(font.forma(lettera), cx, cy, altezza=h * self.s * ingrandisci * SCALA_S)


# ------------------------------------------------------------------ SVG
def _filtro(id_, sd):
    return (f'<filter id="{id_}" filterUnits="userSpaceOnUse" x="0" y="0" width="{LATO}" height="{LATO}" '
            f'color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="{sd}"/></filter>')


FILTRI = "\n    ".join([
    _filtro("f-anima", 0.9), _filtro("f-morbido", 2.2), _filtro("f-bagliore", 5), _filtro("f-alone", 15),
    _filtro("f-alone-largo", 24), _filtro("f-muro", 70),
    # grana leggerissima: evita gli "scalini" delle sfumature quando Instagram comprime l'immagine
    '<filter id="f-grana" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" '
    'baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>',
])

SFONDO_NOTTE = f'''<radialGradient id="g-notte" cx="50%" cy="48%" r="64%">
      <stop offset="0" stop-color="{NOTTE_3}"/>
      <stop offset="0.6" stop-color="{NOTTE_2}"/>
      <stop offset="1" stop-color="{NOTTE}"/>
    </radialGradient>'''


def documento(titolo, corpo, defs="", sfondo="notte"):
    if sfondo == "notte":
        fondo = (f'<rect width="{LATO}" height="{LATO}" fill="url(#g-notte)"/>\n'
                 f'  <rect width="{LATO}" height="{LATO}" filter="url(#f-grana)" opacity="0.035"/>')
    else:
        fondo = f'<rect width="{LATO}" height="{LATO}" fill="{sfondo}"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{LATO}" height="{LATO}" viewBox="0 0 {LATO} {LATO}">
  <title>{titolo}</title>
  <defs>
    {FILTRI}
    {SFONDO_NOTTE}
    {defs}
  </defs>
  {fondo}
{corpo}
</svg>
'''


def luce(forma, colore, opacita=0.16):
    """La luce che il neon getta sul muro dietro."""
    return f'  <path d="{d(forma)}" fill="{colore}" opacity="{opacita}" filter="url(#f-muro)"/>\n'


def neon_tubo(forme, colore, anima, w, forza=1.0):
    """Tubo al neon lungo il contorno delle forme: alone, bagliore, vetro colorato e anima chiara."""
    dd = " ".join(d(f) for f in forme)
    return (f'  <g fill="none" stroke-linecap="round" stroke-linejoin="round">\n'
            f'    <path d="{dd}" stroke="{colore}" stroke-width="{w * 2.8:.1f}" opacity="{0.55 * forza:.2f}" filter="url(#f-alone)"/>\n'
            f'    <path d="{dd}" stroke="{colore}" stroke-width="{w * 1.6:.1f}" opacity="{0.9 * forza:.2f}" filter="url(#f-bagliore)"/>\n'
            f'    <path d="{dd}" stroke="{colore}" stroke-width="{w:.1f}"/>\n'
            f'    <path d="{dd}" stroke="{anima}" stroke-width="{w * 0.38:.1f}" filter="url(#f-anima)"/>\n'
            f'  </g>\n')


def neon_pieno(forma, colore, anima, rientro, forza=1.0):
    """Lettera o pallino al neon pieno: il colore fuori, l'anima chiara dentro (la forma rientrata)."""
    dd = d(forma)
    core = d(allarga(forma, -rientro))
    return (f'  <g stroke-linejoin="round">\n'
            f'    <path d="{dd}" fill="{colore}" stroke="{colore}" stroke-width="{rientro * 3:.1f}" opacity="{0.55 * forza:.2f}" filter="url(#f-alone)"/>\n'
            f'    <path d="{dd}" fill="{colore}" stroke="{colore}" stroke-width="{rientro * 1.3:.1f}" opacity="{0.9 * forza:.2f}" filter="url(#f-bagliore)"/>\n'
            f'    <path d="{dd}" fill="{colore}"/>\n'
            f'    <path d="{core}" fill="{anima}" filter="url(#f-anima)"/>\n'
            f'  </g>\n')


def lettera_dantes(forma, alone=0.55, contorno=0.052):
    """La S come le scritte del sito: bianca, contorno rosa tenue e alone rosa neon.

    `contorno` è lo spessore del bordo rosa che si vede fuori dalla lettera, in frazione della sua altezza.
    """
    x0, y0, x1, y1 = limiti(forma)
    sp = (y1 - y0) * contorno * 2
    return (f'  <path d="{d(forma)}" fill="{ROSA}" opacity="{alone}" filter="url(#f-alone-largo)"/>\n'
            f'  <path d="{d(forma)}" fill="{BIANCO}" stroke="{ROSA_TENUE}" stroke-width="{sp:.1f}" '
            f'stroke-linejoin="round" paint-order="stroke"/>\n')


# ------------------------------------------------------------------ 01 · neon
def logo_neon():
    """La corona della foto fatta a tubi di neon rosa, con la S in neon ciano."""
    c = giullare()
    P = Posa(c, 720, 600)
    fascia, sagoma = P(c["fascia"]), P(c["sagoma"])
    S = P.S(TILT, 1.1)
    corpo = (luce(unisci(fascia, sagoma), ROSA, 0.2) + luce(S, CIANO, 0.12) +
             neon_tubo([fascia, sagoma], ROSA, ROSA_ANIMA, 12) +
             neon_pieno(S, CIANO, CIANO_ANIMA, 5.2 * SCALA_S))
    return documento("Dantès Cafè – logo 01 · Neon", corpo)


# ------------------------------------------------------------------ 02 · classico Dantès
def logo_classico():
    """Lo stile del logo del sito: marrone caffè, bordo rosa neon, S bianca con il contorno rosa tenue."""
    c = giullare()
    P = Posa(c, 720, 600)
    fascia, sagoma = P(c["fascia"]), P(c["sagoma"])
    S = P.S(CHEWY, 1.1, "s")
    bordo = 13
    pezzi = " ".join(d(f) for f in (fascia, sagoma))
    corpo = (luce(unisci(fascia, sagoma), ROSA, 0.18) +
             f'  <path d="{pezzi}" fill="none" stroke="{ROSA}" stroke-width="{bordo * 2.4:.1f}" stroke-linejoin="round" opacity="0.75" filter="url(#f-alone)"/>\n'
             f'  <path d="{pezzi}" fill="{MARRONE}" stroke="{ROSA}" stroke-width="{bordo}" stroke-linejoin="round"/>\n'
             + lettera_dantes(S))
    return documento("Dantès Cafè – logo 02 · Classico Dantès", corpo)


# ------------------------------------------------------------------ 03 · neon ambra a doppio tubo
def logo_ambra():
    """Corona a tre punte in neon ambra con il filo rosa dentro, pallini accesi e S rosa."""
    c = tre_punte()
    P = Posa(c, 700, 560)
    fascia, corpo_c = P(c["fascia"]), P(c["corpo"])
    pallini = [P(p) for p in c["pallini"]]
    interno = allarga(corpo_c, -20)
    fascia_int = allarga(fascia, -14)
    S = P.S(TILT, 1.05)
    corpo = (luce(unisci(fascia, P(c["sagoma"])), AMBRA, 0.2) +
             neon_tubo([fascia, corpo_c], AMBRA, AMBRA_ANIMA, 11) +
             neon_tubo([interno, fascia_int], ROSA, ROSA_ANIMA, 5, 0.8) +
             "".join(neon_pieno(p, ROSA, ROSA_ANIMA, 6) for p in pallini) +
             neon_pieno(S, ROSA, ROSA_ANIMA, 5 * SCALA_S))
    return documento("Dantès Cafè – logo 03 · Neon ambra", corpo)


# ------------------------------------------------------------------ 04 · goccia di caffè
def logo_goccia():
    """La corona che cola caffè: espresso lucido, fascia color crema, bordo rosa neon e S bianca."""
    c = goccia()
    P = Posa(c, 680, 650)
    fascia, corpo_c = P(c["fascia"]), P(c["corpo"])
    x0, y0, x1, y1 = limiti(corpo_c)
    fx0, fy0, fx1, fy1 = limiti(fascia)
    S = P.S(CHEWY, 1.0, "s")
    riflessi = []
    for x, w, n, r, yb in c["gocce"]:            # riflesso di luce sulla goccia, come sul caffè lucido
        cx, cy = P.punto(x - r * 0.4, yb - r * 0.28)
        riflessi.append(ellisse(cx, cy, r * 0.12 * P.s, r * 0.25 * P.s))
    lucido = allarga(corpo_c, -5.5)               # fino al bordo interno del contorno rosa (largo 11)
    defs = f'''<linearGradient id="g-espresso" gradientUnits="userSpaceOnUse" x1="0" y1="{y0:.0f}" x2="0" y2="{y1:.0f}">
      <stop offset="0" stop-color="#5A3A2A"/>
      <stop offset="0.45" stop-color="#3C2519"/>
      <stop offset="1" stop-color="#22140D"/>
    </linearGradient>
    <linearGradient id="g-crema" gradientUnits="userSpaceOnUse" x1="0" y1="{fy0:.0f}" x2="0" y2="{fy1:.0f}">
      <stop offset="0" stop-color="#F1CB97"/>
      <stop offset="0.55" stop-color="#D49A5E"/>
      <stop offset="1" stop-color="#A96A38"/>
    </linearGradient>
    <linearGradient id="g-lucido" gradientUnits="userSpaceOnUse" x1="{x0:.0f}" y1="0" x2="{x1:.0f}" y2="0">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.16"/>
      <stop offset="0.3" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="0.7" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0.08"/>
    </linearGradient>'''
    bordo = 11
    pezzi = d(fascia) + " " + d(corpo_c)
    corpo = (luce(unisci(fascia, corpo_c), ROSA, 0.18) +
             f'  <path d="{pezzi}" fill="none" stroke="{ROSA}" stroke-width="{bordo * 2.4:.1f}" stroke-linejoin="round" opacity="0.75" filter="url(#f-alone)"/>\n'
             f'  <path d="{d(corpo_c)}" fill="url(#g-espresso)" stroke="{ROSA}" stroke-width="{bordo}" stroke-linejoin="round"/>\n'
             f'  <path d="{d(lucido)}" fill="url(#g-lucido)"/>\n'
             f'  <path d="{d(fascia)}" fill="url(#g-crema)" stroke="{ROSA}" stroke-width="{bordo}" stroke-linejoin="round"/>\n'
             f'  <path d="{" ".join(d(r) for r in riflessi)}" fill="#FFFFFF" opacity="0.62" filter="url(#f-anima)"/>\n'
             + lettera_dantes(S))
    return documento("Dantès Cafè – logo 04 · Goccia di caffè", corpo, defs)


# ------------------------------------------------------------------ 05 · oro
def logo_oro():
    """Corona reale d'oro con le gemme, smalto scuro dentro e la S in neon rosa incastonata."""
    c = reale()
    P = Posa(c, 720, 600)
    fascia, corpo_c = P(c["fascia"]), P(c["corpo"])
    perle = [P(p) for p in c["perle"]]
    gemme = [P(g) for g in c["gemme"]]
    tutto = unisci(fascia, corpo_c)
    x0, y0, x1, y1 = limiti(tutto)
    smalto = allarga(corpo_c, -22)
    S = P.S(TILT, 1.0)
    defs = f'''<linearGradient id="g-oro" gradientUnits="userSpaceOnUse" x1="0" y1="{y0:.0f}" x2="0" y2="{y1:.0f}">
      <stop offset="0" stop-color="#FFF0B8"/>
      <stop offset="0.18" stop-color="#F7CF63"/>
      <stop offset="0.42" stop-color="#C98E2C"/>
      <stop offset="0.62" stop-color="#F9DC83"/>
      <stop offset="0.82" stop-color="#B57A22"/>
      <stop offset="1" stop-color="#E9BC55"/>
    </linearGradient>
    <linearGradient id="g-oro-rov" gradientUnits="userSpaceOnUse" x1="0" y1="{y1:.0f}" x2="0" y2="{y0:.0f}">
      <stop offset="0" stop-color="#FFE9A0"/>
      <stop offset="0.35" stop-color="#D9A040"/>
      <stop offset="0.7" stop-color="#8E5A16"/>
      <stop offset="1" stop-color="#F2CF71"/>
    </linearGradient>
    <radialGradient id="g-perla" cx="38%" cy="34%" r="70%">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="0.5" stop-color="#F6E8F0"/>
      <stop offset="1" stop-color="#B9A3B4"/>
    </radialGradient>
    <radialGradient id="g-rubino" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#FFD1EC"/>
      <stop offset="0.35" stop-color="{ROSA}"/>
      <stop offset="1" stop-color="#8A0F5A"/>
    </radialGradient>
    <radialGradient id="g-acqua" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#E8FDFF"/>
      <stop offset="0.4" stop-color="{CIANO}"/>
      <stop offset="1" stop-color="#0C6A86"/>
    </radialGradient>
    <radialGradient id="g-smalto" cx="50%" cy="40%" r="70%">
      <stop offset="0" stop-color="#3A1638"/>
      <stop offset="1" stop-color="#170A1A"/>
    </radialGradient>'''
    # luccichii a quattro punte
    def stella(cx, cy, r):
        k = r * 0.16
        return poligono([(cx, cy - r), (cx + k, cy - k), (cx + r, cy), (cx + k, cy + k),
                         (cx, cy + r), (cx - k, cy + k), (cx - r, cy), (cx - k, cy - k)])
    fx0, fy0, fx1, fy1 = limiti(fascia)
    stelle = [stella(fx0 + 46, fy0 + 10, 22), stella(x1 - 40, (y0 + y1) / 2 + 20, 16)]
    oro = " ".join(d(f) for f in (fascia, corpo_c))
    gemme_svg = []
    for i, g in enumerate(gemme):
        tinta = "url(#g-rubino)" if i == 0 else ("url(#g-acqua)" if i in (1, 2) else "url(#g-perla)")
        gemme_svg.append(f'  <path d="{d(g)}" fill="{tinta}" stroke="#7A4E12" stroke-width="2.5"/>\n')
    corpo = (luce(tutto, AMBRA, 0.12) +
             f'  <path d="{oro}" fill="#5B3A0C" stroke="#5B3A0C" stroke-width="7" stroke-linejoin="round"/>\n'
             f'  <path d="{oro}" fill="url(#g-oro)"/>\n'
             f'  <path d="{d(allarga(fascia, -7))} {d(allarga(corpo_c, -7))}" fill="none" stroke="#FFF3C4" stroke-width="2" opacity="0.7"/>\n'
             f'  <path d="{d(allarga(smalto, 7))}" fill="url(#g-oro-rov)"/>\n'
             f'  <path d="{d(smalto)}" fill="url(#g-smalto)"/>\n'
             + "".join(f'  <path d="{d(p)}" fill="url(#g-perla)" stroke="#8C6B7E" stroke-width="2"/>\n' for p in perle)
             + "".join(gemme_svg)
             + neon_pieno(S, ROSA, ROSA_ANIMA, 5 * SCALA_S, 0.9)
             + f'  <path d="{" ".join(d(s) for s in stelle)}" fill="#FFFBEA" filter="url(#f-anima)"/>\n')
    return documento("Dantès Cafè – logo 05 · Oro", corpo, defs)


# ------------------------------------------------------------------ 06 · insegna H24
def logo_insegna():
    """L'insegna al neon: pannello scuro con le viti, cornice ciano, corona rosa, S e la scritta APERTI H24."""
    c = tre_punte()
    P = Posa(c, 470, 344, cy=442)
    fascia, sagoma = P(c["fascia"]), P(c["sagoma"])
    S = P.S(TILT, 1.05)
    pannello = rettangolo(168, 172, 856, 852, 30)      # entra nel cerchio della foto profilo
    cornice = rettangolo(208, 212, 816, 812, 24)
    scritta_tilt = adatta(TILT.forma("APERTI H24", 0.12), LATO / 2, 724, altezza=48)
    viti = [(196, 200), (828, 200), (196, 824), (828, 824)]   # negli angoli, tra pannello e cornice
    defs = '''<pattern id="p-mattoni" width="128" height="88" patternUnits="userSpaceOnUse">
      <rect width="128" height="88" fill="#0A070D"/>
      <rect x="3" y="3" width="122" height="38" rx="3" fill="#130E18"/>
      <rect x="-61" y="47" width="122" height="38" rx="3" fill="#130E18"/>
      <rect x="67" y="47" width="122" height="38" rx="3" fill="#130E18"/>
    </pattern>
    <radialGradient id="g-buio" cx="50%" cy="50%" r="72%">
      <stop offset="0.35" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.75"/>
    </radialGradient>
    <linearGradient id="g-pannello" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1D1522"/>
      <stop offset="1" stop-color="#0E0A12"/>
    </linearGradient>
    <radialGradient id="g-vite" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#F2EEF6"/>
      <stop offset="0.5" stop-color="#9B93A3"/>
      <stop offset="1" stop-color="#4A4450"/>
    </radialGradient>'''
    viti_svg = "".join(
        f'  <circle cx="{x}" cy="{y}" r="11" fill="url(#g-vite)" stroke="#2A2430" stroke-width="2"/>\n'
        f'  <path d="M{x - 6} {y + 3}L{x + 6} {y - 3}" stroke="#3A3440" stroke-width="2.5" stroke-linecap="round"/>\n'
        for x, y in viti)
    corpo = (f'  <rect width="{LATO}" height="{LATO}" fill="url(#p-mattoni)"/>\n'
             f'  <rect width="{LATO}" height="{LATO}" fill="url(#g-buio)"/>\n'
             + luce(pannello, ROSA, 0.22)
             + f'  <path d="{d(allarga(pannello, 6))}" fill="#000" opacity="0.55" filter="url(#f-alone)"/>\n'
             f'  <path d="{d(pannello)}" fill="url(#g-pannello)" stroke="#2E2534" stroke-width="2"/>\n'
             + viti_svg
             + neon_tubo([cornice], CIANO, CIANO_ANIMA, 9)
             + neon_tubo([fascia, sagoma], ROSA, ROSA_ANIMA, 11)
             + neon_pieno(S, CIANO, CIANO_ANIMA, 4.6 * SCALA_S)
             + neon_pieno(scritta_tilt, AMBRA, AMBRA_ANIMA, 2.6))
    return documento("Dantès Cafè – logo 06 · Insegna H24", corpo, defs)


# ------------------------------------------------------------------ 07 · badge rotondo
def logo_badge():
    """Badge rotondo per il profilo: doppio anello rosa, scritte sul giro, corona reale ciano e S rosa."""
    c = reale()
    r_est, r_int = 452, 350
    # la corona più grande che sta dentro l'anello interno, con 44 px di respiro dal tubo
    x0, y0, x1, y1 = limiti(c["tutto"])
    ccx, ccy = (x0 + x1) / 2, (y0 + y1) / 2
    lontano = max(math.hypot(x - ccx, y - ccy) for x, y in c["tutto"].points)
    lato = (r_int - 44) / lontano
    P = Posa(c, (x1 - x0) * lato, (y1 - y0) * lato, cy=LATO / 2)
    fascia, corpo_c = P(c["fascia"]), P(c["corpo"])
    perle = [P(p) for p in c["perle"]]
    S = P.S(CHEWY, 1.0, "s")
    CX = CY = LATO / 2
    corpo_testo = 62
    cap = corpo_testo * 0.70
    medio = (r_est + r_int) / 2
    sopra = testo_su_arco(OUTFIT, "DANTÈS CAFÈ", CX, CY, medio - cap / 2, corpo_testo, -90, spaziatura=0.16)
    sotto = testo_su_arco(OUTFIT, "FRATTOCCHIE · H24", CX, CY, medio + cap / 2, corpo_testo * 0.8, 90,
                          sotto=True, spaziatura=0.14)
    def stella(cx, cy, r):
        k = r * 0.34
        return poligono([(cx, cy - r), (cx + k, cy - k), (cx + r, cy), (cx + k, cy + k),
                         (cx, cy + r), (cx - k, cy + k), (cx - r, cy), (cx - k, cy - k)])
    stelle = [stella(CX - medio, CY, 15), stella(CX + medio, CY, 15)]
    anelli = [cerchio(CX, CY, r_est), cerchio(CX, CY, r_int)]
    corpo = (luce(cerchio(CX, CY, r_est), ROSA, 0.1) +
             neon_tubo(anelli, ROSA, ROSA_ANIMA, 10) +
             f'  <path d="{d(sopra)} {d(sotto)}" fill="{CREMA}" opacity="0.5" filter="url(#f-bagliore)"/>\n'
             f'  <path d="{d(sopra)} {d(sotto)}" fill="{CREMA}"/>\n'
             + "".join(neon_pieno(s, AMBRA, AMBRA_ANIMA, 2.5) for s in stelle)
             + neon_tubo([fascia, corpo_c], CIANO, CIANO_ANIMA, 9)
             + "".join(neon_pieno(p, AMBRA, AMBRA_ANIMA, 4) for p in perle)
             + lettera_dantes(S, 0.5))
    return documento("Dantès Cafè – logo 07 · Badge", corpo)


# ------------------------------------------------------------------ 08 · timbro (stampa)
def logo_timbro():
    """Versione piatta a un colore per la stampa: la sagoma della foto in marrone caffè e la S traforata."""
    c = giullare()
    P = Posa(c, 760, 640)
    fascia, sagoma = P(c["fascia"]), P(c["sagoma"])
    S = P.S(CHEWY, 1.12, "s")
    pieno = sottrai(unisci(fascia, sagoma), S)
    corpo = f'  <path d="{d(pieno)}" fill="{MARRONE}"/>\n'
    return documento("Dantès Cafè – logo 08 · Timbro per la stampa", corpo, sfondo=CREMA)


LOGHI = [
    ("01-neon", logo_neon),
    ("02-classico-dantes", logo_classico),
    ("03-neon-ambra", logo_ambra),
    ("04-goccia-di-caffe", logo_goccia),
    ("05-oro", logo_oro),
    ("06-insegna-h24", logo_insegna),
    ("07-badge", logo_badge),
    ("08-timbro-stampa", logo_timbro),
]

if __name__ == "__main__":
    import sys
    USCITA.mkdir(parents=True, exist_ok=True)
    scelti = sys.argv[1:]
    for nome, funzione in LOGHI:
        if scelti and not any(nome.startswith(s) for s in scelti):
            continue
        svg = funzione()
        (USCITA / f"dantes-logo-{nome}.svg").write_text(svg, encoding="utf-8")
        print(f"dantes-logo-{nome}.svg  {len(svg) / 1024:.0f} KB")
