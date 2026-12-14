// Word and line times for the reels made with the kit. Loaded after DATA (written by tools/inject_reel.py).
// at(spec) is the same as in tools/inject_reel.py:
//   12.5 or "12.5"     a time in seconds
//   "T01-03"           the start of a line, "T01-03$" its end
//   "secondi#2"        the second word "secondi" (lower case, without punctuation), "secondi#2$" its end
//   "L02-07:secondi"   the word "secondi" inside line L02-07
//   ["secondi", -0.2]  a spec and an offset in seconds
(function () {
  const D = window.DATA || { lines: [], words: [], end: 10 };
  const bare = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}_']/gu, "").replace(/^'+|'+$/g, "");
  function at(spec) {
    if (Array.isArray(spec)) return at(spec[0]) + (spec[1] || 0);
    if (typeof spec === "number") return spec;
    let s = String(spec).trim();
    if (/^-?[\d.]+$/.test(s)) return parseFloat(s);
    const end = s.endsWith("$");
    if (end) s = s.slice(0, -1);
    const L = D.lines.find((l) => l.id === s);
    if (L) return end ? L.end : L.start;
    const k = s.lastIndexOf(":");
    const line = k >= 0 ? s.slice(0, k) : "";
    let word = k >= 0 ? s.slice(k + 1) : s;
    let n = 1;
    const h = word.indexOf("#");
    if (h >= 0) {
      n = parseInt(word.slice(h + 1), 10) || 1;
      word = word.slice(0, h);
    }
    const hits = D.words.filter((w) => bare(w.text) === bare(word) && (!line || w.line === line));
    if (hits.length < n) throw new Error("no word for " + spec);
    return end ? hits[n - 1].end : hits[n - 1].start;
  }
  window.at = at;
  window.lineOf = (id) => D.lines.find((l) => l.id === id);
  window.bareWord = bare;
  // who is speaking at time t (the main voice of the line), or null
  window.speaker = (t) => {
    const L = D.lines.find((l) => t >= l.start && t <= l.end + 0.1);
    return L ? L.who : null;
  };
})();
