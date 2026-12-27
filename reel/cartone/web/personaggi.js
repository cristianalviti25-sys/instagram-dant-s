// Ugo (gufo barista), Cornelio (cornetto legionario), zia Maritozza (maritozzo con la panna, matrona).
"use strict";

// ================= UGO =================
// origine: centro della testa. st = { lid, look:[x,y], brow, mouth, face, tilt, wingL, wingR, holdL, holdR, lean }
const UGO = {
  brown: "#7b4a2f", dark: "#5e3520", disc: "#dcbf98", vest: "#8e1f3a", vestD: "#6a1229", chest: "#efd9b5",
};
function ugoBody(c, st) {
  const U = UGO;
  // corpo
  smooth(c, [[-205, 110], [-262, 300], [-268, 520], [268, 520], [262, 300], [205, 110], [0, 80]]);
  fillStroke(c, U.brown);
  // petto chiaro con piume
  ell(c, 0, 300, 150, 215); fillStroke(c, U.chest, 0);
  c.strokeStyle = "#cfae84"; c.lineWidth = 3;
  for (let r = 0; r < 5; r++) for (let k = -2; k <= 2; k++) {
    const x = k * 46 + (r % 2) * 23, y = 210 + r * 44;
    if (Math.abs(x) > 120 - r * 4) continue;
    c.beginPath(); c.arc(x, y, 16, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
  }
  // gilet
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    smooth(c, [[-198, 128], [-60, 150], [-34, 260], [-20, 520], [-262, 520], [-258, 300]]);
    fillStroke(c, U.vest);
    c.beginPath(); c.moveTo(-60, 150); c.quadraticCurveTo(-40, 330, -22, 520); c.lineWidth = 7; c.strokeStyle = U.vestD; c.stroke();
    ell(c, -48, 380, 6, 6); fillStroke(c, "#d7b56a", 2);
    ell(c, -42, 450, 6, 6); fillStroke(c, "#d7b56a", 2);
    c.restore();
  }
  // papillon
  poly(c, [[0, 158], [-62, 128], [-66, 192]]); fillStroke(c, "#1d1418", 4);
  poly(c, [[0, 158], [62, 128], [66, 192]]); fillStroke(c, "#1d1418", 4);
  rr(c, -15, 144, 30, 30, 8); fillStroke(c, "#2a1f24", 4);
  // targhetta
  rr(c, 78, 282, 124, 52, 10); fillStroke(c, "#fffaf6", 4);
  text(c, "UGO", 140, 310, "700 36px Outfit", "#3b1a26");
}
function ugoEye(c, x, y, r, st, side) {
  // occhio arancio con pupilla e palpebra
  ell(c, x, y, r, r); fillStroke(c, rad(c, x - r * 0.2, y - r * 0.25, r * 0.1, r, [[0, "#ffd65a"], [0.7, "#f7a928"], [1, "#e0861a"]]), 5, "#4a2616");
  const lx = (st.look ? st.look[0] : 0) * r * 0.28, ly = (st.look ? st.look[1] : 0) * r * 0.25;
  const pr = r * (st.face === "shock" ? 0.34 : 0.54);
  ell(c, x + lx, y + ly + 4, pr, pr); fillStroke(c, "#140d10", 0);
  ell(c, x + lx - pr * 0.32, y + ly - pr * 0.3, pr * 0.3, pr * 0.3); fillStroke(c, "#fff", 0);
  ell(c, x + lx + pr * 0.35, y + ly + pr * 0.3, pr * 0.12, pr * 0.12); fillStroke(c, "#fff", 0);
  // palpebra superiore
  let lid = clamp(st.lid ?? 0.42);
  if (st.face === "happy") lid = Math.max(lid, 0.55);
  if (lid > 0.01) {
    c.save(); ell(c, x, y, r + 3, r + 3); c.clip();
    const ly2 = y - r + 2 * r * lid, tilt = (st.lidTilt || 0) * side;
    c.beginPath(); c.moveTo(x - r - 6, y - r - 6); c.lineTo(x + r + 6, y - r - 6);
    c.lineTo(x + r + 6, ly2 - tilt * 14); c.quadraticCurveTo(x, ly2 + 12 * (1 - lid), x - r - 6, ly2 + tilt * 14); c.closePath();
    c.fillStyle = "#8a5634"; c.fill();
    c.beginPath(); c.moveTo(x - r - 6, ly2 + tilt * 14); c.quadraticCurveTo(x, ly2 + 12 * (1 - lid), x + r + 6, ly2 - tilt * 14);
    c.lineWidth = 7; c.strokeStyle = "#3b2015"; c.stroke();
    c.restore();
  }
  if (st.face === "happy") { // guance sorridenti
    c.save(); ell(c, x, y, r + 3, r + 3); c.clip();
    ell(c, x, y + r * 1.25, r * 1.1, r * 0.6); c.fillStyle = "#8a5634"; c.fill(); c.restore();
  }
}
function ugoHead(c, st) {
  const U = UGO;
  // ciuffi
  for (const s of [-1, 1]) {
    smooth(c, [[s * 120, -150], [s * 205, -300], [s * 238, -110]]); fillStroke(c, U.dark);
    smooth(c, [[s * 150, -150], [s * 200, -255], [s * 215, -120]]); fillStroke(c, "#9a6743", 0);
  }
  // testa
  ell(c, 0, 0, 232, 200); fillStroke(c, U.brown);
  // piume sul capo
  c.strokeStyle = U.dark; c.lineWidth = 4;
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * 42, -150 + Math.abs(i) * 8, 18, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  // disco facciale
  c.save();
  c.beginPath(); c.arc(-94, 22, 124, 0, TAU); c.arc(94, 22, 124, 0, TAU);
  c.fillStyle = U.disc; c.fill(); c.restore();
  c.beginPath(); c.arc(-94, 22, 124, 0.62 * Math.PI, 1.72 * Math.PI); c.lineWidth = 4; c.strokeStyle = "#b08860"; c.stroke();
  c.beginPath(); c.arc(94, 22, 124, -0.72 * Math.PI, 0.38 * Math.PI); c.stroke();
  // occhi
  const er = st.face === "shock" ? 82 : 76;
  ugoEye(c, -94, 24, er, st, -1); ugoEye(c, 94, 24, er, st, 1);
  // sopracciglia
  const b = st.brow || 0; // >0 aggrottate, <0 alzate
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    const yIn = -62 + b * 16, yOut = -82 - b * 4;
    smooth(c, [[-28, yIn], [-95, yOut - 14], [-178, yOut + 6], [-176, yOut + 26], [-96, yOut + 10], [-30, yIn + 22]]);
    fillStroke(c, "#4a2a1a", 3, "#2e170e"); c.restore();
  }
  // becco
  const m = clamp(st.mouth || 0, 0, 1.2);
  const by = 72, open = m * 30;
  if (open > 1) { poly(c, [[-30, by + 12], [30, by + 12], [0, by + 44 + open]]); fillStroke(c, "#5a1a22", 0); }
  poly(c, [[0, by - 34], [-38, by + 4], [0, by + 30], [38, by + 4]]); fillStroke(c, "#f2c043", 5, "#7a4a18");
  poly(c, [[0, by - 34], [0, by + 30], [38, by + 4]]); fillStroke(c, "#e0a630", 0);
  poly(c, [[-26, by + 18], [26, by + 18], [0, by + 66 + open]]); fillStroke(c, "#e8b23a", 5, "#7a4a18");
  ell(c, -10, by - 4, 4, 3); fillStroke(c, "#7a4a18", 0); ell(c, 10, by - 4, 4, 3); fillStroke(c, "#7a4a18", 0);
  if (st.sweat) { smooth(c, [[200, -70], [214, -40], [200, -24], [186, -40]]); fillStroke(c, "#bfe9ff", 3, "#4a8fb5"); }
}
// ala: perno alla spalla, angolo 0 = verso il basso; disegnata dopo il bancone
function ugoWing(c, sx, sy, ang, side, hold) {
  withT(c, sx, sy, ang, 1, () => {
    smooth(c, [[-48 * side, -10], [-70 * side, 110], [-52 * side, 230], [-10 * side, 300], [30 * side, 280], [52 * side, 200], [50 * side, 60], [20 * side, -30]]);
    fillStroke(c, "#6f4128");
    c.strokeStyle = "#54301c"; c.lineWidth = 4;
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) {
      const x = (-38 + k * 32) * side, y = 40 + r * 52;
      c.beginPath(); c.arc(x, y, 18, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }
    // penne della punta
    for (let k = -1; k <= 1; k++) { ell(c, k * 20 * side, 292 + Math.abs(k) * -10, 16, 30, k * 0.3 * side); fillStroke(c, "#5f3720", 4); }
    if (hold) withT(c, 0, 300, -ang, 1, () => hold(c));
  });
}
// tutto Ugo: pass "body" (dietro il bancone) e "wings" (davanti)
function drawUgo(c, x, y, s, st, pass) {
  withT(c, x, y, st.lean || 0, s, () => {
    if (pass !== "wings") {
      ugoBody(c, st);
      withT(c, 0, st.headDy || 0, st.tilt || 0, 1, () => ugoHead(c, st));
    }
    if (pass !== "body" && !st.noWings) {
      const aL = st.wingL ?? -0.72, aR = st.wingR ?? 0.72;
      ugoWing(c, -215, 175, aL, -1, st.holdL);
      ugoWing(c, 215, 175, aR, 1, st.holdR);
    }
  });
}

// ================= CORNELIO =================
// origine: piedi. st = { mouth, face, look, brow, armL, armR, holdL, holdR, tilt, squash, hat, shield, belly }
const COR = { base: "#eea444", hi: "#f9cd73", sh: "#cf7d2a", line: "#9c5a1c" };
function corSeg(c, x, y, rx, ry, rot) {
  ell(c, x, y, rx, ry, rot);
  fillStroke(c, lin(c, x, y - ry, x, y + ry, [[0, COR.hi], [0.55, COR.base], [1, COR.sh]]), 5);
  // nervatura
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.ellipse(0, 0, rx * 0.62, ry * 0.72, 0, -0.5 * Math.PI, 0.5 * Math.PI); c.strokeStyle = COR.line; c.lineWidth = 3.5; c.stroke();
  c.restore();
}
function corArm(c, sx, sy, ang, side, hold) {
  withT(c, sx, sy, ang, 1, () => {
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10 * side, 40, 0, 78);
    c.lineWidth = 22; c.strokeStyle = OL; c.lineCap = "round"; c.stroke();
    c.lineWidth = 13; c.strokeStyle = COR.base; c.stroke();
    ell(c, 0, 84, 17, 17); fillStroke(c, COR.hi, 5);
    if (hold) withT(c, 0, 86, -ang, 1, () => hold(c));
  });
}
function corMouth(c, st) {
  const m = clamp(st.mouth || 0, 0, 1.2), f = st.face || "smile";
  const y = -96;
  if (m > 0.06 || f === "shout" || f === "grin" || f === "o") {
    let w = 26 + m * 10, h = 10 + m * 26;
    if (f === "grin") { w = 40; h = Math.max(h, 26); }
    if (f === "o" && m < 0.06) { w = 13; h = 16; }
    if (f === "shout") { w = 34; h = Math.max(h, 34); }
    c.beginPath();
    if (f === "o") c.ellipse(0, y + 4, w * 0.6, h * 0.6, 0, 0, TAU);
    else { c.moveTo(-w, y - 4); c.quadraticCurveTo(0, y + 2, w, y - 4); c.quadraticCurveTo(w * 0.8, y + h * 1.4, 0, y + h * 1.5); c.quadraticCurveTo(-w * 0.8, y + h * 1.4, -w, y - 4); }
    fillStroke(c, "#6b1520", 4);
    c.save(); c.clip(); ell(c, 0, y + h * 1.4, w * 0.6, h * 0.55); c.fillStyle = "#e8586a"; c.fill();
    if (f !== "o") { c.fillStyle = "#fff"; c.fillRect(-w * 0.6, y - 6, w * 1.2, 7); }
    c.restore();
  } else if (f === "worried" || f === "sad") {
    c.beginPath(); c.moveTo(-18, y + 6); c.quadraticCurveTo(0, y - 10, 18, y + 6); c.lineWidth = 5; c.strokeStyle = "#6b1520"; c.stroke();
  } else if (f === "teeth") {
    rr(c, -26, y - 10, 52, 24, 8); fillStroke(c, "#fff", 5); c.beginPath(); c.moveTo(-24, y + 2); c.lineTo(24, y + 2); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
  } else if (f === "sleepy") {
    c.beginPath(); c.moveTo(-10, y); c.lineTo(10, y); c.lineWidth = 5; c.strokeStyle = "#6b1520"; c.stroke();
  } else {
    c.beginPath(); c.moveTo(-22, y - 4); c.quadraticCurveTo(0, y + 18, 22, y - 4); c.lineWidth = 5; c.strokeStyle = "#6b1520"; c.stroke();
  }
}
function corEyes(c, st) {
  const f = st.face || "smile", lk = st.look || [0, 0];
  for (const s of [-1, 1]) {
    const x = s * 33, y = -146;
    if (f === "happy" || f === "laugh" || f === "squeeze") {
      c.beginPath();
      if (f === "squeeze") { c.moveTo(x - 16 * s, y - 12); c.lineTo(x + 6 * s, y); c.lineTo(x - 16 * s, y + 12); }
      else { c.moveTo(x - 18, y + 6); c.quadraticCurveTo(x, y - 18, x + 18, y + 6); }
      c.lineWidth = 6; c.strokeStyle = "#2a1216"; c.stroke();
      continue;
    }
    const big = f === "shock" || f === "amazed" ? 1.18 : 1;
    ell(c, x, y, 23 * big, 28 * big); fillStroke(c, "#fff", 4.5);
    const pr = (f === "shock" ? 8 : 13);
    ell(c, x + lk[0] * 8, y + lk[1] * 9 + 3, pr, pr * 1.1); fillStroke(c, "#140d10", 0);
    ell(c, x + lk[0] * 8 - 4, y + lk[1] * 9 - 3, 4.5, 4.5); fillStroke(c, "#fff", 0);
    if (f === "sleepy" || (st.lid || 0) > 0) { // palpebra
      const k = f === "sleepy" ? 0.55 : st.lid;
      c.save(); ell(c, x, y, 24 * big, 29 * big); c.clip();
      c.fillStyle = COR.base; c.fillRect(x - 30, y - 32, 60, 60 * k); c.restore();
      c.beginPath(); c.moveTo(x - 22, y - 29 + 58 * k); c.lineTo(x + 22, y - 29 + 58 * k); c.lineWidth = 4; c.strokeStyle = OL; c.stroke();
    }
  }
  // sopracciglia
  const b = st.brow ?? (f === "worried" || f === "sad" ? -1 : f === "angry" || f === "proud" ? 1 : 0);
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(s * 14, -186 + b * 7); c.lineTo(s * 50, -190 - b * 5);
    c.lineWidth = 6; c.strokeStyle = "#7a3d14"; c.stroke();
  }
}
function corHelmet(c, st) {
  // cresta
  c.save(); c.translate(0, -246);
  c.beginPath(); c.moveTo(-74, 6); c.bezierCurveTo(-78, -86, 78, -86, 74, 6); c.closePath();
  fillStroke(c, "#e0393e", 5);
  c.strokeStyle = "#a91e2b"; c.lineWidth = 4;
  for (let k = -4; k <= 4; k++) { const a = -Math.PI / 2 + k * 0.32; c.beginPath(); c.moveTo(0, 2); c.lineTo(Math.cos(a) * 66, Math.sin(a) * 62 + 4); c.stroke(); }
  rr(c, -16, -2, 32, 16, 5); fillStroke(c, "#d9a42b", 4);
  c.restore();
  // calotta
  c.beginPath(); c.moveTo(-96, -168); c.bezierCurveTo(-96, -262, 96, -262, 96, -168); c.closePath();
  fillStroke(c, lin(c, 0, -250, 0, -168, [[0, "#f2f4f8"], [0.6, "#c7ccd6"], [1, "#9aa1ad"]]), 5);
  ell(c, -40, -222, 22, 10, -0.3); fillStroke(c, "rgba(255,255,255,.7)", 0);
  rr(c, -100, -182, 200, 22, 8); fillStroke(c, "#d9a42b", 5);
  for (let k = -3; k <= 3; k++) { ell(c, k * 26, -171, 4, 4); fillStroke(c, "#8a5a12", 0); }
  // paraguance
  for (const s of [-1, 1]) { smooth(c, [[s * 74, -166], [s * 106, -166], [s * 104, -110], [s * 82, -96]]); fillStroke(c, "#b8bec9", 5); ell(c, s * 92, -150, 4, 4); fillStroke(c, "#6d7480", 0); }
  if (st.hat) { // cappello di Babbo Natale sopra l'elmo
    c.save(); c.translate(0, -262); c.rotate(-0.12);
    smooth(c, [[-70, 10], [-30, -60], [40, -110], [98, -82], [62, -50], [70, 10]]); fillStroke(c, "#d22b36", 5);
    ell(c, 102, -80, 20, 20); fillStroke(c, "#fff", 4);
    rr(c, -82, -4, 166, 30, 15); fillStroke(c, "#fff", 4);
    c.restore();
  }
}
function drawCornelio(c, x, y, s, st) {
  const sq = st.squash || 0; // >0 schiacciato
  const fat = st.belly || 0;
  withT(c, x, y, 0, s, () => {
    c.scale((1 + sq * 0.12 + fat * 0.12) * (st.spin ? Math.max(0.12, Math.abs(Math.cos(st.spin))) : 1), 1 - sq * 0.12);
    // ombra
    ell(c, 0, 4, 120 + fat * 30, 14); c.fillStyle = "rgba(60,20,40,.22)"; c.fill();
    c.rotate(st.tilt || 0);
    // mantello
    if (st.cape !== false) {
      const w = st.capeWave || 0;
      smooth(c, [[-80, -172], [-140 - w * 8, -40], [-120, -14], [0, -24 + w * 4], [120, -14], [140 + w * 8, -40], [80, -172]]);
      fillStroke(c, "#c82d38", 5);
    }
    // gambe
    for (const sd of [-1, 1]) {
      const lx = sd * 30, kick = sd === 1 ? (st.kick || 0) : 0;
      c.beginPath(); c.moveTo(lx, -46); c.lineTo(lx + sd * 6 + kick * 20, -4 - kick * 14);
      c.lineWidth = 20; c.strokeStyle = OL; c.lineCap = "round"; c.stroke(); c.lineWidth = 11; c.strokeStyle = COR.base; c.stroke();
      for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(lx - 8, -12 - k * 11); c.lineTo(lx + 10, -18 - k * 11); c.lineWidth = 4; c.strokeStyle = "#8a4b1f"; c.stroke(); }
      ell(c, lx + sd * 10 + kick * 20, -2 - kick * 14, 22, 10); fillStroke(c, "#8a4b1f", 4);
    }
    // braccio dietro (sinistro) quando c'è lo scudo
    // corpo a cornetto
    const segs = [[-182, -70, 22, 28, -1.0], [-150, -98, 36, 46, -0.75], [-100, -122, 50, 64, -0.45]];
    for (const [sx, sy, rx, ry, r] of segs) corSeg(c, sx * (1 + fat * 0.15), sy, rx, ry, r);
    for (const [sx, sy, rx, ry, r] of segs) corSeg(c, -sx * (1 + fat * 0.15), sy, rx, ry, -r);
    corSeg(c, 0, -134, 100 + fat * 30, 100 + fat * 10, 0);
    // guance
    for (const sd of [-1, 1]) { ell(c, sd * 62, -110, 18, 11); c.fillStyle = "rgba(240,110,120,.55)"; c.fill(); }
    corEyes(c, st); corMouth(c, st);
    withT(c, st.helmX || 0, st.helmY || 0, st.helmRot || 0, 1, () => corHelmet(c, st));
    // braccia
    corArm(c, -92, -122, st.armL ?? 0.5, -1, st.holdL);
    corArm(c, 92, -122, st.armR ?? -0.5, 1, st.holdR);
    if (st.shield) withT(c, -112, -100, -0.12, 1, () => {
      smooth(c, [[-46, -70], [46, -70], [42, 70], [-42, 70]]); fillStroke(c, "#c82d38", 5);
      rr(c, -36, -60, 72, 120, 10); c.lineWidth = 5; c.strokeStyle = "#d9a42b"; c.stroke();
      poly(c, [[6, -44], [-14, 4], [4, 4], [-6, 44], [16, -6], [0, -6]]); fillStroke(c, "#f4c541", 3, "#8a5a12");
    });
  });
}

// ================= ZIA MARITOZZA =================
// origine: piedi. Maritozzo dorato con la panna a chignon, mezza brioche come cappellino, stola lilla.
function drawZia(c, x, y, s, st) {
  withT(c, x, y, 0, s, () => {
    ell(c, 0, 4, 120, 14); c.fillStyle = "rgba(60,20,40,.22)"; c.fill();
    c.rotate(st.tilt || 0);
    // piedini
    for (const sd of [-1, 1]) { ell(c, sd * 36, -8, 26, 12); fillStroke(c, "#7a2d4a", 4); }
    // panna (chignon)
    const pts = [];
    for (let k = 0; k <= 10; k++) { const a = Math.PI + (k / 10) * Math.PI; pts.push([Math.cos(a) * 118, -226 + Math.sin(a) * 92 + (k % 2 ? -10 : 8)]); }
    smooth(c, [[-112, -200], ...pts, [112, -200]]); fillStroke(c, lin(c, 0, -330, 0, -200, [[0, "#ffffff"], [1, "#f1e6d4"]]), 5);
    c.strokeStyle = "#e2d2b8"; c.lineWidth = 4;
    for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(k * 40, -260 + Math.abs(k) * 12, 18, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }
    // mezza brioche come cappellino
    withT(c, 26, -322, 0.22, 1, () => {
      c.beginPath(); c.ellipse(0, 0, 86, 46, 0, Math.PI, 0); c.closePath();
      fillStroke(c, lin(c, 0, -46, 0, 0, [[0, "#f0b15a"], [1, "#b8651f"]]), 5);
      ell(c, -24, -26, 24, 8, -0.2); c.fillStyle = "rgba(255,240,210,.55)"; c.fill();
      c.fillStyle = "#fff"; const r = rng(7); for (let k = 0; k < 26; k++) { ell(c, (r() - 0.5) * 140, -r() * 36, 2.4, 2.4); c.fill(); }
    });
    if (st.pin !== false) { ell(c, -80, -276, 9, 9); fillStroke(c, "#e9b93a", 3); }
    // brioche (corpo)
    ell(c, 0, -130, 130, 126); fillStroke(c, lin(c, 0, -256, 0, -6, [[0, "#f2b35c"], [0.5, "#d98a36"], [1, "#a85a1c"]]), 5);
    smooth(c, [[-92, -216], [-40, -238], [20, -236], [-20, -224], [-80, -200]]); c.fillStyle = "rgba(255,238,200,.5)"; c.fill();
    // stola lilla a tracolla (dalla spalla sinistra al fianco destro)
    smooth(c, [[-128, -112], [-100, -136], [-40, -110], [40, -70], [118, -44], [126, -14], [96, -6], [20, -30], [-70, -62], [-124, -80]]);
    fillStroke(c, lin(c, -100, -130, 100, -10, [[0, "#b892ff"], [1, "#7a4fd0"]]), 5);
    c.strokeStyle = "#5f38a8"; c.lineWidth = 4;
    for (const [a, b, d] of [[-92, -112, 0], [-20, -86, 0], [50, -56, 0]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 30, b + 6, a + 50, b + 34); c.stroke(); }
    // frange in fondo
    for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(96 + k * 6, -10 + k * -8); c.lineTo(100 + k * 6, 12 + k * -8); c.lineWidth = 4; c.strokeStyle = "#7a4fd0"; c.stroke(); }
    ell(c, -104, -120, 15, 15); fillStroke(c, "#e9b93a", 4); ell(c, -104, -120, 5, 5); fillStroke(c, "#c2304a", 0);
    if (st.apron) {
      smooth(c, [[-74, -70], [74, -70], [88, -12], [-88, -12]]); fillStroke(c, "#fffaf3", 4);
      c.fillStyle = "rgba(210,190,160,.6)"; const r = rng(3); for (let k = 0; k < 14; k++) { ell(c, (r() - 0.5) * 140, -64 + r() * 46, 4 + r() * 6, 3); c.fill(); }
    }
    // viso
    const f = st.face || "smile", lk = st.look || [0, 0];
    for (const sd of [-1, 1]) {
      const ex = sd * 40, ey = -182;
      if (f === "happy" || f === "laugh") {
        c.beginPath(); c.moveTo(ex - 16, ey + 4); c.quadraticCurveTo(ex, ey - 14, ex + 16, ey + 4); c.lineWidth = 6; c.strokeStyle = "#2a1216"; c.stroke();
      } else {
        ell(c, ex, ey, 20, 23); fillStroke(c, "#fff", 4.5);
        ell(c, ex + lk[0] * 7, ey + lk[1] * 7 + 3, 11, 12); fillStroke(c, "#2b1a14", 0);
        ell(c, ex + lk[0] * 7 - 3, ey + lk[1] * 7 - 1, 3.5, 3.5); fillStroke(c, "#fff", 0);
        if (f === "stern" || (st.lid || 0) > 0) { c.save(); ell(c, ex, ey, 21, 24); c.clip(); c.fillStyle = "#e09a46"; c.fillRect(ex - 24, ey - 26, 48, 22 * (st.lid || 0.5)); c.restore(); }
      }
      // ciglia
      for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(ex + sd * (10 + k * 7), ey - 20 + k * 3); c.lineTo(ex + sd * (16 + k * 9), ey - 30 + k * 4); c.lineWidth = 3.5; c.strokeStyle = "#2a1216"; c.stroke(); }
      const b = st.brow ?? (f === "stern" ? 1 : 0);
      c.beginPath(); c.moveTo(ex - 16, ey - 38 - (sd === -1 ? -b * 6 : b * 2)); c.quadraticCurveTo(ex, ey - 46, ex + 16, ey - 38 - (sd === 1 ? -b * 6 : b * 2)); c.lineWidth = 5; c.strokeStyle = "#6b3417"; c.stroke();
      ell(c, sd * 74, -150, 20, 12); c.fillStyle = "rgba(235,100,120,.5)"; c.fill();
    }
    // bocca col rossetto
    const m = clamp(st.mouth || 0, 0, 1.2), my = -142;
    if (m > 0.06) {
      const w = 22 + m * 6, h = 8 + m * 20;
      c.beginPath(); c.moveTo(-w, my); c.quadraticCurveTo(0, my - 6, w, my); c.quadraticCurveTo(w * 0.7, my + h * 1.4, 0, my + h * 1.5); c.quadraticCurveTo(-w * 0.7, my + h * 1.4, -w, my);
      fillStroke(c, "#6b1520", 5, "#c2304a");
      c.save(); c.clip(); ell(c, 0, my + h * 1.4, w * 0.6, h * 0.5); c.fillStyle = "#e8586a"; c.fill(); c.restore();
    } else if (f === "stern") {
      c.beginPath(); c.moveTo(-16, my + 4); c.lineTo(16, my + 4); c.lineWidth = 7; c.strokeStyle = "#c2304a"; c.stroke();
    } else {
      c.beginPath(); c.moveTo(-20, my); c.quadraticCurveTo(0, my + 16, 20, my); c.lineWidth = 7; c.strokeStyle = "#c2304a"; c.stroke();
    }
    // braccia
    for (const sd of [-1, 1]) {
      const ang = sd === -1 ? (st.armL ?? 0.45) : (st.armR ?? -0.45), hold = sd === -1 ? st.holdL : st.holdR;
      withT(c, sd * 122, -112, ang, 1, () => {
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10 * sd, 36, 0, 70);
        c.lineWidth = 22; c.strokeStyle = OL; c.lineCap = "round"; c.stroke(); c.lineWidth = 13; c.strokeStyle = "#d98a36"; c.stroke();
        ell(c, 0, 76, 16, 16); fillStroke(c, "#e9a04a", 5);
        if (hold) withT(c, 0, 78, -ang, 1, () => hold(c));
      });
    }
  });
}
