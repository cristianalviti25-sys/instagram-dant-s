# Instagram · Dantès Cafè

Materiale per il profilo Instagram di Dantès Cafè, i bar e cornetterie aperti H24 a Frattocchie (Via Appia Nuova e Via Nettunense).

| File | Cosa contiene |
|---|---|
| [`ROADMAP.md`](ROADMAP.md) | La roadmap operativa dalla A alla Z: da dove iniziare, cosa pubblicare, quando e come |
| [`ROADMAP.txt`](ROADMAP.txt) | La versione corta, solo i passaggi pratici: foto, video, reel, storie, clienti e pubblicità |
| [`logo-ufficiale/`](logo-ufficiale/) | Il logo ufficiale, il badge con la S nella corona bianca e «H24»: a colori per Instagram, in bianco e nero per la stampa e con lo sfondo trasparente per calendari, magliette e grafiche. Quale file usare e per cosa è scritto in [`logo-ufficiale/README.md`](logo-ufficiale/README.md) |
| [`logo-ufficiale/instagram/dantes-profilo-instagram-1080.png`](logo-ufficiale/instagram/dantes-profilo-instagram-1080.png) | La foto profilo di Instagram con il logo ufficiale (1080 × 1080) |
| [`logo-ufficiale/anteprima.png`](logo-ufficiale/anteprima.png) | Tutte le versioni del logo ufficiale affiancate |
| [`logo-ufficiale/dantes-logo-ufficiale.pdf`](logo-ufficiale/dantes-logo-ufficiale.pdf) | Tutto il logo ufficiale in un PDF di 9 pagine A4: le versioni, i file da usare, i colori e le regole d'uso |
| [`immagine-profilo/dantes-cafe-profilo-1080.png`](immagine-profilo/dantes-cafe-profilo-1080.png) | La prima immagine profilo, con la sola scritta «Dantès Cafè» (1080 × 1080) |
| [`immagine-profilo/dantes-cafe-profilo.svg`](immagine-profilo/dantes-cafe-profilo.svg) | La stessa immagine in vettoriale, con il testo già convertito in tracciati |
| [`immagine-profilo/anteprima-cerchio.png`](immagine-profilo/anteprima-cerchio.png) | Come appare nel cerchio di Instagram, alle misure reali |
| [`immagine-profilo/sorgente/`](immagine-profilo/sorgente/) | Lo script che genera l'immagine con il font del logo del sito (Chewy) |
| [`logo/`](logo/) | Le prove del logo con la corona capovolta e la S al centro, in otto stili (dal 07 è nato il logo ufficiale): PNG 2048 × 2048, SVG e le istruzioni per rifarli ([`logo/README.md`](logo/README.md)) |
| [`logo/anteprima.png`](logo/anteprima.png) | Gli otto loghi affiancati |
| [`reel/lezione-01-latte.mp4`](reel/lezione-01-latte.mp4) | Il primo reel IA, Lezione #1 «Come si monta il latte», con Ugo e Cornelio: pronto da pubblicare |
| [`reel/lezione-01-copertina.jpg`](reel/lezione-01-copertina.jpg) | La copertina del reel |
| [`reel/lezione-01/DIDASCALIA.txt`](reel/lezione-01/DIDASCALIA.txt) | La didascalia del reel, da incollare quando lo pubblichi |
| [`reel/`](reel/) | Il progetto del reel e gli script per voce, musica ed effetti, con le istruzioni per rifarlo ([`reel/README.md`](reel/README.md)) |

## Rigenerare l'immagine profilo

Servono Python 3 e Node.js con Playwright.

```bash
cd immagine-profilo/sorgente
```

```bash
pip install fonttools brotli uharfbuzz
```

```bash
python genera_profilo.py font/chewy-latin.woff2 ../dantes-cafe-profilo.svg
```

```bash
node render-profilo.cjs ../dantes-cafe-profilo.svg ../dantes-cafe-profilo-1080.png ../anteprima-cerchio.png
```

Il font Chewy è distribuito con la licenza SIL Open Font License 1.1 (`immagine-profilo/sorgente/font/LICENZA.txt`), come sul sito.
