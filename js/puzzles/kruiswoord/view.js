/*
 * Interactieve kruiswoordweergave + printweergave.
 * Eén verborgen <input> vangt het toetsenbord op (werkt ook met het
 * schermtoetsenbord op telefoon/tablet).
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;
  const DIR = { across: [0, 1], down: [1, 0] };
  const SENTINEL = "​";

  const cellsOf = (w) =>
    Array.from(w.answer, (_, k) => [w.row + (w.dir === "down" ? k : 0), w.col + (w.dir === "across" ? k : 0)]);

  function givenSet(puzzle, on) {
    const s = new Set();
    if (on) puzzle.words.forEach((w) => s.add(w.row + "," + w.col));
    return s;
  }

  function clueNode(w, opts) {
    const li = el("li");
    const body = el("span", "cb");
    body.append(el("span", "ct" + (opts.emoji ? " emoji" : ""), w.clue));
    if (w.nl) body.append(el("span", "nl", w.nl)); // Nederlandse vertaling (alleen zichtbaar als die aan staat)
    li.append(el("span", "cn", w.number), body);
    return li;
  }

  /* ---------------- Interactief ---------------- */

  function mount(root, puzzle, opts = {}) {
    const W = puzzle.width, H = puzzle.height, sol = puzzle.grid;
    const words = puzzle.words;
    const map = sol.map((row) => row.map(() => ({}))); // [r][c] -> {across: idx, down: idx}
    words.forEach((w, i) => cellsOf(w).forEach(([r, c]) => (map[r][c][w.dir] = i)));

    const entries = sol.map((row) => row.map((ch) => (ch ? "" : null)));
    let given = givenSet(puzzle, opts.help);
    const wrong = new Set(), revealed = new Set();
    let active = null, solved = false, started = false;
    given.forEach((id) => { const [r, c] = id.split(",").map(Number); entries[r][c] = sol[r][c]; });

    // --- DOM ---
    root.innerHTML = "";
    const wrap = el("div", "cw" + (opts.lowercase ? " lower" : "") + (opts.translate ? " tr" : ""));
    const board = el("div", "cw-board");
    const bar = el("div", "cw-current");
    const barNum = el("span", "cn"), barText = el("span", "ct" + (opts.emoji ? " emoji" : ""));
    const barNl = el("span", "nl");
    bar.append(barNum, barText, barNl);
    if (opts.speak) {
      const b = el("button", "speak", "🔊");
      b.title = t("readAloud");
      b.onclick = () => active && P.speak(words[map[active.r][active.c][active.dir]].clue);
      bar.append(b);
    }

    const grid = el("div", "cw-grid");
    grid.style.setProperty("--w", W);
    const cellEls = sol.map(() => []);
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) {
        if (!sol[r][c]) { grid.append((cellEls[r][c] = el("div", puzzle.holes && puzzle.holes[r][c] ? "void block" : "void"))); continue; }
        const d = el("div", "cell");
        if (puzzle.numbers[r][c]) d.append(el("span", "n", puzzle.numbers[r][c]));
        d.append(el("span", "l"));
        d.addEventListener("mousedown", (e) => e.preventDefault()); // focus op input houden
        d.addEventListener("click", () => onCellClick(r, c));
        grid.append((cellEls[r][c] = d));
      }
    }
    const input = el("input", "cw-input");
    Object.assign(input, { autocomplete: "off", spellcheck: false, value: SENTINEL });
    input.setAttribute("autocapitalize", "characters");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("aria-label", t("typeLetter"));
    grid.append(input);

    const tools = el("div", "tools-slot");
    const kbd = el("div", "kp-slot");
    board.append(bar, grid, kbd, tools);

    const clues = el("div", "cw-clues" + (opts.emoji ? " emoji" : ""));
    const clueEls = [];
    ["across", "down"].forEach((dir) => {
      const list = words.map((w, i) => [w, i]).filter(([w]) => w.dir === dir);
      if (!list.length) return;
      const sec = el("section");
      sec.append(el("h3", null, t(dir)));
      const ol = el("ol");
      list.forEach(([w, i]) => {
        const li = clueNode(w, opts);
        li.addEventListener("mousedown", (e) => e.preventDefault());
        li.addEventListener("click", () => selectWord(i));
        clueEls[i] = li;
        ol.append(li);
      });
      sec.append(ol);
      clues.append(sec);
    });

    wrap.append(board, clues);
    root.append(wrap);

    // --- Logica ---
    const has = (r, c) => r >= 0 && c >= 0 && r < H && c < W && !!sol[r][c];
    const k = (r, c) => r + "," + c;

    function focus() { input.focus({ preventScroll: true }); resetInput(); }
    function resetInput() { input.value = SENTINEL; try { input.setSelectionRange(1, 1); } catch (_) {} }

    function setActive(r, c, dir) {
      if (map[r][c][dir] === undefined) dir = dir === "across" ? "down" : "across";
      active = { r, c, dir };
      render();
    }

    function onCellClick(r, c) {
      if (active && active.r === r && active.c === c) {
        const other = active.dir === "across" ? "down" : "across";
        if (map[r][c][other] !== undefined) setActive(r, c, other);
      } else {
        setActive(r, c, active ? active.dir : "across");
      }
      focus();
    }

    function selectWord(i) {
      const w = words[i];
      const cells = cellsOf(w);
      const free = cells.find(([r, c]) => !entries[r][c]) || cells[0];
      setActive(free[0], free[1], w.dir);
      focus();
    }

    function step(dirSign) {
      const [dr, dc] = DIR[active.dir];
      let r = active.r + dr * dirSign, c = active.c + dc * dirSign;
      while (has(r, c) && dirSign > 0 && given.has(k(r, c))) { r += dr; c += dc; }
      if (has(r, c)) { active.r = r; active.c = c; }
    }

    function typeLetter(ch) {
      if (!active) return;
      if (!started) { started = true; opts.onStart && opts.onStart(); }
      if (given.has(k(active.r, active.c))) {
        // Op een hulpletter: eerst door naar het volgende invulbare vakje.
        const before = k(active.r, active.c);
        step(1);
        if (k(active.r, active.c) === before || given.has(k(active.r, active.c))) return render();
      }
      const { r, c } = active;
      entries[r][c] = ch;
      wrong.delete(k(r, c));
      revealed.delete(k(r, c));
      step(1);
      render();
      checkSolved();
    }

    function backspace() {
      if (!active) return;
      const { r, c } = active;
      if (entries[r][c] && !given.has(k(r, c))) {
        entries[r][c] = "";
      } else {
        const [dr, dc] = DIR[active.dir];
        let pr = r - dr, pc = c - dc;
        while (has(pr, pc) && given.has(k(pr, pc))) { pr -= dr; pc -= dc; }
        if (has(pr, pc)) { active.r = pr; active.c = pc; entries[pr][pc] = ""; }
      }
      wrong.delete(k(active.r, active.c));
      render();
    }

    function arrow(dr, dc) {
      if (!active) return;
      const dir = dc ? "across" : "down";
      if (active.dir !== dir && map[active.r][active.c][dir] !== undefined) return setActive(active.r, active.c, dir);
      let r = active.r + dr, c = active.c + dc;
      while (r >= 0 && c >= 0 && r < H && c < W && !sol[r][c]) { r += dr; c += dc; }
      if (has(r, c)) setActive(r, c, dir);
    }

    function nextWord(delta) {
      const cur = active ? map[active.r][active.c][active.dir] : -1;
      selectWord((cur + delta + words.length) % words.length);
    }

    input.addEventListener("keydown", (e) => {
      const key = e.key;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const moves = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
      if (moves[key]) { e.preventDefault(); arrow(...moves[key]); }
      else if (key === "Backspace") { e.preventDefault(); backspace(); }
      else if (key === "Delete") { e.preventDefault(); if (active && !given.has(k(active.r, active.c))) { entries[active.r][active.c] = ""; render(); } }
      else if (key === "Tab" || key === "Enter") { e.preventDefault(); nextWord(e.shiftKey ? -1 : 1); }
      else if (key === " ") { e.preventDefault(); if (active) onCellClick(active.r, active.c); }
      else if (/^[a-zA-Z]$/.test(key)) { e.preventDefault(); typeLetter(key.toUpperCase()); }
    });
    // Schermtoetsenbord (Android stuurt vaak geen bruikbare keydown).
    input.addEventListener("input", (e) => {
      if (e.inputType && e.inputType.startsWith("delete")) backspace();
      else for (const ch of P.normalize(input.value)) typeLetter(ch);
      resetInput();
    });

    const wordDone = (w) => cellsOf(w).every(([r, c]) => entries[r][c]);

    function render() {
      const wi = active ? map[active.r][active.c][active.dir] : -1;
      const inWord = new Set(wi >= 0 ? cellsOf(words[wi]).map(([r, c]) => k(r, c)) : []);
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        if (!sol[r][c]) continue;
        const d = cellEls[r][c], id = k(r, c);
        d.lastChild.textContent = entries[r][c] || "";
        d.classList.toggle("hl", inWord.has(id));
        d.classList.toggle("cur", !!active && active.r === r && active.c === c);
        d.classList.toggle("given", given.has(id));
        d.classList.toggle("wrong", wrong.has(id));
        d.classList.toggle("revealed", revealed.has(id));
      }
      words.forEach((w, i) => {
        clueEls[i].classList.toggle("on", i === wi);
        clueEls[i].classList.toggle("done", wordDone(w));
      });
      if (wi >= 0) {
        const w = words[wi];
        barNum.textContent = w.number + " " + t(w.dir + "Short");
        barText.textContent = w.clue;
        barNl.textContent = w.nl || "";
        scrollClue(clueEls[wi]);
      }
      if (active) {
        Object.assign(input.style, {
          left: (active.c / W) * 100 + "%", top: (active.r / H) * 100 + "%",
          width: 100 / W + "%", height: 100 / H + "%",
        });
      }
    }

    function scrollClue(li) {
      if (clues.scrollHeight <= clues.clientHeight + 2) return; // alleen als de lijst zelf scrollt
      const top = li.offsetTop - clues.offsetTop, bottom = top + li.offsetHeight;
      if (top < clues.scrollTop) clues.scrollTop = top - 40;
      else if (bottom > clues.scrollTop + clues.clientHeight) clues.scrollTop = bottom - clues.clientHeight + 40;
    }

    function allCells() {
      const out = [];
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (sol[r][c]) out.push([r, c]);
      return out;
    }

    function checkSolved() {
      if (solved) return;
      if (allCells().every(([r, c]) => entries[r][c] === sol[r][c])) {
        solved = true;
        wrap.classList.add("solved");
        opts.onSolved && opts.onSolved();
      }
    }

    /** Vult cellen met de oplossing; geeft het aantal gewijzigde cellen terug. */
    function reveal(cells) {
      let n = 0;
      cells.forEach(([r, c]) => {
        if (entries[r][c] !== sol[r][c]) { entries[r][c] = sol[r][c]; revealed.add(k(r, c)); n++; }
        wrong.delete(k(r, c));
      });
      render();
      return n;
    }

    // Klein toetsenbord op tablet/telefoon (in plaats van het grote toetsenbord van het apparaat).
    const pad = P.keypad([
      [..."QWERTYUIOP"],
      [..."ASDFGHJKL", { id: "sys", html: P.KBD_ICON, title: t("kbdSystem"), cls: "ghost" }],
      [{ id: "dir", label: "⇄", title: t("kbdDir"), cls: "ghost" }, ..."ZXCVBNM", { id: "back", label: "⌫", title: "Backspace", cls: "ghost", wide: true }],
    ], (id) => {
      if (id === "back") backspace();
      else if (id === "dir") { if (active) onCellClick(active.r, active.c); }
      else if (id === "sys") { P.setAppKeys(false); applyKbd(); focus(); }
      else typeLetter(id);
    }, opts.lowercase ? "lower" : "");
    const back = P.keypadToggle(() => { applyKbd(); input.blur(); });
    function applyKbd() {
      const on = P.appKeys();
      input.inputMode = on ? "none" : "text";
      kbd.replaceChildren(on ? pad : P.isTouch ? back : "");
    }
    applyKbd();

    // Startpositie: eerste woord (zonder focus, zodat het toetsenbord niet ongevraagd opent).
    setActive(words[0].row, words[0].col, words[0].dir);

    return {
      tools,
      actions: [
        { id: "check", label: t("check"), run() {
          let bad = 0, empty = 0;
          const before = wrong.size;
          allCells().forEach(([r, c]) => {
            if (!entries[r][c]) empty++;
            else if (entries[r][c] !== sol[r][c]) { wrong.add(k(r, c)); bad++; }
          });
          render();
          if (wrong.size > before) opts.onHint && opts.onHint(wrong.size - before); // elke nieuw aangewezen fout kost punten, net als een hint
          return bad ? t("nWrong", { n: bad }) : empty ? t("soFarGood") : t("allGood");
        } },
        { id: "letter", label: t("revealLetter"), run() {
          if (active && reveal([[active.r, active.c]])) { opts.onHint && opts.onHint(1); checkSolved(); }
        } },
        { id: "word", label: t("revealWord"), run() {
          if (active && reveal(cellsOf(words[map[active.r][active.c][active.dir]]))) { opts.onHint && opts.onHint(3); checkSolved(); }
        } },
        { id: "all", label: t("solution"), confirm: t("confirmAll"), run() {
          opts.onRevealAll && opts.onRevealAll();
          reveal(allCells());
          checkSolved();
        } },
        { id: "clear", label: t("clear"), confirm: t("confirmClear"), ghost: true, run() {
          allCells().forEach(([r, c]) => { if (!given.has(k(r, c))) entries[r][c] = ""; });
          wrong.clear(); revealed.clear();
          render();
        } },
      ],
      setTranslate(on) { wrap.classList.toggle("tr", !!on); },
      setHelp(on) {
        given = givenSet(puzzle, on);
        given.forEach((id) => { const [r, c] = id.split(",").map(Number); entries[r][c] = sol[r][c]; });
        render();
        checkSolved();
      },
    };
  }

  /* ---------------- Print ---------------- */

  function staticGrid(puzzle, mode, given, lower) {
    const g = el("div", "pgrid" + (mode === "solution" ? " small" : "") + (lower ? " lower" : ""));
    g.style.setProperty("--w", puzzle.width);
    puzzle.grid.forEach((row, r) => row.forEach((ch, c) => {
      if (!ch) return g.append(el("div", puzzle.holes && puzzle.holes[r][c] ? "void block" : "void"));
      const d = el("div", "cell");
      if (mode !== "solution" && puzzle.numbers[r][c]) d.append(el("span", "n", puzzle.numbers[r][c]));
      const show = mode === "solution" || given.has(r + "," + c);
      d.append(el("span", "l" + (mode !== "solution" && show ? " given" : ""), show ? ch : ""));
      g.append(d);
    }));
    return g;
  }

  function renderPrint(root, puzzle, opts = {}) {
    root.innerHTML = "";
    const given = givenSet(puzzle, opts.help);
    const page = el("div", "print-page");
    page.append(P.printHeader(opts.title, opts.subtitle, true), staticGrid(puzzle, "empty", given, opts.lowercase));

    const clues = el("div", "pclues" + (opts.emoji ? " emoji" : "") + (opts.translate ? " tr" : ""));
    ["across", "down"].forEach((dir) => {
      const list = puzzle.words.filter((w) => w.dir === dir);
      if (!list.length) return;
      const sec = el("section");
      sec.append(el("h3", null, t(dir)));
      const ol = el("ol");
      list.forEach((w) => ol.append(clueNode(w, opts)));
      sec.append(ol);
      clues.append(sec);
    });
    page.append(clues);
    root.append(page);

    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle), staticGrid(puzzle, "solution", given, opts.lowercase));
      root.append(p2);
    }
  }

  P.kruiswoord = P.kruiswoord || {};
  P.kruiswoord.mount = mount;
  P.kruiswoord.renderPrint = renderPrint;
})();
