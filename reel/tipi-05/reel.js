// Tipi da bar #5 · Il gruppo dell'aperitivo: the overlay settings (see assets/kit/overlay.js)
const ORDERS = ["spritz", "analcolico", "succo", "tonica", "chinotto", "prosecco", "frizzante", "naturale", "bitter", "birra", "T05-05:tè", "spremuta"];
window.REEL = {
  hook: { in: 0.04, out: ["T05-02", 0.5] },
  tag: { in: ["T05-03", 0], out: ["T05-05", -0.1] },
  pills: [["#pGuida", "guida", ["T05-08$", 0.4]]],
  pink: ["spritz", "prosecco", "bitter", "birra", "dodici"],
  cyan: ["analcolico", "l'analcolico", "succo", "tonica", "ghiaccio", "chinotto", "frizzante", "naturale", "spremuta", "undici", "guida", "fatto"],
  end: ["T05-08$", 0.5],
  extra(tl, at) {
    // the order counter: 1/12 ... 12/12
    tl.fromTo("#count", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, at(["T05-02", 0.5]));
    for (const w of ORDERS.slice(2)) tl.to("#count", { scale: 1.1, duration: 0.08, yoyo: true, repeat: 1, ease: "sine.inOut" }, at(w) + 0.08);
    tl.to("#count", { opacity: 0, scale: 0.85, duration: 0.2, ease: "power2.in" }, at("T05-06$") + 0.1);
  },
  onTime(t) {
    const box = document.getElementById("count");
    let n = 0;
    for (const w of ORDERS) if (t >= window.at(w) + 0.08) n++;
    box.querySelector(".n").textContent = n + "/12";
    box.classList.toggle("done", n >= 12);
  },
};
