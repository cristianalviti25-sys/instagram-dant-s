// Scena per la copertina del reel 1 (latte montato): Cornelio dentro il «Vesuvio» di schiuma, Ugo con la lattiera.
"use strict";
function lattiera(c, x, y, s, rot = 0) {
  withT(c, x, y, rot, s, () => {
    poly(c, [[-46, -110], [46, -110], [56, 0], [-56, 0]]); fillStroke(c, lin(c, -56, 0, 56, 0, [[0, "#c7ccd6"], [0.5, "#f4f6f9"], [1, "#a9b0bb"]]), 5);
    poly(c, [[46, -110], [80, -126], [52, -96]]); fillStroke(c, "#dfe3e9", 4);
    c.beginPath(); c.arc(-62, -56, 26, Math.PI * 0.5, Math.PI * 1.5); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.lineWidth = 6; c.strokeStyle = "#c7ccd6"; c.stroke();
    puff(c, 0, -118, 38, 1);
  });
}
const STORY = {
  shots: [{ t: 0, cam: "WIDE" }],
  set: () => ({ night: 1, clockH: 3, clockM: 0 }),
  actors(t) {
    const ugo = { x: 470, y: 860, st: ugoState(t, { lid: 0.58, look: [0.7, 0.4], brow: 0.5 }) };
    ugo.st.holdL = (c) => lattiera(c, 10, 0, 0.9);
    const cor = { x: 800, y: COUNTER_Y - 170, st: corState(t, { face: "laugh", armL: 2.5, armR: -2.5, look: [-0.5, -0.4] }) };
    return { ugo, cor, zia: null };
  },
  onCounter(c, t) { drawMachine(c, 125, COUNTER_Y - 32, 0.72); },
  front(c, t) {
    // il Vesuvio di schiuma intorno a Cornelio
    for (const [x, y, r] of [[640, 1250, 120], [960, 1250, 120], [700, 1170, 100], [900, 1170, 100], [800, 1260, 140], [580, 1130, 60], [1020, 1130, 65]]) puff(c, x, y, r, 1);
    for (const [x, y, r] of [[1050, 960, 30], [960, 880, 20]]) { ell(c, x, y, r, r); fillStroke(c, "#fffaf6", 4, "rgba(74,34,51,.5)"); }
  },
};
