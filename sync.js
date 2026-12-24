// Play Your Game: game progress shared between a player's own devices, with no account (the server end is api/sync.js).
// Turning sync on makes a private code on this device; typing it (or opening the link it makes) on another device
// links the two. Each game already saves its progress in this browser's storage under its own name
// ('scootersafar.v1', 'ludo-quest-progress', ...): this file sends the entries that changed and brings back the
// ones another device changed, so no game needs to know about it.
// Stays on each device: the site's own entries (pyg-*: language, play-count number, queues), and graphics settings (*.detail).
// Removing an entry is never sent, so clearing one device never clears the others.
// When the entry for the game on screen changes from another device, the page reloads once so the game reads it,
// unless a round is being played; then a note offers the reload.
// nav.js (every game) and the home page load this at start when sync is on or a #sync= link was opened,
// and on demand from their "Sync progress" buttons: PYGSync.open().
(function () {
  if (window.PYGSync) return;
  var ST = 'pyg-sync', LOCK = 'pyg-sync-lock', BACKUP = 'pyg-sync-backup', MAX = 65536, ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var SITE = 'https://playyourgame.online';
  function synced(k) { return !!k && k.charAt(0) !== '#' && !/^pyg-(?!recent$|reviews$)/.test(k) && !/(^|[.\-_])detail$/i.test(k); }
  function load() { try { var s = JSON.parse(localStorage.getItem(ST)); return s && s.code ? s : null; } catch (e) { return null; } }
  function save(s) { try { if (s) localStorage.setItem(ST, JSON.stringify(s)); else localStorage.removeItem(ST); } catch (e) {} }
  function hash(v) { var h = 2166136261; for (var i = 0; i < v.length; i++) { h ^= v.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + v.length; }
  function newCode() { var b = new Uint8Array(16), s = ''; crypto.getRandomValues(b); for (var i = 0; i < 16; i++) s += ABC[b[i] & 31]; return s; }
  // what a person types: any case, spaces or dashes; O, I and L read as 0, 1 and 1
  function clean(s) { s = String(s || '').toUpperCase().replace(/[\s\-–·.]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V'); return /^[0-9A-HJKMNP-TV-Z]{16}$/.test(s) ? s : null; }
  function show(c) { return c.replace(/(.{4})(?=.)/g, '$1-'); }
  function entries() { var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (synced(k)) o[k] = localStorage.getItem(k); } } catch (e) {} return o; }

  // ---------- which entries belong to the game on this page ----------
  var PRE = /^\/(hi|bn|or|ta|te|kn)(?=\/)/, here = location.pathname.replace(PRE, '').split('/').filter(Boolean)[0] || '';
  var ALIAS = { 'gudiya-ki-shaadi': 'gudiyashaadi' }, mark = ALIAS[here] || here.replace(/-/g, '');
  function mine(k) { return !!here && !!mark && k.toLowerCase().replace(/[^a-z]/g, '').indexOf(mark) >= 0; }
  var PLAYING = { play: 1, race: 1, ride: 1, vs: 1 };
  function playing() { var g = window.game; return !!(g && PLAYING[g.scene]); }

  // ---------- one exchange with the server ----------
  var busy = false, born = Date.now(), waiting = [], lastErr = null, listeners = [];
  function tell() { listeners.forEach(function (f) { try { f(); } catch (e) {} }); }
  function post(body, keepalive) {
    return fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: !!keepalive })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || r.status); e.status = r.status; throw e; } return d; }); });
  }
  function locked() { try { var l = Number(localStorage.getItem(LOCK) || 0); if (Date.now() - l < 20e3) return true; localStorage.setItem(LOCK, String(Date.now())); } catch (e) { return true; } return false; }
  function unlock() { try { localStorage.removeItem(LOCK); } catch (e) {} }
  // the entries changed on this device since the last exchange (too big for the server: left on this device)
  function changes(s) { var all = entries(), put = {}, n = 0; for (var k in all) { var v = all[k]; if (v == null || v.length > MAX) continue; var m = s.meta[k]; if (!m || m[0] !== hash(v)) { put[k] = v; n++; } } return { put: put, n: n }; }
  function dirty() { var s = load(); return !!s && changes(s).n > 0; }
  // op: 'sync' or 'join'; resolves to the keys brought in from another device
  function exchange(op, keepalive) {
    var s = load(); if (!s) return Promise.resolve([]);
    if (busy || locked()) return Promise.resolve([]);
    busy = true;
    var c = op === 'join' ? { put: {}, n: 0 } : changes(s), sent = c.put;
    if (c.n > 200) { var keep = {}, i = 0; for (var k0 in sent) { if (i++ < 200) keep[k0] = sent[k0]; } sent = keep; } // the rest go next time
    return post({ op: op, code: s.code, seen: s.seen || 0, put: sent }, keepalive).then(function (d) {
      var now = load(); if (!now || now.code !== s.code) return []; // sync was turned off meanwhile
      var got = [];
      for (var k in sent) now.meta[k] = [hash(sent[k]), d.rev || 0];
      if (d.items) {
        var backup = {};
        for (var key in d.items) {
          var it = d.items[key], r = it[0], v = it[1], m = now.meta[key];
          if (!synced(key) || sent[key] != null || typeof v !== 'string') continue;
          if (m && m[1] >= r) continue; // already have this one
          var cur = null; try { cur = localStorage.getItem(key); } catch (e) {}
          if (cur === v) { now.meta[key] = [hash(v), r]; continue; }
          if (cur != null && m && hash(cur) !== m[0]) continue; // changed here since the last exchange: this device's goes up next time
          if (cur != null && op === 'join') backup[key] = cur;
          try { localStorage.setItem(key, v); now.meta[key] = [hash(v), r]; got.push(key); } catch (e) {}
        }
        if (op === 'join' && Object.keys(backup).length) try { localStorage.setItem(BACKUP, JSON.stringify({ at: Date.now(), items: backup })); } catch (e) {}
      }
      now.seen = d.rev || 0; now.at = Date.now(); save(now); lastErr = null;
      return got;
    }).catch(function (e) {
      if (e.status === 410 && op !== 'join') { var cur = load(); if (cur && cur.code === s.code) { save(null); if (box) { view = 'main'; msg = 'Synced progress was deleted from another device, so sync is off here. Your progress on this device is still here.'; } } lastErr = null; return []; }
      lastErr = e; throw e;
    }).then(function (got) { busy = false; unlock(); tell(); if (got.length) arrived(got, op === 'join'); return got; }, function (e) { busy = false; unlock(); tell(); throw e; });
  }

  // ---------- progress from another device has arrived ----------
  var reloadOnClose = false;
  function arrived(keys, joined) {
    try { dispatchEvent(new CustomEvent('pyg:synced', { detail: { keys: keys } })); } catch (e) {}
    var forMe = here ? keys.some(mine) : true; if (!forMe) return;
    if (box || joined) { reloadOnClose = true; return; } // the panel is open: the page reloads when it closes
    var again = false; try { again = Date.now() - Number(sessionStorage.getItem('pyg-sync-rl') || 0) < 60e3; } catch (e) {}
    var soon = Date.now() - born < 8000;
    if (!again && !playing() && (soon || !here)) { try { sessionStorage.setItem('pyg-sync-rl', String(Date.now())); } catch (e) {} location.reload(); return; }
    note();
  }
  var noteEl = null;
  function note() {
    if (noteEl) return;
    css();
    noteEl = document.createElement('div'); noteEl.id = 'pyg-sn'; noteEl.setAttribute('role', 'status');
    noteEl.innerHTML = '<span>Progress from your other device has arrived.</span><button type="button" class="go">Load it</button><button type="button" class="x" aria-label="Close">✕</button>';
    guard(noteEl);
    noteEl.querySelector('.go').addEventListener('click', function () { location.reload(); });
    noteEl.querySelector('.x').addEventListener('click', function () { noteEl.remove(); noteEl = null; });
    document.body.appendChild(noteEl);
  }

  // ---------- when to exchange ----------
  var tick = null, lastTry = 0;
  function soon(ms) { clearTimeout(tick); tick = setTimeout(run, ms); }
  function run() { if (!load() || navigator.onLine === false) return; lastTry = Date.now(); exchange('sync').catch(function () {}); }
  function start() {
    if (!load()) return;
    soon(1200);
    // a finished round, a level, or every 20 seconds when something changed
    setInterval(function () { if (load() && !busy && Date.now() - lastTry > 15e3 && dirty()) run(); }, 20e3);
    addEventListener('pyg:level', function () { soon(2500); });
    addEventListener('online', function () { soon(1500); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { if (load() && dirty()) { lastTry = Date.now(); exchange('sync', true).catch(function () {}); } }
      else if (load() && Date.now() - lastTry > 30e3) soon(400); // back to this tab: see what the other device did
    });
    addEventListener('storage', function (e) { if (e.key === ST) tell(); });
  }

  // ---------- the panel ----------
  var STYLE = '' +
    '#pyg-sy{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));background:rgba(4,5,14,.72);font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#f9f8ff;touch-action:manipulation;text-align:left}' +
    '#pyg-sy *{box-sizing:border-box}' +
    '#pyg-sy .bx{position:relative;width:min(460px,100%);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:20px;border-radius:18px;background:#121324;border:2px solid rgba(73,231,255,.55);box-shadow:0 16px 40px rgba(0,0,0,.55)}' +
    '#pyg-sy h2{margin:0 44px 6px 0;font:900 22px/1.2 "Arial Black","Segoe UI Black",system-ui,sans-serif;letter-spacing:.3px;color:#49e7ff}' +
    '#pyg-sy p{margin:0 0 12px;color:#c3c3d2;font-size:15px}#pyg-sy p.sm{font-size:13px;color:#aaa9bc}' +
    '#pyg-sy .x{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:22px;background:rgba(255,255,255,.08);color:#fff;font-size:18px;cursor:pointer}' +
    '#pyg-sy .code{display:block;margin:6px 0 4px;padding:12px;border-radius:12px;background:#0b0c1c;border:1.5px dashed #3a3b58;font:700 clamp(20px,6vw,26px)/1.2 "DM Mono",ui-monospace,Consolas,monospace;letter-spacing:1px;text-align:center;color:#fff;user-select:all;-webkit-user-select:all}' +
    '#pyg-sy .st{margin:0 0 14px;font-size:13px;color:#a9ff45}#pyg-sy .st.bad{color:#ffb3c7}' +
    '#pyg-sy input{display:block;width:100%;margin:6px 0 12px;padding:12px;border-radius:10px;border:1.5px solid #3a3b58;background:#0b0c1c;color:#f9f8ff;font:700 20px/1.2 "DM Mono",ui-monospace,Consolas,monospace;letter-spacing:1px;text-transform:uppercase;user-select:text;-webkit-user-select:text}' +
    '#pyg-sy input:focus{outline:3px solid #49e7ff;outline-offset:1px;border-color:transparent}' +
    '#pyg-sy label{display:block;font-weight:700;font-size:14px;color:#c3c3d2}' +
    '#pyg-sy .bt{display:flex;flex-direction:column;gap:8px;margin:0 0 8px}' +
    '#pyg-sy .bt button{min-height:48px;padding:0 18px;border-radius:99px;border:1.5px solid #3a3b58;background:transparent;color:#f9f8ff;font:800 15px system-ui,sans-serif;cursor:pointer}' +
    '#pyg-sy .bt button.go{background:#49e7ff;border-color:#49e7ff;color:#06141a}#pyg-sy .bt button.warn{border-color:rgba(255,120,150,.5);color:#ffb3c7}#pyg-sy .bt button:disabled{opacity:.55;cursor:default}' +
    '#pyg-sy .err{margin:0 0 12px;padding:10px 12px;border-radius:10px;background:#3a1230;color:#ffd9ea;font-size:14px}' +
    '#pyg-sy button:focus-visible{outline:3px solid #a9ff45;outline-offset:2px}#pyg-sy [hidden]{display:none!important}' +
    '#pyg-sn{position:fixed;z-index:2147483500;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 20px);padding:8px 8px 8px 16px;border-radius:999px;background:rgba(8,10,30,.96);border:2px solid rgba(73,231,255,.6);color:#f9f8ff;font:700 14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)}' +
    '#pyg-sn button{min-height:40px;border:0;border-radius:999px;cursor:pointer;font:800 14px system-ui,sans-serif}#pyg-sn .go{padding:0 16px;background:#49e7ff;color:#06141a}#pyg-sn .x{width:40px;background:rgba(255,255,255,.08);color:#fff}';
  function css() { if (document.getElementById('pyg-sy-css')) return; var st = document.createElement('style'); st.id = 'pyg-sy-css'; st.textContent = STYLE; document.head.appendChild(st); }
  // taps and keys stay away from the game underneath
  function guard(el) { ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'keydown', 'keyup', 'wheel'].forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(t) {
    var s = Math.round((Date.now() - t) / 1000);
    if (s < 60) return 'Synced just now'; var m = Math.round(s / 60);
    if (m < 60) return m === 1 ? 'Synced 1 minute ago' : 'Synced ' + m + ' minutes ago';
    var h = Math.round(m / 60); if (h < 24) return h === 1 ? 'Synced 1 hour ago' : 'Synced ' + h + ' hours ago';
    var d = Math.round(h / 24); return d === 1 ? 'Synced 1 day ago' : 'Synced ' + d + ' days ago';
  }
  var box = null, back = null, view = 'main', joinCode = '', msg = '';
  function repaint() { if (view === 'main') paint(); } // never while a code is being typed
  function close() {
    if (!box) return; box.remove(); box = null; listeners = listeners.filter(function (f) { return f !== repaint; });
    if (reloadOnClose && !playing()) { location.reload(); return; } if (reloadOnClose) { reloadOnClose = false; note(); }
    if (back && back.focus) try { back.focus({ preventScroll: true }); } catch (e) {}
  }
  function open(o) {
    o = o || {}; css();
    if (!box) {
      back = document.activeElement;
      box = document.createElement('div'); box.id = 'pyg-sy'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pyg-sy-h');
      guard(box);
      box.addEventListener('click', function (e) { if (e.target === box) close(); });
      box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      document.body.appendChild(box); listeners.push(repaint);
    }
    view = o.join ? 'join' : 'main'; joinCode = o.join || ''; msg = '';
    paint(true);
  }
  function paint(focus) {
    if (!box) return;
    var s = load(), h = '<div class="bx"><button type="button" class="x" aria-label="Close">✕</button>';
    if (view === 'join') {
      var c = clean(joinCode);
      h += '<h2 id="pyg-sy-h">Link this device</h2>' +
        (s && c === s.code ? '<p>This device already uses this code.</p>' :
          '<p>Type the sync code shown on your other device.</p>' + (msg ? '<div class="err">' + esc(msg) + '</div>' : '') +
          '<label for="pyg-sy-in">Sync code</label><input id="pyg-sy-in" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" maxlength="24" placeholder="XXXX-XXXX-XXXX-XXXX" value="' + esc(c ? show(c) : joinCode) + '" translate="no">' +
          '<p class="sm">For a game you have played on both devices, this device will take the progress saved on the other one. Games played only here are kept and shared.</p>' +
          '<div class="bt"><button type="button" class="go" data-a="join">Link this device</button><button type="button" data-a="main">Back</button></div>');
      if (s && c === s.code) h += '<div class="bt"><button type="button" class="go" data-a="main">Done</button></div>';
    } else if (view === 'forget') {
      h += '<h2 id="pyg-sy-h">Delete synced progress?</h2><p>This deletes the copy of your progress kept for syncing, and turns sync off on this device. The progress saved on each device stays there. Other linked devices stop syncing.</p>' +
        (msg ? '<div class="err">' + esc(msg) + '</div>' : '') +
        '<div class="bt"><button type="button" class="warn" data-a="forget-yes">Delete it</button><button type="button" data-a="main">Back</button></div>';
    } else if (!s) {
      h += '<h2 id="pyg-sy-h">Sync progress</h2><p>Play on your phone and your computer and keep the same stars, levels and best scores on both. No sign-up: a private code links your devices.</p>' +
        (msg ? '<div class="err">' + esc(msg) + '</div>' : '') +
        '<div class="bt"><button type="button" class="go" data-a="on">Turn on sync</button><button type="button" data-a="join-form">I have a code</button></div>' +
        '<p class="sm">Your progress is kept under the code only, with no name, email or phone number. Anyone with the code can see and change it, so keep it private. <a href="/privacy.html#sync" style="color:#49e7ff">Privacy</a></p>';
    } else {
      var st = lastErr ? (navigator.onLine === false ? 'Waiting for the internet. Your progress is saved on this device.' : 'Could not sync just now. It will try again by itself.') : busy ? 'Syncing…' : s.at ? ago(s.at) : 'Syncing…';
      h += '<h2 id="pyg-sy-h">Sync is on</h2><p>On your other device, open Sync progress, tap I have a code, and type:</p>' +
        '<span class="code" translate="no">' + show(s.code) + '</span><p class="st' + (lastErr ? ' bad' : '') + '" aria-live="polite">' + esc(st) + '</p>' +
        '<div class="bt"><button type="button" class="go" data-a="send">Send the link to my other device</button><button type="button" data-a="copy">Copy code</button></div>' +
        '<p class="sm">Keep the code private: anyone with it can see and change your progress. Write it down to get your progress back on a new phone.</p>' +
        '<div class="bt"><button type="button" data-a="off">Stop syncing on this device</button><button type="button" class="warn" data-a="forget">Delete synced progress</button></div>';
    }
    box.innerHTML = h + '</div>';
    box.querySelector('.x').addEventListener('click', close);
    box.querySelectorAll('[data-a]').forEach(function (b) { b.addEventListener('click', function () { act(b.getAttribute('data-a'), b); }); });
    var inp = box.querySelector('#pyg-sy-in');
    if (inp) {
      inp.addEventListener('input', function () { joinCode = inp.value; });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') act('join', box.querySelector('[data-a="join"]')); });
    }
    if (focus === true) { var f = inp || box.querySelector('.go') || box.querySelector('.x'); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }
  }
  function act(a, b) {
    var s = load();
    if (a === 'main' || a === 'join-form') { view = a === 'main' ? 'main' : 'join'; msg = ''; return paint(true); }
    if (a === 'on') {
      var code = newCode(); save({ code: code, seen: 0, meta: {}, at: 0 }); view = 'main'; paint(true);
      exchange('sync').catch(function () {}); begin(); return;
    }
    if (a === 'join') {
      var c = clean(joinCode);
      if (!c) { msg = 'That code is not complete. It has 16 letters and numbers.'; return paint(true); }
      if (navigator.onLine === false) { msg = 'Linking needs the internet. Try again when you are online.'; return paint(true); }
      b.disabled = true; b.textContent = 'Linking…';
      var old = s; save({ code: c, seen: 0, meta: {}, at: 0 });
      unlock();
      exchange('join').then(function () { view = 'main'; msg = ''; begin(); paint(true); exchange('sync').catch(function () {}); }, function (e) {
        save(old); msg = e.status === 404 || e.status === 410 ? 'No progress is saved under that code. Check it on your other device.' : 'Could not link just now. Check the internet and try again.'; paint(true);
      });
      return;
    }
    if (a === 'copy' && s) {
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { if (b.isConnected) b.textContent = 'Copy code'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(show(s.code)).then(done, function () { prompt('Copy this code', show(s.code)); }); else prompt('Copy this code', show(s.code));
      return;
    }
    if (a === 'send' && s) {
      var url = SITE + '/#sync=' + show(s.code), text = window.PYG ? PYG.t('My Play Your Game sync link. Open it on my other device:') : 'My Play Your Game sync link. Open it on my other device:';
     
      if (navigator.share) { navigator.share({ title: 'Play Your Game sync', text: text, url: url }).catch(function () {}); return; }
      var ok = function () { b.textContent = 'Link copied'; setTimeout(function () { if (b.isConnected) b.textContent = 'Send the link to my other device'; }, 2500); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { prompt('Copy this link', url); }); else prompt('Copy this link', url);
      return;
    }
    if (a === 'off') { save(null); view = 'main'; return paint(true); }
    if (a === 'forget') { view = 'forget'; msg = ''; return paint(true); }
    if (a === 'forget-yes' && s) {
      b.disabled = true;
      post({ op: 'forget', code: s.code }).then(function () { save(null); view = 'main'; msg = ''; paint(true); }, function () { b.disabled = false; msg = 'Could not delete just now. Check the internet and try again.'; paint(true); });
    }
  }

  // ---------- start ----------
  var begun = false;
  function begin() { if (begun) return; begun = true; start(); }
  // a sync link: playyourgame.online/#sync=XXXX-XXXX-XXXX-XXXX (the part after # never leaves the device)
  var m = /^#sync=([0-9A-Za-z\-]{16,24})$/.exec(location.hash), link = m && clean(m[1]);
  if (m) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  window.PYGSync = { open: open, on: function () { return !!load(); }, now: function () { soon(50); } };
  if (load()) begin();
  function ready(f) { document.body ? f() : document.addEventListener('DOMContentLoaded', f); }
  if (link) ready(function () { open({ join: link }); });
})();
