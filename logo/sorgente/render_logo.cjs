// Trasforma gli SVG dei loghi in PNG 2048 × 2048 e crea le anteprime:
//   ../png/dantes-logo-XX-nome.png   ogni logo, quadrato, pronto per Instagram e per la stampa digitale
//   ../anteprima.png                 gli otto loghi affiancati, con il nome
//   ../anteprima-cerchio.png         come appaiono nel cerchio della foto profilo, alle misure reali
// Uso (dalla cartella logo/sorgente/): node render_logo.cjs [prefisso...]
// Serve Playwright con Chromium (npm i playwright && npx playwright install chromium).
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

const LOGO = path.resolve(__dirname, '..');
const SVG = path.join(LOGO, 'svg');
const PNG = path.join(LOGO, 'png');
const NOMI = {
  '01-neon': 'Neon',
  '02-classico-dantes': 'Classico Dantès',
  '03-neon-ambra': 'Neon ambra',
  '04-goccia-di-caffe': 'Goccia di caffè',
  '05-oro': 'Oro',
  '06-insegna-h24': 'Insegna H24',
  '07-badge': 'Badge',
  '08-timbro-stampa': 'Timbro per la stampa',
};

(async () => {
  const filtro = process.argv.slice(2);
  fs.mkdirSync(PNG, { recursive: true });
  const loghi = fs.readdirSync(SVG).filter(f => f.endsWith('.svg')).sort();
  const browser = await chromium.launch();
  const pagina = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 2 });
  for (const f of loghi) {
    if (filtro.length && !filtro.some(p => f.includes(p))) continue;
    await pagina.goto('file://' + path.join(SVG, f));
    await pagina.screenshot({ path: path.join(PNG, f.replace('.svg', '.png')) });
    console.log('PNG', f.replace('.svg', '.png'));
  }

  // anteprime: le pagine HTML vanno scritte su file perché possano leggere i PNG e il font
  const png = loghi.map(f => f.replace('.svg', '.png')).filter(f => fs.existsSync(path.join(PNG, f)));
  const url = f => 'file://' + path.join(PNG, f);
  const nome = f => {
    const chiave = f.replace('dantes-logo-', '').replace('.png', '');
    return [chiave.slice(0, 2), NOMI[chiave] || chiave];
  };
  const font = 'file://' + path.join(__dirname, 'font', 'outfit-latin.woff2');
  const testa = `<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:Outfit;src:url('${font}') format('woff2');font-weight:100 900}
    body{margin:0;background:#0B0810;color:#FFF6EC;font-family:Outfit,system-ui,sans-serif}
  </style>`;
  const scrivi = (nomeFile, html) => {
    const f = path.join(os.tmpdir(), nomeFile);
    fs.writeFileSync(f, html);
    return 'file://' + f;
  };

  const foglio = testa + `<style>
    .griglia{display:grid;grid-template-columns:repeat(4,460px);gap:36px 28px;padding:56px 56px 48px}
    h1{margin:0;padding:52px 56px 0;font-weight:800;font-size:40px;letter-spacing:.01em}
    p.sotto{margin:8px 0 0;padding:0 56px;font-weight:400;font-size:20px;color:#C9BFD3}
    figure{margin:0} img{width:460px;height:460px;display:block;border-radius:14px}
    figcaption{margin-top:12px;font-size:21px;font-weight:600;display:flex;gap:10px;align-items:baseline}
    figcaption b{font-weight:800;color:#FF4DB8}
  </style><h1>Dantès Cafè · il logo con la corona capovolta</h1>
  <p class="sotto">Otto stili: la corona della foto e altre tre corone, tutte al contrario, con la S al centro</p>
  <div class="griglia">${png.map(f => {
    const [n, t] = nome(f);
    return `<figure><img src="${url(f)}"><figcaption><b>${n}</b>${t}</figcaption></figure>`;
  }).join('')}</div>`;
  const p1 = await browser.newPage({ viewport: { width: 4 * 460 + 3 * 28 + 112, height: 600 }, deviceScaleFactor: 1 });
  await p1.goto(scrivi('dantes-anteprima.html', foglio));
  await p1.waitForLoadState('networkidle');
  await p1.screenshot({ path: path.join(LOGO, 'anteprima.png'), fullPage: true });
  console.log('anteprima.png');

  const misure = [[150, 'profilo, computer'], [86, 'profilo, telefono'], [56, 'storie'], [32, 'commenti']];
  const riga = (f, sfondo, testo) => {
    const [n, t] = nome(f);
    return `<div class="riga" style="background:${sfondo};color:${testo}"><div class="nome"><b>${n}</b> ${t}</div>` +
      misure.map(([s]) => `<img src="${url(f)}" style="width:${s}px;height:${s}px">`).join('') + '</div>';
  };
  const cerchi = testa + `<style>
    body{background:#FFFFFF}
    .colonne{display:grid;grid-template-columns:1fr 1fr}
    .riga{display:flex;align-items:center;gap:26px;padding:14px 26px}
    .nome{width:190px;font-size:17px;font-weight:600} .nome b{font-weight:800}
    img{border-radius:50%;display:block}
    h2{margin:0;padding:18px 26px 6px;font-size:18px;font-weight:800}
    .misure{padding:0 26px 10px;font-size:14px;opacity:.75}
  </style><div class="colonne">
    <div style="background:#FFFFFF;color:#111"><h2>Instagram, tema chiaro</h2>
      <div class="misure">${misure.map(([s, l]) => `${l} ${s}px`).join(' · ')}</div>
      ${png.map(f => riga(f, '#FFFFFF', '#111')).join('')}</div>
    <div style="background:#000000;color:#EEE"><h2>Instagram, tema scuro</h2>
      <div class="misure">${misure.map(([s, l]) => `${l} ${s}px`).join(' · ')}</div>
      ${png.map(f => riga(f, '#000000', '#EEE')).join('')}</div>
  </div>`;
  const p2 = await browser.newPage({ viewport: { width: 1400, height: 600 }, deviceScaleFactor: 2 });
  await p2.goto(scrivi('dantes-cerchio.html', cerchi));
  await p2.waitForLoadState('networkidle');
  await p2.screenshot({ path: path.join(LOGO, 'anteprima-cerchio.png'), fullPage: true });
  console.log('anteprima-cerchio.png');
  await browser.close();
})();
