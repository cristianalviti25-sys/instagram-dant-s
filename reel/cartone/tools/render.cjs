// Render di un reel del cartone 2D. Uso (da reel/):
//   node cartone/tools/render.cjs <reel> stills <cartella> "f1,f2,..."   -> JPG
//   COVER_CAM='{"x":560,"y":930,"z":1.35}' node cartone/tools/render.cjs <reel> cover <out.jpg> <fotogramma>
//   node cartone/tools/render.cjs <reel> video <out.mp4> [workers]        -> H.264 senza audio
const http = require("http"), fs = require("fs"), path = require("path");
const { spawn } = require("child_process");
const { chromium } = require("playwright");
const [, , reel, mode, out, arg] = process.argv;
const root = path.resolve(__dirname, "../..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".woff2": "font/woff2", ".ttf": "font/ttf", ".png": "image/png" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]); const f = path.join(root, u);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
async function page(browser, port) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on("pageerror", (e) => console.log("PAGEERROR", e.message)); p.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE", m.text()); });
  await p.goto(`http://127.0.0.1:${port}/cartone/web/index.html?reel=${reel}`);
  await p.waitForFunction(() => window.ready || window.bootError, null, { timeout: 60000 });
  const err = await p.evaluate(() => window.bootError); if (err) throw new Error(err);
  return p;
}
const grab = (p, f) => p.evaluate((f) => { window.renderFrame(f); return document.getElementById("c").toDataURL("image/jpeg", 0.93).split(",")[1]; }, f);
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r)); const port = server.address().port;
  const tl = JSON.parse(fs.readFileSync(path.join(root, `cartone/work/${reel}/timeline.json`)));
  const browser = await chromium.launch();
  if (mode === "cover") { // un fotogramma con un'inquadratura fissa: COVER_CAM='{"x":..,"y":..,"z":..}'
    const p = await page(browser, port), cam = JSON.parse(process.env.COVER_CAM);
    await p.evaluate((cam) => { STORY.shots = [{ t: 0, cam }]; }, cam);
    fs.writeFileSync(out, Buffer.from(await grab(p, Number(arg)), "base64"));
  } else if (mode === "stills") {
    fs.mkdirSync(out, { recursive: true }); const p = await page(browser, port);
    for (const f of arg.split(",").map(Number)) fs.writeFileSync(path.join(out, `f${String(f).padStart(4, "0")}.jpg`), Buffer.from(await grab(p, f), "base64"));
  } else {
    const N = tl.frames, K = parseInt(arg || "4", 10), t0 = Date.now();
    const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30", out], { stdio: ["pipe", "inherit", "inherit"] });
    const pages = await Promise.all(Array.from({ length: K }, () => page(browser, port)));
    const buf = new Map(); let next = 0, done = 0;
    const write = async () => { while (buf.has(next)) { const b = buf.get(next); buf.delete(next); next++; if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once("drain", r)); } };
    let cursor = 0;
    await Promise.all(pages.map(async (p) => { while (cursor < N) { const f = cursor++; buf.set(f, Buffer.from(await grab(p, f), "base64")); done++; if (done % 150 === 0) console.log(`progresso ${done}/${N} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); await write(); } }));
    await write(); ff.stdin.end(); await new Promise((r) => ff.on("close", r));
    console.log(`FINITO ${N} fotogrammi in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  await browser.close(); server.close();
})().catch((e) => { console.log("ERRORE", e.stack || e); process.exit(1); });
