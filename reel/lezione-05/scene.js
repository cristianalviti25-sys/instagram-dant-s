// Lezione #5 · Il bombolone senza doccia di zucchero: the 3D direction (the stage is in assets/kit/engine.js)
import { start } from "./assets/kit/engine.js";

const at = window.at;
let bomb, bite, ring, plate, napkin, held, heldBite, jet;

// a bombolone: golden dough, sugar on top and bottom, the pale band around the side
function buildBombolone(k) {
  const { THREE, mesh, group, scene, std, sph } = k;
  const g = group(scene, [0, -1, 0]);
  const dough = std(0xd98f45, 0.75);
  const sugar = std(0xffffff, 0.9, { map: k.speckleTexture("#d8924c", ["#ffffff", "#fff8ee", "#f3e6d2", "#ffffff"], 5200, 2.6) });
  mesh(sph(0.07, 40, 28), sugar, g, [0, 0.05, 0], [1, 0.72, 1]);
  const band = mesh(new THREE.CylinderGeometry(0.0702, 0.0702, 0.018, 40, 1, true), std(0xf2d3a0, 0.8), g, [0, 0.05, 0]);
  band.material.side = THREE.DoubleSide;
  mesh(new THREE.TorusGeometry(0.069, 0.006, 8, 40), dough, g, [0, 0.059, 0], null, [Math.PI / 2, 0, 0]);
  mesh(new THREE.TorusGeometry(0.069, 0.006, 8, 40), dough, g, [0, 0.041, 0], null, [Math.PI / 2, 0, 0]);
  // a bite: cream showing on one side
  const b = mesh(sph(0.03, 20, 14), std(0xffe08a, 0.4), g, [-0.058, 0.055, 0.0], [0.6, 1, 1]);
  b.visible = false;
  g.userData.bite = b;
  return g;
}

start({
  build(k) {
    const { THREE, M, mesh, group, scene, std } = k;
    bomb = buildBombolone(k);
    bite = bomb.userData.bite;
    held = buildBombolone(k);
    heldBite = held.userData.bite;
    plate = mesh(k.lathe([
      [0.001, 0],
      [0.09, 0],
      [0.115, 0.008],
      [0.13, 0.016],
      [0.126, 0.019],
      [0.1, 0.012],
      [0.001, 0.01],
    ]), M.ceramic, scene, [0, -1, 0]);
    // the napkin: a thin sheet with a pink border
    napkin = group(scene, [0, -1, 0]);
    mesh(new THREE.BoxGeometry(0.3, 0.002, 0.3), std(0xfffaf3, 0.9), napkin);
    for (const [x, z, w, d] of [[0, 0.143, 0.3, 0.012], [0, -0.143, 0.3, 0.012], [0.143, 0, 0.012, 0.3], [-0.143, 0, 0.012, 0.3]]) mesh(new THREE.BoxGeometry(w, 0.0025, d), std(0xff4db8, 0.6), napkin, [x, 0.0005, z]);
    // the cyan ring that marks the side
    ring = mesh(new THREE.TorusGeometry(0.078, 0.004, 8, 48), M.cyanGlow, bomb, [0, 0.05, 0], null, [Math.PI / 2, 0, 0], false);
    jet = mesh(new THREE.CylinderGeometry(1, 1, 1, 12), std(0xffe08a, 0.35), scene, [0, 0, 0], null, null, false);
  },

  probe: () => ({ bomb: held }),

  frame(t, k) {
    const { T, E, bump, clamp01, lerp, emit, hash, M, THREE } = k;
    const W = {
      nevicato: at("nevicato"),
      l2: at("L05-02"),
      riso: at("riso"),
      bombolone: at("bombolone"),
      l3: at("L05-03"),
      tovagliolo: at("tovagliolo"),
      sempre: at("sempre"),
      l4: at("L05-04"),
      mordi: at("mordi"),
      lato: at("lato"),
      zucchero: at("zucchero"),
      l5: at("L05-05"),
      parlare: at("parlare"),
      ridere: at("ridere"),
      vola: at("vola"),
      fiato: at("fiato"),
      l6: at("L05-06"),
      guarda: at("guarda"),
      l6e: at("L05-06$"),
      l7: at("L05-07"),
      crema: at("crema"),
      end: at(["L05-07$", 0.5]),
    };
    const AB = t < W.l3 - 0.05;
    const CD = t >= W.l3 - 0.05 && t < W.l5 - 0.05;
    const E5 = t >= W.l5 - 0.05 && t < W.l6 - 0.05;
    const FG = t >= W.l6 - 0.05;
    const splat = W.l6e + 0.12; // the cream hits Ugo
    const corP = [-0.12, 0, -0.02];

    // ---------------- Cornelio ----------------
    let C = k.corPose(t);
    const sugared = t < W.fiato + 0.1;
    C = { ...C, x: corP[0], z: corP[2], yaw: 0.25, coat: sugared ? "sugar" : null };
    if (AB) {
      // stunned, coughing, all white
      const cough = bump(t, 0.3, 0.25) + bump(t, 0.62, 0.22);
      C.squash += 0.18 * cough;
      C.eyeScale = T(t, [[0, 1.3], [0.9, 1.3], [1.2, 1.05]]);
      C.open = t < 0.25 ? 1 : T(t, [[0.25, 0.3], [0.8, 0.3], [1.0, 1]]);
      C.smile = 0.3;
      C.al = 0.3 + 0.4 * cough;
      C.ar = 0.3 + 0.4 * cough;
      C.lx = T(t, [[0, -0.4], [1.5, -0.4], [1.9, 0.8]]);
      C.ly = T(t, [[0, 0.6], [1.5, 0.6], [1.9, 0.3]]);
      C.roll = 0.05 * Math.sin(t * 3);
      if (t > W.l2) {
        C.smile = 0.45;
        C.lx = 0.8;
        C.ly = 0.3;
      }
    } else if (CD) {
      C = { ...C, x: -0.55, z: 0.05 };
    } else if (E5) {
      // mouth shut, trying not to laugh... then the puff
      const hold = k.ramp(t, W.ridere - 0.1, W.fiato - 0.1);
      C.mouth = 0;
      C.smile = T(t, [[W.l5, 0.6], [W.parlare, 0.35]]);
      C.squash += 0.08 * hold + 0.03 * Math.sin(t * 22) * hold;
      C.roll = 0.04 * Math.sin(t * 17) * hold;
      C.eyeScale = 1 + 0.15 * hold;
      C.open = 1 - 0.6 * hold;
      C.blush = hold;
      const puff = k.ramp(t, W.fiato - 0.05, W.fiato + 0.15, "out");
      if (t > W.fiato - 0.05) {
        C.mouth = 0.9 * (1 - k.ramp(t, W.fiato + 0.3, W.fiato + 0.6));
        C.squash -= 0.15 * bump(t, W.fiato - 0.05, 0.35);
        C.open = 1;
        C.eyeScale = 1.1;
        C.blush = 0.3;
        C.smile = 0.9;
      }
      C.lx = 0.2;
      C.ly = 0.2;
    } else {
      // "Facile! Guarda..." and the bite
      C.smile = 0.95;
      C.eyeScale = 1.08;
      C.lx = T(t, [[W.l6, 0.0], [W.guarda, 0.0], [W.guarda + 0.2, -0.3]]);
      C.ly = 0.15;
      C.al = T(t, [[W.l6, 0.5], [W.l6 + 0.3, 1.5]]);
      C.ar = C.al;
      C.alx = -0.9 * k.ramp(t, W.l6, W.l6 + 0.3);
      C.arx = C.alx;
      C.squash += 0.1 * bump(t, splat - 0.1, 0.25);
      if (t > splat + 0.2) {
        C.lx = 0.9;
        C.ly = 0.35;
        C.eyeScale = 1.25;
        C.smile = 0.5;
        C.open = 1;
      }
    }
    k.poseCor(C);

    // ---------------- Ugo ----------------
    let U = k.ugoPose(t);
    if (AB) {
      U = { ...U, lx: -0.6, ly: -0.2, open: 0.4 * k.blink(t, 0.3) };
    } else if (E5) {
      U = { ...U, lx: -0.6, ly: -0.2, open: 0.4 * k.blink(t, 0.3) };
    } else if (FG) {
      const cream = k.ramp(t, splat, splat + 0.12, "out");
      U = { ...U, lx: -0.6, ly: -0.2, open: 0.4 * k.blink(t, 0.3), cream };
      U.squash += 0.1 * bump(t, splat, 0.2);
      if (t > W.l7 - 0.3) {
        U.yaw = T(t, [[W.l7 - 0.3, -0.42], [W.l7, -0.05]]);
        U.lx = 0;
        U.ly = 0.05;
        U.nod = 0;
        U.open = 0.34;
      }
    }
    k.poseUgo(U);

    // ---------------- props ----------------
    bomb.visible = AB || CD || E5;
    held.visible = FG && t < W.end;
    plate.visible = AB || CD || E5;
    napkin.visible = CD || E5;
    jet.visible = false;
    ring.visible = false;
    const benchP = [0.06, 0, 0.04];
    if (AB || E5) {
      plate.position.set(benchP[0] + 0.02, 0, benchP[2] + 0.02);
      bomb.position.set(benchP[0] + 0.02, 0.016, benchP[2] + 0.02);
      bomb.rotation.y = 2.4;
      bite.visible = true;
      napkin.position.set(benchP[0] + 0.02, 0.002, benchP[2] + 0.02);
    }
    if (CD) {
      // the napkin slides under the plate; the side lights up
      plate.position.set(benchP[0], 0.0025, benchP[2]);
      bomb.position.set(benchP[0], 0.0185, benchP[2]);
      bite.visible = false;
      const slide = k.ramp(t, W.tovagliolo - 0.15, W.tovagliolo + 0.35, "out");
      napkin.position.set(benchP[0] + 0.35 * (1 - slide), 0.001 + 0.03 * (1 - slide), benchP[2]);
      napkin.rotation.y = 0.5 * (1 - slide) + 0.06 * Math.sin((t - W.sempre) * 12) * bump(t, W.sempre, 0.5);
      bomb.rotation.y = t * 0.6;
      const r = k.ramp(t, W.lato - 0.1, W.lato + 0.25, "back");
      ring.visible = r > 0.01 && t < W.l5;
      ring.scale.setScalar(Math.max(0.001, r));
      bite.visible = t > W.lato + 0.3;
    }
    if (FG) {
      // held in front of the face; the bite on the near side squirts out the far side, at Ugo
      const lift = k.ramp(t, W.l6, W.l6 + 0.3, "out");
      const toMouth = k.ramp(t, W.guarda + 0.1, splat - 0.05, "in");
      held.position.set(corP[0] + 0.02 + 0.03 * toMouth, 0.03 + 0.07 * lift, corP[2] + 0.17 - 0.06 * toMouth);
      held.rotation.set(0, 0, 0);
      heldBite.position.set(0.058, 0.055, 0);
      heldBite.visible = t > splat;
      if (t > splat - 0.04 && t < splat + 0.35) {
        const ugoFace = new THREE.Vector3(0.3, 0.43, -0.12);
        const a = k.wpos(heldBite);
        const u = clamp01((t - (splat - 0.04)) / 0.08);
        const b = a.clone().lerp(ugoFace, u);
        k.stretch(jet, a, b);
        const r = 0.012 * (1 - k.ramp(t, splat + 0.1, splat + 0.35));
        jet.scale.x = r;
        jet.scale.z = r;
      }
    }

    // ---------------- particles ----------------
    if (t < 2.4) {
      // the sugar cloud: a burst at the start, then it settles
      emit(k.dots, t, { t0: 0, t1: 0.12, n: 160, life: 2.2, at: (b, i) => [corP[0] + 0.12, 0.12, corP[2] + 0.06], v: [0, 0.25, 0], spread: 1.0, up: -0.25, size: [0.008, 0.006], alpha: 0.95, fade: 0.6, color: [0xffffff, 0xfff6ea], seed: 51, floor: 0.004 });
      emit(k.parts, t, { t0: 0, t1: 0.25, n: 40, life: 1.8, at: (b, i) => [corP[0] + 0.08, 0.1, corP[2] + 0.05], v: [0, 0.12, 0.05], spread: 0.45, up: -0.02, size: [0.05, 0.16], alpha: 0.5, fade: 1.2, color: 0xffffff, seed: 53 });
      // the coughs
      for (const [c0, s] of [[0.3, 55], [0.62, 57]]) emit(k.parts, t, { t0: c0, t1: c0 + 0.08, n: 10, life: 0.8, at: () => [corP[0] + 0.05, 0.09, corP[2] + 0.12], v: [0.05, 0.08, 0.18], spread: 0.12, size: [0.03, 0.09], alpha: 0.55, color: 0xffffff, seed: s });
    }
    if (E5 && t > W.fiato - 0.1) {
      // the puff: the sugar flies off Cornelio
      emit(k.dots, t, { t0: W.fiato - 0.02, t1: W.fiato + 0.12, n: 200, life: 1.4, at: (b, i) => [corP[0] + (hash(i, 1) - 0.5) * 0.26, 0.03 + hash(i, 2) * 0.16, corP[2] + (hash(i, 3) - 0.5) * 0.1], v: [0, 0.25, 0.12], spread: 0.9, up: -0.35, size: [0.008, 0.006], alpha: 0.95, fade: 0.6, color: [0xffffff, 0xfff6ea], seed: 59, floor: 0.004 });
      emit(k.parts, t, { t0: W.fiato - 0.02, t1: W.fiato + 0.15, n: 40, life: 1.5, at: (b, i) => [corP[0] + (hash(i, 1) - 0.5) * 0.2, 0.08, corP[2]], v: [0, 0.1, 0.12], spread: 0.4, size: [0.05, 0.16], alpha: 0.55, fade: 1.2, color: 0xffffff, seed: 61 });
    }
    if (CD && t > W.zucchero - 0.1) {
      const p = bomb.position;
      emit(k.sparks, t, { t0: W.zucchero, t1: W.zucchero + 0.5, n: 12, life: 0.6, at: (b, i) => [p.x + (hash(i, 1) - 0.5) * 0.12, p.y + 0.06 + hash(i, 2) * 0.03, p.z + (hash(i, 3) - 0.5) * 0.1], v: [0, 0.02, 0], spread: 0.01, size: [0.024, 0.007], alpha: 1, color: 0xffffff, seed: 63, add: true, spin: 3 });
    }
    if (FG && t > splat - 0.02) {
      // the cream splat on Ugo, then the drips
      emit(k.drops, t, { t0: splat, t1: splat + 0.1, n: 26, life: 0.7, at: () => [0.3, 0.43, -0.12], v: [0, 0.2, 0.15], spread: 0.9, up: -2.2, ballistic: true, size: [0.026, 0.018], aspect: 1.2, alpha: 1, fade: 0.4, color: [0xffe08a, 0xfff0b8], seed: 65 });
      emit(k.drops, t, { t0: splat + 0.4, t1: W.end + 3, n: 18, life: 0.9, at: (b, i) => [0.3 + (hash(i, 1) - 0.5) * 0.1, 0.4 - hash(i, 2) * 0.05, -0.12], v: [0, -0.02, 0], spread: 0.01, up: -0.6, ballistic: true, size: [0.02, 0.018], aspect: 1.3, alpha: 1, fade: 0.5, color: 0xffe08a, seed: 67 });
    }

    // ---------------- camera ----------------
    k.shots(t, [
      { at: 0, c: [-0.06, 0.12, -0.0], d: 1.2, az: 0.12, el: 0.12, sy: 1160, to: { d: 1.1 }, dur: 2.4, shake: (x) => (x < 0.35 ? 0.006 : 0) },
      { at: W.l2 - 0.05, c: [0.06, 0.22, -0.12], d: 2.1, az: 0.05, el: 0.14, sy: 940, to: { d: 1.95 } },
      { at: W.l3 - 0.05, c: [0.06, 0.05, 0.04], d: 0.9, az: 0.1, el: 0.5, sy: 1000, to: { d: 0.8 } },
      { at: W.l4 - 0.05, c: [0.06, 0.06, 0.04], d: 0.5, az: -0.3, el: 0.22, sy: 1000, to: { az: 0.3, d: 0.46 } },
      { at: W.l5 - 0.05, c: [-0.08, 0.1, 0.0], d: 1.0, az: 0.15, el: 0.12, sy: 1000, to: { d: 0.9 } },
      { at: W.fiato - 0.3, c: [-0.08, 0.12, 0.0], d: 1.35, az: 0.15, el: 0.12, sy: 1000, to: { d: 1.45 }, shake: (x) => (x > W.fiato && x < W.fiato + 0.25 ? 0.005 : 0) },
      { at: W.l6 - 0.05, c: [0.04, 0.22, -0.08], d: 1.95, az: 0.1, el: 0.14, sy: 1000, to: { d: 1.65 }, shake: (x) => (x > splat && x < splat + 0.2 ? 0.006 : 0) },
      { at: W.l7 - 0.2, c: [0.28, 0.42, -0.28], d: 1.6, az: 0.0, el: 0.06, sy: 980, to: { d: 1.45 } },
      { at: W.end - 0.15, c: [0.04, 0.26, -0.18], d: 3.0, az: 0.04, el: 0.15, sy: 1250, to: { d: 2.8 } },
    ]);
  },
});
