// Reel 25 · SPECIALE NATALE · Il cappuccino con l'albero
"use strict";
function gift(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => {
    rr(c, -50, -70, 100, 70, 6); fillStroke(c, "#d22b36", 5);
    c.fillStyle = "#ffd36b"; c.fillRect(-9, -70, 18, 70); rr(c, -56, -86, 112, 22, 5); fillStroke(c, "#e8404c", 5); c.fillRect(-9, -86, 18, 22);
    for (const sd of [-1, 1]) { ell(c, sd * 20, -96, 20, 12, sd * 0.4); fillStroke(c, "#ffd36b", 4); }
  });
}
// cappuccino visto dall'alto con il disegno; o: { mess, bubbles, lines, stick, star }
function latteTree(c, r, t, o) {
  c.fillStyle = rad(c, 0, 0, 0, r, [[0, "#fffaf0"], [0.8, "#f6ead6"], [1, "#c98a52"]]); c.fillRect(-r, -r, 2 * r, 2 * r);
  if (o.bubbles > 0) { const rg = rng(12); c.strokeStyle = `rgba(160,120,80,${0.6 * o.bubbles})`; c.lineWidth = 2; for (let k = 0; k < 60; k++) { const a = rg() * TAU, d = Math.sqrt(rg()) * r * 0.9; ell(c, Math.cos(a) * d, Math.sin(a) * d, 4 + rg() * 9, 4 + rg() * 9); c.stroke(); } }
  if (o.gloss) { c.fillStyle = `rgba(255,255,255,${0.5 * o.gloss})`; ell(c, -r * 0.3, -r * 0.35, r * 0.35, r * 0.12, -0.5); c.fill(); }
  if (o.mess) { c.fillStyle = "#5a2e14"; smooth(c, [[-60, -40], [10, -90], [80, -30], [60, 50], [-10, 80], [-90, 30]].map(([x, y]) => [x * r / 200, y * r / 200])); c.fill(); for (const [x, y, s] of [[90, 70, 14], [-100, -60, 10], [20, 110, 8]]) { ell(c, x * r / 200, y * r / 200, s, s); c.fill(); } }
  if (o.lines > 0) {
    const N = 6, rows = [];
    for (let i = 0; i < N; i++) { const y = lerp(0.5, -0.45, i / (N - 1)) * r, w = lerp(0.62, 0.14, i / (N - 1)) * r; rows.push([y, w]); }
    const pts = []; rows.forEach(([y, w], i) => { const a = i % 2 ? w : -w, b = i % 2 ? -w : w; for (let k = 0; k <= 24; k++) pts.push([lerp(a, b, k / 24), y]); });
    const n = Math.floor(pts.length * clamp(o.lines));
    const sy = lerp(0.62 * r, -0.62 * r, clamp(o.stick || 0));
    c.beginPath();
    for (let i = 0; i < n; i++) { let [x, y] = pts[i]; if ((o.stick || 0) > 0 && y > sy) y -= 0.2 * r * Math.exp(-(x * x) / (2 * (0.16 * r) ** 2)); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.lineWidth = r * 0.035; c.strokeStyle = "#5a2e14"; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
    if ((o.stick || 0) > 0) { c.beginPath(); c.moveTo(0, 0.62 * r); c.lineTo(0, Math.max(sy, -0.55 * r)); c.lineWidth = r * 0.012; c.strokeStyle = "rgba(90,46,20,.6)"; c.stroke(); }
  }
  if (o.star > 0) { withT(c, 0, -0.6 * r, 0, o.star, () => { poly(c, Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, q = (k % 2 ? 0.06 : 0.14) * r; return [Math.cos(a) * q, Math.sin(a) * q]; })); c.fillStyle = "#8a4a22"; c.fill(); }); }
}
const STORY = {
  init() {
    const S = (i, d = -0.12) => T0(i) + d;
    const top = (o, z0 = 1, z1 = 1.08) => (c, t, lt) => insertLatte(c, t, lt, o, z0, z1);
    STORY.shots = [
      { t: 0, from: "WIDE", to: { x: 600, y: 1020, z: 1.4 }, ease: E.io },
      { t: S(1), from: "DUE", to: { x: 660, y: 1060, z: 1.6 } },
      { t: S(2), insert: top((lt) => ({ mess: 1, bubbles: 1 })) },
      { t: S(3), from: "COR", to: { x: 770, y: 1090, z: 2.6 } },
      { t: S(4), insert: top((lt) => ({ bubbles: 1 - prog(lt, 0.8, 3.2), gloss: prog(lt, 1.5, 3.8) })) },
      { t: S(5), insert: top((lt) => ({ gloss: 1, lines: prog(lt, 0.2, T1(5) - T0(5) - 0.2, E.lin) })) },
      { t: S(6), insert: top((lt) => ({ gloss: 1, lines: 1, stick: prog(lt, 1.6, T1(6) - T0(6) - 0.4, E.io) }), 1.04, 1.12) },
      { t: S(7), from: "COR", to: { x: 780, y: 1080, z: 2.7 } },
      { t: S(8), insert: top((lt) => ({ gloss: 1, lines: 1, stick: 1, star: prog(lt, 1.4, 2.2, E.back) }), 1.1, 1.25) },
      { t: S(9), from: { x: 380, y: 1040, z: 1.4 }, to: { x: 420, y: 1060, z: 1.6 } },
      { t: S(10), from: "COR", to: { x: 770, y: 1090, z: 2.5 } },
      { t: S(11), from: "ZIA", to: { x: 310, y: 1090, z: 2.55 } },
      { t: S(12), from: { x: 470, y: 880, z: 2.2 }, to: { x: 470, y: 880, z: 2.35 } },
      { t: S(13), from: "CZ", to: { x: 580, y: 1080, z: 2.0 } },
      { t: S(14), from: "UGOC", to: { x: 560, y: 980, z: 1.85 } },
      { t: S(15), insert: top((lt) => ({ gloss: 1, lines: 1, stick: 1, star: 1 }), 1.15, 1.05) },
      { t: T0(15) + 1.6, from: "DUE", to: "WIDE", ease: E.io },
    ];
  },
  shots: [{ t: 0, cam: "WIDE" }],
  set: (t) => ({ xmas: 1, snow: 1, dawn: 1, night: 0, clockH: 8, clockM: 0 }),
  actors(t) {
    const li = lineAt(t);
    const ugo = { x: 470, y: 860, st: ugoState(t, { lid: 0.36 }) };
    const cor = { x: 790, y: COUNTER_Y, st: corState(t, { hat: true }) };
    let zia = null;
    if (li <= 0) cor.x = 1400;
    if (li === 1) { const h = hop(t, T0(1) - 0.2, T0(1) + 1, 1250, 790, 60); cor.x = h.x; cor.y += h.dy; cor.st.face = "grin"; cor.st.armR = -2.2; cor.st.holdR = (c) => cup(c, 0, 10, 0.55, { fill: "cap" }); }
    if (li === 3 || li === 10) { cor.st.face = "worried"; cor.st.look = [0, 0.3]; cor.st.armL = 1.2; }
    if (li === 7) { cor.st.face = "amazed"; cor.st.armL = 2.4; cor.st.armR = -2.4; }
    if (li >= 9) {
      const h = hop(t, T0(9) - 0.2, T0(9) + 1.1, -150, 290, 50);
      zia = { x: h.x, y: COUNTER_Y + h.dy, st: ziaState(t) };
      if (li === 9) { zia.st.face = "happy"; zia.st.armL = 1.3; zia.st.holdL = (c) => gift(c, 0, 20, 0.7); }
      if (li === 11) { zia.st.face = "happy"; zia.st.look = [0.5, -0.7]; }
      if (li >= 12) zia.st.holdR = (c) => cup(c, 0, 10, 0.5, { fill: "cap" });
    }
    if (li === 12) { ugo.st.lid = 0.55; }
    if (li === 13) { cor.st.armR = -2.2; cor.st.look = [-0.8, -0.4]; }
    if (li === 14) { ugo.st.face = t > T0(14) + 1 ? "happy" : ""; cor.st.face = "laugh"; cor.y = COUNTER_Y - Math.abs(Math.sin((t - T0(14)) * 8)) * 40; cor.st.armL = 2.6; cor.st.armR = -2.6; }
    if (li === 15) { cor.st.face = "happy"; ugo.st.wingR = lerp(0.72, 2.85, prog(t, T0(15) + 2, T0(15) + 2.5, E.back)); ugo.st.holdR = (c) => cup(c, 0, 20, 0.8, { fill: "cap" }); }
    return { ugo, cor, zia };
  },
  onCounter(c, t) {
    drawMachine(c, 125, COUNTER_Y - 32, 0.72);
    const li = lineAt(t);
    if (li >= 2 && li < 9) cup(c, 640, COUNTER_Y + 6, 0.8, { fill: "cap" });
  },
  front(c, t) {
    const li = lineAt(t);
    if (li === 7) sparkles(c, 780, 980, t, 7, 150);
    if (li === 14) { const rg = rng(31); for (let k = 0; k < 40; k++) { const x = rg() * 1080, y = ((rg() * 900 + (t - T0(14)) * 500 * (0.6 + rg())) % 1400) + 300; withT(c, x, y, t * 3 + k, 1, () => { c.fillStyle = ["#ff4db8", "#45e6ff", "#ffb547", "#a77bff"][k % 4]; c.fillRect(-8, -5, 16, 10); }); } }
  },
};
function insertLatte(c, t, lt, ofn, z0, z1) {
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, "#f2e6e0"], [1, "#d8ccc8"]]); c.fillRect(0, 0, W, H);
  // lucine sul bordo dell'inserto
  drawLights(c, t, -40, 1120, 320, 60);
  c.save(); insertZoom(c, lt, z0, z1, 3.5, 540, 1000);
  ell(c, 540, 1010, 430, 430); fillStroke(c, "#fffaf6", 6); ell(c, 540, 1010, 340, 340); c.lineWidth = 3; c.strokeStyle = "#e5d9dc"; c.stroke();
  bigCupTop(c, 540, 1000, 250, (c2, r) => latteTree(c2, r, t, ofn(lt)), t);
  const o = ofn(lt);
  if (o.stick > 0 && o.stick < 1) withT(c, 540, 1000 + lerp(0.62, -0.62, o.stick) * 250, 0.15, 1, () => { rr(c, -7, -260, 14, 260, 6); fillStroke(c, "#e8c08a", 4); });
  if (o.star > 0.5) sparkles(c, 540, 850, t, 5, 90, "#ffe6b0");
  c.restore();
}
