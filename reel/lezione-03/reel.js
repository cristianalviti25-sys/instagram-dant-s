// Lezione #3 · Cappuccino o latte macchiato?: the overlay settings (see assets/kit/overlay.js)
window.REEL = {
  hook: { in: 0.04, out: ["L03-01$", 0.3] },
  tag: { in: "L03-02", out: ["L03-03", -0.15] },
  steps: [
    ["#step1", "L03-03", ["L03-04", -0.1]],
    ["#step2", "L03-04", ["L03-05$", 0.3]],
  ],
  pills: [
    ["#pillL", "per", ["L03-05$", 0.3]],
    ["#pillC", "resta", ["L03-05$", 0.3]],
    ["#pillF", "strati", ["L03-05$", 0.3]],
  ],
  pink: ["cappuccino", "contrario", "strati", "fame", "uguali"],
  cyan: ["latte", "macchiato", "caffè", "tazza", "bicchiere", "montato", "macchia", "due"],
  end: ["L03-07$", 0.5],
};
