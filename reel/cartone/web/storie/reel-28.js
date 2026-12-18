// Reel 28 · Cose che senti solo in un bar alle tre
"use strict";
function taccuino(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => { rr(c, -36, -48, 72, 96, 6); fillStroke(c, "#fff6ec", 4); c.fillStyle = "#ff4db8"; c.fillRect(-36, -48, 72, 14); for (let k = 0; k < 4; k++) { c.fillStyle = "#c9b8c0"; c.fillRect(-26, -20 + k * 16, 52, 3); } });
}
function matita(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => { rr(c, -6, -90, 12, 80, 3); fillStroke(c, "#ffb547", 3); poly(c, [[-6, -10], [6, -10], [0, 10]]); fillStroke(c, "#f3d2a8", 3); });
}
function straccio(c, x, y, s, t) { withT(c, x, y, Math.sin(t * 7) * 0.4, s, () => { smooth(c, [[-40, -20], [10, -34], [44, -8], [30, 26], [-20, 30], [-46, 6]]); fillStroke(c, "#45e6ff", 4); }); }
// pagine del taccuino: numero scritto a mano e scarabocchio
const DOODLE = {
  1: (c, k, t) => { rr(c, -150, -90, 300, 180, 20); c.strokeStyle = "#ff4db8"; c.lineWidth = 10; c.shadowColor = "#ff4db8"; c.shadowBlur = 20 * k; c.stroke(); c.shadowBlur = 0; glowText(c, "h24", 0, 6, "400 110px Chewy", "#ff4db8", "#ff4db8", 20 * k); },
  2: (c, k, t) => { cup(c, -40, 90, 2.2, { fill: "crema" }); for (let i = 0; i < 3; i++) text(c, "z", 120 + i * 50, -60 - i * 50 + Math.sin(t * 3 + i) * 8, `400 ${60 + i * 20}px Chewy`, "#a77bff"); },
  3: (c, k, t) => { cup(c, 0, 90, 2.2, { fill: "crema" }); withT(c, 0, -110, 0, 1 + Math.sin(t * 6) * 0.06, () => { c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-90, -20, -50, -90, 0, -40); c.bezierCurveTo(50, -90, 90, -20, 0, 40); c.fillStyle = "#ff4db8"; c.fill(); }); },
  4: (c, k, t) => { croissantIcon(c, -80, 40, 3.2); ell(c, 120, -60, 70, 70); c.fillStyle = "#ffd36b"; c.fill(); ell(c, 150, -80, 62, 62); c.fillStyle = "#fff6ec"; c.fill(); },
  5: (c, k, t) => { for (const [x, y, s] of [[0, 0, 2.2], [-150, -90, 0.9], [150, -110, 0.7]]) withT(c, x, y, 0, s * (1 + Math.sin(t * 5 + x) * 0.05), () => { c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-90, -20, -50, -90, 0, -40); c.bezierCurveTo(50, -90, 90, -20, 0, 40); c.fillStyle = "#ff4db8"; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }); },
};
function insertTaccuino(c, t, lt, n) {
  insertBg(c, "#1c1119");
  c.save(); insertZoom(c, lt, 1.02, 1.1, 3, 540, 1000);
  withT(c, 540, 1000, -0.05, 1, () => {
    rr(c, -400, -560, 800, 1120, 24); fillStroke(c, "#fff6ec", 8);
    c.fillStyle = "#ff4db8"; c.fillRect(-400, -560, 800, 70);
    for (let k = 0; k < 14; k++) { c.fillStyle = "#d9cdd3"; c.fillRect(-340, -420 + k * 70, 680, 4); }
    c.fillStyle = "#ffb0c8"; c.fillRect(-300, -490, 5, 1050);
    for (let k = 0; k < 7; k++) { ell(c, -300 + k * 100, -560, 16, 16); fillStroke(c, "#c7ccd6", 4); }
    const kn = prog(lt, 0.05, 0.4, E.back);
    withT(c, -220, -330, -0.1, kn, () => text(c, String(n), 0, 0, "400 220px Chewy", "#4a2233"));
    // tacche: una per ogni frase raccolta
    for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(60 + i * 44, -380); c.lineTo(80 + i * 44, -270); c.lineWidth = 10; c.lineCap = "round"; c.strokeStyle = i === n - 1 ? `rgba(255,77,184,${kn})` : "#4a2233"; c.stroke(); }
    const kd = prog(lt, 0.3, 1.0, E.out);
    c.save(); c.beginPath(); c.rect(-400, -200, 800 * kd, 700); c.clip(); withT(c, 0, 150, 0, 1, () => DOODLE[n](c, kd, t)); c.restore();
  });
  // la matita che scrive
  const px = lerp(-100, 300, prog(lt, 0.3, 1.0)) + Math.sin(lt * 20) * 10;
  matita(c, 540 + px, 1050 + Math.cos(lt * 17) * 14, 2.2, 0.5);
  c.restore();
}
const STORY = {
  init() {
    const S = (i, d = -0.12) => T0(i) + d;
    const page = (i, n) => ({ t: T0(i) + 1.3, insert: (c, t, lt) => insertTaccuino(c, t, lt, n) });
    STORY.shots = [
      { t: 0, from: "WIDE", to: { x: 560, y: 1010, z: 1.25 }, ease: E.io },
      { t: S(1), from: "COR", to: { x: 780, y: 1090, z: 2.5 } },
      { t: S(2), from: "UGOC", to: { x: 500, y: 960, z: 1.85 } }, page(2, 1),
      { t: S(3), from: { x: 470, y: 900, z: 2.05 }, to: { x: 470, y: 900, z: 2.2 } }, page(3, 2),
      { t: S(4), from: "COR", to: { x: 780, y: 1090, z: 2.7 } },
      { t: S(5), from: "DUE", to: { x: 580, y: 1020, z: 1.55 } },
      { t: S(6), from: "UGOC", to: { x: 500, y: 960, z: 1.8 } }, page(6, 3),
      { t: S(7), from: "COR", to: { x: 770, y: 1090, z: 2.6 } },
      { t: S(8), from: { x: 470, y: 880, z: 2.3 }, to: { x: 470, y: 880, z: 2.5 } },
      { t: S(9), from: "UGOC", to: { x: 500, y: 960, z: 1.8 } }, page(9, 4),
      { t: S(10), from: "COR", to: { x: 780, y: 1090, z: 2.8 } },
      { t: S(11), from: "UGO", to: { x: 470, y: 900, z: 2.2 } }, page(11, 5),
      { t: S(12), from: "CZ", to: { x: 520, y: 1060, z: 1.6 } },
      { t: S(13), from: { x: 300, y: 950, z: 1.6 }, to: { x: 420, y: 1000, z: 1.3 }, ease: E.io },
      { t: S(14), from: { x: 420, y: 1000, z: 1.3 }, to: "WIDE", ease: E.io },
    ];
  },
  shots: [{ t: 0, cam: "WIDE" }],
  set(t) {
    const dur = TL.durata, mins = Math.floor(lerp(0, 175, t / dur));
    const dawn = prog(t, T0(12), T0(13) + 1.5, E.io);
    return { night: 1, xmas: 1, dawn, clockH: 3 + Math.floor(mins / 60), clockM: mins % 60 };
  },
  actors(t) {
    const li = lineAt(t);
    const ugo = { x: 470, y: 860, st: ugoState(t) };
    const cor = { x: 790, y: COUNTER_Y, st: corState(t) };
    // Ugo asciuga una tazzina
    if (li !== 8 && li < 13) { ugo.st.wingR = 1.05; ugo.st.holdR = (c) => { cup(c, 0, 10, 1.0, { fill: false }); straccio(c, 55 + Math.sin(t * 7) * 12, -40, 0.55, t); }; }
    // Cornelio cronista: taccuino e matita
    cor.st.armL = 1.3; cor.st.armR = -1.3 + Math.sin(t * 12) * (speaking("ugo", t) ? 0.12 : 0);
    cor.st.holdL = (c) => taccuino(c, 0, 0, 1); cor.st.holdR = (c) => matita(c, 0, 0, 0.9, -0.4);
    cor.st.look = [0.2, 0.4];
    if (li === 1) { cor.st.face = "proud"; cor.st.look = [-0.5, -0.3]; }
    if (li === 4) { cor.st.face = "o"; cor.st.look = [-0.8, -0.4]; }
    if (li === 5 || li === 6) { const k = prog(t, T0(5) + 1, T0(5) + 2.5); if (li === 5 && k > 0 && k < 1) cor.st.face = "o"; else cor.st.face = "sleepy"; }
    if (li === 7) { cor.st.face = "amazed"; cor.st.look = [-0.8, -0.4]; }
    if (li === 8) { ugo.st.lid = 0.3; cor.st.face = "amazed"; }
    if (li === 9) { cor.st.face = "sleepy"; cor.st.tilt = 0.35; cor.x = 820; }
    if (li === 10) { cor.st.face = "grin"; cor.st.look = [-0.8, -0.4]; }
    if (li === 11) { cor.st.face = "happy"; }
    if (li === 12) { cor.st.face = "sleepy"; cor.st.look = [-0.9, -0.4]; }
    if (li >= 13) { cor.st.face = "happy"; cor.st.holdR = null; cor.st.armR = -2.4; ugo.st.look = [-0.7, 0.1]; }
    return { ugo, cor, zia: null };
  },
  onCounter(c, t) {
    const li = lineAt(t);
    drawMachine(c, 125, COUNTER_Y - 32, 0.72);
    if (li === 5 || li === 6) cup(c, 640, COUNTER_Y + 6, 0.7, { fill: "crema" });
    if (li === 5) steam(c, 640, COUNTER_Y - 55, t, 0.6, 70);
  },
  front(c, t) {
    const li = lineAt(t);
    // cuscino di schiuma su cui si appoggia Cornelio
    if (li === 9) { puff(c, 930, 1150, 70, 0.95); }
    if (li === 8) sparkles(c, 470, 820, t, 6, 200);
    if (li >= 13) { const k = prog(t, T0(13), T0(13) + 2); c.fillStyle = `rgba(255,190,120,${0.12 * k})`; c.fillRect(-500, -500, 2100, 2900); }
  },
};
