// Trasforma l'SVG dell'immagine profilo nel PNG 1080x1080 da caricare su Instagram
// e, se richiesto, crea l'anteprima nel cerchio alle misure reali (tema chiaro e scuro).
// Uso: node render-profilo.cjs immagine.svg immagine-1080.png [anteprima.png]
// Serve Playwright con Chromium (npm i playwright && npx playwright install chromium).
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

(async () => {
  const [svgFile, pngOut, anteprimaOut] = process.argv.slice(2).map(p => p && path.resolve(p));
  if (!svgFile || !pngOut) {
    console.error('Uso: node render-profilo.cjs immagine.svg immagine-1080.png [anteprima.png]');
    process.exit(1);
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto('file://' + svgFile);
  await page.screenshot({ path: pngOut });

  if (anteprimaOut) {
    const src = 'data:image/png;base64,' + fs.readFileSync(pngOut).toString('base64');
    const misure = [[300, 'ingrandita'], [150, 'profilo (computer)'], [86, 'profilo (telefono)'], [62, 'storie'], [32, 'commenti']];
    const riga = (sfondo, testo, titolo) =>
      `<div class="riga" style="background:${sfondo};color:${testo}"><h2>${titolo}</h2><div class="cerchi">` +
      misure.map(([s, l]) => `<figure><img src="${src}" style="width:${s}px;height:${s}px"><figcaption>${l} · ${s}px</figcaption></figure>`).join('') +
      '</div></div>';
    const html = `<!doctype html><meta charset="utf-8"><style>
      body{margin:0;font:14px/1.3 system-ui,sans-serif}
      .riga{padding:22px 28px} h2{margin:0 0 14px;font-size:15px;font-weight:600}
      .cerchi{display:flex;align-items:flex-end;gap:34px}
      figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}
      img{border-radius:50%;display:block} figcaption{font-size:12px;opacity:.75;white-space:nowrap}
    </style>${riga('#FFFFFF', '#111', 'Instagram, tema chiaro')}${riga('#000000', '#EEE', 'Instagram, tema scuro')}`;
    const p2 = await browser.newPage({ viewport: { width: 980, height: 200 }, deviceScaleFactor: 2 });
    await p2.setContent(html);
    await p2.screenshot({ path: anteprimaOut, fullPage: true });
  }
  await browser.close();
})();
