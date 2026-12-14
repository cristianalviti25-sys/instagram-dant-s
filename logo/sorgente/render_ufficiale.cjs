// Trasforma gli SVG del logo ufficiale (fatti da genera_ufficiale.py) nei file pronti all'uso:
//   instagram/dantes-profilo-instagram-1080.png         l'immagine profilo di Instagram
//   instagram/dantes-logo-neon-con-sfondo-4096.jpg      a colori con il fondo notte, per post, schermi e video
//   a-colori-trasparente/*-4096.png                     a colori senza fondo (PNG trasparente)
//   a-colori-trasparente/dantes-logo-colori-piatti.pdf  vettoriale, per tipografie e serigrafie
//   bianco-e-nero/*-4096.png e *.pdf                    nero e bianco senza fondo, più il nero su fondo bianco
//   anteprima.png                                       tutte le versioni su un foglio
// Uso (dalla cartella logo/sorgente/): node render_ufficiale.cjs
// Serve Playwright con Chromium (npm i playwright && npx playwright install chromium).
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

const UFF = path.resolve(__dirname, '..', '..', 'logo-ufficiale');
const LATO = 1024;      // lato del disegno negli SVG
const MM = 200;         // lato dei PDF in millimetri: sono vettoriali, si stampano a qualsiasi misura

// svg, immagine, lato in pixel, fondo (null = trasparente); il .jpg è per la versione col fondo,
// che non ha bisogno della trasparenza e in PNG peserebbe quasi 19 MB per via della grana
const PNG = [
  ['instagram/dantes-logo-neon-con-sfondo.svg', 'instagram/dantes-profilo-instagram-1080.png', 1080, null],
  ['instagram/dantes-logo-neon-con-sfondo.svg', 'instagram/dantes-logo-neon-con-sfondo-4096.jpg', 4096, null],
  ['a-colori-trasparente/dantes-logo-neon-trasparente.svg', 'a-colori-trasparente/dantes-logo-neon-trasparente-4096.png', 4096, null],
  ['a-colori-trasparente/dantes-logo-colori-piatti.svg', 'a-colori-trasparente/dantes-logo-colori-piatti-4096.png', 4096, null],
  ['bianco-e-nero/dantes-logo-nero.svg', 'bianco-e-nero/dantes-logo-nero-4096.png', 4096, null],
  ['bianco-e-nero/dantes-logo-nero.svg', 'bianco-e-nero/dantes-logo-nero-su-bianco-4096.png', 4096, '#FFFFFF'],
  ['bianco-e-nero/dantes-logo-bianco.svg', 'bianco-e-nero/dantes-logo-bianco-4096.png', 4096, null],
];
// solo le versioni senza bagliori: sono fatte di forme piene, quindi il PDF resta tutto vettoriale
const PDF = [
  ['a-colori-trasparente/dantes-logo-colori-piatti', 'colori piatti'],
  ['bianco-e-nero/dantes-logo-nero', 'nero'],
  ['bianco-e-nero/dantes-logo-bianco', 'bianco'],
];

const url = f => 'file://' + path.join(UFF, f);
const scrivi = (nomeFile, html) => {
  const f = path.join(os.tmpdir(), nomeFile);
  fs.writeFileSync(f, html);
  return 'file://' + f;
};

(async () => {
  const browser = await chromium.launch();

  for (const [svg, png, lato, fondo] of PNG) {
    const pagina = await browser.newPage({ viewport: { width: LATO, height: LATO }, deviceScaleFactor: lato / LATO });
    await pagina.goto(scrivi('dantes-ufficiale.html', `<!doctype html><style>html,body{margin:0;background:${fondo || 'transparent'}}
      img{display:block;width:${LATO}px;height:${LATO}px}</style><img src="${url(svg)}">`));
    await pagina.waitForLoadState('networkidle');
    const jpg = png.endsWith('.jpg');
    await pagina.screenshot({ path: path.join(UFF, png), omitBackground: !fondo && !jpg,
      ...(jpg ? { type: 'jpeg', quality: 95 } : {}) });
    await pagina.close();
    console.log(jpg ? 'JPG' : 'PNG', png);
  }

  for (const [nome, versione] of PDF) {
    const svg = fs.readFileSync(path.join(UFF, nome + '.svg'), 'utf8')
      .replace('<svg ', `<svg style="display:block;width:${MM}mm;height:${MM}mm" `);
    const pagina = await browser.newPage();
    await pagina.setContent(`<!doctype html><html><head><meta charset="utf-8">
      <title>Dantès Cafè – logo ufficiale, ${versione}</title>
      <style>@page{size:${MM}mm ${MM}mm;margin:0}html,body{margin:0;padding:0}</style></head><body>${svg}</body></html>`);
    await pagina.pdf({ path: path.join(UFF, nome + '.pdf'), width: `${MM}mm`, height: `${MM}mm`,
      printBackground: false, preferCSSPageSize: true, pageRanges: '1' });
    await pagina.close();
    console.log('PDF', nome + '.pdf');
  }

  // il foglio con tutte le versioni, ognuna sullo sfondo dove va usata
  const font = 'file://' + path.join(__dirname, 'font', 'outfit-latin.woff2');
  const scacchi = (a, b) => `repeating-conic-gradient(${a} 0 25%, ${b} 0 50%) 0 0/28px 28px`;
  const scuro = scacchi('#26222B', '#1A171E'), chiaro = scacchi('#E9E9E9', '#FFFFFF');
  const voci = [
    ['Immagine profilo Instagram', 'a colori, già pensata per il cerchio', 'instagram/dantes-profilo-instagram-1080.png', '#000000', true],
    ['A colori, sfondo trasparente', 'con i bagliori, per grafiche scure', 'a-colori-trasparente/dantes-logo-neon-trasparente.svg', scuro],
    ['Colori piatti', 'magliette scure, adesivi, stampa a colori', 'a-colori-trasparente/dantes-logo-colori-piatti.svg', scuro],
    ['Nero', 'stampa in bianco e nero, timbri, magliette chiare', 'bianco-e-nero/dantes-logo-nero.svg', chiaro],
    ['Bianco', 'magliette nere, calendari e grafiche scure', 'bianco-e-nero/dantes-logo-bianco.svg', scuro],
    ['Nero su bianco', 'documenti, volantini, stampa da ufficio', 'bianco-e-nero/dantes-logo-nero-su-bianco-4096.png', '#FFFFFF'],
  ];
  const tessera = ([titolo, uso, file, fondo, cerchio]) => `<figure>
      <div class="quadro" style="background:${fondo}">${cerchio
        ? `<img class="tondo" src="${url(file)}"><div class="piccoli">${[86, 56, 32].map(s =>
            `<img src="${url(file)}" style="width:${s}px;height:${s}px">`).join('')}</div>`
        : `<img class="intero" src="${url(file)}">`}</div>
      <figcaption><b>${titolo}</b><span>${uso}</span></figcaption></figure>`;
  const foglio = `<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:Outfit;src:url('${font}') format('woff2');font-weight:100 900}
    body{margin:0;background:#0B0810;color:#FFF6EC;font-family:Outfit,system-ui,sans-serif}
    h1{margin:0;padding:52px 56px 0;font-weight:800;font-size:40px}
    p.sotto{margin:8px 0 0;padding:0 56px;font-size:20px;color:#C9BFD3}
    .griglia{display:grid;grid-template-columns:repeat(3,520px);gap:36px 32px;padding:48px 56px 56px}
    figure{margin:0}
    .quadro{width:520px;height:520px;border-radius:14px;overflow:hidden;position:relative}
    .intero{width:520px;height:520px;display:block}
    .tondo{position:absolute;left:100px;top:56px;width:320px;height:320px;border-radius:50%}
    .piccoli{position:absolute;left:0;right:0;top:404px;display:flex;justify-content:center;align-items:center;gap:28px}
    .piccoli img{border-radius:50%;display:block}
    figcaption{margin-top:14px;display:flex;flex-direction:column;gap:4px}
    figcaption b{font-size:23px;font-weight:800} figcaption span{font-size:18px;color:#C9BFD3}
  </style><h1>Dantès Cafè · logo ufficiale</h1>
  <p class="sotto">Il badge con la corona bianca e la S: le versioni per Instagram, per la stampa e per la grafica</p>
  <div class="griglia">${voci.map(tessera).join('')}</div>`;
  const p = await browser.newPage({ viewport: { width: 3 * 520 + 2 * 32 + 112, height: 600 }, deviceScaleFactor: 1 });
  await p.goto(scrivi('dantes-ufficiale-anteprima.html', foglio));
  await p.waitForLoadState('networkidle');
  await p.screenshot({ path: path.join(UFF, 'anteprima.png'), fullPage: true });
  console.log('anteprima.png');
  await browser.close();
})();
