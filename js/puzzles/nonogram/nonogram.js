/*
 * Puzzeltype "Nonogram" (ook: tekenpuzzel, hanjie). De getallen zeggen hoeveel vakjes op een rij zwart zijn.
 *  Starter 5×5 en Beginner 8×8: een plaatje (raad wat het is).
 *  Gevorderd 10×10, Tiener 12×12, Volwassen 15×15: een symmetrisch patroon.
 * Elke puzzel is op te lossen met alleen logica per rij en kolom (en heeft dus precies één oplossing).
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;

  const CFG = [
    { size: 5, pics: 5 },
    { size: 8, pics: 8 },
    { size: 10 },
    { size: 12 },
    { size: 15 },
  ];

  // Plaatjes: # = zwart. [nl, en, tekening]
  const PICS = {
    5: [
      ["hart", "heart", ".#.#.|#####|#####|.###.|..#.."],
      ["huis", "house", "..#..|.###.|#####|##.##|##.##"],
      ["boom", "tree", "..#..|.###.|#####|..#..|..#.."],
      ["pijl", "arrow", "..#..|.###.|#.#.#|..#..|..#.."],
      ["bootje", "boat", "..#..|..##.|..#..|#####|.###."],
      ["paddenstoel", "mushroom", ".###.|#####|#####|..#..|.###."],
      ["kat", "cat", "#...#|#####|#.#.#|#####|.###."],
      ["ster", "star", "..#..|.###.|#####|.###.|.#.#."],
      ["zon", "sun", "#.#.#|.###.|#####|.###.|#.#.#"],
      ["plus", "plus", "..#..|..#..|#####|..#..|..#.."],
    ],
    8: [
      ["hart", "heart", ".##..##.|########|########|########|.######.|..####..|...##...|........"],
      ["huis", "house", "...##...|..####..|.######.|########|.#....#.|.#.##.#.|.#.##.#.|.######."],
      ["zeilboot", "sailing boat", "...#....|...##...|...###..|...####.|...#....|########|.######.|..####.."],
      ["kerstboom", "Christmas tree", "...##...|..####..|.######.|########|.######.|########|...##...|...##..."],
      ["kat", "cat", "#......#|##....##|########|#.####.#|########|###..###|.######.|..####.."],
      ["appel", "apple", "....##..|...#....|.######.|########|########|########|.######.|..####.."],
      ["auto", "car", "........|..####..|.#....#.|########|########|########|.##..##.|........"],
      ["paraplu", "umbrella", "...##...|.######.|########|########|...#....|...#....|...#.#..|....#..."],
      ["vis", "fish", "........|..###...|.#####.#|##.#####|.#####.#|..###...|........|........"],
      ["beker", "cup", "........|######..|########|######.#|########|.####...|..##....|######.."],
    ],
  };

  const TX = {
    nl: {
      title: "Nonogram",
      rule: "De getallen zeggen hoeveel vakjes achter elkaar ingekleurd zijn, in die volgorde. Tussen twee groepen zit minstens één wit vakje.",
      how: "Tik of sleep om vakjes in te kleuren. Met ✗ zet je een kruisje in vakjes die zeker wit blijven.",
      fill: "Inkleuren", cross: "Kruisje",
      guess: "Wat wordt het?", itIs: (name) => `Het is een ${name}!`, pattern: "patroon",
      hintWrong: "Het gemarkeerde vakje klopt niet. Haal het weg.",
      hintFill: (kind, k, clue) => `Kijk naar ${kind === "row" ? "rij" : "kolom"} ${k} (${clue}). Hoe je de groepen ook schuift, het gemarkeerde vakje is altijd ingekleurd. Druk nog eens op Hint om het in te vullen.`,
      hintEmpty: (kind, k, clue) => `Kijk naar ${kind === "row" ? "rij" : "kolom"} ${k} (${clue}). Het gemarkeerde vakje kan nooit ingekleurd zijn: zet er een ✗. Druk nog eens op Hint om dat te doen.`,
    },
    en: {
      title: "Nonogram",
      rule: "The numbers tell you how many squares in a row are filled, in that order. There is at least one white square between two groups.",
      how: "Tap or drag to fill squares. Use ✗ to mark squares that are surely white.",
      fill: "Fill", cross: "Cross",
      guess: "What will it be?", itIs: (name) => `It's a ${name}!`, pattern: "pattern",
      hintWrong: "The highlighted square is wrong. Clear it.",
      hintFill: (kind, k, clue) => `Look at ${kind} ${k} (${clue}). However you slide the groups, the highlighted square is always filled. Press Hint again to fill it in.`,
      hintEmpty: (kind, k, clue) => `Look at ${kind} ${k} (${clue}). The highlighted square can never be filled: mark it with ✗. Press Hint again to do that.`,
    },
  };
  const X = () => TX[P.lang] || TX.nl;

  /* ---------------- Logica ---------------- */

  const clueOf = (line) => {
    const out = [];
    let run = 0;
    line.forEach((v) => { if (v === 1) run++; else if (run) { out.push(run); run = 0; } });
    if (run) out.push(run);
    return out.length ? out : [0];
  };

  /**
   * Lijnoplosser: welke vakjes liggen vast, gegeven de getallen en wat al bekend is (-1 onbekend, 0 wit, 1 zwart)?
   * Telt per vakje of het in een geldige plaatsing zwart en/of wit kan zijn (dynamisch programmeren).
   */
  function solveLine(clue, known) {
    const n = known.length, blocks = clue[0] === 0 ? [] : clue;
    const canBlack = Array(n).fill(false), canWhite = Array(n).fill(false);
    const memo = new Map();
    // fits(i, b): kan de rest vanaf positie i met blokken b.. geldig gevuld worden?
    function fits(i, b) {
      const key = i * 32 + b;
      if (memo.has(key)) return memo.get(key);
      let ok = false;
      if (b === blocks.length) {
        ok = true;
        for (let j = i; j < n; j++) if (known[j] === 1) { ok = false; break; }
      } else {
        const len = blocks[b];
        // optie 1: vakje i wit
        if (i < n && known[i] !== 1 && fits(i + 1, b)) ok = true;
        // optie 2: blok begint op i
        if (!ok && i + len <= n) {
          let place = true;
          for (let j = i; j < i + len; j++) if (known[j] === 0) { place = false; break; }
          if (place && i + len < n && known[i + len] === 1) place = false;
          if (place && fits(Math.min(n, i + len + 1), b + 1)) ok = true;
        }
      }
      memo.set(key, ok);
      return ok;
    }
    // Tweede ronde: markeer welke keuzes in een geldige oplossing voorkomen.
    const seen = new Set();
    function mark(i, b) {
      const key = i * 32 + b;
      if (seen.has(key) || !fits(i, b)) return;
      seen.add(key);
      if (b === blocks.length) { for (let j = i; j < n; j++) canWhite[j] = true; return; }
      const len = blocks[b];
      if (i < n && known[i] !== 1 && fits(i + 1, b)) { canWhite[i] = true; mark(i + 1, b); }
      if (i + len <= n) {
        let place = true;
        for (let j = i; j < i + len; j++) if (known[j] === 0) { place = false; break; }
        if (place && i + len < n && known[i + len] === 1) place = false;
        if (place && fits(Math.min(n, i + len + 1), b + 1)) {
          for (let j = i; j < i + len; j++) canBlack[j] = true;
          if (i + len < n) canWhite[i + len] = true;
          mark(Math.min(n, i + len + 1), b + 1);
        }
      }
    }
    if (!fits(0, 0)) return null;
    mark(0, 0);
    return known.map((v, j) => (v !== -1 ? v : canBlack[j] && !canWhite[j] ? 1 : canWhite[j] && !canBlack[j] ? 0 : -1));
  }

  /** Lost de hele puzzel op met alleen lijnlogica. Geeft het rooster terug, of null als dat niet lukt. */
  function lineSolve(rows, cols) {
    const H = rows.length, W = cols.length;
    const g = Array.from({ length: H }, () => Array(W).fill(-1));
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 0; r < H; r++) {
        const res = solveLine(rows[r], g[r]);
        if (!res) return null;
        res.forEach((v, c) => { if (v !== g[r][c]) { g[r][c] = v; changed = true; } });
      }
      for (let c = 0; c < W; c++) {
        const res = solveLine(cols[c], g.map((row) => row[c]));
        if (!res) return null;
        res.forEach((v, r) => { if (v !== g[r][c]) { g[r][c] = v; changed = true; } });
      }
    }
    return g.every((row) => row.every((v) => v !== -1)) ? g : null;
  }

  const cluesFor = (grid) => ({
    rows: grid.map(clueOf),
    cols: grid[0].map((_, c) => clueOf(grid.map((row) => row[c]))),
  });

  function randomPattern(n, rand) {
    const half = Math.ceil(n / 2);
    let g = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) for (let c = 0; c < half; c++) {
      const v = rand() < 0.56 ? 1 : 0;
      g[r][c] = v; g[r][n - 1 - c] = v;
    }
    // Gladstrijken: meerderheid van de buren, zodat er vormen ontstaan in plaats van ruis.
    const h = g.map((row, r) => row.map((v, c) => {
      let s = 0, k = 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && cc >= 0 && rr < n && cc < n) { s += g[rr][cc]; k++; }
      }
      return s * 2 > k ? 1 : s * 2 === k ? v : 0;
    }));
    return h;
  }

  function generate(level, rand) {
    const cfg = CFG[level - 1], n = cfg.size;
    if (cfg.pics) {
      const list = P.shuffle(PICS[n].slice(), rand);
      for (const [nl, en, art] of list) {
        const grid = art.split("|").map((row) => Array.from(row.slice(0, n).padEnd(n, ".")).map((ch) => (ch === "#" ? 1 : 0)));
        while (grid.length < n) grid.push(Array(n).fill(0));
        const { rows, cols } = cluesFor(grid);
        if (lineSolve(rows, cols)) return { level, n, grid, rows, cols, name: { nl, en } };
      }
    }
    for (let attempt = 0; attempt < 400; attempt++) {
      const grid = randomPattern(n, rand);
      const filled = grid.flat().filter(Boolean).length;
      if (filled < n * n * 0.35 || filled > n * n * 0.7) continue;
      const { rows, cols } = cluesFor(grid);
      if (lineSolve(rows, cols)) return { level, n, grid, rows, cols, name: null };
    }
    throw new Error("Geen nonogram gevonden");
  }

  /* ---------------- Interactief ---------------- */

  function mount(root, pz, opts) {
    const X0 = X(), n = pz.n;
    const state = Array.from({ length: n }, () => Array(n).fill(0)); // 0 leeg, 1 zwart, 2 kruisje
    const wrong = new Set(), hintSet = new Set();
    let mode = 1, started = false, solved = false, pending = null, hintTarget = -1;

    root.innerHTML = "";
    const wrap = el("div", "ng");
    const head = el("p", "ng-rule", X0.rule);
    const grid = el("div", "ng-grid");
    grid.style.setProperty("--n", n);
    const depthR = Math.max(...pz.rows.map((c) => c.length)), depthC = Math.max(...pz.cols.map((c) => c.length));
    grid.style.setProperty("--dr", depthR);
    grid.style.setProperty("--dc", depthC);
    grid.append(el("div", "ng-corner"));
    const colClue = [], rowClue = [], cellEls = [];
    for (let c = 0; c < n; c++) {
      const d = el("div", "ng-cc" + (c % 5 === 4 && c < n - 1 ? " b5" : ""));
      pz.cols[c].forEach((k) => d.append(el("span", null, k)));
      colClue.push(d); grid.append(d);
    }
    for (let r = 0; r < n; r++) {
      const rc = el("div", "ng-rc" + (r % 5 === 4 && r < n - 1 ? " b5" : ""));
      pz.rows[r].forEach((k) => rc.append(el("span", null, k)));
      rowClue.push(rc); grid.append(rc);
      cellEls[r] = [];
      for (let c = 0; c < n; c++) {
        const d = el("div", "ng-cell" + (r === 0 ? " bt" : "") + (c === 0 ? " bl" : "") + (c === n - 1 ? " br5" : "") + (r === n - 1 ? " bb5" : "") + (c % 5 === 4 && c < n - 1 ? " br5" : "") + (r % 5 === 4 && r < n - 1 ? " bb5" : ""));
        d.dataset.r = r; d.dataset.c = c;
        cellEls[r][c] = d; grid.append(d);
      }
    }

    // Tekenen met slepen: de eerste tik bepaalt of je vult, kruist of wist; slepen blijft in één rij of kolom.
    let drag = null;
    const cellAt = (e) => {
      const tgt = document.elementFromPoint(e.clientX, e.clientY);
      return tgt && tgt.classList && tgt.classList.contains("ng-cell") && grid.contains(tgt) ? tgt : null;
    };
    grid.addEventListener("pointerdown", (e) => {
      const d = e.target.closest(".ng-cell");
      if (!d || solved) return;
      e.preventDefault();
      const r = +d.dataset.r, c = +d.dataset.c;
      const want = e.button === 2 ? 2 : mode;
      drag = { r, c, value: state[r][c] === want ? 0 : want, axis: null };
      grid.setPointerCapture && grid.setPointerCapture(e.pointerId);
      paint(r, c);
    });
    grid.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const d = cellAt(e);
      if (!d) return;
      let r = +d.dataset.r, c = +d.dataset.c;
      if (!drag.axis && (r !== drag.r || c !== drag.c)) drag.axis = r === drag.r ? "row" : "col";
      if (drag.axis === "row") r = drag.r; else if (drag.axis === "col") c = drag.c;
      // Ook de vakjes ertussen (bij snel slepen sla je er anders een over).
      const last = drag.last || { r: drag.r, c: drag.c };
      const steps = Math.max(Math.abs(r - last.r), Math.abs(c - last.c));
      for (let k = 1; k <= steps; k++) paint(last.r + Math.sign(r - last.r) * k, last.c + Math.sign(c - last.c) * k);
      drag.last = { r, c };
    });
    const endDrag = () => { if (drag) { drag = null; checkSolved(); } };
    grid.addEventListener("pointerup", endDrag);
    grid.addEventListener("pointercancel", endDrag);
    grid.addEventListener("contextmenu", (e) => e.preventDefault());

    function paint(r, c) {
      if (state[r][c] === drag.value) return;
      if (!started) { started = true; opts.onStart && opts.onStart(); }
      pending = null; hint.clear(); hintSet.clear(); hintTarget = -1;
      state[r][c] = drag.value;
      wrong.delete(r * n + c);
      render();
    }

    const modes = el("div", "ng-modes");
    const bFill = el("button", "btn sm ng-mode", "■ " + X0.fill), bCross = el("button", "btn sm ng-mode", "✗ " + X0.cross);
    bFill.onclick = () => { mode = 1; render(); };
    bCross.onclick = () => { mode = 2; render(); };
    modes.append(bFill, bCross);
    const reveal = el("p", "ng-reveal", pz.name ? X0.guess : "");
    const hint = P.hintBox();
    const tools = el("div", "tools-slot");
    wrap.append(head, reveal, grid, modes, hint.el, el("p", "ng-how", X0.how), tools);
    root.append(wrap);

    const lineDone = (clue, line) => clueOf(line.map((v) => (v === 1 ? 1 : 0))).join(",") === clue.join(",");

    function render() {
      bFill.classList.toggle("on", mode === 1);
      bCross.classList.toggle("on", mode === 2);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const d = cellEls[r][c], v = state[r][c];
        d.classList.toggle("on", v === 1);
        d.classList.toggle("x", v === 2);
        d.classList.toggle("wrong", wrong.has(r * n + c));
        d.classList.toggle("hint", hintSet.has(r * n + c));
        d.classList.toggle("target", hintTarget === r * n + c);
      }
      for (let r = 0; r < n; r++) rowClue[r].classList.toggle("done", lineDone(pz.rows[r], state[r]));
      for (let c = 0; c < n; c++) colClue[c].classList.toggle("done", lineDone(pz.cols[c], state.map((row) => row[c])));
    }

    function checkSolved() {
      if (solved) return;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if ((state[r][c] === 1) !== (pz.grid[r][c] === 1)) return;
      solved = true;
      wrap.classList.add("solved");
      if (pz.name) reveal.textContent = X0.itIs(P.L(pz.name));
      render();
      opts.onSolved && opts.onSolved();
    }

    function explain() {
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const v = state[r][c], s = pz.grid[r][c];
        if ((v === 1 && !s) || (v === 2 && s)) return { cells: [r * n + c], wrong: r * n + c, msg: X0.hintWrong };
      }
      const known = state.map((row) => row.map((v) => (v === 1 ? 1 : v === 2 ? 0 : -1)));
      const tryLine = (kind, k) => {
        const line = kind === "row" ? known[k] : known.map((row) => row[k]);
        const clue = kind === "row" ? pz.rows[k] : pz.cols[k];
        const res = solveLine(clue, line);
        if (!res) return null;
        const j = res.findIndex((v, i) => line[i] === -1 && v !== -1);
        if (j < 0) return null;
        const r = kind === "row" ? k : j, c = kind === "row" ? j : k;
        const cells = [];
        for (let i = 0; i < n; i++) cells.push(kind === "row" ? k * n + i : i * n + k);
        const value = res[j] === 1 ? 1 : 2;
        const msg = (value === 1 ? X0.hintFill : X0.hintEmpty)(kind === "row" ? "row" : "col", k + 1, clue.join(" "));
        return { cells, target: r * n + c, set: { r, c, value }, msg };
      };
      // Liefst een rij of kolom waar het meest te halen valt; anders de eerste die iets oplevert.
      let best = null;
      for (let k = 0; k < n; k++) for (const kind of ["row", "col"]) {
        const s = tryLine(kind, k);
        if (s && !best) best = s;
      }
      return best;
    }

    render();

    return {
      tools,
      actions: [
        { id: "check", label: t("check"), run() {
          let bad = 0;
          const before = wrong.size;
          for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            const v = state[r][c], s = pz.grid[r][c];
            if ((v === 1 && !s) || (v === 2 && s)) { wrong.add(r * n + c); bad++; }
          }
          render();
          const open = state.some((row, r) => row.some((v, c) => pz.grid[r][c] && v !== 1));
          if (wrong.size > before) opts.onHint && opts.onHint(wrong.size - before); // elke nieuw aangewezen fout kost punten, net als een hint
          return bad ? t("nWrong", { n: bad }) : open ? t("soFarGood") : t("allGood");
        } },
        { id: "hint", label: t("hint"), run() {
          if (!started) { started = true; opts.onStart && opts.onStart(); }
          if (pending) {
            const { r, c, value } = pending;
            state[r][c] = value;
            pending = null; hint.clear(); hintSet.clear(); hintTarget = -1;
            opts.onHint && opts.onHint(1);
            render(); checkSolved();
            return;
          }
          const step = explain();
          if (!step) return;
          hintSet.clear();
          step.cells.forEach((i) => hintSet.add(i));
          if (step.wrong !== undefined) wrong.add(step.wrong);
          pending = step.set || null;
          hintTarget = step.target !== undefined ? step.target : -1;
          hint.show(step.msg);
          opts.onHint && opts.onHint(1);
          render();
        } },
        { id: "all", label: t("solution"), confirm: t("confirmAll"), run() {
          opts.onRevealAll && opts.onRevealAll();
          for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) state[r][c] = pz.grid[r][c] ? 1 : 0;
          wrong.clear();
          render(); checkSolved();
        } },
        { id: "clear", label: t("clear"), confirm: t("confirmClear"), ghost: true, run() {
          state.forEach((row) => row.fill(0));
          wrong.clear(); hintSet.clear(); pending = null; hint.clear();
          render();
        } },
      ],
    };
  }

  /* ---------------- Print ---------------- */

  function printGrid(pz, full) {
    const n = pz.n;
    const grid = el("div", "ng-grid print");
    grid.style.setProperty("--n", n);
    grid.style.setProperty("--dr", Math.max(...pz.rows.map((c) => c.length)));
    grid.style.setProperty("--dc", Math.max(...pz.cols.map((c) => c.length)));
    grid.append(el("div", "ng-corner"));
    for (let c = 0; c < n; c++) {
      const d = el("div", "ng-cc" + (c % 5 === 4 && c < n - 1 ? " b5" : ""));
      pz.cols[c].forEach((k) => d.append(el("span", null, k)));
      grid.append(d);
    }
    for (let r = 0; r < n; r++) {
      const rc = el("div", "ng-rc" + (r % 5 === 4 && r < n - 1 ? " b5" : ""));
      pz.rows[r].forEach((k) => rc.append(el("span", null, k)));
      grid.append(rc);
      for (let c = 0; c < n; c++) {
        grid.append(el("div", "ng-cell" + (r === 0 ? " bt" : "") + (c === 0 ? " bl" : "") + (c === n - 1 ? " br5" : "") + (r === n - 1 ? " bb5" : "") + (c % 5 === 4 && c < n - 1 ? " br5" : "") + (r % 5 === 4 && r < n - 1 ? " bb5" : "") + (full && pz.grid[r][c] ? " on" : "")));
      }
    }
    return grid;
  }

  function renderPrint(root, pz, opts) {
    root.innerHTML = "";
    const page = el("div", "print-page");
    page.append(P.printHeader(X().title, opts.subtitle, true), el("p", "prule", X().rule), printGrid(pz, false));
    if (pz.name) page.append(el("p", "prule", X().guess + " ____________________"));
    root.append(page);
    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle), printGrid(pz, true));
      if (pz.name) p2.append(el("p", "prule", X().itIs(P.L(pz.name))));
      root.append(p2);
    }
  }

  P.register({
    id: "nonogram",
    label: { nl: "Nonogram", en: "Nonogram" },
    targets: [90, 240, 420, 720, 1200],
    create({ level, seed }) {
      return Object.assign(generate(level, P.rng(seed)), { seed });
    },
    summary: (pz) => `${pz.n}×${pz.n}` + (pz.name ? "" : " · " + X().pattern),
    mount,
    renderPrint,
    _PICS: PICS, _lineSolve: lineSolve, _clues: cluesFor,
  });
})();
