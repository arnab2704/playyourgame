// Offline support. Pages and scripts: network first (always fresh when online), saved copy when offline.
// Images: saved copy first. A game is saved the first time it is opened; the hub is saved on install.
// Adding a game: add its folder's files to SHELL below only if it should work offline before its first play.
const CACHE = 'pyg-v61';
const SHELL = ['./', 'index.html', 'privacy.html', 'lang.js', 'lang/hi/common.js', 'lang/bn/common.js', 'lang/or/common.js', 'lang/ta/common.js', 'lang/te/common.js', 'lang/kn/common.js', 'manifest.webmanifest', 'img/play-your-game-logo.svg', 'img/pyg-mark.svg', 'fonts/baloo2-latin.woff2', 'fonts/manrope-latin.woff2', 'fonts/dmmono-400-latin.woff2', 'fonts/dmmono-500-latin.woff2', 'img/icon-192.png', 'img/icon-512.png', 'img/tuktuk-dash.jpg', 'img/last-light.jpg', 'img/rangoli-drop.jpg', 'img/gully-rumble.jpg', 'img/mohalla-match.jpg', 'img/striker-saga.jpg', 'img/ludo-quest.jpg', 'img/drone-rush.jpg', 'img/murga-jhapat.jpg', 'img/lakshya.jpg', 'img/mela-darts.jpg', 'img/gulel.jpg', 'img/kanche.jpg', 'img/chhota-chef.jpg', 'img/gudiya-ghar.jpg', 'img/gudiya-ki-shaadi.jpg', 'img/gyaan-yatra.jpg', 'img/jyoti-daud.jpg', 'img/chhupan-chhupai.jpg', 'img/chhalaang.jpg', 'img/baoli.jpg', 'img/bokaata.jpg', 'img/scooter-safar.jpg', 'img/garma-garam.jpg', 'img/navratna.jpg'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || /^\/(api|admin)\//.test(url.pathname)) return; // reviews, counts and the admin page always come live
  const save = res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
  if (req.destination === 'image') {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(save)));
    return;
  }
  e.respondWith(fetch(req).then(save).catch(() => caches.match(req).then(hit => hit || caches.match('index.html'))));
});
