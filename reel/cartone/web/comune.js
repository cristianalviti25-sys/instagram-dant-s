// Aiuti comuni per le storie: stati di base dei personaggi (respiro, ciglia, labiale, sguardi) e inserti.
"use strict";
function ugoState(t, o = {}) {
  const m = mouthOf("ugo", t), id = idle(t, 1, 0.8);
  const base = o.lid ?? 0.42, b = blink(t, 2);
  const talk = speaking("ugo", t);
  return Object.assign({
    lid: clamp(base + b * (1 - base)), mouth: m, brow: 0.25 + (talk ? Math.sin(t * 3.1) * 0.15 : 0),
    look: speaking("cornelio", t) ? [0.6, 0.35] : speaking("zia", t) ? [-0.6, 0.4] : [0.1 * Math.sin(t * 0.4), 0.15],
    tilt: id.sway + (talk ? m * 0.03 * Math.sin(t * 7) : 0), headDy: id.bob * 0.6 - m * 6,
  }, o);
}
function corState(t, o = {}) {
  const m = mouthOf("cornelio", t), talk = speaking("cornelio", t);
  return Object.assign({
    mouth: m, face: "smile", look: speaking("ugo", t) ? [-0.7, -0.5] : speaking("zia", t) ? [-0.8, 0] : [0, 0],
    tilt: idle(t, 4).sway * 1.5 + (talk ? Math.sin(t * 9) * m * 0.05 : 0), squash: talk ? m * 0.12 : Math.max(0, Math.sin(t * 2.4)) * 0.04,
    armL: 0.5 + Math.sin(t * 2.1) * 0.06, armR: -0.5 - Math.sin(t * 2.3) * 0.06, capeWave: Math.sin(t * 3),
  }, o);
}
function ziaState(t, o = {}) {
  const m = mouthOf("zia", t), talk = speaking("zia", t);
  return Object.assign({
    mouth: m, face: "smile", look: speaking("cornelio", t) ? [0.8, 0] : speaking("ugo", t) ? [0.4, -0.6] : [0, 0],
    tilt: idle(t, 6).sway + (talk ? Math.sin(t * 6) * m * 0.03 : 0), armL: 0.45 + Math.sin(t * 1.8) * 0.05, armR: -0.45 - Math.sin(t * 2) * 0.05,
  }, o);
}
// salto/entrata: posizione x da a->b tra t0 e t1 con saltelli
function hop(t, t0, t1, a, b, h = 40) { const k = clamp((t - t0) / (t1 - t0)); return { x: lerp(a, b, E.out(k)), dy: -Math.abs(Math.sin(k * Math.PI * 3)) * h * (1 - k) }; }
// fondo degli inserti: tinta scura con luce rosa
function insertBg(c, tint = "#1c1119") {
  c.fillStyle = lin(c, 0, 0, 0, H, [[0, tint], [1, "#0b0810"]]); c.fillRect(0, 0, W, H);
  c.fillStyle = rad(c, W / 2, H * 0.55, 50, H * 0.6, [[0, "rgba(255,77,184,.18)"], [1, "rgba(255,77,184,0)"]]); c.fillRect(0, 0, W, H);
}
function benchTop(c) { // piano del bancone visto in macro
  c.fillStyle = lin(c, 0, 1300, 0, H, [[0, "#f6efec"], [1, "#d9cdca"]]); c.fillRect(0, 1300, W, H - 1300);
  c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(0, 1300, W, 8);
}
// zoom dell'inserto attorno a un punto
function insertZoom(c, lt, z0, z1, dur, cx = W / 2, cy = H / 2) { const z = lerp(z0, z1, E.ss(clamp(lt / dur))); c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy); }
// timer al neon
function neonTimer(c, x, y, s, secs) {
  withT(c, x, y, 0, s, () => {
    rr(c, -150, -70, 300, 140, 26); fillStroke(c, "#140a12", 6, "#ff8fd0");
    glowText(c, String(Math.floor(secs)).padStart(2, "0"), -22, 6, "400 96px 'Tilt Neon'", "#bff6ff", "#45e6ff", 22);
    glowText(c, "s", 80, 26, "400 50px 'Tilt Neon'", "#bff6ff", "#45e6ff", 12);
  });
}
