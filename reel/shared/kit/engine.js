// The 3D stage of the Dantès reels, shared by every reel made with the kit (from lezione-01):
// the night counter, the espresso machine, Ugo the owl barista, Cornelio the croissant legionary,
// their props and the new characters, particles and the camera.
// A reel's scene.js calls start({ world, build(k), frame(t, k), probe(k) }).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const DATA = window.DATA;
const W = 1080,
  H = 1920;
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x0b0810, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0810);
const camera = new THREE.PerspectiveCamera(32, W / H, 0.02, 40);

// ---------- time helpers ----------
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;
const E = {
  lin: (x) => x,
  out: (x) => 1 - Math.pow(1 - x, 3),
  in: (x) => x * x * x,
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  sine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  back: (x) => {
    const c1 = 1.9,
      c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  },
  el: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  hold: () => 0,
};
// keyframes: [[t, value, ease]] (ease shapes the segment that ends on that key); t can be an at() spec
const tt = (x) => (typeof x === "number" ? x : window.at(x));
function T(t, keys) {
  const k0 = tt(keys[0][0]);
  if (t <= k0) return keys[0][1];
  let pt = k0;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i],
      p = keys[i - 1];
    const kt = tt(k[0]);
    if (t <= kt) {
      const f = E[k[2] || "io"]((t - pt) / Math.max(1e-6, kt - pt));
      return p[1] + (k[1] - p[1]) * f;
    }
    pt = kt;
  }
  return keys[keys.length - 1][1];
}
function V(t, keys) {
  const out = [0, 0, 0];
  for (let c = 0; c < 3; c++) out[c] = T(t, keys.map((k) => [k[0], k[1][c], k[2]]));
  return out;
}
const win = (t, a, b) => t >= tt(a) && t < tt(b);
const ramp = (t, a, b, ease = "io") => {
  const A = tt(a),
    B = tt(b);
  return E[ease](clamp01((t - A) / Math.max(1e-6, B - A)));
};
const bump = (t, a, d) => {
  const A = tt(a);
  return t < A || t > A + d ? 0 : Math.sin((Math.PI * (t - A)) / d);
};
const hash = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453;
  return s - Math.floor(s);
};
let seed = 20261214;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const setSeed = (s) => (seed = s);

// ---------- voice helpers ----------
function mouth(who, t) {
  const a = DATA.mouth && DATA.mouth[who];
  if (!a) return 0;
  const f = t * DATA.fps;
  const i = Math.floor(f);
  if (i < 0 || i >= a.length - 1) return 0;
  return lerp(a[i], a[i + 1], f - i) / 99;
}
// 1 normally, a quick dip to 0 now and then (a blink); phase keeps the characters out of step
function blink(t, phase = 0, extra = []) {
  let v = 1;
  const period = 3.1 + phase * 0.37;
  const k = Math.floor((t + phase) / period);
  const b = k * period - phase + 0.6 + 1.2 * hash(k, 7 + phase);
  v = Math.min(v, 1 - bump(t, b, 0.16));
  for (const e of extra) v = Math.min(v, 1 - bump(t, e, 0.16));
  return v;
}
// a small nod while speaking, following the voice
function talkNod(who, t) {
  return 0.05 * mouth(who, t) * Math.sin(t * 7.3);
}

// ---------- textures ----------
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.userData = { canvas: c, ctx: g };
  return tex;
}
// redraw a canvas texture in place
function redraw(tex, draw) {
  const c = tex.userData.canvas;
  const g = tex.userData.ctx;
  g.save();
  g.clearRect(0, 0, c.width, c.height);
  draw(g, c.width, c.height);
  g.restore();
  tex.needsUpdate = true;
}
const softDot = canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.35, "rgba(255,255,255,0.55)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
});
const hardDot = canvasTex(64, 64, (g) => {
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(32, 32, 26, 0, TAU);
  g.fill();
});
const starTex = canvasTex(128, 128, (g) => {
  g.translate(64, 64);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 22);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(-64, -64, 128, 128);
  g.fillStyle = "#fff";
  for (let k = 0; k < 4; k++) {
    g.rotate(Math.PI / 2);
    g.beginPath();
    g.moveTo(0, -60);
    g.quadraticCurveTo(5, -8, 0, 0);
    g.quadraticCurveTo(-5, -8, 0, -60);
    g.fill();
  }
});
const heartTex = canvasTex(128, 128, (g) => {
  g.translate(64, 70);
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(0, 44);
  g.bezierCurveTo(-20, 30, -58, 8, -54, -20);
  g.bezierCurveTo(-50, -46, -16, -52, 0, -26);
  g.bezierCurveTo(16, -52, 50, -46, 54, -20);
  g.bezierCurveTo(58, 8, 20, 30, 0, 44);
  g.fill();
});
const ringTex = canvasTex(256, 256, (g) => {
  g.strokeStyle = "#fff";
  g.lineWidth = 14;
  g.shadowColor = "#fff";
  g.shadowBlur = 18;
  g.beginPath();
  g.arc(128, 128, 96, 0, TAU);
  g.stroke();
});
const dropTex = canvasTex(64, 96, (g) => {
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(32, 4);
  g.bezierCurveTo(44, 30, 58, 50, 58, 64);
  g.arc(32, 64, 26, 0, Math.PI);
  g.bezierCurveTo(6, 50, 20, 30, 32, 4);
  g.fill();
});

// the back wall: night, neon signs and string lights, already out of focus (shallow depth of field)
const WALL = { w: 6.4, h: 4.8, cy: 1.2, z: -2.3 };
function wallTexture(opts = {}) {
  const PX = 2048 / WALL.w;
  const X = (x) => (x + WALL.w / 2) * PX;
  const Y = (y) => (WALL.cy + WALL.h / 2 - y) * PX;
  return canvasTex(2048, 1536, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1b1324");
    bg.addColorStop(0.55, "#251a31");
    bg.addColorStop(1, "#140e1b");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.18;
    for (let i = 0; i < 26; i++) {
      const x = i * (w / 26);
      g.fillStyle = i % 2 ? "#2d2138" : "#21182b";
      g.fillRect(x, Y(0.95), w / 26, h);
    }
    g.globalAlpha = 1;
    const pool = (x, y, r, col, a) => {
      const gr = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r * PX);
      gr.addColorStop(0, col.replace("A", a));
      gr.addColorStop(1, col.replace("A", 0));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    };
    pool(-0.7, 1.3, 1.0, "rgba(255,181,71,A)", 0.16);
    pool(0.8, 1.1, 1.1, "rgba(167,123,255,A)", 0.13);
    pool(0.0, 0.4, 1.4, "rgba(255,77,184,A)", 0.1);
    const neon = (col, glow, width, path) => {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.lineCap = "round";
      g.lineJoin = "round";
      g.filter = "blur(26px)";
      g.strokeStyle = glow;
      g.lineWidth = width * 4.2;
      path();
      g.stroke();
      g.filter = "blur(9px)";
      g.lineWidth = width * 1.8;
      path();
      g.stroke();
      g.filter = "blur(3px)";
      g.strokeStyle = col;
      g.lineWidth = width;
      path();
      g.stroke();
      g.restore();
    };
    neon("#ffd1ec", "rgba(255,77,184,0.9)", 9, () => {
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const x = -1.7 + (3.4 * i) / 120;
        const y = 1.62 + 0.07 * Math.sin(x * 6.2);
        if (i) g.lineTo(X(x), Y(y));
        else g.moveTo(X(x), Y(y));
      }
    });
    neon("#d6fbff", "rgba(69,230,255,0.9)", 8, () => {
      g.beginPath();
      g.arc(X(0.62), Y(1.12), 0.2 * PX, Math.PI * 0.32, Math.PI * 1.68);
      g.arc(X(0.71), Y(1.16), 0.16 * PX, Math.PI * 1.55, Math.PI * 0.45, true);
    });
    for (const [sx, sy, s] of [
      [0.95, 1.33, 0.05],
      [1.02, 0.98, 0.035],
      [0.36, 1.38, 0.03],
    ]) {
      neon("#d6fbff", "rgba(69,230,255,0.9)", 5, () => {
        g.beginPath();
        g.moveTo(X(sx), Y(sy + s));
        g.lineTo(X(sx), Y(sy - s));
        g.moveTo(X(sx - s), Y(sy));
        g.lineTo(X(sx + s), Y(sy));
      });
    }
    neon("#ffd1ec", "rgba(255,77,184,0.9)", 8, () => {
      g.beginPath();
      const cx = -0.78,
        cy = 0.62;
      g.moveTo(X(cx - 0.17), Y(cy + 0.1));
      g.lineTo(X(cx + 0.17), Y(cy + 0.1));
      g.quadraticCurveTo(X(cx + 0.16), Y(cy - 0.12), X(cx), Y(cy - 0.13));
      g.quadraticCurveTo(X(cx - 0.16), Y(cy - 0.12), X(cx - 0.17), Y(cy + 0.1));
      g.moveTo(X(cx + 0.16), Y(cy + 0.05));
      g.arc(X(cx + 0.2), Y(cy + 0.0), 0.055 * PX, -Math.PI * 0.6, Math.PI * 0.6);
      for (let k = -1; k <= 1; k++) {
        g.moveTo(X(cx + k * 0.07), Y(cy + 0.15));
        g.bezierCurveTo(X(cx + k * 0.07 - 0.04), Y(cy + 0.22), X(cx + k * 0.07 + 0.04), Y(cy + 0.26), X(cx + k * 0.07), Y(cy + 0.33));
      }
    });
    g.save();
    g.font = `${Math.round(0.34 * PX)}px "Tilt Neon"`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.globalCompositeOperation = "lighter";
    g.filter = "blur(24px)";
    g.fillStyle = "rgba(69,230,255,0.9)";
    g.fillText("H24", X(0.78), Y(0.55));
    g.filter = "blur(8px)";
    g.fillText("H24", X(0.78), Y(0.55));
    g.filter = "blur(2.5px)";
    g.fillStyle = "#e4fdff";
    g.fillText("H24", X(0.78), Y(0.55));
    g.restore();
    if (opts.clock !== false) {
      // the clock (3 o'clock unless the reel says otherwise)
      const [hh, mm] = opts.clock || [3, 0];
      g.save();
      g.filter = "blur(3px)";
      const kx = X(-0.42),
        ky = Y(1.12),
        kr = 0.17 * PX;
      g.fillStyle = "#f6ead8";
      g.beginPath();
      g.arc(kx, ky, kr, 0, TAU);
      g.fill();
      g.lineWidth = 0.025 * PX;
      g.strokeStyle = "#3a302e";
      g.stroke();
      g.fillStyle = "#3a302e";
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        g.beginPath();
        g.arc(kx + Math.sin(a) * kr * 0.8, ky - Math.cos(a) * kr * 0.8, 0.012 * PX, 0, TAU);
        g.fill();
      }
      g.lineCap = "round";
      g.lineWidth = 0.022 * PX;
      const am = (mm / 60) * TAU,
        ah = ((hh % 12) / 12 + mm / 720) * TAU;
      g.beginPath();
      g.moveTo(kx, ky);
      g.lineTo(kx + Math.sin(am) * kr * 0.72, ky - Math.cos(am) * kr * 0.72);
      g.moveTo(kx, ky);
      g.lineTo(kx + Math.sin(ah) * kr * 0.5, ky - Math.cos(ah) * kr * 0.5);
      g.stroke();
      g.restore();
    }
    g.save();
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 30; i++) {
      const u = i / 29;
      const x = -1.8 + 3.6 * u;
      const y = 2.0 - 0.3 * Math.sin(Math.PI * u) - 0.04 * Math.sin(u * 37);
      const r = (0.05 + 0.02 * hash(i, 3)) * PX;
      const gr = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r);
      gr.addColorStop(0, "rgba(255,226,170,0.95)");
      gr.addColorStop(0.55, "rgba(255,181,71,0.55)");
      gr.addColorStop(1, "rgba(255,181,71,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(X(x), Y(y), r, 0, TAU);
      g.fill();
    }
    g.restore();
    g.save();
    g.filter = "blur(5px)";
    g.fillStyle = "#3b2a22";
    g.fillRect(X(-1.4), Y(0.36), 0.9 * PX, 0.035 * PX);
    for (let i = 0; i < 5; i++) {
      const x = -1.32 + i * 0.17;
      g.fillStyle = i % 2 ? "#f3a6d3" : "#fff6ec";
      g.beginPath();
      g.ellipse(X(x), Y(0.43), 0.055 * PX, 0.07 * PX, 0, 0, TAU);
      g.fill();
    }
    g.restore();
    if (opts.paint) opts.paint(g, X, Y, PX, neon);
  });
}
function woodTexture() {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = "#6b4026";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const y = hash(i, 1) * h;
      const a = 0.05 + 0.1 * hash(i, 2);
      g.strokeStyle = hash(i, 4) > 0.5 ? `rgba(40,20,10,${a})` : `rgba(160,100,60,${a})`;
      g.lineWidth = 1 + 4 * hash(i, 5);
      g.beginPath();
      for (let x = 0; x <= w; x += 32) {
        const yy = y + 6 * Math.sin(x * 0.01 + i) + 3 * Math.sin(x * 0.037 + i * 2);
        if (x) g.lineTo(x, yy);
        else g.moveTo(x, yy);
      }
      g.stroke();
    }
  });
}
function panelTexture() {
  return canvasTex(1024, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#2b1f35");
    bg.addColorStop(1, "#140e1a");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      const x = (i + 0.5) * (w / 18);
      g.fillStyle = "rgba(0,0,0,0.35)";
      g.fillRect(x - 3, 0, 6, h);
      g.fillStyle = "rgba(255,255,255,0.05)";
      g.fillRect(x + 3, 0, 3, h);
    }
  });
}
function chevronTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#f6e2c4";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(150,100,60,0.55)";
    g.lineWidth = 7;
    g.lineCap = "round";
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const x = c * 44 + (r % 2) * 22 + 10,
          y = r * 44 + 22;
        g.beginPath();
        g.moveTo(x - 10, y - 6);
        g.lineTo(x, y + 4);
        g.lineTo(x + 10, y - 6);
        g.stroke();
      }
    }
  });
}
function cremaTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    const r = g.createRadialGradient(256, 256, 30, 256, 256, 256);
    r.addColorStop(0, "#c98a4b");
    r.addColorStop(0.7, "#a3622f");
    r.addColorStop(1, "#5e3417");
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.25;
    for (let i = 0; i < 260; i++) {
      g.fillStyle = hash(i, 9) > 0.5 ? "#e0ad74" : "#6c3c1c";
      g.beginPath();
      g.arc(hash(i, 1) * w, hash(i, 2) * h, 2 + 6 * hash(i, 3), 0, TAU);
      g.fill();
    }
    // tiger stripes of a good crema
    g.globalAlpha = 0.18;
    g.strokeStyle = "#f1c08a";
    g.lineWidth = 10;
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.arc(256 + 40 * Math.sin(i), 256 + 30 * Math.cos(i * 1.7), 60 + i * 20, i, i + 1.6);
      g.stroke();
    }
  });
}
function artTexture(kind) {
  return canvasTex(512, 512, (g) => {
    g.translate(256, 256);
    g.fillStyle = "#fffaf0";
    g.shadowColor = "rgba(255,250,240,0.9)";
    g.shadowBlur = 14;
    if (kind === "heart") {
      g.beginPath();
      g.moveTo(0, 150);
      g.bezierCurveTo(-60, 100, -175, 30, -165, -60);
      g.bezierCurveTo(-155, -140, -50, -160, 0, -80);
      g.bezierCurveTo(50, -160, 155, -140, 165, -60);
      g.bezierCurveTo(175, 30, 60, 100, 0, 150);
      g.fill();
      g.shadowBlur = 0;
      g.strokeStyle = "rgba(160,95,45,0.75)";
      g.lineWidth = 10;
      g.beginPath();
      g.moveTo(0, -95);
      g.lineTo(0, 120);
      g.stroke();
    } else if (kind === "dot") {
      // a macchiato: a small spot of foam
      g.beginPath();
      g.arc(0, 0, 120, 0, TAU);
      g.fill();
    } else if (kind === "cap") {
      // cappuccino foam with a brown ring at the edge
      g.beginPath();
      g.arc(0, 0, 215, 0, TAU);
      g.fill();
      g.shadowBlur = 0;
      g.fillStyle = "rgba(190,130,80,0.35)";
      g.beginPath();
      g.arc(0, 0, 240, 0, TAU);
      g.arc(0, 0, 205, 0, TAU, true);
      g.fill();
    }
  });
}
function speckleTexture(base, dots, n = 900, rmax = 3) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      g.fillStyle = dots[i % dots.length];
      g.globalAlpha = 0.5 + 0.5 * hash(i, 4);
      g.beginPath();
      g.arc(hash(i, 1) * w, hash(i, 2) * h, 0.8 + rmax * hash(i, 3), 0, TAU);
      g.fill();
    }
  });
}
// text on a canvas (signs, receipts, chalkboards)
function textTexture(w, h, draw) {
  return canvasTex(w, h, draw);
}

// ---------- materials ----------
const std = (color, roughness = 0.7, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...o });
const phys = (color, roughness = 0.4, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, ...o });
const glowMat = (color, intensity = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: false });
const glassMat = (opacity = 0.2) => phys(0xffffff, 0.04, { transparent: true, opacity, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
const M = {};

// ---------- geometry helpers ----------
const sph = (r, ws = 40, hs = 28) => new THREE.SphereGeometry(r, ws, hs);
function mesh(geo, mat, parent, pos = [0, 0, 0], scale = null, rot = null, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  if (scale) m.scale.set(scale[0], scale[1], scale[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = cast;
  m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
function group(parent, pos = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  if (parent) parent.add(g);
  return g;
}
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const wpos = (obj) => {
  obj.updateMatrixWorld(true);
  return obj.getWorldPosition(new THREE.Vector3());
};
// a cylinder from a to b (streams of coffee or milk)
function stretch(m, a, b) {
  const len = a.distanceTo(b);
  m.visible = len > 1e-4;
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.scale.set(1, Math.max(1e-4, len), 1);
  m.lookAt(b);
  m.rotateX(Math.PI / 2);
}

// ---------- the world ----------
let wall, counter;
const DEF_MACHINE = [-0.45, 0, -0.62];

function buildMaterials() {
  Object.assign(M, {
    feather: std(0x8b5a3a, 0.88),
    featherDark: std(0x6a4128, 0.9),
    cream: std(0xffffff, 0.85, { map: chevronTexture() }),
    face: std(0xf3d7ae, 0.8),
    white: phys(0xffffff, 0.12, { clearcoat: 0.8 }),
    iris: std(0xffb547, 0.3, { emissive: 0x6a3a00, emissiveIntensity: 0.35 }),
    pupil: std(0x120a0a, 0.25),
    hi: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    beak: std(0xf28a2a, 0.45),
    bow: std(0xff4db8, 0.38, { emissive: 0xff4db8, emissiveIntensity: 0.3 }),
    apron: std(0x2b2236, 0.85, { side: THREE.DoubleSide }),
    croissant: phys(0xe9a443, 0.42, { clearcoat: 0.45, clearcoatRoughness: 0.4 }),
    croissantDark: phys(0xc0712d, 0.48, { clearcoat: 0.35, clearcoatRoughness: 0.45 }),
    sugar: std(0xffffff, 0.95, { map: speckleTexture("#f4f1ec", ["#ffffff", "#e8e2d8", "#fffdf6"], 1400, 2.5) }),
    mouth: std(0x4a1418, 0.6),
    tongue: std(0xff7a9c, 0.6),
    blush: new THREE.MeshBasicMaterial({ color: 0xff6fae, transparent: true, opacity: 0.45, depthWrite: false }),
    helmet: std(0xe0b44e, 0.26, { metalness: 0.85 }),
    crest: std(0xe2343e, 0.8),
    steel: std(0xe4e8ee, 0.17, { metalness: 1 }),
    steelDark: std(0x9aa2ad, 0.3, { metalness: 1 }),
    black: std(0x18141c, 0.45),
    milk: phys(0xfffaf2, 0.3, { clearcoat: 0.4 }),
    foam: std(0xfffdf7, 0.55),
    ceramic: phys(0xffffff, 0.12, { clearcoat: 1, clearcoatRoughness: 0.1 }),
    wood: phys(0xffffff, 0.42, { map: woodTexture(), clearcoat: 0.55, clearcoatRoughness: 0.25 }),
    panel: std(0xffffff, 0.7, { map: panelTexture() }),
    machineBody: std(0x2c2238, 0.35, { metalness: 0.45 }),
    pinkGlow: glowMat(0xff4db8, 2.2),
    cyanGlow: glowMat(0x45e6ff, 2.0),
    goldGlow: glowMat(0xffb547, 2.0),
    gauge: std(0xfff6ec, 0.4),
    red: std(0xe0343c, 0.5),
    crema: std(0xffffff, 0.35, { map: cremaTexture() }),
    water: phys(0x9b6a3c, 0.08, { clearcoat: 1 }),
    coffee: phys(0x3a1d0c, 0.12, { clearcoat: 1 }),
    coffeeLight: std(0xb9844f, 0.5),
    stream: phys(0x4a2410, 0.1, { clearcoat: 1 }),
    grounds: std(0x3b2414, 0.95),
    lens: phys(0x1a1a24, 0.05, { clearcoat: 1, transparent: true, opacity: 0.85 }),
    frame: std(0x2a1a1a, 0.4),
    gold: std(0xffc94a, 0.25, { metalness: 0.9 }),
    paper: std(0xfffaf0, 0.9),
  });
}

function buildWorld(opts = {}) {
  buildMaterials();
  scene.add(new THREE.HemisphereLight(0xffe7cc, 0x3a2149, 1.15));
  const key = new THREE.DirectionalLight(0xfff0de, 2.4);
  key.position.set(-1.1, 2.4, 2.1);
  key.target.position.set(0, 0.1, -0.1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.5, far: 6 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.015;
  scene.add(key, key.target);
  const rimP = new THREE.DirectionalLight(0xff4db8, 2.1);
  rimP.position.set(-2.4, 1.6, -2.6);
  const rimC = new THREE.DirectionalLight(0x45e6ff, 1.8);
  rimC.position.set(2.6, 1.4, -2.4);
  const fill = new THREE.DirectionalLight(0xb9a6ff, 0.45);
  fill.position.set(1.8, 0.8, 2.0);
  scene.add(rimP, rimC, fill);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  K.lights = { key, rimP, rimC, fill };

  wall = mesh(new THREE.PlaneGeometry(WALL.w, WALL.h), new THREE.MeshBasicMaterial({ map: wallTexture(opts.wall || {}), toneMapped: false }), scene, [0, WALL.cy, WALL.z], null, null, false);
  wall.material.color.setScalar(0.92);

  counter = group(scene);
  mesh(new RoundedBoxGeometry(4.4, 0.07, 1.7, 3, 0.02), M.wood, counter, [0, -0.035, -0.05], null, null, false).receiveShadow = true;
  mesh(new THREE.BoxGeometry(4.4, 1.4, 0.06), M.panel, counter, [0, -0.77, 0.8], null, null, false);
  mesh(new THREE.BoxGeometry(4.4, 0.016, 0.02), M.pinkGlow, counter, [0, -0.09, 0.835], null, null, false);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xff4db8, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(4.4, 0.16, 1);
  halo.position.set(0, -0.09, 0.85);
  counter.add(halo);

  K.wall = wall;
  K.counter = counter;
  K.machine = opts.machine === false ? null : buildMachine(opts.machine || DEF_MACHINE);
  K.ugo = buildUgo();
  K.cor = buildCornelio();
  K.parts = buildParticles(220, softDot);
  K.sparks = buildParticles(60, starTex);
  K.hearts = buildParticles(24, heartTex);
  K.drops = buildParticles(60, dropTex);
  K.dots = buildParticles(260, hardDot);
}

// ---------- espresso machine ----------
function buildMachine(at) {
  const g = group(scene, at);
  mesh(new RoundedBoxGeometry(0.8, 0.46, 0.5, 4, 0.05), M.machineBody, g, [0, 0.27, 0]);
  for (const x of [-0.33, 0.33]) mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.04, 16), M.black, g, [x, 0.02, 0.18]);
  mesh(new RoundedBoxGeometry(0.72, 0.17, 0.02, 2, 0.008), M.steel, g, [0, 0.39, 0.255]);
  mesh(new THREE.BoxGeometry(0.8, 0.012, 0.012), M.pinkGlow, g, [0, 0.505, 0.252], null, null, false);
  mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.07, 32), M.steel, g, [0.05, 0.29, 0.29]);
  const pf = group(g, [0.05, 0.24, 0.3]);
  mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.04, 32), M.steelDark, pf, [0, 0, 0]);
  const handle = mesh(new THREE.CapsuleGeometry(0.014, 0.13, 6, 12), M.black, pf, [0.07, 0, 0.09], null, [Math.PI / 2, 0, -0.75]);
  handle.rotation.order = "YXZ";
  mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.025, 12), M.steelDark, pf, [0, -0.03, 0]);
  mesh(new RoundedBoxGeometry(0.62, 0.035, 0.2, 2, 0.008), M.steel, g, [0, 0.06, 0.32]);
  mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.012, 32), M.gauge, g, [-0.24, 0.39, 0.268], null, [Math.PI / 2, 0, 0]);
  mesh(new THREE.TorusGeometry(0.048, 0.007, 10, 40), M.steel, g, [-0.24, 0.39, 0.274]);
  mesh(new THREE.BoxGeometry(0.004, 0.036, 0.003), M.red, g, [-0.232, 0.4, 0.276], null, [0, 0, -0.6]);
  const topCups = [];
  for (const [x, z] of [
    [-0.22, 0.04],
    [-0.06, -0.06],
    [0.16, 0.05],
  ])
    topCups.push(mesh(new THREE.CylinderGeometry(0.045, 0.034, 0.06, 24), M.ceramic, g, [x, 0.53, z]));
  mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.04, 20), M.black, g, [0.36, 0.46, 0.16], null, [0, 0, Math.PI / 2]);
  mesh(new THREE.SphereGeometry(0.018, 16, 12), M.pinkGlow, g, [0.39, 0.46, 0.16], null, null, false);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.38, 0.4, 0.17), new THREE.Vector3(0.45, 0.38, 0.2), new THREE.Vector3(0.49, 0.31, 0.25), new THREE.Vector3(0.5, 0.23, 0.29), new THREE.Vector3(0.5, 0.19, 0.3)]);
  mesh(new THREE.TubeGeometry(curve, 40, 0.011, 12, false), M.steel, g);
  const tip = mesh(new THREE.SphereGeometry(0.013, 12, 10), M.steel, g, [0.5, 0.19, 0.3]);
  // the brew button, with a glowing ring
  const button = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 24), M.red, g, [0.24, 0.39, 0.27], null, [Math.PI / 2, 0, 0]);
  mesh(new THREE.TorusGeometry(0.026, 0.004, 8, 30), M.cyanGlow, g, [0.24, 0.39, 0.268], null, null, false);
  g.updateMatrixWorld(true);
  g.userData = {
    pf,
    topCups,
    button,
    wandTip: wpos(tip),
    spout: new THREE.Vector3(at[0] + 0.05, at[1] + 0.205, at[2] + 0.3), // where the coffee comes out
    tray: new THREE.Vector3(at[0] + 0.05, at[1] + 0.078, at[2] + 0.31), // a cup under the spout stands here
    topY: at[1] + 0.5,
  };
  return g;
}

// ---------- milk pitcher ----------
const PROFILE_IN = [
  [0.0, 0.074],
  [0.03, 0.077],
  [0.07, 0.078],
  [0.11, 0.074],
  [0.145, 0.07],
  [0.165, 0.068],
];
const innerR = (y) => {
  for (let i = 1; i < PROFILE_IN.length; i++) if (y <= PROFILE_IN[i][0]) return lerp(PROFILE_IN[i - 1][1], PROFILE_IN[i][1], (y - PROFILE_IN[i - 1][0]) / (PROFILE_IN[i][0] - PROFILE_IN[i - 1][0]));
  return 0.068;
};
function buildPitcher(pos = [0, 0, 0]) {
  const g = group(scene, pos);
  const geo = lathe([
    [0.001, 0],
    [0.07, 0],
    [0.076, 0.004],
    [0.08, 0.03],
    [0.082, 0.07],
    [0.078, 0.11],
    [0.073, 0.145],
    [0.071, 0.165],
    [0.068, 0.166],
    [0.07, 0.145],
    [0.075, 0.11],
    [0.079, 0.07],
    [0.077, 0.03],
    [0.06, 0.007],
    [0.001, 0.006],
  ], 64);
  const pos2 = geo.attributes.position;
  for (let i = 0; i < pos2.count; i++) {
    const x = pos2.getX(i),
      y = pos2.getY(i),
      z = pos2.getZ(i);
    if (y < 0.1) continue;
    const phi = Math.atan2(x, z);
    const w = Math.pow(Math.max(0, Math.cos(phi + Math.PI / 2)), 10);
    const k = Math.pow((y - 0.1) / 0.066, 2) * w;
    const r = Math.hypot(x, z);
    const nr = r + 0.034 * k;
    pos2.setXYZ(i, (x / r) * nr, y + 0.012 * k, (z / r) * nr);
  }
  geo.computeVertexNormals();
  const body = mesh(geo, M.steel.clone(), g);
  body.material.side = THREE.DoubleSide;
  mesh(new THREE.TorusGeometry(0.045, 0.009, 12, 28, Math.PI), M.steel, g, [0.08, 0.088, 0], null, [0, 0, -Math.PI / 2]);
  const milk = mesh(new THREE.CircleGeometry(1, 48), M.foam, g, [0, 0.05, 0], null, [-Math.PI / 2, 0, 0], false);
  const lip = group(g, [-0.105, 0.178, 0]);
  g.userData = { milk, lip, level: 0.1 };
  return g;
}
function setMilk(p, level, mat = null) {
  const u = p.userData;
  u.milk.visible = level > 0.004;
  u.milk.position.y = level;
  const r = innerR(level) - 0.001;
  u.milk.scale.set(r, r, 1);
  if (mat) u.milk.material = mat;
}

// ---------- cups ----------
const CUP_IN = [
  [0.012, 0.04],
  [0.02, 0.046],
  [0.045, 0.056],
  [0.07, 0.062],
  [0.079, 0.064],
];
const cupR = (y) => {
  if (y <= CUP_IN[0][0]) return CUP_IN[0][1];
  for (let i = 1; i < CUP_IN.length; i++) if (y <= CUP_IN[i][0]) return lerp(CUP_IN[i - 1][1], CUP_IN[i][1], (y - CUP_IN[i - 1][0]) / (CUP_IN[i][0] - CUP_IN[i - 1][0]));
  return 0.064;
};
// an espresso cup on its saucer (scale it up for a cappuccino cup)
function buildCup(o = {}) {
  const g = group(scene, o.pos || [0, 0, 0]);
  const cmat = o.mat || M.ceramic;
  if (o.saucer !== false)
    mesh(lathe([
      [0.001, 0],
      [0.085, 0],
      [0.105, 0.007],
      [0.122, 0.018],
      [0.118, 0.021],
      [0.098, 0.013],
      [0.05, 0.009],
      [0.001, 0.009],
    ]), cmat, g);
  const cup = group(g, [0, o.saucer === false ? 0 : 0.009, 0]);
  mesh(lathe([
    [0.001, 0],
    [0.034, 0],
    [0.04, 0.004],
    [0.051, 0.02],
    [0.061, 0.045],
    [0.067, 0.07],
    [0.068, 0.078],
    [0.064, 0.079],
    [0.062, 0.07],
    [0.056, 0.045],
    [0.046, 0.02],
    [0.001, 0.012],
  ]), cmat, cup);
  if (o.ring !== false) mesh(new THREE.TorusGeometry(0.0655, 0.0028, 8, 48), o.ringMat || M.pinkGlow, cup, [0, 0.062, 0], null, [Math.PI / 2, 0, 0], false);
  mesh(new THREE.TorusGeometry(0.02, 0.0065, 10, 20, Math.PI * 1.3), cmat, cup, [0.07, 0.045, 0], null, [0, 0, -Math.PI * 0.65]);
  const top = mesh(new THREE.CircleGeometry(1, 40), M.crema, cup, [0, 0.07, 0], null, [-Math.PI / 2, 0, 0], false);
  const art = mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ map: artTexture(o.art || "heart"), transparent: true, roughness: 0.4, depthWrite: false }), cup, [0, 0.0712, 0], null, [-Math.PI / 2, 0, 0], false);
  // a dome of foam (cappuccino)
  const dome = mesh(new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2), M.foam, cup, [0, 0.07, 0], [0.062, 0.012, 0.062], null, false);
  g.userData = { cup, top, art, dome, steamAt: () => wpos(top) };
  setCup(g, { fill: o.fill ?? 0.9, top: o.top || "crema", art: !!o.art, dome: 0 });
  return g;
}
// fill 0-1, top: "crema" | "water" | "coffee" | "foam" | "milk", art: true to show the latte art, dome: foam above the rim
function setCup(g, s) {
  const u = g.userData;
  const f = s.fill ?? 0.9;
  const y = lerp(0.014, 0.075, f);
  u.top.visible = f > 0.01;
  u.top.position.y = y;
  const r = cupR(y) - 0.001;
  u.top.scale.set(r, r, 1);
  const mats = { crema: M.crema, water: M.water, coffee: M.coffee, foam: M.foam, milk: M.milk, light: M.coffeeLight };
  u.top.material = mats[s.top || "crema"];
  u.art.visible = !!s.art && f > 0.5;
  u.art.position.y = y + 0.0012 + (s.dome || 0) * 0.012;
  u.art.scale.set(r * 0.95, r * 0.95, 1);
  if (s.artOpacity !== undefined) u.art.material.opacity = s.artOpacity;
  u.dome.visible = (s.dome || 0) > 0.01;
  u.dome.position.y = y;
  u.dome.scale.set(r, 0.0001 + 0.012 * (s.dome || 0), r);
}

// a glass: tall (latte macchiato), shot glass (al vetro), tumbler, wine glass, flute, pint
const GLASS = {
  tall: { h: 0.2, r0: 0.04, r1: 0.05, base: 0.012 },
  shot: { h: 0.075, r0: 0.026, r1: 0.032, base: 0.01 },
  tumbler: { h: 0.12, r0: 0.04, r1: 0.044, base: 0.012 },
  highball: { h: 0.17, r0: 0.036, r1: 0.038, base: 0.012 },
  pint: { h: 0.17, r0: 0.036, r1: 0.05, base: 0.01 },
  small: { h: 0.08, r0: 0.032, r1: 0.036, base: 0.012 },
};
function buildGlass(kind = "tall", o = {}) {
  const g = group(scene, o.pos || [0, 0, 0]);
  const inner = group(g);
  const sh = GLASS[kind];
  let liftY = 0;
  if (kind === "wine" || kind === "flute") {
    // stemmed glass: a foot, a stem and a bowl
    const flute = kind === "flute";
    mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.005, 32), glassMat(0.35), g, [0, 0.0025, 0], null, null, false);
    mesh(new THREE.CylinderGeometry(0.004, 0.005, flute ? 0.07 : 0.06, 12), glassMat(0.45), g, [0, flute ? 0.04 : 0.035, 0], null, null, false);
    liftY = flute ? 0.075 : 0.065;
    const prof = flute
      ? [[0.004, 0], [0.018, 0.01], [0.024, 0.05], [0.026, 0.1], [0.027, 0.11]]
      : [[0.004, 0], [0.03, 0.012], [0.042, 0.035], [0.044, 0.06], [0.038, 0.09]];
    const bowl = lathe(prof.concat([[prof[prof.length - 1][0] - 0.002, prof[prof.length - 1][1]]]), 40);
    mesh(bowl, glassMat(0.22), g, [0, liftY, 0], null, null, false).renderOrder = 5;
    g.userData = { kind, inner, prof, liftY, h: prof[prof.length - 1][1] };
  } else {
    const { h, r0, r1, base } = sh;
    const glass = lathe([
      [0.001, 0],
      [r0, 0],
      [r0 + 0.001, 0.003],
      [r1, h],
      [r1 - 0.003, h],
      [r0 - 0.003, base],
      [0.001, base],
    ], 48);
    mesh(glass, glassMat(o.opacity ?? 0.22), g, [0, 0, 0], null, null, false).renderOrder = 5;
    mesh(new THREE.CylinderGeometry(r0 - 0.002, r0 - 0.002, base, 32), glassMat(0.4), g, [0, base / 2, 0], null, null, false).renderOrder = 5;
    g.userData = { kind, inner, sh, h, liftY: 0 };
  }
  g.userData.layers = [];
  return g;
}
// liquid layers from the bottom: [{h, mat}] ; returns nothing, rebuilds the meshes the first time
function setGlass(g, layers) {
  const u = g.userData;
  while (u.layers.length < layers.length) {
    const m = mesh(new THREE.CylinderGeometry(1, 1, 1, 40), M.milk, u.inner, [0, 0, 0], null, null, false);
    m.renderOrder = 1;
    u.layers.push(m);
  }
  let y = u.liftY + (u.sh ? u.sh.base : 0.002);
  const R = (yy) => {
    if (u.sh) return lerp(u.sh.r0, u.sh.r1, clamp01(yy / u.sh.h)) - 0.004;
    const p = u.prof,
      ly = yy - u.liftY;
    for (let i = 1; i < p.length; i++) if (ly <= p[i][1]) return lerp(p[i - 1][0], p[i][0], (ly - p[i - 1][1]) / (p[i][1] - p[i - 1][1])) - 0.003;
    return p[p.length - 1][0] - 0.003;
  };
  for (let i = 0; i < u.layers.length; i++) {
    const m = u.layers[i];
    const L = layers[i];
    if (!L || L.h < 0.0005) {
      m.visible = false;
      continue;
    }
    m.visible = true;
    m.material = L.mat;
    const r = Math.min(R(y), R(y + L.h));
    m.position.set(0, y + L.h / 2, 0);
    m.scale.set(Math.max(0.001, r * 0.985 + (L.wide || 0)), L.h, Math.max(0.001, r * 0.985 + (L.wide || 0)));
    y += L.h;
  }
  u.top = y;
}

// ---------- Ugo, the owl barista ----------
function buildUgo() {
  const root = group(scene, [0.3, 0, -0.28]);
  const body = group(root);
  mesh(sph(0.2), M.feather, body, [0, 0.22, 0], [1, 1.12, 0.92]);
  mesh(sph(0.163), M.cream, body, [0, 0.2, 0.1], [1, 1.08, 0.56]);
  mesh(new THREE.CylinderGeometry(0.192, 0.21, 0.17, 40, 1, true, -0.95, 1.9), M.apron, body, [0, 0.1, 0.018], [1, 1, 1.02]);
  mesh(new THREE.CircleGeometry(0.022, 24), M.pinkGlow, body, [0, 0.12, 0.218], null, null, false);
  for (const s of [-1, 1]) {
    const f = group(body, [s * 0.075, 0.012, 0.11]);
    for (let k = -1; k <= 1; k++) mesh(sph(0.02, 16, 12), M.beak, f, [k * 0.022, 0, 0.012 - Math.abs(k) * 0.006], [0.8, 0.55, 1.5], [0, k * 0.35, 0]);
  }
  const wingTips = [];
  const wings = [-1, 1].map((s) => {
    const p = group(body, [s * 0.183, 0.33, -0.01]);
    mesh(sph(0.13, 28, 20), M.featherDark, p, [s * 0.012, -0.1, 0], [0.33, 1.0, 0.72]);
    wingTips.push(group(p, [s * 0.012, -0.215, 0.02]));
    return p;
  });
  const bow = group(body, [0, 0.36, 0.165]);
  mesh(sph(0.021, 16, 12), M.bow, bow, [0, 0, 0.004], [1, 0.9, 0.75]);
  for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(0.04, 0.075, 4), M.bow, bow, [s * 0.042, 0, 0], [1, 1, 0.5], [0, 0, (s * Math.PI) / 2]);
  const head = group(body, [0, 0.42, 0]);
  mesh(sph(0.17), M.feather, head, [0, 0.07, 0], [1.13, 0.94, 0.95]);
  for (const s of [-1, 1]) mesh(sph(0.078, 28, 20), M.face, head, [s * 0.066, 0.075, 0.112], [1, 1.05, 0.5]);
  for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(0.036, 0.11, 14), M.featherDark, head, [s * 0.1, 0.205, 0.0], null, [0, 0, -s * 0.45]);
  const eyes = [-1, 1].map((s) => {
    const e = group(head, [s * 0.066, 0.08, 0.135]);
    mesh(sph(0.056, 28, 20), M.white, e);
    const ball = group(e);
    mesh(sph(0.034, 24, 16), M.iris, ball, [0, 0, 0.045], [1, 1, 0.42]);
    mesh(sph(0.019, 16, 12), M.pupil, ball, [0, 0, 0.052], [1, 1, 0.45]);
    mesh(sph(0.009, 10, 8), M.hi, e, [-0.016, 0.019, 0.053], null, null, false);
    const lid = group(e);
    mesh(new THREE.SphereGeometry(0.06, 28, 14, 0, TAU, 0, Math.PI / 2), M.feather, lid, [0, 0, 0], [1, 1, 1], null, false);
    return { e, ball, lid };
  });
  const beak = group(head, [0, 0.03, 0.155]);
  mesh(new THREE.ConeGeometry(0.028, 0.07, 16), M.beak, beak, [0, -0.02, 0.012], null, [Math.PI - 0.42, 0, 0]);
  const jaw = group(beak, [0, -0.012, -0.004]);
  mesh(new THREE.ConeGeometry(0.019, 0.034, 14), M.beak, jaw, [0, -0.026, 0.002], null, [Math.PI - 0.15, 0, 0]);
  // cream splashed on his face (Lezione #5)
  const cream = group(head, [0, 0.1, 0.16]);
  const creamMat = phys(0xffe08a, 0.35, { clearcoat: 0.6 });
  for (const [x, y, z, r, sy] of [
    [0.02, 0.03, 0.0, 0.05, 0.6],
    [-0.06, -0.02, -0.01, 0.035, 0.7],
    [0.07, -0.04, -0.02, 0.03, 0.8],
    [-0.02, -0.07, 0.01, 0.028, 1.4],
    [0.04, -0.1, -0.0, 0.02, 1.8],
    [-0.08, 0.06, -0.04, 0.025, 0.7],
  ])
    mesh(sph(r, 18, 12), creamMat, cream, [x, y, z], [1, sy, 0.55]);
  cream.visible = false;
  // a little notepad (Tipi da bar #5)
  const pad = group(wingTips[0], [0.02, 0.02, 0.06]);
  mesh(new RoundedBoxGeometry(0.06, 0.08, 0.006, 2, 0.002), M.paper, pad, [0, 0, 0]);
  mesh(new THREE.BoxGeometry(0.05, 0.004, 0.002), M.pinkGlow, pad, [0, 0.025, 0.004], null, null, false);
  for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(0.04, 0.002, 0.001), M.black, pad, [0, 0.01 - i * 0.012, 0.0035], null, null, false);
  pad.visible = false;
  return { root, body, head, wings, wingTips, bow, eyes, beak, jaw, cream, pad };
}
function poseUgo(p) {
  const u = K.ugo;
  u.root.position.set(p.x, p.y, p.z);
  u.root.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0);
  const sq = p.squash || 0;
  u.body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
  u.head.rotation.set(p.nod || 0, p.turn || 0, p.tilt || 0);
  const [wl, wr] = u.wings;
  wl.rotation.set(p.wlx || 0, p.wly || 0, -(p.wl || 0));
  wr.rotation.set(p.wrx || 0, p.wry || 0, p.wr || 0);
  u.bow.rotation.z = p.bow || 0;
  const open = p.open ?? 0.55;
  for (const s of u.eyes) {
    s.lid.rotation.x = lerp(1.6, -1.15, open);
    s.ball.rotation.set(-(p.ly || 0) * 0.45, (p.lx || 0) * 0.55, 0);
    s.e.scale.setScalar(p.eyeScale || 1);
  }
  u.jaw.rotation.x = -0.55 * (p.mouth || 0);
  u.cream.visible = (p.cream || 0) > 0.01;
  u.cream.scale.setScalar(Math.max(0.001, p.cream || 0));
  u.pad.visible = !!p.pad;
  u.root.visible = p.visible !== false;
}

// ---------- Cornelio, the croissant legionary ----------
const COR_R = 0.17,
  COR_FLAT = 0.62,
  HELMET_Y = 0.196;
function buildCornelio() {
  const root = group(scene, [-0.2, 0, 0.12]);
  const body = group(root);
  const segs = [];
  for (const [phi, r, dark] of [
    [-1.3, 0.036, 1],
    [-0.88, 0.052, 0],
    [-0.45, 0.068, 1],
    [0, 0.085, 0],
    [0.45, 0.068, 1],
    [0.88, 0.052, 0],
    [1.3, 0.036, 1],
  ]) {
    const m = mesh(sph(r, 36, 26), dark ? M.croissantDark : M.croissant, body, [COR_R * Math.sin(phi), 0.012 + COR_R * Math.cos(phi) * COR_FLAT, 0], [0.8, 1.1, 1.25], [0, 0, -phi]);
    m.userData.base = m.material;
    segs.push(m);
  }
  const face = group(body, [0, 0.117, 0]);
  const eyes = [-1, 1].map((s) => {
    const e = group(face, [s * 0.034, 0.02, 0.092]);
    mesh(sph(0.029, 28, 20), M.white, e);
    const ball = group(e);
    const pupil = mesh(sph(0.016, 16, 12), M.pupil, ball, [0, 0, 0.021], [1, 1, 0.6]);
    mesh(sph(0.007, 10, 8), M.hi, e, [-0.009, 0.011, 0.027], null, null, false);
    const heart = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, color: 0xff3d8b, depthWrite: false }));
    heart.scale.set(0.042, 0.042, 1);
    heart.position.set(0, 0, 0.034);
    heart.visible = false;
    e.add(heart);
    const lid = group(e);
    mesh(new THREE.SphereGeometry(0.031, 22, 12, 0, TAU, 0, Math.PI / 2), M.croissant, lid, [0, 0, 0], null, null, false);
    return { e, ball, lid, pupil, heart };
  });
  const mouthG = group(face, [0, -0.03, 0.1]);
  mesh(new THREE.CircleGeometry(0.034, 28, Math.PI, Math.PI), M.mouth, mouthG, [0, 0, 0], null, null, false);
  mesh(new THREE.CircleGeometry(0.014, 20), M.tongue, mouthG, [0, -0.02, 0.001], [1.2, 0.7, 1], null, false);
  const blush = [-1, 1].map((s) => mesh(new THREE.CircleGeometry(0.014, 20), M.blush, face, [s * 0.066, -0.014, 0.086], null, [0, s * 0.55, 0], false));
  const helmet = group(body, [0, HELMET_Y, 0]);
  mesh(new THREE.SphereGeometry(0.07, 32, 16, 0, TAU, 0, Math.PI / 2), M.helmet, helmet, [0, 0, 0], [1, 0.92, 1.06]);
  mesh(new THREE.TorusGeometry(0.07, 0.007, 10, 44), M.helmet, helmet, [0, 0.002, 0], [1, 1.06, 1], [Math.PI / 2, 0, 0]);
  mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.02, 12), M.helmet, helmet, [0, 0.068, 0]);
  const crest = group(helmet, [0, 0.07, 0]);
  for (let i = 0; i < 9; i++) {
    const a = -1.1 + (2.2 * i) / 8;
    mesh(new THREE.BoxGeometry(0.011, 0.036, 0.012), M.crest, crest, [0, Math.cos(a) * 0.028 - 0.006, Math.sin(a) * 0.058], [1, 1 - Math.abs(a) * 0.22, 1], [a, 0, 0]);
  }
  const hands = [];
  const arms = [-1, 1].map((s) => {
    const p = group(body, [s * 0.075, 0.1, 0.06]);
    mesh(new THREE.CapsuleGeometry(0.009, 0.05, 4, 10), M.croissantDark, p, [0, -0.035, 0]);
    mesh(sph(0.015, 14, 10), M.croissantDark, p, [0, -0.072, 0]);
    hands.push(group(p, [0, -0.085, 0]));
    return p;
  });
  const acc = buildCorAccessories(face, helmet);
  return { root, body, segs, face, eyes, mouthG, blush, helmet, crest, arms, hands, acc };
}
// disguises and extras: mustache, glasses, monocle, sunglasses, a gift bow, and hats
function buildCorAccessories(face, helmet) {
  const acc = {};
  const brown = std(0x3a2416, 0.7);
  acc.mustache = group(face, [0, -0.008, 0.104]);
  for (const s of [-1, 1]) {
    mesh(new THREE.CapsuleGeometry(0.009, 0.03, 6, 10), brown, acc.mustache, [s * 0.02, 0, 0], null, [0, 0, s * 1.2]);
    mesh(sph(0.009, 12, 8), brown, acc.mustache, [s * 0.04, 0.01, -0.004]);
  }
  acc.glasses = group(face, [0, 0.02, 0.116]);
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.03, 0.004, 8, 30), M.frame, acc.glasses, [s * 0.034, 0, 0]);
  mesh(new THREE.BoxGeometry(0.014, 0.004, 0.004), M.frame, acc.glasses, [0, 0.004, 0]);
  acc.monocle = group(face, [0.034, 0.02, 0.118]);
  mesh(new THREE.TorusGeometry(0.031, 0.004, 8, 30), M.gold, acc.monocle);
  mesh(new THREE.CircleGeometry(0.03, 24), glassMat(0.18), acc.monocle, [0, 0, 0.001], null, null, false);
  const chain = new THREE.CatmullRomCurve3([new THREE.Vector3(0.03, -0.01, 0), new THREE.Vector3(0.05, -0.05, -0.01), new THREE.Vector3(0.04, -0.09, 0.0)]);
  mesh(new THREE.TubeGeometry(chain, 16, 0.0016, 6), M.gold, acc.monocle, [0, 0, 0], null, null, false);
  acc.sunglasses = group(face, [0, 0.02, 0.118]);
  for (const s of [-1, 1]) mesh(new THREE.CircleGeometry(0.032, 24), M.lens, acc.sunglasses, [s * 0.034, 0, 0.002], [1, 0.8, 1], null, false);
  mesh(new THREE.BoxGeometry(0.096, 0.006, 0.004), M.frame, acc.sunglasses, [0, 0.022, 0]);
  acc.giftBow = group(helmet, [0, 0.1, 0]);
  const gb = std(0xff4db8, 0.4, { emissive: 0xff4db8, emissiveIntensity: 0.25 });
  mesh(sph(0.014, 12, 10), gb, acc.giftBow);
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.022, 0.009, 8, 20), gb, acc.giftBow, [s * 0.024, 0.008, 0], [1, 0.7, 0.5], [0, 0, s * 0.5]);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.012, 0.04, 0.004), gb, acc.giftBow, [s * 0.012, -0.026, 0.004], null, [0, 0, s * 0.35]);
  // hats: each sits on the helmet (the crest hides under it); h is its height, for stacking
  const hat = (name, h, build) => {
    const g = group(helmet, [0, 0.055, 0]);
    build(g);
    g.userData.h = h;
    g.visible = false;
    acc.hats[name] = g;
  };
  acc.hats = {};
  hat("beret", 0.04, (g) => {
    const m = std(0xd8344a, 0.85);
    mesh(sph(0.08, 28, 12), m, g, [0.01, 0.012, 0], [1, 0.32, 1], [0, 0, -0.18]);
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 8), m, g, [0.01, 0.04, 0]);
  });
  hat("boater", 0.05, (g) => {
    const straw = std(0xe8c97a, 0.8);
    mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.006, 40), straw, g, [0, 0.0, 0]);
    mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.045, 40), straw, g, [0, 0.024, 0]);
    mesh(new THREE.CylinderGeometry(0.0665, 0.0665, 0.012, 40), std(0x2a2440, 0.6), g, [0, 0.012, 0]);
  });
  hat("cap", 0.045, (g) => {
    const c = std(0x2f7cff, 0.6);
    mesh(new THREE.SphereGeometry(0.074, 28, 12, 0, TAU, 0, Math.PI / 2), c, g, [0, -0.01, 0], [1, 0.75, 1]);
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.006, 24, 1, false, -0.9, 1.8), c, g, [0, -0.008, 0.06], [1, 1, 1]);
    mesh(sph(0.008, 10, 8), M.white, g, [0, 0.046, 0]);
  });
  hat("beanie", 0.06, (g) => {
    const c = std(0x22b38a, 0.9);
    mesh(new THREE.SphereGeometry(0.075, 28, 14, 0, TAU, 0, Math.PI / 2), c, g, [0, -0.012, 0], [1, 0.9, 1]);
    mesh(new THREE.TorusGeometry(0.073, 0.012, 10, 36), std(0x1b8f6e, 0.9), g, [0, -0.008, 0], null, [Math.PI / 2, 0, 0]);
    mesh(sph(0.02, 14, 10), M.white, g, [0, 0.062, 0]);
  });
  hat("party", 0.11, (g) => {
    const c = std(0xffd23f, 0.5, { emissive: 0x553300, emissiveIntensity: 0.2 });
    mesh(new THREE.ConeGeometry(0.045, 0.11, 24), c, g, [0, 0.045, 0]);
    mesh(sph(0.013, 12, 10), M.pinkGlow, g, [0, 0.102, 0]);
  });
  hat("tophat", 0.1, (g) => {
    const c = std(0x15121a, 0.5);
    mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.006, 36), c, g, [0, 0, 0]);
    mesh(new THREE.CylinderGeometry(0.058, 0.055, 0.1, 36), c, g, [0, 0.05, 0]);
    mesh(new THREE.CylinderGeometry(0.0565, 0.0565, 0.014, 36), M.red, g, [0, 0.012, 0]);
  });
  hat("toque", 0.1, (g) => {
    mesh(new THREE.CylinderGeometry(0.06, 0.058, 0.05, 32), M.white, g, [0, 0.022, 0]);
    for (let i = 0; i < 5; i++) mesh(sph(0.04, 16, 12), M.white, g, [Math.sin((i / 5) * TAU) * 0.035, 0.075, Math.cos((i / 5) * TAU) * 0.035]);
    mesh(sph(0.045, 16, 12), M.white, g, [0, 0.085, 0]);
  });
  hat("sombrero", 0.07, (g) => {
    const c = std(0xd9a441, 0.8);
    mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.008, 40), c, g, [0, 0.0, 0]);
    mesh(new THREE.TorusGeometry(0.165, 0.008, 8, 40), std(0xc2342f, 0.6), g, [0, 0.004, 0], null, [Math.PI / 2, 0, 0]);
    mesh(new THREE.ConeGeometry(0.06, 0.09, 28), c, g, [0, 0.045, 0]);
  });
  hat("crown", 0.06, (g) => {
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.035, 32, 1, true), M.gold, g, [0, 0.015, 0]);
    for (let i = 0; i < 6; i++) mesh(new THREE.ConeGeometry(0.014, 0.035, 8), M.gold, g, [Math.sin((i / 6) * TAU) * 0.058, 0.048, Math.cos((i / 6) * TAU) * 0.058]);
  });
  hat("bowler", 0.06, (g) => {
    const c = std(0x3a2a20, 0.6);
    mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.006, 36), c, g, [0, 0, 0]);
    mesh(new THREE.SphereGeometry(0.06, 28, 14, 0, TAU, 0, Math.PI / 2), c, g, [0, 0, 0], [1, 1.05, 1]);
  });
  hat("helmetVR", 0.05, (g) => {
    // a cowboy hat
    const c = std(0x8a5a32, 0.75);
    const brim = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.006, 36), c, g, [0, 0, 0]);
    brim.scale.set(1, 1, 0.8);
    mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.07, 28), c, g, [0, 0.035, 0]);
  });
  hat("headband", 0.03, (g) => {
    mesh(new THREE.TorusGeometry(0.07, 0.01, 8, 32), std(0xff4db8, 0.7), g, [0, -0.03, 0], null, [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) mesh(sph(0.022, 14, 10), std(0xffd23f, 0.6), g, [s * 0.05, 0.02, 0]);
  });
  for (const k in acc) if (acc[k].isObject3D) acc[k].visible = false;
  return acc;
}
function poseCor(p) {
  const c = K.cor;
  c.root.position.set(p.x, p.y, p.z);
  c.root.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0);
  c.root.scale.setScalar(p.scale || 1);
  const sq = p.squash || 0;
  c.body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
  const [al, ar] = c.arms;
  al.rotation.set(p.alx || 0, 0, -(p.al ?? 0.5));
  ar.rotation.set(p.arx || 0, 0, p.ar ?? 0.5);
  const open = p.open ?? 1;
  for (const s of c.eyes) {
    s.lid.rotation.x = lerp(1.6, -1.25, open);
    s.ball.rotation.set(-(p.ly || 0) * 0.5, (p.lx || 0) * 0.6, 0);
    s.e.scale.setScalar(p.eyeScale || 1);
    s.heart.visible = !!p.hearts;
    s.pupil.visible = !p.hearts;
    s.heart.scale.setScalar(0.042 * (1 + 0.15 * Math.sin((p.t || 0) * 12)));
  }
  const m = p.mouth || 0;
  c.mouthG.scale.set(1 + 0.15 * m, (p.smile ?? 0.55) + 0.75 * m, 1);
  c.mouthG.rotation.z = p.frown ? Math.PI : 0;
  c.mouthG.position.y = p.frown ? -0.042 : -0.03;
  for (const b of c.blush) b.material.opacity = 0.45 + 0.4 * (p.blush || 0);
  const hd = p.helmetDown || 0;
  c.helmet.position.set(0, HELMET_Y - 0.03 * hd, 0.045 * hd);
  c.helmet.rotation.set((p.helmetTilt || 0) + 0.62 * hd, 0, p.helmetRoll || 0);
  c.crest.rotation.x = p.crestWobble || 0;
  // coat: "sugar" (white with sugar), "gold" (warm and shiny), or the normal pastry
  for (const s of c.segs) s.material = p.coat === "sugar" ? M.sugar : s.userData.base;
  const gl = p.glow || 0;
  for (const mm of [M.croissant, M.croissantDark]) {
    mm.emissive.setRGB(1.0 * gl, 0.55 * gl, 0.12 * gl);
    mm.emissiveIntensity = 0.55;
    mm.clearcoat = 0.45 + 0.55 * gl;
  }
  const A = c.acc;
  for (const k of ["mustache", "glasses", "monocle", "sunglasses", "giftBow"]) A[k].visible = !!p[k];
  if (p.giftBow) A.giftBow.scale.setScalar(p.giftBow === true ? 1 : p.giftBow);
  // hats: a list of names, stacked from the helmet up
  let y = 0.055;
  const on = new Set(p.hats || []);
  for (const k in A.hats) A.hats[k].visible = false;
  (p.hats || []).forEach((name, i) => {
    const h = A.hats[name];
    if (!h) return;
    h.visible = true;
    h.position.set(0.004 * Math.sin(i * 2.1), y, 0.004 * Math.cos(i * 1.7));
    h.rotation.set(0.05 * Math.sin(i * 1.3 + (p.t || 0) * 3) * (i ? 1 : 0), i * 0.7, 0.06 * Math.sin(i * 2.7 + (p.t || 0) * 2.5) * (i ? 1 : 0));
    y += h.userData.h * 0.82;
  });
  c.crest.visible = on.size === 0;
  c.root.visible = p.visible !== false;
}

// ---------- the night-shift worker: a hedgehog in a hi-vis vest ----------
function buildHedgehog() {
  const root = group(scene, [0.9, 0, 0.1]);
  const body = group(root);
  const fur = std(0x8a6f5a, 0.9);
  const spineMat = std(0x4a3426, 0.8);
  const skin = std(0xeed3b0, 0.85);
  mesh(sph(0.15), fur, body, [0, 0.16, 0], [1, 1.12, 0.95]);
  mesh(sph(0.12), skin, body, [0, 0.15, 0.06], [0.92, 1.0, 0.6]);
  // spines on the back and on top
  seed = 501;
  for (let i = 0; i < 110; i++) {
    const u = rnd(),
      v = rnd();
    const th = u * TAU,
      ph = Math.acos(1 - 2 * v);
    const n = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
    if (n.z > 0.25 || n.y < -0.35) continue;
    const p = new THREE.Vector3(n.x * 0.15, 0.16 + n.y * 0.168, n.z * 0.142);
    const c = mesh(new THREE.ConeGeometry(0.018, 0.085, 6), spineMat, body, [p.x, p.y, p.z]);
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.clone().add(new THREE.Vector3(0, 0.25, -0.2)).normalize());
  }
  // hi-vis vest with reflective stripes
  const vest = std(0xff7a1a, 0.6, { emissive: 0xff5a00, emissiveIntensity: 0.25, side: THREE.DoubleSide });
  mesh(new THREE.CylinderGeometry(0.152, 0.16, 0.15, 40, 1, true, -1.25, 2.5), vest, body, [0, 0.09, 0.0], [1, 1, 1.05]);
  const strip = glowMat(0xdfe8ee, 1.15);
  for (const y of [0.06, 0.12]) mesh(new THREE.CylinderGeometry(0.1585, 0.1585, 0.016, 40, 1, true, -1.25, 2.5), strip, body, [0, y, 0.0], [1, 1, 1.05], null, false);
  const head = group(body, [0, 0.2, 0.02]);
  // a tan muzzle with a small glossy pink-brown nose (from the front a pale snout read as a single eye)
  const snout = group(head, [0, -0.03, 0.12]);
  mesh(sph(0.05, 24, 16), std(0xc89a72, 0.8), snout, [0, 0, 0], [1.05, 0.8, 1.15]);
  mesh(sph(0.016, 14, 10), phys(0x5a2630, 0.25, { clearcoat: 1 }), snout, [0, 0.012, 0.058], [1.5, 1, 1]);
  const eyes = [-1, 1].map((s) => {
    const e = group(head, [s * 0.055, 0.04, 0.105]);
    mesh(sph(0.028, 20, 14), M.white, e);
    const ball = group(e);
    mesh(sph(0.016, 14, 10), M.pupil, ball, [0, 0, 0.018], [1, 1, 0.6]);
    mesh(sph(0.006, 8, 6), M.hi, e, [-0.008, 0.01, 0.026], null, null, false);
    const lid = group(e);
    mesh(new THREE.SphereGeometry(0.0295, 18, 10, 0, TAU, 0, Math.PI / 2), fur, lid, [0, 0, 0], null, null, false);
    // tired: soft bags under the eyes
    mesh(new THREE.CircleGeometry(0.02, 16), new THREE.MeshBasicMaterial({ color: 0x9a6a78, transparent: true, opacity: 0.35, depthWrite: false }), e, [0, -0.025, 0.02], [1.2, 0.5, 1], null, false);
    return { e, ball, lid };
  });
  for (const s of [-1, 1]) mesh(sph(0.026, 14, 10), fur, head, [s * 0.1, 0.1, 0.0], [1, 1, 0.6]);
  // the mouth sits on the lower front of the muzzle, above the vest
  const mouthG = group(head, [0, -0.056, 0.168]);
  mouthG.rotation.x = 0.35;
  mesh(new THREE.CircleGeometry(0.02, 20, Math.PI, Math.PI), M.mouth, mouthG, [0, 0, 0], null, null, false);
  // a wool cap
  const capM = std(0x2b3a67, 0.95);
  mesh(new THREE.SphereGeometry(0.1, 28, 12, 0, TAU, 0, Math.PI / 2), capM, head, [0, 0.105, -0.01], [1, 0.75, 1]);
  mesh(new THREE.TorusGeometry(0.098, 0.016, 10, 36), capM, head, [0, 0.105, -0.01], null, [Math.PI / 2, 0, 0]);
  const arms = [-1, 1].map((s) => {
    const p = group(body, [s * 0.13, 0.15, 0.06]);
    mesh(new THREE.CapsuleGeometry(0.016, 0.06, 4, 10), fur, p, [0, -0.04, 0]);
    mesh(sph(0.02, 12, 10), skin, p, [0, -0.085, 0]);
    return p;
  });
  return { root, body, head, eyes, mouthG, arms };
}
function poseHedgehog(h, p) {
  h.root.position.set(p.x, p.y, p.z);
  h.root.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0);
  const sq = p.squash || 0;
  h.body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
  h.head.rotation.set(p.nod || 0, p.turn || 0, p.tilt || 0);
  const open = p.open ?? 0.5;
  for (const s of h.eyes) {
    s.lid.rotation.x = lerp(1.6, -1.2, open);
    s.ball.rotation.set(-(p.ly || 0) * 0.5, (p.lx || 0) * 0.6, 0);
  }
  const m = p.mouth || 0;
  h.mouthG.scale.set(1 + 0.2 * m, 0.6 + 0.9 * m, 1);
  h.arms[0].rotation.set(p.alx || 0, 0, -(p.al ?? 0.3));
  h.arms[1].rotation.set(p.arx || 0, 0, p.ar ?? 0.3);
  h.root.visible = p.visible !== false;
}

// ---------- Zia Sfogliatella: a sfogliatella riccia with glasses, pearls and a handbag ----------
function buildZia() {
  const root = group(scene, [0.9, 0, 0.1]);
  const body = group(root);
  // a shell: a flattened sphere pinched to a point at the bottom, with the layers in rings around the point
  const geo = new THREE.SphereGeometry(0.15, 64, 48);
  const pa = geo.attributes.position;
  const col = [];
  const tip = new THREE.Vector2(0, -0.17);
  for (let i = 0; i < pa.count; i++) {
    let x = pa.getX(i),
      y = pa.getY(i),
      z = pa.getZ(i);
    const k = y < 0 ? 1 + (y / 0.15) * 0.72 : 1;
    x *= k;
    z *= y < 0 ? 1 + (y / 0.15) * 0.45 : 1;
    const d = Math.hypot(x - tip.x, y - tip.y);
    const ridge = 0.5 + 0.5 * Math.sin(d * 95);
    const n = new THREE.Vector3(x, y, z).normalize();
    const disp = 0.0055 * ridge * (y > -0.12 ? 1 : 0.4);
    x += n.x * disp;
    y += n.y * disp;
    z += n.z * disp;
    pa.setXYZ(i, x, y, z * 0.62);
    // golden pastry, darker in the grooves between the layers (hex colours are sRGB)
    const c = new THREE.Color(0xe0953f).lerp(new THREE.Color(0x9c5418), 1 - ridge);
    if (hash(i, 31) > 0.95) c.lerp(new THREE.Color(1, 1, 1), 0.7); // powdered sugar
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const shellMat = phys(0xffffff, 0.45, { vertexColors: true, clearcoat: 0.35, clearcoatRoughness: 0.5 });
  mesh(geo, shellMat, body, [0, 0.19, 0]);
  const face = group(body, [0, 0.215, 0.082]);
  const eyes = [-1, 1].map((s) => {
    const e = group(face, [s * 0.036, 0.016, 0.0]);
    mesh(sph(0.025, 24, 16), M.white, e);
    const ball = group(e);
    mesh(sph(0.014, 14, 10), M.pupil, ball, [0, 0, 0.018], [1, 1, 0.6]);
    mesh(sph(0.006, 8, 6), M.hi, e, [-0.008, 0.009, 0.023], null, null, false);
    const lid = group(e);
    mesh(new THREE.SphereGeometry(0.0265, 18, 10, 0, TAU, 0, Math.PI / 2), shellMat, lid, [0, 0, 0], null, null, false);
    // eyelashes
    for (let k = -1; k <= 1; k++) mesh(new THREE.BoxGeometry(0.003, 0.012, 0.002), M.black, e, [s * 0.006 + k * 0.009, 0.026, 0.012], null, [0, 0, -k * 0.4 - s * 0.2], false);
    return { e, ball, lid };
  });
  // round glasses with a red frame
  const frame = std(0xa3182e, 0.4);
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.03, 0.0045, 8, 30), frame, face, [s * 0.036, 0.016, 0.022]);
  mesh(new THREE.BoxGeometry(0.014, 0.004, 0.004), frame, face, [0, 0.022, 0.022]);
  // red lips
  const mouthG = group(face, [0, -0.04, 0.01]);
  mesh(new THREE.CircleGeometry(0.026, 24, Math.PI, Math.PI), std(0xc2183c, 0.4), mouthG, [0, 0, 0], null, null, false);
  mesh(new THREE.CircleGeometry(0.01, 16), M.tongue, mouthG, [0, -0.014, 0.001], [1.2, 0.7, 1], null, false);
  for (const s of [-1, 1]) mesh(new THREE.CircleGeometry(0.016, 20), M.blush, face, [s * 0.066, -0.02, -0.006], null, [0, s * 0.5, 0], false);
  // pearls
  const pearl = phys(0xfff6f0, 0.15, { clearcoat: 1 });
  for (let i = 0; i < 11; i++) {
    const a = -0.9 + (1.8 * i) / 10;
    mesh(sph(0.0085, 12, 8), pearl, body, [Math.sin(a) * 0.08, 0.13 - Math.cos(a) * 0.03, 0.088 - Math.abs(a) * 0.03]);
  }
  // gold earrings
  for (const s of [-1, 1]) mesh(sph(0.011, 12, 10), M.gold, body, [s * 0.128, 0.2, 0.02]);
  const arms = [-1, 1].map((s) => {
    const p = group(body, [s * 0.1, 0.15, 0.06]);
    mesh(new THREE.CapsuleGeometry(0.01, 0.055, 4, 10), M.croissantDark, p, [0, -0.038, 0]);
    mesh(sph(0.016, 12, 10), M.croissantDark, p, [0, -0.078, 0]);
    return p;
  });
  // the handbag, on her right arm
  const bag = group(arms[1], [0.0, -0.1, 0.02]);
  const bagM = std(0xb0186a, 0.35, { emissive: 0x3a0020, emissiveIntensity: 0.3 });
  mesh(new RoundedBoxGeometry(0.08, 0.06, 0.03, 3, 0.01), bagM, bag, [0, -0.02, 0]);
  mesh(new THREE.TorusGeometry(0.025, 0.004, 8, 20, Math.PI), M.gold, bag, [0, 0.01, 0]);
  mesh(new THREE.BoxGeometry(0.016, 0.01, 0.004), M.gold, bag, [0, -0.005, 0.016]);
  return { root, body, face, eyes, mouthG, arms, bag };
}
function poseZia(z, p) {
  z.root.position.set(p.x, p.y, p.z);
  z.root.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0);
  const sq = p.squash || 0;
  z.body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
  const open = p.open ?? 1;
  for (const s of z.eyes) {
    s.lid.rotation.x = lerp(1.6, -1.2, open);
    s.ball.rotation.set(-(p.ly || 0) * 0.5, (p.lx || 0) * 0.6, 0);
    s.e.scale.setScalar(p.eyeScale || 1);
  }
  const m = p.mouth || 0;
  z.mouthG.scale.set(1 + 0.15 * m, (p.smile ?? 0.5) + 0.8 * m, 1);
  z.mouthG.rotation.z = p.frown ? Math.PI : 0;
  z.arms[0].rotation.set(p.alx || 0, 0, -(p.al ?? 0.4));
  z.arms[1].rotation.set(p.arx || 0, 0, p.ar ?? 0.4);
  z.bag.rotation.z = p.bagSwing || 0;
  z.root.visible = p.visible !== false;
}

// ---------- particles ----------
function buildParticles(n, map) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 }));
    s.visible = false;
    s.renderOrder = 10;
    scene.add(s);
    list.push(s);
  }
  return { list, used: 0 };
}
// e: {t0, t1, n, life, at(birth)->[x,y,z], v:[x,y,z], spread, up (acceleration), size:[a,b], alpha, color, seed,
//     swirl, ballistic (no drag: v*age), add (additive), spin, aspect}
function emit(pool, t, e) {
  const t0 = tt(e.t0),
    t1 = tt(e.t1);
  for (let i = 0; i < e.n; i++) {
    const birth = t0 + ((t1 - t0) * i) / e.n + 0.02 * hash(i, e.seed);
    const age = t - birth;
    const life = e.life * (0.75 + 0.5 * hash(i, e.seed + 1));
    if (age < 0 || age > life || pool.used >= pool.list.length) continue;
    const u = age / life;
    const o = e.at(birth, i);
    const sp = e.spread;
    const vx = e.v[0] + (hash(i, e.seed + 2) - 0.5) * sp;
    const vy = e.v[1] + (hash(i, e.seed + 3) - 0.5) * sp;
    const vz = e.v[2] + (hash(i, e.seed + 4) - 0.5) * sp;
    const drag = e.ballistic ? age : (1 - Math.exp(-age * 3)) / 3;
    const sw = e.swirl || 0;
    const s = pool.list[pool.used++];
    s.visible = true;
    let y = o[1] + vy * drag + (e.up || 0) * age * age * 0.5;
    if (e.floor !== undefined) y = Math.max(e.floor, y);
    s.position.set(o[0] + vx * drag + sw * Math.sin(age * 5 + i) * age, y, o[2] + vz * drag + sw * Math.cos(age * 4 + i) * age);
    const sz = lerp(e.size[0], e.size[1], E.out(u)) * (0.8 + 0.4 * hash(i, e.seed + 5));
    s.scale.set(sz, sz * (e.aspect || 1), 1);
    s.material.opacity = (e.alpha ?? 0.6) * Math.min(1, age / 0.06) * Math.pow(1 - u, e.fade ?? 1.6);
    const cc = Array.isArray(e.color) ? e.color[i % e.color.length] : e.color;
    s.material.color.set(cc ?? 0xffffff);
    s.material.rotation = (e.spin || 0) * age + (e.spin ? i : 0);
    s.material.blending = e.add ? THREE.AdditiveBlending : THREE.NormalBlending;
  }
}
function endPool(pool) {
  for (let i = pool.used; i < pool.list.length; i++) pool.list[i].visible = false;
  pool.used = 0;
}
// steam above a point: soft, slow, curling
function steam(t, p, o = {}) {
  emit(K.parts, t, { t0: o.t0 ?? 0, t1: o.t1 ?? 60, n: Math.round(((tt(o.t1 ?? 60) - tt(o.t0 ?? 0)) * (o.rate || 10))), life: o.life || 1.6, at: () => [p.x, p.y + 0.01, p.z], v: [0, 0.07, 0], spread: 0.03, up: 0.02, size: o.size || [0.02, 0.07], alpha: o.alpha ?? 0.2, seed: o.seed || 41, swirl: 0.012 });
}

// ---------- camera ----------
const camPos = new THREE.Vector3(),
  camTgt = new THREE.Vector3();
function shake(t, amp) {
  return [amp * (Math.sin(t * 43.1) + 0.6 * Math.sin(t * 71.7)), amp * (Math.sin(t * 37.3 + 1) + 0.5 * Math.sin(t * 89.3)), 0];
}
function setCam(p, q, fov = 32, up = [0, 1, 0]) {
  camPos.set(p[0], p[1], p[2]);
  camTgt.set(q[0], q[1], q[2]);
  camera.up.set(up[0], up[1], up[2]);
  camera.position.copy(camPos);
  camera.lookAt(camTgt);
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}
// look at c from distance d, azimuth az, elevation el; c lands sy pixels from the top of the frame
function frameCam(c, d, az, el, sy = 960, fov = 32, up = null) {
  const hf = Math.tan((fov * Math.PI) / 360);
  const ce = Math.cos(el);
  const p = [c[0] + Math.sin(az) * ce * d, c[1] + Math.sin(el) * d, c[2] + Math.cos(az) * ce * d];
  const off = ((960 - sy) / 960) * d * hf;
  const uv = [-Math.sin(el) * Math.sin(az), ce, -Math.sin(el) * Math.cos(az)];
  setCam(p, [c[0] - uv[0] * off, c[1] - uv[1] * off, c[2] - uv[2] * off], fov, up || [0, 1, 0]);
}
// shots: [{at, c, d, az, el, sy, fov, to: {...}, ease, shake}] ; the active shot moves from its values to `to`
// over its length (until the next shot). Returns the index of the active shot.
function shots(t, list, endTime = DATA.end) {
  let i = 0;
  for (let k = 0; k < list.length; k++) if (t >= tt(list[k].at)) i = k;
  const s = list[i];
  const a = tt(s.at),
    b = i + 1 < list.length ? tt(list[i + 1].at) : endTime;
  const u = E[s.ease || "sine"](clamp01((t - a) / Math.max(1e-6, (s.dur ?? b - a))));
  const to = s.to || {};
  const g = (k, def) => {
    const base = s[k] ?? def;
    if (to[k] === undefined) return base;
    return Array.isArray(base) ? base.map((v, j) => lerp(v, to[k][j], u)) : lerp(base, to[k], u);
  };
  let c = g("c", [0, 0.3, 0]);
  const sk = s.shake ? shake(t, typeof s.shake === "function" ? s.shake(t) : s.shake) : [0, 0, 0];
  c = [c[0] + sk[0], c[1] + sk[1], c[2]];
  frameCam(c, g("d", 3), g("az", 0), g("el", 0.15), g("sy", 900), g("fov", 32));
  return i;
}

// ---------- start ----------
const K = {
  THREE, RoundedBoxGeometry, scene, camera, renderer, M, DATA, TAU,
  E, T, V, win, ramp, bump, hash, clamp01, lerp, rnd, setSeed, tt,
  mouth, blink, talkNod,
  canvasTex, redraw, textTexture, speckleTexture, artTexture, softDot, starTex, heartTex, dropTex, hardDot,
  std, phys, glowMat, glassMat, sph, mesh, group, lathe, wpos, stretch,
  buildPitcher, setMilk, buildCup, setCup, buildGlass, setGlass, buildHedgehog, poseHedgehog, buildZia, poseZia,
  poseUgo, poseCor, emit, endPool, steam, shake, setCam, frameCam, shots,
};
// default poses: Ugo behind the counter on the right, Cornelio on the counter on the left
K.ugoPose = (t, o = {}) => ({ x: 0.3, y: 0, z: -0.28, yaw: -0.42, open: 0.55 * blink(t, 0.3), mouth: mouth("ugo", t), wl: 0.12, wr: 0.12, lx: 0.2, ly: -0.1, squash: 0.012 * Math.sin(t * 2.2), nod: talkNod("ugo", t), bow: 0, ...o });
K.corPose = (t, o = {}) => ({ x: -0.2, y: 0, z: 0.12, yaw: 0.35, open: blink(t, 1.7), mouth: mouth("cornelio", t), smile: 0.55, al: 0.55, ar: 0.55, lx: 0.3, ly: 0.1, squash: 0.03 * Math.sin(t * 3.1 + 1), crestWobble: 0.08 * Math.sin(t * 5.3), t, ...o });

export function start(R) {
  const go = () => {
    buildWorld(R.world || {});
    if (R.build) R.build(K);
    const render = (t) => {
      R.frame(t, K);
      for (const p of [K.parts, K.sparks, K.hearts, K.drops, K.dots]) endPool(p);
      renderer.render(scene, camera);
    };
    window.__render3d = render;
    if (location.search.indexOf("probe") >= 0) window.__dbg = { THREE, camera, get: () => ({ ugo: K.ugo, cor: K.cor, ...(R.probe ? R.probe(K) : {}) }) };
    window.addEventListener("hf-seek", (e) => render(e.detail && typeof e.detail.time === "number" ? e.detail.time : window.__hfThreeTime || 0));
    render(window.__hfThreeTime || 0);
    if (window.__resolveThree) window.__resolveThree();
  };
  Promise.all([document.fonts.load('400 100px "Tilt Neon"'), document.fonts.load('800 100px "Outfit"'), document.fonts.load('400 100px "Chewy"')])
    .catch(() => {})
    .then(go);
}
export { K };
