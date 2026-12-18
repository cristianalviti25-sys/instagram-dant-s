// La sala di Dantès di notte (coordinate del mondo: inquadratura larga = 1080x1920), oggetti e pillola.
"use strict";
const COUNTER_Y = 1236; // piano del bancone (dove poggiano i piedi)
const SET = { night: 1, xmas: 0, dawn: 0, signOn: 1, clockH: 3, clockM: 0, door: 0, fog: 0, snow: 0, lights: 0, sun: 0 };

function bottleRow(c, x0, x1, y, h, seed) {
  const cols = ["#ff4db8", "#45e6ff", "#ffb547", "#a77bff", "#7be08a", "#ff7a59", "#f3a6d3", "#5ad1c3"];
  const r = rng(seed); let x = x0;
  while (x < x1) {
    const w = 20 + r() * 12, bh = h * (0.7 + r() * 0.3), col = cols[Math.floor(r() * cols.length)];
    rr(c, x, y - bh * 0.62, w, bh * 0.62, 6); fillStroke(c, col, 3);
    rr(c, x + w * 0.32, y - bh, w * 0.36, bh * 0.4, 3); fillStroke(c, col, 3);
    c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(x + 4, y - bh * 0.55, 4, bh * 0.4);
    x += w + 6 + r() * 4;
  }
}
function croissantIcon(c, x, y, s, fill = "#eea444") {
  withT(c, x, y, 0, s, () => {
    for (const [sx, sy, rx, ry, r] of [[-30, 4, 12, 15, -0.7], [30, 4, 12, 15, 0.7], [-17, -4, 15, 19, -0.35], [17, -4, 15, 19, 0.35], [0, -8, 19, 21, 0]]) { ell(c, sx, sy, rx, ry, r); fillStroke(c, fill, 2.5, "#8a4b1f"); }
  });
}
function drawClock(c, x, y, r) {
  ell(c, x, y, r + 8, r + 8); fillStroke(c, "#2a1a22", 4);
  ell(c, x, y, r, r); fillStroke(c, "#fffaf6", 3);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; c.beginPath(); c.moveTo(x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82); c.lineTo(x + Math.sin(a) * r * 0.94, y - Math.cos(a) * r * 0.94); c.lineWidth = k % 3 ? 3 : 6; c.strokeStyle = "#2a1a22"; c.stroke(); }
  text(c, "Dantès", x, y - r * 0.4, `400 ${r * 0.2}px Chewy`, "#ff4db8");
  const hm = SET.clockH % 12 + SET.clockM / 60, ah = (hm / 12) * TAU, am = (SET.clockM / 60) * TAU;
  c.lineCap = "round"; c.strokeStyle = "#1d1418";
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5); c.lineWidth = 8; c.stroke();
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(am) * r * 0.76, y - Math.cos(am) * r * 0.76); c.lineWidth = 5; c.stroke();
  ell(c, x, y, 6, 6); fillStroke(c, "#ff4db8", 0);
}
function drawSign(c, x, y, on) {
  // insegna ad arco «Dantès Café · Bar Cornetteria»
  c.beginPath(); c.arc(x, y, 150, Math.PI, 0); c.closePath(); fillStroke(c, "#35172a", 5);
  c.save(); if (on > 0) { c.shadowColor = "#ff4db8"; c.shadowBlur = 24 * on; }
  c.beginPath(); c.arc(x, y, 138, Math.PI, 0); c.lineWidth = 6; c.strokeStyle = on > 0 ? "#ff8fd0" : "#7a4560"; c.stroke(); c.restore();
  // testo curvo
  const s = "Dantès", col = on > 0 ? "#ffe3f3" : "#9a7a8a";
  c.save(); c.font = "400 64px Chewy"; c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle";
  if (on > 0) { c.shadowColor = "#ff4db8"; c.shadowBlur = 16 * on; }
  const total = 1.25; for (let i = 0; i < s.length; i++) { const a = -Math.PI / 2 - total / 2 + (i + 0.5) * (total / s.length); c.save(); c.translate(x + Math.cos(a) * 96, y + Math.sin(a) * 96); c.rotate(a + Math.PI / 2); c.fillText(s[i], 0, 0); c.restore(); }
  c.font = "400 30px Chewy"; c.fillText("Café", x, y - 34); c.restore();
  rr(c, x - 200, y + 4, 400, 46, 6); fillStroke(c, "#241019", 4);
  text(c, "Bar Cornetteria", x, y + 28, "700 26px Outfit", on > 0 ? "#ffe3f3" : "#9a7a8a");
  text(c, "h24", x - 168, y + 28, "700 20px Outfit", on > 0 ? "#45e6ff" : "#5a7a80");
  text(c, "h24", x + 168, y + 28, "700 20px Outfit", on > 0 ? "#45e6ff" : "#5a7a80");
}
function drawWindow(c, t) {
  // finestra ad arco a sinistra: notte stellata, alba, neve
  c.save();
  c.beginPath(); c.moveTo(-20, 1120); c.lineTo(-20, 560); c.lineTo(80, 560); c.arc(80, 660, 100, -Math.PI / 2, 0); c.lineTo(180, 1120); c.closePath();
  c.fillStyle = "#e7d3d2"; c.fill(); c.clip();
  const n = SET.night, dw = SET.dawn, sun = SET.sun;
  const top = sun ? "#7cc4ff" : lerpCol("#141a4a", "#3b4a9a", dw), bot = sun ? "#d7f0ff" : lerpCol("#2a2160", "#ffb36b", dw);
  c.fillStyle = lin(c, 0, 560, 0, 1120, [[0, top], [1, bot]]); c.fillRect(-20, 540, 220, 600);
  if (!sun) { const r = rng(11); c.fillStyle = `rgba(255,255,240,${0.9 * (1 - dw)})`; for (let k = 0; k < 40; k++) { const tw = 0.6 + 0.4 * Math.sin(t * 2 + k); ell(c, r() * 200 - 20, 560 + r() * 420, 1.6 + r() * 2 * tw, 1.6 + r() * 2 * tw); c.fill(); } }
  if (!sun && dw < 0.6) { ell(c, 120, 640, 26, 26); c.fillStyle = "#fff6d8"; c.fill(); ell(c, 132, 632, 24, 24); c.fillStyle = top; c.fill(); }
  // palazzi lontani
  c.fillStyle = sun ? "#8aa6c8" : "#1a1336";
  for (const [x, w, h] of [[-20, 70, 150], [40, 60, 210], [95, 90, 120]]) c.fillRect(x, 1120 - h, w, h);
  c.fillStyle = sun ? "rgba(255,255,255,.5)" : "#ffd36b";
  const rw = rng(5); for (let k = 0; k < 18; k++) if (rw() > 0.4) c.fillRect(-10 + Math.floor(rw() * 9) * 22, 1000 + Math.floor(rw() * 5) * 22, 8, 10);
  if (SET.snow > 0) { c.fillStyle = "#fff"; for (let k = 0; k < 50; k++) { const x = ((k * 53.7) % 220) - 20 + Math.sin(t + k) * 8, y = 540 + ((k * 97.3 + t * 40 * (0.6 + (k % 5) * 0.12)) % 600); ell(c, x, y, 3 + (k % 3), 3 + (k % 3)); c.fill(); } }
  c.restore();
  c.beginPath(); c.moveTo(-20, 1120); c.lineTo(-20, 560); c.lineTo(80, 560); c.arc(80, 660, 100, -Math.PI / 2, 0); c.lineTo(180, 1120);
  c.lineWidth = 14; c.strokeStyle = "#5a2a3e"; c.stroke();
  c.beginPath(); c.moveTo(80, 560); c.lineTo(80, 1120); c.moveTo(-20, 860); c.lineTo(180, 860); c.lineWidth = 7; c.stroke();
}
function lerpCol(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const m = (s) => Math.round(lerp(ch(pa, s), ch(pb, s), k));
  return `rgb(${m(16)},${m(8)},${m(0)})`;
}
function drawLights(c, t, x0, x1, y, sag) {
  // filo di lucine natalizie
  c.beginPath(); c.moveTo(x0, y); const N = 24;
  for (let k = 1; k <= N; k++) { const x = lerp(x0, x1, k / N), yy = y + Math.sin((k / N) * Math.PI) * sag; c.lineTo(x, yy); }
  c.lineWidth = 3; c.strokeStyle = "#2a3a2a"; c.stroke();
  const cols = ["#ff4db8", "#45e6ff", "#ffb547", "#a77bff", "#7be08a"];
  for (let k = 1; k < N; k++) {
    const x = lerp(x0, x1, k / N), yy = y + Math.sin((k / N) * Math.PI) * sag + 10, col = cols[k % 5];
    const on = 0.55 + 0.45 * Math.sin(t * 3 + k * 1.7);
    c.save(); c.shadowColor = col; c.shadowBlur = 18 * on; ell(c, x, yy, 7, 10); c.fillStyle = col; c.globalAlpha = 0.5 + 0.5 * on; c.fill(); c.restore();
  }
}
function drawXmasTree(c, x, y, s, t) {
  withT(c, x, y, 0, s, () => {
    rr(c, -14, -20, 28, 30, 4); fillStroke(c, "#7a4a2a", 4);
    for (const [w, yy] of [[120, -20], [96, -80], [70, -136]]) { poly(c, [[-w, yy], [w, yy], [0, yy - 90]]); fillStroke(c, "#2f8f5b", 5); }
    const cols = ["#ff4db8", "#45e6ff", "#ffb547", "#fff"];
    const r = rng(9); for (let k = 0; k < 16; k++) { const yy = -30 - r() * 180, w = (1 - (-yy - 20) / 230) * 90; const xx = (r() - 0.5) * 2 * w; const on = 0.6 + 0.4 * Math.sin(t * 3 + k); c.save(); c.shadowColor = cols[k % 4]; c.shadowBlur = 12 * on; ell(c, xx, yy, 7, 7); c.fillStyle = cols[k % 4]; c.fill(); c.restore(); }
    c.save(); c.translate(0, -232); c.shadowColor = "#ffd36b"; c.shadowBlur = 20;
    poly(c, Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, r2 = k % 2 ? 12 : 28; return [Math.cos(a) * r2, Math.sin(a) * r2]; })); fillStroke(c, "#ffd36b", 3, "#a8741a"); c.restore();
  });
}
// parete e scaffali (strato di fondo, si sfoca nei primi piani)
function drawBack(c, t) {
  c.fillStyle = lin(c, 0, 0, 0, 1240, [[0, "#c9b0b8"], [0.45, "#ead8d5"], [1, "#e0cac8"]]); c.fillRect(-400, -200, 1880, 1460);
  // luci morbide
  for (const x of [300, 790]) { c.fillStyle = rad(c, x, 300, 10, 360, [[0, "rgba(255,240,220,.55)"], [1, "rgba(255,240,220,0)"]]); c.fillRect(x - 380, -60, 760, 760); }
  c.fillStyle = "rgba(255,77,184,.08)"; c.fillRect(-400, -200, 1880, 1460);
  // applique
  for (const x of [250, 1040]) { rr(c, x - 9, 520, 18, 46, 5); fillStroke(c, "#2a1a22", 3); }
  drawWindow(c, t);
  drawSign(c, 560, 600, SET.signOn);
  drawClock(c, 880, 470, 62);
  // cartello «Cornetti»
  rr(c, 770, 640, 236, 150, 14); fillStroke(c, "#3a2a2e", 5);
  glowText(c, "Cornetti", 888, 690, "400 46px 'Tilt Neon'", "#ffd98a", "#ffb547", 16);
  c.save(); c.shadowColor = "#ffb547"; c.shadowBlur = 10; c.strokeStyle = "#ffd98a"; c.lineWidth = 4;
  c.beginPath(); c.arc(888, 768, 34, Math.PI, 0); c.stroke(); for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(888 + k * 13, 768); c.lineTo(888 + k * 15, 738 + Math.abs(k) * 6); c.stroke(); } c.restore();
  // scaffali bottiglie
  for (const [y, s] of [[900, 2], [1010, 4]]) { c.fillStyle = "#fbf4f0"; c.fillRect(150, y, 930, 14); c.fillStyle = "rgba(90,40,60,.25)"; c.fillRect(150, y + 14, 930, 6); bottleRow(c, 190, 1060, y, 92, s); }
  // vetrina cornetti
  rr(c, 600, 1030, 500, 170, 10); fillStroke(c, "rgba(255,250,240,.6)", 5);
  for (let row = 0; row < 2; row++) for (let k = 0; k < 7; k++) croissantIcon(c, 640 + k * 68 + row * 30, 1085 + row * 62, 1.05);
  c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(600, 1030, 500, 30);
  if (SET.xmas > 0) {
    drawLights(c, t, -40, 1120, 160, 70);
    drawXmasTree(c, 1010, 1032, 0.9, t);
    // ghirlanda sull'insegna
    for (let k = 0; k <= 12; k++) { const a = Math.PI + (k / 12) * Math.PI; ell(c, 560 + Math.cos(a) * 160, 600 + Math.sin(a) * 160, 14, 14); fillStroke(c, k % 3 ? "#2f8f5b" : "#d22b36", 3); }
  }
  if (SET.door > 0) drawDoor(c, t);
}
function drawDoor(c, t) {
  // porta a vetri sulla destra della parete (reel 24): si apre, entra la nebbia
  const x = -10, y = 620, w = 220, h = 580, o = SET.door;
  rr(c, x - 12, y - 12, w + 24, h + 12, 10); fillStroke(c, "#4a2a3a", 5);
  if (SET.sun) { c.fillStyle = lin(c, 0, y, 0, y + h, [[0, "#8ccfff"], [0.7, "#e4f4ff"], [0.72, "#b9d6a8"], [1, "#a6c995"]]); c.fillRect(x, y, w, h); }
  else { c.fillStyle = "#121633"; c.fillRect(x, y, w, h);
  c.fillStyle = "rgba(255,255,240,.8)"; const r = rng(4); for (let k = 0; k < 12; k++) { ell(c, x + r() * w, y + r() * h * 0.5, 2, 2); c.fill(); } }
  withT(c, x, y, 0, 1, () => { c.scale(1 - o * 0.85, 1); rr(c, 0, 0, w, h, 4); fillStroke(c, "#6a3a50", 5); rr(c, 24, 24, w - 48, h * 0.55, 4); fillStroke(c, "rgba(160,190,230,.5)", 4); });
}
// bancone (davanti)
function drawCounter(c, t) {
  c.fillStyle = lin(c, 0, 1196, 0, 1262, [[0, "#fbf6f4"], [1, "#e6dcd9"]]); c.fillRect(-400, 1196, 1880, 66);
  c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(-400, 1200, 1880, 6);
  c.fillStyle = "#d9599f"; c.fillRect(-400, 1262, 1880, 26);
  c.save(); c.shadowColor = "#ff4db8"; c.shadowBlur = 20; c.fillStyle = "#ff8fd0"; c.fillRect(-400, 1270, 1880, 6); c.restore();
  c.fillStyle = "#4d2422"; c.fillRect(-400, 1288, 1880, 900);
  for (let x = -400; x < 1480; x += 64) { c.fillStyle = lin(c, x, 0, x + 64, 0, [[0, "#6b3530"], [0.5, "#7c4038"], [1, "#4a2220"]]); c.fillRect(x + 4, 1290, 56, 900); }
  c.fillStyle = lin(c, 0, 1288, 0, 1420, [[0, "rgba(255,120,200,.25)"], [1, "rgba(0,0,0,0)"]]); c.fillRect(-400, 1288, 1880, 140);
  // sgabelli
  for (const x of [130, 950]) { c.fillStyle = "#3b3f4a"; c.fillRect(x - 6, 1720, 12, 260); rr(c, x - 80, 1690, 160, 40, 18); fillStroke(c, "#2b3d8f", 5); }
}
function drawMachine(c, x, y, s, st = {}) {
  // macchina dell'espresso (origine: base sul bancone)
  withT(c, x, y, 0, s, () => {
    rr(c, -170, -250, 340, 250, 22); fillStroke(c, lin(c, 0, -250, 0, 0, [[0, "#e9edf2"], [1, "#9aa3ae"]]), 5);
    rr(c, -150, -230, 300, 70, 12); fillStroke(c, "#2b2f38", 4);
    // manometro
    ell(c, -90, -195, 28, 28); fillStroke(c, "#fffaf6", 4);
    const a = -2.2 + (st.gauge ?? 0.6) * 2.6; c.beginPath(); c.moveTo(-90, -195); c.lineTo(-90 + Math.cos(a) * 22, -195 + Math.sin(a) * 22); c.lineWidth = 4; c.strokeStyle = "#e0393e"; c.stroke();
    text(c, "h24", 40, -195, "700 30px Outfit", "#ff8fd0");
    // gruppo + portafiltro
    rr(c, -50, -160, 100, 40, 8); fillStroke(c, "#c3c9d2", 4);
    if (st.portafilter !== false) { rr(c, -62, -122, 124, 30, 10); fillStroke(c, "#7d848f", 4); rr(c, 50, -116, 120, 18, 9); fillStroke(c, "#2a1f24", 4); }
    // lancia del vapore
    c.beginPath(); c.moveTo(130, -160); c.lineTo(150, -40); c.lineWidth = 10; c.strokeStyle = "#8b929c"; c.stroke();
    // griglia
    rr(c, -110, -26, 220, 18, 6); fillStroke(c, "#5d636d", 4);
  });
}
// ---------- oggetti ----------
function cup(c, x, y, s, opt = {}) {
  // tazzina h24 con piattino; opt.fill: 'crema'|'acqua'|'cap'|false ; opt.top: vista del liquido
  withT(c, x, y, 0, s, () => {
    ell(c, 0, 0, 74, 16); fillStroke(c, "#fffaf6", 4);
    c.beginPath(); c.moveTo(-50, -70); c.lineTo(50, -70); c.quadraticCurveTo(48, -4, 0, -4); c.quadraticCurveTo(-48, -4, -50, -70); c.closePath();
    fillStroke(c, lin(c, 0, -70, 0, -4, [[0, "#ffffff"], [1, "#e9e0e3"]]), 4);
    c.beginPath(); c.arc(56, -44, 16, -1.4, 1.4); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); c.lineWidth = 4; c.strokeStyle = "#fff"; c.stroke();
    // logo h24
    c.beginPath(); c.arc(0, -30, 16, Math.PI, 0); c.closePath(); fillStroke(c, "#ff4db8", 0); text(c, "h24", 0, -22, "700 12px Outfit", "#fff");
    ell(c, 0, -70, 50, 10); fillStroke(c, opt.fill === "acqua" ? "#6b4a32" : opt.fill === "cap" ? "#f3e6d2" : opt.fill === false ? "#f1ecee" : "#b97a3f", 4);
  });
}
function bigCupTop(c, cx, cy, r, liquid, t) {
  // tazza vista dall'alto, liquido disegnato da liquid(c, r)
  ell(c, cx, cy + 16, r * 1.55, r * 1.55); c.fillStyle = "rgba(40,10,30,.25)"; c.fill();
  ell(c, cx, cy, r * 1.5, r * 1.5); fillStroke(c, "#fffaf6", 6);
  ell(c, cx, cy, r * 1.32, r * 1.32); c.lineWidth = 3; c.strokeStyle = "#e5d9dc"; c.stroke();
  // manico
  rr(c, cx + r * 1.08, cy - 30, r * 0.42, 60, 28); fillStroke(c, "#fffaf6", 6);
  ell(c, cx, cy, r * 1.06, r * 1.06); fillStroke(c, "#fffaf6", 6);
  c.save(); ell(c, cx, cy, r, r); c.clip(); c.translate(cx, cy); liquid(c, r, t); c.restore();
  ell(c, cx, cy, r, r); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
}
function sugarPacket(c, x, y, s, rot = 0) { withT(c, x, y, rot, s, () => { rr(c, -40, -18, 80, 36, 5); fillStroke(c, "#fffaf6", 4); c.fillStyle = "#ff4db8"; c.fillRect(-40, -18, 14, 36); text(c, "zucchero", 8, 0, "700 13px Outfit", "#7a3d5a"); }); }
function sugarCube(c, x, y, s, rot = 0) { withT(c, x, y, rot, s, () => { rr(c, -16, -16, 32, 32, 5); fillStroke(c, "#fffdf8", 4); c.fillStyle = "rgba(200,190,200,.5)"; c.fillRect(-14, 4, 28, 10); }); }
function spoon(c, x, y, s, rot = 0) { withT(c, x, y, rot, s, () => { rr(c, -5, -120, 10, 120, 5); fillStroke(c, "#c7ccd6", 4); ell(c, 0, 10, 16, 24); fillStroke(c, "#dfe3ea", 4); }); }
function puff(c, x, y, r, a = 1, col = "#fffaf6") { c.save(); c.globalAlpha = a; for (const [dx, dy, k] of [[0, 0, 1], [-0.7, 0.2, 0.7], [0.7, 0.25, 0.72], [-0.3, -0.45, 0.65], [0.35, -0.4, 0.6]]) { ell(c, x + dx * r, y + dy * r, r * k, r * k); fillStroke(c, col, 4, "rgba(74,34,51,.5)"); } c.restore(); }
function steam(c, x, y, t, a = 1, h = 120) { c.save(); c.globalAlpha = 0.55 * a; c.strokeStyle = "#fff"; c.lineWidth = 8; c.lineCap = "round"; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= 10; i++) { const yy = y - (i / 10) * h, xx = x + (k - 1) * 22 + Math.sin(i * 0.8 - t * 4 + k * 2) * 10; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.restore(); }
function sparkles(c, x, y, t, n = 5, r = 80, col = "#fff6c0") { for (let k = 0; k < n; k++) { const a = k * 2.4 + t * 0.8, rr2 = r * (0.5 + 0.5 * ((k * 0.37) % 1)), sc = 0.5 + 0.5 * Math.sin(t * 5 + k * 1.9); withT(c, x + Math.cos(a) * rr2, y + Math.sin(a) * rr2, t, sc, () => { poly(c, [[0, -16], [4, -4], [16, 0], [4, 4], [0, 16], [-4, 4], [-16, 0], [-4, -4]]); fillStroke(c, col, 2, "#c99a2a"); }); } }

// ---------- pillola fissa in alto ----------
function drawPill(c) {
  const w = 440, h = 70, x = (W - w) / 2, y = 82;
  c.save(); c.shadowColor = "#ff4db8"; c.shadowBlur = 26;
  rr(c, x, y, w, h, 35); c.fillStyle = "#1a0d16"; c.fill(); c.lineWidth = 5; c.strokeStyle = "#ff8fd0"; c.stroke(); c.restore();
  rr(c, x + 18, y + 14, 92, 42, 21); fillStroke(c, "#2c1424", 3, "#ff8fd0");
  c.beginPath(); c.arc(x + 64, y + 46, 22, Math.PI, 0); c.lineWidth = 3; c.strokeStyle = "#ff8fd0"; c.stroke();
  text(c, "h24", x + 64, y + 42, "700 20px Outfit", "#ffe3f3");
  glowText(c, "Dantès Cafè", x + 270, y + 36, "400 44px Chewy", "#ffe9f6", "#ff4db8", 14);
}
