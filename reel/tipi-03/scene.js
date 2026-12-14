// Tipi da bar #3 · Il cliente delle 3 di notte: the 3D direction (the stage is in assets/kit/engine.js)
import { start } from "./assets/kit/engine.js";

const at = window.at;
let hog, hogMats, cup, plate, bowl, door, leaf, outsideMat, doorLight, spill;

const SB = [-0.24, 0, 0.16]; // the sugar bowl
const PL = [0.03, 0, 0.22]; // the pastry plate
const CUP = [0.34, 0, 0.17];
const H = [0.58, 0, 0.04]; // the night-shift worker at the counter
const D = [0.95, 0, -0.72]; // the door
const DYAW = -0.4;

// a big sugar bowl with a lid and a spoon
function buildBowl(k) {
  const { THREE, M, mesh, group, scene, std, lathe, sph } = k;
  const g = group(scene, SB);
  mesh(lathe([[0.001, 0], [0.07, 0], [0.095, 0.03], [0.104, 0.09], [0.1, 0.15], [0.088, 0.168], [0.084, 0.172], [0.001, 0.172]]), M.ceramic, g);
  const band = std(0xff4db8, 0.4, { emissive: 0xff4db8, emissiveIntensity: 0.25 });
  mesh(new THREE.CylinderGeometry(0.1045, 0.1045, 0.018, 48, 1, true), band, g, [0, 0.105, 0]);
  const lid = group(g, [0, 0.172, 0]);
  mesh(lathe([[0.001, 0.034], [0.04, 0.03], [0.08, 0.012], [0.094, 0.0], [0.001, 0.0]]), M.ceramic, lid);
  mesh(sph(0.018, 18, 14), M.gold, lid, [0, 0.045, 0]);
  // the spoon through the notch
  mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.12, 10), M.steel, g, [0.07, 0.2, 0.02], null, [0, 0, -0.75]);
  mesh(sph(0.012, 14, 10), M.steel, g, [0.115, 0.245, 0.02], [1.3, 0.5, 1]);
  return g;
}

// a pastry plate with a paper doily
function buildPlate(k) {
  const { THREE, M, mesh, group, scene, glowMat, lathe } = k;
  const g = group(scene, PL);
  mesh(lathe([[0.001, 0], [0.11, 0], [0.15, 0.012], [0.165, 0.02], [0.16, 0.023], [0.12, 0.014], [0.001, 0.012]], 56), M.ceramic, g);
  mesh(new THREE.TorusGeometry(0.162, 0.0035, 8, 64), glowMat(0x45e6ff, 1.6), g, [0, 0.021, 0], null, [Math.PI / 2, 0, 0], false);
  const doily = new THREE.Mesh(new THREE.CircleGeometry(0.105, 40), M.paper);
  doily.rotation.x = -Math.PI / 2;
  doily.position.y = 0.0135;
  g.add(doily);
  return g;
}

// the street door: a facade, a frame, a leaf that swings open and the foggy night outside
function buildDoor(k) {
  const { THREE, M, mesh, group, scene, std, glowMat, canvasTex, sph } = k;
  const g = group(scene, D);
  g.rotation.y = DYAW;
  const wallM = std(0x3a2a48, 0.85);
  const frameM = std(0x24182e, 0.5);
  // the facade around the opening (0.38 wide, 0.52 high)
  mesh(new THREE.BoxGeometry(0.12, 0.8, 0.05), wallM, g, [-0.27, 0.4, 0]);
  mesh(new THREE.BoxGeometry(0.5, 0.8, 0.05), wallM, g, [0.44, 0.4, 0]);
  mesh(new THREE.BoxGeometry(0.88, 0.26, 0.05), wallM, g, [0.11, 0.67, 0]);
  // the frame
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.025, 0.54, 0.07), frameM, g, [s * 0.2, 0.27, 0.005]);
  mesh(new THREE.BoxGeometry(0.425, 0.025, 0.07), frameM, g, [0, 0.535, 0.005]);
  const neon = glowMat(0xff4db8, 1.8);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.008, 0.54, 0.008), neon, g, [s * 0.217, 0.27, 0.04], null, null, false);
  mesh(new THREE.BoxGeometry(0.442, 0.008, 0.008), neon, g, [0, 0.551, 0.04], null, null, false);
  // the sign above the door
  const sign = canvasTex(512, 160, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.font = '400 104px "Tilt Neon"';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = "#45e6ff";
    c.shadowBlur = 26;
    c.fillStyle = "#dffcff";
    c.fillText("APERTO", w / 2, h / 2 + 6);
    c.fillText("APERTO", w / 2, h / 2 + 6);
  });
  const sm = new THREE.MeshBasicMaterial({ map: sign, transparent: true, toneMapped: false, depthWrite: false });
  mesh(new THREE.PlaneGeometry(0.3, 0.094), sm, g, [0, 0.64, 0.03], null, null, false);
  // outside: the fog under a street lamp
  const tex = canvasTex(512, 512, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0b1630");
    bg.addColorStop(0.55, "#2a4a72");
    bg.addColorStop(1, "#bcdcff");
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    const lamp = c.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, w * 0.55);
    lamp.addColorStop(0, "rgba(235,246,255,0.95)");
    lamp.addColorStop(0.35, "rgba(170,210,255,0.45)");
    lamp.addColorStop(1, "rgba(120,170,230,0)");
    c.fillStyle = lamp;
    c.fillRect(0, 0, w, h);
  });
  outsideMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0x000000 });
  mesh(new THREE.PlaneGeometry(0.9, 0.9), outsideMat, g, [0, 0.4, -0.32], null, null, false);
  // a dark tunnel so nothing leaks around the opening
  const dark = std(0x120c18, 1);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.02, 0.56, 0.32), dark, g, [s * 0.21, 0.28, -0.16], null, null, false);
  mesh(new THREE.BoxGeometry(0.44, 0.02, 0.32), dark, g, [0, 0.55, -0.16], null, null, false);
  // the leaf, hinged on the left
  leaf = group(g, [-0.19, 0, 0.0]);
  const wood = std(0x5b3a2b, 0.6);
  mesh(new THREE.BoxGeometry(0.375, 0.515, 0.018), wood, leaf, [0.1875, 0.2595, 0]);
  const pane = glowMat(0x9fc8ff, 0.55);
  mesh(new THREE.PlaneGeometry(0.24, 0.2), pane, leaf, [0.1875, 0.36, 0.0095], null, null, false);
  for (const y of [0.26, 0.46]) mesh(new THREE.BoxGeometry(0.25, 0.012, 0.006), frameM, leaf, [0.1875, y, 0.011], null, null, false);
  mesh(sph(0.012, 14, 10), M.gold, leaf, [0.34, 0.24, 0.02]);
  // the light from outside: behind whoever stands in the doorway, and a spill onto the counter
  doorLight = new THREE.PointLight(0xbfe0ff, 0, 1.2, 2);
  doorLight.position.set(0, 0.32, -0.14);
  g.add(doorLight);
  spill = new THREE.PointLight(0xa8d4ff, 0, 1.4, 2);
  spill.position.set(0.08, 0.36, 0.55);
  g.add(spill);
  return g;
}

// a door-local point in world coordinates
function dw(x, y, z) {
  const c = Math.cos(DYAW),
    s = Math.sin(DYAW);
  return [D[0] + x * c + z * s, D[1] + y, D[2] - x * s + z * c];
}

start({
  build(k) {
    const { THREE, M } = k;
    bowl = buildBowl(k);
    plate = buildPlate(k);
    cup = k.buildCup({ pos: CUP, art: "heart", top: "crema", fill: 0.9 });
    k.setCup(cup, { fill: 0.9, top: "crema" });
    door = buildDoor(k);
    hog = k.buildHedgehog();
    // own copies of the shared materials, so the silhouette can darken only him
    const shared = new Set(Object.values(M));
    const copies = new Map();
    hogMats = [];
    hog.root.traverse((o) => {
      if (!o.isMesh) return;
      let m = o.material;
      if (shared.has(m)) {
        if (!copies.has(m)) copies.set(m, m.clone());
        m = o.material = copies.get(m);
      }
      if (!hogMats.find((e) => e.m === m)) hogMats.push({ m, c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null, env: m.envMapIntensity ?? null });
    });
  },

  probe: () => ({ hog: hog.root, cup, plate, bowl, door }),

  frame(t, k) {
    const { T, E, bump, clamp01, lerp, emit, hash, ramp } = k;
    const W = {
      tre: at("tre"),
      entrano: at("entrano"),
      vampiri: at("vampiri"),
      l1e: at("T03-01$"),
      l2: at("T03-02"),
      entra: at("T03-02:entra"),
      finito: at("finito"),
      lavorare: at("lavorare"),
      l3: at("T03-03"),
      caffe: at("T03-03:caffè"),
      favore: at("favore"),
      grazie: at("grazie"),
      aperti: at("aperti"),
      l4: at("T03-04"),
      gentile: at("gentile"),
      mondo: at("mondo"),
      l5: at("T03-05"),
      regalo: at("T03-05:regalo"),
      cornetto: at("cornetto"),
      me: at("me"),
      l6: at("T03-06"),
      vendita: at("vendita"),
      l7: at("T03-07"),
      regalo2: at("T03-07:regalo"),
      l7e: at("T03-07$"),
      end: at(["T03-07$", 0.5]),
    };

    // ---------------- the door ----------------
    const crack = ramp(t, W.entrano - 0.05, W.entrano + 0.5, "out");
    const wide = ramp(t, W.entra - 0.12, W.entra + 0.25, "back");
    const shut = ramp(t, W.l3 + 0.2, W.l3 + 0.6, "in");
    const creak = t > W.entrano && t < W.entra - 0.12 ? 0.04 * Math.sin(t * 7) * Math.sin(t * 2.3) : 0;
    leaf.rotation.y = -(0.32 * crack + 1.45 * wide + creak) * (1 - shut);
    const light = Math.max(0.35 * crack, wide) * (1 - shut);
    outsideMat.color.setScalar(0.05 + 0.95 * light);
    doorLight.intensity = 2.2 * light;
    spill.intensity = 0.8 * light;

    // ---------------- the night-shift worker ----------------
    const inDoor = dw(0, 0, -0.04);
    const walk = ramp(t, W.finito, W.l3 - 0.12, "io");
    const P = [lerp(inDoor[0], H[0], walk), 0, lerp(inDoor[2], H[2], walk)];
    const walking = walk > 0 && walk < 1;
    const step = walking ? Math.abs(Math.sin((t - W.finito) * 11)) : 0;
    const visible = t > W.entra - 0.12 && t < W.end + 3;
    const sil = 1 - ramp(t, W.finito + 0.1, W.lavorare + 0.25);
    const Hp = {
      x: P[0],
      y: 0.02 * step,
      z: P[2],
      yaw: walking ? lerp(DYAW, -0.65, walk) - 0.12 : t < W.finito ? DYAW : -0.65,
      roll: walking ? 0.06 * Math.sin((t - W.finito) * 11) : 0,
      squash: 0.02 * Math.sin(t * 2.1) - 0.05 * step,
      open: 0.34 * k.blink(t, 0.9),
      mouth: k.mouth("notte", t),
      lx: 0,
      ly: -0.1,
      al: 0.3,
      ar: 0.3,
      visible,
    };
    if (t > W.l3 - 0.1) {
      // "Un caffè, per favore": a tired little wave
      Hp.ar = T(t, [[W.l3 - 0.1, 0.3], [W.l3 + 0.15, 1.4], [W.favore + 0.2, 1.4], [W.favore + 0.5, 0.35]]);
      Hp.arx = T(t, [[W.l3, 0], [W.l3 + 0.2, -0.5], [W.favore + 0.4, 0]]);
      Hp.nod = 0.12 * bump(t, W.favore, 0.4) + 0.15 * bump(t, W.grazie + 0.15, 0.5);
      Hp.open = T(t, [[W.l3, 0.34], [W.grazie - 0.1, 0.34], [W.grazie + 0.1, 0.62]]) * k.blink(t, 0.9);
      Hp.lx = T(t, [[W.l3, -0.6], [W.caffe + 0.5, -0.6], [W.caffe + 0.7, -0.2], [W.grazie, -0.2], [W.grazie + 0.2, -0.8]]);
      Hp.ly = T(t, [[W.l3, 0.35], [W.caffe + 0.5, 0.35], [W.caffe + 0.7, -0.4], [W.grazie, -0.4], [W.grazie + 0.2, 0.3]]);
      // "grazie": hands together
      const thanks = ramp(t, W.grazie - 0.1, W.grazie + 0.2) * (1 - ramp(t, W.l3 + 3.4, W.l3 + 3.8));
      Hp.al = lerp(Hp.al, 0.9, thanks);
      Hp.ar = lerp(Hp.ar, 0.9, thanks);
      Hp.alx = -1.0 * thanks;
      Hp.arx = lerp(Hp.arx, -1.0, thanks);
    }
    if (t > W.l4 - 0.2) {
      // he watches Cornelio, a little puzzled, then laughs
      Hp.lx = T(t, [[W.l4 - 0.2, -0.2], [W.l4 + 0.1, -0.9], [W.l6, -0.9], [W.l6 + 0.3, -0.4], [W.l7, -0.9]]);
      Hp.ly = -0.3;
      Hp.tilt = 0.12 * ramp(t, W.l4, W.l4 + 0.4) * (1 - ramp(t, W.l7, W.l7 + 0.3));
      Hp.open = T(t, [[W.l4, 0.6], [W.me, 0.6], [W.me + 0.15, 0.95], [W.l6, 0.75]]) * k.blink(t, 0.9);
    }
    if (t > W.regalo2 - 0.1) {
      const laugh = ramp(t, W.regalo2 - 0.05, W.regalo2 + 0.2);
      Hp.mouth = Math.max(Hp.mouth, 0.55 + 0.35 * Math.abs(Math.sin(t * 15)) * laugh);
      Hp.squash += 0.04 * Math.sin(t * 15) * laugh;
      Hp.open = 0.42 + 0.08 * Math.sin(t * 15);
      Hp.nod = -0.14 * laugh;
      Hp.al = 1.3 * laugh + 0.3;
      Hp.ar = 1.3 * laugh + 0.3;
    }
    k.poseHedgehog(hog, Hp);
    // backlit silhouette in the doorway, then the reveal
    for (const e of hogMats) {
      e.m.color.copy(e.c).multiplyScalar(1 - 0.94 * sil);
      if (e.e) e.m.emissive.copy(e.e).multiplyScalar(1 - sil);
      if (e.env !== null) e.m.envMapIntensity = e.env * (1 - 0.97 * sil);
    }

    // ---------------- Cornelio ----------------
    const corStart = [-0.5, 0, 0.02];
    const hide = [-0.24, 0, -0.06];
    const out = [-0.08, 0, -0.06];
    let C = k.corPose(t);
    C = { ...C, x: corStart[0], z: corStart[2], yaw: 0.35 };
    if (t < W.vampiri - 0.05) {
      // nervous: he looks up at the clock, then towards the door
      C.lx = T(t, [[0, 0.2], [W.tre - 0.2, 0.2], [W.tre, -0.2], [W.entrano - 0.2, -0.2], [W.entrano, 0.9]]);
      C.ly = T(t, [[0, 0.1], [W.tre - 0.2, 0.1], [W.tre, 0.85], [W.entrano - 0.2, 0.85], [W.entrano, 0.2]]);
      C.smile = T(t, [[0, 0.5], [W.entrano, 0.45], [W.entrano + 0.3, 0.1]]);
      C.frown = t > W.entrano + 0.2;
      C.eyeScale = 1 + 0.15 * ramp(t, W.entrano, W.entrano + 0.3);
      C.al = 0.4;
      C.ar = T(t, [[0.2, 0.4], [0.5, 1.6], [W.tre - 0.1, 1.6], [W.tre + 0.3, 0.4]]);
      C.roll = t > W.entrano + 0.2 ? 0.025 * Math.sin(t * 40) : 0;
    } else if (t < W.l4 - 0.1) {
      // the dive behind the sugar bowl, and he stays there trembling
      const d = ramp(t, W.vampiri - 0.05, W.vampiri + 0.3, "io");
      C.x = lerp(corStart[0], hide[0], d);
      C.z = lerp(corStart[2], hide[2], d);
      C.y = 0.12 * Math.sin(Math.PI * d);
      C.yaw = lerp(0.35, 0.0, d);
      C.squash = -0.28 * ramp(t, W.vampiri + 0.2, W.vampiri + 0.4) + 0.02 * Math.sin(t * 38);
      C.frown = true;
      C.smile = 0.1;
      C.eyeScale = 1.2;
      C.al = 2.3;
      C.ar = 2.3;
      C.lx = 0.9;
      C.ly = 0;
      C.roll = 0.03 * Math.sin(t * 41);
    } else if (t < W.regalo - 0.2) {
      // he comes out: love at first sight
      const o = ramp(t, W.l4 - 0.1, W.l4 + 0.35, "back");
      C.x = lerp(hide[0], out[0], o);
      C.z = lerp(hide[2], out[2], o);
      C.y = 0.06 * bump(t, W.l4 + 0.15, 0.4);
      C.yaw = lerp(0, 0.55, o);
      C.squash = lerp(-0.28, 0, o) + 0.1 * bump(t, W.gentile + 0.1, 0.35);
      C.hearts = t > W.gentile - 0.1;
      C.blush = ramp(t, W.l4, W.gentile);
      C.smile = 1;
      C.al = 2.0;
      C.ar = 2.0;
      C.alx = -0.6;
      C.arx = -0.6;
      C.lx = 0.9;
      C.ly = 0.25;
      C.roll = 0.08 * Math.sin(t * 6) * ramp(t, W.gentile, W.gentile + 0.3);
    } else {
      // the leap onto the pastry plate, then the gift bow
      const j = ramp(t, W.regalo - 0.2, W.regalo + 0.3, "io");
      const onPlate = [PL[0] - 0.01, 0.016, PL[2] - 0.01];
      C.x = lerp(out[0], onPlate[0], j);
      C.z = lerp(out[2], onPlate[2], j);
      C.y = lerp(0, onPlate[1], j) + 0.2 * Math.sin(Math.PI * j);
      C.yaw = lerp(0.55, 0.3, j);
      C.pitch = -0.4 * Math.sin(Math.PI * j);
      C.squash = 0.18 * bump(t, W.regalo + 0.32, 0.3) - 0.12 * bump(t, W.regalo - 0.15, 0.2);
      C.blush = 1;
      C.smile = 1;
      C.giftBow = t > W.me - 0.05;
      C.al = T(t, [[W.regalo + 0.3, 1.2], [W.me - 0.1, 1.2], [W.me + 0.1, 2.6]]);
      C.ar = C.al;
      C.lx = 0.8;
      C.ly = 0.2;
      if (t > W.me - 0.05) C.squash += 0.15 * bump(t, W.me + 0.05, 0.3);
      if (t > W.l6 - 0.1 && t < W.l7 - 0.1) {
        // "tu non sei in vendita": he shrinks a little
        const s = ramp(t, W.l6 - 0.1, W.l6 + 0.3);
        C.squash += -0.1 * s;
        C.smile = lerp(1, 0.45, s);
        C.lx = lerp(0.8, 0.95, s);
        C.ly = lerp(0.2, 0.55, s);
        C.al = lerp(2.6, 0.6, s);
        C.ar = lerp(2.6, 0.6, s);
        C.blush = 1;
      }
      if (t > W.l7 - 0.1) {
        // "Infatti... in regalo!"
        C.smile = 1;
        C.lx = 0.2;
        C.ly = 0.0;
        C.al = T(t, [[W.l7 - 0.1, 0.6], [W.regalo2 - 0.15, 0.9], [W.regalo2 + 0.05, 2.8]]);
        C.ar = C.al;
        C.squash += 0.16 * bump(t, W.regalo2 + 0.05, 0.35);
        C.y = onPlate[1] + 0.05 * bump(t, W.regalo2 + 0.05, 0.35);
        C.hearts = t > W.l7e;
      }
    }
    k.poseCor(C);

    // ---------------- Ugo ----------------
    let U = k.ugoPose(t);
    if (t > W.l2 - 0.1 && t < W.entra) {
      U.yaw = -0.1;
      U.lx = 0;
      U.ly = 0.05;
      U.open = 0.5 * k.blink(t, 0.3);
    }
    if (t > W.l3 - 0.3 && t < W.l4) {
      // he serves the coffee
      U.yaw = 0.3;
      U.lx = 0.7;
      U.ly = -0.3;
      U.wr = T(t, [[W.caffe, 0.12], [W.caffe + 0.25, 0.9], [W.caffe + 0.6, 0.9], [W.caffe + 0.9, 0.12]]);
      U.wrx = T(t, [[W.caffe, 0], [W.caffe + 0.25, -0.9], [W.caffe + 0.6, -1.1], [W.caffe + 0.9, 0]]);
      U.nod = 0.15 * bump(t, W.grazie + 0.3, 0.5);
    }
    if (t > W.l6 - 0.15 && t < W.l7) {
      // "Cornelio, tu non sei in vendita": deadpan, a wing that says no
      U.yaw = -0.12;
      U.lx = -0.55;
      U.ly = -0.2;
      U.open = 0.42 * k.blink(t, 0.3);
      U.wl = T(t, [[W.l6 - 0.1, 0.12], [W.l6 + 0.2, 1.75]]);
      U.wlx = -0.5 + 0.35 * Math.sin((t - W.l6) * 13) * ramp(t, W.l6 + 0.4, W.l6 + 0.6);
    }
    if (t >= W.l7) {
      U.yaw = -0.3;
      U.wl = T(t, [[W.l7, 1.75], [W.l7 + 0.3, 0.12]]);
      U.open = T(t, [[W.l7, 0.42], [W.regalo2, 0.42], [W.regalo2 + 0.2, 0.25]]) * k.blink(t, 0.3);
      U.lx = -0.5;
      U.ly = -0.25;
    }
    k.poseUgo(U);

    // ---------------- props ----------------
    // the coffee slides from Ugo to the customer
    const serve = ramp(t, W.caffe + 0.15, W.caffe + 0.5, "out");
    cup.visible = t > W.caffe;
    cup.position.set(CUP[0], 0, lerp(-0.06, CUP[2], serve));
    cup.rotation.y = lerp(0.5, -0.3, serve);
    const lid = bowl.children[2];
    lid.rotation.z = t > W.vampiri && t < W.l4 ? 0.04 * Math.sin(t * 37) : 0;

    // ---------------- particles ----------------
    // fog through the crack, then pouring in through the open door
    if (t > W.entrano - 0.1 && t < W.l3 + 1.5) {
      emit(k.parts, t, { t0: W.entrano, t1: W.entra - 0.1, n: 24, life: 1.8, at: (b, i) => dw(0.15 + (hash(i, 1) - 0.5) * 0.06, 0.04 + hash(i, 2) * 0.3, 0.02), v: [-0.05, -0.01, 0.1], spread: 0.05, up: -0.01, size: [0.04, 0.16], alpha: 0.22, color: [0xcfe6ff, 0xe8f4ff], seed: 81, swirl: 0.01 });
      emit(k.parts, t, { t0: W.entra - 0.1, t1: W.l3 + 0.2, n: 90, life: 2.0, at: (b, i) => dw((hash(i, 1) - 0.5) * 0.34, 0.01 + hash(i, 2) * 0.07, 0.03), v: [-0.1, 0, 0.2], spread: 0.12, up: -0.005, size: [0.07, 0.26], alpha: 0.22, fade: 1.3, color: [0xcfe6ff, 0xe8f4ff, 0xb8d8ff], seed: 83, swirl: 0.012 });
    }
    // light glints around the reveal
    if (t > W.lavorare - 0.1 && t < W.l3) {
      emit(k.sparks, t, { t0: W.lavorare - 0.05, t1: W.lavorare + 0.3, n: 10, life: 0.7, at: (b, i) => [P[0] + (hash(i, 1) - 0.5) * 0.36, 0.1 + hash(i, 2) * 0.3, P[2] + 0.12], v: [0, 0.03, 0], spread: 0.02, size: [0.03, 0.008], alpha: 1, color: 0xdff4ff, seed: 85, add: true, spin: 3 });
    }
    // Cornelio's sweat behind the bowl
    if (t > W.vampiri + 0.3 && t < W.l4 - 0.1) {
      emit(k.drops, t, { t0: W.vampiri + 0.3, t1: W.l4 - 0.1, n: 14, life: 0.6, at: (b, i) => [hide[0] + 0.12 * (i % 2 ? 1 : -1), 0.13, hide[2] + 0.04], v: [0, 0.08, 0.02], spread: 0.1, up: -0.7, ballistic: true, size: [0.022, 0.02], aspect: 1.3, alpha: 0.95, fade: 0.6, color: 0x9fe8ff, seed: 87 });
    }
    // the gift bow pops on
    if (t > W.me - 0.1 && t < W.me + 0.8) {
      emit(k.sparks, t, { t0: W.me - 0.02, t1: W.me + 0.08, n: 14, life: 0.6, at: () => [PL[0], 0.32, PL[2]], v: [0, 0.1, 0.05], spread: 0.7, size: [0.035, 0.01], alpha: 1, color: [0xffd27a, 0xff8fd0], seed: 89, add: true, spin: 4 });
    }
    // "in regalo!": confetti
    if (t > W.regalo2 - 0.1 && t < W.end) {
      emit(k.dots, t, { t0: W.regalo2, t1: W.regalo2 + 0.15, n: 60, life: 1.3, at: () => [0.45, 0.42, 0.12], v: [0, 0.35, 0.15], spread: 0.9, up: -1.2, ballistic: true, size: [0.014, 0.012], alpha: 1, fade: 0.5, color: [0xff4db8, 0x45e6ff, 0xffb547, 0xffffff], seed: 91, spin: 6 });
    }
    if (cup.visible) k.steam(t, k.wpos(cup.userData.top), { t0: W.caffe + 0.4, t1: W.end + 3, rate: 6, alpha: 0.15, seed: 93 });

    // ---------------- camera ----------------
    const Cd = dw(0, 0.25, 0);
    k.shots(t, [
      { at: 0, c: [-0.4, 0.14, 0.06], d: 1.4, az: 0.32, el: 0.1, sy: 1150, to: { d: 1.25 }, dur: 2.6 },
      { at: W.entrano - 0.1, c: Cd, d: 1.7, az: -0.25, el: 0.07, sy: 1050, to: { d: 1.5 } },
      { at: W.vampiri - 0.08, c: [-0.26, 0.12, 0.08], d: 1.15, az: 0.08, el: 0.12, sy: 1120, to: { d: 1.0 }, shake: 0.002 },
      { at: W.l2 - 0.1, c: [0.28, 0.42, -0.28], d: 1.7, az: 0, el: 0.06, sy: 980, to: { d: 1.55 } },
      { at: W.entra - 0.12, c: Cd, d: 1.85, az: -0.22, el: 0.06, sy: 1060, to: { d: 1.55 }, dur: 1.2 },
      { at: W.finito, c: Cd, d: 1.55, az: -0.22, el: 0.06, sy: 1060, to: { c: [0.52, 0.2, 0.02], d: 1.6, az: -0.3 }, ease: "io", dur: W.l3 - W.finito - 0.1 },
      { at: W.l3 - 0.1, c: [0.5, 0.18, 0.08], d: 1.6, az: -0.32, el: 0.1, sy: 1060, to: { d: 1.42 } },
      { at: W.l4 - 0.1, c: [-0.12, 0.15, 0.0], d: 1.25, az: 0.42, el: 0.1, sy: 1100, to: { d: 1.1 } },
      { at: W.regalo - 0.25, c: [-0.02, 0.15, 0.16], d: 1.5, az: 0.3, el: 0.12, sy: 1100, to: { c: [0.02, 0.15, 0.2], d: 1.25 } },
      { at: W.l6 - 0.12, c: [0.28, 0.4, -0.28], d: 1.95, az: -0.05, el: 0.06, sy: 1000, to: { d: 1.8 } },
      { at: W.l7 - 0.1, c: [0.03, 0.15, 0.2], d: 1.3, az: 0.3, el: 0.12, sy: 1100, to: { d: 1.2 } },
      { at: W.regalo2 - 0.08, c: [0.56, 0.2, 0.04], d: 1.35, az: -0.42, el: 0.1, sy: 1060, to: { d: 1.2 } },
      { at: W.end - 0.15, c: [0.04, 0.26, -0.18], d: 3.0, az: 0.04, el: 0.15, sy: 1250, to: { d: 2.8 } },
    ]);
  },
});
