# Logo · Dantès Cafè

La corona capovolta con la S al centro, in otto stili. Quattro corone, tutte al contrario come nella foto: la corona da giullare della foto, una corona reale a cinque punte, una corona che cola in gocce di caffè e una corona semplice a tre punte. I dettagli sono in stile Dantès: il neon rosa e il marrone caffè del sito, il bianco con il contorno rosa della scritta «Dantès Cafè», più l'azzurro e l'ambra del reel.

![Gli otto loghi](anteprima.png)

Dal 07 è nato il logo ufficiale: lo stesso badge, con la corona e le perle bianche e solo «H24» in basso. Le versioni pronte all'uso, per Instagram, per la stampa e con lo sfondo trasparente, sono in [`logo-ufficiale/`](../logo-ufficiale/).

| File | Cosa contiene |
|---|---|
| [`png/`](png/) | Gli otto loghi in PNG 2048 × 2048, pronti da caricare |
| [`svg/`](svg/) | Gli stessi loghi in vettoriale, con le lettere già convertite in tracciati: si vedono uguali ovunque, anche senza i font |
| [`anteprima.png`](anteprima.png) | Tutti e otto affiancati |
| [`anteprima-cerchio.png`](anteprima-cerchio.png) | Come appaiono nel cerchio di Instagram, alle misure reali, con il tema chiaro e con quello scuro |
| [`sorgente/`](sorgente/) | Gli script che disegnano le corone e i loghi |

## Gli otto stili

| # | Stile | Corona | Dettagli |
|---|---|---|---|
| 01 | Neon | Quella della foto (giullare) | Contorni in neon rosa, S in neon azzurro |
| 02 | Classico Dantès | Quella della foto | Marrone caffè con il bordo neon rosa, come la cupola del logo del sito; la «s» bianca con il contorno rosa è quella di «Dantès» |
| 03 | Neon ambra | A tre punte | Doppio neon, ambra fuori e rosa dentro, pallini rosa sulle punte, S rosa |
| 04 | Goccia di caffè | Che cola in gocce | Corpo color espresso, fascia color crema, riflessi sulle gocce, bordo neon rosa e la «s» di Dantès |
| 05 | Oro | Reale a cinque punte | Oro con smalto viola scuro, perle, un rubino, due acquamarine e la S in neon rosa |
| 06 | Insegna H24 | A tre punte | Insegna su un muro di mattoni con la cornice neon azzurra, le viti agli angoli e la scritta «APERTI H24» |
| 07 | Badge | Reale a cinque punte | Due anelli neon rosa con «DANTÈS CAFÈ» sopra e «FRATTOCCHIE · H24» sotto, stelle ambra, corona azzurra con perle ambra |
| 08 | Timbro per la stampa | Quella della foto | Un solo colore, marrone su crema, con la «s» ritagliata: per timbri, bicchieri, sacchetti e adesivi |

- La corona della foto è ridisegnata da zero misurando la sagoma, quindi non porta con sé la filigrana dell'immagine originale.
- La «s» minuscola di Chewy è la stessa della scritta «Dantès» del sito; negli stili neon la S è in Tilt Neon. Nel badge le scritte sono in Outfit.
- Per Instagram e per il web usa i PNG. Per la stampa usa gli SVG, che restano nitidi a qualsiasi misura; l'08 è pensato apposta per la stampa a un colore.

## Rigenerare i loghi

Servono Python 3 e Node.js con Playwright. I comandi partono da `logo/sorgente`.

```bash
cd logo/sorgente
```

```bash
pip install fonttools brotli uharfbuzz skia-pathops
```

```bash
python genera_logo.py
```

```bash
node render_logo.cjs
```

Il primo comando scrive gli SVG in `svg/`, il secondo i PNG in `png/` e le due anteprime. Per rifarne solo alcuni basta scrivere l'inizio del nome, per esempio `python genera_logo.py 02 05` e `node render_logo.cjs 02 05`.

Le corone sono in `corone.py`, gli stili in `genera_logo.py`, gli strumenti di disegno (forme, contorni, testo su arco) in `geometria.py`. La grandezza della S si cambia in un punto solo, `SCALA_S` all'inizio di `genera_logo.py`: 1.0 era la prima versione, ora è 0.45, cioè meno della metà, uguale in tutti gli otto loghi.

I font Chewy, Outfit e Tilt Neon sono distribuiti con la licenza SIL Open Font License 1.1 (`sorgente/font/LICENZA.txt`).
