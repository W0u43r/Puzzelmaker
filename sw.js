/*
 * Service worker: maakt de app offline bruikbaar.
 * Netwerk eerst (zodat aanpassingen meteen zichtbaar zijn), cache als terugval.
 */
const CACHE = "puzzelmaker-v18";
const FILES = [
  "./", "index.html", "manifest.json", "css/style.css", "css/themes.css",
  "js/core.js", "js/stats.js", "js/app.js", "js/data/woorden-nl.js", "js/data/woorden-nl-extra.js", "js/data/woorden-nl-extra-3.js", "js/data/woorden-nl-extra-4.js", "js/data/woorden-nl-extra-5.js", "js/data/woorden-nl-extra-6.js", "js/data/woorden-nl-extra-7.js", "js/data/words-en.js", "js/data/words-en-extra.js",
  "js/puzzles/kruiswoord/generator.js", "js/puzzles/kruiswoord/view.js", "js/puzzles/kruiswoord/kruiswoord.js",
  "js/puzzles/woordzoeker/woordzoeker.js", "js/puzzles/sudoku/sudoku.js", "js/puzzles/rekenen/rekenen.js", "js/puzzles/speurpuzzel/speurpuzzel.js",
  "js/puzzles/geheimschrift/geheimschrift.js", "js/puzzles/woordladder/woordladder.js", "js/puzzles/nonogram/nonogram.js",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
