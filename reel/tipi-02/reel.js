// Tipi da bar #2 · Il cappuccino alle 22: the overlay settings (see assets/kit/overlay.js)
window.REEL = {
  hook: { in: 0.04, out: ["T02-01$", 0.1] },
  tag: { in: ["T02-01$", 0.15], out: ["T02-02", -0.1] },
  pills: [
    ["#pColaz", "colazione", ["T02-03$", 0.3]],
    ["#pPasto", "pasto", ["T02-03$", 0.3]],
  ],
  pink: ["cappuccino", "cappuccini", "gufo", "colazione"],
  cyan: ["dieci", "sera", "pasto", "sette", "mattina", "niente", "contrario"],
  end: ["T02-07$", 0.5],
  extra(tl, at) {
    // the neon clock: 22:00 during the stare, then it rolls on to seven in the morning
    const pop = (a) => tl.fromTo("#clock", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, a);
    const out = (a) => tl.to("#clock", { opacity: 0, scale: 0.85, duration: 0.2, ease: "power2.in" }, a);
    pop(at("T02-01$") + 0.05);
    out(at("T02-03") - 0.25);
    pop(at("T02-06") - 0.15);
    tl.to("#clock", { scale: 1.12, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut" }, at("mattina"));
    out(at("T02-07") + 0.2);
  },
  onTime(t) {
    const box = document.getElementById("clock");
    const a = window.at("sette") - 0.15;
    const p = Math.min(1, Math.max(0, (t - a) / 0.75));
    const h = (22 + Math.floor(p * 9 + 1e-6)) % 24;
    box.querySelector(".hh").textContent = String(h).padStart(2, "0") + ":00";
    box.querySelector(".ic").textContent = p >= 1 ? "☀️" : "🌙";
    box.classList.toggle("am", p >= 1);
  },
};
