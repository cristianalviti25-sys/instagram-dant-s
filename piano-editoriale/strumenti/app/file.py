"""Prepara i file per l'app: copie leggere dei video, miniature, ig/files.json e l'elenco da caricare.
Uso (dalla radice): python3 piano-editoriale/strumenti/app/file.py <files.json attuale dell'app> <cartella di calendario.py>
Scrive tutto in .plancia-tmp/ (da cancellare prima del commit) e stampa cosa caricare e cosa togliere.
Se il totale supera 250 MiB: per le settimane già uscite rifare i reel a 720p (crf 27, circa 5 MB) nello stesso percorso."""
import json, os, subprocess, sys, glob
from PIL import Image
old = json.load(open(sys.argv[1])); new = {}; pub = []; T = ".plancia-tmp"; os.makedirs(T, exist_ok=True)
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
for f in sorted(glob.glob(sys.argv[2] + "/*.json")):
    d0 = json.load(open(f)); json.dump(d0, open(f"{T}/{d0['id']}.json", "w"), ensure_ascii=False)
    for d in d0["days"]:
        for it in d["items"]:
            for p in it.get("files", []):
                b = os.path.getsize(p); video = p.endswith((".mp4", ".mov"))
                if p in old and (video or old[p]["b"] == b): new[p] = old[p]; continue
                n, x = os.path.splitext(os.path.basename(p)); src = p; g = f"ig/{d['date']}/"
                t = f"{T}/{d['date']}-t-{n}.jpg"
                if video:
                    # copia leggera: l'app tiene al massimo 256 MiB in tutto (gli originali restano nel repo)
                    src = f"{T}/{d['date']}-{n}.mp4"
                    ff("-i", p, "-c:v", "libx264", "-preset", "medium", "-crf", "18" if x == ".mov" else "22", "-maxrate", "3500k", "-bufsize", "12M",
                       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", src)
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
print("gruppi:", [len(g) for g in gr], "\nda togliere:", json.dumps(sorted(u(old) - u(new))), "\nprima", len(old), "adesso", len(new))

print("totale MiB:", round(sum(e["b"] for e in new.values()) / 1048576))
