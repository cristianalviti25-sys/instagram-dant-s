// Copertine dei reel 1 e 22-28: fotogramma del reel + titolo (uso: node copertine.cjs <cartella fotogrammi> <cartella uscita>)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const [src, out] = process.argv.slice(2);
const fonts = path.resolve(__dirname, "../../shared/fonts");
const C = [
  ["01", "reel-01-latte-montato", ["COME SI MONTA", "IL LATTE"], "SENZA FARE IL VESUVIO"],
  ["22", "reel-22-zucchero", ["IL CAFFÈ È BUONO?"], "GUARDA LO ZUCCHERO"],
  ["23", "reel-23-carbonara", ["CARBONARA", "CON LA PANNA?"], "UGO SVIENE"],
  ["24", "reel-24-chi-entra-alle-tre", ["CHI ENTRA AL BAR"], "ALLE 3 DI NOTTE?"],
  ["25", "reel-25-natale", ["IL CAPPUCCINO", "CON L'ALBERO"], "BUON NATALE"],
  ["26", "reel-26-santo-stefano", ["IL CAFFÈ"], "FA DIGERIRE?"],
  ["27", "reel-27-offro-io", ["LA GUERRA", "DELL'«OFFRO IO»"], "AL BAR"],
  ["28", "reel-28-cose-alle-tre", ["COSE CHE SENTI", "SOLO IN UN BAR"], "ALLE 3 DI NOTTE"],
  ["29", "reel-29-cornetto", ["IL CORNETTO:"], "DA DOVE INIZI?"],
  ["30", "reel-30-cacio-e-pepe", ["CACIO E PEPE"], "SENZA GRUMI"],
  ["31", "reel-31-lenticchie", ["LE LENTICCHIE"], "DELLA FORTUNA"],
  ["g01", "reel-01-gen-propositi", ["I BUONI PROPOSITI"], "DI CORNELIO"],
  ["g02", "reel-02-gen-un-caffe", ["«UN CAFFÈ»"], "NON ESISTE"],
  ["g03", "reel-03-gen-maritozzo", ["IL MARITOZZO"], "E L'ANELLO"],
  ["g04", "reel-04-gen-befana", ["LA ZIA"], "È LA BEFANA?"],
].filter((x) => fs.existsSync(path.join(src, x[0]))); // solo i reel che hanno il fotogramma
const css = `@font-face{font-family:Chewy;src:url(file://${fonts}/chewy-latin.woff2)}
body{margin:0;width:1080px;height:1920px;overflow:hidden}
.bg{position:absolute;inset:0;background-size:cover}
.sh{position:absolute;left:0;right:0;top:0;height:900px;background:linear-gradient(rgba(11,8,16,.62),rgba(11,8,16,.35) 60%,rgba(11,8,16,0))}
.t{position:absolute;left:30px;right:30px;top:300px;text-align:center;font-family:Chewy;line-height:1.02}
.w,.p{white-space:nowrap}
.w{font-size:104px;color:#FFF6EC;-webkit-text-stroke:14px #2a0f22;paint-order:stroke fill;text-shadow:0 8px 0 #2a0f22}
.p{font-size:118px;color:#FF4DB8;-webkit-text-stroke:14px #2a0f22;paint-order:stroke fill;text-shadow:0 8px 0 #2a0f22,0 0 40px rgba(255,77,184,.8);margin-top:8px}`;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.mkdirSync(out, { recursive: true });
  for (const [r, name, lines, pink] of C) {
    const img = fs.readdirSync(path.join(src, r)).filter((f) => f.endsWith(".jpg"))[0];
    const html = `<html><head><style>${css}</style></head><body><div class="bg" style="background-image:url(file://${path.join(src, r, img)})"></div><div class="sh"></div>
      <div class="t">${lines.map((l) => `<div class="w">${l}</div>`).join("")}<div class="p">${pink}</div></div></body></html>`;
    const f = path.join(src, `cop-${r}.html`); fs.writeFileSync(f, html);
    await pg.goto("file://" + f); await pg.evaluate(async () => { await document.fonts.ready; for (const d of document.querySelectorAll(".w,.p")) { let fs = parseFloat(getComputedStyle(d).fontSize); while (d.scrollWidth > d.clientWidth && fs > 40) { fs -= 2; d.style.fontSize = fs + "px"; } } }); await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(out, `${name}-copertina.jpg`), type: "jpeg", quality: 92 });
    console.log(name);
  }
  await b.close();
})();
