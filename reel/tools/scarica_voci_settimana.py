"""Scarica le voci dei reel 22-28 generate su ElevenLabs.

Uso: python3 -I tools/scarica_voci_settimana.py <reel> <stato.json> [...]
Per un altra settimana: SETTIMANA=settimana-29-04 davanti al comando.
Riconosce ogni generazione dal testo (prompt) confrontato con settimana-22-28/voci.json
e la salva in settimana-22-28/voci/<reel>/<codice>-<personaggio>.mp3.
"""
import json, subprocess, sys
from pathlib import Path
import os
DIR = Path(__file__).resolve().parent.parent / os.environ.get("SETTIMANA", "settimana-22-28")
reel, stati = sys.argv[1], sys.argv[2:]
per_prompt = {b["prompt"]: b for b in json.loads((DIR / "voci.json").read_text()) if b["reel"] == reel}
arrivo = DIR / "voci" / reel
arrivo.mkdir(parents=True, exist_ok=True)
gen, link = {}, {}
for p in stati:
    d = json.loads(Path(p).read_text())
    for g in d.get("generations", []): gen[g["id"]] = g
    for g in d.get("generation_links", []): link[g["generation_id"]] = g
stati_g = {}
for g in gen.values():
    stati_g[g.get("status")] = stati_g.get(g.get("status"), 0) + 1
    if g.get("status") != "completed": continue
    b = per_prompt.get(g.get("prompt"))
    if not b: print("? testo non trovato:", g.get("prompt")); continue
    dest = arrivo / f"{b['codice']}-{b['chi'].lower()}.mp3"
    if dest.exists(): continue
    url = (link.get(g["id"]) or {}).get("fallback_download_url")
    subprocess.run(["curl", "-sS", "--fail", "--retry", "2", "-o", str(dest), url], check=True)
print(stati_g, "file:", len(list(arrivo.glob("*.mp3"))), "su", len(per_prompt))
