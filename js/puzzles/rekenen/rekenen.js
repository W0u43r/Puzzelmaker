/*
 * Puzzeltype "Rekenpuzzel": een rooster van sommen (horizontaal én verticaal)
 * met lege vakjes. Starter: 2×2 met plus tot 10. Volwassen: 3×3 met + − ×
 * en de cijfers 1–9 elk één keer. Elke puzzel heeft precies één oplossing.
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;

  const CFG = [
    { n: 2, ops: ["+"],           min: 1, max: 5, blanks: 2, maxRes: 10,  kid: true },
    { n: 3, ops: ["+", "-"],      min: 1, max: 9, blanks: 4, maxRes: 30,  kid: true },
    { n: 3, ops: ["+", "-", "×"], min: 1, max: 9, blanks: 5, maxRes: 99 },
    { n: 3, ops: ["+", "-", "×"], min: 1, max: 9, blanks: 7, maxRes: 200 },
    { n: 3, ops: ["+", "-", "×"], min: 1, max: 9, blanks: 9, maxRes: 999, distinct: true },
  ];
  const SHOW = { "+": "+", "-": "−", "×": "×" };

  /** Rekent met voorrang (× eerst). minPrefix: laagste tussenstand (voor kinderen ≥ 0). */
  function evalLine(nums, ops) {
    const terms = [nums[0]], pm = [];
    ops.forEach((op, i) => {
      if (op === "×") terms[terms.length - 1] *= nums[i + 1];
      else { pm.push(op); terms.push(nums[i + 1]); }
    });
    let v = terms[0], minPrefix = v;
    pm.forEach((op, j) => { v = op === "+" ? v + terms[j + 1] : v - terms[j + 1]; minPrefix = Math.min(minPrefix, v); });
    return { v, minPrefix };
  }

  const rowNums = (nums, r) => nums[r];
  const colNums = (nums, c) => nums.map((row) => row[c]);

  function countSolutions(p, blanks, cfg, limit) {
    const n = cfg.n;
    const vals = p.nums.map((r) => r.slice());
    const order = [...blanks].sort((a, b) => a - b);
    const used = new Set();
    if (cfg.distinct) for (let i = 0; i < n * n; i++) if (!blanks.has(i)) used.add(vals[(i / n) | 0][i % n]);
    // Na welke stap is een rij volledig ingevuld?
    const rowDoneAt = {};
    order.forEach((idx, k) => (rowDoneAt[(idx / n) | 0] = k));
    let count = 0;

    const rowOk = (r) => evalLine(rowNums(vals, r), p.hops[r]).v === p.rowRes[r];
    const colOk = (c) => evalLine(colNums(vals, c), p.vops[c]).v === p.colRes[c];

    (function rec(k) {
      if (k === order.length) {
        for (let c = 0; c < n; c++) if (!colOk(c)) return false;
        return ++count >= limit;
      }
      const idx = order[k], r = (idx / n) | 0, c = idx % n;
      for (let v = cfg.min; v <= cfg.max; v++) {
        if (cfg.distinct && used.has(v)) continue;
        vals[r][c] = v;
        used.add(v);
        const ok = rowDoneAt[r] !== k || rowOk(r);
        if (ok && rec(k + 1)) return true;
        if (cfg.distinct) used.delete(v);
      }
      return false;
    })(0);
    return count;
  }

  function generate(cfg, rand) {
    const n = cfg.n;
    const okRes = (res) => res.v >= 0 && res.v <= cfg.maxRes && (!cfg.kid || res.minPrefix >= 0);
    const pickOp = () => cfg.ops[Math.floor(rand() * cfg.ops.length)];

    for (let tries = 0; tries < 2000; tries++) {
      const flat = cfg.distinct
        ? P.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand)
        : Array.from({ length: n * n }, () => P.randInt(rand, cfg.min, cfg.max));
      const nums = Array.from({ length: n }, (_, r) => flat.slice(r * n, r * n + n));
      const hops = Array.from({ length: n }, () => Array.from({ length: n - 1 }, pickOp));
      const vops = Array.from({ length: n }, () => Array.from({ length: n - 1 }, pickOp));
      const rows = nums.map((_, r) => evalLine(rowNums(nums, r), hops[r]));
      const cols = nums.map((_, c) => evalLine(colNums(nums, c), vops[c]));
      if (![...rows, ...cols].every(okRes)) continue;

      const p = { nums, hops, vops, rowRes: rows.map((x) => x.v), colRes: cols.map((x) => x.v) };
      const blanks = new Set(P.shuffle([...Array(n * n).keys()], rand).slice(0, cfg.blanks));
      // Te veel oplossingen? Dan een vakje teruggeven tot er precies één over is.
      while (blanks.size && countSolutions(p, blanks, cfg, 2) > 1) {
        const arr = [...blanks];
        blanks.delete(arr[Math.floor(rand() * arr.length)]);
      }
      if (blanks.size < cfg.blanks - (cfg.distinct ? 3 : 1)) continue;
      return Object.assign(p, { blanks: [...blanks].sort((a, b) => a - b) });
    }
    throw new Error("Geen rekenpuzzel gevonden");
  }

  /** Bouwt het (2n+1)×(2n+1)-rooster. cellFn(i) levert de inhoud van getalvakje i. */
  function buildGrid(p, cfg, cellFn, cls) {
    const n = cfg.n, S = 2 * n + 1;
    const g = el("div", "mt-grid " + (cls || ""));
    g.style.setProperty("--s", S);
    for (let R = 0; R < S; R++) for (let C = 0; C < S; C++) {
      const numR = R % 2 === 0 && R <= 2 * n - 2, numC = C % 2 === 0 && C <= 2 * n - 2;
      const i = R / 2, j = C / 2;
      let d;
      if (numR && numC) d = cellFn(i * n + j);
      else if (numR && C % 2 === 1 && C < 2 * n - 1) d = el("div", "mt-op", SHOW[p.hops[i][(C - 1) / 2]]);
      else if (numR && C === 2 * n - 1) d = el("div", "mt-op", "=");
      else if (numR && C === 2 * n) d = el("div", "mt-res", p.rowRes[i]);
      else if (numC && R % 2 === 1 && R < 2 * n - 1) d = el("div", "mt-op", SHOW[p.vops[j][(R - 1) / 2]]);
      else if (numC && R === 2 * n - 1) d = el("div", "mt-op vert", "=");
      else if (numC && R === 2 * n) d = el("div", "mt-res", p.colRes[j]);
      else d = el("div", "mt-empty");
      g.append(d);
    }
    return g;
  }

  function rules(cfg) {
    const out = [t("mathRule")];
    if (cfg.ops.includes("×")) out.push(t("mathPrecedence"));
    if (cfg.distinct) out.push(t("mathDigits"));
    return out;
  }

  /* ---------------- Interactief ---------------- */

  function mount(root, p, opts) {
    const cfg = p.cfg, n = cfg.n;
    const blank = new Set(p.blanks);
    const sol = (i) => p.nums[(i / n) | 0][i % n];
    const inputs = {};
    const maxLen = cfg.max > 9 ? 2 : 1;
    let started = false, solved = false, cur = null;

    root.innerHTML = "";
    const wrap = el("div", "mt");
    const grid = buildGrid(p, cfg, (i) => {
      if (!blank.has(i)) return el("div", "mt-num given", sol(i));
      const box = el("div", "mt-num");
      const inp = el("input", "mt-in");
      Object.assign(inp, { inputMode: "numeric", autocomplete: "off" });
      inp.setAttribute("aria-label", "?");
      inp.addEventListener("focus", () => { cur = i; inp.select(); });
      inp.addEventListener("input", () => {
        const digits = inp.value.replace(/\D/g, "");
        inp.value = digits.slice(0, maxLen);
        box.classList.remove("wrong", "revealed");
        if (!started) { started = true; opts.onStart && opts.onStart(); }
        if (inp.value.length >= maxLen) {
          const next = focusNext(i);
          // Snel doorgetypt? Dan schuiven de extra cijfers door naar het volgende vakje.
          if (next !== undefined && digits.length > maxLen) {
            inputs[next].value = digits.slice(maxLen);
            inputs[next].dispatchEvent(new Event("input"));
          }
        }
        checkSolved();
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); focusNext(i); }
      });
      inputs[i] = inp;
      box.append(inp);
      return box;
    });
    const tools = el("div", "tools-slot");
    const rulesEl = el("div", "mt-rules");
    rules(cfg).forEach((r) => rulesEl.append(el("p", null, r)));
    const kbd = el("div", "kp-slot");
    wrap.append(grid, kbd, rulesEl, tools);
    root.append(wrap);

    // Klein cijfertoetsenbord op tablet/telefoon.
    const pad = P.keypad([
      [..."12345"],
      [..."67890"],
      [{ id: "sys", html: P.KBD_ICON, title: t("kbdSystem"), cls: "ghost" },
       { id: "next", label: "→", title: t("kbdNext"), cls: "ghost" },
       { id: "back", label: "⌫", title: "Backspace", cls: "ghost" }],
    ], (id) => {
      if (id === "sys") { P.setAppKeys(false); applyKbd(); if (cur !== null) { inputs[cur].blur(); inputs[cur].focus(); } return; }
      if (cur === null || !inputs[cur]) { cur = p.blanks.find((b) => !inputs[b].value) ?? p.blanks[0]; inputs[cur].focus(); }
      let inp = inputs[cur];
      if (id === "next") { focusNext(cur); return; }
      if (id === "back" && !inp.value) {
        // Leeg vakje: terug naar het vorige vakje (net als backspace op een gewoon toetsenbord).
        const k = p.blanks.indexOf(cur);
        if (k <= 0) return;
        cur = p.blanks[k - 1]; inp = inputs[cur]; inp.focus();
      }
      if (id === "back") inp.value = inp.value.slice(0, -1);
      else inp.value = (inp.selectionStart === 0 && inp.selectionEnd === inp.value.length) || inp.value.length >= maxLen ? id : inp.value + id;
      inp.dispatchEvent(new Event("input"));
    }, "kp-num");
    const back = P.keypadToggle(applyKbd);
    function applyKbd() {
      const on = P.appKeys();
      Object.values(inputs).forEach((inp) => (inp.inputMode = on ? "none" : "numeric"));
      kbd.replaceChildren(on ? pad : P.isTouch ? back : "");
    }
    applyKbd();

    function focusNext(i) {
      const next = p.blanks.find((b) => b > i && !inputs[b].value) ?? p.blanks.find((b) => b !== i && !inputs[b].value);
      if (next !== undefined) { cur = next; inputs[next].focus(); }
      return next;
    }
    const val = (i) => (inputs[i].value === "" ? null : +inputs[i].value);

    function checkSolved() {
      if (!solved && p.blanks.every((i) => val(i) === sol(i))) {
        solved = true;
        wrap.classList.add("solved");
        opts.onSolved && opts.onSolved();
      }
    }
    function fill(i) {
      inputs[i].value = sol(i);
      inputs[i].parentNode.classList.remove("wrong");
      inputs[i].parentNode.classList.add("revealed");
    }

    return {
      tools,
      actions: [
        { id: "check", label: t("check"), run() {
          let bad = 0, empty = 0, fresh = 0;
          p.blanks.forEach((i) => {
            if (val(i) === null) empty++;
            else if (val(i) !== sol(i)) {
              const box = inputs[i].parentNode;
              if (!box.classList.contains("wrong")) fresh++;
              box.classList.add("wrong"); bad++;
            }
          });
          if (fresh) opts.onHint && opts.onHint(fresh); // elke nieuw aangewezen fout kost punten, net als een hint
          return bad ? t("nWrong", { n: bad }) : empty ? t("soFarGood") : t("allGood");
        } },
        { id: "hint", label: t("hint"), run() {
          const focused = p.blanks.find((i) => inputs[i] === document.activeElement && val(i) !== sol(i));
          const i = focused !== undefined ? focused : p.blanks.find((b) => val(b) !== sol(b));
          if (i === undefined) return;
          fill(i);
          opts.onHint && opts.onHint(1);
          checkSolved();
        } },
        { id: "all", label: t("solution"), confirm: t("confirmAll"), run() {
          opts.onRevealAll && opts.onRevealAll();
          p.blanks.forEach(fill);
          checkSolved();
        } },
        { id: "clear", label: t("clear"), confirm: t("confirmClear"), ghost: true, run() {
          p.blanks.forEach((i) => { inputs[i].value = ""; inputs[i].parentNode.classList.remove("wrong", "revealed"); });
        } },
      ],
    };
  }

  /* ---------------- Print ---------------- */

  function renderPrint(root, p, opts) {
    const cfg = p.cfg, n = cfg.n, blank = new Set(p.blanks);
    const sol = (i) => p.nums[(i / n) | 0][i % n];
    root.innerHTML = "";
    const page = el("div", "print-page");
    page.append(P.printHeader(t("mathTitle"), opts.subtitle, true));
    page.append(buildGrid(p, cfg, (i) => el("div", "mt-num" + (blank.has(i) ? "" : " given"), blank.has(i) ? "" : sol(i)), "print"));
    rules(cfg).forEach((r) => page.append(el("p", "prule", r)));
    root.append(page);
    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle));
      p2.append(buildGrid(p, cfg, (i) => el("div", "mt-num" + (blank.has(i) ? " revealed" : " given"), sol(i)), "print small"));
      root.append(p2);
    }
  }

  P.register({
    id: "rekenen",
    label: { nl: "Rekenpuzzel", en: "Math puzzle" },
    targets: [60, 120, 240, 360, 600],
    create({ level, seed }) {
      const cfg = CFG[level - 1];
      return Object.assign(generate(cfg, P.rng(seed)), { cfg, seed });
    },
    mount,
    renderPrint,
  });
})();
