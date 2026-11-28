/* Puzzeltype "Kruiswoord": instellingen per niveau + koppeling generator/weergave. */
(function () {
  const P = window.Puzzel, t = P.t;

  // Per niveau (1–5): woordlengte, aantal woorden, maximale roostermaat.
  const CFG = [
    { min: 3, max: 5,  count: 6,  maxSize: 9,  emoji: true, lowercase: true, help: true },
    { min: 3, max: 6,  count: 8,  maxSize: 11, speak: true },
    { min: 4, max: 10, count: 11, maxSize: 13 },
    { min: 5, max: 12, count: 14, maxSize: 15 },
    { min: 3, max: 12, count: 18, maxSize: 17 },
  ];

  P.register({
    id: "kruiswoord",
    label: { nl: "Kruiswoord", en: "Crossword" },
    hasHelp: true,
    defaultHelp: (level) => !!CFG[level - 1].help,
    hasTranslate: true,                         // Engelse versie: Nederlandse vertaling tonen
    defaultTranslate: (level) => level <= 3,
    targets: [180, 300, 480, 720, 900],
    create({ level, seed }) {
      const cfg = CFG[level - 1];
      const entries = P.bank(level).filter((e) => e.answer.length >= cfg.min && e.answer.length <= cfg.max);
      const puzzle = P.kruiswoord.generate(entries, { count: cfg.count, maxSize: cfg.maxSize, attempts: 40 }, P.rng(seed));
      return Object.assign(puzzle, { cfg, seed });
    },
    summary: (p) => p.words.length + " " + t("words"),
    mount(root, puzzle, opts) {
      const c = puzzle.cfg;
      return P.kruiswoord.mount(root, puzzle, { emoji: c.emoji, lowercase: c.lowercase, speak: c.speak, ...opts });
    },
    renderPrint(root, puzzle, opts) {
      const c = puzzle.cfg;
      P.kruiswoord.renderPrint(root, puzzle, { title: t("crosswordTitle"), emoji: c.emoji, lowercase: c.lowercase, ...opts });
    },
  });
})();
