/*
 * Puzzeltype "Speurpuzzel": een detectivepuzzel op een plattegrond.
 * - Het rooster is verdeeld in kamers met meubels.
 * - In elke rij en elke kolom staat precies één persoon (of het "slachtoffer": taart, diamant…).
 * - Op een plant, kast of tafel kan niemand staan; op een stoel of bed wel.
 * - Met de aanwijzingen zet je iedereen op de juiste plek.
 * - De dader is de enige die samen met het slachtoffer in een kamer was.
 * Elke puzzel heeft precies één oplossing (gecontroleerd met een oplosser).
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;

  /* ---------------- Inhoud ---------------- */

  const OBJ = {
    stoel: { emoji: "🪑", free: true },
    bed:   { emoji: "🛏️", free: true },
    plant: { emoji: "🪴" },
    kast:  { emoji: "🗄️" },
    tafel: { emoji: "🍽️" },
  };
  const BLOCKED = ["plant", "kast", "tafel"], FREE = ["stoel", "bed"];
  const ROOMS = ["keuken", "woonkamer", "slaapkamer", "badkamer", "bibliotheek", "tuin", "hal", "zolder"];
  const HUES = [28, 210, 120, 330, 268, 48, 180, 0];

  const TXT = {
    nl: {
      rooms: { keuken: "keuken", woonkamer: "woonkamer", slaapkamer: "slaapkamer", badkamer: "badkamer",
               bibliotheek: "bibliotheek", tuin: "tuin", hal: "hal", zolder: "zolder" },
      obj: { stoel: "stoel", bed: "bed", plant: "plant", kast: "kast", tafel: "tafel" },
      names: ["Anna", "Bram", "Chris", "Daan", "Eva", "Fleur", "Gijs"],
    },
    en: {
      rooms: { keuken: "kitchen", woonkamer: "living room", slaapkamer: "bedroom", badkamer: "bathroom",
               bibliotheek: "library", tuin: "garden", hal: "hall", zolder: "attic" },
      obj: { stoel: "chair", bed: "bed", plant: "plant", kast: "cupboard", tafel: "table" },
      names: ["Alice", "Ben", "Chloe", "Dan", "Emma", "Finn", "Grace"],
    },
  };

  const STORY = {
    cake: {
      icon: "🎂",
      nl: { title: "Wie heeft de taart opgegeten?", victim: "De taart", verb: "stond", culprit: "snoepdief",
            intro: "Op het feest is de taart verdwenen! Zet iedereen op de goede plek. Wie was er alleen met de taart in een kamer?",
            rule: "De snoepdief is de enige die samen met de taart in een kamer was." },
      en: { title: "Who ate the cake?", victim: "The cake", verb: "was", culprit: "cake thief",
            intro: "The cake has vanished from the party! Put everyone in the right place. Who was alone in a room with the cake?",
            rule: "The cake thief is the only person who was in a room with the cake." },
    },
    diamond: {
      icon: "💎",
      nl: { title: "Wie heeft de diamant gestolen?", victim: "De diamant", verb: "lag", culprit: "dief",
            intro: "De kostbare diamant is weg! Ontdek waar iedereen was en wie er alleen bij de diamant was.",
            rule: "De dief is de enige die samen met de diamant in een kamer was." },
      en: { title: "Who stole the diamond?", victim: "The diamond", verb: "was", culprit: "thief",
            intro: "The precious diamond is gone! Work out where everyone was and who was alone with the diamond.",
            rule: "The thief is the only person who was in a room with the diamond." },
    },
    murder: {
      icon: "💀",
      nl: { title: "Moord in het landhuis", victim: "Het slachtoffer", verb: "lag", culprit: "dader",
            intro: "In het landhuis is een lichaam gevonden. Reconstrueer waar iedereen was en ontmasker de dader.",
            rule: "De dader is de enige die samen met het slachtoffer in een kamer was." },
      en: { title: "Murder at the manor", victim: "The victim", verb: "was", culprit: "murderer",
            intro: "A body has been found in the manor. Reconstruct where everyone was and unmask the murderer.",
            rule: "The murderer is the only person who was in a room with the victim." },
    },
  };

  // Per niveau: roostergrootte, aantal kamers, verhaal, soorten aanwijzingen en moeilijkheid.
  const CFG = [
    { n: 4, rooms: 3, story: "cake",    types: ["room", "on", "next", "edge"],                each: true },
    { n: 4, rooms: 4, story: "cake",    types: ["room", "on", "next", "edge"],                each: true },
    { n: 5, rooms: 5, story: "diamond", types: ["room", "notRoom", "on", "next", "edge"] },
    { n: 6, rooms: 6, story: "murder",  types: ["room", "notRoom", "on", "next", "edge", "alone"], minimize: true },
    { n: 7, rooms: 7, story: "murder",  types: ["room", "notRoom", "on", "next", "edge", "alone"], minimize: true, weak: true },
  ];

  const L = () => TXT[P.lang] || TXT.nl;
  const S = (pz) => STORY[pz.cfg.story][P.lang] || STORY[pz.cfg.story].nl;
  const isBlocked = (o) => !!o && !OBJ[o].free;

  /* ---------------- Generator ---------------- */

  function neighbours(i, n) {
    const r = (i / n) | 0, c = i % n, out = [];
    if (r > 0) out.push(i - n);
    if (r < n - 1) out.push(i + n);
    if (c > 0) out.push(i - 1);
    if (c < n - 1) out.push(i + 1);
    return out;
  }

  /** Verdeel het rooster in k aaneengesloten kamers (groeien vanuit willekeurige zaadjes). */
  function makeRooms(n, k, rand) {
    const room = Array(n * n).fill(-1), size = Array(k).fill(1);
    P.shuffle([...Array(n * n).keys()], rand).slice(0, k).forEach((s, i) => (room[s] = i));
    let left = n * n - k;
    while (left > 0) {
      // Laat de kleinste kamer die nog kan groeien eerst groeien → evenwichtiger kamers.
      const order = [...Array(k).keys()].sort((a, b) => size[a] - size[b] + (rand() - 0.5));
      let grown = false;
      for (const rm of order) {
        const edge = [];
        for (let i = 0; i < n * n; i++) if (room[i] === rm) neighbours(i, n).forEach((j) => room[j] === -1 && edge.push(j));
        if (!edge.length) continue;
        room[edge[Math.floor(rand() * edge.length)]] = rm;
        size[rm]++; left--; grown = true;
        break;
      }
      if (!grown) return null;
    }
    return size.every((s) => s >= 2) ? room : null;
  }

  function holds(cl, i, pz) {
    const n = pz.n, r = (i / n) | 0, c = i % n;
    switch (cl.t) {
      case "room": return pz.rooms[i] === cl.a;
      case "notRoom": return pz.rooms[i] !== cl.a;
      case "on": return pz.obj[i] === cl.a;
      case "next": return neighbours(i, n).some((j) => pz.obj[j] === cl.a);
      case "edge": return cl.a === "top" ? r === 0 : cl.a === "bottom" ? r === n - 1 : cl.a === "left" ? c === 0 : c === n - 1;
      case "row": return r === cl.a;
      case "col": return c === cl.a;
      default: return true; // "alone" wordt aan het eind gecontroleerd
    }
  }

  /** Per persoon de vakjes die nog kunnen volgens zijn eigen aanwijzingen. */
  function candidates(pz, clues) {
    const n = pz.n;
    // Per aanwijzing één keer uitrekenen welke vakjes kloppen (snel bij herhaald tellen).
    const cache = pz._masks || (pz._masks = new WeakMap());
    const maskOf = (c) => {
      let m = cache.get(c);
      if (!m) { m = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) m[i] = holds(c, i, pz) ? 1 : 0; cache.set(c, m); }
      return m;
    };
    const cand = [];
    for (let p = 0; p < n; p++) {
      const masks = clues.filter((c) => c.p === p && c.t !== "alone").map(maskOf);
      cand[p] = [];
      for (let i = 0; i < n * n; i++) {
        if (isBlocked(pz.obj[i])) continue;
        let ok = true;
        for (const m of masks) if (!m[i]) { ok = false; break; }
        if (ok) cand[p].push(i);
      }
    }
    return cand;
  }

  /** Snelle schatting van hoeveel ruimte er nog is (som van log-aantallen kandidaten). */
  function looseness(pz, clues) {
    return candidates(pz, clues).reduce((s, c) => s + Math.log(c.length + 1e-9), 0);
  }

  /** Aantal oplossingen (tot `cap`) voor deze aanwijzingen. */
  function countSolutions(pz, clues, cap) {
    const n = pz.n;
    const cand = candidates(pz, clues);
    const order = [...Array(n).keys()].sort((a, b) => cand[a].length - cand[b].length);
    const alone = clues.filter((c) => c.t === "alone").map((c) => c.p);
    const usedR = Array(n).fill(false), usedC = Array(n).fill(false), at = Array(n);
    let count = 0;
    (function rec(k) {
      if (k === n) {
        for (const p of alone) for (let q = 0; q < n; q++) if (q !== p && pz.rooms[at[q]] === pz.rooms[at[p]]) return false;
        return ++count >= cap;
      }
      const p = order[k];
      for (const i of cand[p]) {
        const r = (i / n) | 0, c = i % n;
        if (usedR[r] || usedC[c]) continue;
        usedR[r] = usedC[c] = true; at[p] = i;
        if (rec(k + 1)) return true;
        usedR[r] = usedC[c] = false;
      }
      return false;
    })(0);
    return count;
  }

  function cluePool(pz, cfg) {
    const n = pz.n, victim = n - 1, pool = [];
    const want = (ty) => cfg.types.includes(ty);
    for (let p = 0; p < n; p++) {
      const i = pz.sol.cells[p], r = (i / n) | 0, c = i % n;
      if (want("room")) pool.push({ t: "room", p, a: pz.rooms[i] });
      if (want("notRoom")) for (let rm = 0; rm < pz.roomNames.length; rm++) if (rm !== pz.rooms[i]) pool.push({ t: "notRoom", p, a: rm });
      if (want("on") && pz.obj[i]) pool.push({ t: "on", p, a: pz.obj[i] });
      if (want("next")) [...new Set(neighbours(i, n).map((j) => pz.obj[j]).filter(Boolean))].forEach((o) => pool.push({ t: "next", p, a: o }));
      if (want("edge")) {
        if (r === 0) pool.push({ t: "edge", p, a: "top" });
        if (r === n - 1) pool.push({ t: "edge", p, a: "bottom" });
        if (c === 0) pool.push({ t: "edge", p, a: "left" });
        if (c === n - 1) pool.push({ t: "edge", p, a: "right" });
      }
      if (want("alone") && p !== victim) {
        const shared = pz.sol.cells.some((j, q) => q !== p && pz.rooms[j] === pz.rooms[i]);
        if (!shared) pool.push({ t: "alone", p });
      }
    }
    return pool;
  }

  function makeClues(pz, cfg, rand) {
    const CAP = 400; // boven dit aantal oplossingen kiezen we op een snelle schatting
    const pool = P.shuffle(cluePool(pz, cfg), rand);
    const clues = [];
    let cnt = countSolutions(pz, clues, CAP);
    let guard = 0;
    while (cnt > 1) {
      if (++guard > 60) return null;
      if (!pool.length) {
        // Vangnet: geen gewone aanwijzing helpt meer → geef van een twijfelgeval de rij of kolom.
        const p = Math.floor(rand() * pz.n), i = pz.sol.cells[p];
        const extra = rand() < 0.5 ? { t: "row", p, a: (i / pz.n) | 0 } : { t: "col", p, a: i % pz.n };
        if (!clues.some((c) => c.t === extra.t && c.p === p)) { clues.push(extra); cnt = countSolutions(pz, clues, CAP); }
        continue;
      }
      // Probeer een handvol aanwijzingen en kies er een die het aantal mogelijkheden verkleint.
      const tries = [];
      const coarse = cnt >= CAP;
      const base = coarse ? looseness(pz, clues) : 0;
      for (let k = 0; k < Math.min(8, pool.length); k++) {
        const next = [...clues, pool[k]];
        // Veel oplossingen: vergelijk op schatting (hoeveel ruimte valt weg). Weinig: exact tellen.
        tries.push(coarse ? { k, c: looseness(pz, next) - base + CAP, coarse } : { k, c: countSolutions(pz, next, cnt) });
      }
      const useful = tries.filter((x) => x.c < cnt);
      if (!useful.length) { pool.splice(0, Math.min(8, pool.length)); continue; }
      let pick;
      if (cfg.weak) {
        // Moeilijk: liever een zwakke aanwijzing (niet de sterkste), dat geeft meer puzzelwerk.
        useful.sort((a, b) => b.c - a.c);
        pick = useful[Math.floor(rand() * Math.min(3, useful.length))];
      } else {
        useful.sort((a, b) => a.c - b.c);
        pick = useful[0];
      }
      clues.push(pool[pick.k]);
      pool.splice(pick.k, 1);
      cnt = countSolutions(pz, clues, CAP);
    }
    if (cfg.minimize) {
      // Overbodige aanwijzingen weghalen: elke aanwijzing is dan echt nodig.
      for (const c of P.shuffle(clues.slice(), rand)) {
        const rest = clues.filter((x) => x !== c);
        if (countSolutions(pz, rest, 2) === 1) clues.splice(clues.indexOf(c), 1);
      }
    }
    if (cfg.each) {
      // Makkelijk: iedereen krijgt minstens één aanwijzing.
      for (let p = 0; p < pz.n; p++) if (!clues.some((c) => c.p === p)) clues.push({ t: "room", p, a: pz.rooms[pz.sol.cells[p]] });
    }
    return clues;
  }

  function generate(cfg, rand) {
    const n = cfg.n;
    for (let attempt = 0; attempt < 60; attempt++) {
      const rooms = makeRooms(n, cfg.rooms, rand);
      if (!rooms) continue;
      const obj = Array(n * n).fill(null);
      for (let i = 0; i < n * n; i++) {
        const x = rand();
        if (x < 0.16) obj[i] = BLOCKED[Math.floor(rand() * BLOCKED.length)];
        else if (x < 0.34) obj[i] = FREE[Math.floor(rand() * FREE.length)];
      }
      // Oplossing: één persoon per rij en kolom, niet op een geblokkeerd vakje,
      // en precies één verdachte samen met het slachtoffer (laatste persoon) in een kamer.
      let sol = null;
      for (let k = 0; k < 200 && !sol; k++) {
        const cells = P.shuffle([...Array(n).keys()], rand).map((c, r) => r * n + c);
        if (cells.some((i) => isBlocked(obj[i]))) continue;
        P.shuffle(cells, rand);
        const vRoom = rooms[cells[n - 1]];
        const withVictim = cells.slice(0, n - 1).map((i, p) => (rooms[i] === vRoom ? p : -1)).filter((p) => p >= 0);
        if (withVictim.length !== 1) continue;
        sol = { cells, culprit: withVictim[0] };
      }
      if (!sol) continue;
      const roomNames = P.shuffle(ROOMS.slice(), rand).slice(0, cfg.rooms);
      const pz = { n, rooms, obj, roomNames, sol, cfg };
      const clues = makeClues(pz, cfg, rand);
      if (!clues) continue;
      // "Niet in de keuken" is overbodig als al bekend is in welke kamer iemand was.
      for (let k = clues.length - 1; k >= 0; k--) {
        const c = clues[k];
        if (c.t === "notRoom" && clues.some((x) => x.t === "room" && x.p === c.p)) clues.splice(k, 1);
      }
      clues.sort((a, b) => a.p - b.p);
      pz.clues = clues;
      return pz;
    }
    throw new Error("Geen speurpuzzel gevonden");
  }

  /* ---------------- Tekst ---------------- */

  const personName = (pz, p) => (p === pz.n - 1 ? S(pz).victim : L().names[p]);
  const roomName = (pz, rm) => L().rooms[pz.roomNames[rm]];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function clueText(pz, cl) {
    const nm = personName(pz, cl.p), victim = cl.p === pz.n - 1, o = (k) => L().obj[k];
    const edgeNl = { top: "in de bovenste rij", bottom: "in de onderste rij", left: "in de linkerkolom", right: "in de rechterkolom" };
    const edgeEn = { top: "in the top row", bottom: "in the bottom row", left: "in the left column", right: "in the right column" };
    if (P.lang === "en") {
      switch (cl.t) {
        case "room": return `${nm} was in the ${roomName(pz, cl.a)}.`;
        case "notRoom": return `${nm} was not in the ${roomName(pz, cl.a)}.`;
        case "on": return victim ? `${nm} was on the ${o(cl.a)}.` : cl.a === "bed" ? `${nm} was lying in bed.` : `${nm} was sitting on a chair.`;
        case "next": return `${nm} was next to a ${o(cl.a)}.`;
        case "edge": return `${nm} was ${edgeEn[cl.a]}.`;
        case "alone": return `${nm} was alone in a room.`;
        case "row": return `${nm} was in row ${cl.a + 1} (counting from the top).`;
        case "col": return `${nm} was in column ${cl.a + 1} (counting from the left).`;
      }
    }
    const verb = victim ? S(pz).verb : "was";
    switch (cl.t) {
      case "room": return `${nm} ${verb} in de ${roomName(pz, cl.a)}.`;
      case "notRoom": return `${nm} ${verb} niet in de ${roomName(pz, cl.a)}.`;
      case "on": return victim ? `${nm} ${verb} op ${cl.a === "bed" ? "het bed" : "een stoel"}.` : cl.a === "bed" ? `${nm} lag in bed.` : `${nm} zat op een stoel.`;
      case "next": return `${nm} ${victim ? verb : "stond"} naast een ${o(cl.a)}.`;
      case "edge": return `${nm} ${verb} ${edgeNl[cl.a]}.`;
      case "alone": return `${nm} was helemaal alleen in een kamer.`;
      case "row": return `${nm} ${verb} in rij ${cl.a + 1} (van boven geteld).`;
      case "col": return `${nm} ${verb} in kolom ${cl.a + 1} (van links geteld).`;
    }
    return "";
  }

  /* ---------------- Bord (scherm én print) ---------------- */

  function token(pz, p) {
    if (p === pz.n - 1) return el("span", "sp-token victim", STORY[pz.cfg.story].icon);
    const tk = el("span", "sp-token", L().names[p][0]);
    tk.style.setProperty("--h", (p * 360) / (pz.n - 1) + 15);
    return tk;
  }

  function buildBoard(pz, cls) {
    const n = pz.n;
    const g = el("div", "sp-grid " + (cls || ""));
    g.style.setProperty("--n", n);
    const labelled = new Set();
    const cells = [];
    for (let i = 0; i < n * n; i++) {
      const r = (i / n) | 0, c = i % n, rm = pz.rooms[i];
      const d = el("div", "sp-cell");
      d.style.setProperty("--hue", HUES[pz.roomNames.length > 0 ? ROOMS.indexOf(pz.roomNames[rm]) : 0]);
      if (c < n - 1 && pz.rooms[i + 1] !== rm) d.classList.add("br");
      if (r < n - 1 && pz.rooms[i + n] !== rm) d.classList.add("bb");
      if (!labelled.has(rm)) { labelled.add(rm); d.append(el("span", "sp-room", cap(roomName(pz, rm)))); }
      if (pz.obj[i]) d.append(el("span", "sp-obj" + (isBlocked(pz.obj[i]) ? " blocked" : ""), OBJ[pz.obj[i]].emoji));
      d.append(el("span", "sp-slot"));
      g.append(d);
      cells.push(d);
    }
    return { g, cells };
  }

  function suspectList(pz, onPick) {
    const ul = el("ul", "sp-list");
    const items = [];
    for (let p = 0; p < pz.n; p++) {
      const li = el("li");
      const head = el("div", "sp-head");
      head.append(token(pz, p), el("strong", null, personName(pz, p)));
      li.append(head);
      const mine = pz.clues.filter((c) => c.p === p);
      const ol = el("ul", "sp-clues");
      mine.forEach((c) => ol.append(el("li", null, clueText(pz, c))));
      if (!mine.length) ol.append(el("li", "none", P.lang === "en" ? "No clue." : "Geen aanwijzing."));
      li.append(ol);
      if (onPick) li.addEventListener("click", () => onPick(p));
      ul.append(li);
      items.push(li);
    }
    return { ul, items };
  }

  function rules(pz) {
    return [t("spRule1"), t("spRule2"), S(pz).rule];
  }

  /* ---------------- Interactief ---------------- */

  function mount(root, pz, opts) {
    const n = pz.n, victim = n - 1;
    const place = Array(n).fill(-1);
    const marks = new Set(), wrong = new Set();
    let sel = 0, started = false, solved = false;

    root.innerHTML = "";
    const wrap = el("div", "sp");
    const board = el("div", "sp-board");
    const story = el("div", "sp-story");
    story.append(el("h2", null, STORY[pz.cfg.story].icon + " " + S(pz).title), el("p", null, S(pz).intro));
    const { g, cells } = buildBoard(pz);
    const tools = el("div", "tools-slot");
    board.append(story, g, tools);

    const side = el("div", "sp-side");
    side.append(el("h3", null, t("spSuspects")));
    const { ul, items } = suspectList(pz, (p) => { sel = sel === p ? null : p; render(); });
    side.append(ul);
    const accuse = el("div", "sp-accuse");
    side.append(accuse);
    const rulesBox = el("div", "sp-rules");
    rules(pz).forEach((r) => rulesBox.append(el("p", null, r)));
    rulesBox.append(el("p", null, t("spHow")));
    side.append(rulesBox);

    wrap.append(board, side);
    root.append(wrap);

    function start() { if (!started) { started = true; opts.onStart && opts.onStart(); } }
    const toast = (msg) => opts.toast && opts.toast(msg);

    cells.forEach((d, i) => d.addEventListener("click", () => {
      if (solved) return;
      const occupant = place.indexOf(i);
      if (sel !== null) {
        if (isBlocked(pz.obj[i])) { flash(d); return; }
        start();
        if (occupant >= 0 && occupant !== sel) place[occupant] = -1;
        place[sel] = i;
        marks.delete(i);
        wrong.delete(sel);
        // Daarna automatisch de volgende die nog geen plek heeft.
        const next = place.findIndex((c) => c < 0);
        sel = next >= 0 ? next : null;
      } else if (occupant >= 0) {
        place[occupant] = -1;
        sel = occupant;
      } else if (!isBlocked(pz.obj[i])) {
        marks.has(i) ? marks.delete(i) : marks.add(i);
      }
      render();
    }));

    function flash(d) { d.classList.remove("nope"); void d.offsetWidth; d.classList.add("nope"); }

    function conflicts() {
      const bad = new Set();
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
        if (place[a] < 0 || place[b] < 0) continue;
        if (((place[a] / n) | 0) === ((place[b] / n) | 0) || place[a] % n === place[b] % n) { bad.add(a); bad.add(b); }
      }
      return bad;
    }

    function render() {
      const bad = conflicts();
      cells.forEach((d, i) => {
        const slot = d.querySelector(".sp-slot");
        slot.innerHTML = "";
        const p = place.indexOf(i);
        d.classList.toggle("has-token", p >= 0);
        if (p >= 0) {
          const tk = token(pz, p);
          if (bad.has(p)) tk.classList.add("conflict");
          if (wrong.has(p)) tk.classList.add("wrong");
          slot.append(tk);
        } else if (marks.has(i)) slot.append(el("span", "sp-mark", "✗"));
        d.classList.toggle("target", sel !== null && !isBlocked(pz.obj[i]));
      });
      items.forEach((li, p) => {
        li.classList.toggle("on", sel === p);
        li.classList.toggle("placed", place[p] >= 0);
      });
      renderAccuse();
    }

    function renderAccuse() {
      accuse.innerHTML = "";
      if (solved) {
        accuse.append(el("p", "sp-verdict", t("spVerdict", { name: L().names[pz.sol.culprit], who: S(pz).culprit })));
        return;
      }
      if (place.some((c) => c < 0)) return;
      accuse.append(el("h3", null, t("spWho", { who: S(pz).culprit })));
      const row = el("div", "sp-accuse-row");
      for (let p = 0; p < victim; p++) {
        const b = el("button", "btn sm");
        b.append(token(pz, p), " " + L().names[p]);
        b.onclick = () => accuseP(p);
        row.append(b);
      }
      accuse.append(row);
    }

    const allRight = () => place.every((c, p) => c === pz.sol.cells[p]);

    function accuseP(p) {
      if (!allRight()) return toast(t("spNotYet"));
      if (p !== pz.sol.culprit) { opts.onHint && opts.onHint(1); return toast(t("spWrongSuspect")); }
      finish();
    }

    function finish() {
      solved = true;
      wrap.classList.add("solved");
      sel = null;
      render();
      opts.onSolved && opts.onSolved();
    }

    render();

    return {
      tools,
      actions: [
        { id: "check", label: t("check"), run() {
          let bad = 0;
          place.forEach((c, p) => { if (c >= 0 && c !== pz.sol.cells[p]) { wrong.add(p); bad++; } });
          render();
          return bad ? t("nWrong", { n: bad }) : place.includes(-1) ? t("soFarGood") : t("allGood");
        } },
        { id: "hint", label: t("hint"), run() {
          let p = sel !== null && place[sel] !== pz.sol.cells[sel] ? sel : place.findIndex((c, q) => c !== pz.sol.cells[q]);
          if (p < 0) return t("spWho", { who: S(pz).culprit });
          const target = pz.sol.cells[p];
          const other = place.indexOf(target);
          if (other >= 0 && other !== p) place[other] = -1;
          place[p] = target;
          wrong.delete(p);
          start();
          opts.onHint && opts.onHint(2);
          sel = place.findIndex((c) => c < 0);
          if (sel < 0) sel = null;
          render();
        } },
        { id: "all", label: t("solution"), confirm: t("confirmAll"), run() {
          opts.onRevealAll && opts.onRevealAll();
          pz.sol.cells.forEach((c, p) => (place[p] = c));
          wrong.clear();
          finish();
        } },
        { id: "clear", label: t("clear"), confirm: t("confirmClear"), ghost: true, run() {
          place.fill(-1); marks.clear(); wrong.clear(); sel = 0; render();
        } },
      ],
    };
  }

  /* ---------------- Print ---------------- */

  function renderPrint(root, pz, opts) {
    root.innerHTML = "";
    const page = el("div", "print-page");
    page.append(P.printHeader(STORY[pz.cfg.story].icon + " " + S(pz).title, opts.subtitle, true));
    page.append(el("p", "prule", S(pz).intro));
    const wrap = el("div", "sp-print");
    wrap.append(buildBoard(pz, "print").g);
    const side = el("div");
    side.append(suspectList(pz).ul);
    wrap.append(side);
    page.append(wrap);
    rules(pz).forEach((r) => page.append(el("p", "prule", r)));
    page.append(el("p", "sp-answer", cap(S(pz).culprit) + ": ____________________"));
    root.append(page);

    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle));
      const { g, cells } = buildBoard(pz, "print small");
      pz.sol.cells.forEach((c, p) => cells[c].querySelector(".sp-slot").append(token(pz, p)));
      p2.append(g, el("p", "sp-answer", t("spVerdict", { name: L().names[pz.sol.culprit], who: S(pz).culprit })));
      root.append(p2);
    }
  }

  P.register({
    id: "speur",
    label: { nl: "Speurpuzzel", en: "Detective" },
    targets: [120, 240, 420, 720, 1080],
    create({ level, seed }) {
      const cfg = CFG[level - 1];
      return Object.assign(generate(cfg, P.rng(seed)), { seed });
    },
    summary: (pz) => `${pz.n}×${pz.n} · ${pz.cfg.rooms} ${P.lang === "en" ? "rooms" : "kamers"}`,
    mount,
    renderPrint,
  });

  // Voor tests
  P.speur = { countSolutions };
})();
