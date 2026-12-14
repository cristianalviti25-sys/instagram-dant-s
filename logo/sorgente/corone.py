"""Le corone, tutte già capovolte: la fascia in alto e le punte in basso, come nella foto.

Ogni funzione restituisce un dizionario di forme (tracciati) in unità di disegno, con x = 0 al centro
e la fascia che parte da y = 0; la chiave "S" dice dove va la lettera: (centro x, centro y, altezza).
"""
import math

from geometria import (Tratto, allarga, cerchio, ellisse, poligono, punto_arco, raccorda, rettangolo,
                       smussa, sottrai, specchia, trasforma, unisci)


def _tra(p, q, t):
    return p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t


# ------------------------------------------------------------------ 1. la corona della foto
def giullare():
    """La corona da giullare della foto: fascia, corpo che si allarga e tre punte con le palline.

    Misure prese dalla foto (570 px) e moltiplicate per 1,803: la fascia larga 355 px diventa 640.
    """
    fascia = rettangolo(-320, 0, 320, 83, 11)

    # corpo: lati dritti che si aprono verso il basso, due archi che formano le tre punte
    c_arco, r_arco = 221, 144                     # centro (±221, 478), raggio 144
    a_palla, a_cima, a_punta = 15.3, 90, 146.2    # angoli dove l'arco entra nella pallina, la cima, dove scende
    t = Tratto().M(-325, 130).L(325, 130).L(392, 420)
    t.L(*punto_arco(c_arco, 478, r_arco, -a_palla))
    t.arco(c_arco, 478, r_arco, -a_palla, -a_punta)             # arco destro, da destra verso il centro
    x0, y0 = t.punto
    t.C(x0 - 22.2, y0 + 33.2, 18, 545, 0, 590)                  # lato destro della punta centrale
    t.C(-18, 545, -x0 + 22.2, y0 + 33.2, -x0, y0)               # lato sinistro, a specchio
    t.arco(-c_arco, 478, r_arco, -180 + a_punta, -180 + a_palla)  # arco sinistro, verso la pallina
    t.L(-392, 420).Z()
    corpo = smussa(t.path, 8)

    palle = [cerchio(-382, 438, 58), cerchio(382, 438, 58), cerchio(0, 595, 60)]
    sagoma = raccorda(unisci(corpo, *palle), 10)
    return {
        "fascia": fascia,
        "corpo": corpo,
        "palle": palle,
        "sagoma": sagoma,                 # corpo e palline insieme, senza la fascia
        "tutto": unisci(fascia, sagoma),
        "S": (0, 290, 222),
    }


# ------------------------------------------------------------------ 2. corona reale a cinque punte
def reale():
    """Corona reale classica: fascia con le gemme, cinque punte con le perle (quella centrale più lunga)."""
    fascia = rettangolo(-300, 0, 300, 86, 18)
    gemme = [
        poligono([(0, 13), (36, 43), (0, 73), (-36, 43)]),          # rombo al centro
        ellisse(-150, 43, 25, 19), ellisse(150, 43, 25, 19),
        cerchio(-234, 43, 9), cerchio(234, 43, 9), cerchio(-76, 43, 8), cerchio(76, 43, 8),
    ]
    punte = [(-352, 424), (-176, 466), (0, 512), (176, 466), (352, 424)]
    valli = [(-264, 322), (-88, 334), (88, 334), (264, 322)]
    contorno = [(-300, 108), (300, 108), punte[4], valli[3], punte[3], valli[2], punte[2], valli[1],
                punte[1], valli[0], punte[0]]
    corpo = raccorda(smussa(poligono(contorno), 5), 26)
    perle = [cerchio(x, y + 20, r) for (x, y), r in zip(punte, (29, 31, 35, 31, 29))]
    sagoma = raccorda(unisci(corpo, *perle), 9)
    return {"fascia": fascia, "gemme": gemme, "corpo": corpo, "perle": perle, "sagoma": sagoma,
            "tutto": unisci(fascia, sagoma), "S": (0, 232, 190)}


# ------------------------------------------------------------------ 3. corona di gocce di caffè
def goccia():
    """Corona che cola: il corpo si allarga come nella foto e in basso cola in cinque gocce di caffè."""
    fascia = rettangolo(-306, 0, 306, 82, 22)
    radice = 404                                   # dove le gocce si staccano dal corpo
    # (x, mezza larghezza alla radice, mezza larghezza del collo, raggio della goccia, centro della goccia)
    gocce = [(-290, 46, 27, 33, 508), (-146, 50, 31, 38, 580), (0, 56, 35, 43, 664),
             (146, 50, 31, 38, 580), (290, 46, 27, 33, 508)]
    lato_basso = 338
    t = Tratto().M(-306, 104).L(306, 104).L(lato_basso, radice - 30)
    for i in range(len(gocce) - 1, -1, -1):        # da destra verso sinistra
        x, n0, n, r, yb = gocce[i]
        h = math.sqrt(r * r - n * n)
        yc = yb - h                                # dove il collo entra nella goccia
        phi = math.degrees(math.atan2(h, n))
        if i == len(gocce) - 1:                    # dal lato del corpo alla prima goccia
            t.C(lato_basso, radice + 20, x + n, yc - (yc - radice) * 0.55, x + n, yc)
        else:
            t.C(x + n0, radice + (yc - radice) * 0.35, x + n, yc - (yc - radice) * 0.45, x + n, yc)
        t.arco(x, yb, r, -phi, 180 + phi)          # intorno alla goccia, passando per il fondo
        if i == 0:
            t.C(x - n, yc - (yc - radice) * 0.55, -lato_basso, radice + 20, -lato_basso, radice - 30)
        else:
            t.C(x - n, yc - (yc - radice) * 0.45, x - n0, radice + (yc - radice) * 0.35, x - n0, radice)
            xs, n0s = gocce[i - 1][0], gocce[i - 1][1]
            a, b = x - n0, xs + n0s                # arco tondo fino alla goccia a sinistra
            t.arco((a + b) / 2, radice, (a - b) / 2, 0, -180)
    t.Z()
    corpo = raccorda(t.path, 9)
    return {"fascia": fascia, "corpo": corpo, "sagoma": corpo, "tutto": unisci(fascia, corpo),
            "gocce": gocce, "S": (0, 252, 220)}


# ------------------------------------------------------------------ 4. corona semplice a tre punte (insegna)
def tre_punte():
    """Corona essenziale a tre punte aguzze, con i pallini sulle punte: si legge bene come insegna."""
    fascia = rettangolo(-262, 0, 262, 66, 33)
    contorno = [(-262, 92), (262, 92), (306, 352), (152, 238), (0, 410), (-152, 238), (-306, 352)]
    corpo = raccorda(smussa(poligono(contorno), 6), 18)
    pallini = [cerchio(-306, 360, 22), cerchio(0, 420, 25), cerchio(306, 360, 22)]
    sagoma = raccorda(unisci(corpo, *pallini), 8)
    return {"fascia": fascia, "corpo": corpo, "pallini": pallini, "sagoma": sagoma,
            "tutto": unisci(fascia, sagoma), "S": (0, 210, 180)}
