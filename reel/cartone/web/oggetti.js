// Oggetti di scena in piu (settimana 29 dicembre - 4 gennaio). Funzioni pure, stesso stile di scena.js.
"use strict";
const LIGHT = "#fff6ec";
function tag(c, s, x, y, col = "#ff4db8", size = 92) { glowText(c, s, x, y, `400 ${size}px Chewy`, LIGHT, col, 34); }
function big(c, x, y, s, fn, rot = 0) { withT(c, x, y, rot, s, fn); }
function heart(c, x, y, s, col = "#ff4db8") { withT(c, x, y, 0, s, () => { c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-90, -20, -50, -90, 0, -40); c.bezierCurveTo(50, -90, 90, -20, 0, 40); fillStroke(c, col, 5); }); }
function arrow(c, x, y, rot, s, col = "#ff4db8") { withT(c, x, y, rot, s, () => { poly(c, [[0, 0], [-46, -44], [-46, -18], [-150, -18], [-150, 18], [-46, 18], [-46, 44]]); fillStroke(c, col, 6); }); }
// cornetto grande visto di fronte. parte: "tutto" | "sx" | "dx"; morso: 0..1 mangia la punta destra; crema: 0..1 esce dal centro
function escludi(c, x, y, r) { c.beginPath(); c.rect(-3000, -3000, 6000, 6000); c.ellipse(x, y, r, r, 0, 0, TAU); c.clip('evenodd'); }
function cornetto(c, x, y, s, o = {}) {
  withT(c, x, y, o.rot || 0, s, () => {
    c.save(); c.beginPath();
    if (o.parte === "sx") poly(c, [[-260, -200], [6, -200], [-14, -110], [10, -40], [-12, 40], [6, 120], [-260, 120]]);
    else if (o.parte === "dx") poly(c, [[260, -200], [6, -200], [-14, -110], [10, -40], [-12, 40], [6, 120], [260, 120]]);
    else c.rect(-300, -300, 600, 600);
    c.clip();
    if (o.morso) for (const [a, b, r] of [[208, 40, 36], [184, 8, 32], [172, 62, 34]]) escludi(c, a, b, r * o.morso);
    const sg = [[-184, 44, 24, 30, -1.0], [-150, 8, 38, 50, -0.75], [-98, -20, 52, 68, -0.42]];
    for (const [a, b, rx, ry, r] of sg) { corSeg(c, a, b, rx, ry, r); corSeg(c, -a, b, rx, ry, -r); }
    corSeg(c, 0, -32, 76, 86, 0);
    if (o.crema) { smooth(c, [[-46, -30], [0, -62], [46, -30], [52, 10], [30, 24 + 50 * o.crema], [8, 20], [-14, 30 + 70 * o.crema], [-40, 14]]); fillStroke(c, "#ffe08a", 5); ell(c, -16, -28, 14, 7, -0.4); c.fillStyle = "rgba(255,255,255,.7)"; c.fill(); }
    c.restore();
  });
}
function briciole(c, x, y, t, n = 14, r = 160) { const g = rng(4); for (let k = 0; k < n; k++) { const a = g() * TAU, d = r * g(); const yy = y + Math.sin(a) * d * 0.4 + 200 * t * t * (0.5 + g()); ell(c, x + Math.cos(a) * d * (0.5 + t), yy, 7, 5, a); fillStroke(c, COR.base, 2.5); } }
function tazzaGrande(c, x, y, s, liquid = "#e8c9a0") { cup(c, x, y, s, { fill: "cap" }); }
function bicchierino(c, x, y, s, fill = "#7a4a2a") { // caffe al vetro
  withT(c, x, y, 0, s, () => {
    ell(c, 0, 0, 62, 13); fillStroke(c, "#fffaf6", 4);
    poly(c, [[-36, -86], [36, -86], [28, -6], [-28, -6]]); fillStroke(c, "rgba(220,240,255,.45)", 4);
    poly(c, [[-33, -58], [33, -58], [27, -10], [-27, -10]]); c.fillStyle = fill; c.fill();
    c.fillStyle = "#e7c79c"; c.fillRect(-33, -66, 66, 12); c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(-24, -80, 6, 66);
  });
}
function padellaTop(c, x, y, r, inside) { // padella vista dall'alto, contenuto disegnato da inside(c, r)
  rr(c, x + r * 0.9, y - 38, r * 1.0, 76, 30); fillStroke(c, "#2a1f24", 7);
  ell(c, x, y + 14, r * 1.05, r * 1.05); c.fillStyle = "rgba(0,0,0,.35)"; c.fill();
  ell(c, x, y, r, r); fillStroke(c, "#4b505b", 8); ell(c, x, y, r * 0.86, r * 0.86); fillStroke(c, "#343842", 5);
  c.save(); ell(c, x, y, r * 0.85, r * 0.85); c.clip(); c.translate(x, y); inside(c, r * 0.85); c.restore();
}
function fiamme(c, x, y, w, t, a = 1) { c.save(); c.globalAlpha = a; for (let k = 0; k < 9; k++) { const xx = x + ((k - 4) / 4) * w, h = 230 + 70 * Math.sin(t * 11 + k * 2) - Math.abs(k - 4) * 12; smooth(c, [[xx - 62, y], [xx - 40, y - h * 0.5], [xx, y - h], [xx + 40, y - h * 0.5], [xx + 62, y]]); fillStroke(c, "#ff7a2a", 4, "#b8371a"); smooth(c, [[xx - 28, y], [xx, y - h * 0.55], [xx + 28, y]]); c.fillStyle = "#ffd36b"; c.fill(); } c.restore(); }
function spaghetti(c, r, t, sp = 0, col = "#f4dc9a") { // matassa che gira
  c.save(); c.rotate(sp); for (let k = 0; k < 26; k++) { c.beginPath(); const rr0 = r * (0.12 + 0.72 * ((k * 0.37) % 1)); c.ellipse(Math.sin(k * 2.1) * r * 0.1, Math.cos(k * 1.7) * r * 0.1, rr0, rr0 * 0.82, k * 0.7, k, k + 4.6); c.lineWidth = 19; c.strokeStyle = "#b98a3c"; c.stroke(); c.lineWidth = 12; c.strokeStyle = col; c.stroke(); } c.restore();
}
function pepe(c, r, n, seed = 2) { const g = rng(seed); for (let k = 0; k < n; k++) { const a = g() * TAU, d = Math.sqrt(g()) * r * 0.8; ell(c, Math.cos(a) * d, Math.sin(a) * d, 5 + g() * 4, 4 + g() * 3, a); c.fillStyle = "#2a1a14"; c.fill(); } }
function piatto(c, x, y, s, tipo) { // piatto di profilo: "sasso" | "crema" | "vuoto" | "lenticchie"
  withT(c, x, y, 0, s, () => {
    if (tipo === "sasso") { smooth(c, [[-74, -14], [-86, -60], [-40, -104], [24, -112], [78, -70], [76, -14]]); fillStroke(c, "#e2cf9a", 5); c.strokeStyle = "#a88c4c"; c.lineWidth = 4; for (const [a, b, d, e] of [[-50, -70, -20, -40], [10, -90, 30, -50], [-10, -30, 20, -24]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } const g = rng(3); for (let k = 0; k < 18; k++) { ell(c, (g() - 0.5) * 130, -24 - g() * 66, 4, 3); c.fillStyle = "#3a261c"; c.fill(); } }
    if (tipo === "crema") { for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(0, -22 - k * 9, 76 - k * 9, 15, 0, 0, TAU); c.lineWidth = 15; c.strokeStyle = "#b98a3c"; c.stroke(); c.lineWidth = 9; c.strokeStyle = "#f9e6ae"; c.stroke(); } const g = rng(3); for (let k = 0; k < 14; k++) { ell(c, (g() - 0.5) * 110, -16 - g() * 56, 4, 3); c.fillStyle = "#3a261c"; c.fill(); } }
    if (tipo === "lenticchie") { const g = rng(6); for (let k = 0; k < 90; k++) { const h = g(); ell(c, (g() - 0.5) * 170 * (1 - h * 0.7), -14 - h * 56, 11, 7, g()); fillStroke(c, k % 3 ? "#8a5a2c" : "#a8743c", 2.5); } }
    ell(c, 0, -6, 112, 20); c.save(); c.beginPath(); c.rect(-130, -6, 260, 40); c.clip(); ell(c, 0, -6, 112, 26); fillStroke(c, "#fffaf6", 5); c.restore();
    c.beginPath(); c.ellipse(0, -6, 112, 20, 0, 0, Math.PI); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    if (tipo === "vuoto") { ell(c, 0, -6, 112, 20); fillStroke(c, "#fffaf6", 5); ell(c, 0, -6, 74, 12); c.lineWidth = 3; c.strokeStyle = "#e0d4d8"; c.stroke(); }
  });
}
function lenticchia(c, x, y, r, rot = 0) { withT(c, x, y, rot, 1, () => { ell(c, 0, 0, r, r * 0.94); fillStroke(c, rad(c, -r * 0.3, -r * 0.3, r * 0.1, r * 1.1, [[0, "#c08a4c"], [1, "#7a4a20"]]), Math.max(2.5, r * 0.05)); c.beginPath(); c.arc(0, 0, r * 0.74, 3.5, 5); c.lineWidth = Math.max(2, r * 0.07); c.strokeStyle = "rgba(255,235,200,.6)"; c.stroke(); }); }
function soldo(c, x, y, r, sq = 1) { withT(c, x, y, 0, 1, () => { c.scale(sq, 1); ell(c, 0, 0, r, r); fillStroke(c, "#ffcf5a", Math.max(3, r * 0.05)); ell(c, 0, 0, r * 0.76, r * 0.76); c.lineWidth = r * 0.05; c.strokeStyle = "#c48a1c"; c.stroke(); text(c, "€", 0, r * 0.05, `700 ${r * 0.95}px Outfit`, "#a8741a"); }); }
function fuoco(c, x, y, lt, r, col, seed = 1) { // un fuoco d'artificio: lt secondi dallo scoppio
  if (lt < 0 || lt > 1.6) return; const k = E.out(clamp(lt / 0.9)), a = 1 - clamp((lt - 0.7) / 0.9); c.save(); c.globalAlpha = a; c.lineCap = "round"; c.shadowColor = col; c.shadowBlur = 18;
  for (let i = 0; i < 16; i++) { const g = (i / 16) * TAU + seed, d = r * k * (i % 2 ? 1 : 0.68); const x1 = x + Math.cos(g) * d, y1 = y + Math.sin(g) * d + 40 * lt * lt; c.beginPath(); c.moveTo(x + Math.cos(g) * d * 0.62, y + Math.sin(g) * d * 0.62 + 30 * lt * lt); c.lineTo(x1, y1); c.lineWidth = Math.max(3, r * 0.03); c.strokeStyle = col; c.stroke(); ell(c, x1, y1, r * 0.035, r * 0.035); c.fillStyle = "#fff"; c.fill(); } c.restore();
}
function coriandoli(c, t, t0, n = 70, x0 = -50, x1 = 1130) { const cols = ["#ff4db8", "#45e6ff", "#ffb547", "#a77bff", "#fff6ec"], g = rng(17); for (let k = 0; k < n; k++) { const x = lerp(x0, x1, g()), v = 220 + g() * 200, d = g() * 1.6, l = t - t0 - d, w = g(); if (l < 0) continue; const y = 300 + (l * v) % 1150; withT(c, x + Math.sin(l * 3 + k) * 26, y, l * 4 + k, 1, () => { c.fillStyle = cols[k % 5]; c.fillRect(-9, -5 * Math.cos(l * 6 + k), 18 + w * 6, 10); }); } }
function lapide(c, x, y, s, righe, o = {}) { // tavola di marmo, base in basso; righe = [[testo, 0..1]]
  withT(c, x, y, o.rot || 0, s, () => {
    c.beginPath(); c.moveTo(-190, 0); c.lineTo(-190, -430); c.quadraticCurveTo(0, -560, 190, -430); c.lineTo(190, 0); c.closePath();
    fillStroke(c, lin(c, -190, -500, 190, 0, [[0, "#fbf8f6"], [0.5, "#e6e0e2"], [1, "#cfc6cc"]]), 8);
    c.strokeStyle = "rgba(140,120,135,.45)"; c.lineWidth = 4; for (const v of [[-160, -90, -40, -200, 60, -160], [30, -480, 90, -330, 170, -300], [-170, -330, -110, -300, -90, -240]]) { c.beginPath(); c.moveTo(v[0], v[1]); c.quadraticCurveTo(v[2], v[3], v[4], v[5]); c.stroke(); }
    righe.forEach(([r, k], i) => { c.save(); c.globalAlpha = k; const yy = -390 + i * 118; text(c, r[0], 0, yy, "400 62px Chewy", "#7a5a6a"); text(c, r[1], 0, yy + 50, "700 31px Outfit", "#7a5a6a"); c.restore(); });
    if (o.crepa) { c.save(); c.lineWidth = 9; c.strokeStyle = "#5a4552"; c.lineJoin = "miter"; const p = [[-20, -506], [26, -420], [-34, -330], [40, -230], [-26, -130], [16, 0]], n = o.crepa * (p.length - 1); c.beginPath(); c.moveTo(...p[0]); for (let i = 1; i < p.length; i++) { const q = clamp(n - i + 1); if (q <= 0) break; c.lineTo(lerp(p[i - 1][0], p[i][0], q), lerp(p[i - 1][1], p[i][1], q)); } c.stroke(); c.restore(); }
  });
}
function tavoletta(c, x, y, s, rot = 0, righe = 4) { withT(c, x, y, rot, s, () => { rr(c, -46, -60, 92, 120, 8); fillStroke(c, "#8a5230", 5); rr(c, -34, -48, 68, 96, 4); fillStroke(c, "#e8c27a", 3); for (let k = 0; k < righe; k++) { c.fillStyle = "#7a4a22"; c.fillRect(-26, -40 + (k % 9) * 10, 36 + ((k * 13) % 18), 4); } }); }
function dolceMaritozzo(c, x, y, s, o = {}) { // maritozzo visto di lato con la panna nel taglio
  withT(c, x, y, o.rot || 0, s, () => {
    if (o.morsi) for (const [a, b] of [[190, -120], [176, -50], [190, 20], [178, 80]]) escludi(c, a - o.morsi * 42, b, 58), 0; if (o.morsi) { c.beginPath(); c.rect(-300, -300, 470 - o.morsi * 42, 600); c.clip(); }
    ell(c, 0, 66, 190, 24); c.fillStyle = "rgba(0,0,0,.25)"; c.fill();
    smooth(c, [[-190, 10], [-150, 66], [0, 80], [150, 66], [190, 10], [120, -10], [-120, -10]]); fillStroke(c, lin(c, 0, -10, 0, 80, [[0, "#e09a46"], [1, "#a85a1c"]]), 6);
    const pn = [[-176, 4]]; for (let k = 0; k <= 9; k++) pn.push([-160 + k * 35.5, -52 + (k % 2 ? -16 : 6)]); pn.push([176, 4], [120, 22], [0, 30], [-120, 22]); smooth(c, pn); fillStroke(c, lin(c, 0, -60, 0, 30, [[0, "#fff"], [1, "#efe2cf"]]), 6);
    if (o.anello) { const k = o.anello; withT(c, 20, -40 - 60 * k, 0, 1, () => { ell(c, 0, 0, 34, 34); c.lineWidth = 19; c.strokeStyle = OL; c.stroke(); c.lineWidth = 11; c.strokeStyle = "#ffcf5a"; c.stroke(); poly(c, [[-20, -48], [0, -30], [20, -48], [12, -64], [-12, -64]]); fillStroke(c, "#bff6ff", 4); }); }
    smooth(c, [[-186, -44], [-140, -130], [0, -164], [140, -130], [186, -44], [90, -66], [-90, -66]]); fillStroke(c, lin(c, 0, -164, 0, -44, [[0, "#f6bd6a"], [1, "#c8742a"]]), 6);
    ell(c, -60, -128, 48, 12, -0.18); c.fillStyle = "rgba(255,240,210,.6)"; c.fill();
    const g = rng(7); for (let k = 0; k < 30; k++) { ell(c, (g() - 0.5) * 250, -90 - g() * 56, 3.4, 3.4); c.fillStyle = "#fff"; c.fill(); }
  });
}
function scopa(c, x, y, s, rot = 0) { withT(c, x, y, rot, s, () => { rr(c, -7, -230, 14, 250, 7); fillStroke(c, "#9a6236", 4); smooth(c, [[-18, 10], [18, 10], [46, 120], [0, 132], [-46, 120]]); fillStroke(c, "#e8b85a", 5); c.strokeStyle = "#a87a2a"; c.lineWidth = 3; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * 5, 24); c.lineTo(k * 16, 118); c.stroke(); } rr(c, -22, 8, 44, 16, 5); fillStroke(c, "#c2304a", 4); }); }
function calza(c, x, y, s, o = {}) { withT(c, x, y, o.rot || 0, s, () => { smooth(c, [[-34, 0], [36, 0], [36, 100], [52, 130], [100, 146], [98, 190], [30, 196], [-24, 172], [-36, 110]]); fillStroke(c, "#d22b36", 6); c.save(); c.clip(); c.fillStyle = "#ff8fa0"; for (let k = 0; k < 4; k++) c.fillRect(-60, 34 + k * 36, 200, 12); c.restore(); rr(c, -44, -18, 90, 36, 14); fillStroke(c, "#fff", 5); if (o.buco) { ell(c, 74, 172, 15, 13); fillStroke(c, "#2a1018", 4); } }); }
function carbone(c, x, y, s, dolce = 0) { withT(c, x, y, 0, s, () => { for (const [a, b, r, m] of [[-52, 10, 44, 1], [46, 14, 48, 2], [0, -34, 50, 3]]) { const g = rng(m * 7), p = []; for (let k = 0; k < 8; k++) { const an = (k / 8) * TAU, d = r * (0.82 + g() * 0.32); p.push([a + Math.cos(an) * d, b + Math.sin(an) * d]); } poly(c, p); fillStroke(c, lerpCol("#2a2430", "#3a3248", dolce), 5, "#120c16"); poly(c, [p[4], p[5], [a, b]]); c.fillStyle = "rgba(255,255,255,.14)"; c.fill(); if (dolce) for (let k = 0; k < 9; k++) { ell(c, a + (g() - 0.5) * r * 1.3, b + (g() - 0.5) * r * 1.3, 3.4, 3.4); c.fillStyle = `rgba(255,255,255,${0.9 * dolce})`; c.fill(); } } }); }
function lente(c, x, y, s, rot = 0) { withT(c, x, y, rot, s, () => { rr(c, -7, 36, 14, 70, 7); fillStroke(c, "#8a4b1f", 4); ell(c, 0, 0, 40, 40); fillStroke(c, "rgba(190,240,255,.45)", 8, "#d9a42b"); c.beginPath(); c.arc(0, 0, 26, 3.6, 4.7); c.lineWidth = 6; c.strokeStyle = "#fff"; c.stroke(); }); }
function pannaSul(c, x, y, s) { puff(c, x, y, 16 * s, 1); }
// inquadrature pronte: S(i) = inizio battuta i
const S_ = (i, d = -0.12) => T0(i) + d;
const VIS = {
  ugo: (i, z = 2.05) => ({ solo: true, t: S_(i), from: { x: 470, y: 900, z }, to: { x: 470, y: 890, z: z + 0.18 } }),
  ugoc: (i) => ({ solo: true, t: S_(i), from: "UGOC", to: { x: 500, y: 960, z: 1.88 } }),
  cor: (i, z = 2.35, x = 780) => ({ t: S_(i), from: { x, y: 1100, z }, to: { x, y: 1090, z: z + 0.2 } }),
  zia: (i, z = 2.3) => ({ t: S_(i), from: { x: 262, y: 1100, z }, to: { x: 256, y: 1085, z: z + 0.2 } }),
  cz: (i) => ({ t: S_(i), from: { x: 530, y: 1070, z: 1.24 }, to: { x: 530, y: 1070, z: 1.34 } }),
  due: (i) => ({ t: S_(i), from: "DUE", to: { x: 590, y: 1020, z: 1.55 } }),
  wide: (i) => ({ t: S_(i), from: "DUE", to: "WIDE", ease: E.io }),
  ins: (i, fn, d = -0.12) => ({ t: i < 0 ? 0 : T0(i) + d, insert: (c, t, lt) => fn(c, t, lt, T1(Math.max(0, i)) - T0(Math.max(0, i)) - d) }),
};
const PERS = { ugo: (t) => ({ x: 470, y: 860, st: ugoState(t) }), cor: (t, x = 790) => ({ x, y: COUNTER_Y, st: corState(t) }), zia: (t) => { let sh = STORY.shots[0]; for (const q of STORY.shots) if (q.t <= t) sh = q; return { x: sh.solo ? -260 : 245, y: COUNTER_Y, s: 0.95, st: ziaState(t) }; } };
