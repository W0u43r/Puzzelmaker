/*
 * Puzzeltype "Sudoku": 4×4 met plaatjes, 6×6 en 9×9 (makkelijk → moeilijk).
 * Elke puzzel heeft precies één oplossing (gecontroleerd met een oplosser).
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;

  const CFG = [
    { n: 4, br: 2, bc: 2, givens: 8, symbols: ["🍎", "🍌", "🍇", "🥝"] },
    { n: 6, br: 2, bc: 3, givens: 18 },
    { n: 9, br: 3, bc: 3, givens: 38 },
    { n: 9, br: 3, bc: 3, givens: 30 },
    { n: 9, br: 3, bc: 3, givens: 25 },
  ];

  const boxOf = (cfg, r, c) => Math.floor(r / cfg.br) * (cfg.n / cfg.bc) + Math.floor(c / cfg.bc);
  const popcount = (m) => { let k = 0; while (m) { m &= m - 1; k++; } return k; };

  /** Backtracking met "minst aantal mogelijkheden eerst". Stopt bij `limit` oplossingen. */
  function solve(cells0, cfg, limit, rand) {
    const n = cfg.n, full = ((1 << (n + 1)) - 1) & ~1;
    const cells = cells0.slice();
    const rows = Array(n).fill(0), cols = Array(n).fill(0), boxes = Array(n).fill(0);
    for (let i = 0; i < n * n; i++) if (cells[i]) {
      const r = (i / n) | 0, c = i % n, bit = 1 << cells[i];
      rows[r] |= bit; cols[c] |= bit; boxes[boxOf(cfg, r, c)] |= bit;
    }
    let count = 0, first = null;
    (function rec() {
      let best = -1, bestMask = 0, bestCnt = 99;
      for (let i = 0; i < n * n; i++) {
        if (cells[i]) continue;
        const r = (i / n) | 0, c = i % n;
        const m = full & ~(rows[r] | cols[c] | boxes[boxOf(cfg, r, c)]);
        const k = popcount(m);
        if (k < bestCnt) { best = i; bestMask = m; bestCnt = k; if (k <= 1) break; }
      }
      if (best < 0) { count++; if (!first) first = cells.slice(); return count >= limit; }
      if (!bestCnt) return false;
      const vals = [];
      for (let v = 1; v <= n; v++) if (bestMask & (1 << v)) vals.push(v);
      if (rand) P.shuffle(vals, rand);
      const r = (best / n) | 0, c = best % n, b = boxOf(cfg, r, c);
      for (const v of vals) {
        const bit = 1 << v;
        cells[best] = v; rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
        if (rec()) return true;
        cells[best] = 0; rows[r] ^= bit; cols[c] ^= bit; boxes[b] ^= bit;
      }
      return false;
    })();
    return { count, first };
  }

  function generate(cfg, rand) {
    const n = cfg.n;
    const solution = solve(Array(n * n).fill(0), cfg, 1, rand).first;
    const givens = solution.slice();
    let left = n * n;
    for (const i of P.shuffle([...Array(n * n).keys()], rand)) {
      if (left <= cfg.givens) break;
      const keep = givens[i];
      givens[i] = 0;
      if (solve(givens, cfg, 2).count === 1) left--;
      else givens[i] = keep;
    }
    return { givens, solution };
  }

  const SUDOKU_HINTS = {
    nl: {
      wrong: "Het rode vakje klopt niet. Haal het weg en kijk opnieuw.",
      naked: (v) => `Kijk naar het gele vakje. In de rij, de kolom en het blok staan alle andere al. Hier kan alleen nog de ${v}. Druk nog eens op Hint om het in te vullen.`,
      hidden: (kind, v) => `In ${{ row: "deze rij", col: "deze kolom", box: "dit blok" }[kind]} moet ergens een ${v}, en er is maar één vakje waar dat kan: het gele. Druk nog eens op Hint om het in te vullen.`,
      hard: (list) => `Hier is geen makkelijke stap meer. In het gele vakje kan nog: ${list}. Probeer ze uit met notities. Druk nog eens op Hint voor het antwoord.`,
    },
    en: {
      wrong: "The red square is wrong. Clear it and look again.",
      naked: (v) => `Look at the yellow square. Its row, column and box already contain everything else. Only ${v} fits here. Press Hint again to fill it in.`,
      hidden: (kind, v) => `${{ row: "This row", col: "This column", box: "This box" }[kind]} needs a ${v} somewhere, and only one square can take it: the yellow one. Press Hint again to fill it in.`,
      hard: (list) => `There is no easy step left. The yellow square can still be: ${list}. Try them with notes. Press Hint again for the answer.`,
    },
  };
  const SX = () => SUDOKU_HINTS[P.lang] || SUDOKU_HINTS.nl;

  const sym = (cfg, v) => (v ? (cfg.symbols ? cfg.symbols[v - 1] : String(v)) : "");

  function edgeClasses(cfg, r, c) {
    let cls = "";
    if ((c + 1) % cfg.bc === 0 && c < cfg.n - 1) cls += " br";
    if ((r + 1) % cfg.br === 0 && r < cfg.n - 1) cls += " bb";
    return cls;
  }

  /* ---------------- Interactief ---------------- */

  function mount(root, puzzle, opts) {
    const cfg = puzzle.cfg, n = cfg.n;
    const entries = puzzle.givens.slice();
    const wrong = new Set();
    const notes = Array.from({ length: n * n }, () => new Set()); // potloodnotities per vakje
    let sel = puzzle.givens.findIndex((v) => !v), started = false, solved = false, noteMode = false;
    let pending = -1;
    const hintCells = new Set();

    root.innerHTML = "";
    const wrap = el("div", "sd" + (cfg.symbols ? " emoji" : ""));
    const grid = el("div", "sd-grid");
    grid.tabIndex = 0;
    grid.style.setProperty("--n", n);
    const cellEls = [];
    for (let i = 0; i < n * n; i++) {
      const r = (i / n) | 0, c = i % n;
      const d = el("div", "sd-cell" + edgeClasses(cfg, r, c) + (puzzle.givens[i] ? " given" : ""));
      d.addEventListener("pointerdown", (e) => { e.preventDefault(); sel = i; hintCells.clear(); render(); grid.focus({ preventScroll: true }); });
      cellEls.push(d);
      grid.append(d);
    }
    const pad = el("div", "sd-pad");
    for (let v = 1; v <= n; v++) {
      const b = el("button", "btn sd-key", sym(cfg, v));
      b.onclick = () => setValue(v);
      pad.append(b);
    }
    const erase = el("button", "btn sd-key ghost", t("erase"));
    erase.onclick = () => setValue(0);
    const noteBtn = el("button", "btn sd-key sd-notebtn", "✏️ " + t("notes"));
    noteBtn.title = t("notesHelp");
    noteBtn.onclick = () => { noteMode = !noteMode; render(); };
    pad.append(erase, noteBtn);

    const tools = el("div", "tools-slot");
    const hint = P.hintBox();
    wrap.append(grid, pad, hint.el, el("p", "sd-rule", t("sudokuRule") + " " + t("notesHelp")), tools);
    root.append(wrap);

    function setValue(v, asNote) {
      if (sel < 0 || puzzle.givens[sel] || solved) return;
      if (!started) { started = true; opts.onStart && opts.onStart(); }
      if (!((noteMode || asNote) && v)) { pending = -1; hintCells.clear(); hint.clear(); }
      if ((noteMode || asNote) && v) {
        // Notitie aan/uit zetten (alleen in een leeg vakje).
        if (entries[sel]) return;
        notes[sel].has(v) ? notes[sel].delete(v) : notes[sel].add(v);
        return render();
      }
      if (!v && !entries[sel]) notes[sel].clear(); // gum op een leeg vakje wist de notities
      entries[sel] = v;
      wrong.delete(sel);
      if (v) { notes[sel].clear(); clearPeerNotes(sel, v); }
      render();
      checkSolved();
    }

    /** Een ingevuld cijfer kan niet meer in dezelfde rij, kolom of blok: haal het daar uit de notities. */
    function clearPeerNotes(i, v) {
      const r = (i / n) | 0, c = i % n, b = boxOf(cfg, r, c);
      for (let j = 0; j < n * n; j++) {
        const r2 = (j / n) | 0, c2 = j % n;
        if (r2 === r || c2 === c || boxOf(cfg, r2, c2) === b) notes[j].delete(v);
      }
    }

    grid.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n };
      if (moves[e.key] !== undefined) {
        e.preventDefault();
        const next = sel + moves[e.key];
        if (next >= 0 && next < n * n && !(Math.abs(moves[e.key]) === 1 && ((next / n) | 0) !== ((sel / n) | 0))) sel = next;
        render();
      } else if (e.shiftKey && /^Digit[1-9]$/.test(e.code) && +e.code.slice(5) <= n) {
        e.preventDefault(); setValue(+e.code.slice(5), true);           // Shift + cijfer = notitie
      } else if (/^[1-9]$/.test(e.key) && +e.key <= n) { e.preventDefault(); setValue(+e.key); }
      else if (e.key === "n" || e.key === "N") { e.preventDefault(); noteMode = !noteMode; render(); }
      else if (["Backspace", "Delete", "0"].includes(e.key)) { e.preventDefault(); setValue(0); }
    });

    function conflicts() {
      const bad = new Set();
      for (let i = 0; i < n * n; i++) {
        if (!entries[i]) continue;
        const r = (i / n) | 0, c = i % n, b = boxOf(cfg, r, c);
        for (let j = i + 1; j < n * n; j++) {
          if (entries[j] !== entries[i]) continue;
          const r2 = (j / n) | 0, c2 = j % n;
          if (r === r2 || c === c2 || b === boxOf(cfg, r2, c2)) { bad.add(i); bad.add(j); }
        }
      }
      return bad;
    }

    function render() {
      noteBtn.classList.toggle("on", noteMode);
      wrap.classList.toggle("noting", noteMode);
      const bad = conflicts();
      const sr = (sel / n) | 0, sc = sel % n, sb = sel >= 0 ? boxOf(cfg, sr, sc) : -1;
      cellEls.forEach((d, i) => {
        const r = (i / n) | 0, c = i % n;
        d.textContent = "";
        if (entries[i]) d.textContent = sym(cfg, entries[i]);
        else if (notes[i].size) {
          const g = el("div", "sd-notes");
          g.style.gridTemplateColumns = `repeat(${n === 4 ? 2 : 3}, 1fr)`;
          for (let v = 1; v <= n; v++) g.append(el("span", null, notes[i].has(v) ? sym(cfg, v) : ""));
          d.append(g);
        }
        d.classList.toggle("sel", i === sel);
        d.classList.toggle("peer", sel >= 0 && i !== sel && (r === sr || c === sc || boxOf(cfg, r, c) === sb));
        d.classList.toggle("same", sel >= 0 && i !== sel && !!entries[i] && entries[i] === entries[sel]);
        d.classList.toggle("conflict", bad.has(i) && !puzzle.givens[i]);
        d.classList.toggle("wrong", wrong.has(i));
        d.classList.toggle("hintunit", hintCells.has(i));
      });
    }

    function checkSolved() {
      if (!solved && entries.every((v, i) => v === puzzle.solution[i])) {
        solved = true;
        wrap.classList.add("solved");
        opts.onSolved && opts.onSolved();
      }
    }

    /** Zoekt de eenvoudigste volgende stap en legt die uit (zoals een mens zou redeneren). */
    function explain() {
      const X = SX(), S = (v) => sym(cfg, v);
      const bad = entries.findIndex((v, i) => v && v !== puzzle.solution[i]);
      if (bad >= 0) return { cell: bad, wrong: true, msg: X.wrong };
      const cand = [];
      for (let i = 0; i < n * n; i++) {
        if (entries[i]) { cand[i] = []; continue; }
        const r = (i / n) | 0, c = i % n, b = boxOf(cfg, r, c), seen = new Set();
        for (let j = 0; j < n * n; j++) {
          const r2 = (j / n) | 0, c2 = j % n;
          if (entries[j] && (r2 === r || c2 === c || boxOf(cfg, r2, c2) === b)) seen.add(entries[j]);
        }
        cand[i] = [...Array(n).keys()].map((k) => k + 1).filter((v) => !seen.has(v));
      }
      const units = [];
      for (let k = 0; k < n; k++) {
        const row = [], col = [], box = [];
        for (let j = 0; j < n * n; j++) {
          const r = (j / n) | 0, c = j % n;
          if (r === k) row.push(j);
          if (c === k) col.push(j);
          if (boxOf(cfg, r, c) === k) box.push(j);
        }
        units.push(["row", row], ["col", col], ["box", box]);
      }
      // 1) Een vakje waar nog maar één ding past.
      for (let i = 0; i < n * n; i++) if (!entries[i] && cand[i].length === 1) {
        const r = (i / n) | 0, c = i % n, b = boxOf(cfg, r, c), unit = [];
        for (let j = 0; j < n * n; j++) { const r2 = (j / n) | 0, c2 = j % n; if (r2 === r || c2 === c || boxOf(cfg, r2, c2) === b) unit.push(j); }
        return { cell: i, fill: true, unit, msg: X.naked(S(cand[i][0])) };
      }
      // 2) In een rij, kolom of blok kan iets nog maar op één plek.
      for (const [kind, cells] of units) for (let v = 1; v <= n; v++) {
        if (cells.some((j) => entries[j] === v)) continue;
        const spots = cells.filter((j) => !entries[j] && cand[j].includes(v));
        if (spots.length === 1) return { cell: spots[0], fill: true, unit: cells, msg: X.hidden(kind, S(v)) };
      }
      // 3) Geen eenvoudige stap: wijs het vakje met de minste mogelijkheden aan.
      let best = -1;
      for (let i = 0; i < n * n; i++) if (!entries[i] && (best < 0 || cand[i].length < cand[best].length)) best = i;
      if (best < 0) return null;
      return { cell: best, fill: true, unit: [], msg: X.hard(cand[best].map(S).join(", ")) };
    }

    render();

    return {
      tools,
      actions: [
        { id: "check", label: t("check"), run() {
          let bad = 0;
          const before = wrong.size;
          entries.forEach((v, i) => { if (v && v !== puzzle.solution[i]) { wrong.add(i); bad++; } });
          render();
          if (wrong.size > before) opts.onHint && opts.onHint(wrong.size - before); // elke nieuw aangewezen fout kost punten, net als een hint
          return bad ? t("nWrong", { n: bad }) : entries.includes(0) ? t("soFarGood") : t("allGood");
        } },
        { id: "hint", label: t("hint"), run() {
          if (!started) { started = true; opts.onStart && opts.onStart(); }
          // Tweede keer op Hint: het uitgelegde vakje invullen.
          if (pending >= 0 && entries[pending] !== puzzle.solution[pending]) {
            const i = pending;
            entries[i] = puzzle.solution[i];
            wrong.delete(i); notes[i].clear(); clearPeerNotes(i, entries[i]);
            sel = i; pending = -1; hintCells.clear(); hint.clear();
            opts.onHint && opts.onHint(1);
            render(); checkSolved();
            return;
          }
          const step = explain();
          if (!step) return;
          sel = step.cell; pending = step.fill ? step.cell : -1;
          hintCells.clear(); (step.unit || []).forEach((j) => hintCells.add(j));
          if (step.wrong) wrong.add(step.cell);
          hint.show(step.msg);
          opts.onHint && opts.onHint(1);
          render();
        } },
        { id: "all", label: t("solution"), confirm: t("confirmAll"), run() {
          opts.onRevealAll && opts.onRevealAll();
          puzzle.solution.forEach((v, i) => (entries[i] = v));
          notes.forEach((s) => s.clear());
          wrong.clear();
          render();
          checkSolved();
        } },
        { id: "clear", label: t("clear"), confirm: t("confirmClear"), ghost: true, run() {
          puzzle.givens.forEach((v, i) => (entries[i] = v));
          notes.forEach((s) => s.clear());
          wrong.clear();
          render();
        } },
      ],
    };
  }

  /* ---------------- Print ---------------- */

  function printGrid(puzzle, values, small) {
    const cfg = puzzle.cfg, n = cfg.n;
    const g = el("div", "sd-grid print" + (small ? " small" : "") + (cfg.symbols ? " emoji" : ""));
    g.style.setProperty("--n", n);
    values.forEach((v, i) => {
      const r = (i / n) | 0, c = i % n;
      g.append(el("div", "sd-cell" + edgeClasses(cfg, r, c) + (puzzle.givens[i] ? " given" : ""), sym(cfg, v)));
    });
    return g;
  }

  function renderPrint(root, puzzle, opts) {
    root.innerHTML = "";
    const page = el("div", "print-page");
    page.append(P.printHeader(t("sudokuTitle"), opts.subtitle, true), printGrid(puzzle, puzzle.givens), el("p", "prule", t("sudokuRule")));
    if (puzzle.cfg.symbols) page.append(el("p", "prule big", puzzle.cfg.symbols.join("  ")));
    root.append(page);
    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle), printGrid(puzzle, puzzle.solution, true));
      root.append(p2);
    }
  }

  P.register({
    id: "sudoku",
    label: { nl: "Sudoku", en: "Sudoku" },
    targets: [120, 300, 600, 900, 1500],
    create({ level, seed }) {
      const cfg = CFG[level - 1];
      return Object.assign(generate(cfg, P.rng(seed)), { cfg, seed });
    },
    summary: (p) => `${p.cfg.n}×${p.cfg.n}`,
    mount,
    renderPrint,
  });
})();
