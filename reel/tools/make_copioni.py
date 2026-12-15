#!/usr/bin/env python3
"""Genera reel/COPIONI-30-REEL.txt da reel/copioni/copioni-30.src.

Uso, dalla cartella reel/:
    PYTHONDONTWRITEBYTECODE=1 python3 tools/make_copioni.py [sorgente] [uscita]

I tempi sono stimati con la velocità misurata sulle voci ElevenLabs dei
reel 2-10 (2,35 parole al secondo), più 0,3 s tra una battuta e l'altra,
0,3 s di attacco, i secondi delle scene senza parole (righe S e F) e 3 s
di firma finale. Il programma si ferma con un errore se trova una chiave
o un tono che non conosce, o un reel che alla fine non nomina Dantès.
"""
import math
import re
import sys
import textwrap
from pathlib import Path

REEL_DIR = Path(__file__).resolve().parent.parent
SRC = REEL_DIR / "copioni" / "copioni-30.src"
OUT = REEL_DIR / "COPIONI-30-REEL.txt"

PAROLE_AL_SECONDO = 2.35
PAUSA = 0.3        # tra una battuta e l'altra
ATTACCO = 0.3      # prima della prima battuta
FIRMA = 3.0        # logo finale
LARGHEZZA = 72
COLONNA = 6        # larghezza della colonna dei tempi
DURATA_MIN, DURATA_MAX = 45, 62   # fuori da qui il programma avvisa

# Tag ElevenLabs (in inglese) -> tono scritto nel copione. Forme che vanno
# bene sia al maschile sia al femminile.
TONI = {
    "alarmed": "in allarme",
    "amazed": "a bocca aperta",
    "annoyed": "con fastidio",
    "busted": "con aria colpevole",
    "calm": "con calma",
    "challenging": "con aria di sfida",
    "cheerfully": "con allegria",
    "chewing": "masticando",
    "confused": "con aria confusa",
    "coughing": "tossendo",
    "croaky": "con la voce impastata",
    "crying": "piangendo",
    "curious": "con curiosità",
    "deadpan": "impassibile",
    "defensive": "sulla difensiva",
    "delighted": "in estasi",
    "devastated": "a pezzi",
    "disgusted": "con disgusto",
    "dramatically": "con tono teatrale",
    "eager": "impaziente",
    "energetic": "con energia",
    "English": "in inglese",
    "excited": "entusiasta",
    "firm": "con fermezza",
    "French accent": "con accento francese",
    "gasping": "senza fiato",
    "happily": "felice",
    "heartbroken": "col cuore spezzato",
    "heroic": "con tono eroico",
    "hoarse": "con la voce roca",
    "hurried": "di fretta",
    "hyper": "su di giri",
    "impressed": "con ammirazione",
    "indignant": "con stizza",
    "innocent": "con aria innocente",
    "jealous": "con invidia",
    "laughs": "ridendo",
    "Milanese accent": "con accento milanese",
    "moved": "con commozione",
    "mumbling": "biascicando",
    "nervous": "con nervosismo",
    "offended": "con aria offesa",
    "outraged": "con indignazione",
    "panicked": "in panico",
    "pleading": "implorando",
    "precise": "con precisione",
    "proudly": "con orgoglio",
    "quickly": "al volo",
    "resigned": "con rassegnazione",
    "Roman accent": "con accento romano",
    "sad": "triste",
    "satisfied": "con soddisfazione",
    "shocked": "sotto shock",
    "shouting": "urlando",
    "sighs": "sospirando",
    "sleepy": "con voce assonnata",
    "sly": "con aria furba",
    "smug": "con aria trionfante",
    "sneezes": "starnutendo",
    "softly": "con dolcezza",
    "solemn": "solenne",
    "stern": "con severità",
    "surprised": "con sorpresa",
    "tired": "con voce stanca",
    "touched": "con commozione",
    "warm": "con calore",
    "weakly": "con un filo di voce",
    "whining": "piagnucolando",
    "whispers": "sottovoce",
    "yawning": "sbadigliando",
}

# Come si chiamano nel copione i personaggi scritti in breve nel sorgente.
NOMI = {
    "ZIA": "ZIA SFOGLIATELLA",
    "CORNELIO+ZIA": "CORNELIO E LA ZIA, INSIEME",
    "UGO+ZIA": "UGO E LA ZIA, INSIEME",
    "AMICI": "I CINQUE AMICI, TUTTI INSIEME",
    "PIGNOLO": "IL CLIENTE PIGNOLO",
    "MOGLIE": "LA MOGLIE",
    "PEPPE": "IL SIGNOR PEPPE",
    "CAPPELLO": "L'AMICO COL CAPPELLO",
    "CHIAVI": "L'AMICO CON LE CHIAVI",
}

# Voci ElevenLabs già scelte.
VOCI = {
    "UGO": ("Ugo", "Chris Basetta"),
    "CORNELIO": ("Cornelio", "Antonio Farina"),
    "ZIA": ("Zia Sfogliatella", "Elettra - Mature actress"),
    "RAFFAELE": ("Raffaele", "Raf - Warm, Conversational"),
}

INTESTAZIONE = ("RUB", "TIT", "TIPO", "CHI", "DOVE", "PERCHE", "H", "HT", "HB")
PAROLA = re.compile(r"[0-9A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’][0-9A-Za-zÀ-ÖØ-öø-ÿ]+)*")
RIGA = "═" * LARGHEZZA


class ErroreSorgente(Exception):
    pass


def errore(n, msg):
    raise ErroreSorgente(f"riga {n}: {msg}")


def leggi(src):
    intro, reels = [], []
    cur, in_intro = None, False
    for n, raw in enumerate(src.read_text(encoding="utf-8").splitlines(), 1):
        line = raw.rstrip()
        if line.startswith("#"):
            continue
        if line.startswith("@@ "):
            tag = line[3:].strip()
            in_intro = tag == "INTRO"
            cur = None
            if not in_intro:
                if not re.fullmatch(r"\d\d", tag):
                    errore(n, f"numero di reel non valido: {tag}")
                cur = {"num": tag, "eventi": [], "V": [], "C": [], "riga": n}
                reels.append(cur)
            continue
        if in_intro:
            intro.append(line)
            continue
        if not line.strip():
            continue
        if cur is None:
            errore(n, "testo fuori da un reel")
        m = re.match(r"([A-Z]+):\s?(.*)$", line)
        if not m:
            errore(n, "manca la chiave (L:, S:, T: …)")
        key, val = m.group(1), m.group(2).strip()
        if key in INTESTAZIONE:
            if key in cur:
                errore(n, f"{key} ripetuto")
            cur[key] = val
        elif key == "L":
            parts = [p.strip() for p in val.split("|", 2)]
            if len(parts) != 3 or not parts[0] or not parts[2]:
                errore(n, "la battuta vuole PERSONAGGIO | tono | testo")
            chi, tono, testo = parts
            if tono and tono not in TONI:
                errore(n, f"tono sconosciuto: {tono!r} (aggiungilo a TONI)")
            cur["eventi"].append({"tipo": "L", "chi": chi, "tono": tono,
                                  "testo": testo, "n": n})
        elif key in ("S", "F"):
            sec, sep, desc = val.partition("|")
            try:
                secondi = float(sec.strip().replace(",", "."))
            except ValueError:
                errore(n, "dopo S: o F: vanno i secondi")
            if not sep or not desc.strip():
                errore(n, "manca la descrizione della scena")
            cur["eventi"].append({"tipo": key, "secondi": secondi,
                                  "desc": desc.strip(), "n": n})
        elif key == "T":
            cur["eventi"].append({"tipo": "T", "testo": val, "n": n})
        elif key in ("V", "C"):
            cur[key].append(val)
        else:
            errore(n, f"chiave sconosciuta: {key}")
    return intro, reels


def conta_parole(testo):
    return len(PAROLA.findall(testo))


def calcola(reel):
    """Aggiunge a ogni evento inizio, fine e scritte; restituisce i totali."""
    for k in INTESTAZIONE:
        if k not in reel:
            errore(reel["riga"], f"reel {reel['num']}: manca {k}")
    t, blocchi, numero = ATTACCO, [], 0
    for ev in reel["eventi"]:
        if ev["tipo"] == "T":
            if not blocchi:
                errore(ev["n"], "scritta a schermo prima di ogni battuta")
            blocchi[-1]["scritte"].append(ev["testo"])
            continue
        b = dict(ev, scritte=[], inizio=t)
        if ev["tipo"] == "L":
            numero += 1
            b["codice"] = f"R{reel['num']}-{numero:02d}"
            b["parole"] = conta_parole(ev["testo"])
            b["fine"] = t + b["parole"] / PAROLE_AL_SECONDO
            t = b["fine"] + PAUSA
        else:
            b["fine"] = t + ev["secondi"]
            t = b["fine"]
        blocchi.append(b)
    finali = [i for i, b in enumerate(blocchi) if b["tipo"] == "F"]
    if len(finali) != 1:
        errore(reel["riga"], f"reel {reel['num']}: serve una sola riga F")
    dopo = [b for b in blocchi[finali[0]:] if b["tipo"] == "L"]
    if not any("Dantès" in b["testo"] for b in dopo):
        errore(reel["riga"], f"reel {reel['num']}: il finale non nomina Dantès")
    if blocchi[0]["tipo"] != "L":
        errore(reel["riga"], f"reel {reel['num']}: deve cominciare con una battuta")
    fine = blocchi[-1]["fine"]
    reel.update(blocchi=blocchi, i_finale=finali[0], fine=fine,
                totale=fine + FIRMA,
                parole=sum(b.get("parole", 0) for b in blocchi))
    return reel


def mmss(t):
    s = int(round(t))
    return f"{s // 60}:{s % 60:02d}"


def intervallo(a, b):
    return f"{mmss(a)}-{mmss(b)}"


def circa(sec):
    return int(5 * round(sec / 5))


def a_capo(testo, primo="", resto=None):
    resto = primo if resto is None else resto
    return textwrap.fill(testo, width=LARGHEZZA, initial_indent=primo,
                         subsequent_indent=resto, break_long_words=False,
                         break_on_hyphens=False)


def nome(chi):
    return NOMI.get(chi, chi)


def voce_nota(chi):
    return all(p in VOCI for p in chi.split("+"))


def virgolette(testo):
    """«testo», con le virgolette interne trasformate in “ ”."""
    return "«" + testo.replace("«", "“").replace("»", "”") + "»"


def durata(sec):
    return f" ({sec:g} s)".replace(".", ",") if sec >= 0.05 else ""


def scrivi_blocco(b):
    pad = " " * COLONNA
    out = []
    ora = mmss(b["inizio"]).ljust(COLONNA)
    if b["tipo"] == "L":
        tono = f" ({TONI[b['tono']]})" if b["tono"] else ""
        out.append(ora + f"{b['codice']} · {nome(b['chi'])}{tono}")
        out.append(a_capo(virgolette(b["testo"]), pad))
    else:
        out.append(a_capo(f"Scena{durata(b['secondi'])}: {b['desc']}",
                          ora, pad))
    for s in b["scritte"]:
        out.append(a_capo("A schermo: " + virgolette(s), pad))
    return out


def scrivi_reel(r):
    out = [RIGA, f"REEL {r['num']} · {r['RUB'].upper()}", r["TIT"],
           f"{r['TIPO']} · circa {circa(r['totale'])} secondi · "
           f"{r['parole']} parole", RIGA,
           a_capo(f"Chi c'è: {r['CHI']}"),
           a_capo(f"Dove: {r['DOVE']}"),
           a_capo(f"Perché funziona: {r['PERCHE']}"), ""]
    primo = r["blocchi"][0]
    out += [f"GANCIO · 0:00-{mmss(math.ceil(primo['fine']))}",
            a_capo(f"Si vede: {r['H']}", "  ", "    "),
            a_capo("A schermo: " + virgolette(r["HT"]), "  ", "    "),
            a_capo("Gancio B, da provare: " + virgolette(r["HB"]),
                   "  ", "    "), "",
            "IL VIDEO, SCENA PER SCENA"]
    for i, b in enumerate(r["blocchi"]):
        if i == r["i_finale"]:
            out += ["", f"FINALE CON DANTÈS · "
                        f"{intervallo(b['inizio'], r['totale'])}"]
        elif b["tipo"] == "S" and i > 0:
            out.append("")
        out += scrivi_blocco(b)
    out.append(a_capo(f"Firma{durata(FIRMA)}: logo Dantès Cafè al neon "
                      "con la corona, «Aperti H24 · Frattocchie».",
                      mmss(r["fine"]).ljust(COLONNA), " " * COLONNA))
    if r["V"]:
        out += ["", "È VERO?"] + [a_capo(v) for v in r["V"]]
    if r["C"]:
        out += ["", "DA CONTROLLARE"] + [a_capo(c) for c in r["C"]]
    return out


def indice(reels):
    out = ["INDICE (durata stimata)"]
    for r in reels:
        testa = f"{r['num']}  circa {circa(r['totale'])} s  "
        out.append(a_capo(f"{r['RUB']} · {r['TIT']}", testa,
                          " " * len(testa)))
    return out


def voci():
    out = ["VOCI ELEVENLABS"]
    for chiave in ("UGO", "CORNELIO", "ZIA", "RAFFAELE"):
        chi, voce = VOCI[chiave]
        out.append(f"- {chi}: {voce}")
    out.append(a_capo("- Le comparse: voci da scegliere (l'elenco è in fondo "
                      "al documento).", "", "  "))
    return out


def scrivi_intro(intro, reels):
    out = []
    for line in intro:
        if line.strip() == "{{INDICE}}":
            out += indice(reels)
        elif line.strip() == "{{VOCI}}":
            out += voci()
        elif line.startswith("  - "):
            out.append(a_capo(line[4:], "  - ", "    "))
        elif line.startswith("- "):
            out.append(a_capo(line[2:], "- ", "  "))
        else:
            out.append(a_capo(line) if line else "")
    while out and not out[-1]:
        out.pop()
    return out


def scrivi_fondo(reels):
    out = ["", RIGA, "VOCI NUOVE DA SCEGLIERE", RIGA,
           a_capo("Le comparse non hanno ancora una voce. Per non averne "
                  "troppe se ne possono usare poche, ognuna in più reel: "
                  "un uomo anziano, un uomo adulto, un ragazzo, una donna "
                  "adulta, una ragazza. Ambrogio (milanese) e Camille "
                  "(francese) vogliono l'accento giusto; Emily parla inglese "
                  "e poi romano."), ""]
    for r in reels:
        nuove = []
        for b in r["blocchi"]:
            if b["tipo"] == "L" and not voce_nota(b["chi"]):
                if nome(b["chi"]) not in nuove:
                    nuove.append(nome(b["chi"]))
        if nuove:
            out.append(a_capo(f"Reel {r['num']}: " + ", ".join(nuove),
                              "", "          "))
    controlli = [(r["num"], c) for r in reels for c in r["C"]]
    if controlli:
        out += ["", RIGA, "DA CONTROLLARE, TUTTO INSIEME", RIGA]
        out += [a_capo(f"Reel {num}: {c}", "", "          ")
                for num, c in controlli]
    out += ["", a_capo("(Documento generato da reel/tools/make_copioni.py a "
                       "partire da reel/copioni/copioni-30.src.)")]
    return out


def main():
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else SRC
    dst = Path(sys.argv[2]) if len(sys.argv) > 2 else OUT
    try:
        intro, reels = leggi(src)
        for r in reels:
            calcola(r)
    except ErroreSorgente as e:
        sys.exit(f"Errore nel sorgente {src}: {e}")
    numeri = [r["num"] for r in reels]
    if len(set(numeri)) != len(numeri):
        sys.exit("Errore: ci sono reel con lo stesso numero")
    out = scrivi_intro(intro, reels)
    for r in reels:
        out += ["", ""] + scrivi_reel(r)
    out += scrivi_fondo(reels)
    dst.write_text("\n".join(out) + "\n", encoding="utf-8")

    fuori = 0
    for r in reels:
        segno = ""
        if not DURATA_MIN <= r["totale"] <= DURATA_MAX:
            segno, fuori = "  <-- fuori dai limiti", fuori + 1
        print(f"{r['num']}  {r['totale']:5.1f} s  {r['parole']:3d} parole  "
              f"{r['RUB']} · {r['TIT']}{segno}")
    print(f"Scritto {dst} ({len(reels)} reel, {fuori} fuori da "
          f"{DURATA_MIN}-{DURATA_MAX} s)")


if __name__ == "__main__":
    main()
