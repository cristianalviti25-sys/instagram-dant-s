"""Logo ufficiale di Dantès Cafè: il badge (logo 07) con la S piccola al centro della corona.

Scrive gli SVG nella cartella logo-ufficiale/, in cima al repository, divisi per uso:
    instagram/              a colori con il fondo notte: l'immagine profilo e il master per il digitale
    a-colori-trasparente/   a colori senza fondo: neon con i bagliori, e colori piatti senza bagliori
    bianco-e-nero/          un colore solo senza fondo, nero e bianco, per la stampa
Le lettere sono già tracciati, quindi gli SVG si aprono uguali in Illustrator, Inkscape, Canva e nel
browser, anche senza i font. Nelle versioni piatte e in bianco e nero non ci sono né tratti né
effetti: solo forme piene che non si sovrappongono, come le vogliono tipografie, serigrafie,
plotter da taglio e timbrifici. I PNG e i PDF li fa render_ufficiale.cjs, il PDF con tutte le
versioni (dantes-logo-ufficiale.pdf) pdf_ufficiale.cjs.

Uso (dalla cartella logo/sorgente/):
    python genera_ufficiale.py
    node render_ufficiale.cjs
    node pdf_ufficiale.cjs
"""
import math
from pathlib import Path as Percorso

import genera_logo as G
from corone import reale
from geometria import allarga, cerchio, d, fascia, limiti, poligono, semplifica, testo_su_arco, unisci

USCITA = Percorso(__file__).resolve().parents[2] / "logo-ufficiale"
LATO = G.LATO
# La lettera al centro: la «s» di Chewy, la stessa della scritta «Dantès» del sito e del logo 07,
# grande quanto nel 07 (SCALA_S in genera_logo.py). Con "E" diventa la E maiuscola di Chewy.
LETTERA = "s"
NERO = "#000000"
# Nelle versioni senza bagliori i tratti sono un po' più larghi del tubo al neon (10 e 9),
# che con il bagliore intorno sembra più spesso di quanto è.
TRATTO_ANELLI, TRATTO_CORONA = 12, 10.5
CONTORNO_LETTERA = 0.052   # il bordo rosa intorno alla S, in frazione della sua altezza (come nel neon)


def badge(lettera=LETTERA):
    """I pezzi del logo 07, misurati come in genera_logo.logo_badge(), uno per uno."""
    c = reale()
    r_est, r_int = 452, 350
    # la corona più grande che sta dentro l'anello interno, con 44 px di respiro dal tubo
    x0, y0, x1, y1 = limiti(c["tutto"])
    ccx, ccy = (x0 + x1) / 2, (y0 + y1) / 2
    lontano = max(math.hypot(x - ccx, y - ccy) for x, y in c["tutto"].points)
    lato = (r_int - 44) / lontano
    P = G.Posa(c, (x1 - x0) * lato, (y1 - y0) * lato, cy=LATO / 2)
    CX = CY = LATO / 2
    corpo_testo = 62
    cap = corpo_testo * 0.70
    medio = (r_est + r_int) / 2

    def stella(cx, cy, r):
        k = r * 0.34
        return poligono([(cx, cy - r), (cx + k, cy - k), (cx + r, cy), (cx + k, cy + k),
                         (cx, cy + r), (cx - k, cy + k), (cx - r, cy), (cx - k, cy - k)])

    return {
        "anelli": [cerchio(CX, CY, r_est), cerchio(CX, CY, r_int)],
        "sopra": testo_su_arco(G.OUTFIT, "DANTÈS CAFÈ", CX, CY, medio - cap / 2, corpo_testo, -90,
                               spaziatura=0.16),
        "sotto": testo_su_arco(G.OUTFIT, "FRATTOCCHIE · H24", CX, CY, medio + cap / 2, corpo_testo * 0.8, 90,
                               sotto=True, spaziatura=0.14),
        "stelle": [stella(CX - medio, CY, 15), stella(CX + medio, CY, 15)],
        "corona": [P(c["fascia"]), P(c["corpo"])],
        "perle": [P(p) for p in c["perle"]],
        "lettera": P.S(G.CHEWY, 1.0, lettera),
    }


# ------------------------------------------------------------------ documento
def svg(titolo, corpo, filtri=False, fondo=None):
    defs = f"  <defs>\n    {G.FILTRI}\n    {G.SFONDO_NOTTE}\n  </defs>\n" if filtri else ""
    if fondo == "notte":
        sfondo = (f'  <rect width="{LATO}" height="{LATO}" fill="url(#g-notte)"/>\n'
                  f'  <rect width="{LATO}" height="{LATO}" filter="url(#f-grana)" opacity="0.035"/>\n')
    elif fondo:
        sfondo = f'  <rect width="{LATO}" height="{LATO}" fill="{fondo}"/>\n'
    else:
        sfondo = ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{LATO}" height="{LATO}" viewBox="0 0 {LATO} {LATO}">\n'
            f'  <title>{titolo}</title>\n{defs}{sfondo}{corpo}</svg>\n')


def gruppo(nome, contenuto):
    """Un livello con il suo nome: in Illustrator, Inkscape e Canva si seleziona e si ricolora da solo."""
    return f'  <g id="{nome}">\n{contenuto}  </g>\n'


# ------------------------------------------------------------------ neon (come il logo 07)
def neon(b, titolo, con_fondo=True):
    """La versione al neon, con i bagliori. Senza fondo resta trasparente: per grafiche su sfondo scuro."""
    testo = f'{d(b["sopra"])} {d(b["sotto"])}'
    corpo = G.luce(b["anelli"][0], G.ROSA, 0.1) if con_fondo else ""   # la luce sul muro, solo col fondo
    corpo += (gruppo("anelli", G.neon_tubo(b["anelli"], G.ROSA, G.ROSA_ANIMA, 10))
              + gruppo("scritte", f'  <path d="{testo}" fill="{G.CREMA}" opacity="0.5" filter="url(#f-bagliore)"/>\n'
                                  f'  <path d="{testo}" fill="{G.CREMA}"/>\n')
              + gruppo("stelle", "".join(G.neon_pieno(s, G.AMBRA, G.AMBRA_ANIMA, 2.5) for s in b["stelle"]))
              + gruppo("corona", G.neon_tubo(b["corona"], G.CIANO, G.CIANO_ANIMA, 9))
              + gruppo("perle", "".join(G.neon_pieno(p, G.AMBRA, G.AMBRA_ANIMA, 4) for p in b["perle"]))
              + gruppo("lettera", G.lettera_dantes(b["lettera"], 0.5)))
    return svg(titolo, corpo, filtri=True, fondo="notte" if con_fondo else None)


# ------------------------------------------------------------------ forme piene (stampa)
def forme_piene(b):
    """Ogni pezzo come forma piena, senza tratti e senza sovrapposizioni interne."""
    lettera = semplifica(b["lettera"])
    x0, y0, x1, y1 = limiti(lettera)
    return {
        "anelli": unisci(*(fascia(a, TRATTO_ANELLI) for a in b["anelli"])),
        "scritte": semplifica(unisci(b["sopra"], b["sotto"])),
        "stelle": unisci(*b["stelle"]),
        "corona": unisci(*(fascia(p, TRATTO_CORONA) for p in b["corona"])),
        "perle": unisci(*b["perle"]),
        "lettera": lettera,
        "contorno_lettera": allarga(lettera, (y1 - y0) * CONTORNO_LETTERA),
    }


def colori_piatti(f, titolo):
    """I colori del neon, pieni e senza bagliori: per stampare su sfondi scuri (magliette nere, calendari)."""
    def pieno(forma, colore):
        return f'    <path d="{d(forma)}" fill="{colore}"/>\n'
    corpo = (gruppo("anelli", pieno(f["anelli"], G.ROSA))
             + gruppo("scritte", pieno(f["scritte"], G.CREMA))
             + gruppo("stelle", pieno(f["stelle"], G.AMBRA))
             + gruppo("corona", pieno(f["corona"], G.CIANO))
             + gruppo("perle", pieno(f["perle"], G.AMBRA))
             + gruppo("lettera", pieno(f["contorno_lettera"], G.ROSA_TENUE) + pieno(f["lettera"], G.BIANCO)))
    return svg(titolo, corpo)


def un_colore(f, titolo, colore):
    """Tutto in un colore solo: la corona e le perle diventano una forma unica, la S resta piena."""
    def pieno(forma):
        return f'    <path d="{d(forma)}" fill="{colore}"/>\n'
    corpo = (gruppo("anelli", pieno(f["anelli"]))
             + gruppo("scritte", pieno(f["scritte"]))
             + gruppo("stelle", pieno(f["stelle"]))
             + gruppo("corona", pieno(unisci(f["corona"], f["perle"])))
             + gruppo("lettera", pieno(f["lettera"])))
    return svg(titolo, corpo)


# ------------------------------------------------------------------ uscita
def versioni():
    b = badge()
    f = forme_piene(b)
    titolo = "Dantès Cafè – logo ufficiale"
    return {
        "instagram/dantes-logo-neon-con-sfondo.svg": neon(b, f"{titolo}, a colori con lo sfondo"),
        "a-colori-trasparente/dantes-logo-neon-trasparente.svg": neon(b, f"{titolo}, neon senza sfondo", False),
        "a-colori-trasparente/dantes-logo-colori-piatti.svg": colori_piatti(f, f"{titolo}, colori piatti"),
        "bianco-e-nero/dantes-logo-nero.svg": un_colore(f, f"{titolo}, nero", NERO),
        "bianco-e-nero/dantes-logo-bianco.svg": un_colore(f, f"{titolo}, bianco", G.BIANCO),
    }


if __name__ == "__main__":
    for nome, testo in versioni().items():
        file = USCITA / nome
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(testo, encoding="utf-8")
        print(f"{nome}  {len(testo) / 1024:.0f} KB")
