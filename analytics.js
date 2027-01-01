// Play Your Game: anonymous product-usage events, to learn which games people start, finish and come back to.
//
// ─── Where to add the analytics provider ────────────────────────────────────────────────────────────────
// Nothing is loaded or sent until PROVIDER below is filled in. Pick ONE:
//   Plausible (no cookies; recommended):  PROVIDER = { name: 'plausible', domain: 'playyourgame.online' }
//   Google Analytics 4:                   PROVIDER = { name: 'ga4', id: 'G-XXXXXXXXXX' }   (the Measurement ID from
//                                         GA4 → Admin → Data streams → your web stream)
// Optional for Plausible: src, if you host its script elsewhere (default https://plausible.io/js/script.manual.js).
// GA4 runs with consent defaults set to "denied" (no analytics or advertising cookies), Google signals and ad
// personalisation off. Then bump CACHE in sw.js and deploy.
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────
//
// What is sent: an event name from EVENTS and only the properties in KEYS (game, level or mode, device type,
// the page, a result word). Never names, emails, typed text, exact location or the visitor's id. Nothing is
// sent when the browser asks not to be tracked (Do Not Track, Global Privacy Control) or the player switched
// counting off on the privacy page. Every call is wrapped so that analytics can never break or slow a game.
//
// Use from any page:  PYGA.track('game_share', { game_id: 'ludo-quest' })
// Pages can call PYGA.track before this file has loaded if they first create the stub
//   window.PYGA = window.PYGA || { q: [], track: function (n, p) { this.q.push([n, p]); } };
// For testing: add ?pyg-debug to the address (or localStorage 'pyg-analytics-debug' = '1') to see each event in
// the console; PYGA.log holds the last 50 events either way.
(function () {
  var PROVIDER = { name: '' }; // ← fill in as described above; '' means off

  if (window.top !== window && !window.PYG_TURNED) return; // not inside test frames
  var stub = window.PYGA && window.PYGA.q ? window.PYGA : null;
  if (window.PYGA && !stub) return; // already loaded
  var EVENTS = { page_view: 1, game_page_view: 1, game_start: 1, game_complete: 1, game_restart: 1, game_pause: 1, game_share: 1,
    game_recommendation_click: 1, returning_player: 1, pwa_install_prompt_shown: 1, pwa_install_accepted: 1, pwa_install_dismissed: 1 };
  var KEYS = ['game_id', 'game_title', 'game_category', 'level_or_mode', 'device_type', 'source_page', 'result'];
  var n = navigator, off = false;
  try { off = n.globalPrivacyControl === true || n.doNotTrack === '1' || window.doNotTrack === '1' || localStorage.getItem('pyg-nocount') === '1'; } catch (e) { off = true; }
  var debug = /[?&]pyg-debug\b/.test(location.search); try { debug = debug || localStorage.getItem('pyg-analytics-debug') === '1'; } catch (e) {}
  var log = [];

  var ua = n.userAgent || '';
  var device = /iPad|Tablet|PlayBook|Silk|^(?!.*Mobile).*Android/i.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'phone' : 'computer';
  function pageOf(path) { var p = String(path || '').replace(/^\/(hi|bn|or|ta|te|kn)(?=\/)/, '').split('/').filter(Boolean)[0] || 'home'; return p === 'index.html' ? 'home' : p.replace(/\.html$/, ''); }
  var page = pageOf(location.pathname);
  // where this visit came from: another page of the site, another site, or nowhere (typed, app icon, bookmark)
  var from = 'direct';
  try { if (document.referrer) { var r = new URL(document.referrer); from = r.host === location.host ? pageOf(r.pathname) : 'external'; } } catch (e) {}
  if (/[?&]source=pwa\b/.test(location.search) || matchMedia('(display-mode: standalone)').matches) from = from === 'direct' ? 'app' : from;

  // only the allowed keys, as short plain words
  function clean(p) {
    var o = {}; if (!p || typeof p !== 'object') return o;
    KEYS.forEach(function (k) {
      var v = p[k]; if (v == null || v === '') return;
      v = String(v).replace(/[^A-Za-z0-9 _:.\/+\-]/g, '').trim().slice(0, 60); if (v) o[k] = v;
    });
    return o;
  }
  var ctx = clean(window.PYGA_PAGE); // a game page names its game here before loading this file (nav.js)

  // ---- provider ----
  function loadScript(src, attrs) { var s = document.createElement('script'); s.async = true; s.src = src; for (var k in attrs || {}) s.setAttribute(k, attrs[k]); document.head.appendChild(s); return s; }
  function startProvider() {
    if (off || !PROVIDER || !PROVIDER.name) return false;
    try {
      if (PROVIDER.name === 'ga4' && /^G-[A-Z0-9]{4,}$/.test(PROVIDER.id || '')) {
        window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { dataLayer.push(arguments); };
        gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
        gtag('js', new Date());
        // the address without its query string, and the referring site without its path, so nothing typed into a link travels
        var ref = ''; try { ref = document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch (e) {}
        gtag('config', PROVIDER.id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: location.origin + location.pathname, page_referrer: ref });
        loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(PROVIDER.id));
        return true;
      }
      if (PROVIDER.name === 'plausible' && PROVIDER.domain) {
        window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
        loadScript(PROVIDER.src || 'https://plausible.io/js/script.manual.js', { 'data-domain': PROVIDER.domain });
        return true;
      }
    } catch (e) {}
    return false;
  }
  function deliver(name, props) {
    try {
      if (PROVIDER.name === 'ga4') gtag('event', name, props);
      else if (PROVIDER.name === 'plausible') {
        if (name === 'page_view') plausible('pageview', { props: props }); else plausible(name, { props: props });
      }
    } catch (e) {}
  }
  var on = startProvider();

  function track(name, props) {
    try {
      if (!EVENTS[name]) return;
      // views say where the visitor came from; every other event, the page it happened on
      var p = { device_type: device, source_page: name === 'page_view' || name === 'game_page_view' ? from : page }, c = clean(props), k;
      for (k in ctx) p[k] = ctx[k];
      for (k in c) p[k] = c[k];
      log.push({ event: name, props: p, at: Date.now(), sent: on }); if (log.length > 50) log.shift();
      if (debug) console.info('[analytics]', name, p, on ? '' : '(not sent: ' + (off ? 'tracking switched off' : 'no provider set') + ')');
      if (on) deliver(name, p);
    } catch (e) {}
  }
  window.PYGA = { track: track, log: log, enabled: on, page: page, from: from };

  // ---- events every page sends ----
  track('page_view');
  // a player back on a later day (the last day seen stays on this device only)
  try {
    var today = new Date().toISOString().slice(0, 10), seen = localStorage.getItem('pyg-seen');
    if (seen && seen !== today) track('returning_player');
    if (seen !== today) localStorage.setItem('pyg-seen', today);
  } catch (e) {}
  // shares made with the phone's share sheet, from a game or a page
  try {
    if (n.share && !n.share.pygWrapped) {
      var share = n.share.bind(n), w = function (d) { track('game_share', { result: 'share_sheet' }); return share(d); };
      w.pygWrapped = true; n.share = w;
    }
  } catch (e) {}
  if (stub) stub.q.forEach(function (a) { track(a[0], a[1]); });
})();
