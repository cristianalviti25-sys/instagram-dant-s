// Tipi da bar #5 · Il gruppo dell'aperitivo: the 3D direction (the stage is in assets/kit/engine.js)
import { start } from "./assets/kit/engine.js";

const at = window.at;
const CP = [-0.32, 0, 0.12]; // Cornelio, the whole group by himself
const RX = 0.04; // the row of glasses runs from the front of the counter to the back
const slotZ = (i) => 0.34 - i * 0.075;

// twelve people, twelve hats, twelve orders
const ORDERS = [
  { w: "spritz", hat: "boater", kind: "wine", liq: "spritz", fill: 0.06, ice: 2, slice: 0xff8a1a },
  { w: "analcolico", hat: "beret", kind: "tumbler", liq: "analcolico", fill: 0.085, ice: 2, slice: 0xff8a1a },
  { w: "succo", hat: "cap", kind: "tall", liq: "succo", fill: 0.15, straw: 0x45e6ff },
  { w: "tonica", hat: "beanie", kind: "highball", liq: "tonica", fill: 0.13, ice: 6 },
  { w: "chinotto", hat: "tophat", kind: "tumbler", liq: "chinotto", fill: 0.09 },
  { w: "prosecco", hat: "crown", kind: "flute", liq: "prosecco", fill: 0.085, bubbles: true },
  { w: "frizzante", hat: "party", kind: "small", liq: "acqua", fill: 0.06, bubbles: true },
  { w: "naturale", hat: "headband", kind: "small", liq: "acqua", fill: 0.06 },
  { w: "bitter", hat: "bowler", kind: "shot", liq: "bitter", fill: 0.05 },
  { w: "birra", hat: "helmetVR", kind: "pint", liq: "birra", fill: 0.13, foam: 0.025 },
  { w: "T05-05:tè", hat: "sombrero", kind: "tall", liq: "te", fill: 0.15, ice: 2, slice: 0xffe14a },
  { w: "spremuta", hat: "toque", kind: "tumbler", liq: "spremuta", fill: 0.09, straw: 0xff4db8 },
];
const ALL_HATS = ORDERS.map((o) => o.hat);

let L; // liquid materials
const oldRow = [];
const newRow = [];

function liquids(k) {
  const { phys } = k;
  const liq = (c, op = 0.9) => phys(c, 0.12, { clearcoat: 1, transparent: true, opacity: op });
  return {
    spritz: liq(0xff6a1a),
    analcolico: liq(0xe23c2c),
    succo: liq(0xf2b84a),
    tonica: liq(0xe6f6ff, 0.35),
    chinotto: liq(0x3a170a),
    prosecco: liq(0xf3df8a, 0.8),
    acqua: liq(0xd6efff, 0.3),
    bitter: liq(0xc4142c),
    birra: liq(0xf0a51c, 0.92),
    te: liq(0xb4601c, 0.9),
    spremuta: liq(0xff8f1a),
  };
}

function makeDrink(k, o) {
  const { THREE, M, mesh, glassMat, std, RoundedBoxGeometry } = k;
  const g = k.buildGlass(o.kind);
  const layers = [{ h: o.fill, mat: L[o.liq] }];
  if (o.foam) layers.push({ h: o.foam, mat: M.foam });
  k.setGlass(g, layers);
  const u = g.userData;
  const top = u.top;
  const rimY = u.liftY + u.h;
  const r = u.sh ? u.sh.r1 : u.prof[u.prof.length - 1][0];
  const ice = glassMat(0.5);
  for (let i = 0; i < (o.ice || 0); i++) {
    const a = i * 2.4;
    const rr = (r - 0.016) * (i % 3 === 0 ? 0.2 : 0.75);
    mesh(new RoundedBoxGeometry(0.02, 0.02, 0.02, 2, 0.004), ice, g, [Math.cos(a) * rr, top - 0.006 - (i > 2 ? 0.02 : 0), Math.sin(a) * rr], null, [a, a * 0.7, 0.3], false).renderOrder = 6;
  }
  if (o.slice) {
    const s = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.005, 20, 1, false, 0, Math.PI), std(o.slice, 0.5, { emissive: o.slice, emissiveIntensity: 0.15 }), g, [r - 0.004, rimY - 0.006, 0], null, [Math.PI / 2, 0, Math.PI / 2]);
    s.castShadow = false;
  }
  if (o.straw) mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.2, 10), std(o.straw, 0.5), g, [0.01, rimY - 0.02, 0], null, [0, 0, -0.22], false);
  g.userData.drink = o;
  return g;
}

start({
  build(k) {
    L = liquids(k);
    for (const o of ORDERS) oldRow.push(makeDrink(k, o));
    // after Ugo's sweep: one analcolico at the front, then eleven spritz
    newRow.push(makeDrink(k, { kind: "tumbler", liq: "analcolico", fill: 0.085, ice: 2, slice: 0xff8a1a }));
    for (let i = 0; i < 11; i++) newRow.push(makeDrink(k, ORDERS[0]));
    for (const g of [...oldRow, ...newRow]) {
      g.visible = false;
      g.scale.setScalar(1.15);
    }
  },

  probe: () => ({}),

  frame(t, k) {
    const { T, E, bump, clamp01, lerp, emit, hash, ramp } = k;
    const W = {
      l1: at("T05-01"),
      l2: at("T05-02"),
      l3: at("T05-03"),
      l4: at("T05-04"),
      l5: at("T05-05"),
      bitter: at("bitter"),
      l6: at("T05-06"),
      fatto: at("fatto"),
      dodici: at("dodici"),
      bicchieri: at("bicchieri"),
      l6e: at("T05-06$"),
      l7: at("T05-07"),
      anzi: at("anzi"),
      spritz2: at("T05-07:spritz"),
      l8: at("T05-08"),
      undici: at("undici"),
      guida: at("guida"),
      end: at(["T05-08$", 0.5]),
    };
    const tw = ORDERS.map((o) => at(o.w)); // when each order is said
    // whose hat: the first four change on the cut, the rapid ones on each word
    let who = 0;
    for (let i = 0; i < ORDERS.length; i++) {
      const sw = i === 0 ? -1 : i < 5 ? at("T05-0" + (i + 1)) - 0.08 : tw[i] - 0.18;
      if (t >= sw) who = i;
    }
    const swapT = who === 0 ? -1 : who < 5 ? at("T05-0" + (who + 1)) - 0.08 : tw[who] - 0.18;

    // ---------------- Cornelio, one customer after another ----------------
    let C = k.corPose(t);
    C = { ...C, x: CP[0], z: CP[2], yaw: 0.45, lx: 0.8, ly: 0.2, hats: [ORDERS[who].hat] };
    if (t < W.l6 - 0.1) {
      const pop = bump(t, swapT + 0.04, 0.22);
      C.squash += 0.14 * pop;
      if (who === 0) {
        // the snob: nose up, eyes half closed, a finger raised
        C.pitch = -0.16;
        C.open = 0.5;
        C.smile = 0.55;
        C.ar = T(t, [[0.2, 0.5], [0.45, 1.7]]);
        C.lx = 0.3;
        C.ly = 0.5;
      } else if (who === 1) {
        // the shy one
        C.squash += -0.08;
        C.blush = 1;
        C.ly = -0.5;
        C.lx = T(t, [[W.l2, 0.2], [tw[1], 0.2], [tw[1] + 0.2, 0.8]]);
        C.ly = T(t, [[W.l2, -0.5], [tw[1], -0.5], [tw[1] + 0.2, 0.2]]);
        C.al = 0.25;
        C.ar = 0.25;
        C.alx = -0.8;
        C.arx = -0.8;
        C.smile = 0.6;
      } else if (who === 2) {
        // in a hurry: hopping
        C.y = 0.03 * Math.abs(Math.sin((t - W.l3) * 12));
        C.ar = 1.2 + 0.5 * Math.sin(t * 16);
        C.lx = 0.8 * Math.sign(Math.sin(t * 5));
        C.eyeScale = 1.1;
        C.smile = 0.7;
      } else if (who === 3) {
        // bored
        C.roll = 0.14;
        C.squash += -0.1;
        C.open = 0.45;
        C.smile = 0.3;
        C.al = 0.3;
        C.ar = 0.3;
        C.ly = -0.1;
      } else {
        // the rapid fire: a new face every half second
        C.eyeScale = 1.1 + 0.08 * (who % 2);
        C.smile = 0.6 + 0.4 * (who % 2);
        C.al = 0.6 + 1.6 * ((who + 1) % 2);
        C.ar = 0.6 + 1.6 * (who % 2);
        C.yaw = 0.45 + 0.12 * Math.sin(who * 2.3);
        C.roll = 0.06 * Math.sin(who * 1.7);
        C.lx = 0.9 * Math.sin(who * 1.3);
        C.ly = 0.3 * Math.cos(who * 2.1);
      }
    } else if (t < W.l7 - 0.1) {
      // impressed by the row of glasses
      C.hats = [ORDERS[11].hat];
      C.eyeScale = 1.2;
      C.smile = 0.8;
      C.lx = 0.9;
      C.ly = -0.3;
      C.open = 1;
    } else if (t < W.l8 - 0.1) {
      // "Anzi… facciamo dodici spritz!": every hat at once
      const grow = ramp(t, W.l7 - 0.1, W.anzi + 0.5);
      C.hats = ALL_HATS.slice(0, Math.max(1, Math.ceil(grow * 12)));
      C.smile = 1;
      C.al = T(t, [[W.l7, 0.6], [W.anzi + 0.4, 2.4]]);
      C.ar = C.al;
      C.squash += 0.12 * bump(t, W.spritz2 + 0.05, 0.35);
      C.lx = 0.2;
      C.ly = 0.1;
      C.eyeScale = 1.1;
    } else {
      C.hats = ALL_HATS;
      C.smile = T(t, [[W.l8, 1], [W.undici + 0.2, 0.35], [W.guida + 0.3, 0.7]]);
      C.eyeScale = 1.1;
      C.lx = 0.9;
      C.ly = -0.25;
      C.al = 0.5;
      C.ar = 0.5;
    }
    k.poseCor(C);

    // ---------------- Ugo: wings like an octopus ----------------
    let U = k.ugoPose(t);
    U = { ...U, yaw: -0.25, lx: -0.5, ly: -0.2 };
    if (t > W.l1 && t < W.l6 - 0.1) {
      const fast = ramp(t, W.l5 - 0.2, W.l5 + 0.3);
      const f = lerp(9, 27, fast);
      const amp = lerp(0.5, 1.1, fast);
      U.wl = 1.2 + amp * Math.sin(t * f);
      U.wr = 1.2 + amp * Math.sin(t * f + 2.1);
      U.wlx = -0.6 + 0.5 * Math.sin(t * f * 1.3 + 1);
      U.wrx = -0.6 + 0.5 * Math.sin(t * f * 1.3 + 3);
      U.lx = -0.5 + 0.3 * Math.sin(t * f * 0.5);
      U.open = 0.6;
    } else if (t >= W.l6 - 0.1 && t < W.l7) {
      // "Fatto.": proud
      U.wl = 0.6;
      U.wr = 0.6;
      U.wlx = 0.3;
      U.wrx = 0.3;
      U.yaw = -0.05;
      U.lx = 0;
      U.ly = -0.05;
      U.open = 0.5 * k.blink(t, 0.3);
      U.nod += 0.12 * bump(t, W.fatto + 0.15, 0.4);
    } else if (t >= W.l7 && t < W.l8 - 0.1) {
      U.open = T(t, [[W.l7, 0.55], [W.spritz2, 0.55], [W.spritz2 + 0.3, 0.3]]);
      U.lx = -0.7;
      U.ly = 0.2;
    } else if (t >= W.l8 - 0.1) {
      // the sweep, then deadpan
      U.open = 0.38 * k.blink(t, 0.3);
      U.wr = 0.12 + 1.6 * bump(t, W.undici + 0.05, 0.6);
      U.wrx = -1.0 * bump(t, W.undici + 0.05, 0.6);
      U.yaw = T(t, [[W.l8, -0.25], [W.undici + 0.3, -0.25], [W.guida, 0.0]]);
      U.lx = T(t, [[W.l8, -0.5], [W.guida, 0]]);
      U.ly = 0;
    }
    k.poseUgo(U);

    // ---------------- the row of glasses ----------------
    const sweep0 = W.undici - 0.08;
    for (let i = 0; i < 12; i++) {
      const g = oldRow[i];
      const pop = ramp(t, tw[i] + 0.05, tw[i] + 0.25, "back");
      const gone = ramp(t, sweep0 + i * 0.03, sweep0 + i * 0.03 + 0.35, "in");
      g.visible = pop > 0.01 && gone < 1;
      g.position.set(RX + 0.9 * gone, 0.0 + 0.05 * Math.sin(Math.PI * gone), slotZ(i));
      g.rotation.set(0, 0, -1.2 * gone);
      g.scale.setScalar(1.15 * Math.max(0.001, pop));
      const n = newRow[i];
      const np = ramp(t, W.undici + 0.35 + i * 0.035, W.undici + 0.55 + i * 0.035, "back");
      n.visible = np > 0.01;
      n.position.set(RX, 0, slotZ(i));
      n.scale.setScalar(1.15 * Math.max(0.001, np));
    }
    // the analcolico at the front glows a little for "chi guida"
    const hl = ramp(t, W.guida - 0.05, W.guida + 0.2);
    newRow[0].scale.multiplyScalar(1 + 0.12 * bump(t, W.guida + 0.05, 0.35));

    // ---------------- particles ----------------
    for (let i = 0; i < 12; i++) {
      if (t > tw[i] && t < tw[i] + 0.6) emit(k.sparks, t, { t0: tw[i] + 0.08, t1: tw[i] + 0.12, n: 5, life: 0.4, at: () => [RX, 0.12, slotZ(i)], v: [0, 0.05, 0], spread: 0.35, size: [0.022, 0.006], alpha: 1, color: [0xffd27a, 0xff8fd0, 0x7ff0ff][i % 3], seed: 200 + i, add: true, spin: 4 });
    }
    // a puff at every change of hat
    if (t < W.l6 && who > 0 && t < swapT + 0.4) emit(k.parts, t, { t0: swapT, t1: swapT + 0.05, n: 8, life: 0.4, at: () => [CP[0], 0.32, CP[2]], v: [0, 0.05, 0], spread: 0.4, size: [0.03, 0.09], alpha: 0.5, color: 0xffffff, seed: 300 + who });
    // speed lines around Ugo's wings
    if (t > W.l5 && t < W.l6 - 0.1) emit(k.sparks, t, { t0: W.l5, t1: W.l6 - 0.1, n: 50, life: 0.25, at: (b, i) => [0.3 + (i % 2 ? 0.22 : -0.22), 0.2 + hash(i, 1) * 0.2, -0.2], v: [0, 0, 0.05], spread: 0.3, size: [0.03, 0.01], alpha: 0.8, color: 0xffffff, seed: 311, add: true, spin: 2 });
    // bubbles in the prosecco, the sparkling water and the tonic
    for (const [i, s] of [[5, 321], [6, 323], [3, 325]]) {
      const g = oldRow[i];
      if (!g.visible || g.scale.x < 0.5) continue;
      const top = g.userData.top * 1.15;
      emit(k.dots, t, { t0: tw[i] + 0.2, t1: Math.min(W.undici, W.end), n: Math.round((Math.min(W.undici, W.end) - tw[i]) * 7), life: 0.7, at: (b, j) => [g.position.x + (hash(j, 1) - 0.5) * 0.03, 0.03 + (g.userData.liftY || 0) * 1.15, g.position.z + (hash(j, 2) - 0.5) * 0.03], v: [0, (top - 0.03) / 0.7, 0], spread: 0.004, ballistic: true, size: [0.004, 0.004], alpha: 0.8, fade: 0.2, color: 0xffffff, seed: s });
    }
    if (hl > 0 && t < W.end) emit(k.sparks, t, { t0: W.guida, t1: W.guida + 0.3, n: 10, life: 0.6, at: (b, i) => [RX + (hash(i, 1) - 0.5) * 0.12, 0.04 + hash(i, 2) * 0.14, slotZ(0) + 0.03], v: [0, 0.03, 0], spread: 0.02, size: [0.03, 0.008], alpha: 1, color: 0xffd27a, seed: 331, add: true, spin: 3 });

    // ---------------- camera ----------------
    const face = [CP[0], 0.2, CP[2]];
    k.shots(t, [
      { at: 0, c: face, d: 1.1, az: 0.45, el: 0.06, sy: 1150, to: { d: 1.0 } },
      { at: W.l2 - 0.08, c: face, d: 0.95, az: -0.05, el: 0.2, sy: 1120, to: { d: 0.9 } },
      { at: W.l3 - 0.08, c: face, d: 1.05, az: 0.7, el: 0.02, sy: 1100, to: { d: 0.95 } },
      { at: W.l4 - 0.08, c: face, d: 1.0, az: 0.15, el: 0.1, sy: 1120, to: { d: 0.92, az: 0.3 } },
      { at: W.l5 - 0.08, c: [CP[0] + 0.02, 0.22, CP[2]], d: 1.25, az: 0.3, el: 0.08, sy: 1140, to: { d: 1.12 }, shake: 0.0015 },
      { at: W.bitter - 0.15, c: [0.18, 0.24, -0.1], d: 1.9, az: -0.18, el: 0.3, sy: 1040, to: { d: 1.75 }, shake: 0.002 },
      { at: W.l6 - 0.1, c: [RX, 0.08, -0.04], d: 1.55, az: 0.18, el: 0.5, sy: 1040, to: { d: 1.42, az: 0.1 } },
      { at: W.l7 - 0.1, c: [CP[0], 0.3, CP[2]], d: 2.0, az: 0.35, el: 0.05, sy: 1100, to: { c: [CP[0], 0.55, CP[2]], d: 2.15 }, ease: "io", dur: W.spritz2 - W.l7 + 0.3 },
      { at: W.l8 - 0.1, c: [0.12, 0.14, -0.06], d: 1.9, az: -0.12, el: 0.45, sy: 1020, to: { d: 1.8 } },
      { at: W.guida - 0.12, c: [RX, 0.08, slotZ(0)], d: 0.72, az: 0.25, el: 0.18, sy: 1000, to: { d: 0.66 } },
      { at: W.end - 0.15, c: [0.04, 0.26, -0.18], d: 3.0, az: 0.04, el: 0.15, sy: 1250, to: { d: 2.8 } },
    ]);
  },
});
