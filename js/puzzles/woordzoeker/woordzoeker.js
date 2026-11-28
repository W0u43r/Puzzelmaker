/*
 * Puzzeltype "Woordzoeker": woorden verstopt in een letterrooster.
 * Moeilijker = groter rooster, meer woorden en meer richtingen (diagonaal, achterstevoren).
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;

  const R = [0, 1], D = [1, 0], DR = [1, 1], L = [0, -1], U = [-1, 0], UR = [-1, 1], DL = [1, -1], UL = [-1, -1];
  const CFG = [
    { size: 6,  count: 4,  dirs: [R, D], emoji: true, lowercase: true },
    { size: 8,  count: 6,  dirs: [R, D, DR] },
    { size: 10, count: 8,  dirs: [R, D, DR, L, U] },
    { size: 12, count: 10, dirs: [R, D, DR, L, U, UR, DL, UL] },
    { size: 14, count: 13, dirs: [R, D, DR, L, U, UR, DL, UL] },
  ];

  // Opvulletters ongeveer volgens letterfrequentie, zodat het rooster natuurlijk oogt.
  const FILL = {
    nl: "EEEEEEEEEEEENNNNNNNAAAAAATTTTTIIIIIRRRRROOOOODDDDSSSLLLGGGVVHHKKMMUUBBPPWJZCF",
    en: "EEEEEEEEETTTTTTTAAAAAAOOOOOOIIIIINNNNNSSSSSHHHHRRRRDDDLLLCCUUMMWWFFGGYYPPBVK",
  };

  function generate(entries, cfg, rand) {
    const n = cfg.size;
    const pool = entries.filter((e) => e.answer.length >= 3 && e.answer.length <= n);
    let best = null;
    for (let attempt = 0; attempt < 25; attempt++) {
      const grid = Array.from({ length: n }, () => Array(n).fill(null));
      const words = [];
      for (const e of P.shuffle(pool.slice(), rand)) {
        if (words.length >= cfg.count) break;
        const w = e.answer;
        let pick = null;
        for (let tries = 0; tries < 80; tries++) {
          const [dr, dc] = cfg.dirs[Math.floor(rand() * cfg.dirs.length)];
          const r = Math.floor(rand() * n), c = Math.floor(rand() * n);
          const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
          if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
          let overlap = 0, ok = true;
          for (let i = 0; i < w.length && ok; i++) {
            const ch = grid[r + dr * i][c + dc * i];
            if (ch === w[i]) overlap++;
            else if (ch) ok = false;
          }
          if (!ok || overlap === w.length) continue;
          const s = overlap * 2 + rand();
          if (!pick || s > pick.s) pick = { r, c, dr, dc, s };
        }
        if (!pick) continue;
        for (let i = 0; i < w.length; i++) grid[pick.r + pick.dr * i][pick.c + pick.dc * i] = w[i];
        words.push({ answer: w, clue: e.clue, r: pick.r, c: pick.c, dr: pick.dr, dc: pick.dc });
      }
      if (!best || words.length > best.words.length) best = { grid, words };
      if (words.length >= cfg.count) break;
    }

    // Lege vakjes opvullen; opnieuw als een woord daardoor twee keer voorkomt.
    const fill = FILL[P.lang] || FILL.nl;
    const base = best.grid.map((row) => row.slice());
    for (let tries = 0; tries < 20; tries++) {
      best.grid = base.map((row) => row.map((ch) => ch || fill[Math.floor(rand() * fill.length)]));
      if (best.words.every((w) => countOccurrences(best.grid, w.answer) === 1)) break;
    }
    best.words.sort((a, b) => a.answer.localeCompare(b.answer));
    return { size: n, grid: best.grid, words: best.words };
  }

  function countOccurrences(grid, word) {
    const n = grid.length, rev = [...word].reverse().join("");
    const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
    let count = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (const [dr, dc] of dirs) {
      let s = "";
      for (let i = 0; i < word.length; i++) {
        const rr = r + dr * i, cc = c + dc * i;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) break;
        s += grid[rr][cc];
      }
      if (s === word) count++;
      if (s === rev && rev !== word) count++;
    }
    return count;
  }

  const COLORS = ["#ffd84a", "#9fd3ff", "#b8f0b0", "#ffb3c7", "#d5b8ff", "#ffcf99", "#a8ece0"];

  function lineSvg(n) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${n} ${n}`);
    svg.setAttribute("class", "ws-lines");
    return svg;
  }
  function addLine(svg, a, b, color, cls) {
    const ln = document.createElementNS("http://www.w3.org/2000/svg", "line");
    ln.setAttribute("x1", a.c + 0.5); ln.setAttribute("y1", a.r + 0.5);
    ln.setAttribute("x2", b.c + 0.5); ln.setAttribute("y2", b.r + 0.5);
    ln.setAttribute("stroke", color);
    if (cls) ln.setAttribute("class", cls);
    svg.append(ln);
    return ln;
  }
  const endOf = (w) => ({ r: w.r + w.dr * (w.answer.length - 1), c: w.c + w.dc * (w.answer.length - 1) });

  function wordItem(w, cfg) {
    const li = el("li");
    if (cfg.emoji) li.append(el("span", "emoji", w.clue));
    li.append(el("span", "w", w.answer));
    return li;
  }

  /* ---------------- Interactief ---------------- */

  function mount(root, puzzle, opts) {
    const n = puzzle.size, cfg = puzzle.cfg, words = puzzle.words;
    const found = new Set();
    let started = false, solved = false, drag = null, tapStart = null;

    root.innerHTML = "";
    const wrap = el("div", "ws" + (cfg.lowercase ? " lower" : ""));
    const board = el("div", "ws-board");
    const grid = el("div", "ws-grid");
    grid.style.setProperty("--w", n);
    const cellEls = [];
    puzzle.grid.forEach((row, r) => row.forEach((ch, c) => {
      const d = el("div", "ws-cell", ch);
      grid.append(d);
      (cellEls[r] = cellEls[r] || [])[c] = d;
    }));
    const svg = lineSvg(n);
    grid.append(svg);
    let selLine = null;
    const tools = el("div", "tools-slot");
    board.append(grid, tools);

    const side = el("div", "ws-side");
    const head = el("h3", null, t("wsFind"));
    const count = el("p", "ws-count");
    const list = el("ul", "ws-list" + (cfg.emoji ? " emoji" : ""));
    const items = words.map((w) => { const li = wordItem(w, cfg); list.append(li); return li; });
    side.append(head, count, list, el("p", "ws-help", t("wsHelp")));
    wrap.append(board, side);
    root.append(wrap);

    function cellAt(e) {
      const rect = grid.getBoundingClientRect();
      const c = Math.floor(((e.clientX - rect.left) / rect.width) * n);
      const r = Math.floor(((e.clientY - rect.top) / rect.height) * n);
      return { r: Math.min(n - 1, Math.max(0, r)), c: Math.min(n - 1, Math.max(0, c)) };
    }
    function snap(a, b) {
      const dr = b.r - a.r, dc = b.c - a.c;
      if (!dr || !dc || Math.abs(dr) === Math.abs(dc)) return b;
      const len = Math.max(Math.abs(dr), Math.abs(dc));
      const k = Math.round(Math.atan2(dr, dc) / (Math.PI / 4));
      const sr = Math.round(Math.sin((k * Math.PI) / 4)), sc = Math.round(Math.cos((k * Math.PI) / 4));
      let r = a.r + sr * len, c = a.c + sc * len;
      while ((r < 0 || r >= n || c < 0 || c >= n) && (r !== a.r || c !== a.c)) { r -= sr; c -= sc; }
      return { r, c };
    }
    function showSel(a, b) {
      if (selLine) selLine.remove();
      selLine = a ? addLine(svg, a, b, "var(--accent)", "sel") : null;
    }
    function start() { if (!started) { started = true; opts.onStart && opts.onStart(); } }

    function finish(a, b) {
      const dr = Math.sign(b.r - a.r), dc = Math.sign(b.c - a.c);
      const len = Math.max(Math.abs(b.r - a.r), Math.abs(b.c - a.c)) + 1;
      let s = "";
      for (let i = 0; i < len; i++) s += puzzle.grid[a.r + dr * i][a.c + dc * i];
      const rev = [...s].reverse().join("");
      const i = words.findIndex((w, idx) => !found.has(idx) && (w.answer === s || w.answer === rev));
      showSel(null);
      if (i >= 0) markFound(i);
    }

    function markFound(i) {
      found.add(i);
      render();
      if (!solved && found.size === words.length) { solved = true; wrap.classList.add("solved"); opts.onSolved && opts.onSolved(); }
    }

    function render() {
      svg.querySelectorAll("line:not(.sel)").forEach((l) => l.remove());
      found.forEach((i) => addLine(svg, words[i], endOf(words[i]), COLORS[i % COLORS.length], "found"));
      items.forEach((li, i) => li.classList.toggle("done", found.has(i)));
      count.textContent = t("wsFound", { a: found.size, b: words.length });
      if (selLine) svg.append(selLine);
    }

    grid.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      start();
      const cell = cellAt(e);
      if (tapStart) {
        const a = tapStart;
        tapStart = null;
        cellEls[a.r][a.c].classList.remove("tap");
        if (a.r !== cell.r || a.c !== cell.c) return finish(a, snap(a, cell));
        return showSel(null);
      }
      drag = { a: cell, b: cell };
      grid.setPointerCapture(e.pointerId);
      showSel(cell, cell);
    });
    grid.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const b = snap(drag.a, cellAt(e));
      if (b.r !== drag.b.r || b.c !== drag.b.c) { drag.b = b; showSel(drag.a, b); }
    });
    const end = () => {
      if (!drag) return;
      const { a, b } = drag;
      drag = null;
      if (a.r === b.r && a.c === b.c) { tapStart = a; cellEls[a.r][a.c].classList.add("tap"); }
      else finish(a, b);
    };
    grid.addEventListener("pointerup", end);
    grid.addEventListener("pointercancel", () => { drag = null; showSel(null); });

    render();

    return {
      tools,
      actions: [
        { id: "hint", label: t("hint"), run() {
          const i = words.findIndex((_, idx) => !found.has(idx));
          if (i < 0) return;
          const d = cellEls[words[i].r][words[i].c];
          d.classList.remove("flash"); void d.offsetWidth; d.classList.add("flash");
          opts.onHint && opts.onHint(1);
        } },
        { id: "all", label: t("solution"), confirm: t("confirmAll"), run() {
          opts.onRevealAll && opts.onRevealAll();
          words.forEach((_, i) => found.add(i));
          render();
          if (!solved) { solved = true; opts.onSolved && opts.onSolved(); }
        } },
        { id: "clear", label: t("restart"), confirm: t("confirmClear"), ghost: true, run() {
          found.clear(); solved = false; wrap.classList.remove("solved"); render();
        } },
      ],
    };
  }

  /* ---------------- Print ---------------- */

  function printGrid(puzzle, withLines) {
    const n = puzzle.size;
    const g = el("div", "ws-pgrid" + (puzzle.cfg.lowercase ? " lower" : "") + (withLines ? " small" : ""));
    g.style.setProperty("--w", n);
    puzzle.grid.forEach((row) => row.forEach((ch) => g.append(el("div", "ws-cell", ch))));
    if (withLines) {
      const svg = lineSvg(n);
      // Omlijnde "pil" per woord: zwarte brede lijn met een witte, iets smallere erover.
      puzzle.words.forEach((w) => addLine(svg, w, endOf(w), "#000", "pout"));
      puzzle.words.forEach((w) => addLine(svg, w, endOf(w), "#fff", "pin"));
      g.append(svg);
    }
    return g;
  }

  function renderPrint(root, puzzle, opts) {
    root.innerHTML = "";
    const page = el("div", "print-page");
    page.append(P.printHeader(t("wsTitle"), opts.subtitle, true), printGrid(puzzle, false));
    const h = el("h3", "pws-head", t("wsFind"));
    const ul = el("ul", "pws-list" + (puzzle.cfg.emoji ? " emoji" : ""));
    puzzle.words.forEach((w) => {
      const li = wordItem(w, puzzle.cfg);
      li.prepend(el("span", "box"));
      ul.append(li);
    });
    page.append(h, ul);
    root.append(page);
    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle), printGrid(puzzle, true));
      root.append(p2);
    }
  }

  P.register({
    id: "woordzoeker",
    label: { nl: "Woordzoeker", en: "Word search" },
    targets: [90, 150, 240, 360, 480],
    create({ level, seed }) {
      const cfg = CFG[level - 1];
      return Object.assign(generate(P.bank(level), cfg, P.rng(seed)), { cfg, seed });
    },
    summary: (p) => p.words.length + " " + t("words"),
    mount,
    renderPrint,
  });
})();
