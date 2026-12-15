# Reel IA · Lezioni di bancone H24

I reel animati di Dantès Cafè: Ugo, il gufo barista del turno di notte, insegna a Cornelio, il cornetto legionario, i segreti del bancone. Sono fatti con gli stessi strumenti dei video di MakeItMoney. Le voci sono generate su ElevenLabs; tutto il resto gira in locale, senza servizi a pagamento.

| File | Cosa contiene |
|---|---|
| [`lezione-01-latte.mp4`](lezione-01-latte.mp4) | **Il reel finito** della Lezione #1, «Come si monta il latte»: 1080 × 1920, 30 fps, 38 secondi, da caricare su Instagram |
| [`lezione-01-copertina.jpg`](lezione-01-copertina.jpg) | La copertina del reel (1080 × 1920): Cornelio nella schiuma con la scritta del gancio |
| [`lezione-01/DIDASCALIA.txt`](lezione-01/DIDASCALIA.txt) | La didascalia da incollare quando lo pubblichi |
| [`lezione-01/COPIONE-ELEVENLABS.txt`](lezione-01/COPIONE-ELEVENLABS.txt) | Il copione per rifare le voci di Ugo e Cornelio su ElevenLabs: le 8 battute con il tono e la durata di ognuna |
| [`COPIONI-02-10.txt`](COPIONI-02-10.txt) | I copioni dei prossimi 9 reel (idee 2-10 della roadmap): Lezioni #2-#5 e Tipi da bar #1-#5, con le battute da registrare su ElevenLabs |
| [`lezione-01/`](lezione-01/) | Il progetto del reel: la composizione `index.html` (scena 3D, sottotitoli, logo finale), la voce, la musica, gli effetti, i font e il logo |
| [`tools/`](tools/) | Gli script che fanno la voce, la musica e gli effetti, e quelli che controllano le inquadrature |

Il copione completo è nell'Allegato 1 di [`ROADMAP.md`](../ROADMAP.md).

## Versione 2: i 30 copioni con persone vere

Dopo i reel 2-10 i copioni sono stati riscritti: 30 reel da circa 50-60 secondi, con Ugo e Cornelio interpretati da persone vere, un filo logico (problema, tentativo sbagliato, trucco, prova, battuta finale), un gancio nei primi 2 secondi e Dantès nominato alla fine. Si approvano uno per uno; per ogni reel approvato si fanno le voci con ElevenLabs e poi il video.

| File | Cosa contiene |
|---|---|
| [`COPIONI-30-REEL.txt`](COPIONI-30-REEL.txt) | I 30 copioni da approvare: gancio, scene e battute con i tempi stimati, scritte a schermo, finale con Dantès, «È vero?» e cose da controllare |
| [`copioni/copioni-30.src`](copioni/copioni-30.src) | Il sorgente dei copioni: si modifica questo, non il .txt |
| [`copioni/anteprima-grafica/`](copioni/anteprima-grafica/) | L'anteprima della grafica nello stile dell'immagine di riferimento (titolo del gancio, passaggi del trucco, sottotitoli, firma) e la pagina HTML che la disegna |
| [`copioni/VOCI-ELEVENLABS.txt`](copioni/VOCI-ELEVENLABS.txt) | Le 389 battute pronte per ElevenLabs, reel per reel (prima il 29 e il 30): voce, tono tra parentesi quadre, testo e caratteri da spendere |
| [`copioni/voci-elevenlabs.json`](copioni/voci-elevenlabs.json) | Le stesse battute con i `voice_id`, per generarle in automatico |

Per rigenerare il documento dopo una modifica al sorgente:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 tools/make_copioni.py
```

Il programma calcola i tempi con 2,35 parole al secondo (la velocità misurata sulle voci ElevenLabs dei reel 2-10), 0,3 secondi tra una battuta e l'altra e 3 secondi di firma, e avvisa se un reel esce da 45-62 secondi. Si ferma con un errore se trova un tono che non sa tradurre per ElevenLabs o un reel che alla fine non nomina Dantès.

Per rifare le battute per ElevenLabs dopo una modifica al sorgente:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 tools/voci_elevenlabs.py
```

- **Voci (modello Eleven v4):** Ugo è «Chris Basetta - Deep, Low and Engaging», la variante col timbro più vicino alle voci della versione 1. Cornelio è «Antonio Farina», la Zia è «Elettra - Mature actress», Raffaele è «Raf - Warm, Conversational». Le voci delle comparse sono ancora da scegliere.
- **Costo:** Eleven v4 conta un credito per carattere, tag compresi, per ogni versione generata. Tutte le 389 battute fanno 21.861 caratteri.
- **Licenza:** le voci fatte con il piano gratuito di ElevenLabs non si possono usare per scopi commerciali, nemmeno dopo il passaggio a un piano a pagamento. I reel sono pubblicità del bar, quindi le voci vanno generate quando un piano a pagamento è già attivo (dallo Starter in su).

Per scaricare le voci generate nel flow di ElevenLabs, con il codice della battuta nel nome del file (per esempio `R29-03-ugo-a.mp3`):

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -I tools/scarica_voci.py 29 <cartella_di_arrivo> <stato.json> [stato.json ...]
```

### Reel di prova · 29 · Il cappuccino con l'albero

| File | Cosa contiene |
|---|---|
| [`prova-29-cappuccino-albero.mp4`](prova-29-cappuccino-albero.mp4) | **La prova del reel 29** (1080 × 1920, 30 fps, 62 secondi), con la scritta «PROVA». **Non si può pubblicare** |
| [`prova-29/`](prova-29/) | Il progetto: `index.html` (titoli, sottotitoli, firma), `reel.js` (inquadrature, lucine, nuvola di cacao, starnuto), voci, musica, effetti e immagini |

- **Che cos'è:** un'animatica. Le scene sono foto ferme con movimenti di camera; le gag (le lucine addosso a Cornelio, la mascherina gigante, la nuvola di cacao, le corna da renna e il naso rosso, lo starnuto) sono disegnate sopra. Nel reel vero al posto delle foto ci saranno clip girate al bar o generate.
- **Voci:** ElevenLabs, Eleven v4, piano gratuito. Quasi tutte le battute hanno due versioni: ho preso la prima, tranne lo starnuto della Zia (la seconda è più chiara). «Cornè» e «Zia, sei diventata una renna» ne hanno una sola, perché il piano gratuito ha fermato la seconda.
- **Immagini:** ElevenLabs, Seedream 4.5 (9:16, 2K), piano gratuito: la foto di gruppo di Ugo, Cornelio e la Zia, le mani col colino e la mascherina, il cappuccino con l'albero visto dall'alto. Il cacao sulla faccia della Zia e di Ugo è aggiunto alla foto di gruppo con `tools/cacao_volti.py`.
- **Musica:** la base jazz di `tools/make_cafe_bed.py` con i sonagli di Natale di `tools/make_sonagli.py`, tutte e due fatte da zero.
- **Perché non si può pubblicare:** ElevenLabs non permette l'uso commerciale di voci e immagini fatte con il piano gratuito, nemmeno dopo il passaggio a un piano a pagamento.
- **Cosa manca:** le altre 6 scene (Cornelio incastrato nell'albero, Ugo con il cappuccino, Cornelio con la mascherina gigante, la Zia piena di cacao, Ugo col cacao in faccia, la Zia che pizzica la guancia a Cornelio). Sono pronte nel flow ElevenLabs «Dantès · Reel 29 · Natale», ma il piano gratuito ha un limite giornaliero di immagini.

Come i reel 2-10, `prova-29/assets/` collega il kit comune di `shared/` (`fonts`, `kit`, `logo`, `sfx`, `vendor`); il logo neon della firma è `shared/logo/dantes-logo-neon.png`.

Per rifare il video dopo una modifica (dalla cartella `reel/`). Le voci, con i tempi delle pause in `prova-29/assets/vo/lines.json`:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 tools/voice_files.py prova-29
```

La musica (62 secondi, 100 bpm), prima la base e poi i sonagli:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 tools/make_cafe_bed.py 62.0 /tmp/base-29.wav 100 29 --duck prova-29/assets/vo/narration.wav
```

```bash
PYTHONDONTWRITEBYTECODE=1 python3 tools/make_sonagli.py /tmp/base-29.wav prova-29/assets/music/base-natale.wav 100 --duck prova-29/assets/vo/narration.wav
```

I tempi di testi ed effetti, il render e il mix finale:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 tools/inject_reel.py prova-29 30
```

```bash
node tools/render_frames.cjs prova-29 /tmp/prova-29-video.mp4 30 3 20
```

```bash
tools/finish_reel.sh prova-29 /tmp/prova-29-video.mp4 prova-29-cappuccino-albero.mp4
```

## I reel 2-10

Stesso stile della Lezione #1, con le voci ElevenLabs caricate nello zip `Dantes Reel 2-10 Audio.zip`. Ogni reel ha l'MP4 finito (1080 × 1920, 30 fps, circa -15 LUFS), la copertina senza sottotitoli e la didascalia nella sua cartella.

| Reel | Video | Copertina | Didascalia |
|---|---|---|---|
| Lezione #2 · L'espresso | [`lezione-02-espresso.mp4`](lezione-02-espresso.mp4) | [jpg](lezione-02-copertina.jpg) | [`lezione-02/DIDASCALIA.txt`](lezione-02/DIDASCALIA.txt) |
| Lezione #3 · Cappuccino o latte macchiato | [`lezione-03-cappuccino.mp4`](lezione-03-cappuccino.mp4) | [jpg](lezione-03-copertina.jpg) | [`lezione-03/DIDASCALIA.txt`](lezione-03/DIDASCALIA.txt) |
| Lezione #4 · La tazzina calda | [`lezione-04-tazzina-calda.mp4`](lezione-04-tazzina-calda.mp4) | [jpg](lezione-04-copertina.jpg) | [`lezione-04/DIDASCALIA.txt`](lezione-04/DIDASCALIA.txt) |
| Lezione #5 · Il bombolone | [`lezione-05-bombolone.mp4`](lezione-05-bombolone.mp4) | [jpg](lezione-05-copertina.jpg) | [`lezione-05/DIDASCALIA.txt`](lezione-05/DIDASCALIA.txt) |
| Tipi da bar #1 · Il pignolo | [`tipi-01-macchiato-al-vetro.mp4`](tipi-01-macchiato-al-vetro.mp4) | [jpg](tipi-01-copertina.jpg) | [`tipi-01/DIDASCALIA.txt`](tipi-01/DIDASCALIA.txt) |
| Tipi da bar #2 · Il cappuccino alle 22 | [`tipi-02-cappuccino-alle-22.mp4`](tipi-02-cappuccino-alle-22.mp4) | [jpg](tipi-02-copertina.jpg) | [`tipi-02/DIDASCALIA.txt`](tipi-02/DIDASCALIA.txt) |
| Tipi da bar #3 · Il cliente delle 3 di notte | [`tipi-03-cliente-delle-3.mp4`](tipi-03-cliente-delle-3.mp4) | [jpg](tipi-03-copertina.jpg) | [`tipi-03/DIDASCALIA.txt`](tipi-03/DIDASCALIA.txt) |
| Tipi da bar #4 · Offro io! | [`tipi-04-offro-io.mp4`](tipi-04-offro-io.mp4) | [jpg](tipi-04-copertina.jpg) | [`tipi-04/DIDASCALIA.txt`](tipi-04/DIDASCALIA.txt) |
| Tipi da bar #5 · L'aperitivo di gruppo | [`tipi-05-aperitivo.mp4`](tipi-05-aperitivo.mp4) | [jpg](tipi-05-copertina.jpg) | [`tipi-05/DIDASCALIA.txt`](tipi-05/DIDASCALIA.txt) |

**Il kit comune** è in `shared/` e ogni cartella lo collega con dei link in `assets/` (`vendor`, `fonts`, `logo`, `sfx`, `kit`):
- `shared/kit/engine.js`: il bancone, la macchina, Ugo, Cornelio, il riccio del turno di notte, la Zia Sfogliatella, tazze, bicchieri, particelle e inquadrature;
- `shared/kit/overlay.js` e `base.css`: titolo iniziale, etichette, sottotitoli parola per parola e logo finale;
- in ogni reel: `spec.json` (testi, etichette, effetti sonori), `reel.js` (quando entrano e escono i testi) e `scene.js` (la regia 3D). I tempi si scrivono legati alle parole (per esempio `"pagato"` o `["T04-09$", 0.5]`), così se cambia una voce tutto resta a tempo.

**Per rifare un reel** (dalla cartella `reel`, qui `tipi-04` con fine a 25,1 secondi):

```bash
python3 tools/make_index.py tipi-04
```

```bash
python3 tools/make_cafe_bed.py 25.1 tipi-04/assets/music/base-cafe.wav 108 53 --duck tipi-04/assets/vo/narration.wav
```

```bash
python3 tools/inject_reel.py tipi-04 30
```

```bash
node tools/render_frames.cjs tipi-04 /tmp/video.mp4 30 3 18
```

```bash
tools/finish_reel.sh tipi-04 /tmp/video.mp4 tipi-04-offro-io.mp4
```

`make_index.py` scrive la composizione da `spec.json`, `make_cafe_bed.py` fa la musica (durata, file, battiti al minuto, variante) e la abbassa sotto la voce, `inject_reel.py` mette nella pagina i tempi delle parole e le bocche, `finish_reel.sh` mixa voce, musica ed effetti, passa il limitatore e unisce audio e video. `tools/emoji_subset.py` rifà il font delle emoji con quelle usate nei reel.

## Prima di pubblicare

- Controlla che il piano ElevenLabs sia **a pagamento** (dallo Starter in su). Il piano gratuito non permette l'uso commerciale delle voci, e questo reel fa pubblicità al bar.
- Attiva l'**etichetta IA** nelle impostazioni avanzate del reel: il video è fatto al computer e va dichiarato.
- Come copertina carica `lezione-01-copertina.jpg` (da «Modifica copertina», prendendola dalla galleria del telefono): Cornelio nella schiuma e la scritta «Stai montando il latte sbagliato», senza sottotitoli.
- Il reel ha già voce, musica ed effetti: non aggiungere un brano di Instagram, coprirebbe la voce.
- Pubblicalo tra le 20:30 e le 21:30 e, subito dopo, dal menu ⋯ del reel scegli **«Rimuovi dalla griglia del profilo»**: resta nella scheda Reels e la pagina principale resta solo per le foto vere, come dice la roadmap.
- Lo stesso file va bene anche per TikTok, YouTube Shorts e i reel di Facebook.

## Come è fatto

- **HyperFrames 0.10.28**, la stessa versione di MakeItMoney: la composizione è una pagina HTML che diventa un MP4.
- **Three.js**: il bancone, la macchina del caffè, Ugo e Cornelio sono costruiti nel codice, senza immagini scaricate.
- **GSAP**: il titolo iniziale, le etichette dei tre passaggi e i sottotitoli che compaiono parola per parola.
- **ElevenLabs** (modello Eleven v4) per le voci: Ugo è «Chris Basetta», Cornelio è «Antonio Farina». Ogni battuta è un file. `tools/voice_files.py`:
  - taglia i silenzi all'inizio e alla fine di ogni file e porta le battute allo stesso volume;
  - aggiunge un trattamento leggero da doppiaggio: equalizzazione, de-esser, compressione, una stanza piccola;
  - sulla prima battuta di Cornelio mette l'effetto «soffocato nella schiuma»;
  - mette le battute una dopo l'altra con le pause di prima.

  I tempi di ogni parola, che muovono i sottotitoli, li trova in locale il riconoscimento vocale Parakeet (`tools/align_words.py`). Le bocche seguono il volume della voce. Le voci di prima, fatte in locale con Piper, si possono ancora rifare con `tools/voice_it.py`. Crediti delle voci in `lezione-01/assets/vo/CREDITS.md`.
- **Mappa dei tempi**: l'animazione 3D, gli stacchi e gli effetti sono costruiti sulla prima registrazione della voce (`lezione-01/assets/vo/timing-ref.json`). Quando la voce cambia, `tools/inject_data.py` ricalcola la mappa tra i tempi nuovi e quelli di allora: una curva morbida che passa per le parole a cui reagisce l'animazione, senza mai farla andare più lenta del 72% o più veloce del 145%, e con i cambi di velocità più netti sugli stacchi, dove non si vedono. Così tutto resta a tempo senza ritoccare l'animazione. Se la voce nuova è più lunga, si allunga anche il video. È il caso delle voci ElevenLabs: 38,3 secondi invece di 32,2. La durata è `end` in `lezione-01/assets/vo/timing.json`, e `inject_data.py` la scrive nella composizione e nella musica.
- **Musica ed effetti**: la musica jazz da bar notturno e quasi tutti gli effetti sono sintetizzati dagli script in `tools/`, quindi non hanno diritti da pagare. I pochi effetti presi da Pixabay sono elencati in `lezione-01/assets/sfx/CREDITS.md`.
- **Font**: Chewy (lo stesso del logo del sito), Outfit, Tilt Neon e Noto Color Emoji, tutti con licenza SIL Open Font License (`lezione-01/assets/fonts/LICENZA.txt`).

## Rifare o modificare il reel

Servono Node.js 22 o più recente, Python 3 con ffmpeg e, per i controlli delle inquadrature, Playwright con Chromium. I comandi partono dalla cartella `reel`.

```bash
cd reel
```

**1. La voce**, solo se cambiano le battute o la voce.

Le battute sono in `lezione-01/assets/vo/lines.json`:
- `text` è il sottotitolo;
- `fx` è l'effetto: `muffled` per la voce soffocata nella schiuma;
- `gap` è la pausa dopo la battuta, in secondi.

I file di ElevenLabs vanno in `lezione-01/assets/vo/elevenlabs/`, uno per battuta, con il nome `L01-cornelio.mp3`, `L02-ugo.mp3` e così via. Il copione per rifarli è `lezione-01/COPIONE-ELEVENLABS.txt`.

Prima si trovano i tempi delle parole con Parakeet. È il modello `sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8` della release «asr-models» di sherpa-onnx su GitHub, da scaricare e scompattare una volta: il suo percorso prende il posto di `<cartella-del-modello>`.

```bash
pip install sherpa-onnx soundfile numpy scipy
```

```bash
cd lezione-01/assets/vo/elevenlabs && python3 ../../../../tools/align_words.py <cartella-del-modello> words.json L0*.mp3 && cd ../../../..
```

Lo script scrive anche cosa ha sentito: se le parole di una battuta non sono tante quante quelle del sottotitolo, `voice_files.py` si ferma e lo dice. Poi si monta la voce e si rimettono a tempo animazione e sottotitoli:

```bash
python3 tools/voice_files.py lezione-01
```

```bash
python3 tools/inject_data.py lezione-01 30
```

Con Piper, in locale, al posto di `voice_files.py` si usa `python3 tools/voice_it.py lezione-01`, che legge anche i campi `say`, `fix` e `seed` di `lines.json` (`pip install piper-tts onnx onnxruntime`). La voce «Riccardo» la scarica lo script la prima volta in `~/.cache/hyperframes/tts/piper/`.

**2. La musica**, solo se cambia la durata (qui 38,3 secondi: è `end` in `lezione-01/assets/vo/timing.json`). Si abbassa da sola sotto la voce.

```bash
python3 tools/make_cafe_bed.py 38.3 lezione-01/assets/music/base-cafe.wav 96 3 --duck lezione-01/assets/vo/narration.wav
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
