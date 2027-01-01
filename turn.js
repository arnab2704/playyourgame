// Play Your Game: games drawn for a phone held sideways, playable with the phone upright and its screen rotation locked.
// Loaded in the <head> of those games, right after the search block (<!-- /seo -->), before anything of the game itself.
// On a phone or tablet held upright it shows an upright start card (picture, name, Play), and:
//   <script src="/turn.js"></script>             runs the game in a frame turned a quarter, so the game sees a sideways screen
//   <script src="/turn.js" data-cover></script>  only the card: the game already turns its own picture (Scooter Safar, Garma Garam, Sarpat)
// Where the browser allows it, Play also goes full screen and turns the screen itself; the frame then stands straight.
// Search engines, computers and phones already held sideways get the page as it always was.
(function () {
  var me = document.currentScript, cover = me && me.hasAttribute('data-cover'), up = null;
  try { if (window.parent !== window && window.parent.PYG_TURN === 1) up = window.parent; } catch (e) {}

  // ---------- inside the turned frame: the page around it owns full screen, the address and where the visit came from ----------
  if (up) {
    window.PYG_TURNED = 1; var D = Document.prototype, U = up.document;
    try {
      Object.defineProperty(document, 'referrer', { get: function () { return U.referrer; } });
      Object.defineProperty(document, 'fullscreenElement', { get: function () { return U.fullscreenElement ? document.documentElement : null; } });
      if (U.documentElement.requestFullscreen) Element.prototype.requestFullscreen = function (o) { return U.documentElement.requestFullscreen(o); };
      if (D.exitFullscreen) document.exitFullscreen = function () { return U.exitFullscreen(); };
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock = function (o) { return up.screen.orientation.lock(o); };
      if (up.PYG_BIP) window.PYG_BIP = up.PYG_BIP;
    } catch (e) {}
    // a link to another page leaves the frame
    addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download')) return;
      if (a.origin === location.origin && a.pathname === location.pathname && a.hash) return;
      a.target = '_top';
    }, true);
    return;
  }
  if (window.top !== window || /bot|crawl|spider|slurp|inspectiontool|lighthouse|externalhit/i.test(navigator.userAgent)) return;
  if (!matchMedia('(orientation: portrait)').matches || !matchMedia('(pointer: coarse)').matches) return;

  // ---------- the start card ----------
  var slug = location.pathname.replace(/^\/(hi|bn|or|ta|te|kn)(?=\/)/, '').split('/').filter(Boolean)[0];
  var name = document.title.split(/\s[\u2013\u2014|]\s/)[0];
  var css = '#pyg-start{position:fixed;inset:0;z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;box-sizing:border-box;padding:24px calc(20px + env(safe-area-inset-right)) calc(24px + env(safe-area-inset-bottom)) calc(20px + env(safe-area-inset-left));background:#0c1024;color:#fff;font:600 16px/1.45 system-ui,sans-serif;text-align:center;overflow:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}'
    + '#pyg-start img{width:min(100%,420px);aspect-ratio:16/9;height:auto;object-fit:cover;border-radius:18px;border:1px solid #ffffff33}'
    + '#pyg-start h1{margin:0;font:800 34px/1.15 system-ui,sans-serif;color:#ffd23f;text-shadow:none}'
    + '#pyg-start button{width:min(100%,340px);min-height:68px;border:0;border-radius:99px;background:#b9f227;color:#0b120a;font:800 24px/1.2 system-ui,sans-serif;cursor:pointer}'
    + '#pyg-start button:focus-visible{outline:3px solid #fff;outline-offset:3px}'
    + '#pyg-start .how{display:flex;align-items:center;gap:14px;max-width:340px;text-align:left;margin:0}#pyg-start .how b{display:block;font-size:17px}#pyg-start .how span{color:#c9cfe6;font-size:15px}'
    + '#pyg-start svg{flex:none;width:52px;height:52px}#pyg-start svg g{transform-origin:26px 26px;animation:pygt 2.6s ease-in-out infinite}@keyframes pygt{0%,25%{transform:none}55%,90%{transform:rotate(-90deg)}100%{transform:none}}'
    + '@media (prefers-reduced-motion:reduce){#pyg-start svg g{animation:none;transform:rotate(-90deg)}}'
    + '#pyg-start a{color:#c9cfe6;padding:12px;font-size:15px}';
  function card(then) {
    var c = document.createElement('div'); c.id = 'pyg-start';
    c.innerHTML = '<img alt="" width="640" height="360"><h1 translate="no"></h1><button type="button">Play</button>'
      + '<p class="how"><svg viewBox="0 0 52 52" aria-hidden="true"><g><rect x="15" y="5" width="22" height="42" rx="5" fill="none" stroke="#ffd23f" stroke-width="3"/><circle cx="26" cy="41" r="1.8" fill="#ffd23f"/></g></svg>'
      + '<span><b>Turn your phone sideways</b><span>It works even if your screen does not turn by itself.</span></span></p><a href="/">All games</a>';
    c.querySelector('img').src = '/img/' + slug + '.jpg'; c.querySelector('h1').textContent = name;
    ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (t) { c.addEventListener(t, function (e) { e.stopPropagation(); }); }); // not a tap on the game below
    c.querySelector('button').addEventListener('click', function () {
      wide(); c.remove(); then && then();
    });
    document.body.appendChild(c);
  }
  // full screen and a turned screen, where the browser can (most Android browsers; not iPhones, not every app's own browser)
  function wide() {
    var lock = function () { try { var p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(function () {}); } catch (e) {} };
    try { var r = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (r && r.then) r.then(lock, function () {}); } catch (e) {}
  }

  if (cover) {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    if (document.body) card(); else addEventListener('DOMContentLoaded', function () { card(); });
    return;
  }

  // ---------- the turned frame ----------
  // the rest of this page becomes plain hidden text that runs nothing; the same page opens in the frame instead
  window.PYG_TURN = 1;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.PYG_BIP = e; try { frame.contentWindow.PYG_BIP = e; } catch (x) {} });
  document.write('<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"><meta name="theme-color" content="#0c1024"><link rel="icon" href="/favicon.ico">'
    + '<style>html,body{margin:0;height:100%;background:#000;overflow:hidden;overscroll-behavior:none}'
    + '#pyg-box{position:fixed;top:env(safe-area-inset-top);right:0;bottom:env(safe-area-inset-bottom);left:0;overflow:hidden}'
    + '#pyg-box iframe{position:absolute;top:0;left:0;border:0;transform-origin:0 0;background:#000}' + css + '</style></head><body>'
    + '<div id="pyg-box"><iframe id="pyg-frame" allow="fullscreen; autoplay; screen-wake-lock; web-share; clipboard-write; gyroscope; accelerometer"></iframe></div><plaintext hidden translate="no">');
  var box = document.getElementById('pyg-box'), frame = document.getElementById('pyg-frame');
  function fit() {
    var w = box.clientWidth, h = box.clientHeight, turn = h > w;
    frame.style.width = (turn ? h : w) + 'px'; frame.style.height = (turn ? w : h) + 'px';
    frame.style.transform = turn ? 'translateX(' + w + 'px) rotate(90deg)' : 'none';
  }
  fit(); addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(box);
  frame.title = name; frame.src = location.href;
  addEventListener('DOMContentLoaded', function () { var p = document.querySelector('plaintext'); if (p) p.remove(); });
  card(function () { try { frame.contentWindow.focus(); } catch (e) {} });
})();
