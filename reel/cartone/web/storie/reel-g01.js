// Reel 1 gennaio · I buoni propositi di Cornelio
"use strict";
const PROP = [["I", "SVEGLIA ALL'ALBA"], ["II", "CENTO FLESSIONI"], ["III", "NIENTE SCHIUMA"]];
const insLapide = (n) => (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.1, dur, 540, 1000); lapide(c, 540, 1440, 2.0, PROP.slice(0, n).map((r, i) => [r, i < n - 1 ? 1 : prog(lt, 0.2, 1.3)])); if (lt < 1.5) { const y = 1440 + 2 * (-370 + (n - 1) * 118), h = Math.abs(Math.sin(lt * 14)); withT(c, 760 + lt * 60, y, -0.6, 2, () => { rr(c, -7, -90, 14, 90, 4); fillStroke(c, "#c7ccd6", 4); withT(c, 0, -120 - h * 40, 0, 1, () => { rr(c, -34, -24, 68, 44, 8); fillStroke(c, "#8a5230", 5); }); }); briciole(c, 700, y + 30, lt * 0.6, 10, 80); } };
const insOrologio = (c, t, lt, dur) => { insertBg(c, "#2a1a10"); insertZoom(c, lt, 1, 1.1, dur, 540, 960); withT(c, 540, 960, 0, 5.2, () => drawClock(c, 0, 0, 72)); };
const insCrolla = (c, t, lt, dur) => { insertBg(c); benchTop(c); const k = prog(lt, 1.6, 3.0), f = prog(lt, 3.3, 4.1, E.in), im = Math.max(0, 1 - Math.abs(lt - 4.1) * 5); c.translate(im * 12 * Math.sin(t * 60), 0); lapide(c, 540, 1440 + f * 60, 2.0 * (1 - f * 0.02), PROP.map((r) => [r, 1 - f * 0.4]), { crepa: k, rot: f * 1.35 }); if (lt > 4.0) for (let j = 0; j < 7; j++) puff(c, 240 + j * 110, 1430 - (lt - 4) * 60 * (j % 3), 60 + (lt - 4) * 50, clamp(1 - (lt - 4) * 0.8)); };
const insDue = (c, t, lt, dur) => { insertBg(c); benchTop(c); insertZoom(c, lt, 1, 1.08, dur, 540, 1200); const k = prog(lt, 0.4, 1.2, E.out); cup(c, lerp(-200, 330, k), 1400, 3.3, { fill: "crema" }); cup(c, lerp(1280, 760, k), 1400, 3.3, { fill: "crema" }); if (k > 0.9) { steam(c, 330, 1150, t, 0.9, 190); steam(c, 760, 1150, t + 1, 0.9, 190); } const n = prog(lt, 1.1, 1.6, E.back); withT(c, 540, 560, 0, n, () => { rr(c, -190, -80, 380, 160, 30); fillStroke(c, "#140a12", 7, "#ff8fd0"); glowText(c, "5 min", 0, 8, "400 110px 'Tilt Neon'", "#bff6ff", "#45e6ff", 24); }); const h = prog(lt, 3.2, 3.7, E.back); if (h > 0) heart(c, 540, 900 + Math.sin(t * 4) * 10, 1.9 * h); };
const STORY = {
  init() { STORY.shots = [
    { t: 0, from: { x: 640, y: 1030, z: 1.35 }, to: "WIDE", ease: E.io }, { t: S_(1), from: { x: 760, y: 1060, z: 1.75 }, to: { x: 760, y: 1050, z: 1.9 } }, VIS.ins(2, insLapide(1)), VIS.ins(3, insOrologio), VIS.ins(4, insLapide(2)), VIS.ugo(5, 2.2), VIS.cor(6, 2.4), VIS.ins(7, insLapide(3)), VIS.ugo(8, 2.4), VIS.cor(9, 2.6),
    VIS.ugo(10), VIS.ins(10, insCrolla, 1.3), VIS.cor(11, 2.5), VIS.ugo(12), VIS.ins(12, insDue, 1.2), VIS.cor(13, 2.7), VIS.ugo(14, 2.3), VIS.due(15), VIS.wide(16)]; },
  shots: [{ t: 0, cam: "WIDE" }], set: () => ({ xmas: 1, night: 0, sun: 1, clockH: 12, clockM: 0 }),
  actors(t) {
    const li = lineAt(t), ugo = PERS.ugo(t), cor = PERS.cor(t, 760), s = cor.st;
    if (li <= 1) { s.face = li ? "proud" : "grin"; s.armR = -1.5; if (li === 1) s.armL = 2.4; ugo.st.look = [0.7, 0.2]; }
    if (li === 6) { s.face = "worried"; s.look = [0.8, -0.4]; s.armL = 1.3; s.holdL = (c) => cornetto(c, 0, 4, 0.3, { parte: "sx" }); }
    if (li === 9) { s.face = "worried"; s.look = [0.9, -0.6]; }
    if (li === 11) { s.face = "sad"; s.look = [0, 0.6]; s.tilt = 0.08; }
    if (li === 13) { s.face = "worried"; s.look = [-0.8, -0.7]; }
    if (li >= 14) { ugo.st.wingR = 1.05; ugo.st.holdR = (c) => cup(c, 0, 14, 0.9, { fill: "crema" }); if (li === 14) { ugo.st.face = "happy"; } }
    if (li >= 15) { s.face = "happy"; s.armR = -1.4; s.holdR = (c) => cup(c, 0, 14, 0.6, { fill: "crema" }); cor.x = 740; }
    return { ugo, cor, zia: null };
  },
  onCounter(c, t) { drawMachine(c, 125, COUNTER_Y - 32, 0.72); const li = lineAt(t); if (li <= 9) lapide(c, 990, COUNTER_Y - 4, 0.62, PROP.map((r) => [r, 1])); else { for (const [x, r, k] of [[930, 0.3, 0.16], [1010, -0.4, 0.2], [1060, 0.8, 0.14]]) { withT(c, x, COUNTER_Y + 6, r, k * 3, () => { poly(c, [[-80, 0], [-60, -90], [10, -120], [80, -60], [70, 0]]); fillStroke(c, "#e6e0e2", 8); }); } } },
  front(c, t, A) { if (lineAt(t) === 8 || lineAt(t) === 9 || lineAt(t) === 7) { const x = A.cor.x, y = A.cor.y; for (const d of [-34, -14, 14, 34]) puff(c, x + d, y - 112 + Math.abs(d) * 0.16, 11); puff(c, x + 4, y - 128, 8); } },
};
