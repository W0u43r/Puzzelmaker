/* App-schil: taal, puzzelsoort, niveau, timer, score, printen, URL bijhouden. */
(function () {
  const P = window.Puzzel, t = P.t;
  const $ = (id) => document.getElementById(id);
  const toolbar = $("toolbar");
  const newSeed = () => 1 + Math.floor(Math.random() * 99999);

  const state = {
    type: P.typeOrder[0], level: 2, seed: newSeed(), help: null, trans: null,
    ctrl: null, puzzle: null, hints: 0, revealedAll: false, done: false,
  };

  // URL: #nl/kruiswoord/3/12345 → zelfde puzzel opnieuw openen of delen.
  const m = location.hash.match(/^#(?:(nl|en)\/)?(\w+)\/(\d)\/(\d+)/);
  if (m && P.types[m[2]]) {
    if (m[1]) P.setLang(m[1]);
    Object.assign(state, { type: m[2], level: Math.min(5, Math.max(1, +m[3])), seed: +m[4] });
  }
  else if (P.stats.player().level) state.level = P.stats.player().level;   // zonder link: niveau van de speler
  P.setLang(P.lang);

  const type = () => P.types[state.type];
  const level = () => P.LEVELS[state.level - 1];

  /* ---------- Timer ---------- */
  const timer = { acc: 0, since: null, iv: null, pausedByHide: false };
  const elapsed = () => (timer.acc + (timer.since ? performance.now() - timer.since : 0)) / 1000;
  function renderTimer() { $("timer").textContent = "⏱ " + P.fmtTime(elapsed()); }
  function timerReset() { timerStop(); timer.acc = 0; renderTimer(); }
  function timerStart() {
    if (timer.since || state.done) return;
    timer.since = performance.now();
    timer.iv = setInterval(renderTimer, 500);
  }
  function timerStop() {
    if (timer.since) timer.acc += performance.now() - timer.since;
    timer.since = null;
    clearInterval(timer.iv);
    renderTimer();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && timer.since) { timerStop(); timer.pausedByHide = true; }
    else if (!document.hidden && timer.pausedByHide) { timer.pausedByHide = false; timerStart(); }
  });

  /* ---------- Score ---------- */
  const recordKey = () => `puzzelmaker.best.${state.type}.${state.level}${P.stats.suffix()}`;   // per speler
  function loadRecord() { try { return JSON.parse(localStorage.getItem(recordKey())); } catch (_) { return null; } }
  function saveRecord(r) { try { localStorage.setItem(recordKey(), JSON.stringify(r)); } catch (_) {} }

  function computeScore(sec) {
    const target = (type().targets || [])[state.level - 1] || 300;
    const base = 100 * state.level;
    const speed = 1 + Math.max(0, (target - sec) / target) * 0.5;          // tot 1,5× voor snel
    const points = Math.max(0, Math.round(base * speed - state.hints * base * 0.1));
    const stars = state.hints === 0 && sec <= target ? 3 : state.hints <= 2 && sec <= target * 2 ? 2 : 1;
    return { points, stars };
  }

  function onSolved() {
    if (state.done) return;
    timerStop();
    state.done = true;
    const sec = elapsed();
    const box = $("result");
    box.innerHTML = "";
    const target = (type().targets || [])[state.level - 1] || 300;
    const log = (extra) => P.stats.record(Object.assign({
      type: state.type, level: state.level, sec, hints: state.hints, revealed: state.revealedAll, target,
    }, extra));
    if (state.revealedAll) {
      log({ points: 0, stars: 0 });
      box.append(P.el("span", null, t("revealedNoScore")));
    } else {
      const { points, stars } = computeScore(sec);
      const { streak, newBadges } = log({ points, stars });
      const prev = loadRecord();
      const isRecord = !prev || points > prev.points;
      if (isRecord) saveRecord({ points, time: Math.round(sec) });
      box.append(
        P.el("strong", null, t("solved")),
        P.el("span", "stars", "★".repeat(stars) + "☆".repeat(3 - stars)),
        P.el("span", null, `${P.fmtTime(sec)} · ${points} ${t("points")}`),
      );
      if (isRecord && prev) box.append(P.el("span", "badge", t("newRecord")));
      if (streak.cur >= 2) box.append(P.el("span", "streak", t("statsStreakNow", { n: streak.cur })));
      newBadges.forEach((b) => {
        const s = P.el("button", "badge prize", `${b.icon} ${P.L(b.name)}`);
        s.title = P.L(b.desc);
        s.onclick = P.stats.open;
        box.append(s);
      });
      toast(newBadges.length ? t("statsNewBadge", { lv: P.L(level().name), b: `${newBadges[0].icon} ${P.L(newBadges[0].name)}` }) : t("solved") + " 🎉");
    }
    box.hidden = false;
    renderRecord();
  }

  function renderRecord() {
    const r = loadRecord();
    $("record").textContent = r ? `🏆 ${t("best", { t: P.fmtTime(r.time) })} · ${r.points} ${t("points")}` : "";
  }

  /* ---------- Opbouw ---------- */
  function renderStatic() {
    $("brand").innerHTML = "";
    $("brand").append(t("brand1"), P.el("span", null, t("brand2")));
    $("helpLabel").textContent = type().helpLabel ? P.L(type().helpLabel) : t("help");
    $("transLabel").textContent = t("translate");
    $("new").textContent = t("newPuzzle");
    $("print").textContent = t("print");
    $("printSolutionLabel").textContent = t("withSolution");
    document.querySelectorAll("#lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === P.lang));
    renderMode();
  }

  function renderTabs() {
    const nav = $("types");
    nav.innerHTML = "";
    P.typeOrder.forEach((id) => {
      const tp = P.types[id];
      const b = P.el("button", "tab" + (id === state.type ? " on" : ""), P.L(tp.label));
      b.onclick = () => { if (id !== state.type) { state.type = id; state.help = null; state.trans = null; state.seed = newSeed(); build(); } };
      nav.append(b);
    });
    // Op smalle schermen scrollt de rij tabs; zorg dat het actieve tabblad helemaal zichtbaar is.
    const on = nav.querySelector(".on");
    if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - 16;
  }

  function renderLevels() {
    const box = $("levels");
    box.innerHTML = "";
    P.LEVELS.forEach((lv) => {
      const b = P.el("button", "level" + (lv.id === state.level ? " on" : ""));
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", lv.id === state.level);
      b.append(P.el("strong", null, P.L(lv.name)), P.el("span", null, P.L(lv.ages)));
      b.onclick = () => { state.level = lv.id; state.help = null; state.trans = null; state.seed = newSeed(); build(); };
      box.append(b);
    });
  }

  function renderToolbar() {
    toolbar.innerHTML = "";
    state.ctrl.actions.forEach((a) => {
      const b = P.el("button", "btn sm" + (a.ghost ? " ghost" : ""), a.label);
      b.onclick = () => {
        if (a.confirm && !confirm(a.confirm)) return;
        const msg = a.run();
        if (msg) toast(msg);
      };
      toolbar.append(b);
    });
    state.ctrl.tools.append(toolbar);
  }

  const subtitle = () => `${P.L(level().name)} · ${P.L(level().ages)} · ${t("puzzleNo", { n: state.seed })}`;

  function build() {
    const tp = type();
    if (state.help === null) state.help = !!(tp.defaultHelp && tp.defaultHelp(state.level));
    $("helpWrap").hidden = !(typeof tp.hasHelp === "function" ? tp.hasHelp(state.level) : tp.hasHelp);
    $("help").checked = state.help;
    const canTranslate = P.lang === "en" && !!tp.hasTranslate;
    if (state.trans === null) state.trans = canTranslate && !!(tp.defaultTranslate && tp.defaultTranslate(state.level));
    $("transWrap").hidden = !canTranslate;
    $("trans").checked = state.trans;
    P.stats.setLevel(state.level);   // niveau = categorie van de huidige speler
    Object.assign(state, { hints: 0, revealedAll: false, done: false });
    $("result").hidden = true;
    timerReset();

    renderStatic();
    renderTabs();
    renderLevels();

    state.puzzle = tp.create({ level: state.level, seed: state.seed });
    state.ctrl = tp.mount($("puzzle"), state.puzzle, {
      help: state.help,
      translate: state.trans,
      onStart: timerStart,
      onHint: (w) => { state.hints += w || 1; timerStart(); },
      onRevealAll: () => { state.revealedAll = true; },
      onSolved,
      toast,
    });
    renderToolbar();

    const extra = tp.summary ? tp.summary(state.puzzle) + " · " : "";
    $("meta").textContent = `${P.L(level().name)} · ${P.L(level().ages)} · ${extra}${t("puzzleNo", { n: state.seed })}`;
    renderRecord();
    document.title = `${P.L(tp.label)} · ${t("brand1")}${t("brand2")}`;
    history.replaceState(null, "", `#${P.lang}/${state.type}/${state.level}/${state.seed}`);
  }

  let toastTimer;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 2600);
  }

  $("new").onclick = () => { state.seed = newSeed(); build(); };
  $("help").onchange = (e) => { state.help = e.target.checked; state.ctrl.setHelp && state.ctrl.setHelp(state.help); };
  $("trans").onchange = (e) => { state.trans = e.target.checked; state.ctrl.setTranslate && state.ctrl.setTranslate(state.trans); };
  $("lang").addEventListener("click", (e) => {
    const l = e.target.closest("button")?.dataset.lang;
    if (l && l !== P.lang) { P.setLang(l); state.help = null; state.trans = null; build(); P.stats.refresh(); }
  });
  P.stats.mountButton($("stats"));
  // Andere speler gekozen: diens categorie en records, nieuwe puzzel.
  P.stats.onSwitch((p) => {
    if (p.level) state.level = p.level;
    Object.assign(state, { help: null, trans: null, seed: newSeed() });
    build();
    toast(t("statsPlayerNow", { icon: p.icon, name: p.name || t("statsMe") }));
  });
  // Na middernacht of terug in de app: vlammetje en reeks bijwerken.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) P.stats.refresh(); });
  /* ---------- Licht / donker ---------- */
  function renderMode() {
    const box = $("mode"), T = window.PuzzelTheme;
    if (!T || T.locked) { box.hidden = true; return; }
    const names = { light: t("modeLight"), dark: t("modeDark"), auto: t("modeAuto") };
    box.setAttribute("aria-label", t("modeLight") + " / " + t("modeDark"));
    box.querySelectorAll("button").forEach((b) => {
      const on = b.dataset.mode === T.mode();
      b.classList.toggle("on", on);
      b.title = names[b.dataset.mode];
      b.setAttribute("aria-label", names[b.dataset.mode]);
      b.setAttribute("aria-pressed", on);
    });
  }
  $("mode").addEventListener("click", (e) => {
    const m = e.target.closest("button")?.dataset.mode;
    if (m && window.PuzzelTheme) { window.PuzzelTheme.setMode(m); renderMode(); }
  });

  $("print").onclick = () => {
    // Wie de oplossing print terwijl de puzzel nog openstaat, kan hem overnemen: dan geen score.
    if ($("printSolution").checked && !state.done) state.revealedAll = true;
    type().renderPrint($("print-area"), state.puzzle, {
      help: state.help, translate: state.trans, solution: $("printSolution").checked, subtitle: subtitle(),
    });
    const old = document.title;
    document.title = `${P.L(type().label)} ${P.L(level().name)} #${state.seed}`;
    window.print();
    document.title = old;
  };

  build();

  // Offline-ondersteuning (alleen via http/https, niet bij dubbelklikken op het bestand).
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
