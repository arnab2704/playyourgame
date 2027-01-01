// Play Your Game: anonymous play counts, for the private page at /admin/. The home page loads this, and nav.js loads
// it in every game. It tells /api/play: which game was opened, how many rounds started and finished, and how many
// seconds were really played. Nothing is sent when the browser asks not to be tracked (Do Not Track, Global Privacy
// Control) or when the player has switched counting off on the privacy page (pyg-nocount). Offline, each message
// waits on this device (pyg-count-q, with the time it was made) and goes when the internet is back, so the server
// counts it on the day it was played. Messages more than 7 days old are dropped by the server.
(function () {
  if (window.top !== window && !window.PYG_TURNED || window.PYG_COUNT) return;
  var n = navigator, off = n.globalPrivacyControl === true || n.doNotTrack === '1' || window.doNotTrack === '1';
  try { off = off || localStorage.getItem('pyg-nocount') === '1'; } catch (e) { off = true; } // no storage: every page would look like a new visitor
  window.PYG_COUNT = { on: !off }; if (off) return;
  var BEAT = 60, IDLE = 120e3, REOPEN = 30 * 60e3; // seconds between messages; no touch for this long is not playing; a reload within this time is the same visit
  var PLAY = { play: 1, race: 1, ride: 1, vs: 1 }, END = { results: 1, result: 1, over: 1, mresult: 1 },
    MENU = { title: 1, menu: 1, map: 1, levels: 1, tracks: 1, select: 1, setup: 1, city: 1, shop: 1, prep: 1, brief: 1, kosh: 1 };
  var game = location.pathname.replace(/^\/(hi|bn|or|ta|te|kn)(?=\/)/, '').split('/').filter(Boolean)[0] || 'home'; if (game === 'index.html') game = 'home'; // /hi/ek-tappa/ counts as Ek Tappa
  function rid() { var a = new Uint8Array(12); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  var id, first = false;
  try { id = localStorage.getItem('pyg-vid'); if (!/^[0-9a-f]{24}$/.test(id || '')) { id = rid(); first = true; localStorage.setItem('pyg-vid', id); if (localStorage.getItem('pyg-vid') !== id) return; } } catch (e) { return; }
  var tab = rid(); // a fresh number for this page, so "playing now" never needs the visitor's own one
  var visits = {}; try { visits = JSON.parse(sessionStorage.getItem('pyg-open')) || {}; } catch (e) {}
  var v = visits[game], isOpen = !(v && Date.now() - v.t < REOPEN), played = !isOpen && v.p;
  function remember() { visits[game] = { t: Date.now(), p: played ? 1 : 0 }; try { sessionStorage.setItem('pyg-open', JSON.stringify(visits)); } catch (e) {} }
  var dev = /iPad|Tablet|PlayBook|Silk|^(?!.*Mobile).*Android/i.test(n.userAgent) || (/Macintosh/.test(n.userAgent) && n.maxTouchPoints > 1) ? 'tablet' : /Mobi|iPhone|Android/i.test(n.userAgent) ? 'phone' : 'computer';
  // where this visit came from, for the whole visit: a ?from= on the link, the app whose browser this is, or the page before
  function source() {
    var k = 'pyg-src', q = (/[?&](?:from|utm_source)=([a-z]+)/i.exec(location.search) || [])[1], ua = n.userAgent, r = '';
    q = { ig: 'instagram', instagram: 'instagram', fb: 'facebook', facebook: 'facebook', wa: 'whatsapp', whatsapp: 'whatsapp', share: 'share' }[(q || '').toLowerCase()];
    if (!q) try { var was = sessionStorage.getItem(k); if (was) return was; } catch (e) {}
    try { r = document.referrer; r = r && new URL(r).host !== location.host ? r : ''; } catch (e) { r = ''; }
    q = q || (/Instagram/i.test(ua) ? 'instagram' : /FBAN|FBAV|FB_IAB/i.test(ua) ? 'facebook' : /WhatsApp/i.test(ua) ? 'whatsapp' : /instagram\.com/i.test(r) ? 'instagram' : /facebook\.com|fb\.me|com\.facebook/i.test(r) || /[?&]fbclid=/.test(location.search) ? 'facebook'
      : /whatsapp/i.test(r) ? 'whatsapp' : /\/\/([a-z]+\.)?(google|bing|duckduckgo|yahoo|ecosia|yandex)\.|googlequicksearchbox/i.test(r) ? 'search' : r ? 'other' : 'direct');
    try { sessionStorage.setItem(k, q); } catch (e) {} return q;
  }
  var src = source();
  var app = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || n.standalone === true;
  var p = { open: isOpen ? 1 : 0, start: 0, finish: 0, play: 0, secs: 0 }, dead = false, live = false;
  // ---- messages that could not go yet ----
  var QK = 'pyg-count-q', QMAX = 300, LOCK = 'pyg-count-q-lock';
  function qload() { try { var q = JSON.parse(localStorage.getItem(QK)); return Array.isArray(q) ? q : []; } catch (e) { return []; } }
  function qsave(q) { try { if (q.length) localStorage.setItem(QK, JSON.stringify(q.slice(-QMAX))); else localStorage.removeItem(QK); } catch (e) {} }
  function later(body) { if (dead) return; body.at = body.at || Date.now(); var q = qload(); q.push(body); qsave(q); }
  // 'ok' (counted or refused for good), 'keep' (try again later)
  function post(body) {
    return fetch('/api/play', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (r.status === 503 || r.status === 404) { dead = true; qsave([]); return 'ok'; } return r.status >= 500 || r.status === 429 ? 'keep' : 'ok'; },
        function () { return 'keep'; });
  }
  function flush() {
    if (dead || n.onLine === false) return;
    var q = qload().filter(function (b) { return b && Date.now() - b.at < 7 * 864e5; }); if (!q.length) return qsave([]);
    try { var l = Number(localStorage.getItem(LOCK) || 0); if (Date.now() - l < 30e3) return; localStorage.setItem(LOCK, String(Date.now())); } catch (e) { return; } // one tab at a time
    qsave([]);
    var left = [], i = 0;
    (function next() {
      if (i >= q.length || dead) { if (left.length) qsave(left.concat(qload())); try { localStorage.removeItem(LOCK); } catch (e) {} return; }
      var b = q[i++]; post(b).then(function (r) { if (r === 'keep') left.push(b); next(); });
    })();
  }
  addEventListener('online', function () { setTimeout(flush, 1500); });
  setTimeout(flush, 3000);

  function send(leaving) {
    if (dead) return;
    var body = { game: game, id: id, tab: tab, lang: (window.PYG && PYG.lang) || 'en', dev: dev, src: src, app: app ? 1 : 0, first: first ? 1 : 0, leave: leaving ? 1 : 0,
      open: p.open, start: p.start, finish: p.finish, play: p.play, secs: Math.round(p.secs) };
    p = { open: 0, start: 0, finish: 0, play: 0, secs: 0 }; first = false; live = !leaving; remember();
    if (n.onLine === false) return later(body);
    post(body).then(function (r) { if (r === 'keep') later(body); }); // no storage on the server (503): stop asking
  }
  if (isOpen || first) send(false);
  if (game === 'home') return;

  // ---- rounds and time ----
  var touched = Date.now(), last = Date.now(), beat = 0, was = null, round = false;
  ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'touchmove'].forEach(function (t) { addEventListener(t, function () { touched = Date.now(); }, { capture: true, passive: true }); });
  function finish() { if (round) { round = false; p.finish++; } }
  addEventListener('pyg:level', finish);
  setInterval(function () {
    var now = Date.now(), dt = Math.min(2, (now - last) / 1000), g = window.game, s = g && g.scene; last = now;
    if (s !== was) {
      if (PLAY[s]) { if (!round && !PLAY[was]) { round = true; p.start++; if (!played) { played = true; p.play = 1; } } }
      else if (END[s]) finish();
      else if (MENU[s]) round = false; // left without finishing
      was = s;
    }
    if (document.hidden || now - touched > IDLE) return;
    p.secs += dt; beat += dt;
    if (beat >= BEAT || (!live && beat >= 5) || p.play) { beat = 0; send(false); }
  }, 250);
  function leave() { if (live || p.secs >= 1 || p.start || p.finish) { beat = 0; send(true); } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) leave(); });
  addEventListener('pagehide', leave);
})();
