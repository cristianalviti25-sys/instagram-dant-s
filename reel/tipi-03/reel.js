// Tipi da bar #3 · Il cliente delle 3 di notte: the overlay settings (see assets/kit/overlay.js)
window.REEL = {
  hook: { in: 0.04, out: ["tre", 0] },
  tag: { in: ["T03-02", 0.1], out: ["T03-04", -0.1] },
  pills: [
    ["#pTurno", "lavorare", ["T03-03", 1.3]],
    ["#pRegalo", "T03-07:regalo", ["T03-07$", 0.35]],
  ],
  pink: ["vampiri", "gentile", "cornetto", "regalo"],
  cyan: ["tre", "lavorare", "caffè", "aperti", "vendita", "mondo"],
  end: ["T03-07$", 0.5],
  extra(tl, at) {
    // the neon clock: three in the morning
    tl.fromTo("#clock", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, at("tre") - 0.05);
    tl.to("#clock", { scale: 1.1, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut" }, at("tre") + 0.35);
    tl.to("#clock", { opacity: 0, scale: 0.85, duration: 0.2, ease: "power2.in" }, at("vampiri") - 0.15);
  },
};
