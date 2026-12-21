// Salva ogni grafica delle pagine HTML come JPG nella cartella del giorno.
// Il nome del file è data-out (o l'id). Uso (dalla cartella sorgente): node render.cjs [prefisso, es. post-]
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 1 });
  for (const file of ["grafiche.html", "storie-foto.html"]) {
    await page.goto("file://" + path.join(__dirname, file));
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    await page.waitForTimeout(300);
    const items = await page.$$eval("section.f", (els) => els.map((e) => [e.id, e.dataset.out || e.id]));
    for (const [id, name] of items) {
      if (process.argv[2] && !name.startsWith(process.argv[2])) continue;
      const out = path.join(__dirname, "..", name + ".jpg");
      await page.locator("#" + id).screenshot({ path: out, type: "jpeg", quality: 92 });
      console.log(out);
    }
  }
  await browser.close();
})();
