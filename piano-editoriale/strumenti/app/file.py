"""Prepara i file per l'app: copie leggere dei video, miniature, ig/files.json e l'elenco da caricare.
Uso (dalla radice): python3 piano-editoriale/strumenti/app/file.py <files.json attuale dell'app> <cartella di calendario.py> <primo lunedì da tenere, es. 2026-12-28>
Scrive tutto in .plancia-tmp/ (da cancellare prima del commit) e stampa cosa caricare e cosa togliere.
Le miniature t-* restano: servono alle storie in evidenza. Le settimane prima di quel lunedì restano nel calendario ma senza foto né video. Massima qualità: file originali.
Limiti dell'app: 32 MiB a file, 256 MiB in tutto. Un reel già ricodificato in .plancia-tmp non viene rifatto
(se il totale non ci sta, prepararlo prima lì con preset slower, crf 17-19)."""
import json, os, subprocess, sys, glob
from PIL import Image
old = json.load(open(sys.argv[1])); new = {}; pub = []; T = ".plancia-tmp"; os.makedirs(T, exist_ok=True)
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
for f in sorted(glob.glob(sys.argv[2] + "/*.json")):
    d0 = json.load(open(f))
    if d0["from"] < sys.argv[3]:
        for d in d0["days"]:
            for it in d["items"]: it.pop("files", None); it.pop("phone", None)
    json.dump(d0, open(f"{T}/{d0['id']}.json", "w"), ensure_ascii=False)
    for d in d0["days"]:
        for it in d["items"]:
            for p in it.get("files", []):
                b = os.path.getsize(p); video = p.endswith((".mp4", ".mov"))
                if p in old and old[p]["b"] == b: new[p] = old[p]; continue
                n, x = os.path.splitext(os.path.basename(p)); src = p; g = f"ig/{d['date']}/"
                t = f"{T}/{d['date']}-t-{n}.jpg"
                if video:
                    if x == ".mov" or b > 32 * 1048576 or os.path.exists(f"{T}/{d['date']}-{n}.mp4"): src = f"{T}/{d['date']}-{n}.mp4"
                    if src != p and not os.path.exists(src):
                        ff("-i", p, *(["-c", "copy"] if x == ".mov" else ["-c:v", "libx264", "-preset", "slower", "-tune", "animation", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "copy"]), "-movflags", "+faststart", src)
                    x = ".mp4"; ff("-ss", "1", "-i", src, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4", t)
                else:
                    i = Image.open(p).convert("RGB"); i.thumbnail((240, 320)); i.save(t, quality=78)
                e = {"p": f"{g}{n}{x}", "t": f"{g}t-{n}.jpg", "b": os.path.getsize(src)}; new[p] = e
                pub += [{"as": e["p"], "path": os.path.abspath(src)}, {"as": e["t"], "path": os.path.abspath(t)}]
json.dump(new, open(T + "/files.json", "w"), ensure_ascii=False)
u = lambda m: {x for e in m.values() for x in (e["p"], e["t"])}
pub.append({"as": "ig/files.json", "path": os.path.abspath(T + "/files.json")})
# gruppi da caricare in una chiamata: al massimo 60 MiB
gr, cur, tot = [], [], 0
for q in sorted(pub, key=lambda q: q["as"] == "ig/files.json"):
    b = os.path.getsize(q["path"])
    if cur and tot + b > 60 * 1048576: gr.append(cur); cur, tot = [], 0
    cur.append(q); tot += b
gr.append(cur); json.dump(gr, open(T + "/carica.json", "w"))
print("gruppi:", [len(g) for g in gr], "\nda togliere:", json.dumps(sorted(x for x in u(old) - u(new) if "/t-" not in x)), "\nprima", len(old), "adesso", len(new))

print("totale MiB:", round(sum(e["b"] for e in new.values()) / 1048576))
