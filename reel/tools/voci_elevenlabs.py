"""Prepara le battute dei 30 copioni per ElevenLabs (versione 2).

Legge copioni/copioni-30.src con lo stesso lettore di make_copioni.py e scrive:
- copioni/VOCI-ELEVENLABS.txt: le battute reel per reel, pronte da incollare
  (voce, tono tra parentesi quadre, testo) con i caratteri da spendere;
- copioni/voci-elevenlabs.json: le stesse battute per la generazione automatica.

Uso, dalla cartella reel/:
    PYTHONDONTWRITEBYTECODE=1 python3 tools/voci_elevenlabs.py [29 30 01 ...]
Senza numeri prende tutti i reel, nell'ordine di uscita (29 e 30 per primi).
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_copioni import SRC, calcola, leggi  # noqa: E402

REEL_DIR = Path(__file__).resolve().parent.parent
OUT_TXT = REEL_DIR / "copioni" / "VOCI-ELEVENLABS.txt"
OUT_JSON = REEL_DIR / "copioni" / "voci-elevenlabs.json"

MODELLO = "eleven_v4"

# voice_id presi dalla libreria ElevenLabs (creative_list_voices).
# Per Ugo ci sono tre varianti di «Chris Basetta»: «Deep, Low and Engaging»
# (in italiano «Profonda») è quella col timbro più vicino alle battute della versione 1.
VOCI = {
    "UGO": ("Chris Basetta - Deep, Low and Engaging", "g1X9mrbeBlMAWtcs2Dfp"),
    "CORNELIO": ("Antonio Farina - Expressive and Warm", "uScy1bXtKz8vPzfdFsFw"),
    "ZIA": ("Elettra - Mature actress", "G0q9AYE8QsarSbMtaIEu"),
    "RAFFAELE": ("Raf - Warm, Conversational", "6HCIm4JAL5AF0sSi7qZd"),
}

# Toni del sorgente che su Eleven v4 rendono meglio scritti in un altro modo.
TAG = {
    "Roman accent": "strong Roman accent",
    "Milanese accent": "strong Milanese accent",
    "French accent": "strong French accent",
    "English": "",          # la battuta è già in inglese
}

# Finali alternativi, da generare insieme al reel (vedi le righe C del sorgente).
ALTERNATIVE = {
    "29": [("UGO", "", "Il cappuccino con l'albero ve lo facciamo noi da Dantès, per tutte le feste.")],
}

ORDINE = ["29", "30"] + [f"{n:02d}" for n in range(1, 29)]


def prompt(tono, testo):
    tag = TAG.get(tono, tono)
    return f"[{tag}] {testo}" if tag else testo


def battute(reel):
    righe, numero = [], 0
    for b in reel["blocchi"]:
        if b["tipo"] != "L":
            continue
        numero += 1
        righe.append((f"R{reel['num']}-{numero:02d}", b["chi"], b["tono"], b["testo"]))
    for i, (chi, tono, testo) in enumerate(ALTERNATIVE.get(reel["num"], []), 1):
        righe.append((f"R{reel['num']}-ALT{i}", chi, tono, testo))
    out = []
    for codice, chi, tono, testo in righe:
        # «CORNELIO+ZIA» vuol dire tutti e due insieme: una generazione per voce.
        for parte in chi.split("+"):
            voce, voice_id = VOCI.get(parte, ("da scegliere", None))
            out.append({"codice": codice, "chi": parte, "voce": voce, "voice_id": voice_id,
                        "insieme": chi if "+" in chi else None,
                        "prompt": prompt(tono, testo)})
    return out


def main():
    _, reels = leggi(SRC)
    per_num = {r["num"]: calcola(r) for r in reels}
    scelti = sys.argv[1:] or [n for n in ORDINE if n in per_num]
    tutti, testo = [], []
    totale = 0
    for num in scelti:
        r = per_num[num]
        righe = battute(r)
        car = sum(len(x["prompt"]) for x in righe)
        totale += car
        senza = sorted({x["chi"] for x in righe if not x["voice_id"]})
        testo += [f"REEL {num} · {r['RUB']} · {r['TIT']}",
                  f"{len(righe)} battute · {car} caratteri"
                  + (f" · voci da scegliere: {', '.join(senza)}" if senza else ""),
                  ""]
        for x in righe:
            insieme = f" (insieme: {x['insieme']})" if x["insieme"] else ""
            testo += [f"{x['codice']}  {x['chi'].title()} · {x['voce']}{insieme}", x["prompt"], ""]
        testo.append("")
        for x in righe:
            tutti.append(dict(x, reel=num, modello=MODELLO))
    intro = [
        "BATTUTE PER ELEVENLABS · VERSIONE 2",
        f"Modello {MODELLO}. Una generazione per battuta; il tono è il tag tra parentesi quadre.",
        f"Totale: {len(tutti)} battute, {totale} caratteri"
        " (Eleven v4 conta un credito per carattere, per ogni versione generata).",
        "File generato da tools/voci_elevenlabs.py: si modifica copioni/copioni-30.src.",
        "", "",
    ]
    OUT_TXT.write_text("\n".join(intro + testo).rstrip() + "\n", encoding="utf-8")
    OUT_JSON.write_text(json.dumps(tutti, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for num in scelti:
        righe = [x for x in tutti if x["reel"] == num]
        print(f"{num}  {len(righe):3d} battute  {sum(len(x['prompt']) for x in righe):5d} caratteri")
    print(f"totale {len(tutti)} battute, {totale} caratteri")


if __name__ == "__main__":
    main()
