// Lezione #5 · Il bombolone senza doccia di zucchero: the overlay settings (see assets/kit/overlay.js)
window.REEL = {
  hook: { in: 0.04, out: ["L05-01$", 0.25] },
  tag: { in: "L05-02", out: ["L05-03", -0.15] },
  steps: [
    ["#step1", "L05-03", ["L05-04", -0.1]],
    ["#step2", "L05-04", ["L05-05", -0.1]],
    ["#step3", "L05-05", ["L05-05$", 0.3]],
    ["#step4", "L05-07", ["L05-07$", 0.4]],
  ],
  pink: ["nevicato", "riso", "ridere", "fiato", "crema", "barista", "sempre"],
  cyan: ["bombolone", "tovagliolo", "lato", "zucchero", "mordi", "parlare", "facile"],
  end: ["L05-07$", 0.5],
};
