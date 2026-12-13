// Framing probe: renders chosen times of the composition in Chromium, saves
// previews and reports where the faces, the pitcher, labels and captions land.
// Usage: node tools/probe.cjs <projectDir> <outDir> t1 t2 ...
// HIDE="#caps" hides the matching elements first (e.g. a cover without subtitles).
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const [, , projDir, outDir, ...times] = process.argv;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ttf": "font/ttf", ".wav": "audio/wav", ".mp3": "audio/mpeg" };
const root = path.resolve(projDir);
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  const f = path.join(root, u === "/" ? "index.html" : u);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log("CONSOLE", m.text());
  });
  await page.goto(`http://127.0.0.1:${port}/index.html?probe`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !!(window.__dbg && window.__timelines && window.__timelines.main), null, { timeout: 180000, polling: 500 });
  await page.evaluate(() => Promise.all(Object.values((window.__hf && window.__hf.buildReady) || {})));
  await page.evaluate(() => document.fonts.ready);
  if (process.env.HIDE) await page.addStyleTag({ content: `${process.env.HIDE} { visibility: hidden !important; }` });
  fs.mkdirSync(outDir, { recursive: true });
  const report = [];
  for (const ts of times) {
    const t = parseFloat(ts);
    const info = await page.evaluate((t) => {
      const tl = window.__timelines.main;
      tl.seek(t, false);
      window.__render3d(t);
      const { THREE, camera, get } = window.__dbg;
      const o = get();
      const W = 1080,
        H = 1920;
      const visibleChain = (obj) => {
        for (let x = obj; x; x = x.parent) if (!x.visible) return false;
        return true;
      };
      const rectOf = (objs) => {
        const pts = [];
        for (const obj of objs) {
          if (!obj || !visibleChain(obj)) continue;
          obj.updateMatrixWorld(true);
          obj.traverseVisible((m) => {
            if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
            const pa = m.geometry.attributes.position;
            const step = Math.max(1, Math.floor(pa.count / 600));
            for (let i = 0; i < pa.count; i += step) {
              const v = new THREE.Vector3().fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld).project(camera);
              if (v.z > 1 || v.z < -1) continue;
              pts.push([((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]);
            }
          });
        }
        if (!pts.length) return null;
        let x0 = 1e9,
          y0 = 1e9,
          x1 = -1e9,
          y1 = -1e9;
        for (const [x, y] of pts) {
          x0 = Math.min(x0, x);
          y0 = Math.min(y0, y);
          x1 = Math.max(x1, x);
          y1 = Math.max(y1, y);
        }
        return [Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1)];
      };
      const objs = {
        ugoHead: [o.ugo.head],
        ugo: [o.ugo.root],
        corHead: [o.cor.face, o.cor.helmet],
        cor: [o.cor.root],
        pitcher: [o.pitcher],
        cupU: [o.cupU],
        cupC: [o.cupC],
      };
      const r3 = {};
      for (const k in objs) r3[k] = rectOf(objs[k]);
      const op = (el) => {
        let a = 1;
        for (let x = el; x && x !== document.body; x = x.parentElement) {
          const cs = getComputedStyle(x);
          if (cs.display === "none" || cs.visibility === "hidden") return 0;
          a *= parseFloat(cs.opacity);
        }
        return a;
      };
      const dom = [];
      for (const el of document.querySelectorAll(".label, #tag, #hook, #caps .cap, #logo, #h24, #domani")) {
        const a = op(el);
        if (a < 0.3) continue;
        const r = el.getBoundingClientRect();
        dom.push({ id: el.id || el.className, a: +a.toFixed(2), r: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], txt: el.textContent.trim().slice(0, 28) });
      }
      return { r3, dom };
    }, t);
    await page.screenshot({ path: path.join(outDir, `t${t.toFixed(2)}.png`) });
    const warn = [];
    const inter = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    for (const k of ["ugoHead", "corHead", "pitcher"]) {
      const r = info.r3[k];
      if (!r) continue;
      const area = Math.max(1, (r[2] - r[0]) * (r[3] - r[1]));
      const onScreen = inter(r, [0, 0, 1080, 1920]) / area;
      if (onScreen < 0.98 && onScreen > 0) warn.push(`${k} cropped ${(100 - onScreen * 100).toFixed(0)}%`);
      for (const d of info.dom) {
        const c = inter(r, d.r) / area;
        if (c > 0.03) warn.push(`${k} under ${d.id} ${(c * 100).toFixed(0)}%`);
      }
    }
    const fmt = (r) => (r ? `[${r.join(",")}]` : "-");
    console.log(`t=${t.toFixed(2)}  ugoHead ${fmt(info.r3.ugoHead)} ugo ${fmt(info.r3.ugo)} corHead ${fmt(info.r3.corHead)} cor ${fmt(info.r3.cor)} pitcher ${fmt(info.r3.pitcher)}`);
    for (const d of info.dom) console.log(`     dom ${d.id} ${d.a} [${d.r.join(",")}] ${d.txt}`);
    if (warn.length) console.log(`     !! ${warn.join("; ")}`);
    report.push({ t, ...info, warn });
  }
  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 1));
  await browser.close();
  server.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
