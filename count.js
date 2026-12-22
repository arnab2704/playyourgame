// Play Your Game: anonymous play counts, for the private page at /admin/. The home page loads this, and nav.js loads
// it in every game. It tells /api/play: which game was opened, how many rounds started and finished, and how many
// seconds were really played. Nothing is sent when the browser asks not to be tracked (Do Not Track, Global Privacy
// Control), when the player has switched counting off on the privacy page (pyg-nocount), or when offline.
(function () {
  if (window.top !== window || window.PYG_COUNT) return;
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
  var dev = /iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(n.userAgent) || (/Macintosh/.test(n.userAgent) && n.maxTouchPoints > 1) ? 'tablet' : /Mobi|iPhone|Android/i.test(n.userAgent) ? 'phone' : 'computer';
  var app = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || n.standalone === true;
  var p = { open: isOpen ? 1 : 0, start: 0, finish: 0, play: 0, secs: 0 }, dead = false, live = false;
  function send(leaving) {
    if (dead || n.onLine === false) return;
    var body = { game: game, id: id, tab: tab, lang: (window.PYG && PYG.lang) || 'en', dev: dev, app: app ? 1 : 0, first: first ? 1 : 0, leave: leaving ? 1 : 0,
      open: p.open, start: p.start, finish: p.finish, play: p.play, secs: Math.round(p.secs) };
    p = { open: 0, start: 0, finish: 0, play: 0, secs: 0 }; first = false; live = !leaving; remember();
    fetch('/api/play', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (r.status === 503 || r.status === 404) dead = true; }).catch(function () {}); // no storage: stop asking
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
