// The 2D layer of a reel made with the kit: hook, lesson tag, step labels, word-by-word captions and
// the end card, all on one paused GSAP timeline that the HyperFrames runtime seeks. The timeline also
// drives the 3D layer (window.__render3d). Reads window.REEL (the reel's settings) and window.DATA.
//
// REEL = {
//   hook: { in, out },                 times (see at() in data.js) of the hook text #hook
//   tag:  { in, out },                 the lesson tag #tag (optional)
//   steps: [[selector, in, out], ...]  the step labels (.label)
//   pills: [[selector, in, out], ...]  other small labels that pop in and out
//   pink: [...], cyan: [...]           caption words in pink or cyan (lower case, no punctuation)
//   end: time                          the end card starts here (the logo lights up like a neon sign)
//   extra(tl, at, D)                   anything else on the same timeline
//   onTime(t)                          called at every seek (counters, clocks)
// }
(function () {
  const R = window.REEL;
  const D = window.DATA;
  const END = D.end;
  const words = D.words || [];
  const at = window.at;
  const bare = window.bareWord;
  const endAt = at(R.end);

  // ---- captions: 2-4 words at a time, keywords in pink or cyan ----
  const FUNC = new Set(["di", "a", "il", "la", "le", "lo", "un", "una", "e", "del", "sul", "alle", "ti", "te", "si", "non", "in", "con", "che", "per", "da", "mi", "è"]);
  const PINK = new Set(R.pink || []);
  const CYAN = new Set(R.cyan || []);
  const isFunc = (w) => FUNC.has(bare(w.text));
  const chunks = [];
  let cur = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = words[i + 1];
    cur.push(w);
    const lineEnd = !next || next.line !== w.line;
    const punct = /[.,!?:;…]$/.test(w.text);
    const strong = /[.!?:]$/.test(w.text);
    const leftInLine = words.slice(i + 1).filter((x) => x.line === w.line).length;
    const brk = lineEnd || strong || (punct && cur.length >= 2);
    if (!brk && cur.length >= 4) {
      if (leftInLine === 1) continue; // keep a 5-word ending together
      const carry = [];
      while (cur.length > 2 && isFunc(cur[cur.length - 1])) carry.unshift(cur.pop());
      chunks.push(cur);
      cur = carry;
      continue;
    }
    if (brk) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);

  const capsRoot = document.getElementById("caps");
  const caps = chunks.map((ws, i) => {
    const el = document.createElement("div");
    el.className = "cap " + ws[0].who;
    const spans = ws.map((w) => {
      const s = document.createElement("span");
      const b = bare(w.text);
      s.className = "w" + (PINK.has(b) ? " kp" : CYAN.has(b) ? " kc" : "");
      s.textContent = w.text;
      el.appendChild(s);
      return s;
    });
    capsRoot.appendChild(el);
    const nextC = chunks[i + 1];
    const last = ws[ws.length - 1];
    let tout = last.end + 0.45;
    if (nextC) tout = Math.min(tout, nextC[0].start - 0.04);
    tout = Math.min(tout, endAt + 0.2);
    return { el, spans, ws, tin: ws[0].start - 0.04, tout };
  });

  const fontsReady = Promise.all([
    document.fonts.load('400 100px "Chewy"'),
    document.fonts.load('800 100px "Outfit"'),
    document.fonts.load('400 100px "Tilt Neon"'),
    document.fonts.load('100px "Noto Color Emoji"', "😱☕🤔🥶😅🤯👀🌙⚔️😵🥛"),
  ]).catch(() => {});

  fontsReady.then(() => {
    const tl = gsap.timeline({ paused: true });

    if (R.hook) {
      const a = at(R.hook.in ?? 0.04);
      const b = at(R.hook.out);
      tl.fromTo("#hook", { opacity: 0, scale: 0.55, rotation: -5 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.32, ease: "back.out(2.2)" }, a);
      tl.to("#hook", { rotation: 1.5, duration: 0.08, ease: "sine.inOut", yoyo: true, repeat: 5 }, a + 0.45);
      tl.to("#hook", { opacity: 0, scale: 0.7, y: -30, duration: 0.18, ease: "power2.in" }, b - 0.18);
    }
    if (R.tag) {
      tl.fromTo("#tag", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.3, ease: "back.out(1.8)" }, at(R.tag.in));
      tl.to("#tag", { opacity: 0, x: -40, duration: 0.18, ease: "power2.in" }, at(R.tag.out) - 0.18);
    }
    for (const [sel, a0, b0] of R.steps || []) {
      const a = at(a0),
        b = at(b0);
      tl.fromTo(sel, { opacity: 0, x: -80 }, { opacity: 1, x: 0, duration: 0.32, ease: "back.out(1.9)" }, a);
      tl.fromTo(sel + " .num", { scale: 0.3, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.45, ease: "back.out(2.4)" }, a + 0.04);
      tl.to(sel, { opacity: 0, x: -50, duration: 0.18, ease: "power2.in" }, b - 0.18);
    }
    for (const [sel, a0, b0] of R.pills || []) {
      const a = at(a0),
        b = at(b0);
      tl.fromTo(sel, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(2.2)" }, a);
      tl.to(sel, { opacity: 0, scale: 0.8, duration: 0.16, ease: "power2.in" }, b - 0.16);
    }

    // captions
    caps.forEach((c) => {
      tl.set(c.el, { opacity: 1 }, c.tin);
      c.spans.forEach((s, k) => {
        tl.fromTo(s, { opacity: 0, scale: 0.6, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 0.16, ease: "back.out(2.6)" }, Math.max(c.tin, c.ws[k].start - 0.03));
      });
      tl.to(c.el, { opacity: 0, duration: 0.05, ease: "none" }, c.tout - 0.05);
    });

    // end card: the logo lights up like a neon sign
    const L = "#logo";
    tl.to("#dim", { opacity: 1, duration: 0.6, ease: "sine.inOut" }, endAt - 0.2);
    tl.set(L, { opacity: 0, scale: 0.94 }, endAt - 0.3);
    tl.to(L, { opacity: 1, duration: 0.03 }, endAt);
    tl.to(L, { opacity: 0.15, duration: 0.03 }, endAt + 0.07);
    tl.to(L, { opacity: 1, duration: 0.03 }, endAt + 0.15);
    tl.to(L, { opacity: 0.35, duration: 0.03 }, endAt + 0.22);
    tl.to(L, { opacity: 1, duration: 0.04 }, endAt + 0.3);
    tl.to(L, { scale: 1, duration: 1.2, ease: "power2.out" }, endAt);
    tl.to(L, { scale: 1.03, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: 1 }, endAt + 1.2);
    tl.fromTo("#h24", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, endAt + 0.55);

    if (R.extra) R.extra(tl, at, D);
    tl.to({}, { duration: 0.01 }, END - 0.01);

    // the 3D layer follows the same clock
    tl.eventCallback("onUpdate", () => {
      if (R.onTime) R.onTime(tl.time());
      if (window.__render3d) window.__render3d(tl.time());
    });
    window.__timelines = window.__timelines || {};
    window.__timelines["main"] = tl;
  });
})();
