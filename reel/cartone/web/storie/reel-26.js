// Reel 26 · Santo Stefano · Il caffè fa digerire?
"use strict";
function teglia(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => {
    rr(c, -110, -40, 220, 56, 10); fillStroke(c, "#b9c0c9", 5);
    rr(c, -96, -34, 192, 40, 6); fillStroke(c, "#e8a24a", 4);
    for (const [yy, col] of [[-22, "#c4432f"], [-10, "#fff1d6"], [2, "#c4432f"]]) { c.fillStyle = col; c.fillRect(-92, yy, 184, 6); }
    c.fillStyle = "#f5c66a"; for (let k = 0; k < 7; k++) { ell(c, -80 + k * 27, -32, 9, 5); c.fill(); }
    for (const sd of [-1, 1]) { rr(c, sd * 110 - (sd > 0 ? 0 : 26), -22, 26, 14, 6); fillStroke(c, "#8e96a1", 4); }
  });
}
function stomach(c, x, y, s, t, wob) {
  withT(c, x, y, Math.sin(t * 5) * 0.03 * wob, s, () => {
    c.scale(1 + Math.sin(t * 6) * 0.03 * wob, 1 - Math.sin(t * 6) * 0.03 * wob);
    // intestino
    c.beginPath(); c.moveTo(-40, 230); for (let k = 0; k <= 60; k++) { const a = k / 60; c.lineTo(-170 + a * 340, 300 + Math.sin(a * 18 + t * 3 * wob) * 40 + a * 120); }
    c.lineWidth = 56; c.lineCap = "round"; c.strokeStyle = OL; c.stroke(); c.lineWidth = 44; c.strokeStyle = "#ffa8c8"; c.stroke();
    smooth(c, [[-60, -260], [40, -240], [60, -120], [190, -60], [230, 80], [150, 210], [-20, 230], [-170, 150], [-200, 20], [-120, -60], [-110, -180]]);
    fillStroke(c, "#ff8fb8", 8);
    c.fillStyle = "rgba(255,255,255,.35)"; ell(c, -100, 0, 40, 90, 0.3); c.fill();
  });
}
function insertTummy(c, t, lt, mode, dur) {
  insertBg(c, "#24141f");
  c.save(); insertZoom(c, lt, 1, 1.08, dur, 540, 1000);
  if (mode === "sveglia") {
    const k = prog(lt, 0.3, 1.3, E.back);
    stomach(c, 560, 980, 1.1, t, 0.3 + k);
    // caffè che arriva
    const cy = lerp(300, 620, prog(lt, 0, 1.1, E.in));
    cup(c, 520, cy, 1.4 * (1 - prog(lt, 1.0, 1.3)), { fill: "crema" });
    if (k > 0) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, r1 = 300, r2 = 360 + 20 * Math.sin(t * 9 + i); c.beginPath(); c.moveTo(560 + Math.cos(a) * r1, 980 + Math.sin(a) * r1); c.lineTo(560 + Math.cos(a) * r2, 980 + Math.sin(a) * r2); c.lineWidth = 14; c.lineCap = "round"; c.strokeStyle = `rgba(255,181,71,${k})`; c.stroke(); }
    // occhietti dello stomaco che si svegliano
    for (const sx of [500, 620]) { ell(c, sx, 920, 26, 26 * Math.max(0.1, k)); fillStroke(c, "#fff", 5); ell(c, sx + 4, 924, 10, 10 * Math.max(0.1, k)); c.fillStyle = OL; c.fill(); }
  } else {
    stomach(c, 560, 980, 1.1, t, 0.25);
    // il pranzo che gira piano dentro
    c.save(); smooth(c, [[-60, -260], [40, -240], [60, -120], [190, -60], [230, 80], [150, 210], [-20, 230], [-170, 150], [-200, 20], [-120, -60], [-110, -180]].map(([x, y]) => [560 + x * 1.1, 980 + y * 1.1])); c.clip();
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + lt * 0.5, r = 70 + (i % 3) * 55; const x = 590 + Math.cos(a) * r, y = 1010 + Math.sin(a) * r * 0.8;
      if (i % 3 === 0) croissantIcon(c, x, y, 1.4); else if (i % 3 === 1) { ell(c, x, y, 26, 20); fillStroke(c, "#c4432f", 4); } else { rr(c, x - 24, y - 16, 48, 32, 6); fillStroke(c, "#e8a24a", 4); } }
    c.restore();
    neonTimer(c, 540, 470, 0.7, Math.floor(lt * 8) % 60);
  }
  c.restore();
}
function insertWalk(c, t, lt, dur) {
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, "#8ccfff"], [0.6, "#e4f4ff"], [1, "#fff3dc"]]); c.fillRect(0, 0, W, H);
  ell(c, 820, 420, 110, 110); c.fillStyle = rad(c, 820, 420, 40, 260, [[0, "rgba(255,240,180,1)"], [0.4, "rgba(255,220,140,.5)"], [1, "rgba(255,220,140,0)"]]); c.fillRect(500, 100, 640, 640);
  ell(c, 820, 420, 90, 90); c.fillStyle = "#fff2b8"; c.fill();
  // colline e alberi spogli
  c.fillStyle = "#b9d6a8"; ell(c, 250, 1350, 700, 260); c.fill(); c.fillStyle = "#a6c995"; ell(c, 900, 1380, 650, 240); c.fill();
  for (const [x, s] of [[140, 1], [930, 1.2], [700, 0.7]]) withT(c, x, 1220, 0, s, () => { c.strokeStyle = "#6b4a3a"; c.lineCap = "round"; c.lineWidth = 18; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -260); c.stroke(); c.lineWidth = 9; for (const [a, l] of [[-0.6, 110], [0.5, 120], [-0.3, 80], [0.8, 70]]) { c.beginPath(); c.moveTo(0, -140 - l * 0.4); c.lineTo(Math.sin(a) * l, -140 - l * 0.4 - Math.cos(a) * l); c.stroke(); } });
  // strada
  c.fillStyle = "#d9c7b4"; c.fillRect(0, 1420, W, 500); c.fillStyle = "#c9b49f"; c.fillRect(0, 1420, W, 16);
  const x0 = lerp(220, 400, prog(lt, 0, dur * 0.85, E.lin)), step = Math.abs(Math.sin(lt * 6));
  const corSt = corState(t, { belly: lerp(1, 0.35, prog(lt, 0, dur)), face: lt > dur * 0.5 ? "happy" : "squeeze", kick: Math.sin(lt * 6) > 0 ? 0.6 : 0, armL: 0.8, armR: -0.8, look: [0.5, 0] });
  const ziaSt = ziaState(t, { face: "happy", armL: 0.9 + Math.sin(lt * 6) * 0.3, armR: -0.9 + Math.sin(lt * 6) * 0.3 });
  drawZia(c, x0 + 420, 1720 - step * 30, 1.45, ziaSt);
  drawCornelio(c, x0, 1740 - Math.abs(Math.cos(lt * 6)) * 40, 1.5, corSt);
}
const STORY = {
  init() {
    const S = (i, d = -0.12) => T0(i) + d;
    STORY.shots = [
      { t: 0, from: "WIDE", to: { x: 560, y: 1010, z: 1.2 }, ease: E.io },
      { t: S(1), from: "COR", to: { x: 780, y: 1090, z: 2.5 } },
      { t: S(2), from: { x: 450, y: 1060, z: 1.5 }, to: { x: 480, y: 1060, z: 1.65 } },
      { t: S(3), from: "COR", to: { x: 790, y: 1080, z: 2.8 } },
      { t: S(4), from: "UGOC", to: { x: 500, y: 960, z: 1.85 } },
      { t: S(5), from: "COR", to: { x: 780, y: 1100, z: 2.6 }, shake: (t) => 1 - prog(t, T0(5), T0(5) + 0.6) },
      { t: S(6), insert: (c, t, lt) => insertTummy(c, t, lt, "sveglia", T1(6) - T0(6)) },
      { t: S(7), insert: (c, t, lt) => insertTummy(c, t, lt, "calma", T1(7) - T0(7)) },
      { t: S(8), from: "ZIA", to: { x: 310, y: 1090, z: 2.5 } },
      { t: S(9), from: "UGOC", to: "DUE", ease: E.io },
      { t: S(10), from: "COR", to: { x: 780, y: 1090, z: 2.7 }, shake: (t) => 1 - prog(t, T0(10), T0(10) + 0.5) },
      { t: S(11), from: "ZIA", to: { x: 300, y: 1090, z: 2.4 } },
      { t: S(12), from: "WIDE", to: { x: 400, y: 1020, z: 1.15 } },
      { t: S(13), from: { x: 470, y: 940, z: 1.9 }, to: { x: 470, y: 940, z: 2.05 } },
      { t: S(14), insert: (c, t, lt) => insertWalk(c, t, lt, TL.durata - T0(14)) },
    ];
  },
  shots: [{ t: 0, cam: "WIDE" }],
  set(t) {
    const o = { xmas: 1, night: 0, sun: 1, signOn: 1, clockH: 15, clockM: 0, door: 0 };
    o.door = prog(t, T0(9) + 3, T0(9) + 4, E.out);
    return o;
  },
  actors(t) {
    const li = lineAt(t);
    const ugo = { x: 470, y: 860, st: ugoState(t) };
    const cor = { x: 790, y: COUNTER_Y, st: corState(t, { belly: 1, face: "squeeze" }) };
    let zia = { x: 300, y: COUNTER_Y, st: ziaState(t) };
    // entrata rotolando
    if (li <= 1) {
      const k = prog(t, 2.6, 4.6, E.out); cor.x = lerp(1300, 790, k); cor.st.tilt = (1 - k) * -9; cor.y = COUNTER_Y - (1 - k) * 60;
      if (li === 1) { cor.st.face = "sleepy"; cor.st.armL = 1.4; cor.st.armR = -1.4; }
    }
    if (li < 2) zia = null;
    else if (li === 2) { const h = hop(t, T0(2) - 0.3, T0(2) + 1, -150, 300, 40); zia.x = h.x; zia.y += h.dy; }
    if (zia && li < 12) { zia.st.armL = 0.75; zia.st.armR = -0.75; zia.st.holdL = (c) => teglia(c, 70, 40, 0.7); }
    if (li === 2) zia.st.face = "smile";
    if (li === 3) { cor.st.face = "worried"; cor.st.look = [-0.9, 0]; zia.st.face = "happy"; }
    if (li === 4) { ugo.st.lid = 0.5; }
    if (li >= 4 && li <= 10) ugo.st.holdR = null;
    if (li === 5) { cor.st.face = "shout"; cor.st.armL = 2.3; cor.st.armR = -2.3; }
    if (li === 8) { zia.st.face = "stern"; }
    if (li === 9) { ugo.st.wingL = lerp(-0.72, -2.95, prog(t, T0(9) + 2.6, T0(9) + 3.1, E.back)); }
    if (li === 10) { cor.st.face = "shout"; cor.st.shield = true; cor.st.armL = 1.6; }
    if (li === 11) { zia.st.face = "stern"; zia.st.armR = -2.2; zia.x = lerp(300, 560, prog(t, T0(11) + 1, T1(11), E.io)); }
    if (li >= 12) {
      zia.st.face = "smile"; const k = prog(t, T0(12) - 0.1, T1(12) + 0.6, E.in);
      zia.x = lerp(560, -260, k); cor.x = lerp(790, -60, k); cor.st.face = "shout"; cor.st.armR = -2.6; cor.st.tilt = 0.3; cor.st.kick = 0.8;
      zia.st.armR = -1.3; zia.st.holdR = null;
    }
    if (li === 13) { ugo.st.wingR = 3.0 + Math.sin(t * 8) * 0.18; }
    if (li >= 13) { cor.x = -500; zia.x = -700; }
    return { ugo, cor, zia };
  },
  onCounter(c, t) {
    const li = lineAt(t);
    drawMachine(c, 125, COUNTER_Y - 32, 0.72);
    if (li >= 4 && li < 12) cup(c, 660, COUNTER_Y + 6, 0.8, { fill: "crema" });
    if (li >= 4 && li < 12) steam(c, 660, COUNTER_Y - 60, t, 0.6, 80);
  },
  front(c, t) {
    const li = lineAt(t);
    if (li === 1) { for (let k = 0; k < 3; k++) { const p = ((t * 0.7 + k / 3) % 1); c.save(); c.globalAlpha = 1 - p; puff(c, 860 + p * 60, 960 - p * 120, 18 + p * 20, 1); c.restore(); } }
  },
};
