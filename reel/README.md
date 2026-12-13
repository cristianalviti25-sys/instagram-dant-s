# Reel IA · Lezioni di bancone H24

I reel animati di Dantès Cafè: Ugo, il gufo barista del turno di notte, insegna a Cornelio, il cornetto legionario, i segreti del bancone. Sono fatti con gli stessi strumenti dei video di MakeItMoney e tutto gira in locale, senza servizi a pagamento.

| File | Cosa contiene |
|---|---|
| [`lezione-01-latte.mp4`](lezione-01-latte.mp4) | **Il reel finito** della Lezione #1, «Come si monta il latte»: 1080 × 1920, 30 fps, 32 secondi, da caricare su Instagram |
| [`lezione-01-copertina.jpg`](lezione-01-copertina.jpg) | La copertina del reel (1080 × 1920): Cornelio nella schiuma con la scritta del gancio |
| [`lezione-01/DIDASCALIA.txt`](lezione-01/DIDASCALIA.txt) | La didascalia da incollare quando lo pubblichi |
| [`lezione-01/`](lezione-01/) | Il progetto del reel: la composizione `index.html` (scena 3D, sottotitoli, logo finale), la voce, la musica, gli effetti, i font e il logo |
| [`tools/`](tools/) | Gli script che fanno la voce, la musica e gli effetti, e quelli che controllano le inquadrature |

Il copione completo è nell'Allegato 1 di [`ROADMAP.md`](../ROADMAP.md).

## Prima di pubblicare

- Attiva l'**etichetta IA** nelle impostazioni avanzate del reel: il video è fatto al computer e va dichiarato.
- Come copertina carica `lezione-01-copertina.jpg` (da «Modifica copertina», prendendola dalla galleria del telefono): Cornelio nella schiuma e la scritta «Stai montando il latte sbagliato», senza sottotitoli.
- Il reel ha già voce, musica ed effetti: non aggiungere un brano di Instagram, coprirebbe la voce.
- Pubblicalo tra le 20:30 e le 21:30 e, subito dopo, dal menu ⋯ del reel scegli **«Rimuovi dalla griglia del profilo»**: resta nella scheda Reels e la pagina principale resta solo per le foto vere, come dice la roadmap.
- Lo stesso file va bene anche per TikTok, YouTube Shorts e i reel di Facebook.

## Come è fatto

- **HyperFrames 0.10.28**, la stessa versione di MakeItMoney: la composizione è una pagina HTML che diventa un MP4.
- **Three.js**: il bancone, la macchina del caffè, Ugo e Cornelio sono costruiti nel codice, senza immagini scaricate.
- **GSAP**: il titolo iniziale, le etichette dei tre passaggi e i sottotitoli che compaiono parola per parola.
- **Kokoro**, sintesi vocale in locale: le voci di Ugo e Cornelio, con la voce di Cornelio alzata di tono. Dalla voce escono anche i tempi delle parole, che muovono i sottotitoli e le bocche.
- **Musica ed effetti**: la musica jazz da bar notturno e quasi tutti gli effetti sono sintetizzati dagli script in `tools/`, quindi non hanno diritti da pagare. I pochi effetti presi da Pixabay sono elencati in `lezione-01/assets/sfx/CREDITS.md`.
- **Font**: Chewy (lo stesso del logo del sito), Outfit, Tilt Neon e Noto Color Emoji, tutti con licenza SIL Open Font License (`lezione-01/assets/fonts/LICENZA.txt`).

## Rifare o modificare il reel

Servono Node.js 22 o più recente, Python 3 con ffmpeg e, per i controlli delle inquadrature, Playwright con Chromium. I comandi partono dalla cartella `reel`.

```bash
cd reel
```

**1. La voce**, solo se cambiano le battute. Le battute sono in `lezione-01/assets/vo/lines.json`. I modelli di Kokoro (`kokoro-v1.0.onnx` e `voices-v1.0.bin`, dalla release «model-files-v1.0» del progetto kokoro-onnx su GitHub) vanno in `~/.cache/hyperframes/tts/models/` e `~/.cache/hyperframes/tts/voices/`.

```bash
pip install kokoro-onnx soundfile numpy scipy
```

```bash
python3 tools/voice_it.py lezione-01
```

```bash
python3 tools/inject_data.py lezione-01 30
```

**2. La musica**, solo se cambia la durata (qui 32,2 secondi). Si abbassa da sola sotto la voce.

```bash
python3 tools/make_cafe_bed.py 32.2 lezione-01/assets/music/base-cafe.wav 96 3 --duck lezione-01/assets/vo/narration.wav
```

**3. Gli effetti sintetizzati**:

```bash
python3 tools/make_sfx.py lezione-01/assets/sfx
```

**4. Il controllo delle inquadrature**: salva i fotogrammi ai secondi indicati e segnala volti tagliati o coperti da scritte.

```bash
node tools/probe.cjs lezione-01 /tmp/prove 3.6 9.2 13.6 22.8 28.9
```

```bash
python3 tools/sheet.py /tmp/prove /tmp/prove/foglio.jpg
```

**5. Il render.** Su un computer con la scheda grafica basta HyperFrames, che fa anche il mix dell'audio:

```bash
cd lezione-01
```

```bash
npx --yes hyperframes@0.10.28 lint
```

```bash
npx --yes hyperframes@0.10.28 render -o ../lezione-01-latte.mp4 -f 30
```

Su un server senza scheda grafica la scena 3D la calcola il processore e il render di HyperFrames dura ore. In quel caso i fotogrammi si fanno con `tools/render_frames.cjs`, che apre la stessa composizione in tre Chromium in parallelo (circa 10 minuti per 32 secondi), l'audio con `tools/mix_audio.py`, che mette voce, musica ed effetti agli stessi tempi e volumi, e alla fine si uniscono portando il volume a -14 LUFS, il livello dei reel:

```bash
node tools/render_frames.cjs lezione-01 /tmp/video.mp4 30 3 16
```

```bash
python3 tools/mix_audio.py lezione-01 /tmp/audio.wav
```

```bash
ffmpeg -i /tmp/video.mp4 -i /tmp/audio.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart lezione-01-latte.mp4
```

Il reel di questa cartella è fatto così: fotogrammi da `render_frames.cjs` e audio dal mix di HyperFrames (-14,5 LUFS).
