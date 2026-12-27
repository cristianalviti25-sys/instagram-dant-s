// Reel 4 gennaio · La zia e' la Befana?
"use strict";
function foto(c, x, y, rot, k, fn) { withT(c, x, y, rot, k, () => { rr(c, -170, -200, 340, 400, 8); fillStroke(c, "#fffaf6", 7); c.fillStyle = "#1d1a4a"; c.fillRect(-146, -176, 292, 290); c.save(); c.beginPath(); c.rect(-146, -176, 292, 290); c.clip(); fn(); c.restore(); ell(c, 0, -190, 16, 16); fillStroke(c, "#e0393e", 5); }); }
const insProve = (c, t, lt, dur) => { insertBg(c, "#2a1a14"); insertZoom(c, lt, 1, 1.08, dur, 540, 950); rr(c, 60, 260, 960, 1330, 20); fillStroke(c, "#b98450", 12, "#5a3420"); const K = [prog(lt, 0.1, 0.4, E.back), prog(lt, 1.4, 1.7, E.back), prog(lt, 2.5, 2.8, E.back)];
  if (K[1] > 0.9) { c.beginPath(); c.moveTo(310, 470); c.lineTo(770, 640); if (K[2] > 0.9) c.lineTo(520, 1090); c.lineWidth = 7; c.strokeStyle = "#e0393e"; c.stroke(); }
  if (K[0] > 0) foto(c, 310, 650, -0.07, K[0], () => { ell(c, 60, -90, 52, 52); c.fillStyle = "#fff6d8"; c.fill(); ell(c, 84, -104, 46, 46); c.fillStyle = "#1d1a4a"; c.fill(); withT(c, -30, 110, 0, 0.72, () => { c.save(); c.filter = "brightness(0.25)"; drawZia(c, 0, 0, 1, { face: "smile" }); c.restore(); }); });
  if (K[1] > 0) foto(c, 770, 820, 0.06, K[1], () => scopa(c, 0, 0, 0.95, 0.5));
  if (K[2] > 0) foto(c, 520, 1280, -0.03, K[2], () => { cornetto(c, -40, 40, 0.5); dolceMaritozzo(c, 60, -60, 0.42); }); };
const insCalzino = (c, t, lt, dur) => { insertBg(c); insertZoom(c, lt, 1, 1.12, dur, 560, 1000); c.beginPath(); c.moveTo(0, 520); c.quadraticCurveTo(540, 580, W, 520); c.lineWidth = 10; c.strokeStyle = "#8b929c"; c.stroke(); calza(c, 500, 600, 3.4, { buco: true, rot: Math.sin(t * 2) * 0.05 }); if (lt > 1.6) arrow(c, 822 + Math.sin(t * 8) * 12, 1188, Math.PI, 0.95); };
const insZucchero = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.1, dur, 540, 1200); ell(c, 540, 1420, 380, 50); fillStroke(c, "#fffaf6", 7); const k = prog(lt, 0.2, 1.4); carbone(c, 540, 1290, 2.7, k); const g = rng(6); for (let j = 0; j < 40; j++) { const p = (lt * 0.9 + g()) % 1; ell(c, 300 + g() * 480, 760 + p * 480, 6, 6); c.fillStyle = "#fff"; c.fill(); } sugarPacket(c, 560, 690, 2.8, -0.35 + Math.sin(t * 9) * 0.08); if (lt > 1.4) sparkles(c, 540, 1180, t, 8, 300); };
const STORY = {
  init() { STORY.shots = [
    { t: 0, from: "WIDE", to: { x: 620, y: 1040, z: 1.45 }, ease: E.io }, VIS.cor(1, 2.5, 750), VIS.ugo(2, 2.3), VIS.ins(3, insProve), VIS.ugo(4), VIS.cor(5, 2.5, 750), VIS.zia(6, 2.1), VIS.cor(7, 2.0, 830), VIS.ins(8, insCalzino), VIS.ugo(9), VIS.cor(10, 2.3, 750), VIS.zia(11, 2.4), VIS.cor(12, 2.4, 750), VIS.ins(13, insZucchero), VIS.cor(14, 2.6, 750), VIS.cz(15), { t: S_(16), from: { x: 292, y: 860, z: 1.9 }, to: { x: 330, y: 870, z: 1.75 }, blur: 0.5 }, VIS.wide(17)]; },
  shots: [{ t: 0, cam: "WIDE" }], set: () => ({ xmas: 1, night: 1, clockH: 2, clockM: 40 }),
  back(c, t) { const l = t - T0(16) - 0.5; if (l > 0 && l < 3.5) { c.save(); c.beginPath(); c.moveTo(-20, 1120); c.lineTo(-20, 567); c.lineTo(80, 567); c.arc(80, 660, 93, -Math.PI / 2, 0); c.lineTo(173, 1120); c.closePath(); c.clip(); ell(c, 80, 700, 74, 74); c.fillStyle = '#fff3cf'; c.fill(); withT(c, lerp(-70, 230, l / 3.2), 700 + Math.sin(l * 3) * 14 - l * 14, -0.12, 0.3, () => { scopa(c, 60, 0, 1, 1.75); c.filter = "brightness(0.35)"; drawZia(c, 0, 10, 0.8, { face: "smile" }); }); c.restore(); } },
  actors(t) {
    const li = lineAt(t), ugo = PERS.ugo(t), cor = PERS.cor(t, 750), zia = PERS.zia(t), s = cor.st;
    if (li <= 5) { s.armR = -1.9; s.holdR = (c) => lente(c, 0, -40, 1.0, 0.2); s.look = [-0.7, -0.2]; s.face = li === 0 ? "angry" : li === 5 ? "proud" : "worried"; }
    
    if (li === 0) { zia.st.look = [-0.6, 0.2]; ugo.st.look = [0.6, 0.4]; }
    if (li === 6) { zia.st.face = "stern"; zia.st.look = [0.9, -0.2]; zia.st.armR = -1.6; }
    if (li === 7) { s.face = "teeth"; s.look = [0.9, -0.3]; s.armR = -1.7; if (t > T0(7) + 1.4) s.face = "worried"; }
    if (li === 10) { s.face = "proud"; s.armL = 1.6; s.armR = -0.4; }
    if (li === 11) { zia.st.armR = -1.6; zia.st.holdR = (c) => carbone(c, 0, -30, 0.5); zia.st.look = [0.8, -0.1]; }
    if (li === 12) { const d = t > T0(12) + 2.2; s.face = d ? "amazed" : "sad"; s.armR = -1.7; s.holdR = (c) => carbone(c, 0, -26, 0.5, d ? 1 : 0); s.look = d ? [0.8, 0] : [0, 0.4]; }
    if (li === 14 || li === 15) { s.face = "sleepy"; s.tilt = 0.12; s.look = [-0.8, -0.1]; zia.st.look = [0.9, 0]; }
    if (li === 15) { zia.x = 420; zia.st.armR = -1.4; }
    if (li >= 16) { s.face = "sleepy"; s.tilt = 0.14; ugo.st.look = li === 16 ? [-0.8, -0.2] : [0, 0.1]; return { ugo, cor, zia: null }; }
    return { ugo, cor, zia };
  },
  onCounter(c, t) { const li = lineAt(t); drawMachine(c, 985, COUNTER_Y - 32, 0.78); calza(c, 905, COUNTER_Y - 190, 0.62, { buco: true, rot: Math.sin(t * 2) * 0.05 }); if (li < 16) scopa(c, 78, COUNTER_Y - 80, 0.8, 0.1); if (li >= 13) { withT(c, 580, COUNTER_Y + 4, 0, 1, () => { ell(c, 0, 0, 70, 12); fillStroke(c, "#fffaf6", 4); carbone(c, 0, -26, 0.5, 1); }); } if (li === 17) { cup(c, 330, COUNTER_Y + 6, 0.8, { fill: "crema" }); steam(c, 330, COUNTER_Y - 60, t, 0.8, 90); } },
  front(c, t, A) { const li = lineAt(t); if (li === 14 || li >= 15) for (let k = 0; k < 3; k++) { const p = (t * 0.5 + k / 3) % 1; c.save(); c.globalAlpha = 1 - p; text(c, "z", A.cor.x + 90 + p * 50, A.cor.y - 270 - p * 110, `400 ${34 + p * 34}px Chewy`, "#a77bff"); c.restore(); } },
};
