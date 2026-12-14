// Lezione #2 · L'espresso perfetto: the 3D direction (the stage is in assets/kit/engine.js)
import { start } from "./assets/kit/engine.js";

const at = window.at;
let grinder, basket, tamper, cup, streamM, beanMat;

start({
  build(k) {
    const { THREE, M, mesh, group, scene, std, phys, glassMat, RoundedBoxGeometry, sph } = k;
    // the cup on the drip tray
    cup = k.buildCup({ pos: k.machine.userData.tray.toArray(), art: false, top: "water", fill: 0 });
    // the grinder, on the right of the machine, its chute over the portafilter
    grinder = group(scene, [0.1, 0, -0.5]);
    const dark = std(0x1d1822, 0.4, { metalness: 0.3 });
    mesh(new RoundedBoxGeometry(0.16, 0.05, 0.2, 3, 0.012), dark, grinder, [0, 0.025, 0.02]);
    mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.2, 32), dark, grinder, [0, 0.15, 0]);
    mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.012, 32), M.pinkGlow, grinder, [0, 0.255, 0], null, null, false);
    mesh(new RoundedBoxGeometry(0.05, 0.035, 0.12, 2, 0.008), M.steel, grinder, [0, 0.18, 0.1]);
    const hopper = k.lathe([
      [0.02, 0],
      [0.09, 0.1],
      [0.095, 0.11],
      [0.001, 0.11],
    ]);
    beanMat = std(0x4a2814, 0.5);
    mesh(new THREE.CylinderGeometry(0.075, 0.03, 0.07, 24), beanMat, grinder, [0, 0.3, 0], null, null, false);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = 0.025 + 0.045 * k.hash(i, 3);
      mesh(sph(0.012, 10, 8), beanMat, grinder, [Math.cos(a) * r, 0.335 + 0.01 * k.hash(i, 4), Math.sin(a) * r], [1, 0.7, 1.2], [0, a, 0]);
    }
    mesh(hopper, glassMat(0.28), grinder, [0, 0.26, 0], null, null, false).renderOrder = 5;
    // the portafilter on the counter, under the chute
    basket = group(scene, [0.1, 0, -0.33]);
    mesh(k.lathe([
      [0.001, 0],
      [0.036, 0],
      [0.045, 0.01],
      [0.047, 0.04],
      [0.042, 0.04],
      [0.04, 0.012],
      [0.001, 0.008],
    ]), M.steel, basket);
    mesh(new THREE.CapsuleGeometry(0.014, 0.12, 6, 12), M.black, basket, [0.11, 0.03, 0.04], null, [0, 0, Math.PI / 2], true).rotation.set(0, -0.35, Math.PI / 2);
    const puck = mesh(new THREE.CylinderGeometry(0.04, 0.038, 1, 32), M.grounds, basket, [0, 0.01, 0]);
    basket.userData = { puck };
    // the tamper
    tamper = group(scene, [0.1, 0.04, -0.33]);
    mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.014, 32), M.steel, tamper, [0, 0.007, 0]);
    mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.03, 16), M.steelDark, tamper, [0, 0.03, 0]);
    mesh(sph(0.026, 20, 14), std(0x7a3e1c, 0.4), tamper, [0, 0.055, 0], [1, 0.75, 1]);
    // the coffee stream from the spout
    streamM = mesh(new THREE.CylinderGeometry(1, 1, 1, 12), M.stream, scene, [0, 0, 0], null, null, false);
  },

  probe: () => ({ cup }),

  frame(t, k) {
    const { T, V, E, ramp, bump, win, clamp01, lerp, emit, hash, mouth } = k;
    const mu = k.machine.userData;
    const spout = mu.spout,
      tray = mu.tray;
    const W = {
      hookEnd: at("L02-02"),
      acqua: at("acqua"),
      espresso: at("l'espresso"),
      uno: at("uno"),
      sette: at("sette"),
      macinati: at("macinati"),
      pressati: at("pressati"),
      dritti: at("dritti"),
      due: at("due"),
      miele: at("miele"),
      tre: at("L02-05:tre"),
      nocciola: at("nocciola"),
      fitta: at("fitta"),
      buchi: at("buchi"),
      l6: at("L02-06"),
      l7: at("L02-07"),
      v25: at("L02-07:venticinque"),
      fai: at("fai"),
      end: at(["L02-07$", 0.5]),
    };
    const press = 0.62,
      jump = 0.42,
      land = 0.98;
    const fountain = [0.78, 2.3];
    const flyIn = 1.9,
      ugoLand = 2.72;

    // ---------------- Ugo ----------------
    let U = k.ugoPose(t);
    if (t < flyIn) U = { ...U, x: 1.4, y: 1.4, z: 0.2 };
    else if (t < ugoLand) {
      const u = E.out(clamp01((t - flyIn) / (ugoLand - flyIn)));
      const flap = Math.sin(t * 38);
      U = { ...U, x: lerp(1.05, 0.3, u), y: lerp(0.85, 0, u) + 0.06 * Math.sin(Math.PI * u), z: lerp(0.1, -0.28, u), yaw: lerp(-1.1, -0.42, u), roll: lerp(0.5, 0, u), wl: 1.2 + 0.8 * flap, wr: 1.2 + 0.8 * flap, open: 0.9 };
    } else if (t < W.uno) {
      // deadpan at the dirty water, then the master's raised wing
      U.squash += 0.2 * bump(t, ugoLand, 0.24);
      U.lx = T(t, [[ugoLand, -0.7], [W.espresso - 0.2, -0.7], [W.espresso + 0.1, 0.1]]);
      U.ly = T(t, [[ugoLand, -0.5], [W.espresso - 0.2, -0.5], [W.espresso + 0.1, -0.1]]);
      U.open = 0.42 * k.blink(t, 0.3);
      U.wr = T(t, [[W.espresso - 0.1, 0.12], [W.espresso + 0.2, 1.5], [W.uno - 0.4, 1.5], [W.uno - 0.1, 0.12]]);
      U.wrx = T(t, [[W.espresso - 0.1, 0], [W.espresso + 0.2, -1.0], [W.uno - 0.4, -1.0], [W.uno - 0.1, 0]]);
      U.yaw = T(t, [[ugoLand, -0.7], [W.espresso, -0.7], [W.espresso + 0.4, -0.25]]);
    } else if (t < W.due) {
      // step 1: next to the grinder
      U = { ...U, x: 0.5, z: -0.42, yaw: -0.95, lx: -0.6, ly: -0.55 };
      U.wl = T(t, [[W.uno, 0.12], [W.uno + 0.3, 1.2], [W.macinati + 0.6, 1.2], [W.macinati + 0.9, 0.12]]);
      U.wlx = T(t, [[W.uno, 0], [W.uno + 0.3, -0.9], [W.macinati + 0.6, -0.9], [W.macinati + 0.9, 0]]);
      U.ly = T(t, [[W.pressati - 0.2, -0.55], [W.pressati + 0.3, -0.2]]);
    } else if (t < W.l6) {
      U = { ...U, lx: -0.8, ly: -0.6, yaw: -0.6, open: 0.5 * k.blink(t, 0.3) };
    } else if (t < W.l7 - 0.3) {
      U = { ...U, yaw: -0.5, lx: -0.6, ly: -0.4, open: 0.4 * k.blink(t, 0.3) };
    } else {
      // to the camera
      U.yaw = T(t, [[W.l7 - 0.3, -0.42], [W.l7 + 0.1, -0.02]]);
      U.lx = T(t, [[W.l7 - 0.3, 0.2], [W.l7 + 0.1, 0]]);
      U.ly = 0.05;
      U.open = T(t, [[W.l7, 0.5], [W.v25 - 0.1, 0.5], [W.v25 + 0.1, 0.75], [W.v25 + 0.6, 0.5]]) * k.blink(t, 0.3);
      U.nod = 0.1 * bump(t, W.v25, 0.5) + 0.12 * bump(t, W.fai - 0.3, 0.5) + k.talkNod("ugo", t);
      U.wr = T(t, [[W.fai - 0.5, 0.12], [W.fai - 0.2, 1.6], [W.end + 1.2, 1.6], [W.end + 1.5, 0.12]]);
      U.wrx = T(t, [[W.fai - 0.5, 0], [W.fai - 0.2, -0.6], [W.end + 1.2, -0.6], [W.end + 1.5, 0]]);
    }
    k.poseUgo(U);

    // ---------------- Cornelio ----------------
    let C = k.corPose(t);
    if (t < W.hookEnd) {
      // jumps, hits the button, the fountain, so proud
      const up = t < land ? Math.sin(Math.PI * clamp01((t - jump) / (land - jump))) : 0;
      C = { ...C, x: -0.12, z: -0.18, y: 0.16 * up, yaw: T(t, [[0, -0.3], [press + 0.2, -0.3], [land + 0.1, 0.25]]) };
      C.squash = 0.2 * bump(t, land, 0.22) - 0.15 * bump(t, jump, 0.18);
      C.ar = T(t, [[jump, 0.5], [press, 2.9], [land, 2.6], [land + 0.3, 2.3]]);
      C.arx = T(t, [[jump, 0], [press, -0.8], [land, 0]]);
      C.al = T(t, [[land, 0.5], [land + 0.3, 2.3]]);
      C.smile = 0.9;
      C.eyeScale = 1.1;
      C.lx = T(t, [[0, -0.5], [land, -0.5], [land + 0.3, 0.3]]);
      C.ly = T(t, [[0, 0.6], [land, 0.6], [land + 0.3, 0.2]]);
    } else if (t < W.uno) {
      C = { ...C, x: -0.12, z: -0.18, yaw: 0.25, al: 2.3 - 1.8 * k.ramp(t, W.hookEnd, W.hookEnd + 0.5), ar: 2.3 - 1.8 * k.ramp(t, W.hookEnd, W.hookEnd + 0.5) };
      C.smile = T(t, [[W.hookEnd, 0.9], [W.acqua, 0.9], [W.acqua + 0.4, 0.25]]);
      C.frown = t > W.acqua + 0.3 && t < W.espresso + 0.3;
      C.lx = 0.8;
      C.ly = 0.4;
    } else if (t < W.due) {
      // step 1: watches, then jumps on the tamper
      const j0 = W.pressati,
        j1 = W.pressati + 0.42;
      const from = [-0.12, 0, -0.18],
        to = [0.1, 0.068, -0.33];
      const u = clamp01((t - j0) / (j1 - j0));
      const p = t < j0 ? from : t < j1 ? from.map((v, i) => lerp(v, to[i], E.sine(u))) : to;
      const arc = t < j1 && t > j0 ? 0.16 * Math.sin(Math.PI * u) : 0;
      const bounce = t > j1 ? 0.012 * Math.abs(Math.sin((t - j1) * 9)) * Math.max(0, 1 - (t - j1) / 1.2) : 0;
      C = { ...C, x: p[0], y: p[1] + arc + bounce, z: p[2], yaw: t < j1 ? 0.6 : 0.15 };
      C.squash = 0.28 * bump(t, j1, 0.25) + C.squash;
      C.al = t > j0 ? 2.2 : 0.55;
      C.ar = t > j0 ? 2.2 : 0.55;
      C.lx = t < j1 ? 0.9 : 0.1;
      C.ly = t < j1 ? 0.1 : 0.3;
      C.smile = t > j1 ? 0.95 : 0.6;
      if (t > j0 && t < j1) C.roll = -0.4 * Math.sin(Math.PI * u);
    } else if (t < W.l6 - 0.2) {
      C = { ...C, x: 0.0, z: -0.1, yaw: -0.35, lx: -0.7, ly: 0.35, eyeScale: 1.15, smile: 0.7 };
    } else if (t < W.l7 - 0.1) {
      // impatient: stamps, flails, frowns
      const st = Math.abs(Math.sin((t - W.l6) * 8.5));
      C = { ...C, x: 0.0, z: -0.1, yaw: 0.1, y: 0.025 * st, squash: 0.12 * (1 - st) - 0.04 };
      C.al = 1.4 + 0.9 * Math.sin(t * 11);
      C.ar = 1.4 + 0.9 * Math.sin(t * 11 + 1.6);
      C.frown = true;
      C.smile = 0.6;
      C.open = 1;
      C.eyeScale = 1.08;
      C.lx = 0.1;
      C.ly = 0.2;
      C.roll = 0.08 * Math.sin(t * 8.5);
    } else {
      C = { ...C, x: 0.0, z: -0.1, yaw: 0.2, lx: 0.9, ly: 0.35, smile: 0.4, frown: t < W.fai + 0.3 };
      C.y = 0.01 * Math.abs(Math.sin(t * 5));
      C.al = 0.4;
      C.ar = 0.4;
      if (t > W.end) {
        C.smile = 0.85;
        C.frown = false;
        C.ar = 2.4;
        C.al = 0.5;
      }
    }
    k.poseCor(C);

    // ---------------- props ----------------
    // the cup: dirty water in the hook, then a real espresso
    if (t < W.tre - 0.05) cup.position.copy(tray);
    else cup.position.set(-0.2, 0, 0.04);
    if (t < W.uno) {
      k.setCup(cup, { fill: T(t, [[fountain[0] + 0.15, 0], [fountain[1], 0.72, "out"]]), top: "water" });
    } else {
      const f = T(t, [[W.due + 0.75, 0], [W.due + 0.75 + 3.2, 0.82, "sine"]]);
      k.setCup(cup, { fill: f, top: f < 0.25 ? "coffee" : "crema" });
    }
    cup.visible = !(t > W.uno && t < W.due + 0.4);
    // grinder, portafilter, tamper: only in step 1
    const s1 = t >= W.uno && t < W.due;
    grinder.visible = s1;
    basket.visible = s1;
    const dose = T(t, [[W.sette + 0.2, 0.0], [W.macinati + 0.9, 1, "sine"]]);
    const puck = basket.userData.puck;
    puck.visible = dose > 0.02;
    const tamp = T(t, [[W.pressati + 0.42, 0], [W.pressati + 0.62, 1, "out"]]);
    const h = 0.03 * dose * (1 - 0.3 * tamp);
    puck.scale.set(1, Math.max(0.001, h), 1);
    puck.position.y = 0.01 + h / 2;
    tamper.visible = s1 && t > W.pressati - 0.35;
    tamper.position.set(0.1, 0.01 + h + 0.0005 + 0.12 * (1 - k.ramp(t, W.pressati - 0.35, W.pressati - 0.05, "out")), -0.33);
    tamper.scale.setScalar(k.ramp(t, W.pressati - 0.35, W.pressati - 0.15, "back"));
    // the machine's own portafilter is away while it is filled on the counter
    mu.pf.visible = !s1;
    // the button lights when pressed
    mu.button.position.z = 0.27 - 0.008 * bump(t, press - 0.05, 0.25);

    // coffee stream: the thin "mouse tail"
    streamM.visible = false;
    if (t > W.due + 0.7 && t < W.due + 0.75 + 3.3) {
      const s = spout.clone();
      const top = k.wpos(cup.userData.top);
      const r = 0.0032 + 0.0008 * Math.sin(t * 23);
      k.stretch(streamM, s, new k.THREE.Vector3(top.x + 0.002 * Math.sin(t * 7), top.y, top.z));
      streamM.scale.x = r;
      streamM.scale.z = r;
    }

    // ---------------- particles ----------------
    if (t < W.hookEnd + 0.6) {
      // the fountain
      emit(k.dots, t, { t0: fountain[0], t1: fountain[1], n: 240, life: 1.0, at: () => [spout.x, spout.y, spout.z + 0.01], v: [0.0, 1.25, 0.22], spread: 0.9, up: -3.0, ballistic: true, size: [0.022, 0.015], alpha: 1, fade: 0.3, color: [0x4a2410, 0x6b3a1a, 0x8a5426, 0x3a1a0a], seed: 3 });
      emit(k.drops, t, { t0: fountain[0] + 0.05, t1: fountain[1], n: 50, life: 0.9, at: () => [spout.x, spout.y + 0.02, spout.z + 0.01], v: [0.0, 1.05, 0.3], spread: 1.1, up: -3.0, ballistic: true, size: [0.04, 0.03], aspect: 1.3, alpha: 0.95, fade: 0.4, color: [0x6b3a1a, 0x8a5426], seed: 4 });
      emit(k.parts, t, { t0: fountain[0], t1: fountain[1], n: 30, life: 0.7, at: () => [spout.x, spout.y - 0.02, spout.z + 0.02], v: [0, 0.2, 0.1], spread: 0.5, up: -0.4, size: [0.02, 0.09], alpha: 0.35, color: 0xd8b48a, seed: 5 });
    }
    if (s1) {
      // ground coffee from the chute
      emit(k.dots, t, { t0: W.sette + 0.2, t1: W.macinati + 0.9, n: 150, life: 0.32, at: (b, i) => [0.1 + (hash(i, 1) - 0.5) * 0.012, 0.17, -0.38], v: [0, -0.05, 0.12], spread: 0.08, up: -1.6, ballistic: true, size: [0.011, 0.008], alpha: 1, fade: 0.2, color: [0x3b2414, 0x5a361d], seed: 7, floor: 0.012 });
      if (t > W.dritti) emit(k.sparks, t, { t0: W.dritti, t1: W.dritti + 0.5, n: 8, life: 0.6, at: (b, i) => [0.1 + (hash(i, 1) - 0.5) * 0.14, 0.05 + hash(i, 2) * 0.06, -0.28], v: [0, 0.03, 0], spread: 0.02, size: [0.03, 0.01], alpha: 1, color: 0xbff8ff, seed: 9, add: true, spin: 2 });
    }
    if (t > W.tre - 0.4 && t < W.end + 4) {
      const top = k.wpos(cup.userData.top);
      k.steam(t, top, { t0: W.due + 2, t1: W.end + 3, rate: 8, alpha: 0.16, seed: 21 });
      if (t > W.fitta - 0.1 && t < W.l6) emit(k.sparks, t, { t0: W.fitta, t1: W.buchi + 0.3, n: 12, life: 0.6, at: (b, i) => [top.x + (hash(i, 1) - 0.5) * 0.08, top.y + 0.005, top.z + (hash(i, 2) - 0.5) * 0.08], v: [0, 0.02, 0], spread: 0.01, size: [0.022, 0.008], alpha: 1, color: 0xfff1c9, seed: 11, add: true, spin: 3 });
    }

    // ---------------- camera ----------------
    const cupTop = [tray.x, tray.y + 0.07, tray.z];
    k.shots(t, [
      { at: 0, c: [-0.24, 0.29, -0.3], d: 1.95, az: 0.3, el: 0.12, sy: 1000, to: { d: 1.8 }, dur: 1.9, shake: (x) => (x > 0.78 && x < 2.2 ? 0.004 : 0) },
      { at: 1.95, c: [-0.24, 0.29, -0.3], d: 1.8, az: 0.3, el: 0.12, sy: 1000, to: { c: [-0.05, 0.27, -0.22], d: 2.75, az: 0.06, el: 0.14, sy: 860 }, dur: 0.9, ease: "io" },
      { at: W.acqua - 0.05, c: cupTop, d: 0.5, az: 0.25, el: 0.62, sy: 980, to: { d: 0.44 } },
      { at: W.espresso - 0.1, c: [0.0, 0.28, -0.22], d: 2.5, az: 0.0, el: 0.14, sy: 860, to: { d: 2.3 } },
      { at: W.uno - 0.05, c: [0.07, 0.17, -0.34], d: 1.5, az: 0.12, el: 0.22, sy: 960, to: { d: 1.28, c: [0.08, 0.15, -0.33] } },
      { at: W.due - 0.05, c: [tray.x, 0.15, tray.z], d: 0.78, az: 0.32, el: 0.05, sy: 930, to: { d: 0.64 } },
      { at: W.tre - 0.05, c: [-0.2, 0.08, 0.04], d: 0.44, az: 0.0, el: 1.25, sy: 1000, to: { az: 0.7, d: 0.38 } },
      { at: W.l6 - 0.05, c: [-0.05, 0.12, -0.05], d: 1.05, az: 0.1, el: 0.12, sy: 920, to: { d: 0.95 } },
      { at: W.l7 - 0.2, c: [0.28, 0.42, -0.28], d: 1.95, az: 0.0, el: 0.06, sy: 1060, to: { d: 1.8 } },
      { at: W.end - 0.15, c: [0.04, 0.26, -0.18], d: 3.0, az: 0.04, el: 0.15, sy: 1250, to: { d: 2.8 } },
    ]);
  },
});
