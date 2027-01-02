// Offline support. Pages and scripts: network first (always fresh when online), saved copy when offline.
// Images: saved copy first, refreshed in the background once each time this worker starts.
// The hub (SHELL) is saved on install in CACHE, which a new version replaces. Each game is saved the first
// time it is opened, in RUN, which outlives versions, so an update never takes a game's offline play away.
// A page never saved, opened offline, gets offline.html, which lists the games this device has saved.
// Adding a game: add its folder's files to SHELL below only if it should work offline before its first play.
const CACHE = 'pyg-v88';
const SHELL = ['./', 'index.html', 'privacy.html', 'offline.html', 'feedback.js', 'sync.js', 'install.js', 'count.js', 'nav.js', 'turn.js', 'analytics.js', 'lang.js', 'lang/hi/common.js', 'lang/bn/common.js', 'lang/or/common.js', 'lang/ta/common.js', 'lang/te/common.js', 'lang/kn/common.js', 'manifest.webmanifest', 'img/play-your-game-logo.svg', 'img/pyg-mark.svg', 'fonts/baloo2-latin.woff2', 'fonts/manrope-latin.woff2', 'fonts/dmmono-400-latin.woff2', 'fonts/dmmono-500-latin.woff2', 'img/icon-192.png', 'img/icon-512.png', 'img/rambaan.jpg', 'img/vallam-kali.jpg', 'img/mausam.jpg', 'img/maut-ka-kuan.jpg', 'img/ghat-chadhai.jpg', 'img/tuktuk-dash.jpg', 'img/last-light.jpg', 'img/rangoli-drop.jpg', 'img/gully-rumble.jpg', 'img/mohalla-match.jpg', 'img/striker-saga.jpg', 'img/ludo-quest.jpg', 'img/drone-rush.jpg', 'img/murga-jhapat.jpg', 'img/lakshya.jpg', 'img/mela-darts.jpg', 'img/gulel.jpg', 'img/kanche.jpg', 'img/chhota-chef.jpg', 'img/gudiya-ghar.jpg', 'img/gudiya-ki-shaadi.jpg', 'img/gyaan-yatra.jpg', 'img/jyoti-daud.jpg', 'img/chhupan-chhupai.jpg', 'img/chhalaang.jpg', 'img/baoli.jpg', 'img/bokaata.jpg', 'img/scooter-safar.jpg', 'img/garma-garam.jpg', 'img/navratna.jpg', 'img/ek-tappa.jpg', 'img/barf-ladai.jpg', 'img/hariyali.jpg', 'img/sarpat.jpg', 'img/shatranj.jpg', 'img/nahar.jpg'];

const RUN = 'pyg-run';

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== RUN).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const checked = new Set(); // pictures refreshed since this worker started
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || /^\/(api|admin)\//.test(url.pathname)) return; // reviews, counts and the admin page always come live
  const ahead = /prefetch/i.test(req.headers.get('Sec-Purpose') || req.headers.get('Purpose') || ''); // a page fetched ahead is not a game opened
  const save = res => { if (res.ok && !ahead) { const copy = res.clone(); caches.open(RUN).then(c => c.put(req, copy)); } return res; };
  const saved = opts => caches.open(CACHE).then(c => c.match(req, opts)).then(hit => hit || caches.match(req, opts)); // this version's hub first
  if (req.destination === 'image') {
    e.respondWith(saved().then(hit => {
      if (!hit) return fetch(req).then(save);
      if (!checked.has(url.pathname)) { checked.add(url.pathname); e.waitUntil(fetch(req).then(save).catch(() => {})); }
      return hit;
    }));
    return;
  }
  // offline: the saved copy; a page never saved gets the offline page (the home page for the hub itself)
  const nav = req.mode === 'navigate', home = /^\/(index\.html)?$/.test(url.pathname);
  e.respondWith(fetch(req).then(save).catch(() => saved({ ignoreSearch: nav }).then(hit => hit
    || (nav ? caches.match(home ? 'index.html' : 'offline.html') : Response.error()))));
});
