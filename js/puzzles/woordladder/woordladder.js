/*
 * Puzzeltype "Woordladder": van het bovenste naar het onderste woord, steeds één letter veranderen.
 * Elke tussenstap is een echt woord; met Hulp aan staat er een omschrijving bij.
 * De woorden komen uit de woordenbank (alle niveaus tot en met maxLv, voor kinderen alleen makkelijke woorden).
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;

  const CFG = [
    { len: 3, steps: 2, maxLv: 2 },
    { len: 3, steps: 3, maxLv: 3 },
    { len: 4, steps: 3, maxLv: 4 },
    { len: 4, steps: 4, maxLv: 5 },
    { len: 4, steps: 5, maxLv: 5 },
  ];

  const TX = {
    nl: {
      title: "Woordladder",
      rule: (a, b) => `Maak van ${a} het woord ${b}. Verander steeds één letter. Elke tussenstap is een echt woord.`,
      ruleShort: "Verander steeds één letter. Elke tussenstap is een echt woord.",
      steps: "stappen",
      notWord: "Dat woord ken ik niet, of er is meer dan één letter veranderd.",
      hintWrong: (k) => `Woord ${k} klopt nog niet. Weet je een ander woord?`,
      hintStep: (from, pos, clue) => `Begin bij ${from} en verander de ${pos}e letter.${clue ? " Het nieuwe woord: “" + clue + "”" : ""} Druk nog eens op Hint voor het woord.`,
      hintLast: (to) => `Kijk ook van onderen: welk woord lijkt op ${to}, met één letter anders? Druk nog eens op Hint voor het woord.`,
    },
    en: {
      title: "Word ladder",
      rule: (a, b) => `Turn ${a} into ${b}. Change one letter at a time. Every step is a real word.`,
      ruleShort: "Change one letter at a time. Every step is a real word.",
      steps: "steps",
      notWord: "I don't know that word, or more than one letter changed.",
      hintWrong: (k) => `Word ${k} is not right yet. Can you think of another word?`,
      hintStep: (from, pos, clue) => `Start from ${from} and change letter ${pos}.${clue ? " The new word: “" + clue + "”" : ""} Press Hint again for the word.`,
      hintLast: (to) => `Look from the bottom too: which word looks like ${to}, with one letter different? Press Hint again for the word.`,
    },
  };
  const X = () => TX[P.lang] || TX.nl;

  /** Woorden van één lengte met omschrijving (van het laagste niveau waar het woord in staat). */
  const dictCache = {};
  function dict(len, maxLv) {
    const key = P.lang + len + "/" + maxLv;
    if (dictCache[key]) return dictCache[key];
    const map = new Map();
    for (let lv = 1; lv <= maxLv; lv++) {
      P.bank(lv).forEach((w) => { if (w.answer.length === len && !map.has(w.answer)) map.set(w.answer, { clue: w.clue, nl: w.nl, lv }); });
    }
    return (dictCache[key] = map);
  }

  const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };

  function neighbours(word, set) {
    const out = [];
    for (let i = 0; i < word.length; i++) for (let c = 65; c < 91; c++) {
      const v = word.slice(0, i) + String.fromCharCode(c) + word.slice(i + 1);
      if (v !== word && set.has(v)) out.push(v);
    }
    return out;
  }

  function generate(level, rand) {
    const cfg = CFG[level - 1];
    const map = dict(cfg.len, cfg.maxLv);
    const words = [...map.keys()];
    for (let attempt = 0; attempt < 300; attempt++) {
      const start = words[Math.floor(rand() * words.length)];
      // Breedte-eerst zoeken: afstand en alle "ouders" op een kortste pad.
      const dist = new Map([[start, 0]]), parents = new Map([[start, []]]), queue = [start];
      while (queue.length) {
        const w = queue.shift(), d = dist.get(w);
        if (d >= cfg.steps) continue;
        for (const v of neighbours(w, map)) {
          if (!dist.has(v)) { dist.set(v, d + 1); parents.set(v, [w]); queue.push(v); }
          else if (dist.get(v) === d + 1) parents.get(v).push(w);
        }
      }
      const ends = [...dist.keys()].filter((w) => dist.get(w) === cfg.steps);
      if (!ends.length) continue;
      const end = ends[Math.floor(rand() * ends.length)];
      const path = [end];
      while (path[0] !== start) { const ps = parents.get(path[0]); path.unshift(ps[Math.floor(rand() * ps.length)]); }
      return { level, cfg, path, info: path.map((w) => map.get(w)) };
    }
    throw new Error("Geen woordladder gevonden");
  }

  /* ---------------- Interactief ---------------- */

  function mount(root, pz, opts) {
    const X0 = X(), L = pz.cfg.len, rows = pz.path.length;
    const full = dict(L, 5); // om ook andere echte woorden goed te rekenen
    const entries = pz.path.map((w, r) => (r === 0 || r === rows - 1 ? w.split("") : Array(L).fill("")));
    const wrongRows = new Set(), hintRows = new Set();
    let sel = { r: 1, c: 0 }, started = false, solved = false, pending = -1;

    root.innerHTML = "";
    const wrap = el("div", "wl");
    wrap.tabIndex = 0;
    wrap.append(el("p", "wl-rule", X0.rule(pz.path[0], pz.path[rows - 1])));
    const ladder = el("div", "wl-ladder");
    ladder.style.setProperty("--len", L);
    const cellEls = [], rowEls = [];
    for (let r = 0; r < rows; r++) {
      const row = el("div", "wl-row" + (r === 0 || r === rows - 1 ? " fixed" : ""));
      const cells = el("div", "wl-cells");
      cellEls[r] = [];
      for (let c = 0; c < L; c++) {
        const d = el("div", "wl-cell");
        if (r > 0 && r < rows - 1) d.addEventListener("pointerdown", (e) => { e.preventDefault(); sel = { r, c }; hintRows.clear(); render(); wrap.focus({ preventScroll: true }); });
        cellEls[r][c] = d;
        cells.append(d);
      }
      const info = pz.info[r] || {};
      const clue = el("span", "wl-clue" + (/\p{Extended_Pictographic}/u.test(info.clue || "") ? " emoji" : ""), info.clue || "");
      row.append(cells, clue);
      ladder.append(row);
      rowEls.push(row);
    }
    const pad = P.keypad([
      [..."QWERTYUIOP"],
      [..."ASDFGHJKL"],
      [..."ZXCVBNM", { id: "back", label: "⌫", title: t("erase"), cls: "ghost", wide: true }],
    ], (id) => (id === "back" ? backspace() : typeLetter(id)), "wl-pad");
    pad.classList.remove("no-print");
    const hint = P.hintBox();
    const tools = el("div", "tools-slot");
    wrap.append(ladder, pad, hint.el, tools);
    root.append(wrap);

    const word = (r) => entries[r].join("");
    const rowValid = (r) => {
      const w = word(r);
      if (w.length < L) return false;
      if (w === pz.path[r]) return true;
      return full.has(w) && diff(w, word(r - 1)) === 1 && (word(r + 1).length < L || diff(w, word(r + 1)) === 1);
    };

    function typeLetter(ch) {
      if (solved) return;
      if (!started) { started = true; opts.onStart && opts.onStart(); }
      pending = -1; hint.clear(); hintRows.clear();
      entries[sel.r][sel.c] = ch;
      wrongRows.delete(sel.r);
      if (sel.c < L - 1) sel.c++;
      else if (sel.r < rows - 2) sel = { r: sel.r + 1, c: 0 };
      render();
      checkSolved();
    }

    function backspace() {
      if (solved) return;
      if (!entries[sel.r][sel.c] && sel.c > 0) sel.c--;
      else if (!entries[sel.r][sel.c] && sel.r > 1) sel = { r: sel.r - 1, c: L - 1 };
      entries[sel.r][sel.c] = "";
      wrongRows.delete(sel.r);
      render();
    }

    wrap.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (k === "ArrowRight") { e.preventDefault(); sel.c = Math.min(L - 1, sel.c + 1); render(); }
      else if (k === "ArrowLeft") { e.preventDefault(); sel.c = Math.max(0, sel.c - 1); render(); }
      else if (k === "ArrowUp") { e.preventDefault(); sel.r = Math.max(1, sel.r - 1); render(); }
      else if (k === "ArrowDown" || k === "Enter") { e.preventDefault(); sel.r = Math.min(rows - 2, sel.r + 1); if (k === "Enter") sel.c = 0; render(); }
      else if (k === "Backspace" || k === "Delete") { e.preventDefault(); backspace(); }
      else if (/^[a-zA-Z]$/.test(k)) { e.preventDefault(); typeLetter(k.toUpperCase()); }
    });

    function render() {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < L; c++) {
          const d = cellEls[r][c];
          d.textContent = entries[r][c];
          d.classList.toggle("sel", !solved && sel.r === r && sel.c === c);
          // Letter die verandert t.o.v. het woord erboven: licht gemarkeerd.
          d.classList.toggle("changed", r > 0 && !!entries[r][c] && word(r - 1).length === L && entries[r - 1][c] !== entries[r][c]);
        }
        rowEls[r].classList.toggle("cur", !solved && sel.r === r);
        rowEls[r].classList.toggle("wrong", wrongRows.has(r));
        rowEls[r].classList.toggle("hint", hintRows.has(r));
      }
    }

    function checkSolved() {
      if (solved) return;
      for (let r = 1; r < rows - 1; r++) if (!rowValid(r)) return;
      solved = true;
      wrap.classList.add("solved");
      render();
      opts.onSolved && opts.onSolved();
    }

    function explain() {
      for (let r = 1; r < rows - 1; r++) {
        const w = word(r);
        if (w.length === L && !rowValid(r)) return { r, wrong: true, msg: X0.hintWrong(r + 1) };
      }
      for (let r = 1; r < rows - 1; r++) {
        if (word(r) === pz.path[r] || rowValid(r)) continue;
        const prev = pz.path[r - 1], next = pz.path[r];
        let pos = 0;
        for (let i = 0; i < L; i++) if (prev[i] !== next[i]) pos = i + 1;
        const clue = pz.info[r] && pz.info[r].clue;
        const showClue = opts.help !== false && clue && !/\p{Extended_Pictographic}/u.test(clue) ? clue : "";
        return { r, fill: true, pos, msg: !showClue && r === rows - 2 && r > 1 ? X0.hintLast(pz.path[rows - 1]) : X0.hintStep(prev, pos, showClue) };
      }
      return null;
    }

    render();

    return {
      tools,
      actions: [
        { id: "check", label: t("check"), run() {
          let bad = 0, empty = 0;
          const before = wrongRows.size;
          for (let r = 1; r < rows - 1; r++) {
            if (word(r).length < L) { empty++; continue; }
            if (!rowValid(r)) { wrongRows.add(r); bad++; }
          }
          render();
          if (wrongRows.size > before) opts.onHint && opts.onHint(wrongRows.size - before); // elke nieuw aangewezen fout kost punten, net als een hint
          return bad ? t("nWrong", { n: bad }) : empty ? t("soFarGood") : t("allGood");
        } },
        { id: "hint", label: t("hint"), run() {
          if (!started) { started = true; opts.onStart && opts.onStart(); }
          if (pending > 0 && word(pending) !== pz.path[pending]) {
            entries[pending] = pz.path[pending].split("");
            wrongRows.delete(pending);
            sel = { r: Math.min(rows - 2, pending + 1), c: 0 };
            pending = -1; hint.clear(); hintRows.clear();
            opts.onHint && opts.onHint(1);
            render(); checkSolved();
            return;
          }
          const step = explain();
          if (!step) return;
          hintRows.clear(); hintRows.add(step.r);
          if (step.wrong) wrongRows.add(step.r);
          pending = step.fill ? step.r : -1;
          sel = { r: step.r, c: step.pos ? step.pos - 1 : 0 };
          hint.show(step.msg);
          opts.onHint && opts.onHint(1);
          render();
        } },
        { id: "all", label: t("solution"), confirm: t("confirmAll"), run() {
          opts.onRevealAll && opts.onRevealAll();
          for (let r = 1; r < rows - 1; r++) entries[r] = pz.path[r].split("");
          wrongRows.clear();
          render(); checkSolved();
        } },
        { id: "clear", label: t("clear"), confirm: t("confirmClear"), ghost: true, run() {
          for (let r = 1; r < rows - 1; r++) entries[r] = Array(L).fill("");
          wrongRows.clear(); hintRows.clear(); pending = -1; hint.clear(); sel = { r: 1, c: 0 };
          render();
        } },
      ],
      setHelp(on) { wrap.classList.toggle("noclue", !on); opts.help = on; },
    };
  }

  /* ---------------- Print ---------------- */

  function printLadder(pz, full, help) {
    const L = pz.cfg.len, rows = pz.path.length;
    const ladder = el("div", "wl-ladder print" + (help ? "" : " noclue"));
    ladder.style.setProperty("--len", L);
    pz.path.forEach((w, r) => {
      const row = el("div", "wl-row" + (r === 0 || r === rows - 1 ? " fixed" : ""));
      const cells = el("div", "wl-cells");
      for (let c = 0; c < L; c++) cells.append(el("div", "wl-cell", full || r === 0 || r === rows - 1 ? w[c] : ""));
      row.append(cells, el("span", "wl-clue", (pz.info[r] || {}).clue || ""));
      ladder.append(row);
    });
    return ladder;
  }

  function renderPrint(root, pz, opts) {
    root.innerHTML = "";
    const page = el("div", "print-page");
    page.append(P.printHeader(X().title, opts.subtitle, true),
      el("p", "prule", X().rule(pz.path[0], pz.path[pz.path.length - 1])), printLadder(pz, false, opts.help));
    root.append(page);
    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle), printLadder(pz, true, true));
      root.append(p2);
    }
  }

  P.register({
    id: "ladder",
    label: { nl: "Woordladder", en: "Word ladder" },
    targets: [90, 150, 240, 360, 540],
    hasHelp: true,
    helpLabel: { nl: "Omschrijvingen", en: "Clues" },
    defaultHelp: (level) => level <= 4,
    create({ level, seed }) {
      return Object.assign(generate(level, P.rng(seed)), { seed });
    },
    summary: (pz) => `${pz.path.length - 1} ${X().steps}`,
    mount(root, pz, opts) {
      const ctrl = mount(root, pz, opts);
      ctrl.setHelp(opts.help);
      return ctrl;
    },
    renderPrint,
    _dict: dict,
  });
})();
