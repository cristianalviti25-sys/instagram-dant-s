// Reel 30 dicembre · Cacio e pepe senza grumi
"use strict";
function passo(c, lt, n) { const k = prog(lt, 0.05, 0.4, E.back); withT(c, 540, 420, 0, k, () => tag(c, String(n), 0, 0, "#ffb547", 210)); }
const insSasso = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1.05, 1.15, dur, 540, 1200); const h = Math.max(0, Math.sin(clamp((lt - 0.2) * 9, 0, TAU))); piatto(c, 540, 1400, 3.4, "sasso"); spoon(c, 760, 930 + h * 90, 2.2, 0.5); if (h > 0.7) sparkles(c, 640, 1030, t, 5, 120); };
const insFuoco = (c, t, lt, dur) => { insertBg(c, "#241013"); insertZoom(c, lt, 1, 1.08, dur, 540, 1000); fiamme(c, 480, 1500, 300, t); padellaTop(c, 480, 1000, 360, (c, r) => { spaghetti(c, r, t, 0.1); const g = rng(12); for (let k = 0; k < 13; k++) { const a = g() * TAU, d = g() * r * 0.7, s = prog(lt, 1.4 + k * 0.15, 2 + k * 0.15, E.back); if (s > 0) { ell(c, Math.cos(a) * d, Math.sin(a) * d, 34 * s, 28 * s, a); fillStroke(c, "#fff3cf", 6, "#b98a3c"); } } }); const w = prog(lt, 2.4, 2.8, E.back); if (w > 0) withT(c, 540, 470, -0.06, w, () => { tag(c, "TROPPO CALDO", 0, 0, "#ff5a3a", 120); }); };
const insPepe = (c, t, lt, dur) => { insertBg(c); insertZoom(c, lt, 1, 1.08, dur, 540, 1000); fiamme(c, 480, 1530, 300, t); padellaTop(c, 480, 1030, 360, (c, r) => { const g = rng(5); for (let k = 0; k < 90; k++) { const a = g() * TAU, d = Math.sqrt(g()) * r * 0.85, j = Math.max(0, Math.sin(t * 9 + k * 1.3)) * 16; ell(c, Math.cos(a) * d, Math.sin(a) * d - j, 9, 8); fillStroke(c, k % 4 ? "#3a261c" : "#6b4a34", 2, "#1a100c"); } }); steam(c, 480, 720, t, 0.9, 200); passo(c, lt, 1); };
const insCrema = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.08, dur, 540, 1100); const g = rng(3); for (let k = 0; k < 46; k++) { const p = (lt * 0.9 + g()) % 1, x = 330 + g() * 260; if (lt < 3.4) { c.save(); c.translate(x, 700 + p * 480); c.rotate(p * 6 + k); c.fillStyle = "#fff3cf"; c.fillRect(-12, -4, 24, 8); c.restore(); } } withT(c, 440, 640, -0.3, 1.6, () => { poly(c, [[-90, -40], [80, -40], [96, 40], [-70, 40]]); fillStroke(c, "#fbe7b0", 5); c.fillStyle = "#3a2a22"; c.fillRect(-92, -46, 172, 12); });
  if (lt > 2.4) { const k = prog(lt, 2.4, 3); withT(c, 830, 760, -0.5 * k, 1.5, () => { ell(c, 0, 0, 60, 44); fillStroke(c, "#d9dde4", 5); rr(c, 40, -160, 14, 160, 7); fillStroke(c, "#c7ccd6", 4); }); if (k > 0.6) { c.beginPath(); c.moveTo(760, 800); c.quadraticCurveTo(690, 960, 660, 1160); c.lineWidth = 26; c.strokeStyle = "rgba(190,225,240,.85)"; c.stroke(); } }
  c.beginPath(); c.moveTo(220, 1150); c.lineTo(860, 1150); c.quadraticCurveTo(820, 1440, 540, 1440); c.quadraticCurveTo(260, 1440, 220, 1150); c.closePath(); fillStroke(c, "#fffaf6", 8); ell(c, 540, 1150, 320, 60); fillStroke(c, "#fff0c4", 7); if (lt > 3) for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(540, 1150, 250 - k * 75, 40 - k * 12, 0, lt * 5 + k, lt * 5 + k + 4); c.lineWidth = 7; c.strokeStyle = "#e6c97c"; c.stroke(); } passo(c, lt, 2); };
const insGira = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.08, dur, 540, 1000); const sp = Math.max(0, lt - 1.8), k = prog(lt, 1.9, 3.2); padellaTop(c, 480, 1050, 370, (c, r) => { spaghetti(c, r, t, sp * 5, k > 0.5 ? "#fbe9b6" : "#f4dc9a"); c.globalAlpha = 0.35 * k; c.fillStyle = "#fff6d8"; c.fillRect(-r, -r, 2 * r, 2 * r); c.globalAlpha = 1; pepe(c, r, 40); }); if (sp > 0) steam(c, 480, 740, t, 0.7, 170); passo(c, lt, 3); };
const STORY = {
  init() { STORY.shots = [
    { t: 0, from: "WIDE", to: { x: 600, y: 1030, z: 1.4 }, ease: E.io }, VIS.cor(1, 2.2), VIS.ins(2, insSasso), VIS.cor(3, 2.5), VIS.zia(4), VIS.ugo(5), VIS.ins(5, insFuoco, 1.9), VIS.ins(6, insPepe), VIS.ins(7, insCrema), VIS.zia(8), VIS.ins(9, insGira),
    VIS.cor(10, 2.0), VIS.cz(11), VIS.cor(12, 2.4), VIS.ugo(13, 2.0), VIS.zia(14, 2.4), VIS.wide(15)]; },
  shots: [{ t: 0, cam: "WIDE" }], set: () => ({ xmas: 1, night: 0, sun: 1, clockH: 12, clockM: 30 }),
  actors(t) {
    const li = lineAt(t), ugo = PERS.ugo(t), cor = PERS.cor(t), zia = PERS.zia(t), s = cor.st; zia.st.apron = true;
    if (li === 0) { ugo.st.look = [0.5, 0.4]; s.face = "grin"; }
    if (li >= 1 && li <= 4) { s.face = li === 1 && t > T0(1) + 3 ? "teeth" : "proud"; s.armL = 2.2; s.armR = -2.2; }
    if (li === 3) s.shield = true;
    if (li === 4) { zia.st.look = [0.9, -0.1]; zia.st.armR = -1.0; }
    if (li === 8) { zia.st.armR = -2.2; zia.st.holdR = (c) => spoon(c, 0, -20, 0.7, 3.0); }
    if (li === 10 || li === 11) { const l = t - T0(10), v = clamp(l / 1.2); s.face = "happy"; s.spin = l * 13 * v; s.armL = 1.6; s.armR = -1.6; if (li === 11) { cor.y -= 150 * prog(t, T0(11), T0(11) + 0.5, E.out) * (1 - prog(t, T1(11) - 0.2, T1(11) + 0.25)); zia.st.face = "smile"; zia.st.armR = -2.3; zia.st.look = [0.8, -0.6]; } }
    if (li === 12) { s.face = "amazed"; s.armL = 1.2; s.armR = -1.2; s.look = [-0.3, 0.7]; }
    if (li === 13) { ugo.st.wingR = 1.0 + 0.25 * Math.sin(t * 6); }
    if (li === 14) { zia.st.face = "happy"; s.face = "happy"; }
    if (li === 15) { s.face = "happy"; zia.st.face = "smile"; }
    return { ugo, cor, zia };
  },
  onCounter(c, t) { const li = lineAt(t); if (li <= 4 && li !== 1) piatto(c, 560, COUNTER_Y + 8, 0.75, "sasso"); if (li >= 12) piatto(c, 560, COUNTER_Y + 8, 0.8, li >= 14 ? "vuoto" : "crema"); if (li === 12) sparkles(c, 560, 1160, t, 6, 110); },
  front(c, t, A) { const li = lineAt(t); if (li === 1) piatto(c, A.cor.x, A.cor.y - 298 + Math.sin(t * 5) * 3, 0.95, "sasso"); if (li === 10 || li === 11) { c.save(); c.globalAlpha = 0.7; c.strokeStyle = "#fff"; c.lineWidth = 6; c.lineCap = "round"; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(A.cor.x, A.cor.y - 50 - k * 55, 170, 26, 0, t * 12 + k, t * 12 + k + 1.6); c.stroke(); } c.restore(); } if (li === 8) { /* cucchiaio gia in mano */ } },
};
