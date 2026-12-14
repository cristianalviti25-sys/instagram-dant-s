// Tipi da bar #2 · Il cappuccino alle 22: the 3D direction (the stage is in assets/kit/engine.js)
import { start } from "./assets/kit/engine.js";

const at = window.at;
let cupA, cupB, alarm, hammer;

// a twin-bell alarm clock
function buildAlarm(k) {
  const { THREE, M, mesh, group, scene, std, sph } = k;
  const g = group(scene, [0, -1, 0]);
  const body = group(g, [0, 0.07, 0]);
  const red = std(0xff4db8, 0.35, { metalness: 0.2 });
  mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 40), red, body, [0, 0, 0], null, [Math.PI / 2, 0, 0]);
  mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.004, 40), std(0xfffaf0, 0.6), body, [0, 0, 0.016], null, [Math.PI / 2, 0, 0]);
  // hands at seven o'clock
  mesh(new THREE.BoxGeometry(0.004, 0.032, 0.002), M.black, body, [-0.008, -0.013, 0.019], null, [0, 0, -0.55]);
  mesh(new THREE.BoxGeometry(0.003, 0.04, 0.002), M.black, body, [0, 0.019, 0.02]);
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.026, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.gold, body, [0.034 * s, 0.052, 0], null, [0, 0, -0.5 * s]);
    mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8), M.black, body, [0.032 * s, -0.06, 0], null, [0, 0, 0.5 * s]);
  }
  hammer = mesh(new THREE.BoxGeometry(0.004, 0.03, 0.004), M.gold, body, [0, 0.07, 0]);
  return g;
}

start({
  world: { wall: { clock: [10, 0] } },
  build(k) {
    cupA = k.buildCup({ art: "heart", top: "light", fill: 0.92 });
    cupB = k.buildCup({ art: "heart", top: "light", fill: 0.92 });
    for (const c of [cupA, cupB]) {
      c.scale.setScalar(1.25);
      k.setCup(c, { fill: 0.92, top: "light", art: true, dome: 1 });
    }
    alarm = buildAlarm(k);
  },

  probe: () => ({}),

  frame(t, k) {
    const { T, E, bump, clamp01, lerp, emit, hash, M, THREE } = k;
    const W = {
      l1e: at("T02-01$"),
      l2: at("T02-02"),
      dieci: at("dieci"),
      l3: at("T02-03"),
      colazione: at("colazione"),
      pasto: at("pasto"),
      l4: at("T02-04"),
      niente: at("niente"),
      l5: at("T02-05"),
      contrario: at("contrario"),
      gufo: at("gufo"),
      l6: at("T02-06"),
      sette: at("sette"),
      mattina: at("mattina"),
      l7: at("T02-07"),
      due: at("due"),
      end: at(["T02-07$", 0.5]),
    };
    const corP = [-0.18, 0, 0.1];

    // ---------------- Cornelio, the customer ----------------
    let C = k.corPose(t);
    C = { ...C, x: corP[0], z: corP[2], yaw: 0.55, mustache: true, hats: ["cap"], lx: 0.85, ly: 0.3 };
    if (t < W.l1e + 0.2) {
      C.smile = 0.95;
      C.ar = T(t, [[0.2, 0.5], [0.5, 1.8], [W.l1e, 1.8], [W.l1e + 0.3, 0.5]]);
      C.squash += 0.08 * bump(t, 1.5, 0.3);
    } else if (t < W.l3) {
      // the stare: he shrinks, sweats, eyes darting
      const u = k.ramp(t, W.l1e + 0.3, W.l2);
      C.smile = lerp(0.9, 0.3, u);
      C.squash += -0.06 * u;
      C.eyeScale = 1 + 0.1 * u;
      C.lx = 0.85 * Math.cos(t * 2.2) * (t > W.l2 - 0.6 ? 1 : 0.3) + (t > W.l2 - 0.6 ? 0 : 0.6);
      C.al = 0.3;
      C.ar = 0.3;
      if (t > W.l2) {
        C.lx = 0.7;
        C.roll = 0.05 * Math.sin(t * 9);
      }
    } else if (t < W.l4) {
      C.smile = 0.4;
      C.lx = T(t, [[W.l3, 0.8], [W.colazione - 0.2, 0.8], [W.colazione, 0.2]]);
      C.ly = T(t, [[W.colazione - 0.2, 0.3], [W.colazione, -0.3]]);
      C.eyeScale = 1.05 + 0.1 * bump(t, W.colazione, 0.6);
    } else if (t < W.l5 - 0.1) {
      // disappointed
      const u = k.ramp(t, W.niente, W.niente + 0.6);
      C.smile = lerp(0.4, 0.15, u);
      C.frown = t > W.niente;
      C.squash += -0.14 * u;
      C.open = 1 - 0.4 * u;
      C.al = 0.2;
      C.ar = 0.2;
      C.ly = -0.3;
      C.lx = 0.3;
    } else if (t < W.l7) {
      C.smile = T(t, [[W.l5, 0.3], [W.gufo, 0.3], [W.gufo + 0.3, 0.7]]);
      C.lx = 0.85;
      C.ly = 0.35;
      C.eyeScale = 1.05;
    } else {
      // two cappuccini: delight
      C.smile = 1;
      C.hearts = t > W.due + 0.3;
      C.blush = 1;
      C.al = 2.2;
      C.ar = 2.2;
      C.squash += 0.15 * bump(t, W.due + 0.3, 0.35);
      C.lx = 0.4;
      C.ly = -0.2;
    }
    k.poseCor(C);

    // ---------------- Ugo ----------------
    let U = k.ugoPose(t);
    U = { ...U, lx: -0.65, ly: -0.15 };
    if (t > W.l1e && t < W.l3) {
      // the slow stare
      U.open = T(t, [[W.l1e, 0.6], [W.l2 - 0.2, 0.14, "sine"], [W.l3, 0.14]]);
      U.nod = 0;
      U.mouth = 0;
    } else if (t >= W.l3 && t < W.l5 - 0.1) {
      U.open = 0.4 * k.blink(t, 0.3);
    } else if (t >= W.l5 - 0.1 && t < W.l6) {
      // the alarm rings: eyes wide open, a big stretch
      U.open = T(t, [[W.l5 - 0.1, 0.2], [W.l5 + 0.15, 1]]);
      U.eyeScale = T(t, [[W.l5, 1], [W.l5 + 0.2, 1.18], [W.contrario + 0.4, 1.0]]);
      const st = bump(t, W.contrario + 0.25, 1.4);
      U.wl = 0.12 + 2.3 * st;
      U.wr = 0.12 + 2.3 * st;
      U.squash += -0.08 * st;
      U.tilt = 0.12 * st;
      U.lx = T(t, [[W.l5, -0.6], [W.gufo - 0.2, -0.6], [W.gufo, 0]]);
      U.ly = T(t, [[W.l5, -0.15], [W.gufo - 0.2, -0.15], [W.gufo, 0.05]]);
    } else if (t >= W.l6) {
      U.open = 0.75 * k.blink(t, 0.3);
      U.lx = 0;
      U.ly = 0.05;
      U.yaw = T(t, [[W.l6 - 0.1, -0.42], [W.l6 + 0.2, -0.1], [W.l7, -0.1], [W.l7 + 0.2, -0.42]]);
      U.wr = T(t, [[W.l7 - 0.1, 0.12], [W.l7 + 0.15, 1.6], [W.end, 1.6], [W.end + 0.4, 0.12]]);
      U.wrx = -0.6 * k.ramp(t, W.l7 - 0.1, W.l7 + 0.15);
    }
    k.poseUgo(U);

    // morning light when Ugo "wakes up"
    const morning = k.ramp(t, W.sette - 0.15, W.sette + 0.6);
    k.lights.key.intensity = 2.4 + 0.6 * morning;
    k.lights.key.color.setRGB(1, lerp(0.94, 0.86, morning), lerp(0.87, 0.7, morning));

    // ---------------- props ----------------
    // the breakfast cappuccino ("colazione"), then the two cappuccini
    const c1 = k.ramp(t, W.colazione - 0.1, W.colazione + 0.2, "back") * (1 - k.ramp(t, W.niente, W.niente + 0.35, "in"));
    const two = k.ramp(t, W.due - 0.05, W.due + 0.25, "back");
    const two2 = k.ramp(t, W.due + 0.2, W.due + 0.5, "back");
    cupA.visible = c1 > 0.01 || two > 0.01;
    cupB.visible = two2 > 0.01;
    if (t < W.l5) {
      cupA.position.set(0.01, 0, 0.08);
      cupA.scale.setScalar(1.25 * Math.max(0.001, c1));
    } else {
      cupA.position.set(-0.02, 0, 0.06);
      cupA.scale.setScalar(1.25 * Math.max(0.001, two));
    }
    cupA.rotation.y = 0.6;
    cupB.position.set(0.14, 0, 0.03);
    cupB.scale.setScalar(1.25 * Math.max(0.001, two2));
    cupB.rotation.y = 0.9;
    // the alarm clock rings
    const ain = k.ramp(t, W.l5 - 0.35, W.l5 - 0.1, "back") * (1 - k.ramp(t, W.l6 + 0.2, W.l6 + 0.5, "in"));
    alarm.visible = ain > 0.01;
    alarm.scale.setScalar(Math.max(0.001, ain));
    const ring = t > W.l5 - 0.1 && t < W.contrario + 0.6 ? 1 : 0;
    alarm.position.set(0.12 + 0.004 * Math.sin(t * 90) * ring, 0.006 * Math.abs(Math.sin(t * 45)) * ring, -0.1);
    alarm.rotation.set(0, -0.3, 0.06 * Math.sin(t * 70) * ring);
    hammer.rotation.z = 0.5 * Math.sin(t * 95) * ring;

    // ---------------- particles ----------------
    if (t > W.l1e + 0.6 && t < W.l3) {
      // sweat drops
      emit(k.drops, t, { t0: W.l1e + 0.8, t1: W.l3, n: 7, life: 0.7, at: (b, i) => [corP[0] + 0.07 * (i % 2 ? 1 : -1), 0.17, corP[2] + 0.04], v: [0, 0.05, 0.02], spread: 0.08, up: -0.6, ballistic: true, size: [0.022, 0.02], aspect: 1.3, alpha: 0.95, fade: 0.6, color: 0x9fe8ff, seed: 71 });
    }
    if (alarm.visible && ring) {
      emit(k.sparks, t, { t0: W.l5 - 0.1, t1: W.contrario + 0.6, n: 16, life: 0.4, at: (b, i) => [0.12 + (hash(i, 1) - 0.5) * 0.12, 0.13 + hash(i, 2) * 0.04, -0.08], v: [0, 0.05, 0], spread: 0.05, size: [0.02, 0.006], alpha: 1, color: 0xffd27a, seed: 73, add: true, spin: 3 });
    }
    if (t > W.mattina - 0.1 && t < W.l7) {
      emit(k.sparks, t, { t0: W.mattina, t1: W.mattina + 0.4, n: 12, life: 0.7, at: (b, i) => [0.3 + (hash(i, 1) - 0.5) * 0.3, 0.38 + hash(i, 2) * 0.2, -0.15], v: [0, 0.02, 0], spread: 0.01, size: [0.03, 0.008], alpha: 1, color: 0xffe2a0, seed: 75, add: true, spin: 3 });
    }
    for (const [c, s, v] of [[cupA, 21, cupA.visible], [cupB, 23, cupB.visible]]) {
      if (!v) continue;
      k.steam(t, k.wpos(c.userData.top), { t0: W.colazione, t1: W.end + 3, rate: 6, alpha: 0.14, seed: s });
    }

    // ---------------- camera ----------------
    k.shots(t, [
      { at: 0, c: [corP[0] + 0.02, 0.12, corP[2]], d: 1.15, az: 0.35, el: 0.1, sy: 1160, to: { d: 1.05 }, dur: 1.8 },
      { at: W.l1e + 0.05, c: [0.29, 0.44, -0.28], d: 1.7, az: -0.05, el: 0.04, sy: 1000, to: { d: 1.05, c: [0.29, 0.47, -0.28] }, ease: "sine" },
      { at: W.l2 - 0.05, c: [corP[0] + 0.02, 0.12, corP[2]], d: 0.95, az: 0.35, el: 0.1, sy: 1060, to: { d: 0.88 } },
      { at: W.l3 - 0.05, c: [0.02, 0.18, -0.02], d: 1.7, az: 0.08, el: 0.16, sy: 1080, to: { d: 1.6 } },
      { at: W.l4 - 0.05, c: [corP[0] + 0.02, 0.12, corP[2]], d: 1.0, az: 0.35, el: 0.12, sy: 1060, to: { d: 0.92 } },
      { at: W.l5 - 0.15, c: [0.2, 0.3, -0.2], d: 1.75, az: -0.05, el: 0.1, sy: 980, to: { d: 1.6 } },
      { at: W.l6 - 0.1, c: [0.29, 0.44, -0.28], d: 1.55, az: 0.0, el: 0.05, sy: 1060, to: { d: 1.4 } },
      { at: W.l7 - 0.1, c: [0.0, 0.17, -0.04], d: 1.85, az: 0.1, el: 0.16, sy: 1040, to: { d: 1.7 } },
      { at: W.end - 0.15, c: [0.04, 0.26, -0.18], d: 3.0, az: 0.04, el: 0.15, sy: 1250, to: { d: 2.8 } },
    ]);
  },
});
