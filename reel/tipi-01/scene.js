// Tipi da bar #1 · Il macchiato caldo, al vetro, con la schiuma a parte: the 3D direction (the stage is in assets/kit/engine.js)
import { start } from "./assets/kit/engine.js";

const at = window.at;
let cup, glass, foamCup, pitcher, drip, blob;

start({
  build(k) {
    const { THREE, M, mesh, scene, sph } = k;
    cup = k.buildCup({ art: "dot", top: "crema", fill: 0.62 });
    glass = k.buildGlass("shot");
    foamCup = k.buildCup({ art: false, top: "foam", fill: 0.85, saucer: false });
    foamCup.scale.setScalar(0.85);
    pitcher = k.buildPitcher([0, -1, 0]);
    pitcher.scale.setScalar(0.8);
    k.setMilk(pitcher, 0.02, M.milk);
    drip = mesh(sph(0.007, 12, 10), M.milk, scene, [0, -1, 0], [1, 1.4, 1], null, false);
    blob = mesh(sph(0.026, 20, 14), M.foam, scene, [0, -1, 0], [1, 0.7, 1], null, false);
  },

  probe: () => ({ pitcher }),

  frame(t, k) {
    const { T, E, bump, clamp01, lerp, emit, hash, M, THREE } = k;
    const W = {
      l1e: at("T01-01$"),
      l2: at("T01-02"),
      caffe: at("T01-02:caffè"),
      goccio: at("goccio"),
      latte: at("latte"),
      l3: at("T01-03"),
      bicchierino: at("bicchierino"),
      tazza: at("tazza"),
      l4: at("T01-04"),
      tazzina: at("tazzina"),
      accanto: at("accanto"),
      l5: at("T01-05"),
      l6: at("T01-06"),
      perfetto: at("perfetto"),
      versa: at("versa"),
      dentro: at("dentro"),
      l7: at("T01-07"),
      un: at("T01-07:un"),
      end: at(["T01-07$", 0.5]),
    };
    const corP = [-0.18, 0, 0.1];
    const P = [0.06, 0, -0.04]; // where the order is made
    const served = k.ramp(t, W.l5, W.l5 + 0.45, "io"); // pushed toward the customer
    const SV = [-0.01, 0, 0.03];
    const base = [lerp(P[0], SV[0], served), 0, lerp(P[2], SV[2], served)];

    // ---------------- Cornelio, the fussy customer ----------------
    let C = k.corPose(t);
    C = { ...C, x: corP[0], z: corP[2], yaw: 0.55, mustache: true, glasses: true, lx: 0.85, ly: 0.3, smile: 0.4 };
    C.roll = 0.04 * Math.sin(t * 1.3);
    if (t < W.l2) {
      // pompous order, counting on his fingers
      C.ar = T(t, [[0.2, 0.5], [0.5, 1.6], [W.l1e, 1.6], [W.l1e + 0.3, 0.5]]);
      C.arx = -0.5;
      C.squash += 0.05 * bump(t, 0.94, 0.25) + 0.05 * bump(t, 1.74, 0.25) + 0.05 * bump(t, 2.46, 0.25);
      C.pitch = -0.08;
    } else if (t < W.l6 - 0.05) {
      C.lx = 0.7;
      C.ly = -0.2;
      C.eyeScale = 1.05;
      C.smile = 0.45 + 0.4 * served;
    } else if (t < W.l7) {
      C.pitch = -0.1;
      C.smile = 0.7;
      C.squash += 0.06 * bump(t, W.perfetto, 0.4);
      C.ar = T(t, [[W.versa - 0.3, 0.5], [W.versa, 1.9], [W.dentro + 0.4, 1.9], [W.dentro + 0.7, 0.5]]);
      C.arx = -0.7;
      C.lx = T(t, [[W.l6, 0.8], [W.versa, 0.8], [W.versa + 0.2, 0.2]]);
      C.ly = T(t, [[W.l6, 0.3], [W.versa, 0.3], [W.versa + 0.2, -0.4]]);
    } else {
      C.lx = 0.2;
      C.ly = -0.4;
      C.smile = 0.95;
      C.eyeScale = 1.12;
    }
    k.poseCor(C);

    // ---------------- Ugo ----------------
    let U = k.ugoPose(t);
    U = { ...U, lx: -0.6, ly: -0.15 };
    if (t < W.l2) U.open = 0.5 * k.blink(t, 0.3);
    if (t > W.l5 - 0.1 && t < W.l6) {
      U.bow = 0.25 * bump(t, W.l5, 0.8);
      U.wr = T(t, [[W.l5 - 0.1, 0.12], [W.l5 + 0.2, 0.9], [W.l6 - 0.2, 0.9], [W.l6, 0.12]]);
      U.wrx = -0.8 * bump(t, W.l5 - 0.1, 1.0);
    }
    if (t > W.l6 && t < W.l7) U.open = T(t, [[W.versa, 0.5], [W.versa + 0.2, 0.3]]) * k.blink(t, 0.3);
    if (t >= W.l7) {
      U.open = 0.3;
      U.lx = -0.5;
      U.ly = -0.4;
      if (t > W.un - 0.25) {
        U.yaw = T(t, [[W.un - 0.25, -0.42], [W.un, -0.03]]);
        U.lx = 0;
        U.ly = 0.05;
      }
      U.nod = 0;
    }
    k.poseUgo(U);

    // ---------------- props ----------------
    // B: the espresso gets a drop of hot milk
    const isCup = t < W.bicchierino - 0.05;
    cup.visible = t > W.l2 - 0.1 && t < W.tazza + 0.4;
    glass.visible = t > W.bicchierino + 0.05;
    foamCup.visible = t > W.tazzina - 0.4;
    // the cup is refused: it shakes "no" and slides away
    const away = k.ramp(t, W.bicchierino - 0.15, W.bicchierino + 0.15, "in");
    cup.position.set(P[0] + 0.35 * away, 0, P[2] - 0.05 * away);
    cup.rotation.y = 0.5 + 0.35 * Math.sin((t - W.bicchierino + 0.5) * 30) * bump(t, W.bicchierino - 0.5, 0.45);
    const dot = k.ramp(t, W.goccio + 0.3, W.goccio + 0.6, "out");
    k.setCup(cup, { fill: 0.62, top: "crema", art: dot > 0.01, artOpacity: dot });
    // the shot glass slides in from the left
    const gin = k.ramp(t, W.bicchierino + 0.05, W.bicchierino + 0.4, "out");
    const foamIn = k.ramp(t, W.l7 + 0.5, W.l7 + 0.8, "out");
    glass.position.set(base[0] - 0.3 * (1 - gin), 0, base[2]);
    k.setGlass(glass, [
      { h: 0.034, mat: M.coffee },
      { h: 0.009, mat: M.coffeeLight },
      { h: 0.018 * foamIn, mat: M.foam },
    ]);
    // the cup of foam, next to it
    const fin = k.ramp(t, W.tazzina - 0.4, W.tazzina, "out");
    const fx = base[0] + 0.12 - 0.3 * (1 - fin) * -1;
    // G: Ugo pours the foam in
    const lift = k.ramp(t, W.l7 + 0.05, W.l7 + 0.35, "io") * (1 - k.ramp(t, W.l7 + 0.85, W.l7 + 1.1, "io"));
    foamCup.position.set(fx - 0.035 * lift, 0.1 * lift, base[2]);
    foamCup.rotation.set(0, 0, 1.45 * lift);
    k.setCup(foamCup, { fill: 0.85 - 0.6 * k.ramp(t, W.l7 + 0.4, W.l7 + 0.7), top: "foam", dome: 1 - k.ramp(t, W.l7 + 0.35, W.l7 + 0.55) });
    blob.visible = t > W.l7 + 0.38 && t < W.l7 + 0.62;
    if (blob.visible) {
      const u = clamp01((t - (W.l7 + 0.38)) / 0.24);
      blob.position.set(lerp(base[0] + 0.04, base[0] + 0.005, u), lerp(0.12, 0.05, E.in(u)), base[2]);
    }
    // the pitcher's single drop
    pitcher.visible = t > W.goccio - 0.45 && t < W.latte + 0.5;
    drip.visible = false;
    if (pitcher.visible) {
      const pin = k.ramp(t, W.goccio - 0.45, W.goccio - 0.1, "out");
      const pout = k.ramp(t, W.latte + 0.15, W.latte + 0.5, "in");
      pitcher.position.set(P[0] + 0.175 + 0.2 * (1 - pin) + 0.2 * pout, 0.12 + 0.04 * (1 - pin), P[2]);
      pitcher.rotation.set(0, 0, T(t, [[W.goccio - 0.15, 0.2], [W.goccio + 0.1, 0.75], [W.goccio + 0.3, 0.75], [W.goccio + 0.45, 0.2]]));
      const d0 = W.goccio + 0.12;
      if (t > d0 && t < d0 + 0.2) {
        drip.visible = true;
        const lip = k.wpos(pitcher.userData.lip);
        const u = (t - d0) / 0.2;
        drip.position.set(lerp(lip.x, P[0], u), lerp(lip.y, 0.07, u * u), P[2]);
      }
    }

    // ---------------- particles ----------------
    if (cup.visible && t < W.bicchierino) {
      const tp = k.wpos(cup.userData.top);
      k.steam(t, tp, { t0: W.l2 - 0.5, t1: W.bicchierino, rate: 9, alpha: 0.18, seed: 21 });
      emit(k.parts, t, { t0: W.latte, t1: W.latte + 0.3, n: 10, life: 0.9, at: () => [tp.x, tp.y + 0.01, tp.z], v: [0, 0.12, 0], spread: 0.06, size: [0.03, 0.1], alpha: 0.3, seed: 23 });
    }
    if (t > W.perfetto - 0.05 && t < W.perfetto + 0.6) {
      emit(k.sparks, t, { t0: W.perfetto, t1: W.perfetto + 0.15, n: 3, life: 0.5, at: (b, i) => [corP[0] + 0.03 + i * 0.05, 0.12, corP[2] + 0.11], v: [0, 0.01, 0], spread: 0.01, size: [0.05, 0.01], alpha: 1, color: 0xffffff, seed: 25, add: true, spin: 4 });
    }
    if (t > W.l7 + 0.55 && t < W.l7 + 1.4) {
      emit(k.sparks, t, { t0: W.l7 + 0.62, t1: W.l7 + 0.9, n: 8, life: 0.5, at: (b, i) => [base[0] + (hash(i, 1) - 0.5) * 0.06, 0.08 + hash(i, 2) * 0.03, base[2] + 0.04], v: [0, 0.02, 0], spread: 0.01, size: [0.022, 0.006], alpha: 1, color: 0xfff1c9, seed: 27, add: true, spin: 3 });
    }

    // ---------------- camera ----------------
    k.shots(t, [
      { at: 0, c: [corP[0] + 0.02, 0.12, corP[2]], d: 1.15, az: 0.35, el: 0.1, sy: 1160, to: { d: 1.02 }, dur: 3.4 },
      { at: W.l2 - 0.05, c: [P[0] + 0.02, 0.07, P[2]], d: 0.62, az: 0.15, el: 0.38, sy: 980, to: { d: 0.55 } },
      { at: W.l3 - 0.05, c: [P[0] + 0.02, 0.06, P[2]], d: 0.62, az: -0.05, el: 0.28, sy: 1000, to: { d: 0.56 } },
      { at: W.l4 - 0.05, c: [P[0] + 0.07, 0.06, P[2]], d: 0.7, az: 0.05, el: 0.3, sy: 1000, to: { d: 0.64 } },
      { at: W.l5 - 0.1, c: [0.0, 0.18, -0.06], d: 1.75, az: 0.15, el: 0.18, sy: 1000, to: { d: 1.65 } },
      { at: W.l6 - 0.05, c: [corP[0] + 0.04, 0.12, corP[2]], d: 1.05, az: 0.3, el: 0.12, sy: 1080, to: { d: 0.95 } },
      { at: W.l7 - 0.05, c: [SV[0] + 0.05, 0.07, SV[2]], d: 0.75, az: 0.12, el: 0.18, sy: 1000, to: { d: 0.7 } },
      { at: W.un - 0.25, c: [0.28, 0.42, -0.28], d: 1.6, az: 0.0, el: 0.06, sy: 980, to: { d: 1.5 } },
      { at: W.end - 0.15, c: [0.04, 0.26, -0.18], d: 3.0, az: 0.04, el: 0.15, sy: 1250, to: { d: 2.8 } },
    ]);
  },
});
