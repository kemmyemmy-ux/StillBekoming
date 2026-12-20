/* Offline support: keeps a copy of the app on the device so it opens without internet.
   Bump VERSION whenever app files change so devices pick up the new version. */
const VERSION = "sb-202612201426";
const FILES = [
  "./", "index.html", "css/app.css",
  "js/curriculum.js", "js/words.js", "js/store.js", "js/sound.js", "js/printables.js", "js/qr.js", "js/play.js", "js/app.js",
  "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES).then(() =>
    // Sprout's voice clips too, so they play offline. Missing clips are fine.
    fetch("voice/index.json").then((r) => (r.ok ? r.json() : [])).then((ids) => Promise.all(ids.map((id) => c.add("voice/" + id + ".mp3").catch(() => {})))).catch(() => {})
  )).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// App files: try the network first so updates show up, fall back to the saved copy offline.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.status === 200) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match("index.html")))
  );
});
