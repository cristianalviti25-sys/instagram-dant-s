// Reel 27 · La guerra dell'«offro io»
"use strict";
function banconota(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => {
    rr(c, -60, -32, 120, 64, 6); fillStroke(c, "#a8d8b0", 4);
    rr(c, -50, -24, 100, 48, 4); c.lineWidth = 2; c.strokeStyle = "#5c9a6a"; c.stroke();
    ell(c, 0, 0, 16, 16); c.fillStyle = "#7cbf8c"; c.fill(); text(c, "€", 0, 1, "700 22px Outfit", "#2f6b40");
  });
}
function mestolo(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => {
    rr(c, -7, -170, 14, 170, 7); fillStroke(c, "#c7ccd6", 4);
    ell(c, 0, -190, 46, 34); fillStroke(c, "#d9dde4", 5); ell(c, 0, -200, 34, 14); c.fillStyle = "#aab1bc"; c.fill();
  });
}
function gladio(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => {
    poly(c, [[-11, -20], [11, -20], [9, -170], [0, -196], [-9, -170]]); fillStroke(c, "#dfe4ea", 4);
    rr(c, -34, -26, 68, 14, 6); fillStroke(c, "#d6a23a", 4); rr(c, -8, -12, 16, 44, 6); fillStroke(c, "#7a3d2a", 4); ell(c, 0, 36, 12, 12); fillStroke(c, "#d6a23a", 4);
  });
}
function moneta(c, x, y, s) { ell(c, x, y, 26 * s, 26 * s); fillStroke(c, "#ffcf5a", 4); ell(c, x, y, 16 * s, 16 * s); c.lineWidth = 2; c.strokeStyle = "#c48a1c"; c.stroke(); }
function cassa(c, x, y, s, t, din) {
  withT(c, x, y, 0, s, () => {
    // cassetto che si apre
    rr(c, -120, -30 + din * 0, 240, 34, 6); fillStroke(c, "#3a2a2e", 4);
    if (din > 0) { rr(c, -110, -4, 220, 30 * din, 4); fillStroke(c, "#e9d9c8", 4); }
    poly(c, [[-130, -30], [130, -30], [110, -170], [-110, -170]]); fillStroke(c, "#ff4db8", 5);
    rr(c, -80, -230, 160, 60, 8); fillStroke(c, "#2b2f38", 4);
    glowText(c, din > 0.5 ? "PACE" : "0,00", 0, -200, "700 34px Outfit", "#45e6ff", "#45e6ff", 12);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { rr(c, -80 + k * 42, -150 + r * 36, 32, 26, 5); fillStroke(c, "#fff6ec", 3); }
  });
}
function insertRomana(c, t, lt, dur) {
  insertBg(c, "#1d1118"); benchTop(c);
  c.save(); insertZoom(c, lt, 1, 1.08, dur, 540, 1150);
  const sep = prog(lt, 0.1, 0.8, E.back);
  const xL = lerp(420, 280, sep), xR = lerp(660, 800, sep);
  cup(c, xL, 1250, 3.3, { fill: "crema" }); cup(c, xR, 1250, 3.3, { fill: "crema" });
  // linea tratteggiata che divide
  const d = prog(lt, 0.6, 1.1); if (d > 0) { c.save(); c.setLineDash([30, 22]); c.lineWidth = 10; c.strokeStyle = "#ff4db8"; c.shadowColor = "#ff4db8"; c.shadowBlur = 16; c.beginPath(); c.moveTo(540, 800); c.lineTo(540, 800 + 700 * d); c.stroke(); c.restore(); }
  // una moneta a testa
  for (const [x, at] of [[xL, 1.1], [xR, 1.5]]) { const k = prog(lt, at, at + 0.4, E.in); if (k > 0) moneta(c, x + 140, lerp(650, 1262, k), 1.8); }
  c.restore();
}
const STORY = {
  init() {
    const S = (i, d = -0.12) => T0(i) + d;
    STORY.shots = [
      { t: 0, from: "WIDE", to: { x: 560, y: 1020, z: 1.25 }, ease: E.io },
      { t: S(1), from: "COR", to: { x: 770, y: 1090, z: 2.5 } },
      { t: S(2), from: "ZIA", to: { x: 310, y: 1090, z: 2.5 } },
      { t: S(3), from: "COR", to: { x: 780, y: 1080, z: 2.8 }, shake: (t) => 1 - prog(t, T0(3), T0(3) + 0.5) },
      { t: S(4), from: "ZIA", to: { x: 300, y: 1080, z: 2.8 }, shake: (t) => 1 - prog(t, T0(4), T0(4) + 0.5) },
      { t: S(5), from: { x: 470, y: 900, z: 2.05 }, to: { x: 470, y: 900, z: 2.25 } },
      { t: S(6), from: "CZ", to: { x: 560, y: 1080, z: 2.0 }, shake: (t) => 0.4 },
      { t: S(7), from: "ZIA", to: { x: 300, y: 1090, z: 2.6 } },
      { t: S(8), from: "UGOC", to: { x: 500, y: 960, z: 1.9 } },
      { t: S(9), from: "COR", to: { x: 780, y: 1090, z: 2.7 } },
      { t: S(10), from: { x: 470, y: 900, z: 2.0 }, to: { x: 470, y: 900, z: 2.1 } },
      { t: T0(10) + 0.9, insert: (c, t, lt) => insertRomana(c, t, lt, T1(10) - T0(10) - 0.9) },
      { t: S(11), from: "ZIA", to: { x: 310, y: 1090, z: 2.5 } },
      { t: S(12), from: { x: 700, y: 1040, z: 1.5 }, to: { x: 780, y: 1060, z: 1.7 } },
      { t: S(13), from: "COR", to: { x: 770, y: 1090, z: 2.5 } },
      { t: S(14), from: "ZIA", to: { x: 310, y: 1090, z: 2.45 } },
      { t: S(15), from: "DUE", to: "WIDE", ease: E.io },
    ];
  },
  shots: [{ t: 0, cam: "WIDE" }],
  set: (t) => ({ xmas: 1, night: 0, sun: 1, clockH: 9, clockM: 30 }),
  actors(t) {
    const li = lineAt(t);
    const ugo = { x: 470, y: 860, st: ugoState(t) };
    const cor = { x: 790, y: COUNTER_Y, st: corState(t) };
    const zia = { x: 300, y: COUNTER_Y, st: ziaState(t) };
    const war = li >= 1 && li <= 9;
    if (li === 0) { ugo.st.look = [0, 0.1]; ugo.st.lid = 0.5; }
    if (war) { cor.st.armR = -2.0; cor.st.holdR = (c) => banconota(c, 0, -10, 0.8, -0.3); zia.st.armL = 2.0; zia.st.holdL = (c) => banconota(c, 0, -10, 0.8, 0.3); }
    if (li === 1) cor.st.face = "grin";
    if (li === 2 || li === 7) zia.st.face = "stern";
    if (li >= 3 && li <= 9) { cor.st.shield = true; cor.st.armL = 1.5; cor.st.armR = -2.6 + Math.sin(t * 5) * 0.15; cor.st.holdR = (c) => gladio(c, 0, 0, 0.8); cor.st.face = li === 9 ? "amazed" : "angry"; cor.st.look = [-0.9, 0]; }
    if (li >= 4 && li <= 9) { zia.st.face = "stern"; zia.st.armL = 2.6 + Math.sin(t * 5 + 1) * 0.15; zia.st.holdL = (c) => mestolo(c, 0, 0, 0.8); zia.st.look = [0.9, 0]; }
    if (li === 5) { ugo.st.look = [0, 0.1]; }
    if (li === 6) { cor.x = 760 + Math.sin(t * 14) * 8; zia.x = 330 + Math.sin(t * 14 + 2) * 8; }
    if (li === 8) { ugo.st.wingR = lerp(0.72, 2.95, prog(t, T0(8) + 0.3, T0(8) + 0.8, E.back)); }
    if (li === 10) { ugo.st.wingR = 2.95; }
    if (li === 11) { zia.st.face = "smile"; zia.st.look = [0.5, -0.6]; }
    if (li === 12) { ugo.st.wingR = lerp(0.72, 1.0, prog(t, T0(12) + 0.6, T0(12) + 0.9)); cor.st.face = "happy"; zia.st.face = "happy"; }
    if (li === 13) { cor.st.face = "grin"; cor.st.armR = -2.0; cor.st.look = [-0.9, 0]; }
    if (li === 14) { zia.st.face = "smile"; zia.st.look = [0.9, 0]; }
    if (li === 15) { cor.st.face = "happy"; zia.st.face = "happy"; }
    return { ugo, cor, zia };
  },
  onCounter(c, t) {
    const li = lineAt(t);
    cup(c, 410, COUNTER_Y + 6, 0.7, { fill: "crema" }); cup(c, 660, COUNTER_Y + 6, 0.7, { fill: "crema" });
    const din = li >= 12 ? prog(t, T0(12) + 0.8, T0(12) + 1.1, E.back) : 0;
    cassa(c, 990, COUNTER_Y + 4, 0.85, t, din);
    if (li >= 11) { moneta(c, 470, COUNTER_Y + 10, 0.8); moneta(c, 720, COUNTER_Y + 10, 0.8); }
  },
  front(c, t) {
    const li = lineAt(t);
    if (li === 6) { const rg = rng(8); for (let k = 0; k < 14; k++) { const ph = (t * (0.5 + rg() * 0.5) + rg()) % 1; banconota(c, 200 + rg() * 700, lerp(600, 1400, ph), 0.6, t * 2 * (rg() - 0.5) + k); } }
    if (li === 12) { const k = prog(t, T0(12) + 0.8, T0(12) + 1.6, E.out); if (k > 0 && k < 1) sparkles(c, 990, 1000, t, 6, 120 * k); }
  },
};
