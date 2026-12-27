// Reel 29 dicembre · Il cornetto: da dove si comincia?
"use strict";
function sqBase(c, lt, dur, n, col) { insertBg(c); benchTop(c); const k = prog(lt, 0.05, 0.45, E.back); withT(c, 540, 350, -0.04, k, () => tag(c, `SQUADRA ${n}`, 0, 0, col, 130)); insertZoom(c, lt, 1, 1.08, dur, 540, 1100); ell(c, 540, 1400, 420, 60); fillStroke(c, "#fffaf6", 7); ell(c, 540, 1392, 320, 38); c.lineWidth = 4; c.strokeStyle = "#e3d6da"; c.stroke(); }
const insPunta = (c, t, lt, dur) => { sqBase(c, lt, dur, 1, "#ff4db8"); const b = prog(lt, 1.9, 2.2, E.out); cornetto(c, 540, 1230, 2.0, { morso: b }); if (lt < 1.9) arrow(c, 900 + Math.sin(t * 8) * 16, 1130, 2.3, 1.1); if (b > 0) briciole(c, 900, 1300, clamp(lt - 1.9, 0, 1)); };
const insCentro = (c, t, lt, dur) => { sqBase(c, lt, dur, 2, "#ffb547"); const b = prog(lt, 1.5, 2.6, E.out); cornetto(c, 540, 1230, 2.0, { crema: b }); if (lt < 1.6) arrow(c, 540, 1010 + Math.sin(t * 8) * 16, Math.PI / 2, 1.1, "#ffb547"); };
const insTuffo = (c, t, lt, dur) => { sqBase(c, lt, dur, 3, "#45e6ff"); const d = prog(lt, 0.9, 1.6), y = lerp(740, 960, d); c.save(); c.beginPath(); c.rect(0, 0, W, 1010); c.clip(); cornetto(c, 560, y, 1.5, { rot: 1.25 }); c.restore(); cup(c, 520, 1400, 5.4, { fill: "cap" }); if (lt > 1.4 && lt < 2.3) for (let k = 0; k < 7; k++) { const l = lt - 1.4; ell(c, 520 + (k - 3) * 70 * (0.5 + l), 1000 - Math.sin(l * 3.4) * (120 + (k % 3) * 60), 16, 20); fillStroke(c, "#f3e6d2", 4); } };
const insTimer = (c, t, lt, dur) => { insertBg(c); benchTop(c); neonTimer(c, 540, 560, 1.5, Math.min(2, lt / 1.0)); insertZoom(c, lt, 1, 1.08, dur, 540, 1100); const m = prog(lt, 2.3, 4.0); cup(c, 540, 1420, 5, { fill: "cap" }); c.save(); c.beginPath(); c.rect(0, 0, W, 1070); c.clip(); withT(c, 560, 930 + m * 60, 1.25, 1, () => { c.scale(1.4 - m * 0.2, 1.4 + m * 0.3); cornetto(c, 0, 0, 1, {}); }); c.restore(); if (m > 0) for (let k = 0; k < 5; k++) { const p = (lt * 0.8 + k * 0.2) % 1; ell(c, 440 + k * 55, 960 + p * 110, 11, 17); fillStroke(c, COR.base, 4); } };
const insMeta = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.08, dur, 540, 1100); const k = prog(lt, 0.9, 1.5, E.back); cornetto(c, 540 - 130 * k, 1180, 2.0, { parte: "sx", rot: -0.12 * k }); cornetto(c, 540 + 130 * k, 1180, 2.0, { parte: "dx", rot: 0.12 * k }); if (k > 0.05) briciole(c, 540, 1240, clamp(lt - 0.9, 0, 1.2), 12, 90); const h = prog(lt, 1.6, 2.0, E.back); if (h > 0) heart(c, 540, 800 + Math.sin(t * 4) * 10, 2.4 * h); };
const STORY = {
  init() { STORY.shots = [
    { t: 0, from: { x: 560, y: 1000, z: 1.5 }, to: { x: 620, y: 1040, z: 1.8 }, ease: E.io }, VIS.cor(1, 2.5), VIS.ugo(2), VIS.ins(2, insPunta, 1.0), VIS.cor(3, 2.5), VIS.ins(4, insCentro), VIS.cor(5, 2.45), VIS.ins(6, insTuffo),
    VIS.cor(7, 2.1), VIS.ins(8, insTimer), VIS.cor(9, 2.3), VIS.ins(10, insMeta), VIS.cor(11, 2.6), VIS.ugo(12, 2.2), VIS.cor(13, 2.4), VIS.ugoc(14), VIS.wide(15)]; },
  shots: [{ t: 0, cam: "WIDE" }], set: () => ({ xmas: 1, night: 0, sun: 1, clockH: 7, clockM: 30 }),
  actors(t) {
    const li = lineAt(t), ugo = PERS.ugo(t), cor = PERS.cor(t), s = cor.st;
    if (li <= 1) { ugo.st.wingR = 1.15; ugo.st.holdR = (c) => cornetto(c, 0, -10, 0.42); ugo.st.look = [0.6, 0.35]; s.face = "worried"; s.look = [-0.8, -0.3]; }
    if (li === 1) { s.face = "worried"; cor.x = 790 + Math.sin(t * 22) * 2; }
    if (li === 3) { s.face = "shock"; s.armL = -0.7; s.armR = 1.1; s.look = [0.8, 0.2]; }
    if (li === 5) { s.face = "shock"; s.armL = -0.9; s.armR = 0.9; s.look = [0, 0.7]; s.belly = 0.35; }
    if (li >= 7 && li <= 9) { cor.y = COUNTER_Y - 28 + Math.sin(t * 2) * 4; s.cape = false; s.face = li === 9 ? "worried" : "happy"; s.armL = 1.9; s.armR = -1.9; }
    if (li === 9) { const k = prog(t, T0(9), T1(9) - 0.4); s.helmX = 34 * k; s.helmY = 30 * k; s.helmRot = 0.4 * k; s.look = [0.5, -0.8]; }
    if (li === 11) s.face = "o";
    if (li === 13) { s.face = "proud"; s.armR = -1.7; s.holdR = (c) => cornetto(c, 0, 0, 0.42, { parte: "dx" }); s.armL = 1.7; s.holdL = (c) => cornetto(c, 0, 0, 0.42, { parte: "sx" }); }
    if (li === 14) { ugo.st.wingR = 1.1; ugo.st.holdR = (c) => { ell(c, 0, 14, 92, 18); fillStroke(c, "#d9dde4", 5); for (const x of [-48, 0, 48]) cornetto(c, x, -14, 0.26); }; }
    if (li === 15) { s.face = "shock"; s.shield = true; s.armL = 1.4; cor.x = lerp(790, 900, prog(t, T0(15), T0(15) + 0.7, E.out)); s.tilt = 0.12; s.look = [-0.9, -0.2]; ugo.st.face = "happy"; }
    return { ugo, cor, zia: null };
  },
  onCounter(c, t) { drawMachine(c, 125, COUNTER_Y - 32, 0.72); },
  front(c, t) { const li = lineAt(t); if (li >= 7 && li <= 9) { withT(c, 790, COUNTER_Y + 44, 0, 1, () => { ell(c, 0, 0, 210, 30); fillStroke(c, "#fffaf6", 5); c.beginPath(); c.moveTo(-160, -104); c.quadraticCurveTo(0, -76, 160, -104); c.quadraticCurveTo(150, -6, 0, -4); c.quadraticCurveTo(-150, -6, -160, -104); fillStroke(c, "#ffffff", 5); c.beginPath(); c.arc(0, -36, 30, Math.PI, 0); c.closePath(); fillStroke(c, "#ff4db8", 0); text(c, "h24", 0, -48, "700 20px Outfit", "#fff"); for (let k = 0; k < 7; k++) puff(c, -132 + k * 44, -100 + Math.abs(k - 3) * -3, 21, 1); }); steam(c, 660, 1090, t, 0.8, 110); steam(c, 930, 1090, t + 1, 0.8, 110); } },
};
