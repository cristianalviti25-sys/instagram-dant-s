// Il logo ufficiale in un solo PDF A4, logo-ufficiale/dantes-logo-ufficiale.pdf:
//   1     copertina
//   2     tutte le versioni su una pagina, con i formati del kit
//   3–7   ogni versione in grande, con gli usi e i file da prendere dal kit
//   8–9   i colori e le regole d'uso
// Colori piatti, nero e bianco sono gli SVG del kit messi dentro la pagina, quindi restano vettoriali:
// dal PDF si possono anche ritagliare per la stampa. Il neon e la versione con lo sfondo hanno i bagliori,
// che in un PDF non restano vettoriali: sono immagini da 2048 px, circa 300 dpi alla misura più grande.
// Uso (dalla cartella logo/sorgente/, dopo genera_ufficiale.py): node pdf_ufficiale.cjs
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

const UFF = path.resolve(__dirname, '..', '..', 'logo-ufficiale');
const USCITA = path.join(UFF, 'dantes-logo-ufficiale.pdf');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dantes-pdf-'));
const FONT = 'file://' + path.join(__dirname, 'font', 'outfit-latin.woff2');
const tmp = nome => 'file://' + path.join(TMP, nome);

// Misure del disegno (in unità dell'SVG, lato 1024), come in genera_ufficiale.py:
const LATO = 1024;
const BORDO_CERCHIO = 452 + 12 / 2;   // raggio dell'anello esterno più metà del suo tratto
const FASCIA = 452 - 350;             // la fascia con le scritte, tra i due anelli

// ------------------------------------------------------------------ pezzi grafici
// Un logo vettoriale del kit dentro la pagina. Senza <title> e senza id, perché lo stesso SVG torna più volte.
function vettoriale(nome, mm, descrizione) {
  return fs.readFileSync(path.join(UFF, nome), 'utf8')
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/ id="[^"]*"/g, '')
    .replace('<svg ', `<svg role="img" aria-label="${descrizione}" style="display:block;width:${mm}mm;height:${mm}mm" `);
}

// La scacchiera che indica lo sfondo trasparente: un solo tracciato, così resta vettoriale e leggera.
function scacchiera(lato, quadretto, chiaro, scuro) {
  const n = Math.ceil(lato / quadretto);
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if ((r + c) % 2) d += `M${c * quadretto} ${r * quadretto}h${quadretto}v${quadretto}h-${quadretto}z`;
    }
  }
  return `<svg class="fondo" viewBox="0 0 ${lato} ${lato}" aria-hidden="true">` +
    `<rect width="${lato}" height="${lato}" fill="${chiaro}"/><path d="${d}" fill="${scuro}"/></svg>`;
}
const FONDI = {
  scuro: lato => scacchiera(lato, lato > 100 ? 6 : 4, '#16121B', '#201A28'),
  chiaro: lato => scacchiera(lato, lato > 100 ? 6 : 4, '#FFFFFF', '#ECE9EF'),
  bianco: () => '',
};

// Il quadro con il logo al centro, sul suo sfondo. `logo` è una funzione della misura in mm.
function quadro(lato, fondo, logo, margine = lato * 0.07) {
  const bordo = fondo === 'bianco' ? ' bordato' : '';
  return `<div class="quadro${bordo}" style="width:${lato}mm;height:${lato}mm">${FONDI[fondo](lato)}` +
    `<div class="logo" style="left:${margine}mm;top:${margine}mm">${logo(lato - 2 * margine)}</div></div>`;
}

const LOGHI = {
  neon: mm => `<img src="${tmp('neon.png')}" style="width:${mm}mm;height:${mm}mm" alt="Il logo al neon con lo sfondo trasparente">`,
  piatti: mm => vettoriale('a-colori-trasparente/dantes-logo-colori-piatti.svg', mm, 'Il logo a colori piatti'),
  nero: mm => vettoriale('bianco-e-nero/dantes-logo-nero.svg', mm, 'Il logo nero'),
  bianco: mm => vettoriale('bianco-e-nero/dantes-logo-bianco.svg', mm, 'Il logo bianco'),
};

const piede = n => `<footer class="piede"><span>Dantès Cafè · logo ufficiale</span><span>${n}</span></footer>`;
const testata = (occhiello, titolo, attacco) =>
  `<p class="occhiello">${occhiello}</p><h1>${titolo}</h1><p class="attacco">${attacco}</p>`;

// ------------------------------------------------------------------ le pagine
const copertina = `<section class="pagina copertina">
  <p class="occhiello">Dantès Cafè · Frattocchie</p>
  <img class="logo-copertina" src="${tmp('neon.png')}" alt="Il logo ufficiale di Dantès Cafè al neon">
  <div class="titolo-copertina">
    <h1>Logo ufficiale</h1>
    <p>Tutte le versioni del logo, con i colori e le regole per usarlo</p>
    <p class="data">Dicembre 2026</p>
  </div>
</section>`;

const TESSERE = [
  ['Instagram', 'Foto profilo, post e storie', 3, lato => `<div class="quadro instagram" style="width:${lato}mm;height:${lato}mm">` +
    `<img class="tondo" src="${tmp('con-sfondo.jpg')}" style="width:${lato * 0.82}mm;height:${lato * 0.82}mm" alt="La foto profilo di Instagram, ritagliata a cerchio"></div>`],
  ['Neon', 'Grafiche e calendari scuri, video', 4, lato => quadro(lato, 'scuro', LOGHI.neon)],
  ['Colori piatti', 'Magliette scure, adesivi, gadget', 5, lato => quadro(lato, 'scuro', LOGHI.piatti)],
  ['Nero', 'Stampa in bianco e nero, timbri', 6, lato => quadro(lato, 'chiaro', LOGHI.nero)],
  ['Bianco', 'Magliette nere, vetrofanie', 7, lato => quadro(lato, 'scuro', LOGHI.bianco)],
  ['Nero su bianco', 'Word, email e documenti', 6, lato => quadro(lato, 'bianco', LOGHI.nero)],
];
const FORMATI = [
  ['PDF vettoriale, 20 × 20 cm', 'Il file da dare a tipografia, serigrafia e timbrificio: si stampa nitido a qualsiasi misura.'],
  ['SVG vettoriale', 'Per Canva, Illustrator e Figma. Ogni pezzo del logo è su un livello con il suo nome.'],
  ['PNG 4096 × 4096, sfondo trasparente', 'Per grafiche, calendari e prove su magliette. A 300 dpi copre circa 34 cm.'],
  ['JPG 4096 e PNG 1080, con lo sfondo', 'Per la foto profilo di Instagram, i post, le storie e gli schermi.'],
];
const insieme = `<section class="pagina">
  ${testata('Il kit', 'Tutte le versioni', 'Lo stesso logo in sei versioni, ognuna per un uso. Nelle pagine che seguono le trovi in grande, con i file da usare.')}
  <div class="griglia">${TESSERE.map(([nome, uso, pagina, disegno]) => `<figure class="tessera">${disegno(56)}
    <figcaption><b>${nome}</b><span>${uso}</span><span class="pag">pagina ${pagina}</span></figcaption></figure>`).join('')}</div>
  <p class="etichetta sezione">I formati</p>
  <div class="formati">${FORMATI.map(([t, d]) => `<div><b>${t}</b><p>${d}</p></div>`).join('')}</div>
  ${piede(2)}
</section>`;

function versione({ n, occhiello, titolo, attacco, pannello, uso, nota, file }) {
  return `<section class="pagina">
  ${testata(occhiello, titolo, attacco)}
  ${pannello}
  <div class="info">
    <div><p class="etichetta">Usalo per</p><ul class="usi">${uso.map(u => `<li>${u}</li>`).join('')}</ul>${nota ? `<p class="nota">${nota}</p>` : ''}</div>
    <div><p class="etichetta">File nel kit</p><ul class="file">${file.map(([f, d]) => `<li><b>${f}</b><span>${d}</span></li>`).join('')}</ul></div>
  </div>
  ${piede(n)}
</section>`;
}

const pannelloInstagram = `<div class="quadro instagram pannello-instagram" style="width:174mm;height:174mm">
  <figure><img class="tondo" src="${tmp('con-sfondo.jpg')}" style="width:96mm;height:96mm" alt="La foto profilo, ritagliata a cerchio come su Instagram">
    <figcaption>La foto profilo: Instagram la ritaglia così</figcaption></figure>
  <figure><img src="${tmp('con-sfondo.jpg')}" style="width:58mm;height:58mm;border-radius:1.5mm" alt="La versione quadrata con lo sfondo">
    <figcaption>Post, storie e copertine dei reel</figcaption></figure>
</div>`;

const VERSIONI = [
  {
    n: 3, occhiello: 'Instagram e digitale', titolo: 'A colori, con lo sfondo',
    attacco: 'La versione al neon con lo sfondo notte. Instagram ritaglia la foto profilo a cerchio, e il badge ci sta tutto dentro.',
    pannello: pannelloInstagram,
    uso: ['La foto profilo di Instagram', 'Post, storie e copertine dei reel', 'Schermi, menù digitali e video'],
    file: [['dantes-profilo-instagram-1080.png', 'La foto profilo, 1080 × 1080 · cartella instagram'],
      ['dantes-logo-neon-con-sfondo-4096.jpg', 'JPG 4096 × 4096 · cartella instagram'],
      ['dantes-logo-neon-con-sfondo.svg', 'Vettoriale · cartella instagram']],
  },
  {
    n: 4, occhiello: 'A colori · sfondo trasparente', titolo: 'Neon',
    attacco: 'Con i bagliori e senza sfondo: si appoggia su qualsiasi fondo scuro.',
    pannello: quadro(174, 'scuro', LOGHI.neon),
    uso: ['Grafiche e locandine scure', 'Calendari con il fondo scuro', 'Video e reel'],
    nota: 'Su un fondo chiaro il bagliore si perde: lì usa la versione nera. Non tutti i programmi leggono il bagliore dall’SVG: per questa versione usa il PNG.',
    file: [['dantes-logo-neon-trasparente-4096.png', 'PNG 4096 × 4096 trasparente · cartella a-colori-trasparente'],
      ['dantes-logo-neon-trasparente.svg', 'Vettoriale · cartella a-colori-trasparente']],
  },
  {
    n: 5, occhiello: 'A colori · sfondo trasparente', titolo: 'Colori piatti',
    attacco: 'Gli stessi colori del neon, pieni e senza bagliori: solo forme, come le vogliono tipografie e serigrafie.',
    pannello: quadro(174, 'scuro', LOGHI.piatti),
    uso: ['Magliette e felpe scure', 'Adesivi e gadget', 'Insegne e stampe a colori su fondo scuro'],
    nota: 'Le scritte sono color crema: questa versione va solo su fondi scuri.',
    file: [['dantes-logo-colori-piatti.pdf', 'Vettoriale, 20 × 20 cm · cartella a-colori-trasparente'],
      ['dantes-logo-colori-piatti.svg', 'Vettoriale · cartella a-colori-trasparente'],
      ['dantes-logo-colori-piatti-4096.png', 'PNG 4096 × 4096 trasparente · cartella a-colori-trasparente']],
  },
  {
    n: 6, occhiello: 'Bianco e nero · sfondo trasparente', titolo: 'Nero',
    attacco: 'Un colore solo e nessuno sfondo: per la stampa in bianco e nero e per tutti i fondi chiari.',
    pannello: quadro(174, 'chiaro', LOGHI.nero),
    uso: ['Scontrini, carta intestata, volantini', 'Timbri e incisioni', 'Magliette, tazze e bicchieri chiari'],
    nota: 'Per Word, email e documenti c’è anche la versione con il fondo bianco già messo.',
    file: [['dantes-logo-nero.pdf', 'Vettoriale, 20 × 20 cm · cartella bianco-e-nero'],
      ['dantes-logo-nero.svg', 'Vettoriale · cartella bianco-e-nero'],
      ['dantes-logo-nero-4096.png', 'PNG 4096 × 4096 trasparente · cartella bianco-e-nero'],
      ['dantes-logo-nero-su-bianco-4096.png', 'PNG 4096 × 4096 con il fondo bianco · cartella bianco-e-nero']],
  },
  {
    n: 7, occhiello: 'Bianco e nero · sfondo trasparente', titolo: 'Bianco',
    attacco: 'Un colore solo, bianco, senza sfondo: per stampare su fondi scuri.',
    pannello: quadro(174, 'scuro', LOGHI.bianco),
    uso: ['Magliette e felpe nere', 'Calendari e grafiche scure', 'Vetrofanie sulle vetrine'],
    nota: 'Aperto su una pagina bianca sembra vuoto: è normale, il logo è bianco.',
    file: [['dantes-logo-bianco.pdf', 'Vettoriale, 20 × 20 cm · cartella bianco-e-nero'],
      ['dantes-logo-bianco.svg', 'Vettoriale · cartella bianco-e-nero'],
      ['dantes-logo-bianco-4096.png', 'PNG 4096 × 4096 trasparente · cartella bianco-e-nero']],
  },
];

const COLORI = [
  ['Rosa neon', 'Gli anelli', '#FF4DB8', '255 77 184'],
  ['Azzurro neon', 'La corona', '#45E6FF', '69 230 255'],
  ['Ambra', 'Le stelle e le perle', '#FFB547', '255 181 71'],
  ['Crema', 'Le scritte', '#FFF6EC', '255 246 236'],
  ['Rosa tenue', 'Il bordo della S', '#F3A6D3', '243 166 211'],
  ['Bianco', 'La S', '#FFFFFF', '255 255 255'],
  ['Notte', 'Lo sfondo: il primo al centro, il secondo ai bordi', '#1E1726<br>#0B0810', '30 23 38<br>11 8 16', 'linear-gradient(90deg, #1E1726, #0B0810)'],
];
const colori = `<section class="pagina">
  ${testata('Colori', 'I colori del logo', 'I codici per ritrovare gli stessi colori in Canva, nei programmi di grafica e in tipografia.')}
  <div class="colori">
    <div class="riga intestazione"><span></span><span>Colore</span><span>HEX</span><span>RGB</span></div>
    ${COLORI.map(([nome, dove, hex, rgb, sfondo]) => `<div class="riga">
      <div class="campione" style="background:${sfondo || hex}"></div>
      <div><b>${nome}</b><span>${dove}</span></div><div class="codice">${hex}</div><div class="codice">${rgb}</div></div>`).join('')}
  </div>
  <p class="riquadro">Sono colori RGB, quelli dello schermo. In tipografia vengono convertiti in CMYK, e in stampa il rosa e l’azzurro neon escono un po’ meno accesi: per magliette e insegne chiedi una prova di stampa.</p>
  ${piede(8)}
</section>`;

// La misura minima stampata a grandezza vera: il cerchio misura 4 cm se la pagina si stampa al 100%.
const MINIMO = 40;                                   // mm, diametro del cerchio
const svgMinimo = MINIMO * LATO / (2 * BORDO_CERCHIO);
const vuotoMinimo = svgMinimo * (LATO / 2 - BORDO_CERCHIO) / LATO;
// Lo spazio di rispetto: intorno al cerchio, largo quanto la fascia con le scritte.
const SVG_RISPETTO = 50;
const cerchioR = SVG_RISPETTO * 2 * BORDO_CERCHIO / LATO;
const fasciaR = SVG_RISPETTO * FASCIA / LATO;
const cornice = cerchioR + 2 * fasciaR;
const spostaR = fasciaR - SVG_RISPETTO * (LATO / 2 - BORDO_CERCHIO) / LATO;
const regole = `<section class="pagina">
  ${testata('Regole d’uso', 'Come usarlo bene', 'Poche regole, perché il logo si riconosca sempre uguale, su Instagram come su una maglietta.')}
  <div class="viste">
    <figure>
      <div class="vista"><div class="minimo">${LOGHI.nero(svgMinimo)}
        <div class="quota" style="margin-left:${vuotoMinimo}mm;width:${MINIMO}mm"></div><b class="quota-testo">4 cm</b></div></div>
      <figcaption><b>Misura minima</b>In stampa il cerchio deve misurare almeno 4 cm, sullo schermo almeno 200 pixel: più piccolo, le scritte nell’anello non si leggono. Qui è a 4 cm esatti, se stampi la pagina al 100%.</figcaption>
    </figure>
    <figure>
      <div class="vista"><div class="rispetto" style="width:${cornice}mm;height:${cornice}mm">
        <div class="tondo-bianco" style="left:${fasciaR}mm;top:${fasciaR}mm;width:${cerchioR}mm;height:${cerchioR}mm"></div>
        <div class="logo" style="left:${spostaR}mm;top:${spostaR}mm">${LOGHI.nero(SVG_RISPETTO)}</div></div></div>
      <figcaption><b>Spazio intorno</b>Intorno al cerchio lascia uno spazio vuoto largo almeno quanto la fascia con le scritte: è la zona rosa.</figcaption>
    </figure>
  </div>
  <div class="regole">
    <div><b>Niente modifiche</b><p>Non deformarlo, non ruotarlo e non aggiungere ombre, contorni o effetti. Se serve un altro colore, prendi la versione nera e ricolorala tutta.</p></div>
    <div><b>Lo sfondo giusto</b><p>Neon, colori piatti e bianco vanno su fondi scuri. Il nero va su fondi chiari.</p></div>
    <div><b>Serigrafia</b><p>Ogni colore è un telaio da pagare: a un colore, nero o bianco, costa meno. Per i sei colori piatti conviene la stampa digitale (DTF o DTG).</p></div>
    <div><b>I font</b><p>Le scritte sono in Outfit ExtraBold e la S è la «s» di Chewy, come nella scritta «Dantès» del sito. Nei file sono già forme: non serve installare niente.</p></div>
  </div>
  ${piede(9)}
</section>`;

const STILE = `
@font-face { font-family: Outfit; src: url('${FONT}') format('woff2'); font-weight: 100 900; }
@page { size: 210mm 297mm; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: Outfit, sans-serif; color: #1F1A24; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.pagina { width: 210mm; height: 297mm; padding: 18mm 18mm 0; position: relative; overflow: hidden; break-after: page; background: #FFFFFF; }
.pagina:last-child { break-after: auto; }
.occhiello { margin: 0; font-size: 8.5pt; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: #B5176E; }
h1 { margin: 2mm 0 0; font-size: 26pt; font-weight: 800; line-height: 1.1; letter-spacing: -.01em; }
.attacco { margin: 3mm 0 0; max-width: 158mm; font-size: 11.5pt; line-height: 1.45; color: #5E5666; }
.etichetta { margin: 0 0 1.8mm; font-size: 8.5pt; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #776E80; }
.piede { position: absolute; left: 18mm; right: 18mm; bottom: 10mm; display: flex; justify-content: space-between; font-size: 8pt; color: #776E80; }

.quadro { position: relative; overflow: hidden; border-radius: 3mm; margin-top: 8mm; }
.quadro.bordato { border: .3mm solid #E2DEE6; }
.quadro .fondo { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.quadro .logo, .rispetto .logo { position: absolute; }
.quadro img { display: block; }
.instagram { background: #F5F2F7; display: flex; align-items: center; justify-content: center; }
.tondo { border-radius: 50%; }

.copertina { padding: 18mm; color: #FFF6EC; background: radial-gradient(circle at 50% 40%, #1E1726 0, #120D18 45%, #0B0810 85%); }
.copertina .occhiello { color: #F3A6D3; }
.logo-copertina { position: absolute; left: 25mm; top: 46mm; width: 160mm; height: 160mm; }
.titolo-copertina { position: absolute; left: 18mm; right: 18mm; bottom: 24mm; }
.copertina h1 { font-size: 44pt; color: #FFF6EC; }
.titolo-copertina p { margin: 3mm 0 0; font-size: 13pt; line-height: 1.4; color: #C9BFD3; }
.titolo-copertina .data { margin-top: 8mm; font-size: 9pt; color: #8E8398; letter-spacing: .08em; }

.griglia { display: grid; grid-template-columns: repeat(3, 56mm); gap: 7mm 3mm; margin-top: 8mm; }
.tessera { margin: 0; }
.tessera .quadro { margin-top: 0; border-radius: 2mm; }
.tessera figcaption { margin-top: 2.5mm; display: flex; flex-direction: column; gap: .6mm; }
.tessera b { font-size: 10.5pt; font-weight: 700; }
.tessera span { font-size: 8.5pt; color: #5E5666; }
.tessera .pag { color: #B5176E; font-weight: 600; }
.sezione { margin-top: 11mm; }
.formati { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm 8mm; }
.formati b { font-size: 9.5pt; font-weight: 700; }
.formati p { margin: 1mm 0 0; font-size: 9pt; line-height: 1.45; color: #5E5666; }

.pannello-instagram { gap: 12mm; align-items: flex-end; padding-bottom: 35mm; }
.pannello-instagram figure { margin: 0; display: flex; flex-direction: column; align-items: center; }
.pannello-instagram figcaption { margin-top: 4mm; font-size: 9pt; color: #5E5666; text-align: center; }

.info { display: grid; grid-template-columns: 64mm 1fr; gap: 8mm; margin-top: 7mm; }
.info ul { margin: 0; padding: 0; list-style: none; }
.usi li { position: relative; padding-left: 4mm; margin-bottom: 1.2mm; font-size: 9.5pt; line-height: 1.4; }
.usi li::before { content: ''; position: absolute; left: 0; top: 1.9mm; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: #FF4DB8; }
.nota { margin: 3mm 0 0; font-size: 8.5pt; line-height: 1.45; color: #5E5666; }
.file li { margin-bottom: 1.8mm; display: flex; flex-direction: column; overflow-wrap: anywhere; }
.file b { font-size: 9pt; font-weight: 600; }
.file span { font-size: 8pt; color: #776E80; }

.colori { margin-top: 9mm; }
.riga { display: grid; grid-template-columns: 30mm 1fr 44mm 42mm; gap: 6mm; align-items: center; padding: 2.6mm 0; border-bottom: .25mm solid #ECE9EF; }
.riga.intestazione { padding: 0 0 1.5mm; font-size: 8pt; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #776E80; }
.campione { height: 15mm; border-radius: 2mm; border: .3mm solid #E2DEE6; }
.riga b { display: block; font-size: 10.5pt; font-weight: 700; }
.riga span { font-size: 8.5pt; color: #5E5666; }
.codice { font-size: 9.5pt; font-weight: 600; font-variant-numeric: tabular-nums; }
.riquadro { margin: 8mm 0 0; padding: 4mm 5mm; border-radius: 2mm; background: #F5F2F7; font-size: 9pt; line-height: 1.5; color: #5E5666; }

.viste { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; margin-top: 9mm; }
.viste figure { margin: 0; }
.vista { height: 74mm; border-radius: 3mm; background: #F5F2F7; display: flex; align-items: center; justify-content: center; }
.minimo { display: flex; flex-direction: column; }
.quota { height: 2.2mm; margin-top: 1mm; border: .3mm solid #1F1A24; border-top: 0; }
.quota-testo { margin-top: 1mm; text-align: center; font-size: 9pt; font-weight: 700; }
.rispetto { position: relative; background: #FCE3F1; outline: .3mm dashed #B5176E; }
.tondo-bianco { position: absolute; border-radius: 50%; background: #FFFFFF; }
.viste figcaption { margin-top: 3mm; font-size: 9pt; line-height: 1.5; color: #5E5666; }
.viste figcaption b { display: block; margin-bottom: .8mm; font-size: 10.5pt; color: #1F1A24; }
.regole { display: grid; grid-template-columns: 1fr 1fr; gap: 7mm 8mm; margin-top: 10mm; }
.regole b { display: block; margin-bottom: 1mm; font-size: 10.5pt; font-weight: 700; }
.regole p { margin: 0; font-size: 9.5pt; line-height: 1.5; color: #1F1A24; }
`;

const documento = `<!doctype html><html lang="it"><head><meta charset="utf-8">
<title>Dantès Cafè – logo ufficiale</title><style>${STILE}</style></head><body>
${copertina}
${insieme}
${VERSIONI.map(versione).join('\n')}
${colori}
${regole}
</body></html>`;

(async () => {
  const browser = await chromium.launch();

  // le due versioni con i bagliori, a 2048 px: il neon senza sfondo (PNG) e quella con lo sfondo (JPG)
  for (const [svg, nome, jpg] of [
    ['a-colori-trasparente/dantes-logo-neon-trasparente.svg', 'neon.png', false],
    ['instagram/dantes-logo-neon-con-sfondo.svg', 'con-sfondo.jpg', true],
  ]) {
    const html = path.join(TMP, 'immagine.html');
    fs.writeFileSync(html, `<!doctype html><style>html,body{margin:0;background:transparent}
      img{display:block;width:${LATO}px;height:${LATO}px}</style><img src="file://${path.join(UFF, svg)}">`);
    const p = await browser.newPage({ viewport: { width: LATO, height: LATO }, deviceScaleFactor: 2 });
    await p.goto('file://' + html);
    await p.waitForLoadState('networkidle');
    await p.screenshot({ path: path.join(TMP, nome), omitBackground: !jpg, ...(jpg ? { type: 'jpeg', quality: 92 } : {}) });
    await p.close();
  }

  const html = path.join(TMP, 'logo-ufficiale.html');
  fs.writeFileSync(html, documento);
  const pagina = await browser.newPage();
  await pagina.goto('file://' + html);
  await pagina.waitForLoadState('networkidle');
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));
  await pagina.pdf({ path: USCITA, width: '210mm', height: '297mm', printBackground: true,
    preferCSSPageSize: true, tagged: true, outline: true });
  await browser.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('PDF', path.relative(path.resolve(UFF, '..'), USCITA), (fs.statSync(USCITA).size / 1024 / 1024).toFixed(1), 'MB');
})();
