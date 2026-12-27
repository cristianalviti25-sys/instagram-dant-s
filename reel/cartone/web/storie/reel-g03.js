// Reel 3 gennaio · Il maritozzo e l'anello
"use strict";
const insDono = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.08, dur, 540, 1100); const k = prog(lt, 0.2, 1.0, E.back); ell(c, 540, 1430, 420, 50); fillStroke(c, "#fffaf6", 7); dolceMaritozzo(c, 540, lerp(500, 1310, k), 1.75); for (let j = 0; j < 5; j++) { const p = prog(lt, 1.2 + j * 0.35, 1.7 + j * 0.35, E.back); if (p > 0) heart(c, 220 + j * 160, 760 - (j % 2) * 130 + Math.sin(t * 3 + j) * 14, (1 + (j === 2) * 0.7) * p, j % 2 ? "#ffb0d4" : "#ff4db8"); } };
const insAnello = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1.05, 1.25, dur, 540, 1100); ell(c, 540, 1430, 420, 50); fillStroke(c, "#fffaf6", 7); const k = prog(lt, 1.2, 2.0, E.back); dolceMaritozzo(c, 540, 1310, 1.75); if (k > 0) { withT(c, 540, 1080 - 230 * k, Math.sin(t * 2) * 0.12, 2.6 * k, () => { ell(c, 0, 20, 40, 40); c.lineWidth = 20; c.strokeStyle = OL; c.stroke(); c.lineWidth = 12; c.strokeStyle = "#ffcf5a"; c.stroke(); poly(c, [[-26, -34], [0, -10], [26, -34], [15, -54], [-15, -54]]); fillStroke(c, "#bff6ff", 4.5); }); sparkles(c, 540, 820, t, 8, 240); } };
const insMorsi = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.08, dur, 540, 1200); ell(c, 540, 1430, 430, 50); fillStroke(c, "#fffaf6", 7); const n = lt < 1.0 ? 0 : lt < 1.7 ? 1 : lt < 2.4 ? 2 : 3; dolceMaritozzo(c, 540, 1310, 1.75, { morsi: n }); if (n) { const x = 870 - n * 70; briciole(c, x + 60, 1410, ((lt - 1) % 0.7) * 0.8, 8, 80); } if (lt > 2.7) { const p = (lt * 1.2) % 1; arrow(c, 660 - 70 * p, 1010, Math.PI, 1.0); withT(c, 800, 1240, 0, 2.2, () => spoon(c, -p * 26, 20, 0.7, -1.1)); } else arrow(c, 960, 960 + Math.sin(t * 8) * 14, 2.2, 1.0); };
const STORY = {
  init() { STORY.shots = [
    { t: 0, from: "WIDE", to: { x: 500, y: 1010, z: 1.4 }, ease: E.io }, VIS.zia(1, 2.5), VIS.cz(2), VIS.zia(3), VIS.ins(3, insDono, 1.6), VIS.ins(4, insAnello), VIS.cor(5, 2.3), VIS.cz(6), VIS.cor(7, 2.5), VIS.ugo(8), VIS.cor(9, 2.1), VIS.ugo(10, 2.5), VIS.ins(11, insMorsi), VIS.cor(12, 2.4), VIS.ugo(13, 2.2), VIS.zia(14, 2.5), VIS.wide(15)]; },
  shots: [{ t: 0, cam: "WIDE" }], set: () => ({ xmas: 1, night: 0, sun: 1, clockH: 10, clockM: 20 }),
  actors(t) {
    const li = lineAt(t), ugo = PERS.ugo(t), cor = PERS.cor(t), zia = PERS.zia(t), s = cor.st;
    if (li === 0) { ugo.st.look = [-0.5, 0.4]; zia.st.look = [0.4, -0.7]; }
    if (li === 1) { zia.st.face = "happy"; zia.st.armR = -2.2; zia.st.tilt = Math.sin(t * 4) * 0.06; }
    if (li === 2) { s.face = "o"; }
    if (li === 5) { s.face = "grin"; s.armR = -2.5; s.holdR = (c) => gladioM(c, 0, 0, 0.8); s.shield = true; cor.x -= 60 * prog(t, T0(5) + 1.6, T1(5)); }
    if (li === 6) { zia.st.face = "stern"; zia.st.armR = -1.7; zia.st.look = [0.9, 0]; s.face = "teeth"; s.look = [-0.6, 0]; }
    if (li === 7) { const no = t > T0(7) + 1.4; s.face = no ? "worried" : "amazed"; s.armR = -2.1; s.look = [0.7, -0.4]; s.holdR = (c) => { ell(c, 0, -22, 18, 14, 0.3); fillStroke(c, "#6a3550", 5); c.beginPath(); c.moveTo(-9, -26); c.quadraticCurveTo(0, -18, 9, -26); c.lineWidth = 3; c.strokeStyle = "#a86a88"; c.stroke(); }; }
    if (li === 9) { s.face = "shout"; s.armL = 1.5; s.armR = -1.5; cor.x = 790 - 90 * prog(t, T0(9) + 1.0, T1(9), E.in); }
    if (li === 12) { s.face = "o"; s.look = [-0.7, -0.5]; } if (li === 13) ugo.st.lid = 0.55;
    if (li === 14) { zia.st.face = "happy"; } if (li === 15) { s.face = "happy"; zia.st.face = "happy"; ugo.st.wingR = 1.05; ugo.st.holdR = (c) => { rr(c, -52, -36, 104, 62, 8); fillStroke(c, "#fff", 5); for (let k = 0; k < 3; k++) { c.fillStyle = "#ff8fd0"; c.fillRect(-52, -22 + k * 16, 104, 4); } }; }
    return { ugo, cor, zia };
  },
  onCounter(c, t) { const li = lineAt(t); if (li !== 14 && li !== 13) dolceMaritozzo(c, 560, COUNTER_Y - 10, 0.42); },
  front(c, t, A) { const li = lineAt(t); if (li === 6 || li === 7 || li >= 12) { const x = A.cor.x, y = A.cor.y; puff(c, x, y - 118, 15); if (li >= 12) { puff(c, x - 46, y - 262, 24); puff(c, x + 58, y - 226, 17); puff(c, x + 118, y - 60, 20); puff(c, x - 124, y - 44, 17); } } if (li === 9 && t > T1(9) - 0.25) puff(c, A.cor.x - 60, A.cor.y - 110, 90 * prog(t, T1(9) - 0.25, T1(9)), 1); },
};
function gladioM(c, x, y, s, rot = 0) { withT(c, x, y, rot, s, () => { poly(c, [[-11, -20], [11, -20], [9, -170], [0, -196], [-9, -170]]); fillStroke(c, "#dfe4ea", 4); rr(c, -34, -26, 68, 14, 6); fillStroke(c, "#d6a23a", 4); rr(c, -8, -12, 16, 44, 6); fillStroke(c, "#7a3d2a", 4); ell(c, 0, 36, 12, 12); fillStroke(c, "#d6a23a", 4); }); }
