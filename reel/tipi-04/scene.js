// Tipi da bar #4 · Offro io!: the 3D direction (the stage is in assets/kit/engine.js)
import { start } from "./assets/kit/engine.js";

const at = window.at;
let zia, ziaHand, wallet, receipt, paper, mark, stamp, board, boardMat, tex3, tex4, jar, coin;

const CP = [-0.24, 0, 0.12]; // Cornelio
const ZP = [0.22, 0, 0.12]; // Zia Sfogliatella
const UX = 0.32,
  UZ = -0.34; // Ugo, behind the counter on the right
const RFLAT = [0.0, 0.004, 0.22]; // the receipt on the counter
const BP = [0.53, 0, -0.1]; // the chalkboard
const JP = [0.44, 0, 0.12]; // the jar of the caffè sospesi

function receiptTexture(k) {
  return k.canvasTex(128, 360, (g, w, h) => {
    g.fillStyle = "#fffdf6";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#3a3340";
    g.textAlign = "center";
    g.font = "800 20px Outfit";
    g.fillText("DANTÈS CAFÈ", w / 2, 34);
    g.font = "800 15px Outfit";
    g.fillText("H24", w / 2, 54);
    g.fillStyle = "#8f8796";
    for (let i = 0; i < 6; i++) {
      g.fillRect(16, 84 + i * 26, 56 + ((i * 37) % 30), 7);
      g.fillRect(w - 38, 84 + i * 26, 22, 7);
    }
    g.fillStyle = "#3a3340";
    g.fillRect(16, 250, w - 32, 3);
    g.font = "800 18px Outfit";
    g.textAlign = "left";
    g.fillText("TOTALE", 16, 282);
    // a zig-zag bottom edge
    g.fillStyle = "#fffdf6";
    for (let x = 0; x < w; x += 12) {
      g.beginPath();
      g.moveTo(x, h);
      g.lineTo(x + 6, h - 10);
      g.lineTo(x + 12, h);
      g.fill();
    }
  });
}

function boardTexture(k, n) {
  return k.canvasTex(400, 520, (g, w, h) => {
    g.fillStyle = "#1d2a26";
    g.fillRect(0, 0, w, h);
    // chalk dust
    g.globalAlpha = 0.07;
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 260; i++) g.fillRect((i * 97) % w, (i * 53) % h, 18, 2);
    g.globalAlpha = 1;
    g.textAlign = "center";
    g.fillStyle = "#fdfdf6";
    g.font = '400 70px "Chewy"';
    g.fillText("CAFFÈ", w / 2, 92);
    g.fillStyle = "#ff8fd0";
    g.fillText("SOSPESI", w / 2, 168);
    // a chalk cup
    g.strokeStyle = "#fdfdf6";
    g.lineWidth = 7;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(70, 250);
    g.lineTo(84, 330);
    g.quadraticCurveTo(110, 352, 136, 330);
    g.lineTo(150, 250);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.arc(158, 285, 18, -1.2, 1.3);
    g.stroke();
    for (const x of [96, 112, 128]) {
      g.beginPath();
      g.moveTo(x, 236);
      g.quadraticCurveTo(x - 10, 220, x, 204);
      g.stroke();
    }
    g.fillStyle = "#7ff0ff";
    g.font = '400 210px "Chewy"';
    g.fillText(String(n), 286, 380);
    g.strokeStyle = "#fdfdf6";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(40, 440);
    g.quadraticCurveTo(w / 2, 420, w - 40, 446);
    g.stroke();
    g.fillStyle = "#fdfdf6";
    g.font = '400 40px "Chewy"';
    g.fillText("per chi arriva dopo", w / 2, 495);
  });
}

function buildBoard(k) {
  const { THREE, mesh, group, scene, std } = k;
  const g = group(scene, BP);
  g.rotation.y = -0.3;
  const wood = std(0x9a6a3e, 0.65);
  const face = group(g, [0, 0.16, 0]);
  face.rotation.x = -0.14;
  tex3 = boardTexture(k, 3);
  tex4 = boardTexture(k, 4);
  boardMat = new THREE.MeshStandardMaterial({ map: tex3, roughness: 0.95 });
  mesh(new THREE.PlaneGeometry(0.2, 0.26), boardMat, face, [0, 0, 0.007]);
  mesh(new THREE.BoxGeometry(0.22, 0.28, 0.012), wood, face);
  // the legs of the easel
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.014, 0.32, 0.014), wood, g, [s * 0.1, 0.15, -0.04], null, [0.25, 0, 0]);
  return g;
}

function buildJar(k) {
  const { THREE, M, mesh, group, scene, glassMat, lathe, std } = k;
  const g = group(scene, JP);
  mesh(lathe([[0.001, 0], [0.042, 0], [0.046, 0.01], [0.046, 0.08], [0.036, 0.095], [0.036, 0.105], [0.0, 0.105]]), glassMat(0.22), g);
  const coinM = M.gold;
  for (let i = 0; i < 7; i++) {
    const c = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.003, 20), coinM, g, [(((i * 37) % 9) - 4) * 0.006, 0.006 + i * 0.004, (((i * 53) % 7) - 3) * 0.006], null, [0.3 * Math.sin(i), 0, 0.3 * Math.cos(i)]);
    c.castShadow = false;
  }
  // the slot lid
  mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.008, 28), std(0xff4db8, 0.4), g, [0, 0.109, 0]);
  mesh(new THREE.BoxGeometry(0.03, 0.004, 0.006), M.black, g, [0, 0.114, 0]);
  return g;
}

function buildStamp(k) {
  const { THREE, mesh, group, scene, std } = k;
  const g = group(scene, [RFLAT[0], 0.4, RFLAT[2]]);
  mesh(new THREE.BoxGeometry(0.07, 0.012, 0.04), std(0xc2183c, 0.5), g, [0, 0.006, 0]);
  mesh(new THREE.BoxGeometry(0.075, 0.02, 0.045), std(0x7a4a2a, 0.6), g, [0, 0.022, 0]);
  mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.06, 14), std(0x7a4a2a, 0.6), g, [0, 0.062, 0]);
  mesh(new THREE.SphereGeometry(0.02, 18, 12), std(0x2b1d14, 0.4), g, [0, 0.098, 0]);
  return g;
}

start({
  build(k) {
    const { THREE, M, mesh, group, std, canvasTex } = k;
    zia = k.buildZia();
    ziaHand = group(zia.arms[0], [0, -0.085, 0]);
    // Cornelio's wallet, in his left hand
    wallet = group(k.cor.hands[0], [0, -0.012, 0.01]);
    const walletM = std(0x6b3a22, 0.55);
    mesh(new k.RoundedBoxGeometry(0.075, 0.05, 0.014, 2, 0.006), walletM, wallet);
    mesh(new THREE.BoxGeometry(0.02, 0.014, 0.004), M.gold, wallet, [0.02, 0.0, 0.008]);
    mesh(new THREE.BoxGeometry(0.05, 0.03, 0.002), std(0x2fae5a, 0.7), wallet, [-0.008, 0.028, 0], null, [0, 0, 0.15]);
    // the receipt: a strip of paper
    receipt = group(k.scene, RFLAT);
    paper = mesh(new THREE.BoxGeometry(1, 0.0012, 1), new THREE.MeshStandardMaterial({ map: receiptTexture(k), roughness: 0.9 }), receipt);
    paper.scale.set(0.13, 1, 0.046);
    const markTex = canvasTex(256, 110, (g, w, h) => {
      g.strokeStyle = "#d4183c";
      g.lineWidth = 9;
      g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = "#d4183c";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "800 62px Outfit";
      g.fillText("PAGATO", w / 2, h / 2 + 4);
    });
    mark = mesh(new THREE.PlaneGeometry(0.09, 0.038), new THREE.MeshBasicMaterial({ map: markTex, transparent: true, depthWrite: false }), receipt, [0, 0.0012, 0], null, [-Math.PI / 2, 0, 0.3], false);
    mark.visible = false;
    stamp = buildStamp(k);
    board = buildBoard(k);
    jar = buildJar(k);
    coin = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.005, 28), M.gold, k.scene, [0, -1, 0]);
  },

  probe: () => ({ zia: zia.root, receipt, board, jar }),

  frame(t, k) {
    const { THREE, T, E, bump, clamp01, lerp, emit, hash, ramp } = k;
    const W = {
      l1: at("T04-01"),
      offro: at("offro"),
      l2: at("T04-02"),
      pago: at("T04-02:pago"),
      l3: at("T04-03"),
      giu: at("giù"),
      portafoglio: at("portafoglio"),
      l4: at("T04-04"),
      nipote: at("nipote"),
      pago2: at("T04-04:pago"),
      l5: at("T04-05"),
      fermi: at("fermi"),
      pagato: at("pagato"),
      l6: at("T04-06"),
      l7: at("T04-07"),
      ieri: at("ieri"),
      sospeso: at("sospeso"),
      l8: at("T04-08"),
      napoli: at("napoli"),
      dopo: at("dopo"),
      l9: at("T04-09"),
      offro2: at("T04-09:offro"),
      io2: at("T04-09:io"),
      domani: at("domani"),
      l9e: at("T04-09$"),
      end: at(["T04-09$", 0.5]),
    };
    const duel = t >= W.l3 - 0.15 && t < W.fermi + 0.05; // the tug of war over the receipt
    const slow = duel ? 0.35 : 1; // slow motion
    const sway = Math.sin((t - W.l3) * 2.2); // the slow tug

    // ---------------- Cornelio ----------------
    let C = k.corPose(t);
    C = { ...C, x: CP[0], z: CP[2], yaw: 0.6, lx: 0.85, ly: 0.15 };
    if (t < W.l3 - 0.15) {
      // "Offro io!": the wallet goes up
      C.al = T(t, [[0, 0.5], [W.offro - 0.15, 0.5], [W.offro + 0.1, 2.7]]);
      C.smile = 0.8;
      C.squash += 0.1 * bump(t, W.offro + 0.05, 0.3);
      C.eyeScale = 1.05;
      if (t > W.l2) {
        C.lx = 0.9;
        C.smile = 0.5;
        C.frown = t > W.pago;
      }
    } else if (duel) {
      C.al = 2.7 + 0.1 * Math.sin(t * 3);
      C.ar = 1.35 + 0.08 * sway;
      C.arx = -0.5;
      C.x = CP[0] - 0.015 * sway;
      C.roll = 0.06 * sway;
      C.frown = true;
      C.smile = 0.35;
      C.eyeScale = 0.9;
      C.lx = 0.95;
      C.ly = 0.1;
      C.squash += -0.04;
    } else if (t < W.l6 - 0.1) {
      // Ugo's slap: he tumbles back
      const s = ramp(t, W.fermi, W.fermi + 0.3);
      C.x = CP[0] - 0.02 * s;
      C.roll = 0.25 * bump(t, W.fermi + 0.15, 0.5);
      C.al = lerp(2.7, 0.6, s);
      C.ar = lerp(1.35, 0.5, s);
      C.eyeScale = 1.1;
      C.smile = 0.3;
      C.lx = 0.4;
      C.ly = -0.2;
    } else if (t < W.l9 - 0.1) {
      // "Da chi?!" and then he listens
      C.x = CP[0] - 0.02;
      const j = bump(t, W.l6 + 0.1, 0.45);
      C.y = 0.08 * j;
      C.eyeScale = 1 + 0.25 * ramp(t, W.l6 - 0.05, W.l6 + 0.1) * (1 - ramp(t, W.l7, W.l7 + 0.4));
      C.al = 1.6 * j + 0.5;
      C.ar = 1.6 * j + 0.5;
      C.smile = t < W.l7 ? 0.3 : 0.6;
      C.lx = t < W.l8 ? 0.2 : 0.85;
      C.ly = t < W.l8 ? 0.35 : 0.1;
    } else {
      // "Allora offro io… a quello di domani!": a coin for tomorrow
      C.x = CP[0] - 0.02;
      C.smile = 1;
      C.eyeScale = 1.1;
      C.ar = T(t, [[W.l9, 0.5], [W.offro2 - 0.1, 2.2], [W.offro2 + 0.15, 2.6], [W.io2 + 0.3, 0.8]]);
      C.arx = T(t, [[W.offro2 - 0.1, 0], [W.offro2 + 0.1, -0.6], [W.io2 + 0.3, 0]]);
      C.squash += 0.12 * bump(t, W.offro2 + 0.05, 0.3);
      C.lx = T(t, [[W.offro2, 0.4], [W.offro2 + 0.3, 0.95]]);
      C.ly = T(t, [[W.offro2, 0.1], [W.offro2 + 0.3, 0.5], [W.io2 + 0.5, 0.0]]);
      C.hearts = t > W.domani + 0.2;
      C.blush = ramp(t, W.domani, W.domani + 0.3);
      C.al = T(t, [[W.domani - 0.1, 0.5], [W.domani + 0.15, 2.4]]);
    }
    k.poseCor(C);

    // ---------------- Zia Sfogliatella ----------------
    const Z = {
      x: ZP[0],
      y: 0,
      z: ZP[2],
      yaw: -0.6,
      open: k.blink(t, 2.3),
      mouth: k.mouth("zia", t),
      smile: 0.6,
      lx: -0.85,
      ly: 0.15,
      al: 0.45,
      ar: 0.45,
      squash: 0.02 * Math.sin(t * 2.7),
      bagSwing: 0.1 * Math.sin(t * 2.1),
    };
    if (t < W.l3 - 0.15) {
      Z.smile = t < W.l2 ? 0.5 : 0.25;
      Z.frown = t > W.l2 && t < W.pago;
      // "Pago io!": the handbag goes up
      Z.ar = T(t, [[W.l2, 0.45], [W.pago - 0.15, 0.45], [W.pago + 0.1, 2.7]]);
      Z.bagSwing = 0.3 * Math.sin(t * 6) * ramp(t, W.pago, W.pago + 0.2);
      Z.squash += 0.08 * bump(t, W.pago + 0.05, 0.3);
      Z.eyeScale = 1 + 0.1 * ramp(t, W.l2, W.l2 + 0.3);
    } else if (duel) {
      Z.ar = 2.7 + 0.1 * Math.sin(t * 2.6);
      Z.al = 1.35 - 0.08 * sway;
      Z.alx = -0.5;
      Z.x = ZP[0] - 0.015 * sway;
      Z.roll = 0.06 * sway;
      Z.frown = true;
      Z.smile = 0.3;
      Z.lx = -0.95;
      Z.bagSwing = 0.25 * Math.sin(t * 1.4);
    } else if (t < W.l6 - 0.1) {
      const s = ramp(t, W.fermi, W.fermi + 0.3);
      Z.x = ZP[0] + 0.02 * s;
      Z.roll = -0.25 * bump(t, W.fermi + 0.15, 0.5);
      Z.ar = lerp(2.7, 0.5, s);
      Z.al = lerp(1.35, 0.45, s);
      Z.lx = -0.4;
      Z.ly = -0.2;
      Z.smile = 0.3;
    } else {
      Z.x = ZP[0] + 0.02;
      const j = bump(t, W.l6 + 0.12, 0.45);
      Z.y = 0.07 * j;
      Z.eyeScale = 1 + 0.25 * ramp(t, W.l6 - 0.05, W.l6 + 0.1) * (1 - ramp(t, W.l7, W.l7 + 0.4));
      Z.al = 1.6 * j + 0.45;
      Z.ar = 1.6 * j + 0.45;
      Z.lx = t < W.l8 ? -0.2 : -0.6;
      Z.ly = t < W.l8 ? 0.35 : 0.1;
      if (t > W.l8 - 0.1 && t < W.l9) {
        // proud: chin up, eyes half closed, a hand on her heart
        const p = ramp(t, W.l8 - 0.1, W.l8 + 0.3);
        Z.pitch = -0.1 * p;
        Z.open = lerp(Z.open, 0.45, p);
        Z.smile = 0.9;
        Z.al = lerp(0.45, 1.3, p);
        Z.alx = -1.2 * p;
        Z.lx = lerp(-0.6, 0.1, p);
        Z.ly = 0.3;
      }
      if (t >= W.l9) {
        Z.smile = 1;
        Z.lx = -0.85;
        Z.ly = 0.15;
        Z.al = 0.45 + 1.8 * ramp(t, W.domani, W.domani + 0.25);
        Z.ar = Z.al;
        Z.squash += 0.1 * bump(t, W.domani + 0.15, 0.35);
      }
    }
    k.poseZia(zia, Z);

    // ---------------- Ugo ----------------
    let U = k.ugoPose(t);
    U = { ...U, x: UX, z: UZ, yaw: -0.35, lx: -0.3, ly: -0.25 };
    U.open = 0.45 * k.blink(t, 0.3);
    if (duel) {
      U.lx = 0.7 * Math.sin((t - W.l3) * 1.6);
      U.open = 0.38;
    }
    if (t > W.fermi - 0.25 && t < W.l6) {
      const s = bump(t, W.fermi, 0.5);
      // "Fermi.": both wings up, like a referee
      U.bow = 0.2 * s;
      U.yaw = -0.35 + 0.3 * s;
      U.wl = 0.12 + 2.0 * s;
      U.wr = 0.12 + 2.0 * s;
      U.wlx = -0.7 * s;
      U.wrx = -0.7 * s;
      U.open = 0.5;
      U.ly = -0.5;
    }
    if (t >= W.l7 - 0.1 && t < W.l8) {
      U.ly = 0.05;
      U.open = 0.5 * k.blink(t, 0.3);
    }
    if (t >= W.l8) {
      U.lx = 0.5;
      U.ly = -0.1;
    }
    k.poseUgo(U);

    // ---------------- the receipt ----------------
    const a = k.wpos(k.cor.hands[1]);
    const b = k.wpos(ziaHand);
    const held = t >= W.l3 - 0.05 && t < W.fermi + 0.02;
    const grab = ramp(t, W.l3 - 0.15, W.l3 + 0.15, "out");
    const fall = ramp(t, W.fermi, W.fermi + 0.2, "in");
    if (held) {
      // stretched between the two hands, facing the camera
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const flat = new THREE.Vector3(...RFLAT);
      receipt.position.copy(flat.lerp(mid, grab));
      const dir = b.clone().sub(a);
      const len = Math.max(0.09, dir.length() - 0.02);
      dir.normalize();
      const nrm = new THREE.Vector3(0, 0, 1).addScaledVector(dir, -dir.z).normalize();
      const zx = new THREE.Vector3().crossVectors(dir, nrm);
      const qHeld = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir, nrm, zx));
      receipt.quaternion.copy(new THREE.Quaternion().slerp(qHeld, grab));
      paper.scale.set(lerp(0.13, len, grab), 1, 0.046);
      receipt.position.y += 0.004 * Math.sin(t * 9) * grab;
    } else if (t >= W.fermi) {
      // slapped down flat on the counter
      receipt.position.set(RFLAT[0], lerp(0.12, RFLAT[1], fall), RFLAT[2]);
      receipt.quaternion.identity();
      receipt.rotation.set(0, 0.12 * (1 - fall), 0);
      paper.scale.set(0.13, 1, 0.046);
    } else {
      receipt.position.set(...RFLAT);
      receipt.rotation.set(0, 0, 0);
      paper.scale.set(0.13, 1, 0.046);
    }
    // the PAGATO stamp
    const down = ramp(t, W.pagato - 0.14, W.pagato, "in");
    const up = ramp(t, W.pagato + 0.22, W.pagato + 0.5, "out");
    stamp.visible = t > W.pagato - 0.4 && t < W.pagato + 0.6;
    stamp.position.set(RFLAT[0] + 0.005, lerp(0.32, RFLAT[1] + 0.002, down) + 0.3 * up, RFLAT[2]);
    stamp.rotation.set(0, 0.3, 0);
    mark.visible = t > W.pagato;
    const mp = ramp(t, W.pagato, W.pagato + 0.12, "back");
    mark.scale.setScalar(Math.max(0.001, mp));

    // ---------------- the wallet: up in the air until Ugo stops the duel ----------------
    wallet.visible = t > W.offro - 0.2 && t < W.fermi + 0.35;
    // ---------------- the coin for tomorrow ----------------
    const c0 = W.offro2 + 0.08,
      c1 = W.io2 + 0.42;
    const coinAt = (tm) => {
      const u = clamp01((tm - c0) / (c1 - c0));
      return [lerp(CP[0] + 0.08, JP[0], u), lerp(0.28, 0.125, u) + 0.18 * Math.sin(Math.PI * u), lerp(CP[2], JP[2], u)];
    };
    coin.visible = t > c0 - 0.05 && t < c1 + 0.05;
    if (coin.visible) {
      coin.position.set(...coinAt(t));
      coin.rotation.set(t * 22, 0, 0.3);
    }
    // the chalkboard: 3, then 4
    const four = t > W.domani;
    boardMat.map = four ? tex4 : tex3;
    const pop = bump(t, W.domani + 0.06, 0.3);
    board.scale.setScalar(1 + 0.12 * pop);

    // ---------------- particles ----------------
    if (duel) {
      // rivalry sparks between their eyes, and dust hanging in the slow motion
      emit(k.sparks, t, { t0: W.l3 - 0.1, t1: W.fermi, n: 30, life: 0.5, at: (bb, i) => [-0.01 + (hash(i, 1) - 0.5) * 0.06, 0.24 + (hash(i, 2) - 0.5) * 0.06, 0.12], v: [0, 0.02, 0], spread: 0.15, size: [0.03, 0.008], alpha: 1, color: [0xffd27a, 0x7ff0ff], seed: 101, add: true, spin: 5 });
      emit(k.dots, t, { t0: W.l3 - 0.2, t1: W.fermi, n: 50, life: 2.5, at: (bb, i) => [(hash(i, 1) - 0.5) * 0.9, 0.05 + hash(i, 2) * 0.4, (hash(i, 3) - 0.3) * 0.4], v: [0, 0.01, 0], spread: 0.01, size: [0.004, 0.004], alpha: 0.6, fade: 0.8, color: 0xffe7c0, seed: 103 });
    }
    if (t > W.fermi - 0.05 && t < W.fermi + 0.6) {
      emit(k.parts, t, { t0: W.fermi + 0.05, t1: W.fermi + 0.12, n: 16, life: 0.6, at: () => [RFLAT[0], 0.02, RFLAT[2]], v: [0, 0.05, 0], spread: 0.5, size: [0.03, 0.08], alpha: 0.35, color: 0xfff2e0, seed: 105 });
    }
    if (t > W.pagato - 0.02 && t < W.pagato + 0.6) {
      emit(k.sparks, t, { t0: W.pagato, t1: W.pagato + 0.06, n: 12, life: 0.45, at: () => [RFLAT[0], 0.015, RFLAT[2]], v: [0, 0.05, 0], spread: 0.6, size: [0.03, 0.008], alpha: 1, color: 0xff6f8f, seed: 107, add: true, spin: 4 });
    }
    if (t > W.sospeso - 0.1 && t < W.l8) {
      emit(k.sparks, t, { t0: W.sospeso, t1: W.sospeso + 0.5, n: 10, life: 0.6, at: (bb, i) => [BP[0] + (hash(i, 1) - 0.5) * 0.22, 0.08 + hash(i, 2) * 0.24, BP[2] + 0.04], v: [0, 0.02, 0], spread: 0.01, size: [0.03, 0.008], alpha: 1, color: 0xfff2b0, seed: 109, add: true, spin: 3 });
    }
    if (coin.visible) {
      emit(k.sparks, t, { t0: c0, t1: c1, n: 14, life: 0.35, at: (bb) => coinAt(bb), v: [0, 0, 0], spread: 0.04, size: [0.025, 0.006], alpha: 0.9, color: 0xffd27a, seed: 115, add: true, spin: 4 });
    }
    if (t > c1 - 0.02 && t < c1 + 0.5) {
      emit(k.sparks, t, { t0: c1, t1: c1 + 0.05, n: 8, life: 0.4, at: () => [JP[0], 0.13, JP[2]], v: [0, 0.06, 0], spread: 0.35, size: [0.025, 0.007], alpha: 1, color: 0xffd27a, seed: 111, add: true, spin: 4 });
    }
    if (t > W.domani - 0.02 && t < W.end) {
      emit(k.sparks, t, { t0: W.domani, t1: W.domani + 0.25, n: 16, life: 0.7, at: (bb, i) => [BP[0] + (hash(i, 1) - 0.5) * 0.24, 0.1 + hash(i, 2) * 0.26, BP[2] + 0.05], v: [0, 0.03, 0], spread: 0.08, size: [0.035, 0.008], alpha: 1, color: [0x7ff0ff, 0xffd27a], seed: 113, add: true, spin: 3 });
    }

    // ---------------- camera ----------------
    const two = [-0.01, 0.17, 0.12];
    k.shots(t, [
      { at: 0, c: [CP[0], 0.17, CP[2]], d: 1.2, az: 0.5, el: 0.08, sy: 1150, to: { d: 1.05 } },
      { at: W.l2 - 0.1, c: [ZP[0], 0.2, ZP[2]], d: 1.2, az: -0.5, el: 0.08, sy: 1120, to: { d: 1.05 } },
      { at: W.l3 - 0.15, c: [-0.08, 0.18, 0.12], d: 1.4, az: 0.78, el: 0.04, sy: 1060, to: { d: 1.25, az: 0.68 }, ease: "lin" },
      { at: W.l4 - 0.12, c: [0.04, 0.19, 0.12], d: 1.4, az: -0.78, el: 0.04, sy: 1060, to: { d: 1.25, az: -0.68 }, ease: "lin" },
      { at: W.fermi - 0.12, c: [0.12, 0.24, -0.08], d: 2.2, az: -0.08, el: 0.14, sy: 1040, to: { d: 2.1 }, shake: (u) => 0.006 * Math.max(0, 1 - Math.abs(u - W.fermi - 0.05) * 5) },
      { at: W.pagato - 0.3, c: [RFLAT[0], 0.0, RFLAT[2]], d: 0.5, az: 0, el: 1.3, sy: 960, to: { d: 0.46 }, shake: (u) => 0.004 * Math.max(0, 1 - Math.abs(u - W.pagato - 0.02) * 6) },
      { at: W.l6 - 0.12, c: [-0.035, 0.19, 0.1], d: 2.6, az: 0, el: 0.12, sy: 1150, to: { d: 2.5 } },
      { at: W.l7 - 0.1, c: [UX - 0.01, 0.42, UZ], d: 1.65, az: 0, el: 0.06, sy: 980, to: { d: 1.5 } },
      { at: W.sospeso - 0.2, c: [BP[0], 0.17, BP[2]], d: 1.1, az: 0.3, el: 0.06, sy: 980, to: { d: 1.0 } },
      { at: W.l8 - 0.1, c: [ZP[0] + 0.05, 0.2, ZP[2]], d: 1.2, az: -0.45, el: 0.08, sy: 1100, to: { d: 1.05 } },
      { at: W.l9 - 0.1, c: [CP[0] - 0.05, 0.17, CP[2]], d: 1.2, az: 0.5, el: 0.08, sy: 1120, to: { d: 1.1 } },
      { at: W.io2 + 0.05, c: [0.5, 0.14, 0.0], d: 1.2, az: 0.32, el: 0.1, sy: 1020, to: { d: 1.1 } },
      { at: W.end - 0.15, c: [0.04, 0.26, -0.18], d: 3.0, az: 0.04, el: 0.15, sy: 1250, to: { d: 2.8 } },
    ]);
  },
});
