"""Scarica le voci generate su ElevenLabs e dà a ogni file il codice della battuta.

Uso, dalla cartella reel/:
    PYTHONDONTWRITEBYTECODE=1 python3 -I tools/scarica_voci.py <reel> <cartella_di_arrivo> <stato.json> [stato.json ...]

stato.json è il risultato di creative_get_flow_run_status (il connettore ElevenLabs lo salva
in un file quando è lungo). Ogni generazione finita viene riconosciuta dal suo testo, confrontato
con le battute di quel reel in copioni/voci-elevenlabs.json, e salvata come <codice>-<personaggio>-<versione>.mp3
(per esempio R29-03-ugo-a.mp3). I file già scaricati non si riscaricano: si passano ogni volta
tutti i file di stato, così le versioni restano nell'ordine giusto.
Si scarica dal link di riserva su storage.googleapis.com, che la rete di questa macchina permette.
"""
import json
import subprocess
import sys
from pathlib import Path

REEL_DIR = Path(__file__).resolve().parent.parent
BATTUTE = REEL_DIR / "copioni" / "voci-elevenlabs.json"


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    reel, arrivo, stati = sys.argv[1], Path(sys.argv[2]), sys.argv[3:]
    arrivo.mkdir(parents=True, exist_ok=True)
    per_prompt = {}
    for b in json.loads(BATTUTE.read_text(encoding="utf-8")):
        if b["reel"] == reel:
            per_prompt.setdefault(b["prompt"], []).append(b)

    gen, link = {}, {}
    for p in stati:
        d = json.loads(Path(p).read_text(encoding="utf-8"))
        for g in d.get("generations", []):
            gen[g["id"]] = g
        for g in d.get("generation_links", []):
            link[g["generation_id"]] = g

    # versione a, b, … nell'ordine in cui sono state create
    finite = sorted((g for g in gen.values() if g.get("status") == "completed"),
                    key=lambda g: g.get("created_at_unix_ms", 0))
    contatore, fatti = {}, []
    for g in finite:
        battute = per_prompt.get(g.get("prompt"))
        if not battute:
            print(f"? testo non trovato tra le battute: {g.get('prompt')!r}")
            continue
        b = battute[0]
        chiave = (b["codice"], b["chi"])
        versione = "abcd"[contatore.get(chiave, 0)]
        contatore[chiave] = contatore.get(chiave, 0) + 1
        nome = f"{b['codice']}-{b['chi'].lower()}-{versione}.mp3"
        dest = arrivo / nome
        if dest.exists():
            continue
        url = (link.get(g["id"]) or {}).get("fallback_download_url")
        if not url:
            print(f"? manca il link di {nome}")
            continue
        subprocess.run(["curl", "-sS", "--fail", "--retry", "2", "-o", str(dest), url], check=True)
        fatti.append(f"{nome}  {g.get('duration_secs', 0):.2f} s")
    print("\n".join(fatti) or "niente di nuovo")


if __name__ == "__main__":
    main()
