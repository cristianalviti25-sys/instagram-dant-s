// Composizione di un fotogramma: camera, strati (parete sfocata, Ugo, bancone, oggetti, personaggi),
// labiale dalle voci, inserti a tutto schermo, flash e pillola. window.renderFrame(f).
"use strict";
const CAM = {
  WIDE: { x: 540, y: 1000, z: 1 },
  DUE: { x: 600, y: 1040, z: 1.42 },
  UGO: { x: 470, y: 900, z: 2.05 },
  UGOC: { x: 520, y: 980, z: 1.7 }, // Ugo con Cornelio accanto
  COR: { x: 770, y: 1100, z: 2.35 },
  ZIA: { x: 310, y: 1100, z: 2.3 },
  CZ: { x: 540, y: 1100, z: 1.85 }, // Cornelio e zia
};
const camv = (p, d = {}) => Object.assign({ r: 0 }, CAM[p] || p, d);
let TL = null; // timeline.json
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const bg = document.createElement("canvas"); bg.width = W; bg.height = H;
const bgc = bg.getContext("2d");

// labiale: apertura della bocca di chi parla al tempo t
function mouthOf(who, t) {
  if (!TL) return 0;
  for (const L of TL.battute) {
    if (L.chi !== who || t < L.t0 - 0.02 || t > L.t1 + 0.05) continue;
    const k = (t - L.t0) * FPS, i = Math.floor(k), a = L.bocca[i] || 0, b = L.bocca[i + 1] || 0;
    const v = lerp(a, b, k - i);
    return clamp((v - 0.12) * 1.25, 0, 1.1);
  }
  return 0;
}
const speaking = (who, t) => !!TL && TL.battute.some((L) => L.chi === who && t >= L.t0 && t <= L.t1);
const lineAt = (t) => { if (!TL) return -1; let r = -1; TL.battute.forEach((L, i) => { if (t >= L.t0 - 0.2) r = i; }); return r; };
const T0 = (i) => TL.battute[i].t0, T1 = (i) => TL.battute[i].t1;
// battiti di ciglia di Ugo (lenti)
function blink(t, seed) { const p = 3.1 + (seed % 3) * 0.7, ph = (t + seed * 1.37) % p; return ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0; }
function idle(t, seed, amp = 1) { return { bob: Math.sin(t * 2.2 + seed) * 4 * amp, sway: noise1(t * 0.6, seed) * 0.025 * amp }; }

function camAt(t) {
  const shots = STORY.shots;
  let i = 0; while (i + 1 < shots.length && t >= shots[i + 1].t) i++;
  const s = shots[i], t1 = i + 1 < shots.length ? shots[i + 1].t : TL.durata;
  const k = prog(t, s.t, t1, s.ease || E.ss);
  const a = camv(s.from || s.cam), b = camv(s.to || s.from || s.cam);
  let cam = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), r: lerp(a.r, b.r, k) };
  if (s.glide && i > 0) { // movimento continuo dall'inquadratura precedente
    const p = shots[i - 1], pa = camv(p.to || p.from || p.cam), g = prog(t, s.t, s.t + s.glide, E.ss);
    cam = { x: lerp(pa.x, cam.x, g), y: lerp(pa.y, cam.y, g), z: lerp(pa.z, cam.z, g), r: lerp(pa.r, cam.r, g) };
  }
  // respiro della camera: mai ferma
  cam.x += noise1(t * 0.35, 3) * 6 / cam.z; cam.y += noise1(t * 0.3, 7) * 6 / cam.z;
  if (s.shake) { const sk = s.shake(t); cam.x += sk * noise1(t * 30, 1) * 14; cam.y += sk * noise1(t * 30, 2) * 14; cam.r += sk * noise1(t * 25, 3) * 0.02; }
  return { cam, shot: s, i };
}
function applyCam(c, cam) { c.translate(W / 2, H / 2); c.rotate(cam.r); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); }

function renderFrame(f) {
  const t = f / FPS;
  Object.assign(SET, { night: 1, xmas: 0, dawn: 0, signOn: 1, clockH: 3, clockM: 0, door: 0, snow: 0, sun: 0 }, STORY.set ? STORY.set(t) : {});
  const { cam, shot } = camAt(t);
  const c = ctx;
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = "none"; c.globalAlpha = 1;
  c.fillStyle = "#0b0810"; c.fillRect(0, 0, W, H);
  if (shot.insert) {
    c.save(); shot.insert(c, t, (t - shot.t)); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0);
  } else {
    // parete (sfocata nei primi piani)
    bgc.setTransform(1, 0, 0, 1, 0, 0); bgc.clearRect(0, 0, W, H); bgc.save(); applyCam(bgc, cam); drawBack(bgc, t); if (STORY.back) STORY.back(bgc, t); bgc.restore();
    const blur = shot.blur ?? (cam.z > 1.9 ? 9 : cam.z > 1.3 ? 4 : 0.8);
    c.filter = blur > 0.5 ? `blur(${blur}px)` : "none"; c.drawImage(bg, 0, 0); c.filter = "none";
    c.save(); applyCam(c, cam);
    const A = STORY.actors(t);
    if (STORY.behind) STORY.behind(c, t, A);
    if (A.ugo) drawUgo(c, A.ugo.x, A.ugo.y, A.ugo.s || 1, A.ugo.st, "body");
    drawCounter(c, t);
    if (STORY.onCounter) STORY.onCounter(c, t, A);
    if (A.ugo) drawUgo(c, A.ugo.x, A.ugo.y, A.ugo.s || 1, A.ugo.st, "wings");
    if (A.zia) drawZia(c, A.zia.x, A.zia.y, A.zia.s || 1, A.zia.st);
    if (A.cor) drawCornelio(c, A.cor.x, A.cor.y, A.cor.s || 1, A.cor.st);
    if (STORY.front) STORY.front(c, t, A);
    c.restore();
    // vignetta
    c.fillStyle = rad(c, W / 2, H / 2, H * 0.35, H * 0.75, [[0, "rgba(20,5,20,0)"], [1, "rgba(20,5,20,.35)"]]); c.fillRect(0, 0, W, H);
  }
  if (STORY.overlay) STORY.overlay(c, t);
  // flash (cambi di tempo / luogo)
  const fl = STORY.flash ? STORY.flash(t) : 0;
  if (fl > 0) { c.fillStyle = `rgba(255,250,245,${fl})`; c.fillRect(0, 0, W, H); }
  drawPill(c);
}
window.renderFrame = renderFrame;
window.boot = async (tl) => { TL = tl; await document.fonts.ready; if (STORY.init) STORY.init(TL); window.ready = true; };
