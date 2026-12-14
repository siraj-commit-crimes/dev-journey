// Offline support: the app shell and menu are cached (network first, so prices stay fresh);
// dish photos (rest.thrubits.com) and Google Fonts use stale-while-revalidate from a runtime cache.
const CACHE = "foodbae-v2";
const RUNTIME = "foodbae-media-v1";
const SHELL = ["./", "index.html", "styles.css", "app.js", "data/menu.json", "data/menu-ar.json", "data/promo.json", "img/hero-dish.webp", "img/hero-burger.webp", "img/icon-192.png"];
const MEDIA_MAX = 160; // keep the photo cache bounded
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== RUNTIME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
async function trim(cache) { const keys = await cache.keys(); for (let k = 0; k < keys.length - MEDIA_MAX; k++) await cache.delete(keys[k]); }
function staleWhileRevalidate(e) {
  return caches.open(RUNTIME).then(async (c) => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then((r) => { if (r && (r.ok || r.type === "opaque")) { c.put(e.request, r.clone()).then(() => trim(c)); } return r; }).catch(() => hit);
    if (hit) { e.waitUntil(net.then(() => {}, () => {})); return hit; }
    return net;
  });
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.origin === location.origin) {
    // network first for our own files (fresh prices), cache as fallback
    e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
  } else if (u.hostname === "rest.thrubits.com" && /\/uploads\//.test(u.pathname)) {
    e.respondWith(staleWhileRevalidate(e)); // dish photos
  } else if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {
    e.respondWith(staleWhileRevalidate(e));
  }
});
