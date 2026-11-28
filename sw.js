/*
 * Service worker: maakt de app offline bruikbaar.
 * Netwerk eerst (zodat aanpassingen meteen zichtbaar zijn), cache als terugval.
 */
const CACHE = "puzzelmaker-v1";
const FILES = [
  "./", "index.html", "manifest.json", "css/style.css",
  "js/core.js", "js/app.js", "js/data/woorden-nl.js", "js/data/words-en.js",
  "js/puzzles/kruiswoord/generator.js", "js/puzzles/kruiswoord/view.js", "js/puzzles/kruiswoord/kruiswoord.js",
  "js/puzzles/woordzoeker/woordzoeker.js", "js/puzzles/sudoku/sudoku.js", "js/puzzles/rekenen/rekenen.js",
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
