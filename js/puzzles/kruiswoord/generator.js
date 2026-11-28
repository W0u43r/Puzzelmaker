/*
 * Kruiswoord-generator (vrije vorm: woorden haken in elkaar, geen zwarte vakjes).
 * Aanpak: veel pogingen met een andere volgorde; per stap het woord + de plek
 * kiezen met de meeste kruisingen en het meest compacte rooster. Beste poging wint.
 */
(function () {
  const P = window.Puzzel;
  const DIR = { across: [0, 1], down: [1, 0] };
  const key = (r, c) => r + "," + c;

  class Layout {
    constructor(maxSize) {
      this.max = maxSize;
      this.cells = new Map(); // key -> {r, c, ch, across, down}
      this.byLetter = {};     // letter -> [cell]
      this.words = [];
      this.inter = 0;
      this.box = null;
    }
    get(r, c) { return this.cells.get(key(r, c)); }

    bounds(r, c, dir, n) {
      const [dr, dc] = DIR[dir];
      const b = this.box || { r0: r, r1: r, c0: c, c1: c };
      const r0 = Math.min(b.r0, r), c0 = Math.min(b.c0, c);
      const r1 = Math.max(b.r1, r + dr * (n - 1)), c1 = Math.max(b.c1, c + dc * (n - 1));
      return { r0, r1, c0, c1, h: r1 - r0 + 1, w: c1 - c0 + 1 };
    }

    /** Aantal kruisingen als het woord hier past, anders -1. */
    check(word, r, c, dir) {
      const [dr, dc] = DIR[dir], n = word.length;
      if (this.get(r - dr, c - dc) || this.get(r + dr * n, c + dc * n)) return -1;
      let inter = 0;
      for (let i = 0; i < n; i++) {
        const rr = r + dr * i, cc = c + dc * i, cell = this.get(rr, cc);
        if (cell) {
          if (cell.ch !== word[i] || cell[dir]) return -1;
          inter++;
        } else if (this.get(rr + dc, cc + dr) || this.get(rr - dc, cc - dr)) {
          return -1; // zou een ongewild woord naast een ander vormen
        }
      }
      if (this.words.length && (inter === 0 || inter === n)) return -1;
      const b = this.bounds(r, c, dir, n);
      if (b.h > this.max || b.w > this.max) return -1;
      return inter;
    }

    place(entry, r, c, dir, inter) {
      const [dr, dc] = DIR[dir], w = entry.answer;
      for (let i = 0; i < w.length; i++) {
        const rr = r + dr * i, cc = c + dc * i;
        let cell = this.get(rr, cc);
        if (!cell) {
          cell = { r: rr, c: cc, ch: w[i], across: false, down: false };
          this.cells.set(key(rr, cc), cell);
          (this.byLetter[w[i]] = this.byLetter[w[i]] || []).push(cell);
        }
        cell[dir] = true;
      }
      this.box = this.bounds(r, c, dir, w.length);
      this.words.push({ answer: w, clue: entry.clue, nl: entry.nl, row: r, col: c, dir });
      this.inter += inter;
    }

    /** Alle geldige plekken waar dit woord een bestaand woord kruist. */
    options(word) {
      const out = [];
      for (let i = 0; i < word.length; i++) {
        const list = this.byLetter[word[i]];
        if (!list) continue;
        for (const cell of list) {
          if (cell.across && cell.down) continue;
          const dir = cell.across ? "down" : "across";
          const [dr, dc] = DIR[dir];
          const r = cell.r - dr * i, c = cell.c - dc * i;
          const inter = this.check(word, r, c, dir);
          if (inter > 0) out.push({ r, c, dir, inter });
        }
      }
      return out;
    }
  }

  function attempt(entries, cfg, rand) {
    const pool = P.shuffle(entries.slice(), rand);
    const L = new Layout(cfg.maxSize);

    // Begin met een van de langere woorden.
    let fi = 0;
    for (let k = 1; k < Math.min(6, pool.length); k++) if (pool[k].answer.length > pool[fi].answer.length) fi = k;
    const first = pool.splice(fi, 1)[0];
    L.place(first, 0, 0, rand() < 0.5 ? "across" : "down", 0);

    while (L.words.length < cfg.count && pool.length) {
      let pick = null;
      const lim = Math.min(pool.length, 40);
      for (let k = 0; k < lim; k++) {
        const w = pool[k].answer;
        for (const o of L.options(w)) {
          const b = L.bounds(o.r, o.c, o.dir, w.length);
          const s = o.inter * 60 - b.w * b.h - Math.abs(b.w - b.h) * 3 + w.length * 4 + rand() * 25;
          if (!pick || s > pick.s) pick = { ...o, k, s };
        }
      }
      if (!pick) break;
      L.place(pool[pick.k], pick.r, pick.c, pick.dir, pick.inter);
      pool.splice(pick.k, 1);
    }
    return L;
  }

  function score(L, cfg) {
    const b = L.box, h = b.r1 - b.r0 + 1, w = b.c1 - b.c0 + 1;
    return Math.min(L.words.length, cfg.count) * 1000 + L.inter * 40 - w * h * 2 - Math.abs(w - h) * 15;
  }

  function finalize(L) {
    const { r0, c0, r1, c1 } = L.box;
    const H = r1 - r0 + 1, W = c1 - c0 + 1;
    const grid = Array.from({ length: H }, () => Array(W).fill(null));
    const numbers = Array.from({ length: H }, () => Array(W).fill(0));
    for (const cell of L.cells.values()) grid[cell.r - r0][cell.c - c0] = cell.ch;

    const words = L.words.map((w) => ({ ...w, row: w.row - r0, col: w.col - c0 }));
    const starts = [...new Set(words.map((w) => w.row * 1000 + w.col))].sort((a, b) => a - b);
    starts.forEach((s, i) => (numbers[Math.floor(s / 1000)][s % 1000] = i + 1));
    words.forEach((w) => (w.number = numbers[w.row][w.col]));
    words.sort((a, b) => (a.dir === b.dir ? a.number - b.number : a.dir === "across" ? -1 : 1));

    // Lege vakjes die helemaal door letters zijn ingesloten ("gaten") worden zwarte vakjes,
    // zodat duidelijk is dat ze niet meedoen. Vul de buitenkant vanaf de rand; wat overblijft is een gat.
    const outside = grid.map((row) => row.map(() => false));
    const stack = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (!grid[r][c] && (r === 0 || c === 0 || r === H - 1 || c === W - 1)) stack.push([r, c]);
    }
    while (stack.length) {
      const [r, c] = stack.pop();
      if (r < 0 || c < 0 || r >= H || c >= W || outside[r][c] || grid[r][c]) continue;
      outside[r][c] = true;
      stack.push([r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]);
    }
    const holes = grid.map((row, r) => row.map((ch, c) => !ch && !outside[r][c]));
    return { width: W, height: H, grid, numbers, words, holes };
  }

  /**
   * entries: [{answer, clue}] (antwoorden al genormaliseerd)
   * cfg: {count, maxSize, attempts}
   */
  function generate(entries, cfg, rand) {
    let best = null, bestScore = -Infinity;
    for (let a = 0; a < (cfg.attempts || 40); a++) {
      const L = attempt(entries, cfg, rand);
      const s = score(L, cfg);
      if (s > bestScore) { bestScore = s; best = L; }
    }
    return finalize(best);
  }

  P.kruiswoord = P.kruiswoord || {};
  P.kruiswoord.generate = generate;
})();
