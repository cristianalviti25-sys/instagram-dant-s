// Salva ogni grafica di grafiche.html come JPG nella cartella del giorno.
// Uso (dalla cartella sorgente): node render.cjs
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 1 });
  await page.goto("file://" + path.join(__dirname, "grafiche.html"));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const ids = await page.$$eval("section.f", (els) => els.map((e) => e.id));
  for (const id of ids) {
    const out = path.join(__dirname, "..", id + ".jpg");
    await page.locator("#" + id).screenshot({ path: out, type: "jpeg", quality: 95 });
    console.log(out);
  }
  await browser.close();
})();
