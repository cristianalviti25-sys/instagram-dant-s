# Reel IA · Lezioni di bancone H24

I reel animati di Dantès Cafè: Ugo, il gufo barista del turno di notte, insegna a Cornelio, il cornetto legionario, i segreti del bancone. Sono fatti con gli stessi strumenti dei video di MakeItMoney e tutto gira in locale, senza servizi a pagamento.

| File | Cosa contiene |
|---|---|
| [`lezione-01-latte.mp4`](lezione-01-latte.mp4) | **Il reel finito** della Lezione #1, «Come si monta il latte»: 1080 × 1920, 30 fps, 32 secondi, da caricare su Instagram |
| [`lezione-01-copertina.jpg`](lezione-01-copertina.jpg) | La copertina del reel (1080 × 1920): Cornelio nella schiuma con la scritta del gancio |
| [`lezione-01/DIDASCALIA.txt`](lezione-01/DIDASCALIA.txt) | La didascalia da incollare quando lo pubblichi |
| [`lezione-01/COPIONE-ELEVENLABS.txt`](lezione-01/COPIONE-ELEVENLABS.txt) | Il copione per rifare le voci di Ugo e Cornelio su ElevenLabs: le 8 battute con il tono e la durata di ognuna |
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
- **Piper**, sintesi vocale in locale, con la voce italiana «Riccardo» (`it_IT-riccardo-x_low`): è addestrata da zero solo su parlato italiano (audiolibri letti da un italiano), quindi ha il ritmo e l'intonazione dell'italiano e non l'accento di una voce straniera. Ogni frase è stata scelta tra dieci prese, come in sala di doppiaggio: intonazione giusta (le domande salgono sull'accento, come si dice a Roma), voce più pulita, durata adatta. Ugo parla con la voce così com'è; Cornelio è la stessa voce più alta e più veloce, con il timbro conservato (Rubber Band), così suona come un'altra persona e non come un effetto. Il modello lavora a 16 kHz: sopra gli 8 kHz si ricostruisce piano l'ottava mancante, poi c'è un trattamento leggero da doppiaggio (equalizzazione, de-esser, compressione, una stanza piccola). Il modello dà anche i tempi esatti di ogni suono, che muovono i sottotitoli e le bocche. Crediti della voce in `lezione-01/assets/vo/CREDITS.md`.
- **Mappa dei tempi**: l'animazione 3D, gli stacchi e gli effetti sono costruiti sulla prima registrazione della voce (`lezione-01/assets/vo/timing-ref.json`). Quando la voce cambia, `tools/inject_data.py` ricalcola la mappa tra i tempi nuovi e quelli di allora: una curva morbida che passa per le parole a cui reagisce l'animazione, senza mai farla andare più lenta del 72% o più veloce del 145%, e con i cambi di velocità più netti sugli stacchi, dove non si vedono. Così tutto resta a tempo senza ritoccare l'animazione.
- **Musica ed effetti**: la musica jazz da bar notturno e quasi tutti gli effetti sono sintetizzati dagli script in `tools/`, quindi non hanno diritti da pagare. I pochi effetti presi da Pixabay sono elencati in `lezione-01/assets/sfx/CREDITS.md`.
- **Font**: Chewy (lo stesso del logo del sito), Outfit, Tilt Neon e Noto Color Emoji, tutti con licenza SIL Open Font License (`lezione-01/assets/fonts/LICENZA.txt`).

## Rifare o modificare il reel

Servono Node.js 22 o più recente, Python 3 con ffmpeg e, per i controlli delle inquadrature, Playwright con Chromium. I comandi partono dalla cartella `reel`.

```bash
cd reel
```

**1. La voce**, solo se cambiano le battute o la voce. Le battute sono in `lezione-01/assets/vo/lines.json`: `text` è il sottotitolo, `say` quello che si dice quando è diverso (una `|` lo divide in pezzi detti uno alla volta, con una pausa in mezzo), `fix` corregge la pronuncia (per esempio l'accento di «È»: `"e "` diventa `"ˈɛ "`), `seed` sceglie la presa di ogni frase (lo stesso numero dà sempre la stessa presa: se una frase non convince, si prova un altro numero), `at` è il secondo in cui parte la battuta. La voce di Riccardo la scarica lo script la prima volta in `~/.cache/hyperframes/tts/piper/`, dalla release «tts-models» del progetto sherpa-onnx su GitHub, che raccoglie le voci di Piper. Chi preferisce Kokoro può rimettere `"engine": "kokoro"` e `"voice": "im_nicola"` nel `CAST` di `tools/voice_it.py` (servono anche `kokoro-onnx` e i suoi modelli in `~/.cache/hyperframes/tts/`).

```bash
pip install piper-tts onnx onnxruntime soundfile numpy scipy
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

Su un server senza scheda grafica la scena 3D la calcola il processore e il render di HyperFrames dura ore. In quel caso i fotogrammi si fanno con `tools/render_frames.cjs`, che apre la stessa composizione in tre Chromium in parallelo (circa 10 minuti per 32 secondi), e l'audio con `tools/mix_audio.py`, che mette voce, musica ed effetti agli stessi tempi e volumi (abbassato di 1,6 dB esce a -14,5 LUFS, il livello dei reel). Poi un limitatore tiene i picchi sotto -1,5 dB e si uniscono:

```bash
node tools/render_frames.cjs lezione-01 /tmp/video.mp4 30 3 16
```

```bash
python3 tools/mix_audio.py lezione-01 /tmp/audio.wav -1.6
```

```bash
ffmpeg -i /tmp/audio.wav -af alimiter=limit=0.84:attack=5:release=60:level=false:latency=true -ar 48000 -c:a aac -b:a 192k /tmp/audio.m4a
```

```bash
ffmpeg -i /tmp/video.mp4 -i /tmp/audio.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart lezione-01-latte.mp4
```

Il reel di questa cartella è fatto così: fotogrammi da `render_frames.cjs` e audio da `mix_audio.py` con il limitatore (-14,5 LUFS).
