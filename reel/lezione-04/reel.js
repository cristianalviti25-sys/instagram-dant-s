// Lezione #4 · La tazzina va servita calda: the overlay settings (see assets/kit/overlay.js)
window.REEL = {
  hook: { in: 0.04, out: ["L04-01$", 0.25] },
  tag: { in: "L04-02", out: ["L04-03", -0.15] },
  steps: [
    ["#step1", "L04-03", ["L04-04", -0.1]],
    ["#step2", "L04-04", ["L04-05", -0.1]],
    ["#step3", "L04-05", ["L04-05$", 0.35]],
  ],
  pink: ["freddo", "muore", "ruba", "fredda", "caldo", "cornetto"],
  cyan: ["tazzine", "frigo", "fresche", "tazzina", "pesa", "macchina", "sorso", "calore", "lassù", "minuti"],
  end: ["L04-07$", 0.5],
};
