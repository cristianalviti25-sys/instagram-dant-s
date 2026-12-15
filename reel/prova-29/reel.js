// PROVA · Reel 29 · Speciale Natale · Il cappuccino con l'albero.
// An animatic: the scenes are still photos (generated with ElevenLabs, Seedream 4.5) moved by a camera,
// with the gags drawn on top (the Christmas lights, the cocoa cloud, the antlers, the sneeze).
// The text layer (hook, tag, steps, captions, end card) is assets/kit/overlay.js, set up by window.REEL.
// The photos, the camera and the particles are drawn by window.__render3d(t), a pure function of the time.
(function () {
  const at = window.at;
  const D = window.DATA;
  const KX = 1080 / 2048, KY = 1920 / 3640; // layout px per source px (the photos are 2048x3640)
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const hash = (i, k) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const clamp = (x, a, b) => Math.min(Math.max(x, a), b);
  const ease = { s: (p) => 0.5 - 0.5 * Math.cos(Math.PI * p), p: (p) => 1 - Math.pow(1 - p, 3), l: (p) => p };

  // ---------- the v2 titles: every .riga gets its outline, gradient and shine spans ----------
  document.querySelectorAll(".riga[data-t]").forEach((r) => {
    const t = r.dataset.t;
    r.innerHTML = `<span class="dietro">${t}</span><span class="davanti">${t}</span><span class="luce">${t}</span>`;
  });

  // ---------- times ----------
  const T = {
    blink: D.words.filter((w) => w.line === "R29-02" && w.start >= at("R29-02:lampeggi") - 0.01).map((w) => w.start),
    unplug: at("R29-02$") + 0.27,
    fall: at("R29-02$") + 0.45,
    bulb: at("R29-03") - 0.08, // from here a single bulb stays lit in Cornelio's curls
    stream0: at("R29-05") - 0.11,
    gig: at("gigante"),
    cloud: at("R29-07$") + 0.1,
    swap: at("R29-07$") + 0.78,
    renna: at("renna"),
    sneeze: at("R29-10") + 0.12,
    whip: at("R29-10$") - 0.01,
    lui: at("R29-12:lui"),
    dustEnd: at("R29-13") - 0.17,
  };

  // ---------- shots: [layer, end, camera keys [time, cx, cy, zoom, ease into this key]] ----------
  const SH = [];
  const shot = (layer, t1, keys) => {
    const t0 = SH.length ? SH[SH.length - 1].t1 : 0;
    SH.push({ layer, t0, t1, keys: keys(t0, t1) });
  };
  shot("rif", at("R29-02") - 0.13, (a, b) => [[a, 1075, 1080, 1.8], [b, 1075, 1066, 1.92]]); // Cornelio in the lights
  shot("rif", at("R29-02:lampeggi") - 0.03, (a, b) => [[a, 539, 1080, 1.9], [b, 560, 1060, 2.0]]); // Ugo, deadpan
  shot("rif", at("R29-03") - 0.08, (a, b) => [[a, 1075, 1050, 2.05], [T.unplug, 1075, 1060, 2.0], [b, 1075, 1090, 1.82]]); // blinking, unplugged
  shot("rif", at("R29-04") - 0.13, (a, b) => [[a, 706, 1400, 1.45], [b, 720, 1300, 1.6]]); // Ugo explains
  shot("albero", at("R29-05") - 0.11, (a, b) => [[a, 650, 2460, 1.6], [b, 620, 2440, 1.85]]); // 1: the stencil
  shot("colino", at("R29-06") - 0.18, (a, b) => [[a, 1060, 2730, 2.0], [b, 1060, 2760, 2.15]]); // 2: smooth foam
  shot("colino", at("R29-06$") + 0.24, (a, b) => [[a, 1060, 2760, 2.15], [a + 1.6, 1030, 1900, 1.15], [b, 1040, 1850, 1.3]]); // 3: sieve
  shot("albero", at("R29-07") - 0.01, (a, b) => [[a, 1320, 1130, 1.6], [b, 1310, 1150, 1.82]]); // the tree appears
  shot("rif", T.swap, (a, b) => [[a, 1075, 1250, 1.6], [b, 1075, 1200, 1.78]]); // the idea
  shot("cacao", at("R29-09") - 0.12, (a, b) => {
    const p = at("R29-08");
    return [[a, 1582, 1180, 2.2], [p, 1582, 1170, 2.26], [p + 0.24, 1640, 1150, 2.7, "p"], [b, 1645, 1150, 2.74]];
  }); // the Zia, all cocoa: «Cornè.»
  shot("rif", T.renna - 0.06, (a, b) => [[a, 1075, 1060, 2.4], [b, 1075, 1060, 2.55]]); // Cornelio, nervous
  shot("cacao", T.whip, (a, b) => [[a, 1536, 1130, 2.0], [T.sneeze, 1560, 1140, 2.1], [b, 1520, 1150, 2.0]]); // the reindeer sneezes
  shot("cacao", at("R29-12") - 0.74, (a, b) => [[a, 539, 1060, 1.9], [b, 580, 1040, 2.1]]); // Ugo, hit
  shot("cacao", at("R29-13") - 0.17, (a, b) => [[a, 1365, 1250, 1.5], [T.lui - 0.3, 1330, 1190, 1.6], [b, 1300, 1150, 1.68]]); // the Zia and Cornelio
  shot("cacao", at("R29-13:cappuccino") - 0.34, (a, b) => [[a, 600, 1250, 1.6], [b, 560, 1150, 1.8]]); // Ugo: Dantès, H24
  shot("albero", D.end + 1, (a, b) => [[a, 1229, 1456, 1.25], [at("R29-13$") + 0.4, 1300, 1300, 1.45], [b, 1300, 1300, 1.45]]); // the cappuccino

  function camAt(s, t) {
    const k = s.keys;
    let c = k[k.length - 1];
    if (t <= k[0][0]) c = k[0];
    else {
      for (let i = 1; i < k.length; i++) {
        if (t <= k[i][0]) {
          const a = k[i - 1], b = k[i];
          const p = (ease[b[4] || "s"])(clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1));
          c = [t, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p, a[3] + (b[3] - a[3]) * p];
          break;
        }
      }
    }
    const z = Math.max(1, c[3]);
    const hw = 1024 / z, hh = 1820 / z;
    return { cx: clamp(c[1], hw, 2048 - hw), cy: clamp(c[2], hh, 3640 - hh), z };
  }

  const SHAKES = [[T.gig, 0.35, 14], [T.cloud, 0.8, 9], [T.sneeze, 0.6, 24], [T.whip + 0.06, 0.4, 16]];
  function shake(t) {
    let dx = 0, dy = 0;
    for (const [s, d, a] of SHAKES) {
      if (t >= s && t < s + d) {
        const k = 1 - (t - s) / d;
        dx += a * k * Math.sin(t * 93.1 + s);
        dy += a * k * Math.sin(t * 71.7 + 2 * s);
      }
    }
    return [dx, dy];
  }

  // ---------- layers ----------
  const LAYERS = {};
  for (const name of ["rif", "cacao", "colino", "albero"]) {
    const L = document.getElementById("L-" + name);
    LAYERS[name] = { el: L, cam: L.querySelector(".cam") };
  }

  // ---------- the Christmas lights on Cornelio (layout coordinates of the rif layer) ----------
  const svgR = document.getElementById("ov-rif");
  const defs = el("defs", {}, svgR);
  const COLS = ["#FFD36B", "#FF4D4D", "#5BE38A", "#45E6FF", "#FF4DB8"];
  COLS.forEach((c, i) => {
    const g = el("radialGradient", { id: "gl" + i }, defs);
    el("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": "0.95" }, g);
    el("stop", { offset: "0.25", "stop-color": c, "stop-opacity": "0.8" }, g);
    el("stop", { offset: "1", "stop-color": c, "stop-opacity": "0" }, g);
  });
  const garland = el("g", { id: "garland" }, svgR);
  const STRANDS = [
    "M 505 503 C 530 440, 610 440, 634 503",
    "M 470 668 C 520 712, 620 712, 668 666",
    "M 430 722 C 500 780, 620 780, 737 716",
    "M 425 822 C 520 882, 640 862, 762 792",
    "M 440 942 C 540 1012, 650 992, 777 912",
    "M 470 690 C 560 812, 640 942, 762 1092",
    "M 425 822 C 360 862, 300 842, 200 910",
    "M 762 792 C 802 862, 792 942, 817 1012",
  ];
  const bulbs = [];
  STRANDS.forEach((d, si) => {
    const p = el("path", { d, fill: "none", stroke: "#1d4a26", "stroke-width": 2.6, "stroke-linecap": "round" }, garland);
    const len = p.getTotalLength();
    for (let s = 6, k = 0; s < len - 3; s += 15, k++) {
      const q = p.getPointAtLength(s), q2 = p.getPointAtLength(Math.min(len, s + 1));
      const ang = (Math.atan2(q2.y - q.y, q2.x - q.x) * 180) / Math.PI + 90;
      const ci = (si * 2 + k) % COLS.length;
      const glow = el("circle", { cx: q.x, cy: q.y + 4, r: 14, fill: `url(#gl${ci})` }, garland);
      const b = el("ellipse", { cx: q.x, cy: q.y + 4, rx: 3.4, ry: 5.1, fill: COLS[ci], transform: `rotate(${ang - 90} ${q.x} ${q.y + 4})`, stroke: "rgba(0,0,0,.35)", "stroke-width": 0.6 }, garland);
      bulbs.push({ glow, b, ci, n: bulbs.length });
    }
  });
  // the one bulb that stays in his curls, in both photos of the group
  const curlBulbs = ["ov-rif", "ov-cacao"].map((id) => {
    const svg = document.getElementById(id);
    if (id === "ov-cacao") {
      const d2 = el("defs", {}, svg);
      const g = el("radialGradient", { id: "glc" }, d2);
      el("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": "0.95" }, g);
      el("stop", { offset: "0.25", "stop-color": "#FFD36B", "stop-opacity": "0.85" }, g);
      el("stop", { offset: "1", "stop-color": "#FFD36B", "stop-opacity": "0" }, g);
    }
    const g = el("g", { opacity: 0 }, svg);
    el("path", { d: "M 538 444 q 6 -10 16 -6 q 9 4 14 -4", fill: "none", stroke: "#123018", "stroke-width": 2 }, g);
    el("circle", { cx: 556, cy: 452, r: 20, fill: id === "ov-cacao" ? "url(#glc)" : "url(#gl0)" }, g);
    el("ellipse", { cx: 556, cy: 452, rx: 3.6, ry: 5.4, fill: "#FFE7A0", transform: "rotate(25 556 452)" }, g);
    return g;
  });

  // ---------- antlers and a red nose for the Zia (layout coordinates of the cacao layer) ----------
  const svgC = document.getElementById("ov-cacao");
  const renna = el("g", { opacity: 0 }, svgC);
  const antler = (sx) => {
    const g = el("g", { transform: `translate(925 418) scale(${sx} 1)` }, renna);
    const d = "M 22 6 C 30 -30, 44 -60, 40 -96 M 36 -44 C 52 -52, 64 -66, 70 -82 M 40 -74 C 30 -86, 22 -98, 18 -112 M 41 -90 C 52 -100, 60 -112, 62 -126";
    el("path", { d, fill: "none", stroke: "#1A0D14", "stroke-width": 13, "stroke-linecap": "round" }, g);
    el("path", { d, fill: "none", stroke: "#9A6234", "stroke-width": 8, "stroke-linecap": "round" }, g);
    el("path", { d, fill: "none", stroke: "#C98A52", "stroke-width": 2.5, "stroke-linecap": "round", transform: "translate(-1.5 -1.5)" }, g);
  };
  antler(1);
  antler(-1);
  const nd = el("defs", {}, svgC);
  const ng = el("radialGradient", { id: "naso", cx: "0.4", cy: "0.35" }, nd);
  el("stop", { offset: "0", "stop-color": "#FFB0B0" }, ng);
  el("stop", { offset: "0.35", "stop-color": "#FF2A2A" }, ng);
  el("stop", { offset: "1", "stop-color": "#A80012" }, ng);
  const nh = el("radialGradient", { id: "nasoGlow" }, nd);
  el("stop", { offset: "0", "stop-color": "#FF3B3B", "stop-opacity": "0.75" }, nh);
  el("stop", { offset: "1", "stop-color": "#FF3B3B", "stop-opacity": "0" }, nh);
  el("circle", { cx: 924, cy: 607, r: 34, fill: "url(#nasoGlow)" }, renna);
  el("circle", { cx: 924, cy: 607, r: 13, fill: "url(#naso)", stroke: "#5A0008", "stroke-width": 1.4 }, renna);
  el("ellipse", { cx: 919, cy: 602, rx: 3.5, ry: 2.4, fill: "#fff", opacity: 0.85 }, renna);

  // ---------- energy effects of the v2 graphics (frame coordinates) ----------
  const sp = document.getElementById("sparks");
  const sdefs = el("defs", {}, sp);
  for (const [nome, c] of [["ciano", "#45E6FF"], ["ambra", "#FFB547"], ["rosa", "#FF4DB8"]]) {
    const f = el("filter", { id: `alone-${nome}`, x: "-200%", y: "-200%", width: "500%", height: "500%" }, sdefs);
    el("feGaussianBlur", { in: "SourceAlpha", stdDeviation: 6, result: "b" }, f);
    el("feFlood", { "flood-color": c, result: "c" }, f);
    el("feComposite", { in: "c", in2: "b", operator: "in", result: "g" }, f);
    const m = el("feMerge", {}, f);
    el("feMergeNode", { in: "g" }, m);
    el("feMergeNode", { in: "g" }, m);
    el("feMergeNode", { in: "SourceGraphic" }, m);
  }
  const STAR = "M0,-1 C0.12,-0.12 0.12,-0.12 1,0 C0.12,0.12 0.12,0.12 0,1 C-0.12,0.12 -0.12,0.12 -1,0 C-0.12,-0.12 -0.12,-0.12 0,-1Z";
  function fxGroup(id, cx, cy, opt) {
    const g = el("g", { id, opacity: 0, style: `transform-origin:${cx}px ${cy}px` }, sp);
    const sc = opt.r || 1;
    if (opt.scie) {
      for (let k = 0; k < opt.scie; k++) {
        const ang = (k / opt.scie) * Math.PI * 2 + 0.3 * Math.sin(k * 7.1);
        const r1 = (250 + 30 * Math.sin(k * 3.3)) * sc, r2 = r1 + (110 + 30 * Math.cos(k * 2.1)) * sc;
        const w = 10;
        const x1 = cx + Math.cos(ang) * r1, y1 = cy + Math.sin(ang) * r1 * 1.15;
        const x2 = cx + Math.cos(ang) * r2, y2 = cy + Math.sin(ang) * r2 * 1.15;
        const nx = -Math.sin(ang) * w, ny = Math.cos(ang) * w;
        el("path", { d: `M${x1},${y1} L${x2 + nx},${y2 + ny} L${x2 - nx},${y2 - ny} Z`, fill: k % 2 ? "#C9FBFF" : "#FFE9B0", filter: `url(#alone-${k % 2 ? "ciano" : "ambra"})`, opacity: 0.95 }, g);
      }
    }
    const pts = opt.stelle || [];
    for (const [dx, dy, s, c] of pts) el("path", { d: STAR, fill: "#fff", transform: `translate(${cx + dx * sc},${cy + dy * sc}) scale(${s})`, filter: `url(#alone-${c})` }, g);
    for (const [dx, dy, rot, s] of opt.saette || []) {
      el("path", { d: "M0,-60 L22,-8 L6,-6 L26,52 L-18,-2 L-2,-4 Z", fill: "#FFD54A", stroke: "#1A0D14", "stroke-width": 4, "stroke-linejoin": "round", transform: `translate(${cx + dx * sc},${cy + dy * sc}) rotate(${rot}) scale(${s})`, filter: "url(#alone-ambra)" }, g);
    }
    return g;
  }
  const STELLE = [[-190, -390, 34, "ciano"], [360, -360, 28, "ambra"], [420, 120, 24, "rosa"], [-170, 300, 20, "ambra"], [-110, -460, 16, "rosa"], [220, 360, 18, "ciano"]];
  fxGroup("fxHook", 540, 1090, { r: 0.92, scie: 14, stelle: STELLE, saette: [[-330, -230, -20, 1.1], [330, -200, 25, 0.9]] });
  fxGroup("fxReveal", 540, 980, { stelle: [[-330, -280, 30, "ambra"], [340, -300, 26, "ciano"], [380, 200, 22, "rosa"], [-360, 240, 24, "ciano"], [0, -420, 18, "ambra"], [-60, 400, 16, "rosa"]] });
  fxGroup("fxIdea", 590, 470, { r: 0.45, stelle: [[-200, -120, 18, "ambra"], [210, -80, 16, "ciano"], [180, 140, 12, "rosa"], [-190, 130, 12, "ambra"]] });
  fxGroup("fxGig", 330, 1180, { scie: 12, r: 1.25, saette: [[300, -300, 20, 1]] });
  fxGroup("fxRenna", 774, 560, { r: 0.7, stelle: [[-260, -120, 24, "ambra"], [270, -150, 22, "ciano"], [300, 160, 18, "rosa"], [-280, 170, 16, "ambra"]] });
  fxGroup("fxLui", 350, 860, { r: 0.75, stelle: [[-200, -300, 26, "ambra"], [230, -280, 22, "rosa"], [260, 150, 20, "ciano"], [-230, 180, 18, "ambra"], [0, -380, 14, "ciano"]] });
  fxGroup("fxEnd", 540, 640, { stelle: [[-390, -320, 26, "rosa"], [390, -260, 34, "ciano"], [340, 420, 22, "ambra"], [-350, 360, 30, "ciano"], [440, 120, 16, "rosa"], [-430, 60, 14, "ambra"]] });

  // ---------- particles (frame coordinates) ----------
  const cv = document.getElementById("fx");
  const ctx = cv.getContext("2d");
  let CUR = { layer: "rif", tx: 0, ty: 0, z: 1 };
  const toFrame = (c, sx, sy) => [c.tx + sx * KX * c.z, c.ty + sy * KY * c.z];
  const camFor = (layerShotTime) => {
    const s = SH.find((q) => layerShotTime >= q.t0 && layerShotTime < q.t1) || SH[SH.length - 1];
    const c = camAt(s, layerShotTime);
    return { tx: 540 - c.cx * KX * c.z, ty: 960 - c.cy * KY * c.z, z: c.z };
  };

  function dot(x, y, r, a, col) {
    ctx.globalAlpha = a;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function puff(x, y, r, a, rgb) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(0.55, `rgba(${rgb},${a * 0.6})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  // cocoa falling from the sieve, in the photo of the sieve
  function drawStream(t) {
    const RATE = 70, LIFE = 1.3;
    const i0 = Math.max(0, Math.floor((t - LIFE - T.stream0) * RATE)), i1 = Math.floor((t - T.stream0) * RATE);
    for (let i = i0; i <= i1; i++) {
      const ts = T.stream0 + i / RATE, age = t - ts;
      if (age < 0 || age > LIFE) continue;
      const sx = 1060 + (hash(i, 1) - 0.5) * 120 + (hash(i, 2) - 0.5) * 40 * age;
      const sy = 2085 + (380 + 240 * hash(i, 3)) * age + 160 * age * age;
      if (sy > 2840) continue;
      const [x, y] = toFrame(CUR, sx, sy);
      const r = (0.9 + 1.8 * hash(i, 4)) * KX * CUR.z;
      dot(x, y, r, 0.55 + 0.35 * hash(i, 5), hash(i, 6) > 0.5 ? "#6B3F27" : "#8A5636");
    }
  }

  // the cocoa cloud of the giant stencil
  function drawCloud(t) {
    const u = t - T.cloud;
    if (u < 0 || u > 2.3) return;
    for (let j = 0; j < 46; j++) {
      const d0 = 0.03 * j * hash(j, 1);
      const v = u - d0;
      if (v < 0) continue;
      const ang = -Math.PI * (0.05 + 0.9 * hash(j, 2));
      const sp = 600 + 900 * hash(j, 3);
      const dist = sp * (1 - Math.exp(-v * 2.2)) / 2.2;
      const x = 330 + Math.cos(ang) * dist * 1.3 + (hash(j, 4) - 0.5) * 300;
      const y = 1350 + Math.sin(ang) * dist + (hash(j, 5) - 0.5) * 300 + 40 * v;
      const r = 90 + (260 + 200 * hash(j, 6)) * Math.min(1, v * 1.6);
      let a = Math.min(1, v * 4) * 0.82;
      const out = 1.3 + 0.6 * hash(j, 7);
      if (v > out) a *= Math.max(0, 1 - (v - out) / 0.55);
      puff(x, y, r, a, hash(j, 8) > 0.5 ? "98,60,38" : "120,78,50");
    }
    // the brown curtain that hides the cut to the Zia
    const s = T.swap - T.cloud;
    let k = 0;
    if (u < s) k = clamp((u - 0.25) / (s - 0.25), 0, 1);
    else k = clamp(1 - (u - s) / 0.8, 0, 1);
    if (k > 0) {
      ctx.globalAlpha = 0.93 * k;
      ctx.fillStyle = "#5E3A25";
      ctx.fillRect(0, 0, 1080, 1920);
    }
    // fine dust in the air
    for (let i = 0; i < 260; i++) {
      const x = (hash(i, 9) * 1180 - 50 + 40 * Math.sin(u * 1.3 + i)) % 1080;
      const y = hash(i, 10) * 1920 + 60 * u;
      dot(x, y, 1 + 2.4 * hash(i, 11), 0.5 * Math.min(1, u * 3) * Math.max(0, 1 - (u - 1.6) / 0.7), "#4A2C1B");
    }
  }

  // the sneeze: cocoa out of the Zia, to the left
  function drawSneeze(t) {
    const u = t - T.sneeze;
    if (u < 0 || u > 1.2) return;
    const c = camFor(T.sneeze);
    const [nx, ny] = toFrame(c, 1753, 1160);
    for (let i = 0; i < 180; i++) {
      const d0 = 0.12 * hash(i, 1);
      const v = u - d0;
      if (v < 0) continue;
      const ang = Math.PI + (hash(i, 2) - 0.5) * 1.6;
      const sp = 900 + 1600 * hash(i, 3);
      const dist = (sp * (1 - Math.exp(-v * 3))) / 3;
      const x = nx + Math.cos(ang) * dist, y = ny + Math.sin(ang) * dist + 120 * v * v;
      const a = Math.max(0, 1 - v / 0.9) * 0.85;
      dot(x, y, 2 + 5 * hash(i, 4), a, hash(i, 5) > 0.5 ? "#6B3F27" : "#8A5636");
    }
    for (let j = 0; j < 10; j++) {
      const v = u - 0.04 * j;
      if (v < 0) continue;
      const ang = Math.PI + (hash(j, 6) - 0.5) * 0.9;
      const dist = 500 * (1 - Math.exp(-v * 2.5));
      puff(nx + Math.cos(ang) * dist, ny + Math.sin(ang) * dist, 70 + 170 * v, Math.max(0, 0.7 - v * 0.7), "112,72,46");
    }
  }

  // the cocoa reaching Ugo from the right
  function drawSplash(t) {
    const u = t - T.whip;
    if (u < -0.05 || u > 0.9) return;
    const c = camFor(T.whip + 0.2);
    const [fx, fy] = toFrame(c, 330, 980);
    for (let i = 0; i < 150; i++) {
      const d0 = 0.15 * hash(i, 1);
      const v = u - d0;
      if (v < 0) continue;
      const y0 = fy + (hash(i, 2) - 0.5) * 500;
      const p = Math.min(1, v / 0.22);
      const x = 1150 + (fx + (hash(i, 3) - 0.3) * 260 - 1150) * p;
      const y = y0 + (fy + (hash(i, 4) - 0.5) * 300 - y0) * p;
      const a = p < 1 ? 0.85 : Math.max(0, 0.85 - (v - 0.22) * 1.6);
      dot(x, y, 2 + 5 * hash(i, 5), a, hash(i, 6) > 0.5 ? "#6B3F27" : "#8A5636");
    }
    for (let j = 0; j < 8; j++) {
      const v = u - 0.2 - 0.03 * j;
      if (v < 0) continue;
      puff(fx + (hash(j, 7) - 0.5) * 260, fy + (hash(j, 8) - 0.5) * 300, 80 + 220 * v, Math.max(0, 0.6 - v * 0.9), "112,72,46");
    }
  }

  // cocoa still in the air, in the photos after the cloud
  function drawDust(t) {
    for (let i = 0; i < 70; i++) {
      const per = 4 + 3 * hash(i, 1);
      const ph = ((t + per * hash(i, 2)) % per) / per;
      const x = hash(i, 3) * 1080 + 30 * Math.sin(t * 0.9 + i);
      const y = -40 + ph * 2000;
      dot(x, y, 1.2 + 2.6 * hash(i, 4), 0.45 * Math.sin(Math.PI * ph), "#5A3420");
    }
  }

  // ---------- one frame ----------
  function render(t) {
    const s = SH.find((q) => t >= q.t0 && t < q.t1) || SH[SH.length - 1];
    const c = camAt(s, t);
    const [dx, dy] = shake(t);
    const tx = 540 - c.cx * KX * c.z + dx, ty = 960 - c.cy * KY * c.z + dy;
    for (const n in LAYERS) LAYERS[n].el.style.visibility = n === s.layer ? "visible" : "hidden";
    LAYERS[s.layer].cam.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${c.z.toFixed(4)})`;
    CUR = { layer: s.layer, tx, ty, z: c.z };

    // the lights: twinkling, blinking on Ugo's words, unplugged, falling
    const lastBlink = T.blink.filter((b) => b <= t).pop();
    const blinking = t >= T.blink[0] && t < T.unplug && t < T.blink[T.blink.length - 1] + 0.5;
    for (const q of bulbs) {
      let on;
      if (t >= T.unplug) on = 0;
      else if (blinking) on = lastBlink !== undefined && t - lastBlink < 0.17 ? 1 : 0.08;
      else on = hash(q.n, Math.floor(t * 3.2 + q.n * 0.37)) > 0.3 ? 1 : 0.25;
      q.glow.setAttribute("opacity", on.toFixed(2));
      q.b.setAttribute("fill", on > 0.5 ? COLS[q.ci] : "#3a3540");
    }
    const f = clamp((t - T.fall) / 0.7, 0, 1);
    garland.setAttribute("transform", f > 0 ? `translate(${-20 * f} ${420 * f * f}) rotate(${10 * f} 560 800)` : "");
    garland.setAttribute("opacity", (1 - clamp((f - 0.6) / 0.4, 0, 1)).toFixed(2));
    for (const g of curlBulbs) g.setAttribute("opacity", t >= T.bulb ? (0.78 + 0.22 * Math.sin(t * 7)).toFixed(2) : "0");
    renna.setAttribute("opacity", t >= T.renna && t < T.whip ? "1" : "0");
    if (t >= T.renna && t < T.renna + 0.3) {
      const p = clamp((t - T.renna) / 0.3, 0, 1);
      const sc = 0.3 + 0.7 * (1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2)); // back.out
      renna.setAttribute("transform", `translate(925 600) scale(${sc.toFixed(3)}) translate(-925 -600)`);
    } else renna.removeAttribute("transform");

    // particles
    ctx.clearRect(0, 0, 1080, 1920);
    if (s.layer === "colino") drawStream(t);
    if (s.layer === "cacao" && t >= T.swap && t < T.dustEnd) drawDust(t);
    drawCloud(t);
    drawSneeze(t);
    drawSplash(t);
    ctx.globalAlpha = 1;
  }
  window.__render3d = render;

  // ---------- the text layer (assets/kit/overlay.js) ----------
  window.REEL = {
    hook: { in: 0.0, out: ["R29-01$", 0.25] },
    tag: { in: ["R29-03:cappuccino", -0.15], out: ["R29-06$", 0.15] },
    steps: [
      ["#st1", "R29-04", ["R29-04$", 0.4]],
      ["#st2", "R29-05", ["R29-05$", 0.4]],
      ["#st3", "R29-06", ["R29-06$", 0.15]],
    ],
    pills: [
      ["#plug", ["R29-02$", 0.12], ["R29-02$", 0.95]],
      ["#pBolle", "bolle", ["R29-05$", 0.35]],
      ["#perfetto", ["R29-06$", 0.32], ["R29-07", -0.04]],
      ["#idea", "R29-07:un'idea", ["R29-07$", -0.5]],
      ["#sweat", ["R29-09", 0.15], ["R29-09$", -0.3]],
      ["#etciu", ["R29-10", 0.08], ["R29-10$", -0.1]],
    ],
    pink: ["addobbato", "lampeggi", "cappuccino", "l'albero", "albero", "mascherina", "cartoncino", "schiuma", "liscia", "colino", "dritta", "gigante", "renna", "etciù", "natale", "dantès", "h24", "lui"],
    cyan: ["luci", "cacao", "bolle", "affonda", "tremare", "l'alto", "cornè", "25"],
    end: ["R29-13$", 0.3],
    extra(tl, at) {
      const E = at(["R29-13$", 0.3]);
      tl.fromTo("#pov", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, 0.22);
      tl.to("#pov", { opacity: 0, duration: 0.16 }, at(["R29-01$", 0.25]) - 0.18);
      tl.fromTo("#fxHook", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.08);
      tl.to("#fxHook", { scale: 1.05, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0.5);
      tl.to("#fxHook", { opacity: 0, duration: 0.2 }, at(["R29-01$", 0.05]));
      // flashes on the big cuts
      const flash = (time, a, col) => {
        tl.set("#flash", { backgroundColor: col }, time);
        tl.fromTo("#flash", { opacity: a }, { opacity: 0, duration: 0.28, ease: "power2.out", immediateRender: false }, time);
      };
      flash(at("R29-02:lampeggi") - 0.03, 0.35, "#FFFFFF");
      flash(at(["R29-06$", 0.24]), 0.8, "#FFF6EC");
      flash(at("gigante") - 0.02, 0.35, "#FF4DB8");
      flash(at("R29-10$") - 0.01, 0.55, "#C08A5C");
      // the tree appears
      tl.fromTo("#fxReveal", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, at(["R29-06$", 0.28]));
      tl.to("#fxReveal", { rotation: 8, duration: 1.0, ease: "sine.inOut" }, at(["R29-06$", 0.3]));
      tl.to("#fxReveal", { opacity: 0, duration: 0.2 }, at("R29-07") - 0.2);
      // the arrow: lift the stencil straight up
      tl.fromTo("#freccia", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.25, ease: "back.out(2)" }, at("R29-06:verso") - 0.05);
      tl.to("#freccia", { y: -140, duration: 0.7, ease: "power2.in" }, at("R29-06:l'alto"));
      tl.to("#freccia", { opacity: 0, duration: 0.2 }, at("R29-06:l'alto") + 0.55);
      // the idea and the giant stencil
      tl.fromTo("#fxIdea", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.4)" }, at("R29-07:un'idea"));
      tl.to("#fxIdea", { opacity: 0, duration: 0.2 }, at("R29-07$") - 0.6);
      tl.set("#gigante", { opacity: 1 }, at("gigante") - 0.06);
      tl.fromTo("#gigante", { y: 1100, rotation: -22 }, { y: 0, rotation: -7, duration: 0.42, ease: "back.out(1.5)" }, at("gigante") - 0.06);
      tl.to("#gigante", { rotation: -3, y: -40, duration: 0.5, ease: "sine.inOut" }, at("gigante") + 0.4);
      tl.to("#gigante", { y: -10, rotation: -12, duration: 0.25, ease: "power2.in" }, at("R29-07$") + 0.05);
      tl.set("#gigante", { opacity: 0 }, at(["R29-07$", 0.74]));
      tl.fromTo("#fxGig", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, at("gigante"));
      tl.to("#fxGig", { opacity: 0, duration: 0.2 }, at("R29-07$") + 0.1);
      // the reindeer, and the tree that is him
      tl.fromTo("#fxRenna", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, at("renna"));
      tl.to("#fxRenna", { opacity: 0, duration: 0.2 }, at("R29-10") - 0.05);
      tl.fromTo("#fxLui", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at("R29-12:lui") - 0.05);
      tl.to("#fxLui", { rotation: 10, duration: 0.9, ease: "sine.inOut" }, at("R29-12:lui"));
      tl.to("#fxLui", { opacity: 0, duration: 0.2 }, at("R29-13") - 0.3);
      // end card: stars, addresses
      tl.fromTo("#fxEnd", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, E + 0.35);
      tl.to("#fxEnd", { rotation: 6, duration: 2.6, ease: "sine.inOut" }, E + 0.4);
      tl.fromTo("#indirizzi", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, E + 0.85);
      tl.to("#prova", { opacity: 0.55, duration: 0.01 }, E);
    },
  };
})();
