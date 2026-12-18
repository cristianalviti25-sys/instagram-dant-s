// Motore 2D dei reel di Ugo e Cornelio (settimana 22-28): canvas 1080x1920, tutto disegnato
// a vettori, funzioni pure del fotogramma. Stile del reel 1: colori pieni, contorni prugna morbidi.
"use strict";
const W = 1080, H = 1920, FPS = 30;
const OL = "#4a2233"; // contorno
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const E = {
  lin: (x) => x,
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - Math.pow(1 - x, 3),
  in: (x) => x * x * x,
  ss: (x) => x * x * x * (x * (x * 6 - 15) + 10),
  back: (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  spring: (x) => 1 - Math.exp(-6 * x) * Math.cos(11 * x),
};
// progresso 0..1 tra t0 e t1 con easing
const prog = (t, t0, t1, e = E.io) => e(clamp((t - t0) / Math.max(1e-6, t1 - t0)));
// rumore morbido deterministico
function noise1(x, seed = 0) {
  const h = (n) => { const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), u) * 2 - 1;
}
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- forme ----------
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function fillStroke(c, fill, lw = 5, stroke = OL) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(); }
}
function poly(c, pts, close = true) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); if (close) c.closePath(); }
// curva morbida chiusa per punti (Catmull-Rom)
function smooth(c, pts, close = true) {
  const n = pts.length; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  const m = close ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const a = close || i > 0 ? p0 : p1, d = close || i < n - 2 ? p3 : p2;
    c.bezierCurveTo(p1[0] + (p2[0] - a[0]) / 6, p1[1] + (p2[1] - a[1]) / 6, p2[0] - (d[0] - p1[0]) / 6, p2[1] - (d[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (close) c.closePath();
}
function lin(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function rad(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function text(c, s, x, y, font, fill, align = "center", base = "middle") { c.font = font; c.textAlign = align; c.textBaseline = base; c.fillStyle = fill; c.fillText(s, x, y); }
function glowText(c, s, x, y, font, col, glow, blur = 18) { c.save(); c.shadowColor = glow; c.shadowBlur = blur; text(c, s, x, y, font, col); c.shadowBlur = blur / 2; text(c, s, x, y, font, col); c.restore(); }
const withT = (c, x, y, rot, s, fn) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (s !== 1 && s !== undefined) c.scale(s, Array.isArray(s) ? 1 : s); fn(); c.restore(); };
