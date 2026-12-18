// Reel 22 · Lo zucchero che galleggia
"use strict";
function glassCup(c, x, y, s, o = {}) {
  // bicchierino di vetro con caffè chiaro (vista laterale)
  withT(c, x, y, 0, s, () => {
    const lv = o.level ?? 0.75;
    c.save(); poly(c, [[-60, -150], [60, -150], [48, 0], [-48, 0]]); c.clip();
    c.fillStyle = "rgba(220,235,245,.35)"; c.fillRect(-70, -160, 140, 170);
    const ty = -150 * lv; c.fillStyle = o.col || "rgba(150,100,60,.85)"; c.fillRect(-70, ty, 140, 160);
    c.fillStyle = "rgba(200,160,110,.8)"; c.fillRect(-70, ty, 140, 6);
    if (o.inside) o.inside(c, ty);
    c.restore();
    poly(c, [[-60, -150], [60, -150], [48, 0], [-48, 0]]); fillStroke(c, null, 5);
    c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(-46, -138, 8, 120);
  });
}
function cremaTop(c, r, t, o = {}) {
  c.fillStyle = rad(c, 0, 0, 0, r, [[0, "#e2a865"], [0.55, "#c47b3c"], [1, "#7a3e18"]]); c.fillRect(-r, -r, 2 * r, 2 * r);
  const rg = rng(21); c.fillStyle = "rgba(90,40,15,.35)";
  for (let k = 0; k < 160; k++) { const a = rg() * TAU, d = Math.sqrt(rg()) * r; ell(c, Math.cos(a) * d, Math.sin(a) * d, 4 + rg() * 5, 2 + rg() * 2, a); c.fill(); }
  c.strokeStyle = "rgba(255,225,170,.5)"; c.lineWidth = 6;
  c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * 0.25 + t * 0.15, d = i * r / 64; i ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(0, 0); } c.stroke();
  // apertura col cucchiaino (o.gap 0..1)
  if (o.gap > 0) {
    c.fillStyle = "#3a1a0c"; ell(c, 0, 0, r * 0.7 * Math.min(1, o.len ?? 1), 18 * o.gap, 0.4); c.fill();
    c.strokeStyle = "rgba(255,220,160,.6)"; c.lineWidth = 4; ell(c, 0, 0, r * 0.7 * Math.min(1, o.len ?? 1), 18 * o.gap + 3, 0.4); c.stroke();
  }
  // zucchero
  if (o.sugar !== undefined) {
    const sk = o.sugar; // 0 sopra, 1 affondato
    const rg2 = rng(5);
    for (let k = 0; k < 70; k++) { const a = rg2() * TAU, d = Math.sqrt(rg2()) * (60 + sk * 40); c.globalAlpha = clamp(1 - sk * 1.1); ell(c, Math.cos(a) * d + 10, Math.sin(a) * d - 10, 5, 5); c.fillStyle = "#fffdf8"; c.fill(); c.lineWidth = 1.5; c.strokeStyle = "rgba(120,80,60,.5)"; c.stroke(); }
    c.globalAlpha = 1;
    if (sk > 0.2) { c.fillStyle = `rgba(120,60,25,${0.35 * clamp((sk - 0.2) * 2)})`; ell(c, 10, -10, 90, 90); c.fill(); }
  }
}
const STORY = {
  init() {
    const S = (i, d = -0.12) => T0(i) + d;
    this.L = (i) => [T0(i), T1(i)];
    this.shots = [
      { t: 0, from: "UGO", to: { x: 490, y: 860, z: 2.25 } },
      { t: S(1), from: "DUE", to: { x: 640, y: 1050, z: 1.55 } },
      { t: S(2), insert: insertSink },
      { t: T0(2) + 2.7, from: { x: 470, y: 880, z: 2.15 }, to: { x: 470, y: 880, z: 2.3 } },
      { t: S(3), from: "COR", to: { x: 780, y: 1090, z: 2.6, r: 0.03 } },
      { t: S(4), insert: insertGrind },
      { t: S(5), insert: insertPour },
      { t: S(6), from: "COR", to: { x: 760, y: 1080, z: 2.2, r: -0.03 } },
      { t: S(7), from: "DUE", to: { x: 560, y: 1080, z: 1.7 } },
      { t: T0(7) + 1.55, insert: (c, t, lt) => insertTop(c, t, lt, "crema") },
      { t: S(8), insert: (c, t, lt) => insertTop(c, t, lt, "zucchero") },
      { t: S(9), insert: (c, t, lt) => insertTop(c, t, lt, "cucchiaino") },
      { t: S(10), from: "COR", to: { x: 770, y: 1080, z: 2.6 } },
      { t: S(11), from: { x: 470, y: 880, z: 2.3 }, to: { x: 470, y: 870, z: 2.5 } },
      { t: S(12), from: "UGOC", to: { x: 600, y: 1000, z: 1.85 } },
      { t: S(13), from: { x: 470, y: 880, z: 2.2 }, to: { x: 470, y: 870, z: 2.6 } },
      { t: S(14), from: "DUE", to: "WIDE", ease: E.io },
    ];
    STORY.shots = this.shots;
  },
  shots: [{ t: 0, cam: "WIDE" }],
  actors(t) {
    const li = lineAt(t);
    const ugo = { x: 470, y: 860, st: ugoState(t) };
    // riga 0: Ugo mostra la bustina di zucchero
    if (li <= 0) { const k = prog(t, 0.6, 1.3, E.back); ugo.st.wingR = lerp(0.72, 2.85, k); ugo.st.holdR = (c) => sugarPacket(c, 0, 0, 1.4, -0.3); }
    if (li === 2) { ugo.st.brow = 0.6; ugo.st.lid = 0.5; }
    if (li === 7) { const k = prog(t, T0(7), T0(7) + 0.8, E.out); ugo.st.wingR = lerp(1.6, 0.72, k); ugo.st.holdR = k < 1 ? (c) => cup(c, 0, 40, 0.75, {}) : null; }
    if (li === 11) { ugo.st.lid = 0.62; }
    if (li === 13) { ugo.st.look = [0, 0.1]; ugo.st.lid = 0.3; if (t > T0(13) + 0.9) ugo.st.face = "happy"; }
    if (li === 14) { ugo.st.wingR = 0.95; }
    // Cornelio
    let cx = 780, cy = COUNTER_Y;
    const cor = { x: cx, y: cy, st: corState(t) };
    if (li <= 0) cor.x = 1400;
    if (li === 1) { const h = hop(t, T0(1) - 0.2, T0(1) + 0.9, 1250, 780, 60); cor.x = h.x; cor.y = cy + h.dy; cor.st.face = "grin"; cor.st.armR = lerp(-0.5, -2.6, prog(t, T0(1) + 0.8, T0(1) + 1.2, E.back)); cor.st.holdR = (c) => glassCup(c, 0, 0, 0.55, {}); }
    if (li === 2) { cor.st.face = "worried"; cor.st.holdR = (c) => glassCup(c, 0, 0, 0.55, {}); }
    if (li === 3) { cor.st.face = t < T0(3) + 0.9 ? "shock" : "worried"; cor.st.armL = 2.6; cor.st.armR = -2.6; }
    if (li === 6) { cor.st.face = "shout"; cor.st.shield = true; cor.st.kick = Math.max(0, Math.sin(t * 14)) * 0.6; cor.st.armR = -2.2 + Math.sin(t * 8) * 0.2; }
    if (li === 7) { cor.st.look = [-0.8, 0.6]; cor.st.face = "o"; }
    if (li === 10) { cor.st.face = "amazed"; cor.st.armL = 2.4; cor.st.armR = -2.4; cor.y = cy - Math.abs(Math.sin((t - T0(10)) * 7)) * 20 * clamp(T1(10) - t); }
    if (li === 12) { cor.st.look = [0, 0.3]; cor.st.armR = -2.0; cor.st.face = "smile"; cor.x = 760; }
    if (li === 13) { cor.st.look = [-0.7, -0.4]; cor.st.face = "o"; }
    if (li === 14) { cor.st.face = "happy"; cor.st.holdR = (c) => cup(c, 0, 10, 0.5, {}); cor.st.armR = -1.6; }
    return { ugo, cor };
  },
  onCounter(c, t) {
    drawMachine(c, 125, COUNTER_Y - 32, 0.72, { gauge: 0.6 + 0.05 * Math.sin(t * 3) });
    const li = lineAt(t);
    if (li >= 7) cup(c, 620, COUNTER_Y + 6, 0.8, {});
    if (li === 6) neonTimer(c, 880, 870, 0.5, 12 + 13 * prog(t, T0(6), T1(6), E.lin));
  },
  front(c, t) {
    const li = lineAt(t);
    if (li === 10) sparkles(c, 780, 980, t, 7, 140);
    if (li === 14) steam(c, 620, COUNTER_Y - 50, t, 0.8, 90);
  },
  flash: (t) => 0,
};
// --- inserti ---
function insertSink(c, t, lt) {
  insertBg(c); benchTop(c);
  c.save(); insertZoom(c, lt, 1, 1.1, 2.6, 540, 1150);
  glassCup(c, 540, 1420, 4.3, {
    inside: (c2, ty) => {
      const k = clamp((lt - 0.35) / 0.5); // zolletta che cade e affonda subito
      const y = lt < 0.35 ? lerp(-320, ty, E.in(lt / 0.35)) : lerp(ty + 10, -14, E.out(k));
      sugarCube(c2, 6, y, 0.75, lt * 2);
      if (lt > 0.35) for (let b = 0; b < 6; b++) { const bt = (lt - 0.35) * 1.6 - b * 0.12; if (bt > 0 && bt < 1) { ell(c2, -10 + b * 7, lerp(y, ty, bt), 3, 3); c2.strokeStyle = "rgba(255,255,255,.7)"; c2.lineWidth = 1; c2.stroke(); } }
    },
  });
  if (lt < 0.35) sugarCube(c, 560, lerp(420, 1420 - 4.3 * 112, E.in(lt / 0.35)), 2.4, lt * 4);
  // schizzi
  const sp = clamp((lt - 0.35) / 0.4);
  if (sp > 0 && sp < 1) for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.35; ell(c, 540 + Math.cos(a) * 140 * sp, 1000 + Math.sin(a) * 160 * sp + 300 * sp * sp, 12, 16); c.fillStyle = "rgba(150,100,60,.9)"; c.fill(); }
  c.restore();
}
function insertGrind(c, t, lt) {
  const dur = T1(4) - T0(4);
  insertBg(c, "#24141c");
  c.save(); insertZoom(c, lt, 1.05, 1.15, dur, 540, 1100);
  // macinino in alto
  rr(c, 380, 220, 320, 360, 30); fillStroke(c, lin(c, 380, 0, 700, 0, [[0, "#2b2f38"], [1, "#4a505c"]]), 6);
  text(c, "h24", 540, 330, "700 54px Outfit", "#ff8fd0");
  poly(c, [[500, 580], [580, 580], [565, 650], [515, 650]]); fillStroke(c, "#8b929c", 6);
  // bilancina con i grammi
  const g = 7 * prog(lt, 0.2, dur * 0.55, E.out);
  rr(c, 300, 1420, 480, 140, 20); fillStroke(c, "#2a1f24", 6);
  rr(c, 600, 1450, 150, 80, 10); fillStroke(c, "#0f0a10", 4, "#45e6ff");
  glowText(c, `${g.toFixed(1)} g`, 675, 1492, "400 46px 'Tilt Neon'", "#bff6ff", "#45e6ff", 14);
  // portafiltro con il caffè
  rr(c, 300, 1220, 480, 170, 40); fillStroke(c, lin(c, 0, 1220, 0, 1390, [[0, "#d9dde4"], [1, "#8b929c"]]), 6);
  rr(c, 760, 1270, 300, 60, 30); fillStroke(c, "#2a1f24", 6);
  const fillk = g / 7;
  c.save(); rr(c, 330, 1180, 420, 70, 20); c.clip();
  c.fillStyle = "#4a2814"; ell(c, 540, 1250 - fillk * 40, 210, 50 * fillk + 4); c.fill();
  c.fillStyle = "rgba(255,200,150,.15)"; for (let k = 0; k < 40; k++) { ell(c, 360 + ((k * 61) % 360), 1236 - ((k * 37) % 30) * fillk, 3, 3); c.fill(); }
  c.restore();
  rr(c, 320, 1176, 440, 80, 24); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  // macinato che cade
  if (lt < dur * 0.55) { c.fillStyle = "#3a2010"; for (let k = 0; k < 40; k++) { const y = 660 + ((k * 47 + lt * 900) % 560); ell(c, 540 + Math.sin(k * 3.1) * 18, y, 5, 5); c.fill(); } }
  // pressino che scende dritto
  const pk = prog(lt, dur * 0.6, dur * 0.8, E.back), py = lerp(700, 1090, pk) + (lt > dur * 0.8 ? Math.sin((lt - dur * 0.8) * 30) * 4 * Math.exp(-(lt - dur * 0.8) * 6) : 0);
  if (lt > dur * 0.5) {
    c.globalAlpha = clamp((lt - dur * 0.5) * 5);
    rr(c, 505, py - 220, 70, 200, 30); fillStroke(c, "#2a1f24", 6);
    rr(c, 360, py - 30, 360, 60, 16); fillStroke(c, lin(c, 0, py - 30, 0, py + 30, [[0, "#eef1f5"], [1, "#9aa1ad"]]), 6);
    c.globalAlpha = 1;
    if (pk > 0.9) { c.strokeStyle = "#45e6ff"; c.lineWidth = 5; c.setLineDash([16, 12]); c.beginPath(); c.moveTo(280, py + 32); c.lineTo(800, py + 32); c.stroke(); c.setLineDash([]); }
  }
  c.restore();
}
function insertPour(c, t, lt) {
  const dur = T1(5) - T0(5);
  insertBg(c, "#1f1219"); benchTop(c);
  c.save(); insertZoom(c, lt, 1.0, 1.1, dur, 540, 1000);
  // gruppo erogatore
  rr(c, 300, 300, 480, 220, 30); fillStroke(c, lin(c, 0, 300, 0, 520, [[0, "#eef1f5"], [1, "#9aa1ad"]]), 6);
  rr(c, 340, 520, 400, 90, 26); fillStroke(c, "#7d848f", 6);
  rr(c, 740, 540, 300, 50, 25); fillStroke(c, "#2a1f24", 6);
  for (const x of [500, 580]) { poly(c, [[x - 18, 610], [x + 18, 610], [x + 8, 680], [x - 8, 680]]); fillStroke(c, "#9aa1ad", 5); }
  // filo di caffè come miele
  const flow = prog(lt, 0.3, 0.9, E.out) * (1 - prog(lt, dur - 0.4, dur, E.lin));
  if (flow > 0) for (const x of [500, 580]) {
    c.beginPath(); for (let i = 0; i <= 20; i++) { const y = lerp(680, 1180, i / 20); const xx = x + (x === 500 ? 1 : -1) * (i / 20) * 18 + Math.sin(i * 0.9 - lt * 9) * 2; i ? c.lineTo(xx, y) : c.moveTo(xx, y); }
    c.lineWidth = 12 * flow; c.strokeStyle = "#7a3f16"; c.stroke(); c.lineWidth = 4 * flow; c.strokeStyle = "#d18a45"; c.stroke();
  }
  cup(c, 540, 1360, 2.6, { fill: "crema" });
  c.restore();
  neonTimer(c, 540, 1660, 1.2, 25 * prog(lt, 0.2, dur - 0.1, E.lin));
}
function insertTop(c, t, lt, mode) {
  insertBg(c, "#1d1118");
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, "#efe6e2"], [1, "#d8ccc8"]]); c.fillRect(0, 0, W, H);
  c.save();
  const i = mode === "crema" ? 7 : mode === "zucchero" ? 8 : 9, dur = mode === "crema" ? T1(7) - T0(7) - 1.55 : T1(i) - T0(i);
  insertZoom(c, lt, mode === "crema" ? 0.92 : 1.02, mode === "crema" ? 1.02 : 1.1, dur, 540, 1000);
  // piattino
  ell(c, 540, 1010, 420, 420); fillStroke(c, "#fffaf6", 6); ell(c, 540, 1010, 330, 330); c.lineWidth = 3; c.strokeStyle = "#e5d9dc"; c.stroke();
  const o = {};
  if (mode === "zucchero") { o.sugar = prog(lt, dur * 0.35, dur * 0.95, E.io); }
  if (mode === "cucchiaino") {
    const open = prog(lt, 0.2, dur * 0.35, E.out), close = prog(lt, dur * 0.6, dur * 0.92, E.io);
    o.gap = open * (1 - close); o.len = open;
  }
  bigCupTop(c, 540, 1000, 230, (c2, r) => cremaTop(c2, r, t, o), t);
  if (mode === "zucchero" && lt < 0.6) { c.fillStyle = "#fffdf8"; for (let k = 0; k < 30; k++) { ell(c, 550 + Math.sin(k * 7) * 40, lerp(500, 990, clamp(lt / 0.5 + (k % 5) * -0.06)), 5, 5); c.fill(); } }
  if (mode === "cucchiaino") {
    const k = prog(lt, 0.0, 0.3, E.out), out = prog(lt, (T1(9) - T0(9)) * 0.45, (T1(9) - T0(9)) * 0.6, E.in);
    const x = lerp(380, 700, prog(lt, 0.2, (T1(9) - T0(9)) * 0.35)), y = lerp(1060, 940, prog(lt, 0.2, (T1(9) - T0(9)) * 0.35));
    c.globalAlpha = k * (1 - out); spoon(c, x, y - out * 300, 2.2, 0.9); c.globalAlpha = 1;
    if (lt > (T1(9) - T0(9)) * 0.85) sparkles(c, 540, 1000, t, 5, 160);
  }
  if (mode === "crema") sparkles(c, 540, 1000, t, 4, 200, "#ffe6b0");
  c.restore();
}
