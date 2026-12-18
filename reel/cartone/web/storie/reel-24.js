// Reel 24 · Chi entra alle tre di notte
"use strict";
function grissini(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => {
    for (const a of [-0.7, 0.7]) withT(c, 0, 0, a, 1, () => { rr(c, -9, -110, 18, 220, 9); fillStroke(c, "#e8b86a", 4); c.fillStyle = "#c98a3a"; for (let k = -4; k <= 4; k++) { ell(c, 0, k * 24, 4, 2); c.fill(); } });
  });
}
function caneSugar(c, x, y, s, rot = 0) { withT(c, x, y, rot, s, () => { rr(c, -40, -18, 80, 36, 5); fillStroke(c, "#d9a066", 4); c.fillStyle = "#7a4a2a"; c.fillRect(-40, -18, 14, 36); text(c, "canna", 8, 0, "700 14px Outfit", "#4a2a14"); }); }
function iconOven(c) { rr(c, -70, -60, 140, 120, 14); c.stroke(); rr(c, -50, -30, 100, 60, 10); c.stroke(); for (const x of [-40, 0, 40]) { c.beginPath(); c.arc(x, -46, 5, 0, TAU); c.stroke(); } }
function iconCross(c) { c.beginPath(); c.moveTo(-20, -70); c.lineTo(20, -70); c.lineTo(20, -20); c.lineTo(70, -20); c.lineTo(70, 20); c.lineTo(20, 20); c.lineTo(20, 70); c.lineTo(-20, 70); c.lineTo(-20, 20); c.lineTo(-70, 20); c.lineTo(-70, -20); c.lineTo(-20, -20); c.closePath(); c.stroke(); }
function iconTruck(c) { rr(c, -90, -50, 110, 80, 8); c.stroke(); c.beginPath(); c.moveTo(20, -20); c.lineTo(60, -20); c.lineTo(84, 10); c.lineTo(84, 30); c.lineTo(20, 30); c.stroke(); for (const x of [-60, 50]) { c.beginPath(); c.arc(x, 40, 16, 0, TAU); c.stroke(); } }
const STORY = {
  init() {
    const S = (i, d = -0.12) => T0(i) + d;
    STORY.shots = [
      { t: 0, from: { x: 880, y: 470, z: 3.2 }, to: { x: 860, y: 520, z: 2.6 }, blur: 0 },
      { t: 1.9, from: { x: 380, y: 1000, z: 1.3 }, to: { x: 400, y: 1010, z: 1.42 }, blur: 1.5 },
      { t: S(1), from: "COR", to: { x: 770, y: 1090, z: 2.6 }, shake: () => 0.15 },
      { t: S(2), from: { x: 470, y: 880, z: 2.2 }, to: { x: 470, y: 880, z: 2.35 } },
      { t: S(3), from: { x: 380, y: 1040, z: 1.3 }, to: { x: 480, y: 1060, z: 1.45 } },
      { t: S(4), from: "CZ", to: { x: 560, y: 1090, z: 2.0 } },
      { t: S(5), from: "ZIA", to: { x: 300, y: 1090, z: 2.55 } },
      { t: S(6), from: "DUE", to: { x: 470, y: 1060, z: 1.6 } },
      { t: S(7), from: "COR", to: { x: 770, y: 1090, z: 2.55 } },
      { t: S(8), from: { x: 470, y: 880, z: 2.2 }, to: { x: 520, y: 820, z: 2.3 } },
      { t: T0(8) + 1.6, from: { x: 880, y: 470, z: 3.4 }, to: { x: 880, y: 470, z: 3.7 }, blur: 0 },
      { t: S(9), from: "ZIA", to: { x: 310, y: 1100, z: 2.5 } },
      { t: S(10), from: "CZ", to: { x: 560, y: 1080, z: 2.05 } },
      { t: S(11), from: "ZIA", to: { x: 320, y: 1090, z: 2.6 } },
      { t: S(12), from: { x: 470, y: 880, z: 2.2 }, to: { x: 470, y: 880, z: 2.4 } },
      { t: S(13), from: "COR", to: { x: 780, y: 1100, z: 2.8 } },
      { t: S(14), from: { x: 600, y: 1050, z: 1.5 }, to: { x: 520, y: 1000, z: 1.6 } },
      { t: S(15), insert: (c, t, lt) => insertNight(c, t, lt, T1(15) - T0(15)) },
      { t: S(16), from: "DUE", to: "WIDE", ease: E.io },
    ];
  },
  shots: [{ t: 0, cam: "WIDE" }],
  set(t) {
    const o = { clockM: t > T0(8) + 1.6 ? Math.min(5, Math.floor((t - T0(8) - 1.6) * 5)) : 0, door: 0 };
    o.door = prog(t, 2.2, 3.4, E.out) * (1 - prog(t, T0(5), T0(5) + 1, E.io));
    if (t > T0(9)) o.clockM = 5;
    if (t > T0(16) - 0.2) { const k = t - T0(16); o.signOn = k < 0.9 ? 0 : k < 1.3 ? (Math.sin(k * 60) > 0 ? 1 : 0) : 1; }
    return o;
  },
  back(c, t) {
    const d = SET.door;
    if (d > 0.05 && t < T0(3) + 0.2) {
      // sagoma controluce sulla porta e nebbia
      c.save(); c.globalAlpha = d; c.fillStyle = rad(c, 265, 1000, 20, 300, [[0, "rgba(255,240,200,.85)"], [1, "rgba(255,240,200,0)"]]); c.fillRect(-10, 620, 220, 580);
      if (t > 3.2) { c.filter = "brightness(0.12)"; drawZia(c, 100, 1196, 0.85, { face: "smile", armL: 0.4, armR: -0.4 }); c.filter = "none"; }
      c.restore();
    }
    if (d > 0.05) { c.save(); for (let k = 0; k < 8; k++) { const x = 0 + ((k * 90 + t * 40) % 500), y = 1150 - (k % 3) * 30; c.globalAlpha = 0.35 * d; ell(c, x, y, 90, 34); c.fillStyle = "#f4f0ff"; c.fill(); } c.restore(); }
  },
  actors(t) {
    const li = lineAt(t);
    const ugo = { x: 470, y: 860, st: ugoState(t) };
    const cor = { x: 790, y: COUNTER_Y, st: corState(t) };
    let zia = null;
    if (li <= 2) { cor.st.face = "worried"; cor.x += Math.sin(t * 40) * 3; cor.st.look = [-0.9, -0.2]; }
    if (li === 0 && t > 2.4) cor.st.face = "shock";
    if (li >= 1 && li <= 3) { cor.st.armL = -0.3; cor.st.armR = 0.3; cor.st.holdR = (c) => grissini(c, -60, -10, 0.7); cor.st.squash = 0.2; }
    if (li === 2) { ugo.st.lid = 0.6; ugo.st.look = [0.7, 0.4]; }
    if (li >= 3) {
      const h = hop(t, T0(3) - 0.1, T0(3) + 1.2, -150, 300, 50);
      zia = { x: h.x, y: COUNTER_Y + h.dy, st: ziaState(t, { apron: true }) };
      if (li === 3) { zia.st.face = "stern"; zia.st.armL = 1.9; zia.st.look = [1, 0]; cor.st.face = "shock"; }
    }
    if (li === 4) { cor.st.face = "amazed"; cor.st.armL = 2.3; cor.st.armR = -2.3; }
    if (li === 5) { zia.st.look = [0.6, 0]; }
    if (li === 6) { const k = prog(t, T0(6) + 0.2, T0(6) + 1.2, E.out); ugo.st.wingL = lerp(-0.72, -0.15, k); }
    if (li === 7) { cor.st.face = "amazed"; cor.st.look = [-0.8, -0.4]; }
    if (li === 8) { ugo.st.look = [-0.3, -0.6]; ugo.st.lid = 0.38; }
    if (li === 9) { zia.st.face = t > T0(9) + 1.2 ? "happy" : "smile"; zia.st.armR = -1.3; zia.st.holdR = (c) => cup(c, 10, 10, 0.5, {}); }
    if (li === 10) { cor.st.armR = -2.0; cor.st.holdR = (c) => croissantIcon(c, 0, 0, 1.8); cor.st.face = "smile"; cor.x = 720; }
    if (li === 11) { zia.st.face = "happy"; zia.st.armR = -1.6; cor.x = 720; cor.st.face = "happy"; }
    if (li === 12) { ugo.st.lid = 0.55; ugo.st.look = [0.6, 0.3]; }
    if (li === 13) { cor.st.face = "sad"; cor.st.squash = 0.25; cor.st.tilt = -0.08; }
    if (li === 14) { cor.st.face = "worried"; cor.st.look = [-1, -0.3]; }
    if (li === 16) { ugo.st.wingR = lerp(0.72, 2.85, prog(t, T0(16) + 0.4, T0(16) + 0.9, E.back)); cor.st.face = "happy"; zia.st.face = "happy"; }
    return { ugo, cor, zia };
  },
  onCounter(c, t) {
    const li = lineAt(t);
    if (li >= 6 && li !== 9) { const k = prog(t, T0(6) + 0.2, T0(6) + 1.2, E.out); cup(c, lerp(470, 400, k), COUNTER_Y + 6, 0.7, {}); caneSugar(c, lerp(470, 470, k), COUNTER_Y - 2, 0.7, 0.2); }
  },
  front(c, t) {
    const li = lineAt(t);
    if (li === 5) { c.save(); for (let k = 0; k < 6; k++) { const a = (t - T0(5)) * 1.2 + k; c.globalAlpha = 0.5 * clamp(1 - (a % 2) / 2); ell(c, 300 + Math.sin(k * 2) * 90, 1100 - ((a * 60) % 160), 18, 18); c.fillStyle = "#fff"; c.fill(); } c.restore(); }
    if (li === 11) { for (let k = 0; k < 4; k++) { const y = 940 - ((t * 80 + k * 60) % 220); withT(c, 260 + k * 30, y, 0, 0.8, () => { c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-26, -10, -14, -30, 0, -16); c.bezierCurveTo(14, -30, 26, -10, 0, 10); fillStroke(c, "#ff4db8", 3); }); } }
    if (li === 16) sparkles(c, 560, 600, t, 6, 180);
  },
};
function insertNight(c, t, lt, dur) {
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, "#0e1240"], [1, "#2a1a50"]]); c.fillRect(0, 0, W, H);
  const r = rng(3); c.fillStyle = "#fff8e0"; for (let k = 0; k < 80; k++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + k); ell(c, r() * W, r() * 900 + 200, 1.5 + 2 * tw, 1.5 + 2 * tw); c.fill(); }
  ell(c, 820, 420, 70, 70); c.fillStyle = "#fff6d8"; c.fill(); ell(c, 850, 400, 64, 64); c.fillStyle = "#14185a"; c.fill();
  c.fillStyle = "#120c2a"; for (const [x, w, h] of [[0, 220, 520], [200, 180, 680], [360, 260, 460], [600, 200, 620], [790, 290, 540]]) c.fillRect(x, H - h, w, h);
  const rw = rng(9); for (let k = 0; k < 60; k++) { if (rw() > 0.55) { c.fillStyle = "#ffd36b"; c.fillRect(rw() * W, H - 100 - rw() * 500, 16, 20); } }
  // tre icone al neon che si accendono una dopo l'altra
  const icons = [[iconOven, 270, 920, "#ffb547", 0.25], [iconCross, 540, 820, "#45e6ff", 0.42], [iconTruck, 810, 920, "#ff4db8", 0.58]];
  for (const [fn, x, y, col, at] of icons) {
    const k = prog(lt, dur * at - 0.3, dur * at, E.back); if (k <= 0) continue;
    withT(c, x, y, 0, 0.6 + 0.6 * k, () => { c.save(); c.shadowColor = col; c.shadowBlur = 30; c.strokeStyle = col; c.lineWidth = 10; c.lineJoin = "round"; fn(c); c.restore(); });
  }
  const g = prog(lt, dur * 0.75, dur, E.io); c.fillStyle = `rgba(255,77,184,${0.12 * g})`; c.fillRect(0, 0, W, H);
}
