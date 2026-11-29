/*
 * Puzzeltype "Geheimschrift": elke letter is vervangen door een getal.
 * Zelfde getal = zelfde letter. Kraak de code en lees de zin.
 *  Starter/Beginner: losse woorden met een plaatje of omschrijving als hulp.
 *  Gevorderd: korte zinnen, Tiener: spreekwoorden, Volwassen: lange spreekwoorden met weinig hulpletters.
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const CFG = [
    { words: 3, min: 3, max: 5, reveal: 0.5 },
    { words: 4, min: 3, max: 6, reveal: 0.35 },
    { sentences: 3, reveal: 0.3 },
    { sentences: 4, reveal: 0.2 },
    { sentences: 5, reveal: 0, fixed: 2 },
  ];

  // Zinnen per niveau. Engels: zin|Nederlandse betekenis (zichtbaar na het oplossen).
  const SENT = {
    nl: {
      3: `De walvis is het grootste dier op aarde.
Een spin heeft acht poten.
In de winter vriest het soms.
Mijn kat slaapt het liefst in de zon.
De maan draait om de aarde.
Een octopus heeft drie harten.
Bijen maken honing van nectar.
Pinguïns kunnen niet vliegen, maar wel zwemmen.
Een giraf slaapt maar een paar uur per nacht.
De zon is eigenlijk een ster.
Olifanten kunnen niet springen.
Een slak draagt zijn huisje op zijn rug.
Vandaag eten we pannenkoeken.
De trein vertrekt om acht uur.
Een regenboog heeft zeven kleuren.
Kikkers drinken water via hun huid.
Een uil kan zijn kop heel ver draaien.
Haaien hebben geen botten.
Amsterdam is de hoofdstad van Nederland.
De Eiffeltoren staat in Parijs.
Een paard kan staand slapen.
Mijn opa heeft een rode tractor.
Morgen gaan we naar het strand.
Een zebra heeft zwarte en witte strepen.
Wie wil er een ijsje?`,
      4: `Wie het eerst komt, het eerst maalt.
Oefening baart kunst.
Haastige spoed is zelden goed.
Na regen komt zonneschijn.
Beter laat dan nooit.
Wie niet waagt, die niet wint.
Een gewaarschuwd mens telt voor twee.
Wie a zegt, moet ook b zeggen.
Hoge bomen vangen veel wind.
Stille wateren hebben diepe gronden.
Je moet het ijzer smeden als het heet is.
Wie wat bewaart, heeft wat.
De appel valt niet ver van de boom.
Geen rook zonder vuur.
Eind goed, al goed.
Rome is niet in één dag gebouwd.
Twee weten meer dan één.
Ieder huisje heeft zijn kruisje.
Lachen is gezond.
Wie goed doet, goed ontmoet.
Kleine potjes hebben grote oren.
Als de kat van huis is, dansen de muizen op tafel.
Vele handen maken licht werk.
Een goed begin is het halve werk.
Alle begin is moeilijk.`,
      5: `Al draagt een aap een gouden ring, het is en blijft een lelijk ding.
Beter een vogel in de hand dan tien in de lucht.
Wie zijn billen brandt, moet op de blaren zitten.
De beste stuurlui staan aan wal.
Wie een kuil graaft voor een ander, valt er zelf in.
Men moet geen slapende honden wakker maken.
Beter een goede buur dan een verre vriend.
Met de hoed in de hand komt men door het ganse land.
Wie in een glazen huis woont, moet niet met stenen gooien.
Je moet de huid niet verkopen voordat de beer geschoten is.
Beter ten halve gekeerd dan ten hele gedwaald.
Spreken is zilver, zwijgen is goud.
De kost gaat voor de baat uit.
Wie het onderste uit de kan wil hebben, krijgt het lid op de neus.
Waar gehakt wordt, vallen spaanders.
Zoals het klokje thuis tikt, tikt het nergens.
Wie niet horen wil, moet maar voelen.
Een ezel stoot zich geen twee keer aan dezelfde steen.
Je moet niet over één nacht ijs gaan.
Zoals de waard is, vertrouwt hij zijn gasten.
Wat de boer niet kent, dat eet hij niet.
Je kunt beter hard lopen dan hard vallen.
Wie de schoen past, trekke hem aan.
Wat niet weet, wat niet deert.`,
    },
    en: {
      3: `My cat likes to sleep in the sun.|Mijn kat slaapt graag in de zon.
A spider has eight legs.|Een spin heeft acht poten.
The sun is a star.|De zon is een ster.
Bees make honey.|Bijen maken honing.
I like to read books.|Ik lees graag boeken.
It is cold in winter.|Het is koud in de winter.
The dog runs in the park.|De hond rent in het park.
We eat pancakes today.|Vandaag eten we pannenkoeken.
Fish live in water.|Vissen leven in water.
Penguins can swim but they cannot fly.|Pinguïns kunnen zwemmen, maar niet vliegen.
My brother has a red bike.|Mijn broer heeft een rode fiets.
The train leaves at eight.|De trein vertrekt om acht uur.
A rainbow has seven colours.|Een regenboog heeft zeven kleuren.
Elephants cannot jump.|Olifanten kunnen niet springen.
The moon goes around the earth.|De maan draait om de aarde.
Can you help me, please?|Kun je me helpen, alsjeblieft?
What time is it?|Hoe laat is het?
I have two sisters and a dog.|Ik heb twee zussen en een hond.
An octopus has three hearts.|Een octopus heeft drie harten.
Happy birthday to you!|Gefeliciteerd met je verjaardag!`,
      4: `Practice makes perfect.|Oefening baart kunst.
Better late than never.|Beter laat dan nooit.
The early bird catches the worm.|Wie vroeg is, heeft voordeel.
Every cloud has a silver lining.|Elk nadeel heeft zijn voordeel.
Where there is smoke, there is fire.|Geen rook zonder vuur.
Actions speak louder than words.|Daden zeggen meer dan woorden.
Two heads are better than one.|Twee weten meer dan één.
Rome was not built in a day.|Rome is niet in één dag gebouwd.
All is well that ends well.|Eind goed, al goed.
Look before you leap.|Bezint eer ge begint.
No pain, no gain.|Zonder moeite geen resultaat.
Time flies when you are having fun.|De tijd vliegt als je plezier hebt.
An apple a day keeps the doctor away.|Een appel per dag houdt de dokter weg.
When in Rome, do as the Romans do.|'s Lands wijs, 's lands eer.
Do not judge a book by its cover.|Beoordeel iets niet op het uiterlijk.
Honesty is the best policy.|Eerlijk duurt het langst.
The apple does not fall far from the tree.|De appel valt niet ver van de boom.
Birds of a feather flock together.|Soort zoekt soort.
Strike while the iron is hot.|Smeed het ijzer als het heet is.
A friend in need is a friend indeed.|In nood leer je je vrienden kennen.`,
      5: `A bird in the hand is worth two in the bush.|Beter één vogel in de hand dan tien in de lucht.
Do not count your chickens before they hatch.|Verkoop de huid niet voordat de beer geschoten is.
People who live in glass houses should not throw stones.|Wie in een glazen huis woont, moet niet met stenen gooien.
You cannot have your cake and eat it too.|Je kunt niet alles hebben.
Do not put all your eggs in one basket.|Zet niet alles op één kaart.
The pen is mightier than the sword.|De pen is machtiger dan het zwaard.
Let sleeping dogs lie.|Maak geen slapende honden wakker.
It is no use crying over spilt milk.|Gedane zaken nemen geen keer.
Too many cooks spoil the broth.|Te veel koks bederven de brij.
You can lead a horse to water, but you cannot make it drink.|Je kunt niemand dwingen.
Curiosity killed the cat.|Te nieuwsgierig zijn brengt je in de problemen.
The grass is always greener on the other side.|Het gras is altijd groener bij de buren.
Every dog has its day.|Iedereen krijgt ooit zijn kans.
Necessity is the mother of invention.|Nood maakt vindingrijk.
Knowledge is power.|Kennis is macht.
Fortune favours the bold.|Wie waagt, die wint.
Absence makes the heart grow fonder.|Afstand maakt de liefde sterker.
Many hands make light work.|Vele handen maken licht werk.
Still waters run deep.|Stille wateren hebben diepe gronden.
Beggars cannot be choosers.|Wie iets krijgt, mag niet kieskeurig zijn.`,
    },
  };

  const TX = {
    nl: {
      title: "Geheimschrift",
      rule: "Elk getal staat voor een letter. Zelfde getal = zelfde letter. Kraak de code!",
      how: "Tik op een vakje en kies een letter. Alle vakjes met hetzelfde getal vullen zich vanzelf.",
      used: "Die letter heeft al een ander getal.",
      meaning: "Betekenis",
      words: "woorden", letters: "letters",
      hintWrong: (n) => `Getal ${n} heeft nog de verkeerde letter. Haal die weg.`,
      hintWord: "In het gemarkeerde woord ontbreekt nog maar één letter. Welk woord kan het zijn? Druk nog eens op Hint voor de letter.",
      hintFreq: (n, k) => `Getal ${n} komt het vaakst voor (${k}×). De letters die in het Nederlands het meest voorkomen zijn E, N, A, T en I. Druk nog eens op Hint voor de letter.`,
      hintShort: (n) => `Kijk naar de korte woorden: daar is vaak maar weinig keus. Begin bij getal ${n}. Druk nog eens op Hint voor de letter.`,
      code: "Code",
    },
    en: {
      title: "Secret code",
      rule: "Each number stands for a letter. Same number = same letter. Crack the code!",
      how: "Tap a box and choose a letter. All boxes with the same number fill in by themselves.",
      used: "That letter already belongs to another number.",
      meaning: "Meaning",
      words: "words", letters: "letters",
      hintWrong: (n) => `Number ${n} still has the wrong letter. Clear it.`,
      hintWord: "The highlighted word is missing only one letter. Which word could it be? Press Hint again for the letter.",
      hintFreq: (n, k) => `Number ${n} appears most often (${k}×). The most common letters in English are E, T, A, O and I. Press Hint again for the letter.`,
      hintShort: (n) => `Look at the short words: they leave little choice. Start with number ${n}. Press Hint again for the letter.`,
      code: "Code",
    },
  };
  const X = () => TX[P.lang] || TX.nl;

  /* ---------------- Maken ---------------- */

  function pickText(cfg, level, rand) {
    if (cfg.words) {
      const pool = P.bank(level).filter((w) => w.answer.length >= cfg.min && w.answer.length <= cfg.max);
      const words = P.shuffle(pool.slice(), rand).slice(0, cfg.words);
      return { text: words.map((w) => w.answer).join(" "), clues: words.map((w) => w.clue), lines: true };
    }
    const lang = SENT[P.lang] ? P.lang : "nl";
    const list = SENT[lang][cfg.sentences].trim().split("\n");
    const [text, nl] = list[Math.floor(rand() * list.length)].split("|");
    return { text: text.trim(), meaning: nl ? nl.trim() : "" };
  }

  function generate(level, rand) {
    const cfg = CFG[level - 1];
    const src = pickText(cfg, level, rand);
    // Tekens: letters krijgen een getal; spaties en leestekens blijven staan.
    const words = src.text.trim().split(/\s+/).map((w) =>
      Array.from(w).map((ch) => {
        const n = P.normalize(ch);
        return n.length === 1 && ABC.includes(n) ? { ch: n } : n.length === 2 ? { ch: n } : { punct: ch };
      }).flatMap((x) => (x.ch && x.ch.length === 2 ? [{ ch: x.ch[0] }, { ch: x.ch[1] }] : [x]))
    );
    const code = {};
    P.shuffle([...Array(26).keys()].map((k) => k + 1), rand).forEach((num, k) => (code[ABC[k]] = num));
    const letters = [...new Set(words.flat().filter((x) => x.ch).map((x) => x.ch))];
    let givenCount = cfg.fixed != null ? cfg.fixed : Math.round(letters.length * cfg.reveal);
    givenCount = Math.min(letters.length - 1, Math.max(cfg.fixed != null ? cfg.fixed : 1, givenCount));
    const given = P.shuffle(letters.slice(), rand).slice(0, givenCount);
    return { level, cfg, words, code, letters, given, clues: src.clues, lines: !!src.lines, meaning: src.meaning || "" };
  }

  /* ---------------- Interactief ---------------- */

  function mount(root, pz, opts) {
    const X0 = X();
    const numOf = (ch) => pz.code[ch];
    const solution = {}; // getal → letter
    pz.letters.forEach((ch) => (solution[numOf(ch)] = ch));
    const givenNums = new Set(pz.given.map(numOf));
    const guess = {};
    pz.given.forEach((ch) => (guess[numOf(ch)] = ch));
    const wrong = new Set(), hintNums = new Set(), hintCells = new Set();
    let started = false, solved = false, pending = null;

    root.innerHTML = "";
    const wrap = el("div", "gs" + (pz.lines ? " lines" : ""));
    wrap.tabIndex = 0;
    const board = el("div", "gs-board");
    const cells = []; // {num, el, word}
    pz.words.forEach((w, wi) => {
      const line = el("div", "gs-line");
      if (pz.lines) {
        const clue = el("span", "gs-clue" + (/\p{Extended_Pictographic}/u.test(pz.clues[wi] || "") ? " emoji" : ""), pz.clues[wi] || "");
        line.append(clue);
      }
      const word = el("div", "gs-word");
      w.forEach((x) => {
        if (x.punct) { word.append(el("span", "gs-punct", x.punct)); return; }
        const num = numOf(x.ch);
        const d = el("div", "gs-cell" + (givenNums.has(num) ? " given" : ""));
        d.append(el("span", "gs-l"), el("span", "gs-n", num));
        const idx = cells.length;
        d.addEventListener("pointerdown", (e) => { e.preventDefault(); select(idx); wrap.focus({ preventScroll: true }); });
        cells.push({ num, el: d, word: wi });
        word.append(d);
      });
      line.append(word);
      board.append(line);
    });
    let sel = cells.findIndex((c) => !givenNums.has(c.num));

    const pad = P.keypad([
      [..."QWERTYUIOP"],
      [..."ASDFGHJKL"],
      [..."ZXCVBNM", { id: "back", label: "⌫", title: t("erase"), cls: "ghost", wide: true }],
    ], (id) => (id === "back" ? setLetter("") : setLetter(id)), "gs-pad");
    pad.classList.remove("no-print");
    const hint = P.hintBox();
    const meaning = el("p", "gs-meaning");
    meaning.hidden = true;
    const tools = el("div", "tools-slot");
    wrap.append(el("p", "gs-rule", X0.rule), board, meaning, pad, hint.el, el("p", "gs-how", X0.how), tools);
    root.append(wrap);

    function select(i) {
      if (i < 0 || i >= cells.length) return;
      sel = i;
      hintCells.clear(); hintNums.clear();
      render();
    }

    function nextOpen(from) {
      for (let k = 1; k <= cells.length; k++) {
        const j = (from + k) % cells.length;
        if (!guess[cells[j].num]) return j;
      }
      return from;
    }

    function setLetter(ch) {
      if (solved || sel < 0) return;
      const num = cells[sel].num;
      if (givenNums.has(num)) { if (ch) select(nextOpen(sel)); return; }
      if (!started) { started = true; opts.onStart && opts.onStart(); }
      pending = null; hint.clear(); hintCells.clear(); hintNums.clear();
      if (ch) {
        const owner = Object.keys(guess).find((k) => guess[k] === ch && +k !== num);
        if (owner && givenNums.has(+owner)) { opts.toast && opts.toast(X0.used); return; }
        if (owner) { delete guess[owner]; wrong.delete(+owner); }
        guess[num] = ch;
        wrong.delete(num);
        render();
        checkSolved();
        if (!solved) select(nextOpen(sel));
      } else {
        delete guess[num];
        wrong.delete(num);
        render();
      }
    }

    wrap.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); select(Math.min(cells.length - 1, sel + 1)); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); select(Math.max(0, sel - 1)); }
      else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); setLetter(""); }
      else if (/^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); setLetter(e.key.toUpperCase()); }
    });

    function render() {
      const selNum = sel >= 0 ? cells[sel].num : null;
      cells.forEach((c, i) => {
        c.el.querySelector(".gs-l").textContent = guess[c.num] || "";
        c.el.classList.toggle("sel", i === sel);
        c.el.classList.toggle("same", i !== sel && c.num === selNum);
        c.el.classList.toggle("wrong", wrong.has(c.num));
        c.el.classList.toggle("hint", hintCells.has(i) || hintNums.has(c.num));
      });
      const used = new Set(Object.values(guess));
      pad.querySelectorAll(".kp-key").forEach((b) => b.classList.toggle("used", used.has(b.textContent)));
    }

    function checkSolved() {
      if (solved) return;
      if (Object.keys(solution).every((k) => guess[k] === solution[k])) {
        solved = true;
        wrap.classList.add("solved");
        if (pz.meaning) { meaning.textContent = X0.meaning + ": " + pz.meaning; meaning.hidden = false; }
        opts.onSolved && opts.onSolved();
      }
    }

    function reveal(num) {
      const owner = Object.keys(guess).find((k) => guess[k] === solution[num] && +k !== num);
      if (owner) delete guess[owner];
      guess[num] = solution[num];
      wrong.delete(num);
    }

    /** Kies de volgende stap en leg uit waarom. */
    function explain() {
      const badNum = Object.keys(guess).map(Number).find((k) => guess[k] !== solution[k]);
      if (badNum) return { msg: X0.hintWrong(badNum), nums: [badNum], wrong: badNum };
      const open = Object.keys(solution).map(Number).filter((k) => !guess[k]);
      if (!open.length) return null;
      // Woord met nog maar één onbekend getal (en minstens 3 letters)?
      const byWord = {};
      cells.forEach((c, i) => (byWord[c.word] = byWord[c.word] || []).push(i));
      for (const idxs of Object.values(byWord)) {
        const unknown = [...new Set(idxs.map((i) => cells[i].num).filter((k) => !guess[k]))];
        if (unknown.length === 1 && idxs.length >= 3) return { msg: X0.hintWord, cells: idxs, num: unknown[0] };
      }
      // Kort woord (1–2 letters) met een onbekend getal.
      for (const idxs of Object.values(byWord)) {
        if (idxs.length > 2) continue;
        const k = idxs.map((i) => cells[i].num).find((n) => !guess[n]);
        if (k) return { msg: X0.hintShort(k), nums: [k], num: k };
      }
      // Anders: het getal dat het vaakst voorkomt.
      const freq = {};
      cells.forEach((c) => { if (!guess[c.num]) freq[c.num] = (freq[c.num] || 0) + 1; });
      const k = +Object.keys(freq).sort((a, b) => freq[b] - freq[a])[0];
      return { msg: X0.hintFreq(k, freq[k]), nums: [k], num: k };
    }

    render();

    const allCells = () => Object.keys(solution).map(Number);
    return {
      tools,
      actions: [
        { id: "check", label: t("check"), run() {
          let bad = 0;
          const before = wrong.size;
          Object.keys(guess).map(Number).forEach((k) => { if (guess[k] !== solution[k]) { wrong.add(k); bad++; } });
          render();
          if (wrong.size > before) opts.onHint && opts.onHint(wrong.size - before); // elke nieuw aangewezen fout kost punten, net als een hint
          return bad ? t("nWrong", { n: bad }) : allCells().some((k) => !guess[k]) ? t("soFarGood") : t("allGood");
        } },
        { id: "hint", label: t("hint"), run() {
          if (!started) { started = true; opts.onStart && opts.onStart(); }
          if (pending && guess[pending] !== solution[pending]) {
            reveal(pending);
            pending = null; hint.clear(); hintCells.clear(); hintNums.clear();
            opts.onHint && opts.onHint(1);
            render(); checkSolved();
            return;
          }
          const step = explain();
          if (!step) return;
          hintCells.clear(); hintNums.clear();
          (step.cells || []).forEach((i) => hintCells.add(i));
          (step.nums || []).forEach((k) => hintNums.add(k));
          if (step.wrong) wrong.add(step.wrong);
          pending = step.num || null;
          const first = cells.findIndex((c) => c.num === (step.num || step.wrong));
          if (first >= 0) sel = first;
          hint.show(step.msg);
          opts.onHint && opts.onHint(1);
          render();
        } },
        { id: "all", label: t("solution"), confirm: t("confirmAll"), run() {
          opts.onRevealAll && opts.onRevealAll();
          allCells().forEach((k) => (guess[k] = solution[k]));
          wrong.clear();
          render(); checkSolved();
        } },
        { id: "clear", label: t("clear"), confirm: t("confirmClear"), ghost: true, run() {
          Object.keys(guess).forEach((k) => { if (!givenNums.has(+k)) delete guess[k]; });
          wrong.clear(); pending = null; hint.clear(); hintCells.clear(); hintNums.clear();
          render();
        } },
      ],
      setHelp(on) { wrap.classList.toggle("noclue", !on); },
    };
  }

  /* ---------------- Print ---------------- */

  function printBoard(pz, full, help) {
    const board = el("div", "gs-board print" + (pz.lines ? " lines" : "") + (help ? "" : " noclue"));
    const givenNums = new Set(pz.given.map((ch) => pz.code[ch]));
    pz.words.forEach((w, wi) => {
      const line = el("div", "gs-line");
      if (pz.lines) line.append(el("span", "gs-clue", pz.clues[wi] || ""));
      const word = el("div", "gs-word");
      w.forEach((x) => {
        if (x.punct) return word.append(el("span", "gs-punct", x.punct));
        const num = pz.code[x.ch];
        const d = el("div", "gs-cell" + (givenNums.has(num) ? " given" : ""));
        d.append(el("span", "gs-l", full || givenNums.has(num) ? x.ch : ""), el("span", "gs-n", num));
        word.append(d);
      });
      line.append(word);
      board.append(line);
    });
    return board;
  }

  function renderPrint(root, pz, opts) {
    root.innerHTML = "";
    const page = el("div", "print-page");
    page.append(P.printHeader(X().title, opts.subtitle, true), el("p", "prule", X().rule), printBoard(pz, false, opts.help));
    // Hulptabel: getallen om de letters bij te schrijven.
    const nums = [...new Set(pz.words.flat().filter((x) => x.ch).map((x) => pz.code[x.ch]))].sort((a, b) => a - b);
    const table = el("div", "gs-table");
    nums.forEach((k) => {
      const ch = pz.given.find((c) => pz.code[c] === k);
      const d = el("div", "gs-cell" + (ch ? " given" : ""));
      d.append(el("span", "gs-l", ch || ""), el("span", "gs-n", k));
      table.append(d);
    });
    page.append(el("h3", "gs-th", X().code), table, el("p", "prule gs-abc", ABC.split("").join(" ")));
    root.append(page);
    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle), printBoard(pz, true, true));
      if (pz.meaning) p2.append(el("p", "prule", X().meaning + ": " + pz.meaning));
      root.append(p2);
    }
  }

  P.register({
    id: "geheim",
    label: { nl: "Geheimschrift", en: "Secret code" },
    targets: [120, 240, 360, 540, 900],
    hasHelp: (level) => level <= 2,
    helpLabel: { nl: "Hulp (plaatje of omschrijving)", en: "Help (picture or clue)" },
    defaultHelp: (level) => level <= 2,
    create({ level, seed }) {
      return Object.assign(generate(level, P.rng(seed)), { seed });
    },
    summary: (pz) => pz.lines ? `${pz.words.length} ${X().words}` : `${pz.letters.length} ${X().letters}`,
    mount(root, pz, opts) {
      const ctrl = mount(root, pz, opts);
      ctrl.setHelp(opts.help);
      return ctrl;
    },
    renderPrint,
  });
})();
