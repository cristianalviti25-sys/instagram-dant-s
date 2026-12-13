// Frame renderer for machines without a GPU: drives the same composition the
// HyperFrames CLI renders, seeks the GSAP timeline frame by frame in parallel
// Chromium processes and pipes the frames straight into ffmpeg (H.264).
// The audio is muxed afterwards (see README).
// Usage: node tools/render_frames.cjs <projectDir> <out.mp4> [fps=30] [workers=3] [crf=16] [from] [to]
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { chromium } = require("playwright");

const [, , projDir, outFile, fpsArg, workersArg, crfArg, fromArg, toArg] = process.argv;
const fps = parseInt(fpsArg || "30", 10);
const workers = parseInt(workersArg || "3", 10);
const crf = String(crfArg || "16");
const root = path.resolve(projDir);
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const dur = parseFloat(/id="root"[^>]*data-duration="([\d.]+)"/.exec(html)[1]);
const total = Math.round(dur * fps);
const first = fromArg ? parseInt(fromArg, 10) : 0;
const last = toArg ? parseInt(toArg, 10) : total - 1;

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ttf": "font/ttf", ".wav": "audio/wav", ".mp3": "audio/mpeg" };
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

async function renderRange(k, a, b, port, segFile) {
  const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--mute-audio"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.log(`[w${k}] PAGEERROR`, e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !!(window.__timelines && window.__timelines.main && window.__render3d), null, { timeout: 180000, polling: 500 });
  await page.evaluate(() => Promise.all(Object.values((window.__hf && window.__hf.buildReady) || {})));
  await page.evaluate(() => document.fonts.ready);
  const ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", crf, "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-g", String(fps * 2), "-movflags", "+faststart", segFile], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r, j) => ff.on("close", (c) => (c === 0 ? r() : j(new Error(`ffmpeg ${k} exit ${c}`)))));
  const t0 = Date.now();
  for (let i = a; i <= b; i++) {
    const t = i / fps;
    await page.evaluate((t) => {
      window.__timelines.main.seek(t, false);
      window.__render3d(t);
    }, t);
    const buf = await page.screenshot({ type: "png" });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    const n = i - a + 1;
    if (n % 30 === 0 || i === b) console.log(`[w${k}] ${n}/${b - a + 1} frames, ${((Date.now() - t0) / 1000 / n).toFixed(2)} s/frame`);
  }
  ff.stdin.end();
  await done;
  await browser.close();
}

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  const count = last - first + 1;
  const per = Math.ceil(count / workers);
  const segs = [];
  const jobs = [];
  for (let k = 0; k < workers; k++) {
    const a = first + k * per,
      b = Math.min(last, a + per - 1);
    if (a > b) break;
    const seg = `${outFile}.part${k}.mp4`;
    segs.push(seg);
    console.log(`[w${k}] frames ${a}-${b}`);
    jobs.push(renderRange(k, a, b, port, seg));
  }
  await Promise.all(jobs);
  server.close();
  const list = `${outFile}.parts.txt`;
  fs.writeFileSync(list, segs.map((s) => `file '${path.resolve(s)}'`).join("\n") + "\n");
  await new Promise((r, j) => spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", outFile], { stdio: "inherit" }).on("close", (c) => (c === 0 ? r() : j(new Error("concat failed")))));
  for (const s of segs) fs.unlinkSync(s);
  fs.unlinkSync(list);
  console.log(`done: ${outFile} (${count} frames at ${fps} fps)`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
