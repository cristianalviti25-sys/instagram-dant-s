// Lezione #4 · La tazzina va servita calda: the 3D direction (the stage is in assets/kit/engine.js)
import { start } from "./assets/kit/engine.js";

const at = window.at;
let warmLight, fridge, door, frost, cold, warm, therm, column, balance, beam, panL, panR, shot, topRow, stream;

start({
  build(k) {
    const { THREE, M, mesh, group, scene, std, phys, glowMat, RoundedBoxGeometry, sph } = k;
    frost = phys(0xd2ecff, 0.55, { clearcoat: 0.6, emissive: 0x1c4a6a, emissiveIntensity: 0.25 });
    // the fridge on the counter: the door is hinged on the right
    fridge = group(scene, [0.03, 0, -0.2]);
    const white = std(0xf4f1ff, 0.35);
    // a hollow shell: back, sides, top and bottom
    mesh(new RoundedBoxGeometry(0.3, 0.34, 0.02, 2, 0.008), white, fridge, [0, 0.17, -0.11]);
    for (const x of [-0.14, 0.14]) mesh(new RoundedBoxGeometry(0.02, 0.34, 0.24, 2, 0.008), white, fridge, [x, 0.17, 0]);
    for (const y of [0.01, 0.33]) mesh(new RoundedBoxGeometry(0.3, 0.02, 0.24, 2, 0.008), white, fridge, [0, y, 0]);
    mesh(new THREE.PlaneGeometry(0.26, 0.3), glowMat(0x9fe8ff, 0.9), fridge, [0, 0.17, -0.099], null, null, false);
    const cool = new THREE.PointLight(0x9fe8ff, 0.0, 0.6, 2);
    cool.position.set(0, 0.2, 0.05);
    fridge.add(cool);
    fridge.userData.light = cool;
    for (const y of [0.11, 0.21]) mesh(new THREE.BoxGeometry(0.26, 0.006, 0.2), k.glassMat(0.5), fridge, [0, y, 0.0], null, null, false);
    const hinge = group(fridge, [0.15, 0.17, 0.125]);
    door = hinge;
    mesh(new RoundedBoxGeometry(0.3, 0.34, 0.025, 3, 0.01), white, hinge, [-0.15, 0, 0.0125]);
    mesh(new THREE.CapsuleGeometry(0.006, 0.08, 4, 8), M.steel, hinge, [-0.27, 0.02, 0.035]);
    mesh(new THREE.BoxGeometry(0.3, 0.008, 0.004), M.cyanGlow, hinge, [-0.15, -0.12, 0.027], null, null, false);
    // frosty cups inside
    fridge.userData.cups = [];
    for (const [x, y] of [[-0.08, 0.114], [0.0, 0.114], [0.08, 0.114], [-0.08, 0.214], [0.0, 0.214], [0.08, 0.214]]) {
      const c = mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.04, 20), frost, fridge, [x, y + 0.02, 0.03]);
      fridge.userData.cups.push(c);
    }
    // the frozen cup, the warm cup
    cold = k.buildCup({ mat: frost, ringMat: M.cyanGlow, top: "crema", fill: 0, art: false });
    warm = k.buildCup({ top: "crema", fill: 0.8, art: false });
    // a cartoon thermometer
    therm = group(scene, [0, -1, 0]);
    mesh(new RoundedBoxGeometry(0.05, 0.2, 0.012, 2, 0.006), std(0xfffaf0, 0.6), therm, [0, 0.1, -0.008]);
    mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.15, 16), k.glassMat(0.35), therm, [0, 0.115, 0.004], null, null, false).renderOrder = 5;
    mesh(sph(0.016, 20, 14), M.red, therm, [0, 0.03, 0.004]);
    column = mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 1, 12), M.red, therm, [0, 0.04, 0.004]);
    for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.012, 0.002, 0.002), M.black, therm, [0.014, 0.06 + i * 0.024, 0.002], null, null, false);
    // a balance: the cup weighs more than the coffee
    balance = group(scene, [0, -1, 0]);
    mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.015, 32), M.gold, balance, [0, 0.0075, 0]);
    mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.24, 12), M.gold, balance, [0, 0.13, 0]);
    beam = group(balance, [0, 0.25, 0]);
    mesh(new THREE.BoxGeometry(0.36, 0.01, 0.012), M.gold, beam);
    mesh(sph(0.012, 16, 12), M.gold, balance, [0, 0.25, 0]);
    const pan = () => {
      const g = group(balance);
      for (const a of [0, 2.1, 4.2]) mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.13, 6), M.gold, g, [0.04 * Math.cos(a), -0.065, 0.04 * Math.sin(a)], null, [0.3 * Math.sin(a), 0, -0.3 * Math.cos(a)]);
      mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.008, 32), M.gold, g, [0, -0.13, 0]);
      return g;
    };
    panL = pan();
    panR = pan();
    shot = k.buildGlass("shot");
    k.setGlass(shot, [{ h: 0.03, mat: M.coffee }, { h: 0.006, mat: M.crema }]);
    // a row of cups on top of the machine, upside down, in the warm air
    topRow = [];
    const mt = k.machine;
    for (let i = 0; i < 6; i++) {
      const c = mesh(k.lathe([
        [0.001, 0.0],
        [0.03, 0.0],
        [0.033, 0.006],
        [0.04, 0.03],
        [0.046, 0.05],
        [0.044, 0.052],
        [0.001, 0.052],
      ]), M.ceramic, mt, [-0.3 + i * 0.12, 0.5 + 0.052, 0.14], null, [Math.PI, 0, 0]);
      topRow.push(c);
    }
    for (const c of mt.userData.topCups) c.visible = false;
    warmLight = new THREE.PointLight(0xffa24a, 0, 1.2, 2);
    warmLight.position.set(0, 0.75, 0.2);
    mt.add(warmLight);
    stream = mesh(new THREE.CylinderGeometry(1, 1, 1, 12), M.stream, scene, [0, 0, 0], null, null, false);
  },

  probe: () => ({}),

  frame(t, k) {
    const { T, E, bump, clamp01, lerp, emit, hash, M, THREE } = k;
    const mu = k.machine.userData;
    const tray = mu.tray,
      spout = mu.spout;
    const W = {
      ugo1: at("ugo"),
      frigo: at("frigo"),
      fresche: at("fresche"),
      l2: at("L04-02"),
      muore: at("muore"),
      freddo: at("freddo"),
      l3: at("L04-03"),
      pesa: at("pesa"),
      fredda: at("fredda"),
      ruba: at("ruba"),
      l4: at("L04-04"),
      sopra: at("sopra"),
      caldo1: at("caldo"),
      l5: at("L04-05"),
      fino: at("fino"),
      ultimo: at("all'ultimo"),
      sorso: at("sorso"),
      l6: at("L04-06"),
      metto: at("metto"),
      lassu: at("lassù"),
      anchio: at("anch'io"),
      l7: at("L04-07"),
      minuti: at("minuti"),
      sei: at("sei"),
      cornetto: at("cornetto"),
      caldo3: at("L04-07:caldo"),
      end: at(["L04-07$", 0.5]),
    };
    const A = t < W.l2 - 0.05;
    const B = !A && t < W.l3 - 0.05;
    const C1 = t >= W.l3 - 0.05 && t < W.fredda - 0.1;
    const C2 = t >= W.fredda - 0.1 && t < W.l4 - 0.05;
    const D = t >= W.l4 - 0.05 && t < W.l5 - 0.05;
    const Es = t >= W.l5 - 0.05 && t < W.l6 - 0.05;
    const F = t >= W.l6 - 0.05;
    const top = [-0.3, 0.505, -0.5]; // where Cornelio sunbathes, on the machine

    // ---------------- Cornelio ----------------
    let C = k.corPose(t);
    if (A) {
      C = { ...C, x: -0.25, z: 0.02, yaw: 0.45, smile: 0.95 };
      C.ar = T(t, [[W.frigo - 0.5, 0.5], [W.frigo - 0.2, 1.4], [W.frigo + 0.3, 1.2], [W.fresche, 2.3]]);
      C.arx = T(t, [[W.frigo - 0.5, 0], [W.frigo - 0.2, -0.9], [W.frigo + 0.3, -0.5], [W.fresche, 0]]);
      C.al = T(t, [[W.fresche - 0.2, 0.5], [W.fresche, 2.3]]);
      C.squash += 0.12 * bump(t, W.fresche, 0.3);
      C.lx = T(t, [[0, 0.3], [W.frigo, 0.9], [W.fresche - 0.2, 0.9], [W.fresche, 0.2]]);
      C.ly = 0.3;
      C.eyeScale = 1.08;
    } else if (!F) {
      C = { ...C, x: -0.8, z: -0.05 };
    } else {
      // jumps on top of the machine, puts on his sunglasses, sunbathes, turns golden
      const j0 = W.metto - 0.05,
        j1 = W.lassu + 0.15;
      const from = [-0.1, 0, -0.12];
      const u = clamp01((t - j0) / (j1 - j0));
      const p = t < j0 ? from : t < j1 ? from.map((v, i) => lerp(v, top[i], E.sine(u))) : top;
      const arc = t > j0 && t < j1 ? 0.22 * Math.sin(Math.PI * u) : 0;
      C = { ...C, x: p[0], y: p[1] + arc, z: p[2], yaw: t < j1 ? -0.6 : 0.2 };
      C.squash += 0.25 * bump(t, j1, 0.25) - 0.15 * bump(t, j0, 0.15);
      C.al = t > j0 && t < j1 ? 2.4 : 0.6;
      C.ar = C.al;
      C.smile = 1;
      C.eyeScale = 1.1;
      const lie = k.ramp(t, W.anchio, W.anchio + 0.45, "io");
      C.pitch = -0.75 * lie;
      C.y += 0.02 * lie;
      C.sunglasses = t > W.anchio + 0.05;
      if (lie > 0) {
        C.al = lerp(0.6, 2.6, lie);
        C.ar = C.al;
        C.alx = -0.5 * lie;
        C.arx = -0.5 * lie;
        C.lx = 0;
        C.ly = 0.6;
      }
      C.glow = k.ramp(t, W.sei, W.caldo3 + 0.3, "io");
      C.squash += 0.04 * Math.sin(t * 3) * lie;
      if (t > W.l7 - 0.1) C.mouth = 0;
    }
    k.poseCor(C);

    // ---------------- Ugo ----------------
    let U = k.ugoPose(t);
    if (A) {
      U = { ...U, lx: -0.7, ly: -0.25, open: T(t, [[W.frigo, 0.55], [W.frigo + 0.2, 0.85], [W.fresche + 0.5, 0.85], [W.fresche + 0.8, 0.45]]) * k.blink(t, 0.3) };
    } else if (F && t < W.l7 - 0.2) {
      U = { ...U, lx: -0.85, ly: 0.35, yaw: -0.6, open: 0.4 * k.blink(t, 0.3) };
    } else if (F) {
      U.yaw = T(t, [[W.l7 - 0.2, -0.42], [W.l7 + 0.1, -0.05]]);
      U.lx = 0;
      U.ly = 0.05;
      U.open = 0.36 * k.blink(t, 0.3);
      U.wr = T(t, [[W.minuti - 0.3, 0.12], [W.minuti, 1.3], [W.sei, 1.3], [W.sei + 0.3, 0.12]]);
      U.wrx = T(t, [[W.minuti - 0.3, 0], [W.minuti, -1.0], [W.sei + 0.3, 0]]);
    }
    k.poseUgo(U);

    // ---------------- props ----------------
    const open = k.ramp(t, W.frigo - 0.15, W.frigo + 0.35, "back");
    door.rotation.y = 1.85 * open;
    fridge.visible = A;
    fridge.userData.light.intensity = 1.2 * open;
    warmLight.intensity = (D || F) && t < W.end ? 1.6 : 0;

    cold.visible = B || C1 || C2;
    warm.visible = Es;
    therm.visible = B || Es;
    balance.visible = C1;
    shot.visible = C1;
    for (const c of topRow) c.visible = true;

    // B: the coffee lands in a frozen cup, the steam dies, the thermometer collapses
    let level = 0.82;
    if (B) {
      cold.position.copy(tray);
      cold.rotation.y = 0.4;
      k.setCup(cold, { fill: T(t, [[W.l2 - 0.15, 0], [W.l2 + 0.6, 0.72, "sine"]]), top: "crema" });
      therm.position.set(tray.x + 0.12, tray.y, tray.z + 0.02);
      therm.rotation.y = -0.25;
      level = T(t, [[W.muore - 0.05, 0.85], [W.muore + 0.5, 0.08, "in"], [W.muore + 0.75, 0.13, "out"]]);
    }
    if (Es) {
      warm.position.set(-0.06, 0, -0.06);
      warm.rotation.y = 0.5;
      const sips = T(t, [[W.fino - 0.05, 0.8], [W.fino + 0.2, 0.58], [W.ultimo + 0.15, 0.58], [W.ultimo + 0.4, 0.33], [W.sorso - 0.05, 0.33], [W.sorso + 0.2, 0.05]]);
      k.setCup(warm, { fill: sips, top: "crema" });
      therm.position.set(0.045, 0, 0.0);
      therm.rotation.y = -0.2;
      level = 0.82 + 0.05 * bump(t, W.sorso + 0.25, 0.4);
    }
    column.scale.y = 0.15 * level;
    column.position.y = 0.04 + (0.15 * level) / 2;

    // C1: the balance: the cup goes down
    if (C1) {
      const S = 0.72;
      balance.position.set(0.0, 0, -0.08);
      balance.scale.setScalar(S);
      // positive tilt: the left end (the cup) goes down
      const tilt = T(t, [[W.pesa - 0.05, 0], [W.pesa + 0.6, 0.32, "el"]]);
      beam.rotation.z = tilt;
      const L = 0.17;
      panL.position.set(-L * Math.cos(tilt), 0.25 - L * Math.sin(tilt), 0);
      panR.position.set(L * Math.cos(tilt), 0.25 + L * Math.sin(tilt), 0);
      cold.position.set(S * panL.position.x + balance.position.x, S * (panL.position.y - 0.126), balance.position.z);
      cold.rotation.y = 0.4;
      cold.scale.setScalar(0.62);
      k.setCup(cold, { fill: 0, top: "crema" });
      shot.position.set(S * panR.position.x + balance.position.x, S * (panR.position.y - 0.126), balance.position.z);
      shot.scale.setScalar(0.8);
    } else cold.scale.setScalar(1);
    // C2: the cold cup steals the heat
    if (C2) {
      cold.position.set(-0.02, 0, -0.06);
      cold.rotation.y = 0.4;
      k.setCup(cold, { fill: 0.72, top: "crema" });
    }

    // ---------------- particles ----------------
    if (A && t > W.frigo - 0.1) {
      // cold air out of the fridge, sparkles of frost
      emit(k.parts, t, { t0: W.frigo, t1: W.l2, n: 70, life: 1.5, at: (b, i) => [0.03 + (hash(i, 1) - 0.5) * 0.26, 0.04 + hash(i, 2) * 0.26, -0.06], v: [0, -0.04, 0.16], spread: 0.08, up: -0.06, size: [0.03, 0.11], alpha: 0.32, color: [0xcfefff, 0xe8f8ff], seed: 31, swirl: 0.01 });
      emit(k.sparks, t, { t0: W.frigo + 0.1, t1: W.l2, n: 24, life: 0.8, at: (b, i) => [0.03 + (hash(i, 1) - 0.5) * 0.26, 0.06 + hash(i, 2) * 0.26, -0.07], v: [0, 0.01, 0.05], spread: 0.02, size: [0.02, 0.006], alpha: 1, color: 0xd8f6ff, seed: 33, add: true, spin: 3 });
    }
    if (B) {
      const tp = k.wpos(cold.userData.top);
      k.steam(t, tp, { t0: W.l2 + 0.3, t1: W.muore, rate: 14, alpha: 0.22, seed: 21, life: 0.6 });
      emit(k.sparks, t, { t0: W.freddo - 0.1, t1: W.freddo + 0.4, n: 16, life: 0.7, at: (b, i) => [tp.x + (hash(i, 1) - 0.5) * 0.16, tp.y + (hash(i, 2) - 0.6) * 0.08, tp.z + 0.06], v: [0, 0.01, 0], spread: 0.02, size: [0.026, 0.008], alpha: 1, color: 0xbff0ff, seed: 35, add: true, spin: 3 });
    }
    if (C2) {
      // the warmth leaves the coffee and disappears into the cold porcelain
      const tp = k.wpos(cold.userData.top);
      emit(k.sparks, t, { t0: W.fredda, t1: W.l4 - 0.2, n: 40, life: 0.55, at: (b, i) => [tp.x + (hash(i, 1) - 0.5) * 0.04, tp.y + 0.004, tp.z + (hash(i, 2) - 0.5) * 0.04], v: [0, -0.01, 0], spread: 0.32, up: -0.1, size: [0.024, 0.004], alpha: 1, fade: 0.8, color: [0xffb547, 0xff7a2a], seed: 37, add: true });
      emit(k.sparks, t, { t0: W.ruba, t1: W.l4 - 0.2, n: 14, life: 0.7, at: (b, i) => [tp.x + Math.cos(i * 2.4) * 0.075, tp.y - 0.02 - hash(i, 2) * 0.04, tp.z + Math.sin(i * 2.4) * 0.075], v: [0, 0, 0], spread: 0.01, size: [0.02, 0.006], alpha: 1, color: 0xbff0ff, seed: 39, add: true, spin: 2 });
      k.steam(t, tp, { t0: W.fredda - 0.2, t1: W.ruba, rate: 8, alpha: 0.14, seed: 27, life: 0.7 });
    }
    if (D || F) {
      // warm air above the machine
      const mt = k.machine.position;
      emit(k.parts, t, { t0: Math.max(W.l4 - 0.1, 0), t1: W.end + 3, n: 160, life: 1.3, at: (b, i) => [mt.x + (hash(i, 1) - 0.5) * 0.7, 0.56, mt.z + 0.14 + (hash(i, 2) - 0.5) * 0.12], v: [0, 0.09, 0], spread: 0.02, up: 0.02, size: [0.05, 0.15], alpha: 0.34, color: [0xffa850, 0xffd0a0], seed: 41, swirl: 0.015 });
    }
    if (D) emit(k.sparks, t, { t0: W.caldo1 - 0.1, t1: W.caldo1 + 0.5, n: 10, life: 0.6, at: (b, i) => [k.machine.position.x - 0.3 + (i % 6) * 0.12, 0.58, k.machine.position.z + 0.16], v: [0, 0.03, 0], spread: 0.01, size: [0.026, 0.008], alpha: 1, color: 0xffd27a, seed: 43, add: true, spin: 3 });
    if (Es) {
      const tp = k.wpos(warm.userData.top);
      k.steam(t, tp, { t0: W.l5 - 0.5, t1: W.l6, rate: 12, alpha: 0.2, seed: 45 });
    }
    if (F && t > W.sei) {
      emit(k.sparks, t, { t0: W.sei, t1: W.end + 3, n: 40, life: 0.7, at: (b, i) => [top[0] + (hash(i, 1) - 0.5) * 0.26, top[1] + 0.03 + hash(i, 2) * 0.14, top[2] + 0.06], v: [0, 0.03, 0], spread: 0.01, size: [0.03, 0.008], alpha: 1, color: 0xffe2a0, seed: 47, add: true, spin: 3 });
      emit(k.parts, t, { t0: W.sei, t1: W.end + 3, n: 30, life: 1.0, at: (b, i) => [top[0] + (hash(i, 1) - 0.5) * 0.2, top[1] + 0.12, top[2]], v: [0, 0.1, 0], spread: 0.02, size: [0.03, 0.08], alpha: 0.16, seed: 49, swirl: 0.012 });
    }

    // coffee stream into the frozen cup
    stream.visible = false;
    if (B && t > W.l2 - 0.2 && t < W.l2 + 0.6) {
      const tp = k.wpos(cold.userData.top);
      k.stretch(stream, spout.clone(), new THREE.Vector3(tp.x, tp.y, tp.z));
      stream.scale.x = stream.scale.z = 0.0035;
    }

    // ---------------- camera ----------------
    const mt = k.machine.position;
    k.shots(t, [
      { at: 0, c: [-0.1, 0.15, -0.1], d: 1.6, az: -0.22, el: 0.12, sy: 1150, to: { d: 1.45 }, dur: 2.0 },
      { at: W.frigo - 0.2, c: [-0.06, 0.15, -0.1], d: 1.4, az: -0.18, el: 0.14, sy: 1080, to: { d: 1.25 } },
      { at: W.l2 - 0.05, c: [tray.x + 0.05, 0.16, tray.z], d: 0.8, az: 0.25, el: 0.14, sy: 980, to: { d: 0.68 } },
      { at: W.l3 - 0.05, c: [0.0, 0.12, -0.08], d: 1.2, az: 0.0, el: 0.12, sy: 1020, to: { d: 1.1 } },
      { at: W.fredda - 0.1, c: [-0.02, 0.07, -0.06], d: 0.55, az: 0.0, el: 0.55, sy: 1000, to: { d: 0.48 } },
      { at: W.l4 - 0.05, c: [mt.x, 0.3, mt.z + 0.3], d: 1.2, az: 0.1, el: 0.1, sy: 1050, to: { c: [mt.x, 0.56, mt.z + 0.14], d: 1.0, el: 0.3 }, dur: 1.0, ease: "io" },
      { at: W.l5 - 0.05, c: [-0.03, 0.07, -0.05], d: 0.6, az: 0.2, el: 0.5, sy: 1000, to: { d: 0.54 } },
      { at: W.l6 - 0.05, c: [-0.22, 0.32, -0.35], d: 1.55, az: 0.15, el: 0.2, sy: 980, to: { c: [-0.3, 0.55, -0.5], d: 1.0, el: 0.32 }, dur: 1.6, ease: "io" },
      { at: W.l7 - 0.2, c: [0.28, 0.42, -0.28], d: 1.75, az: 0.0, el: 0.06, sy: 980, to: { d: 1.6 } },
      { at: W.sei - 0.05, c: [-0.3, 0.6, -0.5], d: 1.05, az: 0.2, el: 0.35, sy: 1060, to: { d: 0.95 } },
      { at: W.end - 0.15, c: [0.04, 0.26, -0.18], d: 3.0, az: 0.04, el: 0.15, sy: 1250, to: { d: 2.8 } },
    ]);
  },
});
