/* Gedeelde basis: namespace, taal, seeded random, woordenbank, helpers. */
window.Puzzel = window.Puzzel || {};
(function () {
  const P = window.Puzzel;
  P.types = P.types || {};
  P.typeOrder = P.typeOrder || [];
  P.wordbank = P.wordbank || {};

  /* ---------- Niveaus (gelijk voor alle puzzelsoorten) ---------- */
  P.LEVELS = [
    { id: 1, name: { nl: "Starter", en: "Starter" }, ages: { nl: "5–7 jaar", en: "ages 5–7" } },
    { id: 2, name: { nl: "Beginner", en: "Beginner" }, ages: { nl: "7–9 jaar", en: "ages 7–9" } },
    { id: 3, name: { nl: "Gevorderd", en: "Intermediate" }, ages: { nl: "9–12 jaar", en: "ages 9–12" } },
    { id: 4, name: { nl: "Tiener", en: "Teen" }, ages: { nl: "12–16 jaar", en: "ages 12–16" } },
    { id: 5, name: { nl: "Volwassen", en: "Adult" }, ages: { nl: "16+", en: "16+" } },
  ];

  /* ---------- Teksten ---------- */
  P.STRINGS = {
    nl: {
      brand1: "Puzzel", brand2: "maker",
      help: "Hulpletters", translate: "NL-vertaling", newPuzzle: "Nieuwe puzzel", print: "Afdrukken", withSolution: "met oplossing",
      words: "woorden", puzzleNo: "puzzel #{n}",
      check: "Controleer", revealLetter: "Toon letter", revealWord: "Toon woord", hint: "Hint",
      solution: "Oplossing", clear: "Wissen", undo: "Ongedaan maken", restart: "Opnieuw",
      confirmAll: "De hele oplossing tonen? Je krijgt dan geen punten.", confirmClear: "Alles wissen?",
      allGood: "Alles klopt!", soFarGood: "Alles klopt tot nu toe 👍", nWrong: "{n} nog niet goed (kost punten)",
      noHint: "Kies eerst een leeg vakje",
      solved: "Opgelost!", newRecord: "Nieuw record!", best: "record {t}", points: "punten",
      revealedNoScore: "Oplossing getoond — geen punten deze keer.",
      across: "Horizontaal", down: "Verticaal", acrossShort: "hor.", downShort: "vert.",
      name: "Naam", readAloud: "Lees voor", typeLetter: "Typ een letter",
      crosswordTitle: "Kruiswoordpuzzel",
      wsTitle: "Woordzoeker", wsFind: "Zoek deze woorden", wsFound: "{a} van {b} gevonden",
      wsHelp: "Sleep over de letters (of tik op de eerste en de laatste letter).",
      sudokuTitle: "Sudoku", erase: "Gum", notes: "Notities",
      notesHelp: "Twijfel je? Zet ✏️ Notities aan (of druk N, of Shift + cijfer) om mogelijke cijfers klein in een vakje te zetten.",
      sudokuRule: "Elk symbool komt precies één keer voor in elke rij, elke kolom en elk blok.",
      mathTitle: "Rekenpuzzel",
      mathRule: "Vul de lege vakjes in, zodat alle sommen kloppen: horizontaal én verticaal.",
      mathPrecedence: "Let op: keer gaat vóór plus en min.",
      mathDigits: "Gebruik de cijfers 1 t/m 9 elk precies één keer.",
      spSuspects: "Wie was waar?",
      spRule1: "In elke rij en elke kolom staat precies één persoon of voorwerp uit het verhaal.",
      spRuleNext: "Naast betekent: direct ernaast in dezelfde kamer (niet schuin en niet door een muur heen).",
      spRuleWindow: "Bij een raam betekent: op het vakje waar een blauw raam in de muur zit.",
      spRuleSize: "De grootste kamer heeft de meeste vakjes, de kleinste de minste.",
      spRuleOut: "De open stukken horen niet bij de plattegrond. Daar kan niemand staan.",
      spHow: "Klik op een naam en dan op een vakje om iemand neer te zetten. Klik op een leeg vakje voor een ✗. Twijfel je? Zet ✏️ Notities aan en zet kleine rondjes waar iemand misschien stond.",
      spWho: "Wie is de {who}?", spNotYet: "Zet eerst iedereen op de goede plek. Gebruik Controleer als je twijfelt.",
      spWrongSuspect: "Nee, die was het niet. Wie was er alleen bij?", spVerdict: "{name} is de {who}!",
      language: "Taal", modeLight: "Licht", modeDark: "Donker", modeAuto: "Automatisch (volgt je apparaat)",
      kbdSystem: "Gewoon toetsenbord", kbdApp: "Klein toetsenbord", kbdDir: "Wissel tussen horizontaal en verticaal", kbdNext: "Volgende vakje",
    },
    en: {
      brand1: "Puzzle", brand2: "maker",
      help: "Hint letters", translate: "Dutch translation", newPuzzle: "New puzzle", print: "Print", withSolution: "with solution",
      words: "words", puzzleNo: "puzzle #{n}",
      check: "Check", revealLetter: "Reveal letter", revealWord: "Reveal word", hint: "Hint",
      solution: "Solution", clear: "Clear", undo: "Undo", restart: "Restart",
      confirmAll: "Show the full solution? You won't score any points.", confirmClear: "Clear everything?",
      allGood: "All correct!", soFarGood: "All correct so far 👍", nWrong: "{n} not right yet (costs points)",
      noHint: "Select an empty square first",
      solved: "Solved!", newRecord: "New record!", best: "best {t}", points: "points",
      revealedNoScore: "Solution shown — no points this time.",
      across: "Across", down: "Down", acrossShort: "across", downShort: "down",
      name: "Name", readAloud: "Read aloud", typeLetter: "Type a letter",
      crosswordTitle: "Crossword",
      wsTitle: "Word search", wsFind: "Find these words", wsFound: "{a} of {b} found",
      wsHelp: "Drag across the letters (or tap the first and the last letter).",
      sudokuTitle: "Sudoku", erase: "Erase", notes: "Notes",
      notesHelp: "Not sure yet? Turn on ✏️ Notes (or press N, or Shift + number) to pencil in possible numbers.",
      sudokuRule: "Every symbol appears exactly once in each row, each column and each box.",
      mathTitle: "Math puzzle",
      mathRule: "Fill in the empty squares so every sum works out, across and down.",
      mathPrecedence: "Remember: multiply before you add or subtract.",
      mathDigits: "Use each of the digits 1 to 9 exactly once.",
      spSuspects: "Who was where?",
      spRule1: "Every row and every column holds exactly one person or object from the story.",
      spRuleNext: "Next to means: directly beside it in the same room (not diagonally and not through a wall).",
      spRuleWindow: "By a window means: on the square that has a blue window in its wall.",
      spRuleSize: "The largest room has the most squares, the smallest the fewest.",
      spRuleOut: "The open parts are not on the map. Nobody can be there.",
      spHow: "Click a name, then a square to place them. Click an empty square to mark it with ✗. Not sure? Turn on ✏️ Notes and add small circles where someone might have been.",
      spWho: "Who is the {who}?", spNotYet: "First put everyone in the right place. Use Check if you're unsure.",
      spWrongSuspect: "No, it wasn't them. Who was in there alone with it?", spVerdict: "{name} is the {who}!",
      language: "Language", modeLight: "Light", modeDark: "Dark", modeAuto: "Automatic (follows your device)",
      kbdSystem: "Normal keyboard", kbdApp: "Small keyboard", kbdDir: "Switch between across and down", kbdNext: "Next box",
    },
  };

  P.lang = "nl";
  try {
    const saved = localStorage.getItem("puzzelmaker.lang");
    if (saved === "nl" || saved === "en") P.lang = saved;
  } catch (_) {}

  P.setLang = function (l) {
    P.lang = l;
    document.documentElement.lang = l;
    try { localStorage.setItem("puzzelmaker.lang", l); } catch (_) {}
  };

  P.t = function (key, vars) {
    let s = (P.STRINGS[P.lang] || {})[key];
    if (s == null) s = P.STRINGS.nl[key] != null ? P.STRINGS.nl[key] : key;
    return vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s;
  };

  /** Kies de juiste taal uit {nl, en}. */
  P.L = (o) => (o == null ? "" : typeof o === "string" ? o : o[P.lang] != null ? o[P.lang] : o.nl);

  /* ---------- Random ---------- */
  /** Deterministische random-generator (mulberry32): zelfde seed = zelfde puzzel. */
  P.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  P.shuffle = function (arr, rand) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  P.randInt = (rand, min, max) => min + Math.floor(rand() * (max - min + 1));

  /* ---------- Woorden ---------- */
  /** Hoofdletters, accenten weg (ï → I), alleen A–Z. */
  P.normalize = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z]/g, "");

  /**
   * Woordenbank van een niveau in de huidige taal: [{answer, clue}].
   * Bron is tekst met per regel "woord|omschrijving" (Engels: "word|clue|vertaling").
   */
  const bankCache = {};
  P.bank = function (level) {
    const key = P.lang + level;
    if (bankCache[key]) return bankCache[key];
    const raw = ((P.wordbank[P.lang] || P.wordbank.nl || {})[level]) || "";
    const seen = new Set(), out = [];
    for (const line of raw.split("\n")) {
      const parts = line.split("|");
      if (parts.length < 2) continue;
      const answer = P.normalize(parts[0]);
      const clue = parts[1].trim();
      const nl = parts[2] ? parts[2].trim() : "";   // optionele Nederlandse vertaling (Engelse lijst)
      if (answer.length < 2 || !clue || seen.has(answer)) continue;
      seen.add(answer);
      out.push({ answer, clue, nl });
    }
    return (bankCache[key] = out);
  };

  /* ---------- DOM & diversen ---------- */
  P.el = function (tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  P.fmtTime = (sec) => {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  };

  /*
   * Klein schermtoetsenbord voor tablets en telefoons (iPad-toetsenbord is erg groot).
   * Op aanraakschermen staat het standaard aan; de knop ⌨︎ schakelt naar het gewone toetsenbord.
   * Met een los (bluetooth)toetsenbord blijft gewoon typen werken.
   */
  const KBD_ICON = '<svg viewBox="0 0 24 16" width="22" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="1" width="22" height="14" rx="2.5"/><path d="M5 5h1M9 5h1M13 5h1M17 5h2M5 8.5h1M9 8.5h1M13 8.5h1M17 8.5h2M7 12h10" stroke-linecap="round"/></svg>';
  P.KBD_ICON = KBD_ICON;
  P.isTouch = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
  // Telefoon (smal scherm): daar is het gewone toetsenbord prima, dus standaard dat. Tablet: standaard het kleine.
  P.isPhone = P.isTouch && Math.min(screen.width, screen.height) < 600;
  P.appKeys = function () {
    if (!P.isTouch) return false;
    let pref = null;
    try { pref = localStorage.getItem("puzzelmaker.kbd"); } catch (e) {}
    return pref ? pref === "app" : !P.isPhone;
  };
  P.setAppKeys = function (on) { try { localStorage.setItem("puzzelmaker.kbd", on ? "app" : "system"); } catch (e) {} };

  /**
   * rows: array van rijen; elke sleutel is een string (letter/cijfer) of {id, label, title, wide}.
   * onKey(id) wordt aangeroepen bij een tik. Knoppen pakken de focus niet af.
   */
  P.keypad = function (rows, onKey, cls) {
    const pad = P.el("div", "kp no-print" + (cls ? " " + cls : ""));
    rows.forEach((row) => {
      const r = P.el("div", "kp-row");
      row.forEach((k) => {
        const key = typeof k === "string" ? { id: k, label: k } : k;
        const b = P.el("button", "kp-key" + (key.wide ? " wide" : "") + (key.cls ? " " + key.cls : ""), key.html ? null : key.label);
        if (key.html) b.innerHTML = key.html;
        b.type = "button";
        if (key.title) { b.title = key.title; b.setAttribute("aria-label", key.title); }
        b.addEventListener("pointerdown", (e) => e.preventDefault()); // focus blijft op de puzzel
        b.addEventListener("mousedown", (e) => e.preventDefault());
        b.addEventListener("click", () => onKey(key.id));
        r.append(b);
      });
      pad.append(r);
    });
    return pad;
  };

  /** Knopje om terug te gaan naar het kleine toetsenbord (alleen op aanraakschermen). */
  P.keypadToggle = function (onSwitch) {
    const b = P.el("button", "btn ghost kp-back no-print");
    b.innerHTML = KBD_ICON;
    b.append(" " + P.t("kbdApp"));
    b.type = "button";
    b.addEventListener("click", () => { P.setAppKeys(true); onSwitch(); });
    return b;
  };

  /** Vak onder een puzzel voor uitleg-hints ("💡 In deze rij kan de 7 maar op één plek"). */
  P.hintBox = function () {
    const box = P.el("div", "hintbox no-print");
    box.hidden = true;
    return {
      el: box,
      show(msg) { box.textContent = "💡 " + msg; box.hidden = false; },
      clear() { box.hidden = true; },
    };
  };

  P.speak = function (text) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = P.lang === "en" ? "en-GB" : "nl-NL";
    const v = speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith(P.lang));
    if (v) u.voice = v;
    u.rate = 0.9;
    speechSynthesis.speak(u);
  };

  /** Kop voor een printpagina. */
  P.printHeader = function (title, subtitle, withName) {
    const head = P.el("header", "phead");
    const left = P.el("div");
    left.append(P.el("h1", null, title), P.el("p", null, subtitle || ""));
    head.append(left);
    if (withName) head.append(P.el("div", "pname", P.t("name") + ": ______________________"));
    return head;
  };

  /**
   * Registreer een puzzeltype. Elk type levert:
   *   id, label {nl,en}, title(), hasHelp?, targets [sec per niveau],
   *   create({level, seed}) → puzzel, summary?(puzzel),
   *   mount(root, puzzel, opts) → { tools, actions[] }, renderPrint(root, puzzel, opts)
   * opts bevat callbacks: onStart, onHint(gewicht), onRevealAll, onSolved.
   */
  P.register = function (type) {
    if (!P.types[type.id]) P.typeOrder.push(type.id);
    P.types[type.id] = type;
  };
})();
