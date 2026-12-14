# Logo ufficiale · Dantès Cafè

Il badge del logo 07, con la S piccola al centro della corona. Ha due anelli in neon rosa, con «DANTÈS CAFÈ» sopra e «FRATTOCCHIE · H24» sotto. Al centro c'è la corona reale capovolta, azzurra con le perle ambra. È pronto in tutte le versioni che servono: a colori per Instagram, in bianco e nero per la stampa, con lo sfondo trasparente per calendari, magliette e grafiche.

![Le versioni del logo ufficiale](anteprima.png)

Tutte le versioni sono anche in un unico PDF di 9 pagine A4, [`dantes-logo-ufficiale.pdf`](dantes-logo-ufficiale.pdf), con ogni versione in grande, i file da usare, i colori e le regole d'uso. È il file da mandare a chi deve usare il logo: la tipografia, un grafico, chi stampa le magliette. Anche lì colori piatti, nero e bianco sono vettoriali.

## Quale file usare

| Per cosa | File | Sfondo |
|---|---|---|
| Foto profilo di Instagram | [`instagram/dantes-profilo-instagram-1080.png`](instagram/dantes-profilo-instagram-1080.png) | Ha già il suo sfondo notte |
| Post, storie, copertine dei reel, schermi | [`instagram/dantes-logo-neon-con-sfondo-4096.jpg`](instagram/dantes-logo-neon-con-sfondo-4096.jpg) | Ha già il suo sfondo notte |
| Grafiche, locandine e calendari scuri, video | [`a-colori-trasparente/dantes-logo-neon-trasparente-4096.png`](a-colori-trasparente/dantes-logo-neon-trasparente-4096.png) | Scuro: su uno sfondo chiaro il bagliore si perde |
| Magliette scure, adesivi, gadget, insegne | [`a-colori-trasparente/dantes-logo-colori-piatti`](a-colori-trasparente/), in PDF, SVG o PNG | Scuro: le scritte sono color crema |
| Stampa in bianco e nero, timbri, scontrini, carta intestata, magliette chiare | [`bianco-e-nero/dantes-logo-nero`](bianco-e-nero/), in PDF, SVG o PNG | Chiaro |
| Magliette nere, calendari scuri, vetrofanie | [`bianco-e-nero/dantes-logo-bianco`](bianco-e-nero/), in PDF, SVG o PNG | Scuro |
| Word, email e documenti dove la trasparenza dà problemi | [`bianco-e-nero/dantes-logo-nero-su-bianco-4096.png`](bianco-e-nero/dantes-logo-nero-su-bianco-4096.png) | Ha già il fondo bianco |

Per la foto profilo carica il PNG 1080 così com'è. Instagram lo ritaglia a cerchio, e il badge sta già tutto dentro.

## I formati

- **PDF** (200 × 200 mm, vettoriale): è il file da mandare alla tipografia, a chi stampa le magliette e a chi fa i timbri. Si ingrandisce e si rimpicciolisce senza perdere qualità.
- **SVG** (vettoriale): per Illustrator, Inkscape, Figma, Canva e il sito. Ogni pezzo è un livello con il suo nome (anelli, scritte, stelle, corona, perle, lettera). Le lettere sono già tracciati, quindi non servono i font.
- **PNG 4096 × 4096** con lo sfondo trasparente: per Canva, Photoshop, Word, calendari e prove su magliette. A 300 dpi copre fino a circa 34 cm di lato.
- **JPG 4096 × 4096**: la versione con lo sfondo notte, per post e stampe dove lo sfondo serve.
- **PNG 1080 × 1080**: la foto profilo, alla misura che chiede Instagram.

Il bagliore del neon è fatto con filtri che non tutti i programmi leggono allo stesso modo: per il neon usa i PNG o il JPG. Le versioni a colori piatti e in bianco e nero invece sono solo forme piene, senza effetti. Sono quelle giuste per serigrafia, stampa digitale, plotter da taglio e timbri.

## Da sapere

- **La versione bianca sembra vuota.** Il PDF, l'SVG e il PNG bianchi, aperti su una pagina bianca, sembrano vuoti: è normale, il logo è bianco. Mettili su uno sfondo scuro.
- **Misura minima.** Il cerchio del logo deve misurare almeno 4 cm in stampa e 200 pixel sullo schermo. Più piccolo, le scritte nell'anello non si leggono più. Nella foto profilo di Instagram si riconoscono comunque la corona e i colori.
- **Spazio intorno.** Lascia intorno al cerchio uno spazio vuoto largo almeno quanto la fascia con le scritte.
- **Niente modifiche.** Non deformarlo e non aggiungere ombre o contorni. Se serve un altro colore, prendi la versione nera o bianca e ricolorala tutta.
- **Colori in stampa.** I file sono in RGB, i colori dello schermo. La tipografia li converte in CMYK, e in stampa il rosa e l'azzurro neon escono un po' meno accesi. Per magliette e insegne chiedi una prova.
- **Serigrafia.** Ogni colore è un telaio da pagare, quindi a un colore (nero o bianco) costa meno. I colori piatti sono sei: per quelli conviene la stampa digitale (DTF o DTG).

## I colori

| Colore | HEX | RGB | Dove |
|---|---|---|---|
| Rosa neon | `#FF4DB8` | 255 77 184 | Anelli |
| Azzurro neon | `#45E6FF` | 69 230 255 | Corona |
| Ambra | `#FFB547` | 255 181 71 | Stelle e perle |
| Crema | `#FFF6EC` | 255 246 236 | Scritte |
| Rosa tenue | `#F3A6D3` | 243 166 211 | Bordo della S |
| Bianco | `#FFFFFF` | 255 255 255 | La S |
| Notte | `#1E1726` → `#0B0810` | 30 23 38 → 11 8 16 | Lo sfondo, dal centro ai bordi |

## Font

La S è la «s» di Chewy, la stessa della scritta «Dantès» del sito. Le scritte nell'anello sono in Outfit ExtraBold. Tutti e due hanno la licenza SIL Open Font License 1.1, che ne permette l'uso anche commerciale, logo compreso (`../logo/sorgente/font/LICENZA.txt`). Nei file le lettere sono già tracciati, quindi non serve installarli.

## Rigenerare i file

Servono Python 3 e Node.js con Playwright. I comandi partono da `logo/sorgente`.

```bash
cd logo/sorgente
```

```bash
pip install fonttools brotli uharfbuzz skia-pathops
```

```bash
python genera_ufficiale.py
```

```bash
node render_ufficiale.cjs
```

```bash
node pdf_ufficiale.cjs
```

Il primo comando scrive gli SVG, il secondo i PNG, il JPG, i PDF delle singole versioni e l'anteprima, il terzo il PDF con tutte le versioni. La lettera al centro si cambia in `LETTERA`, all'inizio di `genera_ufficiale.py`. Il disegno è lo stesso del logo 07 in `logo/`: corona, anelli, scritte e S vengono da `genera_logo.py`.
