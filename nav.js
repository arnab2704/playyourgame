// Play Your Game: a "Games" button inside every game, back to the hub or straight to another game.
// Shown on title, pause and results screens; hidden while you are actually playing, so it never covers the action.
// After a results screen it also suggests similar games (and, once, installing the app), in a small card
// that never blocks the game. Each game page loads this with <script src="/nav.js" defer></script>; it reads
// window.game.scene.
(function () {
  if (window.top !== window && !window.PYG_TURNED || document.getElementById('pyg-nav')) return; // not inside test frames
  var cs = document.createElement('script'); cs.src = '/count.js'; document.head.appendChild(cs); // anonymous play counts
  // "Get the app" (install.js); the browser's install offer can come before it loads
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.PYG_BIP = e; });
  var ins = document.createElement('script'); ins.src = '/install.js'; ins.defer = true; document.head.appendChild(ins);
  // feedback written offline waits on this device; feedback.js sends it once it loads with internet
  // progress shared with the player's other devices (sync.js): loaded at start when it is on, or for a #sync= link
  function loadSync(then) {
    if (window.PYGSync) return then && then();
    var sy = document.querySelector('script[src="/sync.js"]');
    if (!sy) { sy = document.createElement('script'); sy.src = '/sync.js'; document.head.appendChild(sy); }
    if (then) sy.addEventListener('load', then);
  }
  try { if (localStorage.getItem('pyg-sync') || /^#sync=/.test(location.hash)) loadSync(); } catch (e) {}
  try { if (localStorage.getItem('pyg-fb-q')) { var fq = document.createElement('script'); fq.src = '/feedback.js'; fq.defer = true; document.head.appendChild(fq); } } catch (e) {}
  // anonymous product-usage events (analytics.js); calls made before it loads wait in this stub
  window.PYGA = window.PYGA || { q: [], track: function (n, p) { this.q.push([n, p]); } };
  function track(n, p) { try { window.PYGA.track(n, p); } catch (e) {} }
  // ---------- no page zoom inside a game ----------
  // iPhones ignore "user-scalable=no", and a canvas only guards itself: two thumbs with one on the strip beside it read as a
  // pinch, and the zoomed page then could not be pinched back. Scrolling inside menus still works.
  (function () {
    var z = document.createElement('style'), GUARD = 'html,body{touch-action:pan-x pan-y!important;-webkit-text-size-adjust:100%}', free = false; z.textContent = GUARD; document.head.appendChild(z);
    var hard = { passive: false, capture: true }, lastTap = 0;
    function stop(e) { if (e.cancelable && !free) e.preventDefault(); }
    ['gesturestart', 'gesturechange', 'gestureend', 'dblclick'].forEach(function (t) { document.addEventListener(t, stop, hard); });
    ['touchstart', 'touchmove'].forEach(function (t) { document.addEventListener(t, function (e) { if (e.touches.length > 1) stop(e); }, hard); });
    document.addEventListener('touchend', function (e) { // quick second taps on the game never become a double-tap zoom
      var now = Date.now(), el = e.target; if (now - lastTap < 400 && (el === document.body || el === document.documentElement || el.tagName === 'CANVAS')) stop(e); lastTap = now;
    }, hard);
    // if a page is zoomed all the same, put it back by itself; then let the game measure the window again
    var vv = window.visualViewport, meta = document.querySelector('meta[name=viewport]'), want = meta && meta.content, busy = false, t = null;
    function refit() { dispatchEvent(new Event('resize')); }
    // still zoomed after that: let the player pinch it back, even on the canvas, then close the gate again
    function loosen(on) { if (on === free) return; free = on; z.textContent = on ? 'html,body,canvas{touch-action:pinch-zoom!important}' : GUARD; if (!on) refit(); }
    function reset() {
      if (!vv || !meta || busy) return; if (vv.scale < 1.02) return loosen(false); if (free) return; busy = true;
      meta.content = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
      setTimeout(function () { scrollTo(0, 0); refit(); }, 80);
      setTimeout(function () { meta.content = want; busy = false; loosen(vv.scale >= 1.02); }, 400);
    }
    if (vv) vv.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(reset, 250); });
    // phones report the old size for a moment after turning
    addEventListener('orientationchange', function () { setTimeout(refit, 300); setTimeout(refit, 900); });
  })();
  // m: the moods used by the home page filters; similar games share them
  var GAMES = [
    { slug: 'mohalla-match', name: 'Mohalla Match', tag: 'Cricket', acc: '#7dff6a', m: 'cricket quick friends' },
    { slug: 'rambaan', name: 'Rambaan', tag: 'Ramayana action', acc: '#f3a53b', m: 'classic' },
    { slug: 'vallam-kali', name: 'Vallam Kali', tag: 'Boat race', acc: '#f2c14a', m: 'quick classic' },
    { slug: 'mausam', name: 'Mausam', tag: 'Racing', acc: '#f7b500', m: 'quick' },
    { slug: 'maut-ka-kuan', name: 'Maut ka Kuan', tag: 'Stunt riding', acc: '#ff8a3d', m: 'quick' },
    { slug: 'ghat-chadhai', name: 'Ghat Chadhai', tag: 'Hill climb', acc: '#ffd21f', m: 'quick' },
    { slug: 'shatranj', name: 'Shatranj', tag: 'Chess', acc: '#f0c25a', m: 'classic friends' },
    { slug: 'nahar', name: 'Nahar', tag: 'Puzzle', acc: '#5fc4ff', m: 'chill' },
    { slug: 'sarpat', name: 'Sarpat', tag: 'Horse racing', acc: '#ffb03a', m: 'quick' },
    { slug: 'ek-tappa', name: 'Ek Tappa', tag: 'Gully cricket', acc: '#f2b33d', m: 'cricket quick' },
    { slug: 'barf-ladai', name: 'Barf Ladai', tag: 'Snowball fight', acc: '#8fd0ff', m: 'quick' },
    { slug: 'hariyali', name: 'Hariyali', tag: 'Tree planting', acc: '#7ccf4a', m: 'chill' },
    { slug: 'striker-saga', name: 'Striker Saga', tag: 'Carrom', acc: '#ffb347', m: 'friends classic quick' },
    { slug: 'chhota-chef', name: 'Chhota Chef', tag: 'Cooking', acc: '#ff9f1c', m: 'chill quick' },
    { slug: 'gudiya-ghar', name: 'Gudiya Ghar', tag: 'Dollhouse', acc: '#ff4d8a', m: 'chill' },
    { slug: 'navratna', name: 'Navratna', tag: 'Gem puzzle', acc: '#e0203f', m: 'chill quick' },
    { slug: 'garma-garam', name: 'Garma Garam', tag: 'Delivery', acc: '#ffc53d', m: 'quick' },
    { slug: 'scooter-safar', name: 'Scooter Safar', tag: 'Racing', acc: '#ff6b4a', m: 'quick' },
    { slug: 'bokaata', name: 'Vo.. Kaatta', tag: 'Kite fighting', acc: '#e8336a', m: 'quick classic' },
    { slug: 'baoli', name: 'Baoli', tag: 'Sword platformer', acc: '#e8a04a', m: '' },
    { slug: 'chhalaang', name: 'Chhalaang', tag: 'Platformer', acc: '#7ad0ff', m: 'quick' },
    { slug: 'chhupan-chhupai', name: 'Chhupan Chhupai', tag: 'Hide and seek', acc: '#ff8fb1', m: 'classic quick' },
    { slug: 'jyoti-daud', name: 'Jyoti Daud', tag: 'Runner', acc: '#ffb347', m: 'quick classic' },
    { slug: 'gyaan-yatra', name: 'Gyaan Yatra', tag: 'Quiz', acc: '#e8b04a', m: 'quick chill' },
    { slug: 'gudiya-ki-shaadi', name: 'Gudiya Ki Shaadi', tag: 'Dress-up', acc: '#d0246a', m: 'chill classic' },
    { slug: 'murga-jhapat', name: 'Murga Jhapat', tag: 'Desi fight', acc: '#ff8a1e', m: 'quick classic' },
    { slug: 'kanche', name: 'Kanche', tag: 'Marbles', acc: '#3a86ff', m: 'classic quick' },
    { slug: 'gulel', name: 'Gulel', tag: 'Slingshot', acc: '#ffb020', m: 'classic quick' },
    { slug: 'lakshya', name: 'Lakshya', tag: 'Archery', acc: '#ffd23f', m: 'quick' },
    { slug: 'mela-darts', name: 'Mela Darts', tag: 'Darts', acc: '#ff3d6e', m: 'quick classic' },
    { slug: 'ludo-quest', name: 'Ludo Quest', tag: 'Ludo', acc: '#ffd84a', m: 'friends classic' },
    { slug: 'drone-rush', name: 'Drone Rush', tag: 'Drone racing', acc: '#7cf7ff', m: 'quick' },
    { slug: 'gully-rumble', name: 'Gully Rumble', tag: 'Fighting', acc: '#ff6a3d', m: 'quick' },
    { slug: 'rangoli-drop', name: 'Rangoli Drop', tag: 'Puzzle', acc: '#ff3d9a', m: 'chill quick' },
    { slug: 'tuktuk-dash', name: 'Tuktuk Dash', tag: 'Racing', acc: '#ffd23f', m: 'quick' },
    { slug: 'last-light', name: 'Last Light', tag: 'Chill', acc: '#29e0ff', m: 'chill' },
  ];
  var ACTIVE = { play: 1, race: 1, vs: 1 }; // scenes where the button hides
  var RESULTS = { results: 1, result: 1, over: 1 }; // scenes where a round has just ended
  var here = location.pathname.replace(/^\/(hi|bn|or|ta|te|kn)(?=\/)/, '').split('/').filter(Boolean)[0] || ''; // /hi/ek-tappa/ is Ek Tappa too
  var me = null; GAMES.forEach(function (g) { if (g.slug === here) me = g; });
  function gameProps(g) { return g ? { game_id: g.slug, game_title: g.name, game_category: g.tag } : {}; }
  if (me) window.PYGA_PAGE = gameProps(me);
  if (!document.querySelector('script[src="/analytics.js"]')) { var as = document.createElement('script'); as.src = '/analytics.js'; as.async = true; document.head.appendChild(as); }
  if (me) track('game_page_view');
  // WhatsApp share: the app on a phone, WhatsApp Web on a computer, with a short line and this page's address
  function waHref() {
    var url = (document.querySelector('link[rel=canonical]') || {}).href || location.href.split('#')[0], T = window.PYG ? PYG.t : function (x) { return x; };
    // a language page's About heading starts with the game's own name there: 'कंचे (Kanche): ...'
    var h = about && about.querySelector('h1'), nm = me && h && h.textContent.indexOf(' (' + me.name + ')') > 0 ? h.textContent.split(' (' + me.name + ')')[0] : me && me.name;
    var line = me ? T('Play {} free in your browser. No sign-up, no download.').replace('{}', nm) : document.title;
    return 'https://wa.me/?text=' + encodeURIComponent(line + '\n' + url + (url.indexOf('?') < 0 ? '?from=wa' : ''));
  }
  function waLink(cls, label, where) {
    var a = document.createElement('a'); a.className = cls; a.href = waHref(); a.target = '_blank'; a.rel = 'noopener'; a.textContent = label;
    a.addEventListener('click', function () { a.href = waHref(); track('game_share', { result: 'whatsapp_' + where }); });
    return a;
  }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function keep(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  // the home page lists recently played games first
  if (me) keep('pyg-recent', [here].concat(load('pyg-recent', []).filter(function (x) { return x !== here; })).slice(0, 8));
  // other games, the most similar first (shared moods), with a daily shuffle among equals for variety
  function similar() {
    var mine = me ? me.m.split(' ') : [], day = Math.floor(Date.now() / 864e5);
    return GAMES.map(function (g, i) {
      var sc = 0; g.m.split(' ').forEach(function (x) { if (mine.indexOf(x) >= 0) sc++; });
      return { g: g, sc: sc, k: (i * 7 + day) % GAMES.length };
    }).filter(function (o) { return o.g.slug !== here; }).sort(function (a, b) { return b.sc - a.sc || a.k - b.k; }).map(function (o) { return o.g; });
  }
  var css = '' +
    '#pyg-nav{position:fixed;z-index:2147483000;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none}' +
    '#pyg-nav .b{display:flex;align-items:center;gap:7px;height:44px;padding:0 14px 0 10px;border-radius:22px;border:2px solid rgba(255,159,28,.8);background:rgba(10,14,40,.88);color:#fff4e0;font:900 14px/1 "Arial Black","Segoe UI Black",system-ui,sans-serif;letter-spacing:.3px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);transition:opacity .2s}' +
    '#pyg-nav .b:hover{background:rgba(30,26,70,.95)}' +
    '#pyg-nav .g{display:grid;grid-template-columns:7px 7px;gap:3px}#pyg-nav .g i{width:7px;height:7px;border-radius:2px;background:#ff9f1c}' +
    '#pyg-nav.off .b{opacity:0;pointer-events:none}' +
    '#pyg-nav .p{position:absolute;top:52px;left:0;width:min(310px,calc(100vw - 20px));max-height:calc(100vh - 80px);overflow:auto;padding:10px;border-radius:16px;background:rgba(8,10,30,.97);border:2px solid rgba(255,159,28,.55);box-shadow:0 10px 30px rgba(0,0,0,.5);display:none}' +
    '#pyg-nav.open .p{display:block}' +
    '#pyg-nav .acts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:6px}' +
    '#pyg-nav .acts a,#pyg-nav .acts button{display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 6px;border-radius:12px;border:0;background:rgba(255,255,255,.08);color:#fff4e0;font:900 13px/1.1 "Arial Black","Segoe UI Black",system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer}' +
    '#pyg-nav .lg{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 4px;font:700 14px/1 system-ui,sans-serif;color:#fff4e0}#pyg-nav .lg select{height:40px;padding:0 8px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:#1a1838;color:#fff;font:700 16px/1 system-ui,sans-serif}' +
    '#pyg-nav .acts a.home{background:#ff9f1c;color:#160c18}#pyg-nav .acts a.home:hover{background:#ffb347}' +
    '#pyg-nav .acts button:hover{background:rgba(255,255,255,.15)}' +
    '#pyg-nav .p>a{display:flex;align-items:center;gap:10px;min-height:44px;padding:6px 8px;border-radius:12px;color:#fff4e0;text-decoration:none}' +
    '#pyg-nav .p>a:hover{background:rgba(255,255,255,.08)}' +
    '#pyg-nav a:focus-visible,#pyg-nav button:focus-visible{outline:3px solid #49e7ff;outline-offset:2px}' +
    '#pyg-nav .p>a img{width:72px;height:40px;object-fit:cover;border-radius:8px;border:2px solid var(--acc)}' +
    '#pyg-nav .p>a b{display:block;font:900 15px/1.1 "Arial Black","Segoe UI Black",system-ui,sans-serif}#pyg-nav .p>a small{color:rgba(255,244,224,.75);font-size:12px}' +
    '#pyg-nav .fbk{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin:2px 0 6px;border-radius:12px;border:1px solid rgba(169,255,69,.45);background:rgba(169,255,69,.1);color:#a9ff45;font:800 14px/1.1 system-ui,sans-serif;cursor:pointer}#pyg-nav .fbk:hover{background:rgba(169,255,69,.18)}#pyg-nav .fbk[hidden]{display:none}' +
    '#pyg-nav .sync{border-color:rgba(73,231,255,.45);background:rgba(73,231,255,.1);color:#7cf7ff}#pyg-nav .sync:hover{background:rgba(73,231,255,.18)}' +
    '#pyg-nav .abt{border-color:rgba(255,179,71,.5);background:rgba(255,179,71,.1);color:#ffc46b}#pyg-nav .abt:hover{background:rgba(255,179,71,.18)}' +
    '#about.pyg-about{position:fixed;inset:0;z-index:2147483300;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:rgba(9,9,22,.97);color:#f4f1ff;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:text;user-select:text;text-align:left}' +
    '#about .in{max-width:720px;margin:0 auto;padding:calc(18px + env(safe-area-inset-top)) calc(20px + env(safe-area-inset-right)) calc(40px + env(safe-area-inset-bottom)) calc(20px + env(safe-area-inset-left))}' +
    '#about h1{margin:6px 56px 10px 0;font:900 clamp(24px,4.4vw,34px)/1.15 "Arial Black","Segoe UI Black",system-ui,sans-serif;outline:none}' +
    '#about h2{margin:26px 0 8px;font:800 19px/1.25 system-ui,sans-serif;color:#ffc46b}#about h3{margin:12px 0 2px;font:700 15px/1.3 system-ui,sans-serif;color:#cfd0ff}' +
    '#about p,#about li{color:#dcdaf0}#about p{margin:0 0 10px}#about ol,#about ul:not(.pyg-more){margin:0;padding-left:24px}#about li{margin:0 0 6px}' +
    '#about a{color:#7cf7ff}#about .pyg-lead{color:#b9b6d6}' +
    '#about .pyg-x{position:fixed;top:calc(12px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));width:48px;height:48px;border:2px solid rgba(255,255,255,.25);border-radius:24px;background:#1a1838;color:#fff;font-size:20px;cursor:pointer}' +
    '#about .pyg-acts{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 4px}' +
    '#about .pyg-play,#about .pyg-share{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 22px;border-radius:999px;font:900 15px/1 "Arial Black","Segoe UI Black",system-ui,sans-serif;text-decoration:none;cursor:pointer}' +
    '#about .pyg-play{background:#a6ff3b;color:#0b0b14;border:0}#about .pyg-share{background:transparent;color:#f4f1ff;border:2px solid rgba(255,255,255,.3)}' +
    '#about .pyg-wa{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:999px;font:900 15px/1 "Arial Black","Segoe UI Black",system-ui,sans-serif;text-decoration:none;background:#25d366;color:#06301a}' +
    '#about .pyg-more{list-style:none;padding:0;margin:8px 0 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}' +
    '#about .pyg-more a{display:block;padding:6px;border-radius:12px;background:#14142a;border:1px solid #2a2a44;color:#f4f1ff;text-decoration:none}#about .pyg-more a:hover,#about .pyg-more a:focus-visible{border-color:#a6ff3b}' +
    '#about .pyg-more img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:8px}#about .pyg-more b{display:block;margin:6px 2px 0;font-size:14px}#about .pyg-more span{display:block;margin:0 2px 2px;font-size:12px;color:#b9b6d6}' +
    '#about a:focus-visible,#about button:focus-visible{outline:3px solid #49e7ff;outline-offset:2px}' +
    '#pyg-nav .h{margin:8px 8px 4px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:rgba(255,244,224,.7)}' +
    '#pyg-rec{position:fixed;z-index:2147483100;right:calc(10px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));width:min(318px,calc(100vw - 20px));padding:10px 10px 10px;border-radius:16px;background:rgba(8,10,30,.95);border:2px solid rgba(169,255,69,.55);box-shadow:0 10px 30px rgba(0,0,0,.5);color:#fff4e0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none;opacity:0;transform:translateY(16px);transition:opacity .25s,transform .3s cubic-bezier(.2,.8,.2,1)}' +
    '#pyg-rec.in{opacity:1;transform:none}' +
    '#pyg-rec .hd{display:flex;align-items:center;justify-content:space-between;margin:0 0 6px 4px;font:900 13px/1 "Arial Black","Segoe UI Black",system-ui,sans-serif;letter-spacing:.4px;text-transform:uppercase;color:#a9ff45}' +
    '#pyg-rec .x{width:44px;height:36px;margin:-6px -4px -6px 0;border:0;border-radius:10px;background:none;color:#fff;font-size:16px;cursor:pointer}#pyg-rec .x:hover{background:rgba(255,255,255,.1)}' +
    '#pyg-rec .ls{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}' +
    '#pyg-rec .ls a{display:block;min-height:44px;padding:4px;border-radius:10px;color:#fff4e0;text-decoration:none;text-align:center}#pyg-rec .ls a:hover{background:rgba(255,255,255,.08)}' +
    '#pyg-rec .ls img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;border:2px solid var(--acc)}' +
    '#pyg-rec .ls b{display:block;margin-top:4px;font:800 12px/1.15 system-ui,sans-serif}' +
    '#pyg-rec .wa{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;margin-top:8px;border-radius:12px;background:#25d366;color:#06301a;font:800 13px system-ui,sans-serif;text-decoration:none}' +
    '#pyg-rec .in2{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin-top:8px;border:1px solid rgba(169,255,69,.5);border-radius:12px;background:rgba(169,255,69,.12);color:#a9ff45;font:800 13px system-ui,sans-serif;cursor:pointer}' +
    '#pyg-rec a:focus-visible,#pyg-rec button:focus-visible{outline:3px solid #49e7ff;outline-offset:2px}' +
    '#pyg-rec .tg{display:none}' +
    '@media (max-height:560px),(max-width:700px){#pyg-rec:not(.open){width:auto;padding:0;border-radius:999px}#pyg-rec:not(.open) .hd,#pyg-rec:not(.open) .ls,#pyg-rec:not(.open) .in2{display:none}#pyg-rec:not(.open) .tg{display:flex}}' +
    '#pyg-rec .tg{align-items:center;gap:8px;min-height:44px;padding:0 16px;border:0;border-radius:999px;background:none;color:#a9ff45;font:900 13px/1 "Arial Black","Segoe UI Black",system-ui,sans-serif;letter-spacing:.4px;text-transform:uppercase;cursor:pointer}' +
    '@media (prefers-reduced-motion: reduce){#pyg-rec{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var nav = document.createElement('div'); nav.id = 'pyg-nav';
  var html = '<button class="b" type="button" aria-haspopup="true" aria-expanded="false"><span class="g"><i></i><i></i><i></i><i></i></span>GAMES</button><div class="p" role="menu" aria-label="Games menu">' +
    '<div class="acts"><a class="home" href="/" role="menuitem">Home</a><button type="button" data-act="restart" role="menuitem">Restart</button><button type="button" data-act="resume" role="menuitem">Continue</button></div>' +
    (window.PYG ? '<label class="lg">Language <select translate="no">' + Object.keys(PYG.LANGS).map(function (k) { return '<option value="' + k + '"' + (k === PYG.lang ? ' selected' : '') + '>' + PYG.LANGS[k] + '</option>'; }).join('') + '</select></label>' : '') +
    (document.getElementById('about') ? '<button type="button" class="fbk abt" data-act="about" role="menuitem">About &amp; how to play</button>' : '') +
    '<button type="button" class="fbk" data-act="feedback" role="menuitem">Send feedback</button>' +
    '<button type="button" class="fbk sync" data-act="sync" role="menuitem">Sync progress</button>' +
    '<button type="button" class="fbk" data-act="app" role="menuitem" hidden>Get the app \u00b7 play offline</button>' +
    '<div class="h">Play another game</div>';
  similar().forEach(function (g) {
    html += '<a href="/' + g.slug + '/" data-rec="' + g.slug + '" role="menuitem" style="--acc:' + g.acc + '"><img src="/img/' + g.slug + '.jpg" alt="" loading="lazy"><span><b>' + g.name + '</b><small>' + g.tag + '</small></span></a>';
  });
  nav.innerHTML = html + '</div>';
  var langSel = nav.querySelector('.lg select');
  if (langSel) { // keys pressed on the list must not reach the game
    ['keydown', 'keyup', 'pointerdown', 'mousedown', 'touchstart', 'click'].forEach(function (t) { langSel.addEventListener(t, function (e) { e.stopPropagation(); }); });
    langSel.addEventListener('change', function () { PYG.set(langSel.value); });
  }
  var btn = nav.querySelector('.b');
  function setOpen(o) { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  // keep taps and keys on the menu away from the game underneath
  ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'click', 'keydown'].forEach(function (t) { nav.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
  btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
  nav.querySelector('[data-act="restart"]').addEventListener('click', function () { track('game_restart', { result: 'menu' }); setTimeout(function () { location.reload(); }, 150); });
  var ab = nav.querySelector('[data-act="about"]'); if (ab) ab.addEventListener('click', function () { setOpen(false); openAbout(); });
  // a game picked from a suggestion: the menu, the card after a round, or the about panel
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-rec]'); if (!a) return;
    var to = null; GAMES.forEach(function (g) { if (g.slug === a.getAttribute('data-rec')) to = g; });
    var where = a.closest('#pyg-rec') ? 'after_round' : a.closest('#about') ? 'about_panel' : 'games_menu';
    if (to) track('game_recommendation_click', { game_id: to.slug, game_title: to.name, game_category: to.tag, result: where });
  }, true);
  nav.querySelector('[data-act="resume"]').addEventListener('click', function () { setOpen(false); btn.focus(); });
  var appBtn = nav.querySelector('[data-act="app"]');
  function appShow() { appBtn.hidden = !(window.PYGInstall && !PYGInstall.installed()); }
  if (window.PYGInstall) { appShow(); PYGInstall.onChange(appShow); } else addEventListener('pyg:install', function () { appShow(); PYGInstall.onChange(appShow); }, { once: true });
  appBtn.addEventListener('click', function () { setOpen(false); if (window.PYGInstall) PYGInstall.open('games_menu'); });
  // the feedback box: loaded on first use; in a language other than English it opens on "Translation fix"
  nav.querySelector('[data-act="feedback"]').addEventListener('click', function () {
    setOpen(false);
    var go = function () { window.PYGFeedback.open({ game: me ? here : 'other', kind: window.PYG && PYG.lang !== 'en' ? 'translation' : 'bug' }); };
    if (window.PYGFeedback) return go();
    var s = document.createElement('script'); s.src = '/feedback.js'; s.onload = go; document.head.appendChild(s);
  });
  nav.querySelector('[data-act="sync"]').addEventListener('click', function () { setOpen(false); loadSync(function () { PYGSync.open(); }); });
  document.addEventListener('pointerdown', function (e) { if (!nav.contains(e.target)) setOpen(false); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); } }, true);
  function add() { document.body.appendChild(nav); }
  document.body ? add() : document.addEventListener('DOMContentLoaded', add);

  // ---------- about the game: the page's own #about section, shown as a full-screen panel ----------
  // The text is in the page itself (written by seo/build.mjs), so search engines read it; here it just opens and closes.
  var about = document.getElementById('about'), aboutFrom = null;
  function openAbout() {
    if (!about) return; aboutFrom = document.activeElement; about.hidden = false; about.scrollTop = 0;
    if (location.hash !== '#about') try { history.replaceState(null, '', location.pathname + location.search + '#about'); } catch (e) {}
    var h = about.querySelector('h1'); if (h) h.focus({ preventScroll: true });
  }
  function closeAbout() {
    if (!about || about.hidden) return; about.hidden = true;
    if (location.hash === '#about') try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (aboutFrom && aboutFrom.focus) try { aboutFrom.focus({ preventScroll: true }); } catch (e) {}
  }
  if (about) {
    // taps, scrolls and keys inside the panel stay away from the game underneath
    ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'keydown', 'keyup', 'wheel'].forEach(function (t) {
      about.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
    });
    about.insertAdjacentHTML('afterbegin', '<button type="button" class="pyg-x" aria-label="Close and play">\u2715</button>');
    about.querySelector('.pyg-x').addEventListener('click', closeAbout);
    about.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAbout(); });
    var pl = about.querySelector('.pyg-play'); if (pl) pl.addEventListener('click', function (e) { e.preventDefault(); closeAbout(); });
    var sh = about.querySelector('.pyg-share');
    if (sh) sh.parentNode.insertBefore(waLink('pyg-wa', 'WhatsApp', 'about'), sh.nextSibling);
    if (sh) sh.addEventListener('click', function () {
      var url = (document.querySelector('link[rel=canonical]') || {}).href || location.href.split('#')[0], title = me ? me.name + ' \u00b7 Play Your Game' : document.title;
      if (navigator.share) { navigator.share({ title: title, text: me ? 'Play ' + me.name + ', free in your browser' : title, url: url }).catch(function () {}); return; }
      var done = function () { sh.textContent = 'Link copied'; setTimeout(function () { sh.textContent = 'Share'; }, 2000); };
      track('game_share', { result: 'copy_link' });
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done).catch(function () { prompt('Copy this link', url); });
      else prompt('Copy this link', url);
    });
    if (location.hash === '#about') openAbout();
    addEventListener('hashchange', function () { if (location.hash === '#about') openAbout(); });
  }

  // ---------- install: offered once a game has been finished, never as a popup ----------
  addEventListener('appinstalled', function () { var b = document.querySelector('#pyg-rec .in2'); if (b) b.remove(); });
  function canInstall() { return !!window.PYGInstall && PYGInstall.can(); }

  // ---------- after results: similar games, in a small corner card ----------
  var rec = null, resultsAt = 0, recDone = false;
  function showRec() {
    if (rec || recDone || !me) return; recDone = true;
    var list = similar().slice(0, 3), h = '<div class="hd"><span>More like ' + me.name + '</span><button class="x" type="button" aria-label="Close suggestions">\u2715</button></div><div class="ls">';
    list.forEach(function (g) { h += '<a href="/' + g.slug + '/" data-rec="' + g.slug + '" style="--acc:' + g.acc + '"><img src="/img/' + g.slug + '.jpg" alt="" loading="lazy"><b>' + g.name + '</b></a>'; });
    h += '</div><a class="wa" href="#">Challenge friends on WhatsApp</a>' + (canInstall() ? '<button class="in2" type="button">Get the app \u00b7 play offline</button>' : '');
    rec = document.createElement('aside'); rec.id = 'pyg-rec'; rec.setAttribute('aria-label', 'Games like this one'); rec.innerHTML = h;
    ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'click', 'keydown'].forEach(function (t) { rec.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    rec.insertAdjacentHTML('afterbegin', '<button class="tg" type="button" aria-expanded="false">More games \u25b8</button>');
    rec.querySelector('.tg').addEventListener('click', function () { rec.classList.add('open'); var a = rec.querySelector('.ls a'); if (a) a.focus(); });
    rec.querySelector('.x').addEventListener('click', hideRec);
    var wa = rec.querySelector('.wa'); wa.replaceWith(waLink('wa', wa.textContent, 'results'));
    var ib = rec.querySelector('.in2');
    if (ib) ib.addEventListener('click', function () { if (window.PYGInstall) PYGInstall.open('after_round'); ib.remove(); });
    document.body.appendChild(rec); requestAnimationFrame(function () { if (rec) rec.classList.add('in'); });
  }
  function hideRec() { if (!rec) return; var r = rec; rec = null; r.classList.remove('in'); setTimeout(function () { r.remove(); }, 300); }

  // hide while playing; a game without window.game keeps the button visible
  var lastScene = null, PLAYING = { play: 1, race: 1, ride: 1, vs: 1 }, ENDED = { results: 1, result: 1, over: 1, mresult: 1, photo: 1 }, lastLevel = null, lastEnd = 0;
  addEventListener('pyg:level', function (e) { lastLevel = { d: e.detail || {}, at: Date.now() }; });
  // start, pause, finish and play-again, read from the scene each game already reports (window.game.scene)
  function sceneEvent(s, was) {
    if (PLAYING[s] && !PLAYING[was] && was !== 'pause') {
      if (ENDED[was] || Date.now() - lastEnd < 1500) track('game_restart', { result: 'play_again' }); else track('game_start');
    } else if (s === 'pause' && PLAYING[was]) track('game_pause');
    else if (ENDED[s] && !ENDED[was]) {
      lastEnd = Date.now(); if (window.PYGSync) setTimeout(PYGSync.now, 1500); // a finished round goes to the other devices
      var lv = lastLevel && Date.now() - lastLevel.at < 6000 ? lastLevel.d : null;
      track('game_complete', { level_or_mode: lv && lv.level != null ? lv.level : null, result: lv ? 'finished' : 'ended' });
    }
  }
  setInterval(function () {
    var g = window.game, s = g && g.scene, off = !!(s && ACTIVE[s]);
    if (s !== lastScene && s) { try { sceneEvent(s, lastScene); } catch (e) {} }
    nav.classList.toggle('off', off); if (off) setOpen(false);
    // games with no level hook of their own: a trip to the results screen counts as one finished level
    if (WATCH[here] && s !== lastScene && s === 'results' && lastScene) levelDone(WATCH[here]);
    if (s !== lastScene) { if (RESULTS[s]) { resultsAt = Date.now(); recDone = false; } else hideRec(); }
    // the suggestion card waits for the review popup, and only comes while the results screen is up
    if (RESULTS[s] && !rec && !recDone && !open && Date.now() - resultsAt > 2600) showRec();
    lastScene = s;
  }, 250);

  // a game that reports no scene: its first tap or key press counts as the start
  function firstInput(e) {
    if (window.game && window.game.scene) return off2();
    var t = e.target; if (nav.contains(t) || (about && about.contains(t)) || (t.closest && t.closest('#pyg-rec,#pyg-rv,#pyg-fb'))) return;
    track('game_start', { result: 'first_input' }); off2();
  }
  function off2() { removeEventListener('pointerdown', firstInput, true); removeEventListener('keydown', firstInput, true); }
  if (me) { addEventListener('pointerdown', firstInput, true); addEventListener('keydown', firstInput, true); }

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
