/*
 * Kruiswoord-generator (vrije vorm: woorden haken in elkaar, geen zwarte vakjes).
 * Doel: zoveel mogelijk letters die in twee woorden zitten, zodat je bij een onbekend woord
 * hulp hebt aan de woorden die je al weet.
 * Aanpak: 1) een paar keer een rooster opbouwen, steeds met het woord + de plek met de meeste
 * kruisingen; 2) het beste rooster verbeteren: zwak gekruiste woorden eruit, betere erin.
 */
(function () {
  const P = window.Puzzel;
  const ACROSS = 1, DOWN = 2;
  const LEN = 5;                                      // voorkeur voor langere woorden

  class Layout {
    constructor(maxSize) {
      this.max = maxSize;
      this.S = maxSize * 2 + 3;                       // werkveld; het eerste woord begint in het midden
      this.ch = new Array(this.S * this.S).fill("");
      this.dirs = new Uint8Array(this.S * this.S);    // welke richtingen gebruiken dit vakje
      this.byLetter = {};                             // letter -> [positie]
      this.words = [];
      this.box = null;
    }

    bounds(r, c, dir, n) {
      const r2 = dir === DOWN ? r + n - 1 : r, c2 = dir === ACROSS ? c + n - 1 : c, b = this.box;
      const r0 = b ? Math.min(b.r0, r) : r, c0 = b ? Math.min(b.c0, c) : c;
      const r1 = b ? Math.max(b.r1, r2) : r2, c1 = b ? Math.max(b.c1, c2) : c2;
      return { r0, r1, c0, c1, h: r1 - r0 + 1, w: c1 - c0 + 1 };
    }

    /** Aantal kruisingen als het woord hier past, anders -1. */
    check(word, r, c, dir) {
      const S = this.S, n = word.length, ch = this.ch;
      const b = this.bounds(r, c, dir, n);
      if (b.h > this.max || b.w > this.max) return -1;
      const step = dir === ACROSS ? 1 : S, side = dir === ACROSS ? S : 1, at = r * S + c;
      if (ch[at - step] || ch[at + step * n]) return -1;
      let inter = 0;
      for (let i = 0; i < n; i++) {
        const k = at + step * i;
        if (ch[k]) {
          if (ch[k] !== word[i] || this.dirs[k] & dir) return -1;
          inter++;
        } else if (ch[k + side] || ch[k - side]) {
          return -1; // zou een ongewild woord naast een ander vormen
        }
      }
      return inter === n ? -1 : inter;
    }

    place(entry, r, c, dir) {
      const w = entry.answer, step = dir === ACROSS ? 1 : this.S, at = r * this.S + c;
      for (let i = 0; i < w.length; i++) {
        const k = at + step * i;
        if (!this.ch[k]) {
          this.ch[k] = w[i];
          (this.byLetter[w[i]] = this.byLetter[w[i]] || []).push(k);
        }
        this.dirs[k] |= dir;
      }
      this.box = this.bounds(r, c, dir, w.length);
      this.words.push({ entry, r, c, dir });
    }

    /** De beste plek voor dit woord: veel kruisingen, compact rooster. */
    best(entry, rand, pick) {
      const word = entry.answer, S = this.S;
      for (let i = 0; i < word.length; i++) {
        const list = this.byLetter[word[i]];
        if (!list) continue;
        for (const k of list) {
          if (this.dirs[k] === 3) continue;
          const dir = this.dirs[k] === ACROSS ? DOWN : ACROSS;
          const r = Math.floor(k / S) - (dir === DOWN ? i : 0), c = (k % S) - (dir === ACROSS ? i : 0);
          if (r < 1 || c < 1 || r + word.length >= S || c + word.length >= S) continue;
          const inter = this.check(word, r, c, dir);
          if (inter < 1) continue;
          const b = this.bounds(r, c, dir, word.length);
          const s = inter * 100 + word.length * LEN - b.w * b.h - Math.abs(b.w - b.h) * 3 + rand() * 30;
          if (!pick || s > pick.s) pick = { entry, r, c, dir, s };
        }
      }
      return pick;
    }

    /** Kruisingen per woord. */
    crossings() {
      return this.words.map(({ entry, r, c, dir }) => {
        const step = dir === ACROSS ? 1 : this.S;
        let n = 0;
        for (let i = 0; i < entry.answer.length; i++) if (this.dirs[(r * this.S + c) + step * i] === 3) n++;
        return n;
      });
    }
  }

  /** Vul het rooster aan tot het gewenste aantal woorden, kiezend uit een steekproef van de lijst. */
  function fill(L, entries, cfg, rand) {
    const used = new Set(L.words.map((w) => w.entry));
    while (L.words.length < cfg.count) {
      let pick = null;
      const from = Math.floor(rand() * entries.length), n = Math.min(entries.length, cfg.sample);
      for (let k = 0; k < n; k++) {
        const e = entries[(from + k) % entries.length];
        if (!used.has(e)) pick = L.best(e, rand, pick);
      }
      if (!pick) break;
      L.place(pick.entry, pick.r, pick.c, pick.dir);
      used.add(pick.entry);
    }
    return L;
  }

  function start(entries, cfg, rand) {
    const L = new Layout(cfg.maxSize);
    // Begin met een van de langere woorden.
    let first = null;
    for (let k = 0; k < 6; k++) {
      const e = entries[Math.floor(rand() * entries.length)];
      if (e.answer.length <= cfg.maxSize && (!first || e.answer.length > first.answer.length)) first = e;
    }
    L.place(first || entries[0], cfg.maxSize + 1, cfg.maxSize + 1, rand() < 0.5 ? ACROSS : DOWN);
    return fill(L, entries, cfg, rand);
  }

  /** Nieuw rooster zonder de gegeven woorden, of null als het dan uit elkaar valt. */
  function without(L, drop) {
    const left = L.words.filter((_, i) => !drop.has(i));
    if (!left.length) return null;
    const crosses = (a, b) => {
      if (a.dir === b.dir) return false;
      const h = a.dir === ACROSS ? a : b, v = h === a ? b : a;
      return v.c >= h.c && v.c < h.c + h.entry.answer.length && h.r >= v.r && h.r < v.r + v.entry.answer.length;
    };
    const seen = new Set([left[0]]), todo = [left[0]];
    while (todo.length) {
      const a = todo.pop();
      for (const b of left) if (!seen.has(b) && crosses(a, b)) { seen.add(b); todo.push(b); }
    }
    if (seen.size < left.length) return null;
    const N = new Layout(L.max);
    left.forEach((w) => N.place(w.entry, w.r, w.c, w.dir));
    return N;
  }

  function score(L, cfg) {
    const { r0, r1, c0, c1 } = L.box, h = r1 - r0 + 1, w = c1 - c0 + 1;
    let s = L.words.length * 1000 - w * h - Math.abs(w - h) * 8;
    L.crossings().forEach((n, i) => {
      const len = L.words[i].entry.answer.length;
      // Hooguit om de andere letter kan kruisen; afgemeten daaraan hebben korte woorden geen voordeel.
      s += (n / Math.ceil(len / 2)) * 200 + len * LEN;
      if (n < 2) s -= 120;                            // één kruising: daar heb je weinig aan
      if (n / len < 0.34) s -= 60;
    });
    return s;
  }

  /** Haal steeds een paar (liefst zwak gekruiste) woorden weg en vul opnieuw aan; houd wat beter is. */
  function improve(L, entries, cfg, rand) {
    let best = L, bestScore = score(L, cfg);
    for (let round = 0; round < cfg.rounds; round++) {
      const cross = best.crossings();
      const order = best.words
        .map((w, i) => ({ i, v: cross[i] / w.entry.answer.length + rand() * 0.5 }))
        .sort((a, b) => a.v - b.v);
      const n = 1 + Math.floor(rand() * Math.min(4, best.words.length - 1));
      const N = without(best, new Set(order.slice(0, n).map((o) => o.i)));
      if (!N) continue;
      fill(N, entries, cfg, rand);
      const s = score(N, cfg);
      if (s > bestScore) { best = N; bestScore = s; }
    }
    return best;
  }

  function finalize(L) {
    const { r0, c0, r1, c1 } = L.box;
    const H = r1 - r0 + 1, W = c1 - c0 + 1;
    const grid = Array.from({ length: H }, () => Array(W).fill(null));
    const numbers = Array.from({ length: H }, () => Array(W).fill(0));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) grid[r - r0][c - c0] = L.ch[r * L.S + c] || null;

    const words = L.words.map((w) => ({
      answer: w.entry.answer, clue: w.entry.clue, nl: w.entry.nl,
      row: w.r - r0, col: w.c - c0, dir: w.dir === ACROSS ? "across" : "down",
    }));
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
   * cfg: {count, maxSize} + eventueel attempts, rounds, sample, share
   */
  function generate(entries, cfg, rand) {
    cfg = { attempts: 8, rounds: 300, sample: 250, share: 0.4, ...cfg };
    // Per puzzel telt maar een deel van de lijst mee: anders komen steeds dezelfde "handige" woorden terug.
    const pool = P.shuffle(entries.slice(), rand).slice(0, Math.max(130, Math.round(entries.length * cfg.share)));
    let best = null, bestScore = -Infinity;
    for (let a = 0; a < cfg.attempts; a++) {
      const L = start(pool, cfg, rand), s = score(L, cfg);
      if (s > bestScore) { bestScore = s; best = L; }
    }
    return finalize(improve(best, pool, cfg, rand));
  }

  P.kruiswoord = P.kruiswoord || {};
  P.kruiswoord.generate = generate;
})();
