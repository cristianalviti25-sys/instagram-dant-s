// Reel 23 · Carbonara con la panna? Ugo sviene
"use strict";
function pannaCarton(c, x, y, s, rot = 0, look = 0) {
  withT(c, x, y, rot, s, () => {
    poly(c, [[-40, -120], [0, -150], [40, -120], [40, 0], [-40, 0]]); fillStroke(c, "#f7fbff", 5);
    c.fillStyle = "#6fb8ff"; c.fillRect(-38, -70, 76, 66);
    text(c, "PANNA", 0, -96, "800 20px Outfit", "#2b5d9a");
    for (const sd of [-1, 1]) { ell(c, sd * 14, -40, 10, 12); fillStroke(c, "#fff", 3); ell(c, sd * 14 + look * 3, -38, 5, 6); fillStroke(c, "#140d10", 0); }
    c.beginPath(); c.moveTo(-8, -20); c.quadraticCurveTo(0, -14, 8, -20); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
  });
}
function pecorino(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => {
    poly(c, [[-60, 20], [60, 20], [40, -40], [-30, -40]]); fillStroke(c, "#fff4cf", 5);
    poly(c, [[-60, 20], [-30, -40], [-44, -40], [-74, 14]]); fillStroke(c, "#3a2a22", 4);
    for (const [a, b] of [[-10, -10], [20, 0], [5, 10]]) { ell(c, a, b, 5, 4); fillStroke(c, "#e8d9a6", 0); }
  });
}
function stove(c, x, y, s, flame) {
  withT(c, x, y, 0, s, () => {
    rr(c, -110, -40, 220, 40, 10); fillStroke(c, "#3a3f4a", 5);
    ell(c, 70, -20, 12, 12); fillStroke(c, "#c7ccd6", 3);
    if (flame > 0.02) for (let k = -3; k <= 3; k++) {
      const h = (30 + 30 * Math.abs(Math.sin(k * 1.7 + performance.now() * 0)) ) * flame;
      const fx = k * 22, w = 12;
      c.beginPath(); c.moveTo(fx - w, -40); c.quadraticCurveTo(fx - w, -40 - h * 0.6, fx, -40 - h); c.quadraticCurveTo(fx + w, -40 - h * 0.6, fx + w, -40); c.closePath();
      fillStroke(c, flame > 0.6 ? "#ff7a2a" : "#4aa8ff", 3, flame > 0.6 ? "#c2301a" : "#2a5aa8");
    }
  });
}
function panSide(c, x, y, s, content) {
  withT(c, x, y, 0, s, () => {
    c.beginPath(); c.moveTo(-120, -50); c.lineTo(120, -50); c.lineTo(104, 0); c.lineTo(-104, 0); c.closePath(); fillStroke(c, "#2b2f38", 5);
    rr(c, 118, -46, 150, 22, 11); fillStroke(c, "#1d1418", 5);
    if (content) content(c);
  });
}
function spaghettiBlock(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => {
    ell(c, 0, 0, 90, 58); fillStroke(c, "#f2cf6a", 5);
    c.strokeStyle = "#d9a83a"; c.lineWidth = 3; for (let k = 0; k < 9; k++) { c.beginPath(); c.ellipse(0, 0, 80 - k * 8, 48 - k * 5, k * 0.4, 0.3, 4.2); c.stroke(); }
    for (const [a, b] of [[-30, -10], [20, 15], [40, -20]]) { ell(c, a, b, 9, 6); fillStroke(c, "#c98a3a", 2); }
    c.beginPath(); c.moveTo(-60, 40); c.quadraticCurveTo(-70, 80, -50, 100); c.lineWidth = 5; c.strokeStyle = "#e8b84a"; c.stroke();
  });
}
// carbonara vista dall'alto: k = cremosità 0..1
function carbonaraTop(c, r, t, k = 1, gloss = 1) {
  c.fillStyle = "#fffaf6"; c.fillRect(-r, -r, 2 * r, 2 * r);
  const col = lerpCol("#e9c46a", "#f3d27a", k);
  c.strokeStyle = OL; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(Math.sin(i) * 12, Math.cos(i * 1.3) * 12, r * (0.25 + (i % 9) * 0.07), r * (0.2 + (i % 7) * 0.07), i * 0.7 + t * 0.05, 0, 5); c.lineWidth = 16; c.strokeStyle = "#b9873a"; c.stroke(); c.lineWidth = 11; c.strokeStyle = col; c.stroke(); }
  const rg = rng(8); for (let i = 0; i < 18; i++) { const a = rg() * TAU, d = rg() * r * 0.7; rr(c, Math.cos(a) * d - 10, Math.sin(a) * d - 8, 20, 16, 4); fillStroke(c, "#c46a3a", 2.5); c.fillStyle = "#f4d9c0"; c.fillRect(Math.cos(a) * d - 8, Math.sin(a) * d - 2, 16, 4); }
  c.fillStyle = "#2a1a14"; for (let i = 0; i < 70; i++) { ell(c, (rg() - 0.5) * r * 1.6, (rg() - 0.5) * r * 1.6, 2.2, 2.2); c.fill(); }
  if (gloss) { c.fillStyle = `rgba(255,255,255,${0.35 * gloss})`; ell(c, -r * 0.25, -r * 0.3, r * 0.3, r * 0.12, -0.5); c.fill(); }
}
const STORY = {
  init() {
    const S = (i, d = -0.12) => T0(i) + d;
    STORY.shots = [
      { t: 0, from: { x: 560, y: 1000, z: 1.15 }, to: { x: 640, y: 1040, z: 1.5 } },
      { t: S(1), from: "DUE", to: { x: 560, y: 980, z: 1.7 } },
      { t: S(2), from: { x: 600, y: 1000, z: 1.45 }, to: { x: 640, y: 1040, z: 1.6 }, shake: (t) => (t > T0(2) && t < T0(2) + 0.5 ? 1 - (t - T0(2)) * 2 : 0) },
      { t: S(3), from: { x: 470, y: 880, z: 2.1 }, to: { x: 470, y: 880, z: 2.3 } },
      { t: S(4), insert: (c, t, lt) => insertPan(c, t, lt, T1(4) - T0(4)) },
      { t: S(5), insert: (c, t, lt) => insertBowl(c, t, lt, T1(5) - T0(5)) },
      { t: S(6), insert: (c, t, lt) => insertKnob(c, t, lt) },
      { t: T0(6) + 2.2, insert: (c, t, lt) => insertMix(c, t, lt, T1(6) - T0(6) - 2.2) },
      { t: S(7), from: { x: 720, y: 1080, z: 1.75 }, to: { x: 730, y: 1070, z: 1.95 }, shake: (t) => 0.25 },
      { t: S(8), from: "UGOC", to: { x: 600, y: 1010, z: 1.85 } },
      { t: S(9), from: "COR", to: { x: 770, y: 1080, z: 2.6, r: 0.04 } },
      { t: S(10), from: { x: 470, y: 880, z: 2.3 }, to: { x: 470, y: 875, z: 2.45 } },
      { t: S(11), from: "DUE", to: { x: 600, y: 1080, z: 1.6 } },
      { t: S(12), insert: (c, t, lt) => insertPlate(c, t, lt) },
      { t: S(13), from: "DUE", to: "WIDE", ease: E.io },
    ];
  },
  shots: [{ t: 0, cam: "WIDE" }],
  back(c, t) {
    // lavagna «Mercoledì · cucina romana» sopra il cartello dei cornetti e padelle appese
    rr(c, 760, 630, 256, 170, 12); fillStroke(c, "#25332c", 8, "#7a4a2a");
    text(c, "Mercoledì", 888, 676, "400 34px Chewy", "#fdfbf2"); text(c, "cucina romana", 888, 716, "400 30px Chewy", "#ffd98a");
    text(c, "carbonara", 888, 760, "400 26px Chewy", "#bff6ff");
    for (const [x, r] of [[330, 46], [420, 38]]) { c.beginPath(); c.moveTo(x, 300); c.lineTo(x, 340); c.lineWidth = 4; c.strokeStyle = "#3a2a2e"; c.stroke(); ell(c, x, 340 + r, r, r); fillStroke(c, "#3a3f4a", 5); }
  },
  actors(t) {
    const li = lineAt(t);
    const ugo = { x: 470, y: 860, st: ugoState(t) };
    const cor = { x: 790, y: COUNTER_Y, st: corState(t) };
    // Cornelio con la panna
    if (li <= 1) { cor.st.armR = -2.4; cor.st.holdR = (c) => pannaCarton(c, 0, 20, 0.9, 0.1, -1); cor.st.face = li === 1 ? "smile" : "grin"; }
    if (li === 1) { const k = prog(t, T0(1) + 1.5, T1(1), E.io); ugo.st.lid = lerp(0.42, 0, k); ugo.st.face = k > 0.6 ? "shock" : ""; ugo.st.brow = lerp(0.25, -1.2, k); }
    if (li === 2) { // Ugo sviene all'indietro, Cornelio corre col pecorino
      const k = prog(t, T0(2) - 0.3, T0(2) + 0.9, E.in);
      ugo.st.lean = -0.5 * k; ugo.y = 860 + 640 * k; ugo.x = 470 - 60 * k; ugo.st.lid = 1; ugo.st.face = ""; ugo.st.noWings = k > 0.25;
      cor.st.face = "shock"; cor.x = 790 - 160 * prog(t, T0(2) + 0.4, T0(2) + 1.4, E.out); cor.y = COUNTER_Y - Math.abs(Math.sin(t * 14)) * 22;
      cor.st.armR = -2.6 + Math.sin(t * 16) * 0.5; cor.st.holdR = t > T0(2) + 1.4 ? (c) => pecorino(c, 0, 0, 0.7, Math.sin(t * 16) * 0.4) : null;
    }
    if (li === 3) { const k = prog(t, T0(3) - 0.3, T0(3) + 0.4, E.back); ugo.y = lerp(1380, 860, k); ugo.st.noWings = k < 0.75; ugo.st.sweat = true; ugo.st.brow = 0.8; ugo.st.lid = 0.35; cor.x = 690; cor.st.holdR = (c) => pecorino(c, 0, 0, 0.7, 0); cor.st.armR = -1.6; }
    if (li === 7) { ugo.st.wingR = lerp(0.72, 2.45, prog(t, T0(7) + 0.3, T0(7) + 0.8, E.back)); ugo.st.lid = 0.8; cor.x = 880; cor.st.face = "shout"; cor.st.shield = true; cor.st.armR = -2.3 + Math.sin(t * 6) * 0.15; cor.st.holdR = (c) => panSide(c, 30, 0, 0.45); }
    if (li === 8 || li === 9) { cor.x = 800; cor.st.armR = -2.7; cor.st.holdR = (c) => spaghettiBlock(c, 0, -20, 0.8, Math.sin(t * 2) * 0.1); cor.st.face = li === 9 ? "proud" : "smile"; if (li === 9) cor.st.shield = true; }
    if (li === 8) { ugo.st.lid = 0.55; ugo.st.look = [0.7, 0.4]; }
    if (li === 10) { ugo.st.lid = 0.65; ugo.st.look = [0, 0.1]; }
    if (li === 11) { cor.st.look = [-0.8, 0.4]; cor.st.face = "o"; cor.x = 760; }
    if (li === 13) { const k = prog(t, T1(13) - 1.1, T1(13) - 0.6, E.back); ugo.st.wingR = lerp(0.72, 2.85, k); cor.st.face = "happy"; cor.st.holdR = (c) => pannaCarton(c, 0, 20, 0.7, 0.4, 1); cor.st.armR = lerp(-0.6, 0.6, prog(t, T0(13), T0(13) + 1)); }
    return { ugo, cor };
  },
  onCounter(c, t) {
    const li = lineAt(t);
    drawMachine(c, 125, COUNTER_Y - 32, 0.72);
    if (li === 7) { stove(c, 580, COUNTER_Y + 2, 0.9, 1.6); panSide(c, 570, COUNTER_Y - 95, 0.9, (c2) => { spaghettiBlock(c2, 0, -40, 0.7, 0); }); steam(c, 570, COUNTER_Y - 120, t, 0.6, 120); }
    if (li >= 11) { ell(c, 600, COUNTER_Y + 4, 110, 24); fillStroke(c, "#fffaf6", 5); withT(c, 600, COUNTER_Y - 10, 0, 1, () => { ell(c, 0, 0, 80, 26); fillStroke(c, "#f0cc72", 4); }); steam(c, 600, COUNTER_Y - 40, t, 0.6, 100); }
  },
  front(c, t) {
    const li = lineAt(t);
    if (li === 2 && t > T0(2) + 1.6) { c.save(); c.globalAlpha = 0.6; for (let k = 0; k < 3; k++) { const y = 1150 - ((t * 120 + k * 40) % 120); steam(c, 560 + k * 30, y + 80, t, 0.5, 60); } c.restore(); }
    if (li === 11) sparkles(c, 600, 1180, t, 5, 120);
  },
};
function insertPan(c, t, lt, dur) {
  insertBg(c, "#24141c");
  c.save(); insertZoom(c, lt, 1, 1.12, dur, 540, 1000);
  ell(c, 540, 1000, 400, 400); fillStroke(c, "#2b2f38", 8); ell(c, 540, 1000, 350, 350); fillStroke(c, "#1d1f26", 4);
  rr(c, 900, 960, 200, 80, 30); fillStroke(c, "#1d1418", 6);
  const k = prog(lt, 0.4, dur * 0.8, E.io); const rg = rng(4);
  for (let i = 0; i < 26; i++) {
    const x = 540 + (rg() - 0.5) * 520, y = 1000 + (rg() - 0.5) * 520, j = Math.sin(lt * 20 + i) * 3 * k;
    withT(c, x + j, y, rg() * 0.6, 1, () => { rr(c, -34, -26, 68, 52, 10); fillStroke(c, lerpCol("#f0b8a8", "#b8542a", k), 5); c.fillStyle = lerpCol("#fff4ee", "#f2c98a", k); c.fillRect(-30, -6, 60, 12); });
  }
  // grasso che sfrigola: bollicine
  c.fillStyle = "rgba(255,230,160,.7)"; for (let i = 0; i < 40; i++) { const a = i * 2.4, d = 60 + (i * 37) % 280; const s2 = 3 + 4 * Math.abs(Math.sin(lt * 9 + i)); ell(c, 540 + Math.cos(a) * d, 1000 + Math.sin(a) * d, s2, s2); c.fill(); }
  steam(c, 540, 700, t, 0.6, 200);
  c.restore();
}
function insertBowl(c, t, lt, dur) {
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, "#efe6e2"], [1, "#d8ccc8"]]); c.fillRect(0, 0, W, H);
  c.save(); insertZoom(c, lt, 1, 1.1, dur, 540, 1000);
  ell(c, 540, 1000, 400, 400); fillStroke(c, "#fffaf6", 8); ell(c, 540, 1000, 330, 330); fillStroke(c, "#f2ebe8", 4);
  const mix = prog(lt, dur * 0.62, dur * 0.95, E.io);
  c.save(); ell(c, 540, 1000, 330, 330); c.clip();
  if (mix > 0) { ell(c, 540, 1000, 220 + 40 * mix, 220 + 40 * mix); c.fillStyle = `rgba(242,190,70,${mix})`; c.fill(); }
  for (let i = 0; i < 4; i++) { const yk = prog(lt, 0.1 + i * 0.25, 0.4 + i * 0.25, E.out), x = 460 + (i % 2) * 160, y = 930 + Math.floor(i / 2) * 140; if (yk > 0) { c.globalAlpha = 1 - mix; ell(c, x, lerp(400, y, yk), 60, 60); fillStroke(c, "#f7a020", 5, "#c76a12"); ell(c, x - 18, lerp(400, y, yk) - 20, 14, 10); c.fillStyle = "rgba(255,255,255,.6)"; c.fill(); c.globalAlpha = 1; } }
  // pecorino grattugiato
  const pk = prog(lt, dur * 0.25, dur * 0.5); c.fillStyle = "#fff8de"; const rg = rng(2); for (let i = 0; i < 220 * pk; i++) { ell(c, 540 + (rg() - 0.5) * 500, 1000 + (rg() - 0.5) * 500, 4, 3); c.fill(); }
  const pp = prog(lt, dur * 0.45, dur * 0.6); c.fillStyle = "#1d1410"; for (let i = 0; i < 140 * pp; i++) { ell(c, 540 + (rg() - 0.5) * 480, 1000 + (rg() - 0.5) * 480, 3, 3); c.fill(); }
  c.restore();
  if (mix > 0 && mix < 1) { const a = lt * 10; c.save(); c.translate(540 + Math.cos(a) * 120, 1000 + Math.sin(a) * 120); c.strokeStyle = "#9aa1ad"; c.lineWidth = 8; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(0, -140, 30, 140, k * 0.3 - 0.45, 0, TAU); c.stroke(); } c.restore(); }
  c.restore();
}
function insertKnob(c, t, lt) {
  insertBg(c, "#20131a");
  const k = prog(lt, 0.3, 1.2, E.back);
  stove(c, 540, 1350, 3.2, 1 - prog(lt, 0.6, 1.3, E.in));
  // manopola grande
  withT(c, 540, 760, lerp(1.6, 0, k), 1, () => { ell(c, 0, 0, 170, 170); fillStroke(c, lin(c, 0, -170, 0, 170, [[0, "#eef1f5"], [1, "#9aa1ad"]]), 8); rr(c, -26, -160, 52, 150, 20); fillStroke(c, "#2b2f38", 6); });
  text(c, "OFF", 540, 500, "700 64px Outfit", "#45e6ff");
}
function insertMix(c, t, lt, dur) {
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, "#2a1a20"], [1, "#0b0810"]]); c.fillRect(0, 0, W, H);
  c.save(); insertZoom(c, lt, 1, 1.1, dur, 540, 1000);
  ell(c, 540, 1000, 420, 420); fillStroke(c, "#2b2f38", 8);
  c.save(); ell(c, 540, 1000, 370, 370); c.clip(); c.translate(540, 1000);
  carbonaraTop(c, 360, t + lt * 3, prog(lt, dur * 0.2, dur * 0.8), prog(lt, dur * 0.5, dur));
  c.restore();
  // acqua di cottura dal mestolo
  const wk = prog(lt, dur * 0.45, dur * 0.65);
  if (wk > 0 && wk < 1) { withT(c, 760, 560, -0.6, 1, () => { ell(c, 0, 0, 90, 50); fillStroke(c, "#c7ccd6", 6); rr(c, 60, -10, 260, 20, 10); fillStroke(c, "#9aa1ad", 5); }); c.strokeStyle = "rgba(220,235,245,.8)"; c.lineWidth = 16; c.beginPath(); c.moveTo(700, 590); c.quadraticCurveTo(650, 760, 620, 900); c.stroke(); }
  c.restore();
}
function insertPlate(c, t, lt) {
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, "#efe6e2"], [1, "#d8ccc8"]]); c.fillRect(0, 0, W, H);
  c.save(); insertZoom(c, lt, 1, 1.12, 2.6, 540, 1000);
  ell(c, 540, 1000, 430, 430); fillStroke(c, "#fffaf6", 8); ell(c, 540, 1000, 300, 300); c.lineWidth = 3; c.strokeStyle = "#e5d9dc"; c.stroke();
  c.save(); ell(c, 540, 1000, 280, 280); c.clip(); c.translate(540, 1000); carbonaraTop(c, 280, t, 1, 1); c.restore();
  // forchetta che arrotola
  withT(c, 600, 960, lt * 2, 1, () => { rr(c, -10, -300, 20, 260, 10); fillStroke(c, "#c7ccd6", 5); });
  steam(c, 540, 700, t, 0.6, 200); sparkles(c, 540, 1000, t, 5, 260, "#ffe6b0");
  c.restore();
}
