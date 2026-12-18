const STORY = {
  shots: [{ t: 0, cam: "WIDE" }, { t: 1, cam: "DUE" }, { t: 2, cam: "UGO" }, { t: 3, cam: "COR" }, { t: 4, cam: "ZIA" }, { t: 5, cam: "CZ" }, { t: 6, cam: "WIDE" }],
  set: (t) => (t >= 6 ? { xmas: 1, snow: 1 } : {}),
  actors(t) {
    const faces = ["smile", "grin", "shock", "worried", "happy", "o", "proud"];
    const k = Math.floor(t);
    return {
      ugo: { x: 470, y: 860, s: 1, st: { lid: k === 2 ? 0.1 : 0.42, mouth: k === 1 ? 0.6 : 0, face: k === 4 ? "happy" : "", brow: 0.3, look: [0.3, 0.2] } },
      cor: { x: 780, y: COUNTER_Y, s: 1, st: { face: faces[k % 7], mouth: k === 3 ? 0.7 : 0, shield: k === 1, hat: k === 6, armR: -1.2 } },
      zia: { x: 300, y: COUNTER_Y, s: 1, st: { face: k === 5 ? "stern" : "smile", mouth: k === 4 ? 0.6 : 0, apron: k === 1 } },
    };
  },
  onCounter(c, t) { drawMachine(c, 130, COUNTER_Y - 30, 0.75); cup(c, 600, COUNTER_Y + 4, 1, {}); },
};
