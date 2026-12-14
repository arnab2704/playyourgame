// Play Your Game: a "Games" button inside every game, back to the hub or straight to another game.
// Shown on menus, pause and results; hidden while you are actually playing, so it never covers the action.
// Each game page loads this with <script src="/nav.js" defer></script>; it reads window.game.scene.
(function () {
  if (window.top !== window || document.getElementById('pyg-nav')) return; // not inside test frames
  var GAMES = [
    { slug: 'mohalla-match', name: 'Mohalla Match', tag: 'Cricket', acc: '#7dff6a' },
    { slug: 'striker-saga', name: 'Striker Saga', tag: 'Carrom', acc: '#ffb347' },
    { slug: 'chhota-chef', name: 'Chhota Chef', tag: 'Cooking', acc: '#ff9f1c' },
    { slug: 'gudiya-ghar', name: 'Gudiya Ghar', tag: 'Dollhouse', acc: '#ff4d8a' },
    { slug: 'gyaan-yatra', name: 'Gyaan Yatra', tag: 'Quiz', acc: '#e8b04a' },
    { slug: 'gudiya-ki-shaadi', name: 'Gudiya Ki Shaadi', tag: 'Dress-up', acc: '#d0246a' },
    { slug: 'murga-jhapat', name: 'Murga Jhapat', tag: 'Desi fight', acc: '#ff8a1e' },
    { slug: 'kanche', name: 'Kanche', tag: 'Marbles', acc: '#3a86ff' },
    { slug: 'gulel', name: 'Gulel', tag: 'Slingshot', acc: '#ffb020' },
    { slug: 'lakshya', name: 'Lakshya', tag: 'Archery', acc: '#ffd23f' },
    { slug: 'mela-darts', name: 'Mela Darts', tag: 'Darts', acc: '#ff3d6e' },
    { slug: 'ludo-quest', name: 'Ludo Quest', tag: 'Ludo', acc: '#ffd84a' },
    { slug: 'drone-rush', name: 'Drone Rush', tag: 'Drone racing', acc: '#7cf7ff' },
    { slug: 'gully-rumble', name: 'Gully Rumble', tag: 'Fighting', acc: '#ff6a3d' },
    { slug: 'rangoli-drop', name: 'Rangoli Drop', tag: 'Puzzle', acc: '#ff3d9a' },
    { slug: 'tuktuk-dash', name: 'Tuktuk Dash', tag: 'Racing', acc: '#ffd23f' },
    { slug: 'last-light', name: 'Last Light', tag: 'Chill', acc: '#29e0ff' },
  ];
  var ACTIVE = { play: 1, race: 1, vs: 1 }; // scenes where the button hides
  var here = location.pathname.split('/').filter(Boolean)[0] || '';
  var css = '' +
    '#pyg-nav{position:fixed;z-index:2147483000;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none}' +
    '#pyg-nav .b{display:flex;align-items:center;gap:7px;height:40px;padding:0 14px 0 10px;border-radius:20px;border:2px solid rgba(255,159,28,.8);background:rgba(10,14,40,.88);color:#fff4e0;font:900 14px/1 "Arial Black","Segoe UI Black",system-ui,sans-serif;letter-spacing:.3px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);transition:opacity .2s}' +
    '#pyg-nav .b:hover{background:rgba(30,26,70,.95)}' +
    '#pyg-nav .g{display:grid;grid-template-columns:7px 7px;gap:3px}#pyg-nav .g i{width:7px;height:7px;border-radius:2px;background:#ff9f1c}' +
    '#pyg-nav.off .b{opacity:0;pointer-events:none}' +
    '#pyg-nav .p{position:absolute;top:48px;left:0;width:min(300px,calc(100vw - 20px));max-height:calc(100vh - 80px);overflow:auto;padding:10px;border-radius:16px;background:rgba(8,10,30,.96);border:2px solid rgba(255,159,28,.55);box-shadow:0 10px 30px rgba(0,0,0,.5);display:none}' +
    '#pyg-nav.open .p{display:block}' +
    '#pyg-nav a{display:flex;align-items:center;gap:10px;padding:8px;border-radius:12px;color:#fff4e0;text-decoration:none}' +
    '#pyg-nav a:hover,#pyg-nav a:focus{background:rgba(255,255,255,.08);outline:none}' +
    '#pyg-nav a img{width:72px;height:40px;object-fit:cover;border-radius:8px;border:2px solid var(--acc)}' +
    '#pyg-nav a b{display:block;font:900 15px/1.1 "Arial Black","Segoe UI Black",system-ui,sans-serif}#pyg-nav a small{color:rgba(255,244,224,.7);font-size:12px}' +
    '#pyg-nav a.home{justify-content:center;margin-bottom:6px;background:#ff9f1c;color:#160c18;font:900 15px/1 "Arial Black","Segoe UI Black",system-ui,sans-serif}' +
    '#pyg-nav a.home:hover{background:#ffb347}' +
    '#pyg-nav .h{margin:6px 8px 4px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:rgba(255,244,224,.55)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var nav = document.createElement('div'); nav.id = 'pyg-nav';
  var html = '<button class="b" type="button" aria-haspopup="true" aria-expanded="false"><span class="g"><i></i><i></i><i></i><i></i></span>GAMES</button><div class="p" role="menu">' +
    '<a class="home" href="/" role="menuitem">All games</a><div class="h">Play another</div>';
  GAMES.forEach(function (g) {
    if (g.slug === here) return;
    html += '<a href="/' + g.slug + '/" role="menuitem" style="--acc:' + g.acc + '"><img src="/img/' + g.slug + '.jpg" alt="" loading="lazy"><span><b>' + g.name + '</b><small>' + g.tag + '</small></span></a>';
  });
  nav.innerHTML = html + '</div>';
  var btn = nav.querySelector('.b');
  function setOpen(o) { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  // keep taps and keys on the menu away from the game underneath
  ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'click', 'keydown'].forEach(function (t) { nav.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
  btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
  document.addEventListener('pointerdown', function (e) { if (!nav.contains(e.target)) setOpen(false); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); } }, true);
  function add() { document.body.appendChild(nav); }
  document.body ? add() : document.addEventListener('DOMContentLoaded', add);
  // hide while playing; a game without window.game keeps the button visible
  var lastScene = null;
  setInterval(function () {
    var g = window.game, s = g && g.scene, off = !!(s && ACTIVE[s]);
    nav.classList.toggle('off', off); if (off) setOpen(false);
    // games with no level hook of their own: a trip to the results screen counts as one finished level
    if (WATCH[here] && s !== lastScene && s === 'results' && lastScene) levelDone(WATCH[here]);
    lastScene = s;
  }, 250);

  // ---------- level reviews --------------------------------------------------------------------
  // A game announces a finished level with
  //   dispatchEvent(new CustomEvent('pyg:level', { detail: { level: 3, label: 'Level 3: Kurukshetra' } }))
  // and the player is asked, once per level, for 1-5 stars and up to three quick tags. Ratings go to
  // /api/reviews; each player's own ratings stay on this device, so a level is never asked about twice.
  var WATCH = { 'mohalla-match': { level: 'match', label: 'this match' }, 'last-light': { level: 'evening', label: 'this evening at the lake' } };
  var TAGS = [['fun', 'Fun'], ['addictive', 'Addictive'], ['just-right', 'Just right'], ['too-easy', 'Too easy'], ['too-hard', 'Too hard'], ['boring', 'Boring']];
  var TAGNAME = {}; TAGS.forEach(function (t) { TAGNAME[t[0]] = t[1]; });
  var KEY = 'pyg-reviews', PEND = 'pyg-reviews-pending', SKIP = 'pyg-reviews-skip';
  var acc = '#ff9f1c'; GAMES.forEach(function (g) { if (g.slug === here) acc = g.acc; });
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function keep(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function levelKey(l) { return String(l == null ? '' : l).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24); }
  var community = null; // { levelKey: { n, avg, tags } } for this game, read once
  function fetchCommunity() {
    if (!GAMES.some(function (g) { return g.slug === here; })) return;
    fetch('/api/reviews?game=' + encodeURIComponent(here)).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d && d.levels) community = d.levels; }).catch(function () {});
  }
  function send(rv) {
    return fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rv) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  // reviews made offline wait here and go out on the next visit
  function flush() {
    var p = load(PEND, []); if (!p.length || !navigator.onLine) return;
    keep(PEND, []);
    p.forEach(function (rv) { send(rv).catch(function () { var q = load(PEND, []); if (q.length < 50) { q.push(rv); keep(PEND, q); } }); });
  }
  css = '' +
    '#pyg-rv{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:rgba(6,6,20,.55);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none;padding:12px;opacity:0;transition:opacity .2s}' +
    '#pyg-rv.in{opacity:1}' +
    '#pyg-rv .c{width:min(420px,100%);max-height:calc(100vh - 24px);overflow:auto;padding:18px 18px 14px;border-radius:20px;background:#12102a;border:2px solid var(--acc);color:#fff4e0;box-shadow:0 14px 40px rgba(0,0,0,.55);transform:translateY(12px) scale(.97);transition:transform .25s cubic-bezier(.2,.8,.2,1)}' +
    '#pyg-rv.in .c{transform:none}' +
    '#pyg-rv h4{margin:0 30px 2px 0;font:900 19px/1.2 "Arial Black","Segoe UI Black",system-ui,sans-serif}' +
    '#pyg-rv .sub{margin:0 0 10px;font-size:13px;color:rgba(255,244,224,.7)}' +
    '#pyg-rv .x{position:absolute;margin:-8px 0 0;right:0;top:0;width:34px;height:34px;border:0;border-radius:17px;background:rgba(255,255,255,.08);color:#fff;font-size:18px;cursor:pointer}' +
    '#pyg-rv .hd{position:relative}' +
    '#pyg-rv .st{display:flex;justify-content:center;gap:6px;margin:4px 0 12px}' +
    '#pyg-rv .st button{width:52px;height:52px;border:0;background:none;padding:0;cursor:pointer;font-size:44px;line-height:52px;color:rgba(255,255,255,.18);transition:transform .12s,color .12s}' +
    '#pyg-rv .st button.on{color:#ffc83a;text-shadow:0 0 12px rgba(255,190,40,.5)}' +
    '#pyg-rv .st button:active{transform:scale(.88)}' +
    '#pyg-rv button:focus{outline:none}#pyg-rv button:focus-visible{outline:2px solid rgba(255,255,255,.45);outline-offset:2px;border-radius:10px}' +
    '#pyg-rv .tg{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin-bottom:14px}' +
    '#pyg-rv .tg button{padding:8px 12px;border-radius:16px;border:2px solid rgba(255,255,255,.18);background:transparent;color:#fff4e0;font:800 13px/1 system-ui,sans-serif;cursor:pointer}' +
    '#pyg-rv .tg button.on{background:var(--acc);border-color:var(--acc);color:#140c18}' +
    '#pyg-rv .ac{display:flex;gap:10px}' +
    '#pyg-rv .ac button{flex:1;height:44px;border-radius:12px;border:0;font:900 15px/1 "Arial Black","Segoe UI Black",system-ui,sans-serif;cursor:pointer}' +
    '#pyg-rv .later{background:rgba(255,255,255,.08);color:#fff4e0}' +
    '#pyg-rv .go{background:var(--acc);color:#140c18}#pyg-rv .go:disabled{opacity:.35;cursor:default}' +
    '#pyg-rv .cm{margin:0 0 12px;padding:9px 12px;border-radius:12px;background:rgba(255,255,255,.06);font-size:13px;color:rgba(255,244,224,.85)}' +
    '#pyg-rv .cm b{color:#ffc83a}' +
    '#pyg-rv .bar{display:flex;align-items:center;gap:8px;margin:5px 0;font-size:12px}#pyg-rv .bar span{width:74px}#pyg-rv .bar i{flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}#pyg-rv .bar i u{display:block;height:100%;background:var(--acc)}';
  var st2 = document.createElement('style'); st2.textContent = css; document.head.appendChild(st2);
  var open = null;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function starsText(avg) { return '★ ' + avg.toFixed(1); }
  function statsHtml(s, mine) {
    if (!s || !s.n) return '<div class="cm">You are the first to rate this level.</div>';
    var h = '<div class="cm">Players rate it <b>' + starsText(s.avg) + '</b> from ' + s.n + ' rating' + (s.n === 1 ? '' : 's') + (mine ? '. Thanks for yours!' : '');
    var tg = Object.keys(s.tags || {}).sort(function (a, b) { return s.tags[b] - s.tags[a]; }).slice(0, 3);
    tg.forEach(function (t) { var p = Math.round(100 * s.tags[t] / s.n); h += '<div class="bar"><span>' + esc(TAGNAME[t] || t) + '</span><i><u style="width:' + p + '%"></u></i>' + p + '%</div>'; });
    return h + '</div>';
  }
  function close(skipped) {
    if (!open) return; var el = open.el, k = open.k; open = null;
    if (skipped) { var sk = load(SKIP, {}), today = new Date().toDateString(); if (sk.day !== today) sk = { day: today, n: 0, lv: {} }; sk.n++; sk.lv[here + ':' + k] = 1; keep(SKIP, sk); }
    el.classList.remove('in'); setTimeout(function () { el.remove(); }, 220);
  }
  function show(detail) {
    var k = levelKey(detail.level); if (!k || open) return;
    var mine = load(KEY, {}); if (mine[here] && mine[here][k]) return;
    var sk = load(SKIP, {}); if (sk.day === new Date().toDateString() && (sk.n >= 3 || (sk.lv && sk.lv[here + ':' + k]))) return;
    var label = detail.label ? String(detail.label) : 'Level ' + k, pick = 0, tags = [];
    var el = document.createElement('div'); el.id = 'pyg-rv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Rate this level');
    el.style.setProperty('--acc', acc);
    var comm = community && community[k];
    var h = '<div class="c"><div class="hd"><h4>How was ' + esc(label) + '?</h4><button class="x" type="button" aria-label="Close">✕</button></div>' +
      '<p class="sub">Tap the stars. Your rating helps other players pick a level.</p>' +
      (comm && comm.n ? '<div class="cm">Players so far: <b>' + starsText(comm.avg) + '</b> (' + comm.n + ')</div>' : '') +
      '<div class="st">';
    for (var i = 1; i <= 5; i++) h += '<button type="button" data-s="' + i + '" aria-label="' + i + ' star' + (i > 1 ? 's' : '') + '">★</button>';
    h += '</div><div class="tg">';
    TAGS.forEach(function (t) { h += '<button type="button" data-t="' + t[0] + '" aria-pressed="false">' + t[1] + '</button>'; });
    h += '</div><div class="ac"><button class="later" type="button">Not now</button><button class="go" type="button" disabled>Send</button></div></div>';
    el.innerHTML = h;
    ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown', 'keyup', 'wheel'].forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: t !== 'keydown' }); });
    var starBtns = el.querySelectorAll('.st button'), go = el.querySelector('.go');
    function paint() { starBtns.forEach(function (b) { b.classList.toggle('on', +b.dataset.s <= pick); }); go.disabled = !pick; }
    starBtns.forEach(function (b) { b.addEventListener('click', function () { pick = +b.dataset.s; paint(); }); });
    el.querySelectorAll('.tg button').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.dataset.t, i = tags.indexOf(t);
        if (i >= 0) tags.splice(i, 1); else { if (tags.length >= 3) return; tags.push(t); }
        b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0 ? 'true' : 'false');
      });
    });
    el.querySelector('.x').addEventListener('click', function () { close(true); });
    el.querySelector('.later').addEventListener('click', function () { close(true); });
    el.addEventListener('click', function (e) { if (e.target === el) close(true); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (/^[1-5]$/.test(e.key)) { pick = +e.key; paint(); }
      else if (e.key === 'Enter' && pick && document.activeElement && !document.activeElement.dataset.t) { e.preventDefault(); go.click(); }
    });
    go.addEventListener('click', function () {
      if (!pick) return;
      var rv = { game: here, level: k, stars: pick, tags: tags.slice() };
      var all = load(KEY, {}); (all[here] = all[here] || {})[k] = { s: pick, t: rv.tags, at: Date.now() }; keep(KEY, all);
      var card = el.querySelector('.c');
      card.innerHTML = '<div class="hd"><h4>Thanks!</h4><button class="x" type="button" aria-label="Close">✕</button></div><p class="sub">' + '★'.repeat(pick) + ' for ' + esc(label) + '</p><div class="cm">Sending…</div><div class="ac"><button class="go" type="button">Done</button></div>';
      card.querySelector('.x').addEventListener('click', function () { close(false); });
      card.querySelector('.go').addEventListener('click', function () { close(false); });
      card.querySelector('.go').focus();
      send(rv).then(function (d) {
        if (community) community[k] = d.stats; var cm = card.querySelector('.cm'); if (cm) cm.outerHTML = statsHtml(d.stats, true);
      }).catch(function () {
        var q = load(PEND, []); if (q.length < 50) { q.push(rv); keep(PEND, q); }
        var cm = card.querySelector('.cm'); if (cm) cm.textContent = 'Saved on this device. It will be counted next time you are online.';
      });
    });
    document.body.appendChild(el); open = { el: el, k: k };
    requestAnimationFrame(function () { el.classList.add('in'); starBtns[0].focus({ preventScroll: true }); });
  }
  var waitT = null;
  function levelDone(detail) {
    if (!detail || detail.level == null) return;
    clearTimeout(waitT);
    // let the results screen land first, and never interrupt a level that has already restarted
    waitT = setTimeout(function () { var g = window.game, s = g && g.scene; if (!(s && ACTIVE[s])) show(detail); }, 1600);
  }
  window.addEventListener('pyg:level', function (e) { levelDone(e.detail); });
  fetchCommunity(); setTimeout(flush, 2000); window.addEventListener('online', flush);
})();
