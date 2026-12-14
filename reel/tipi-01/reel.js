// Tipi da bar #1 · Il macchiato caldo, al vetro, con la schiuma a parte: the overlay settings (see assets/kit/overlay.js)
window.REEL = {
  hook: { in: 0.04, out: ["T01-01$", 0.25] },
  tag: { in: "T01-02", out: ["T01-02:caffè", -0.1] },
  steps: [
    ["#step1", "T01-02:caffè", ["T01-03", -0.1]],
    ["#step2", "T01-03", ["T01-04", -0.1]],
    ["#step3", "T01-04", ["T01-04$", 0.35]],
  ],
  pink: ["schiuma", "parte", "dentro", "macchiato"],
  cyan: ["caldo", "vetro", "bicchierino", "tazzina", "goccio", "latte", "accanto", "perfetto", "tazza"],
  end: ["T01-07$", 0.5],
};
