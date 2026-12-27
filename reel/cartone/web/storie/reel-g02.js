// Reel 2 gennaio · In Italia non esiste «un caffe»
"use strict";
function fila(c, lt, at, fn) { at.forEach((a, i) => { const k = prog(lt, a, a + 0.35, E.back); if (k > 0) fn[i](k); }); }
const insTre = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.06, dur, 540, 1200);
  fila(c, lt, [0.1, 1.1, 2.1], [(k) => { cup(c, 210, 1400, 2.1 * k, { fill: "crema" }); tag(c, "RISTRETTO", 210, 1000, "#ff4db8", 62); }, (k) => { cup(c, 540, 1500, 2.6 * k, { fill: "acqua" }); tag(c, "LUNGO", 540, 1190, "#45e6ff", 74); }, (k) => { cup(c, 870, 1400, 2.1 * k, { fill: "crema" }); puff(c, 870, 1244, 32 * k); tag(c, "MACCHIATO", 870, 1000, "#ffb547", 62); }]); };
const insAltri = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.06, dur, 540, 1200);
  fila(c, lt, [0.1, 1.6, 2.7], [(k) => { cup(c, 210, 1400, 2.1 * k, { fill: "crema" }); withT(c, 210, 1180, 0.2, k, () => { rr(c, -26, -40, 52, 74, 8); fillStroke(c, "#fff", 5); rr(c, -26, -58, 52, 22, 6); fillStroke(c, "#45e6ff", 5); }); tag(c, "FREDDO", 210, 1000, "#45e6ff", 66); }, (k) => { bicchierino(c, 520, 1500, 2.9 * k); tag(c, "AL VETRO", 520, 1130, "#ff4db8", 74); }, (k) => { cup(c, 850, 1400, 3.1 * k, { fill: "acqua" }); tag(c, "TAZZA GRANDE", 830, 960, "#ffb547", 62); }]); };
const insQuattro = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.06, dur, 540, 1150);
  fila(c, lt, [0.1, 1.2, 2.0, 3.4], [(k) => { cup(c, 290, 1180, 2.1 * k, { fill: "crema" }); tag(c, "DECA", 290, 850, "#a77bff", 74); }, (k) => { cup(c, 790, 1180, 2.1 * k, { fill: "acqua" }); tag(c, "ORZO", 790, 850, "#ffb547", 74); }, (k) => { cup(c, 290, 1580, 2.1 * k, { fill: "cap" }); tag(c, "GINSENG", 290, 1300, "#45e6ff", 74); }, (k) => { cup(c, 790, 1580, 2.1 * k, { fill: "crema" }); withT(c, 790, 1290, Math.sin(t * 5) * 0.1, k, () => tag(c, "?", 0, 0, "#ff4db8", 170)); }]); };
const insTipi = (c, t, lt, dur) => { insertBg(c); const n = lt < 2.0 ? 0 : lt < 4.2 ? 1 : 2, l = lt - [0, 2.0, 4.2][n]; benchTop(c); insertZoom(c, l, 1, 1.07, 2.2, 540, 1100); const k = prog(l, 0.05, 0.4, E.back);
  if (n === 0) { cup(c, 540, 1440, 3.0, { fill: "crema" }); withT(c, 540, 800, 0, 2.6 * k, () => { ell(c, 0, 0, 84, 84); fillStroke(c, "#fffaf6", 7); rr(c, -14, -112, 28, 26, 5); fillStroke(c, "#ff4db8", 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(l * 9) * 62, Math.sin(l * 9) * 62); c.lineWidth = 8; c.strokeStyle = "#e0393e"; c.stroke(); }); for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(60, 660 + j * 90); c.lineTo(230 - (j % 2) * 50, 660 + j * 90); c.lineWidth = 12; c.lineCap = "round"; c.strokeStyle = "rgba(69,230,255,.7)"; c.stroke(); } }
  if (n === 1) { cup(c, 540, 1440, 3.4, { fill: "acqua" }); for (const [x, y, w, a, col] of [[370, 700, 1, 0, "#fffaf6"], [720, 900, 0.85, 0.5, "#ffd1ea"]]) { const q = prog(l, a, a + 0.35, E.back); withT(c, x, y, 0, w * q, () => { rr(c, -210, -110, 420, 210, 80); fillStroke(c, col, 7); poly(c, [[-40, 92], [40, 92], [10, 160]]); fillStroke(c, col, 7); c.fillStyle = col; c.fillRect(-36, 78, 72, 20); for (let j = 0; j < 3; j++) { ell(c, -80 + j * 80, -5 - Math.max(0, Math.sin(t * 6 - j)) * 22, 20, 20); c.fillStyle = "#ff4db8"; c.fill(); } }); } }
  if (n === 2) { cup(c, 330, 1440, 2.7, { fill: "crema" }); cup(c, 760, 1440, 2.7, { fill: "crema" }); for (let j = 0; j < 3; j++) withT(c, 420 + j * 130, 900 - j * 130 + Math.sin(t * 3 + j) * 12, 0.1, k, () => text(c, "Z", 0, 0, `400 ${120 + j * 50}px Chewy`, "#a77bff")); } };
const insLatte = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1.05, 1.15, dur, 540, 1200); cup(c, 540, 1440, 4.6, { fill: "cap" }); const g = rng(3); for (let k = 0; k < 60; k++) { const p = (lt * 1.1 + g()) % 1; ell(c, 540 + (g() - 0.5) * 340, 720 + p * 390, 7, 7); c.fillStyle = "#7a4526"; c.fill(); } withT(c, 540 + Math.sin(t * 16) * 14, 690, 0, 2, () => { ell(c, 0, 0, 100, 22); fillStroke(c, "#c7ccd6", 5); rr(c, 96, -8, 130, 16, 8); fillStroke(c, "#8a5230", 4); }); };
const STORY = {
  init() { STORY.shots = [
    { t: 0, from: "UGO", to: { x: 500, y: 960, z: 1.6 }, ease: E.io }, VIS.cor(1, 2.2), VIS.ins(2, insTre), VIS.cor(3, 2.4), VIS.ins(4, insAltri), VIS.cor(5, 2.6), VIS.ugo(6, 2.6), VIS.ins(7, insQuattro), VIS.cor(8, 2.5), VIS.ugo(9, 2.2), VIS.cor(10, 2.0),
    VIS.ugo(11), VIS.ins(12, insTipi), VIS.cor(13, 2.5), VIS.ugoc(14), VIS.cor(15, 2.7), VIS.ins(16, insLatte), VIS.cor(17, 2.4), VIS.wide(18)]; },
  shots: [{ t: 0, cam: "WIDE" }], set: () => ({ xmas: 1, night: 0, sun: 1, clockH: 8, clockM: 15 }),
  actors(t) {
    const li = lineAt(t), ugo = PERS.ugo(t), cor = PERS.cor(t), s = cor.st;
    if (li >= 1 && li <= 10) { s.armL = 1.4; s.holdL = (c) => tavoletta(c, 0, 0, 1.0, 0, Math.min(9, li)); s.armR = -1.4 + Math.sin(t * 13) * 0.14; s.holdR = (c) => { rr(c, -5, -60, 10, 66, 4); fillStroke(c, "#c7ccd6", 3); }; }
    if (li === 1) s.face = "proud"; if (li === 3) s.face = "grin"; if (li === 5) { s.face = "shock"; s.look = [-0.8, -0.4]; } if (li === 8) { s.face = "worried"; s.look = [-0.8, -0.5]; }
    if (li === 6) ugo.st.lid = 0.6;
    if (li === 10) { s.face = "shock"; s.armL = 2.3 + Math.sin(t * 15) * 0.3; s.armR = -2.3 + Math.sin(t * 17) * 0.3; cor.x += Math.sin(t * 24) * 6; s.sweat = true; }
    if (li === 11) ugo.st.look = [0.1 + Math.sin(t) * 0.2, 0.1];
    if (li === 13 || li === 14) { s.face = li === 13 && t < T0(13) + 1.2 ? "o" : "sleepy"; s.tilt = 0.1; }
    if (li === 14) { ugo.st.wingR = 1.05; ugo.st.holdR = (c) => { cup(c, 0, 14, 0.95, { fill: "cap" }); steam(c, 0, -60, t, 0.7, 60); }; }
    if (li === 15) { s.face = "angry"; s.shield = true; s.look = [-0.7, -0.5]; }
    if (li >= 17) { s.face = "happy"; s.armR = -1.4; s.holdR = (c) => cup(c, 0, 14, 0.65, { fill: "cap" }); }
    return { ugo, cor, zia: null };
  },
  onCounter(c, t) { drawMachine(c, 125, COUNTER_Y - 32, 0.72); },
  front(c, t, A) { if (lineAt(t) === 10) { const g = rng(8); for (let k = 0; k < 12; k++) { const p = ((t - T0(10)) * (0.35 + g() * 0.3) + g()) % 1; cup(c, 480 + g() * 640, lerp(700, 1260, p), 0.4, { fill: k % 2 ? "crema" : "cap" }); } } },
};
