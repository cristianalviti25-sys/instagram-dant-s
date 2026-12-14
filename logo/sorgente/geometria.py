"""Strumenti di disegno per i loghi: tracciati chiusi, archi, operazioni booleane, font in tracciati.

Tutto lavora con i tracciati di skia-pathops (pip install skia-pathops), così le forme si possono
unire, sottrarre e allargare come in un programma di grafica vettoriale, e alla fine diventano
l'attributo "d" di un <path> SVG.
"""
import math
from pathlib import Path as Percorso

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from pathops import LineCap, LineJoin, Path, PathOp, op

CARTELLA_FONT = Percorso(__file__).resolve().parent / "font"


# ---------------------------------------------------------------- tracciati
class Tratto:
    """Un tracciato fatto a mano: M, L, C come in SVG, più `arco` per gli archi di cerchio."""

    def __init__(self):
        self.path = Path()
        self._pen = self.path.getPen()
        self.punto = None

    def M(self, x, y):
        self._pen.moveTo((x, y))
        self.punto = (x, y)
        return self

    def L(self, x, y):
        self._pen.lineTo((x, y))
        self.punto = (x, y)
        return self

    def C(self, x1, y1, x2, y2, x, y):
        self._pen.curveTo((x1, y1), (x2, y2), (x, y))
        self.punto = (x, y)
        return self

    def arco(self, cx, cy, r, a0, a1):
        """Arco del cerchio (cx, cy, r) dall'angolo a0 ad a1, in gradi.

        Con la y verso il basso (come in SVG) gli angoli crescono in senso orario.
        Il punto corrente deve già essere sull'arco, all'angolo a0.
        """
        n = max(1, math.ceil(abs(a1 - a0) / 90 - 1e-9))
        passo = math.radians(a1 - a0) / n
        k = 4 / 3 * math.tan(passo / 4)
        a = math.radians(a0)
        for _ in range(n):
            b = a + passo
            x0, y0 = cx + r * math.cos(a), cy + r * math.sin(a)
            x3, y3 = cx + r * math.cos(b), cy + r * math.sin(b)
            self.C(x0 - k * r * math.sin(a), y0 + k * r * math.cos(a),
                   x3 + k * r * math.sin(b), y3 - k * r * math.cos(b), x3, y3)
            a = b
        return self

    def Z(self):
        self._pen.closePath()
        return self


def punto_arco(cx, cy, r, a):
    a = math.radians(a)
    return cx + r * math.cos(a), cy + r * math.sin(a)


def cerchio(cx, cy, r):
    return Tratto().M(cx + r, cy).arco(cx, cy, r, 0, 360).Z().path


def ellisse(cx, cy, rx, ry):
    return trasforma(cerchio(0, 0, 1), rx, 0, 0, ry, cx, cy)


def rettangolo(x0, y0, x1, y1, r=0.0):
    """Rettangolo con gli angoli arrotondati di raggio r."""
    r = min(r, (x1 - x0) / 2, (y1 - y0) / 2)
    t = Tratto().M(x0 + r, y0).L(x1 - r, y0)
    if r:
        t.arco(x1 - r, y0 + r, r, -90, 0)
    t.L(x1, y1 - r)
    if r:
        t.arco(x1 - r, y1 - r, r, 0, 90)
    t.L(x0 + r, y1)
    if r:
        t.arco(x0 + r, y1 - r, r, 90, 180)
    t.L(x0, y0 + r)
    if r:
        t.arco(x0 + r, y0 + r, r, 180, 270)
    return t.Z().path


def poligono(punti):
    t = Tratto().M(*punti[0])
    for p in punti[1:]:
        t.L(*p)
    return t.Z().path


# ---------------------------------------------------------------- operazioni
def _pulito(p):
    q = Path(p)
    q.convertConicsToQuads()
    return q


def unisci(*forme):
    forme = [f for f in forme if f is not None]
    out = _pulito(forme[0])
    for f in forme[1:]:
        out = op(out, _pulito(f), PathOp.UNION)
    return out


def sottrai(a, *b):
    out = _pulito(a)
    for f in b:
        out = op(out, _pulito(f), PathOp.DIFFERENCE)
    return out


def interseca(a, b):
    return op(_pulito(a), _pulito(b), PathOp.INTERSECTION)


def fascia(p, larghezza):
    """La forma piena del contorno di p tracciato con un pennello largo `larghezza` (punte tonde)."""
    q = Path(p)
    q.stroke(larghezza, LineCap.ROUND_CAP, LineJoin.ROUND_JOIN, 4)
    q.convertConicsToQuads()
    return q


def allarga(p, d):
    """Sposta il bordo di p verso l'esterno di d (verso l'interno se d è negativo)."""
    if d == 0:
        return Path(p)
    if d > 0:
        return unisci(p, fascia(p, 2 * d))
    return sottrai(p, fascia(p, -2 * d))


def raccorda(p, r):
    """Arrotonda gli angoli rientranti di p con raggio r (chiusura morfologica)."""
    return allarga(allarga(p, r), -r)


def smussa(p, r):
    """Arrotonda gli angoli sporgenti di p con raggio r (apertura morfologica)."""
    return allarga(allarga(p, -r), r)


def trasforma(p, a, b, c, d, e, f):
    return _pulito(p).transform(a, b, c, d, e, f)


def specchia(p):
    """Specchio sinistra-destra rispetto a x = 0."""
    return trasforma(p, -1, 0, 0, 1, 0, 0)


def scala(p, s, dx=0.0, dy=0.0):
    return trasforma(p, s, 0, 0, s, dx, dy)


def limiti(p):
    return _pulito(p).bounds


def _numero(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def d(p):
    """Attributo d di un <path> SVG, con due decimali."""
    pen = SVGPathPen(None, ntos=_numero)
    _pulito(p).draw(pen)
    return pen.getCommands()


def semplifica(p):
    """Toglie le sovrapposizioni interne (contorni che si incrociano o si coprono)."""
    q = _pulito(p)
    q.simplify()
    return q


# ---------------------------------------------------------------- font
class Font:
    def __init__(self, file, peso=None):
        tt = TTFont(CARTELLA_FONT / file)
        if peso is not None and "fvar" in tt:
            tt = instancer.instantiateVariableFont(tt, {"wght": peso})
        tt.flavor = None
        import io
        buf = io.BytesIO()
        tt.save(buf)
        self.dati = buf.getvalue()
        self.tt = TTFont(io.BytesIO(self.dati))
        self.glifi = self.tt.getGlyphSet()
        self.ordine = self.tt.getGlyphOrder()
        self.upm = self.tt["head"].unitsPerEm
        self.hb = hb.Font(hb.Face(hb.Blob(self.dati)))

    def componi(self, testo, spaziatura=0.0):
        """Glifi del testo con crenatura: lista (nome, x, y, avanzamento) in unità del font."""
        buf = hb.Buffer()
        buf.add_str(testo)
        buf.guess_segment_properties()
        hb.shape(self.hb, buf, {"kern": True, "liga": True})
        x, out = 0, []
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            nome = self.ordine[info.codepoint]
            out.append((nome, x + pos.x_offset, pos.y_offset, pos.x_advance))
            x += pos.x_advance + spaziatura * self.upm
        return out

    def forma(self, testo, spaziatura=0.0):
        """Il testo come un unico tracciato, in unità del font, con la y verso il basso."""
        p = Path()
        for nome, x, y, _ in self.componi(testo, spaziatura):
            self.glifi[nome].draw(TransformPen(p.getPen(glyphSet=self.glifi), (1, 0, 0, -1, x, -y)))
        return semplifica(p)

    def larghezza(self, testo, spaziatura=0.0):
        g = self.componi(testo, spaziatura)
        return (g[-1][1] + g[-1][3]) if g else 0


def adatta(p, cx, cy, altezza=None, larghezza=None):
    """Scala p perché la sua forma sia alta `altezza` (o larga `larghezza`) e centrata su (cx, cy)."""
    x0, y0, x1, y1 = limiti(p)
    s = altezza / (y1 - y0) if altezza else larghezza / (x1 - x0)
    return trasforma(p, s, 0, 0, s, cx - (x0 + x1) / 2 * s, cy - (y0 + y1) / 2 * s)


def testo_su_arco(font, testo, cx, cy, raggio, corpo, centro_gradi=-90, sotto=False, spaziatura=0.0):
    """Testo lungo un cerchio di centro (cx, cy) con la linea di base sul cerchio di raggio `raggio`.

    Sopra (sotto=False) le lettere guardano fuori e si legge in senso orario;
    sotto (sotto=True) guardano il centro e si legge da sinistra a destra.
    """
    s = corpo / font.upm
    glifi = font.componi(testo, spaziatura)
    totale = (glifi[-1][1] + glifi[-1][3]) * s
    out = Path()
    pen_out = out.getPen(glyphSet=font.glifi)          # glyphSet: per scomporre le lettere accentate
    for nome, x, y, av in glifi:
        centro_glifo = (x + av / 2) * s - totale / 2       # distanza lungo l'arco dal centro del testo
        if not sotto:
            ang = math.radians(centro_gradi) + centro_glifo / raggio
            r = raggio
            # glifo dritto con il "su" verso l'esterno del cerchio
            rot = ang + math.pi / 2
        else:
            ang = math.radians(centro_gradi) - centro_glifo / raggio
            r = raggio
            rot = ang - math.pi / 2
        px, py = cx + r * math.cos(ang), cy + r * math.sin(ang)
        cs, sn = math.cos(rot), math.sin(rot)
        # glifo con il centro dell'avanzamento sull'origine e la linea di base sul cerchio (y verso il basso),
        # poi ruotato e portato sul cerchio: una sola trasformazione affine
        a, b, c, dd = s * cs, s * sn, -s * sn, s * cs
        ox, oy = -av / 2, -y
        font.glifi[nome].draw(TransformPen(pen_out, (a, b, -c, -dd, a * ox + c * oy + px, b * ox + dd * oy + py)))
    return semplifica(out)
