/*
 * Speelgeschiedenis: elke opgeloste puzzel wordt bewaard (alleen op dit apparaat).
 * Daaruit: reeks (dagen op rij), weekoverzicht en prestaties.
 * P.stats.record(...) na het oplossen; P.stats.open() toont het overzicht.
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;

  Object.assign(P.STRINGS.nl, {
    statsTitle: "Mijn overzicht", statsStreak: "Reeks", statsDays: "{n} dagen op rij", statsDay1: "1 dag", statsDaysShort: "{n} dagen",
    statsBest: "langste: {n}", statsPuzzles: "Puzzels", statsPoints: "Punten", statsTime: "Speeltijd",
    statsThisWeek: "deze week", statsWeek: "Week {n}", statsPerType: "Per puzzelsoort", statsNone: "Nog niets gespeeld deze week.",
    statsBadges: "Prestaties", statsEarned: "{a} van {b} behaald", statsClear: "Overzicht wissen",
    statsConfirmClear: "Je hele speelgeschiedenis en alle prestaties wissen?", statsNewBadge: "Nieuwe prestatie ({lv}): {b}",
    statsStreakNow: "🔥 {n} dagen op rij", statsPlayToday: "Speel vandaag een puzzel om je reeks te houden.",
    statsPrev: "Vorige week", statsNext: "Volgende week", close: "Sluiten",
    statsMe: "Ik", statsAddPlayer: "Speler", statsEdit: "Wijzig", statsNewPlayer: "Nieuwe speler", statsEditPlayer: "Speler wijzigen",
    statsName: "Naam", statsPic: "Plaatje", statsCategory: "Categorie", save: "Opslaan", cancel: "Annuleren",
    statsRemove: "Verwijderen", statsConfirmRemove: "{name} en alle resultaten van {name} verwijderen?",
    statsPlayerNow: "{icon} {name} speelt nu", statsPlayers: "Wie speelt er?",
  });
  Object.assign(P.STRINGS.en, {
    statsTitle: "My overview", statsStreak: "Streak", statsDays: "{n} days in a row", statsDay1: "1 day", statsDaysShort: "{n} days",
    statsBest: "longest: {n}", statsPuzzles: "Puzzles", statsPoints: "Points", statsTime: "Time played",
    statsThisWeek: "this week", statsWeek: "Week {n}", statsPerType: "By puzzle type", statsNone: "Nothing played this week yet.",
    statsBadges: "Achievements", statsEarned: "{a} of {b} earned", statsClear: "Clear overview",
    statsConfirmClear: "Clear your whole play history and all achievements?", statsNewBadge: "New achievement ({lv}): {b}",
    statsStreakNow: "🔥 {n} days in a row", statsPlayToday: "Play a puzzle today to keep your streak.",
    statsPrev: "Previous week", statsNext: "Next week", close: "Close",
    statsMe: "Me", statsAddPlayer: "Player", statsEdit: "Edit", statsNewPlayer: "New player", statsEditPlayer: "Edit player",
    statsName: "Name", statsPic: "Picture", statsCategory: "Category", save: "Save", cancel: "Cancel",
    statsRemove: "Remove", statsConfirmRemove: "Remove {name} and all of {name}'s results?",
    statsPlayerNow: "{icon} {name} is playing", statsPlayers: "Who's playing?",
  });

  /* ---------- Spelers ----------
   * Elke speler heeft een naam, een plaatje en een categorie (niveau). De eerste speler ("p0")
   * gebruikt de oorspronkelijke sleutels, zodat eerdere resultaten gewoon bij hem/haar blijven.
   */
  const PKEY = "puzzelmaker.players", CKEY = "puzzelmaker.player";
  const ICONS = ["🙂", "🦊", "🐼", "🐯", "🦁", "🐸", "🐙", "🦄", "🐝", "🐢", "🦉", "🐬", "🚀", "⚽", "🎸", "🌻"];
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  function players() {
    let a = null;
    try { a = JSON.parse(ls.get(PKEY)); } catch (e) {}
    return Array.isArray(a) && a.length ? a : [{ id: "p0", name: "", icon: "🙂", level: 0 }];
  }
  const savePlayers = (a) => ls.set(PKEY, JSON.stringify(a));
  const current = () => { const a = players(), id = ls.get(CKEY); return a.find((p) => p.id === id) || a[0]; };
  const nameOf = (p) => p.name || t("statsMe");
  const suffixOf = (id) => (id === "p0" ? "" : "." + id);

  /* ---------- Opslag ---------- */
  const KEY = "puzzelmaker.log";
  const logKey = () => KEY + suffixOf(current().id);
  const load = () => { try { return JSON.parse(ls.get(logKey())) || []; } catch (e) { return []; } };
  const save = (log) => ls.set(logKey(), JSON.stringify(log.slice(-3000)));

  /* ---------- Datums (lokale tijd, week begint op maandag) ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDay = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
  const monday = (d) => addDays(d, -((d.getDay() + 6) % 7));
  function isoWeek(d) {
    const x = addDays(d, 3 - ((d.getDay() + 6) % 7));            // donderdag van die week
    const jan4 = new Date(x.getFullYear(), 0, 4);
    return 1 + Math.round(((x - jan4) / 864e5 - 3 + ((jan4.getDay() + 6) % 7)) / 7);
  }
  const locale = () => (P.lang === "nl" ? "nl-NL" : "en-GB");

  const counts = (e) => !e.r;   // puzzels waarbij de oplossing getoond is, tellen niet mee

  function streaks(log) {
    const days = new Set(log.filter(counts).map((e) => e.d));
    let cur = 0, d = new Date();
    const today = days.has(dayKey(d));
    if (!today) d = addDays(d, -1);                                // gisteren gespeeld? Reeks loopt nog.
    while (days.has(dayKey(d))) { cur++; d = addDays(d, -1); }
    let best = 0, run = 0, prev = null;
    [...days].sort().forEach((k) => {
      run = prev && dayKey(addDays(prev, 1)) === k ? run + 1 : 1;
      best = Math.max(best, run);
      prev = parseDay(k);
    });
    return { cur, best, today };
  }

  /* ---------- Prestaties ---------- */
  const B = (id, icon, nl, en, dnl, den, test) => ({ id, icon, name: { nl, en }, desc: { nl: dnl, en: den }, test });
  const solvedL = (L) => L.filter(counts);
  const BADGES = [
    B("first", "🧩", "Eerste puzzel", "First puzzle", "Los je eerste puzzel op.", "Solve your first puzzle.",
      (L) => solvedL(L).length >= 1),
    B("stars3", "⭐", "Drie sterren", "Three stars", "Haal drie sterren bij een puzzel.", "Get three stars on a puzzle.",
      (L) => L.some((e) => e.st === 3)),
    B("nohelp", "🧠", "Zonder hulp", "No help needed", "Los 5 puzzels op zonder hints.", "Solve 5 puzzles without hints.",
      (L) => solvedL(L).filter((e) => !e.h).length >= 5),
    B("fast", "⚡", "Bliksemsnel", "Lightning fast", "Los een puzzel op in minder dan de helft van de richttijd.", "Solve a puzzle in under half the target time.",
      (L) => L.some((e) => e.f)),
    B("streak3", "🔥", "Drie op rij", "Three in a row", "Speel 3 dagen achter elkaar.", "Play 3 days in a row.",
      (L, S) => S.best >= 3),
    B("streak7", "📅", "Hele week", "Full week", "Speel 7 dagen achter elkaar.", "Play 7 days in a row.",
      (L, S) => S.best >= 7),
    B("streak30", "🏅", "Maand vol", "Full month", "Speel 30 dagen achter elkaar.", "Play 30 days in a row.",
      (L, S) => S.best >= 30),
    B("week10", "💪", "Druk weekje", "Busy week", "Los 10 puzzels op in één week.", "Solve 10 puzzles in one week.",
      (L) => {
        const perWeek = {};
        return solvedL(L).some((e) => { const k = dayKey(monday(parseDay(e.d))); return (perWeek[k] = (perWeek[k] || 0) + 1) >= 10; });
      }),
    B("alltypes", "🌈", "Alleskunner", "All-rounder", "Los van elke puzzelsoort er één op.", "Solve one of every puzzle type.",
      (L) => { const s = new Set(solvedL(L).map((e) => e.ty)); return P.typeOrder.every((id) => s.has(id)); }),
    B("stars5", "🌟", "Sterrenregen", "Star shower", "Haal 5 keer drie sterren.", "Get three stars 5 times.",
      (L) => L.filter((e) => e.st === 3).length >= 5),
    B("total25", "🥉", "25 puzzels", "25 puzzles", "Los 25 puzzels op dit niveau op.", "Solve 25 puzzles at this level.",
      (L) => solvedL(L).length >= 25),
    B("total100", "🏆", "100 puzzels", "100 puzzles", "Los 100 puzzels op dit niveau op.", "Solve 100 puzzles at this level.",
      (L) => solvedL(L).length >= 100),
    B("early", "🐦", "Vroege vogel", "Early bird", "Los een puzzel op vóór 8 uur 's ochtends.", "Solve a puzzle before 8 in the morning.",
      (L) => solvedL(L).some((e) => e.hr < 8)),
    B("night", "🦉", "Nachtuil", "Night owl", "Los een puzzel op na 10 uur 's avonds.", "Solve a puzzle after 10 at night.",
      (L) => solvedL(L).some((e) => e.hr >= 22)),
  ];
  // Prestaties gelden per niveau: alleen de puzzels van dat niveau tellen (ook voor de reeks-prestaties).
  const earned = (log, lv) => {
    const L = log.filter((e) => e.lv === lv), S = streaks(L);
    return new Set(BADGES.filter((b) => b.test(L, S)).map((b) => b.id));
  };

  /* ---------- Vastleggen ---------- */
  function record({ type, level, sec, points, stars, hints, revealed, target }) {
    const log = load();
    const before = earned(log, level);
    const now = new Date();
    log.push({
      d: dayKey(now), hr: now.getHours(), ty: type, lv: level, s: Math.round(sec),
      p: revealed ? 0 : points, st: revealed ? 0 : stars, h: hints, f: !revealed && !hints && sec <= target / 2, r: !!revealed,
    });
    save(log);
    const after = earned(log, level);
    renderButton();
    badgeLevel = level;
    return { streak: streaks(log), newBadges: BADGES.filter((b) => after.has(b.id) && !before.has(b.id)) };
  }

  /* ---------- Knop in de kop ---------- */
  let btn = null;
  function renderButton() {
    if (!btn) return;
    const S = streaks(load());
    btn.innerHTML = "";
    const many = players().length > 1;
    if (many) btn.append(el("span", "pl", current().icon));
    if (S.cur > 0) {
      btn.append(el("span", "fl" + (S.today ? "" : " dim"), "🔥"), el("span", null, String(S.cur)));
      btn.title = t("statsDays", { n: S.cur }) + (S.today ? "" : " · " + t("statsPlayToday"));
    } else {
      if (!many) btn.innerHTML = CHART_ICON;
      btn.title = t("statsTitle");
    }
    if (many) btn.title = nameOf(current()) + " · " + btn.title;
    btn.setAttribute("aria-label", t("statsTitle") + (many ? " · " + nameOf(current()) : "") + (S.cur ? " · " + t("statsDays", { n: S.cur }) : ""));
  }
  const CHART_ICON = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 17h14M5 14V9M10 14V4M15 14v-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  /* ---------- Overzicht ---------- */
  const fmtDur = (sec) => {
    const m = Math.round(sec / 60);
    if (m < 60) return `${m} min`;
    return `${Math.floor(m / 60)} ${P.lang === "nl" ? "u" : "h"} ${m % 60} min`;
  };

  let dlg = null, weekOffset = 0, editing = null, badgeLevel = 0;
  function open() {
    weekOffset = 0; editing = null;
    if (!dlg) {
      dlg = el("dialog", "stats");
      dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
      document.body.append(dlg);
    }
    render();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }

  function tile(label, value, sub) {
    const d = el("div", "st-tile");
    d.append(el("span", "st-label", label), el("strong", null, value));
    if (sub) d.append(el("span", "st-sub", sub));
    return d;
  }

  function render() {
    const log = load(), S = streaks(log);
    const start = addDays(monday(new Date()), weekOffset * 7);
    const days = [...Array(7)].map((_, i) => addDays(start, i));
    const keys = new Set(days.map(dayKey));
    const week = log.filter((e) => keys.has(e.d));
    const wSolved = week.filter(counts);
    dlg.innerHTML = "";

    const head = el("div", "st-head");
    const x = el("button", "st-x", "✕");
    x.setAttribute("aria-label", t("close"));
    x.onclick = close;
    head.append(el("h2", null, editing ? t(editing.id ? "statsEditPlayer" : "statsNewPlayer") : t("statsTitle")), x);
    if (editing) { dlg.append(head, playerForm()); return; }

    // Weekkeuze
    const nav = el("div", "st-nav");
    const prev = el("button", "btn sm ghost", "‹"), next = el("button", "btn sm ghost", "›");
    prev.setAttribute("aria-label", t("statsPrev")); next.setAttribute("aria-label", t("statsNext"));
    prev.onclick = () => { weekOffset--; render(); };
    next.onclick = () => { weekOffset++; render(); };
    next.disabled = weekOffset >= 0;
    const fmt = (d) => d.toLocaleDateString(locale(), { day: "numeric", month: "short" });
    const range = `${fmt(days[0])} – ${fmt(days[6])}`;
    nav.append(prev, el("span", null, weekOffset === 0 ? `${t("statsWeek", { n: isoWeek(start) })} · ${t("statsThisWeek")}` : `${t("statsWeek", { n: isoWeek(start) })} · ${range}`), next);

    // Tegels
    const tiles = el("div", "st-tiles");
    tiles.append(
      tile(t("statsStreak"), S.cur === 1 ? t("statsDay1") : t("statsDaysShort", { n: S.cur }), t("statsBest", { n: S.best })),
      tile(t("statsPuzzles"), String(wSolved.length), weekOffset === 0 ? t("statsThisWeek") : range),
      tile(t("statsPoints"), String(wSolved.reduce((a, e) => a + e.p, 0)), weekOffset === 0 ? t("statsThisWeek") : range),
      tile(t("statsTime"), fmtDur(week.reduce((a, e) => a + e.s, 0)), weekOffset === 0 ? t("statsThisWeek") : range),
    );
    const hint = S.cur > 0 && !S.today && weekOffset === 0 ? el("p", "st-nudge", "🔥 " + t("statsPlayToday")) : null;

    // Staafjes per dag
    const bars = el("div", "st-bars");
    const per = days.map((d) => wSolved.filter((e) => e.d === dayKey(d)).length);
    const max = Math.max(3, ...per);
    const todayKey = dayKey(new Date());
    days.forEach((d, i) => {
      const col = el("div", "st-day" + (dayKey(d) === todayKey ? " today" : "") + (per[i] ? " on" : ""));
      const bar = el("div", "st-bar");
      bar.style.height = per[i] ? `${Math.max(12, (per[i] / max) * 100)}%` : "0";
      col.append(el("span", "st-n", per[i] ? String(per[i]) : ""), el("div", "st-track"), el("span", "st-dn", d.toLocaleDateString(locale(), { weekday: "short" }).replace(".", "")));
      col.querySelector(".st-track").append(bar);
      bars.append(col);
    });

    // Per soort
    const types = el("div", "st-sec");
    types.append(el("h3", null, t("statsPerType")));
    if (!wSolved.length) types.append(el("p", "st-empty", t("statsNone")));
    else {
      const ul = el("ul", "st-types");
      P.typeOrder.forEach((id) => {
        const es = wSolved.filter((e) => e.ty === id);
        if (!es.length) return;
        const best = Math.max(...es.map((e) => e.st));
        const li = el("li");
        li.append(el("span", "st-tn", P.L(P.types[id].label)), el("span", "st-tc", `${es.length}×`),
          el("span", "stars", "★".repeat(best) + "☆".repeat(3 - best)), el("span", "st-tp", `${es.reduce((a, e) => a + e.p, 0)} ${t("points")}`));
        ul.append(li);
      });
      types.append(ul);
    }

    // Prestaties, per niveau
    if (!badgeLevel) badgeLevel = current().level || 2;
    const got = earned(log, badgeLevel);
    const badges = el("div", "st-sec");
    const bh = el("h3", null, t("statsBadges"));
    bh.append(el("span", "st-count", t("statsEarned", { a: got.size, b: BADGES.length })));
    const lvBar = el("div", "st-blevels");
    P.LEVELS.forEach((lv) => {
      const n = lv.id === badgeLevel ? got.size : earned(log, lv.id).size;
      const b = el("button", "level" + (lv.id === badgeLevel ? " on" : ""));
      b.append(el("strong", null, P.L(lv.name)), el("span", null, `${n}/${BADGES.length}`));
      b.onclick = () => { badgeLevel = lv.id; render(); };
      lvBar.append(b);
    });
    const grid = el("div", "st-badges");
    BADGES.forEach((b) => {
      const d = el("div", "st-badge" + (got.has(b.id) ? " got" : ""));
      d.title = P.L(b.desc);
      d.append(el("span", "st-bi", b.icon), el("strong", null, P.L(b.name)), el("span", null, P.L(b.desc)));
      grid.append(d);
    });
    badges.append(bh, lvBar, grid);

    const foot = el("div", "st-foot");
    if (log.length) {
      const clr = el("button", "btn sm ghost", t("statsClear"));
      clr.onclick = () => { if (confirm(t("statsConfirmClear"))) { save([]); renderButton(); render(); } };
      foot.append(clr);
    }

    dlg.append(head, playerBar(), tiles);
    if (hint) dlg.append(hint);
    dlg.append(nav, bars, types, badges, foot);
  }

  /* ---------- Spelers kiezen en beheren ---------- */
  let onSwitch = null;
  function switchTo(id) {
    ls.set(CKEY, id);
    weekOffset = 0; badgeLevel = 0;
    renderButton();
    render();
    onSwitch && onSwitch(current());
  }

  function playerBar() {
    const bar = el("div", "st-players");
    const cur = current();
    players().forEach((p) => {
      const b = el("button", "st-chip" + (p.id === cur.id ? " on" : ""));
      b.append(el("span", "st-pi", p.icon), el("span", null, nameOf(p)));
      if (p.level) b.append(el("span", "st-lv", P.L(P.LEVELS[p.level - 1].name)));
      b.onclick = () => { if (p.id !== cur.id) switchTo(p.id); };
      bar.append(b);
    });
    const edit = el("button", "st-chip ghost", "✎ " + t("statsEdit"));
    edit.onclick = () => { editing = { ...cur }; render(); };
    const add = el("button", "st-chip ghost", "+ " + t("statsAddPlayer"));
    add.onclick = () => {
      const used = new Set(players().map((p) => p.icon));
      editing = { id: null, name: "", icon: ICONS.find((i) => !used.has(i)) || ICONS[0], level: cur.level || 2 };
      render();
    };
    bar.append(edit, add);
    return bar;
  }

  function playerForm() {
    const f = el("form", "st-form");
    const e = editing;
    const name = el("input");
    Object.assign(name, { type: "text", value: e.name, maxLength: 20, placeholder: e.id === "p0" ? t("statsMe") : "", autocomplete: "off" });
    const field = (label, ...kids) => { const d = el("div", "st-field"); d.append(el("label", null, label), ...kids); return d; };

    const icons = el("div", "st-icons");
    ICONS.forEach((ic) => {
      const b = el("button", "st-ic" + (ic === e.icon ? " on" : ""), ic);
      b.type = "button";
      b.onclick = () => { e.icon = ic; icons.querySelectorAll(".st-ic").forEach((x) => x.classList.toggle("on", x === b)); };
      icons.append(b);
    });

    const levels = el("div", "st-levels");
    P.LEVELS.forEach((lv) => {
      const b = el("button", "level" + (lv.id === e.level ? " on" : ""));
      b.type = "button";
      b.append(el("strong", null, P.L(lv.name)), el("span", null, P.L(lv.ages)));
      b.onclick = () => { e.level = lv.id; levels.querySelectorAll(".level").forEach((x) => x.classList.toggle("on", x === b)); };
      levels.append(b);
    });

    const btns = el("div", "st-formbtns");
    const ok = el("button", "btn primary", t("save"));
    const cancel = el("button", "btn ghost", t("cancel"));
    cancel.type = "button";
    cancel.onclick = () => { editing = null; render(); };
    btns.append(ok, cancel);
    const list = players();
    if (e.id && list.length > 1) {
      const rm = el("button", "btn ghost st-rm", t("statsRemove"));
      rm.type = "button";
      rm.onclick = () => {
        if (!confirm(t("statsConfirmRemove", { name: nameOf(e) }))) return;
        removeData(e.id);
        const rest = list.filter((p) => p.id !== e.id);
        savePlayers(rest);
        editing = null;
        switchTo(rest[0].id);
      };
      btns.append(rm);
    }

    f.onsubmit = (ev) => {
      ev.preventDefault();
      const p = { id: e.id, name: name.value.trim(), icon: e.icon, level: e.level || 0 };
      const all = players();
      if (!p.id) {
        if (!p.name) { name.focus(); return; }
        p.id = "p" + Date.now().toString(36);
        all.push(p);
      } else {
        const i = all.findIndex((x) => x.id === p.id);
        if (i >= 0) all[i] = p; else all.push(p);
      }
      savePlayers(all);
      editing = null;
      switchTo(p.id);
    };

    f.append(field(t("statsName"), name), field(t("statsPic"), icons), field(t("statsCategory"), levels), btns);
    setTimeout(() => { if (!e.id) name.focus(); }, 50);
    return f;
  }

  // Alle resultaten van één speler weg: geschiedenis en records.
  function removeData(id) {
    const suf = suffixOf(id);
    ls.del(KEY + suf);
    try {
      Object.keys(localStorage).forEach((k) => {
        if (!k.startsWith("puzzelmaker.best.")) return;
        const parts = k.split(".");              // puzzelmaker.best.type.level[.id]
        if (suf ? parts[4] === id : parts.length === 4) localStorage.removeItem(k);
      });
    } catch (e) {}
  }

  P.stats = {
    record, open, streaks: () => streaks(load()), BADGES,
    player: current,
    suffix: () => suffixOf(current().id),
    // Kiest de speler een ander niveau in de app, dan onthouden we dat als zijn/haar categorie.
    setLevel(level) {
      const all = players(), cur = current(), i = all.findIndex((p) => p.id === cur.id);
      if (i < 0 || all[i].level === level) return;
      all[i] = { ...all[i], level };
      savePlayers(all);
    },
    onSwitch(fn) { onSwitch = fn; },
    mountButton(b) { btn = b; b.onclick = open; renderButton(); },
    refresh() { renderButton(); if (dlg && dlg.open) render(); },
  };
})();
