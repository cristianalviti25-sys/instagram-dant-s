// Lezione #3 · Cappuccino o latte macchiato?: the 3D direction (the stage is in assets/kit/engine.js)
import { start } from "./assets/kit/engine.js";

const at = window.at;
let G1, C1, C2, G2, shot, shotLip, pitcher, streamCoffee, streamMilk;

const LM = (milk, coffee, foam, M) => [
  { h: milk, mat: M.milk },
  { h: coffee, mat: M.coffee },
  { h: foam, mat: M.foam },
];

start({
  build(k) {
    const { THREE, M, mesh, group, scene } = k;
    // the latte macchiato Cornelio brings, and the cappuccino Ugo sets next to it
    G1 = k.buildGlass("tall");
    k.setGlass(G1, LM(0.085, 0.035, 0.045, M));
    C1 = k.buildCup({ art: "heart", top: "light", fill: 0.92 });
    C1.scale.setScalar(1.3);
    k.setCup(C1, { fill: 0.92, top: "light", art: true, dome: 1 });
    // the two made in front of us
    C2 = k.buildCup({ art: "heart", top: "crema", fill: 0 });
    C2.scale.setScalar(1.3);
    G2 = k.buildGlass("tall");
    shot = k.buildGlass("shot");
    shotLip = group(shot, [-0.034, 0.076, 0]);
    pitcher = k.buildPitcher([0, -1, 0]);
    k.setMilk(pitcher, 0.06, M.milk);
    streamCoffee = mesh(new THREE.CylinderGeometry(1, 1, 1, 12), M.stream, scene, [0, 0, 0], null, null, false);
    streamMilk = mesh(new THREE.CylinderGeometry(1, 1, 1, 12), M.milk, scene, [0, 0, 0], null, null, false);
  },

  probe: () => ({ pitcher, glass: G2 }),

  frame(t, k) {
    const { T, E, bump, clamp01, lerp, emit, hash, M, THREE } = k;
    const mu = k.machine.userData;
    const tray = mu.tray,
      spout = mu.spout;
    const W = {
      ugo1: at("L03-01:ugo"),
      l1e: at("L03-01$"),
      l2: at("L03-02"),
      macchiato: at("L03-02:macchiato"),
      sembrano: at("sembrano"),
      contrario: at("contrario"),
      l3: at("L03-03"),
      prima1: at("prima"),
      tazza: at("tazza"),
      poi1: at("poi"),
      montato: at("montato"),
      l4: at("L03-04"),
      prima2: at("L03-04:prima"),
      bicchiere: at("bicchiere"),
      poi2: at("L03-04:poi"),
      macchia: at("macchia"),
      l5: at("L03-05"),
      resta: at("resta"),
      strati: at("strati"),
      l6: at("L03-06"),
      prendo: at("prendo"),
      due: at("due"),
      l7: at("L03-07"),
      fame: at("fame"),
      cornelio: at("L03-07:cornelio"),
      end: at(["L03-07$", 0.5]),
    };
    const sceneA = t < W.l3 - 0.05;
    const sceneC = t >= W.l3 - 0.05 && t < W.l4 - 0.05;
    const sceneD = t >= W.l4 - 0.05 && t < W.l6 - 0.05;
    const sceneF = t >= W.l6 - 0.05;

    // ---------------- Cornelio ----------------
    let C = k.corPose(t);
    const walk0 = 0.08,
      walk1 = 1.05;
    if (t < W.l2) {
      const u = clamp01((t - walk0) / (walk1 - walk0));
      const x = lerp(-0.8, -0.14, E.out(u));
      const hop = t < walk1 ? 0.025 * Math.abs(Math.sin(t * 15)) : 0;
      C = { ...C, x, y: hop, z: 0.0, yaw: T(t, [[walk1, 0.6], [walk1 + 0.3, 0.3]]), smile: 1, eyeScale: 1.1 };
      C.ar = T(t, [[0, 1.0], [W.ugo1 - 0.2, 1.0], [W.ugo1, 2.4], [W.l1e + 0.2, 2.2]]);
      C.al = T(t, [[0, 0.6], [W.ugo1 - 0.2, 0.6], [W.ugo1, 2.4], [W.l1e + 0.2, 2.2]]);
      C.squash += 0.16 * bump(t, W.ugo1, 0.3);
      C.lx = T(t, [[walk1, 0.4], [walk1 + 0.3, 0.8]]);
      C.ly = 0.35;
    } else if (sceneA) {
      C = { ...C, x: -0.14, z: 0.0, yaw: 0.3 };
      C.smile = T(t, [[W.l2, 1], [W.macchiato, 1], [W.macchiato + 0.4, 0.2]]);
      C.al = T(t, [[W.l2, 2.2], [W.macchiato, 2.2], [W.macchiato + 0.5, 0.3]]);
      C.ar = C.al;
      C.squash += -0.12 * clamp01((t - W.macchiato) / 0.5) * (t < W.sembrano ? 1 : Math.max(0, 1 - (t - W.sembrano) / 0.4));
      C.eyeScale = T(t, [[W.macchiato, 1], [W.macchiato + 0.3, 1.25], [W.sembrano, 1.25], [W.sembrano + 0.3, 1.05]]);
      // eyes follow the swap
      C.lx = T(t, [[W.sembrano, 0.8], [W.contrario, 0.9], [W.contrario + 0.5, 0.4], [W.l3, 0.6]]);
      C.ly = 0.3;
      C.frown = t > W.macchiato + 0.3 && t < W.sembrano;
    } else if (!sceneF) {
      C = { ...C, x: -0.78, z: -0.05, yaw: 0.5, lx: 0.7, ly: 0.2, smile: 0.8 };
    } else {
      // hugs them both, hearts in the eyes
      const hug = k.ramp(t, W.l6, W.l6 + 0.35, "back");
      C = { ...C, x: 0.1, z: 0.02, yaw: 0.0, hearts: true, blush: 1, smile: 1, eyeScale: 1.15, lx: 0, ly: 0.1 };
      C.al = lerp(0.6, 1.35, hug) - 0.25 * k.ramp(t, W.due - 0.1, W.due + 0.2, "out");
      C.ar = C.al;
      C.alx = -0.35 * hug;
      C.arx = -0.35 * hug;
      C.squash += 0.12 * bump(t, W.due, 0.35) + 0.05 * Math.sin(t * 9) * (t > W.l7 ? 0 : 1);
      if (t > W.fame) {
        C.hearts = t < W.fame + 0.15;
        C.eyeScale = 1.2;
        C.smile = 0.5;
      }
    }
    k.poseCor(C);

    // ---------------- Ugo ----------------
    let U = k.ugoPose(t);
    if (sceneA) {
      U.lx = -0.7;
      U.ly = -0.2;
      U.open = (t < W.l2 ? 0.55 : 0.4) * k.blink(t, 0.3);
      U.wr = T(t, [[W.sembrano - 0.3, 0.12], [W.sembrano, 1.4], [W.contrario - 0.1, 1.4], [W.contrario + 0.2, 1.7], [W.contrario + 0.7, 0.12]]);
      U.wrx = T(t, [[W.sembrano - 0.3, 0], [W.sembrano, -0.9], [W.contrario + 0.7, 0]]);
      U.wry = 0.4 * Math.sin((t - W.contrario) * 9) * bump(t, W.contrario - 0.1, 0.8);
    } else if (sceneF && t < W.l7 - 0.2) {
      U = { ...U, lx: -0.5, ly: -0.3, open: 0.35 * k.blink(t, 0.3) };
    } else if (sceneF) {
      U.yaw = T(t, [[W.l7 - 0.2, -0.42], [W.l7 + 0.1, -0.05]]);
      U.lx = T(t, [[W.l7, 0], [W.cornelio - 0.1, 0], [W.cornelio + 0.1, -0.75]]);
      U.ly = 0;
      U.open = 0.38 * k.blink(t, 0.3);
      U.nod = 0.1 * bump(t, W.fame, 0.4) + k.talkNod("ugo", t);
    }
    k.poseUgo(U);

    // ---------------- props ----------------
    // A/B: the glass Cornelio carries, the cup Ugo adds, the swap
    G1.visible = sceneA;
    C1.visible = sceneA && t > W.sembrano - 0.02;
    if (sceneA) {
      const carry = t < W.l1e;
      let gp = carry ? [C.x + 0.17, 0.03 + (C.y || 0), C.z - 0.03] : [0.03, 0, -0.06];
      if (!carry) gp[1] = 0.03 * (1 - k.ramp(t, W.l1e, W.l1e + 0.18, "out"));
      let cp = [0.22, 0, -0.06];
      const s = k.ramp(t, W.contrario, W.contrario + 0.55, "io");
      if (s > 0) {
        gp = [lerp(0.03, 0.22, s), 0.06 * Math.sin(Math.PI * s), -0.06 + 0.08 * Math.sin(Math.PI * s)];
        cp = [lerp(0.22, 0.03, s), 0.06 * Math.sin(Math.PI * s), -0.06 - 0.08 * Math.sin(Math.PI * s)];
      }
      G1.position.set(gp[0], gp[1], gp[2]);
      C1.position.set(cp[0], cp[1], cp[2]);
      C1.scale.setScalar(1.3 * k.ramp(t, W.sembrano - 0.02, W.sembrano + 0.25, "back"));
      C1.rotation.y = 0.6;
    }

    // C: the cappuccino, under the machine: coffee first, then the milk
    C2.visible = sceneC || sceneF;
    G2.visible = sceneD || sceneF;
    pitcher.visible = false;
    streamCoffee.visible = false;
    streamMilk.visible = false;
    shot.visible = false;
    const pour = (lip, target, mat) => {
      const m = mat === "milk" ? streamMilk : streamCoffee;
      k.stretch(m, lip, target);
      const r = mat === "milk" ? 0.0065 + 0.0012 * Math.sin(t * 19) : 0.0035 + 0.0008 * Math.sin(t * 23);
      m.scale.x = r;
      m.scale.z = r;
    };
    if (sceneC) {
      const slide = k.ramp(t, W.poi1 - 0.45, W.poi1 - 0.1, "io");
      C2.position.set(tray.x, tray.y, tray.z + 0.1 * slide);
      C2.rotation.y = 0.5;
      const fc = T(t, [[W.prima1 + 0.15, 0], [W.tazza + 0.5, 0.32, "sine"]]);
      const fm = T(t, [[W.poi1 + 0.15, 0], [W.montato + 0.55, 0.62, "sine"]]);
      const art = k.ramp(t, W.montato - 0.1, W.montato + 0.5, "out");
      k.setCup(C2, { fill: fc + fm, top: fm > 0.05 ? "light" : "crema", art: art > 0.01, artOpacity: art, dome: art });
      if (t > W.prima1 + 0.1 && t < W.tazza + 0.55) {
        const top = k.wpos(C2.userData.top);
        pour(spout.clone(), new THREE.Vector3(top.x + 0.002 * Math.sin(t * 7), top.y, top.z), "coffee");
      }
      // the pitcher comes in from the front right and pours
      const pin = k.ramp(t, W.poi1 - 0.35, W.poi1 + 0.05, "out");
      const pout = k.ramp(t, W.montato + 0.5, W.montato + 0.85, "in");
      if (pin > 0 && pout < 1) {
        pitcher.visible = true;
        const cupP = C2.position;
        pitcher.position.set(cupP.x + 0.204 + 0.2 * (1 - pin) + 0.2 * pout, cupP.y + 0.128 + 0.08 * (1 - pin), cupP.z);
        const tilt = T(t, [[W.poi1 - 0.05, 0.2], [W.poi1 + 0.15, 0.95], [W.montato + 0.35, 1.05], [W.montato + 0.55, 0.3]]);
        pitcher.rotation.set(0, 0, tilt);
        k.setMilk(pitcher, 0.06 * (1 - k.ramp(t, W.poi1, W.montato + 0.5)) + 0.01);
        if (t > W.poi1 + 0.1 && t < W.montato + 0.45) {
          const top = k.wpos(C2.userData.top);
          pour(k.wpos(pitcher.userData.lip), new THREE.Vector3(top.x, top.y, top.z), "milk");
        }
      }
    }

    // D: the latte macchiato: the milk first, in the glass, then the coffee that "stains" it
    const G2pos = [0.0, 0, 0.0];
    if (sceneD) {
      G2.position.set(G2pos[0], 0, G2pos[2]);
      G2.rotation.y = 0;
      const milk = T(t, [[W.prima2 - 0.1, 0], [W.bicchiere + 0.6, 0.1, "sine"]]);
      const foam = T(t, [[W.prima2 + 0.4, 0], [W.bicchiere + 0.6, 0.045, "sine"]]);
      const coffee = T(t, [[W.poi2 + 0.3, 0], [W.macchia + 0.35, 0.035, "sine"]]);
      k.setGlass(G2, LM(milk - foam * 0.35, coffee, foam, M));
      const pin = k.ramp(t, W.prima2 - 0.45, W.prima2 - 0.1, "out");
      const pout = k.ramp(t, W.bicchiere + 0.55, W.bicchiere + 0.9, "in");
      if (pin > 0 && pout < 1) {
        pitcher.visible = true;
        pitcher.position.set(G2pos[0] + 0.204 + 0.2 * (1 - pin) + 0.25 * pout, 0.235 + 0.06 * (1 - pin), G2pos[2]);
        const tilt = T(t, [[W.prima2 - 0.2, 0.2], [W.prima2, 0.95], [W.bicchiere + 0.4, 1.1], [W.bicchiere + 0.6, 0.3]]);
        pitcher.rotation.set(0, 0, tilt);
        k.setMilk(pitcher, 0.01);
        if (t > W.prima2 - 0.05 && t < W.bicchiere + 0.5) {
          pour(k.wpos(pitcher.userData.lip), new THREE.Vector3(G2pos[0], 0.012 + Math.max(0.002, milk), G2pos[2]), "milk");
        }
      }
      // the espresso, poured from a shot glass
      const sin = k.ramp(t, W.poi2 - 0.35, W.poi2 + 0.05, "out");
      const sout = k.ramp(t, W.macchia + 0.35, W.macchia + 0.7, "in");
      if (sin > 0 && sout < 1) {
        shot.visible = true;
        const tilt = T(t, [[W.poi2 - 0.05, 0.3], [W.poi2 + 0.2, 1.95], [W.macchia + 0.25, 2.1], [W.macchia + 0.45, 0.5]]);
        shot.rotation.set(0, 0, tilt);
        shot.position.set(G2pos[0] + 0.055 + 0.15 * (1 - sin) + 0.2 * sout, 0.26 + 0.05 * (1 - sin), G2pos[2]);
        k.setGlass(shot, [{ h: 0.035 * (1 - k.ramp(t, W.poi2 + 0.1, W.macchia + 0.3)), mat: M.coffee }]);
        if (t > W.poi2 + 0.15 && t < W.macchia + 0.3) {
          const top = G2.userData.top || 0.15;
          pour(k.wpos(shotLip), new THREE.Vector3(G2pos[0] + 0.003 * Math.sin(t * 6), top, G2pos[2]), "coffee");
        }
      }
    }

    // F: Cornelio hugs both
    if (sceneF) {
      const sq = 0.03 * k.ramp(t, W.due - 0.1, W.due + 0.2, "out");
      C2.position.set(-0.07 + sq, 0, -0.01);
      C2.rotation.y = -0.3;
      k.setCup(C2, { fill: 0.94, top: "light", art: true, artOpacity: 1, dome: 1 });
      G2.position.set(0.27 - sq, 0, -0.01);
      k.setGlass(G2, LM(0.065, 0.035, 0.045, M));
    }

    // ---------------- particles ----------------
    if (sceneC) {
      const top = k.wpos(C2.userData.top);
      if (t > W.montato) emit(k.sparks, t, { t0: W.montato + 0.2, t1: W.montato + 0.7, n: 10, life: 0.7, at: (b, i) => [top.x + (hash(i, 1) - 0.5) * 0.1, top.y + 0.01, top.z + (hash(i, 2) - 0.5) * 0.1], v: [0, 0.03, 0], spread: 0.01, size: [0.026, 0.008], alpha: 1, color: 0xfff1c9, seed: 11, add: true, spin: 3 });
      k.steam(t, top, { t0: W.tazza, t1: W.l4, rate: 7, alpha: 0.14, seed: 21 });
    }
    if (sceneD && t > W.macchia - 0.1) {
      emit(k.sparks, t, { t0: W.macchia, t1: W.macchia + 0.5, n: 10, life: 0.6, at: (b, i) => [G2pos[0] + (hash(i, 1) - 0.5) * 0.12, 0.08 + hash(i, 2) * 0.1, G2pos[2] + 0.06], v: [0, 0.03, 0], spread: 0.01, size: [0.028, 0.008], alpha: 1, color: 0xbff8ff, seed: 13, add: true, spin: 3 });
    }
    if (sceneF) {
      emit(k.hearts, t, { t0: W.l6 + 0.1, t1: W.l7, n: 10, life: 1.1, at: (b, i) => [0.1 + (hash(i, 1) - 0.5) * 0.2, 0.22, 0.05], v: [0, 0.18, 0], spread: 0.05, size: [0.03, 0.05], alpha: 1, fade: 1.2, color: [0xff4db8, 0xff8fd0], seed: 17 });
      const top = k.wpos(C2.userData.top);
      k.steam(t, top, { t0: W.l6, t1: W.end + 3, rate: 6, alpha: 0.12, seed: 23 });
    }

    // ---------------- camera ----------------
    const cupC = [tray.x, 0.15, tray.z + 0.06];
    k.shots(t, [
      { at: 0, c: [-0.18, 0.12, -0.02], d: 1.5, az: 0.15, el: 0.1, sy: 1180, to: { c: [-0.1, 0.12, -0.03], d: 1.35 }, dur: 2.0 },
      { at: W.l2 - 0.05, c: [0.04, 0.2, -0.12], d: 2.15, az: 0.05, el: 0.14, sy: 940, to: { d: 2.0 } },
      { at: W.sembrano - 0.05, c: [0.12, 0.12, -0.07], d: 1.35, az: 0.0, el: 0.36, sy: 1060, to: { d: 1.25 } },
      { at: W.l3 - 0.05, c: cupC, d: 0.95, az: 0.32, el: 0.12, sy: 980, to: { d: 0.82 } },
      { at: W.poi1 - 0.5, c: [tray.x + 0.07, 0.19, tray.z + 0.1], d: 0.98, az: 0.08, el: 0.2, sy: 1000, to: { d: 0.9, el: 0.42 } },
      { at: W.l4 - 0.05, c: [0.02, 0.15, 0.0], d: 1.05, az: -0.12, el: 0.1, sy: 1000, to: { d: 0.95 } },
      { at: W.l5 - 0.05, c: [0.045, 0.1, 0.0], d: 0.82, az: -0.25, el: 0.08, sy: 1000, to: { az: 0.2, d: 0.78 } },
      { at: W.l6 - 0.05, c: [0.1, 0.12, -0.02], d: 1.6, az: 0.05, el: 0.14, sy: 1000, to: { d: 1.45 } },
      { at: W.l7 - 0.2, c: [0.28, 0.42, -0.28], d: 1.75, az: 0.0, el: 0.06, sy: 980, to: { d: 1.6 } },
      { at: W.end - 0.15, c: [0.04, 0.26, -0.18], d: 3.0, az: 0.04, el: 0.15, sy: 1250, to: { d: 2.8 } },
    ]);
  },
});
