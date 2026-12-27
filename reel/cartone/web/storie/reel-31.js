// Reel 31 dicembre · Le lenticchie della fortuna
"use strict";
const COLF = ["#ff4db8", "#45e6ff", "#ffb547", "#a77bff"];
function fuochi(c, t, t0, x0, x1, y0, y1, r) { for (let k = 0; k < 40; k++) { const g = rng(k * 77 + 5), at = t0 + k * 0.42; fuoco(c, lerp(x0, x1, g()), lerp(y0, y1, g()), t - at, r * (0.7 + g() * 0.5), COLF[k % 4], k); } }
const insSacco = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.08, dur, 540, 1100); smooth(c, [[330, 1420], [270, 1180], [400, 980], [470, 900], [610, 900], [680, 980], [810, 1180], [750, 1420], [540, 1450]]); fillStroke(c, "#a9743c", 9); c.strokeStyle = "#7d5226"; c.lineWidth = 6; for (const x of [430, 540, 650]) { c.beginPath(); c.moveTo(540 + (x - 540) * 0.5, 960); c.quadraticCurveTo(x, 1150, x, 1380); c.stroke(); }
  smooth(c, [[440, 910], [400, 830], [480, 850], [540, 815], [600, 850], [680, 830], [640, 910]]); fillStroke(c, "#c08a4c", 8); rr(c, 440, 895, 200, 34, 17); fillStroke(c, "#ff4db8", 7);
  const g = rng(9); for (let k = 0; k < 16; k++) { const l = lt - 0.5 - k * 0.1; if (l < 0) continue; const a = (g() - 0.5) * 900, x = 540 + a * Math.min(l, 1.1) * 0.8, y = Math.min(1440 + (k % 4) * 34, 860 - 700 * l + 1150 * l * l), m = prog(lt, 2.1 + k * 0.06, 2.5 + k * 0.06); if (m < 0.5) { lenticchia(c, x, y, 34, k); } else soldo(c, x, y, 42, Math.max(0.15, Math.abs(Math.cos(t * 3 + k)))); }
  heart(c, 540, 1200, 1.5); };
const insMoneta = (c, t, lt, dur) => { insertBg(c); insertZoom(c, lt, 1, 1.08, dur, 540, 950); const k = prog(lt, 0.1, 0.6, E.back); lenticchia(c, lerp(-200, 310, k), 950, 190, Math.sin(t) * 0.1); soldo(c, lerp(1280, 780, k), 950, 190, 0.86 + 0.14 * Math.cos(t * 2)); const e = prog(lt, 0.9, 1.3, E.back); withT(c, 545, 950, 0, e, () => tag(c, "=", 0, 0, "#45e6ff", 170)); if (lt > 2.2) { const g = rng(5); for (let j = 0; j < 26; j++) { const y = 200 + ((g() * 1800 + (lt - 2.2) * 900) % 1900), a = clamp((lt - 2.2) * 2); c.globalAlpha = a; soldo(c, g() * 1080, y, 34, Math.max(0.15, Math.abs(Math.cos(t * 4 + j)))); c.globalAlpha = 1; } } };
const insConto = (c, t, lt, dur) => { insertBg(c, "#0d0f2a"); const n = Math.min(2, Math.floor(lt / (dur / 3))), l = (lt - n * dur / 3) / (dur / 3); fuochi(c, t, T0(11) + dur * 0.67, 150, 930, 350, 900, 260); const cols = ["#45e6ff", "#ffb547", "#ff4db8"]; ell(c, 540, 960, 330 + 40 * E.out(l), 330 + 40 * E.out(l)); c.lineWidth = 14; c.strokeStyle = cols[n]; c.shadowColor = cols[n]; c.shadowBlur = 40; c.stroke(); c.shadowBlur = 0; withT(c, 540, 980, 0, 0.7 + 0.45 * E.out(clamp(l * 3)), () => tag(c, String(3 - n), 0, 0, cols[n], 520)); };
const STORY = {
  init() { STORY.shots = [
    { t: 0, from: "WIDE", to: { x: 650, y: 1060, z: 1.5 }, ease: E.io }, VIS.cor(1, 2.4), VIS.zia(2), VIS.cor(3, 2.4), VIS.ins(4, insSacco), VIS.ins(5, insMoneta), VIS.cor(6, 2.3), VIS.zia(7, 2.0), VIS.cor(8, 2.1), VIS.ugo(9),
    VIS.zia(10, 2.4), VIS.ins(11, insConto), { t: S_(12), from: "DUE", to: "WIDE", ease: E.out }, VIS.ugo(13), VIS.cor(14, 2.4), VIS.wide(15)]; },
  shots: [{ t: 0, cam: "WIDE" }],
  set(t) { const li = lineAt(t); return li >= 12 ? { xmas: 1, clockH: 0, clockM: 0 } : { xmas: 1, clockH: 11, clockM: 48 + Math.floor(12 * clamp(t / T1(11))) }; },
  back(c, t) { if (t > T0(12) - 0.3) { c.save(); c.beginPath(); c.moveTo(-20, 1120); c.lineTo(-20, 567); c.lineTo(80, 567); c.arc(80, 660, 93, -Math.PI / 2, 0); c.lineTo(173, 1120); c.closePath(); c.clip(); fuochi(c, t, T0(12) - 0.2, 0, 160, 600, 850, 90); c.restore(); fuochi(c, t, T0(12) - 0.1, 200, 1000, 230, 420, 130); } },
  actors(t) {
    const li = lineAt(t), ugo = PERS.ugo(t), cor = PERS.cor(t), zia = PERS.zia(t), s = cor.st;
    if (li <= 2) { s.face = li === 1 ? "o" : "smile"; s.look = [-0.6, 0.9]; s.armL = 1.1 + Math.sin(t * 6) * 0.15; ugo.st.look = [0.6, 0.5]; }
    if (li === 1 && t > T0(1) + 3.2) { s.face = "angry"; s.look = [-0.9, 0]; }
    if (li === 3) { s.face = "amazed"; s.armR = -2.3; s.holdR = (c) => soldo(c, 0, -26, 28, Math.max(0.2, Math.abs(Math.cos(t * 4)))); }
    if (li === 6) { s.face = "grin"; s.armR = -2.4; s.armL = 2.4; }
    if (li === 7) { zia.st.face = "stern"; zia.st.look = [0.9, 0]; zia.st.armR = -1.3; }
    if (li >= 7 && li <= 11) { s.belly = prog(t, T0(7), T0(7) + 1.5) * 1.1; if (li >= 8) { s.face = li === 8 ? "sleepy" : "smile"; s.armL = -0.5; s.armR = 0.5; } }
    if (li === 10) { zia.st.armL = 2.4; zia.st.armR = -2.4; zia.st.face = "smile"; }
    if (li >= 12) { s.belly = 0.5; const j = (k) => -Math.abs(Math.sin(t * 7 + k)) * 26; if (li === 12) { cor.y += j(0); zia.y += j(1); s.face = "happy"; s.armL = 2.5; s.armR = -2.5; zia.st.face = "happy"; zia.st.armL = 2.5; zia.st.armR = -2.5; ugo.st.face = "happy"; } }
    if (li === 13) { ugo.st.wingR = 1.05; ugo.st.holdR = (c) => cup(c, 0, 14, 1.0, { fill: "crema" }); }
    if (li === 14) { s.face = "amazed"; s.look = [-0.8, -0.4]; }
    if (li === 15) { s.face = "happy"; zia.st.face = "happy"; s.armR = -2.4; zia.st.armL = 2.4; }
    return { ugo, cor, zia };
  },
  onCounter(c, t) { const li = lineAt(t); if (li < 7) { piatto(c, 610, COUNTER_Y + 10, 0.72, "lenticchie"); if (li <= 2) for (let k = 0; k < 9; k++) lenticchia(c, 690 + k * 24, COUNTER_Y + 26, 10, k); } else if (li < 12) for (let k = 0; k < 3; k++) piatto(c, 585, COUNTER_Y + 12 - k * 20, 0.62, "vuoto"); else for (const x of [600, 660]) cup(c, x, COUNTER_Y + 6, 0.6, { fill: "crema" }); },
  front(c, t) { if (t > T0(12)) coriandoli(c, t, T0(12)); },
  flash: (t) => { const l = t - T0(12) + 0.12; return l > 0 && l < 0.35 ? 0.7 * (1 - l / 0.35) : 0; },
};
