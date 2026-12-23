// Play Your Game: "Get the app". The home page and nav.js (in every game) load this and call PYGInstall.open(where).
// Where the browser offers its own install (Chrome, Edge, Samsung Internet), one tap opens it. Everywhere else a
// short card says what to tap in that browser. Inside WhatsApp, Instagram or Facebook, which cannot install
// anything, it offers to open the page in Chrome first. Pages catch the browser's offer early as window.PYG_BIP,
// because it can come before this file has loaded.
(function () {
  if (window.PYGInstall) return;
  var n = navigator, ua = n.userAgent || '';
  var android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1);
  // in-app browsers: Android WebView ("; wv)"), Facebook, Instagram, Messenger, Snapchat, LINE and WhatsApp's own
  var inApp = /; wv\)|FBAN|FBAV|FB_IAB|Instagram|Snapchat|Line\/|WhatsApp/i.test(ua);
  var samsung = /SamsungBrowser/i.test(ua), firefox = /Firefox|FxiOS/i.test(ua), opera = /OPR\/|Opera/i.test(ua), mi = /MiuiBrowser|XiaoMi/i.test(ua);
  var standalone = function () { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || n.standalone === true; };
  var offer = window.PYG_BIP || null, subs = [], box = null, back = null;
  function track(e, p) { try { window.PYGA.track(e, p); } catch (x) {} }
  function tell() { subs.forEach(function (f) { try { f(); } catch (e) {} }); }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); offer = window.PYG_BIP = e; tell(); refresh(); });
  addEventListener('appinstalled', function () { offer = window.PYG_BIP = null; close(); tell(); });

  var css =
    '#pyg-in{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:flex-end;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));background:rgba(4,5,14,.72);font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#f9f8ff;touch-action:manipulation}' +
    '@media (min-width:640px){#pyg-in{align-items:center}}' +
    '#pyg-in *{box-sizing:border-box}' +
    '#pyg-in .bx{width:min(460px,100%);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:20px;border-radius:20px;background:#121324;border:2px solid rgba(169,255,69,.5);box-shadow:0 16px 40px rgba(0,0,0,.55)}' +
    '#pyg-in h2{margin:0 0 4px;font:900 22px/1.15 "Arial Black","Segoe UI Black",system-ui,sans-serif;letter-spacing:.3px;text-transform:uppercase;color:#a9ff45}' +
    '#pyg-in .sub{margin:0 0 14px;color:#c3c3d2;font-size:15px}' +
    '#pyg-in ol{margin:0 0 14px;padding:0;list-style:none;counter-reset:s}' +
    '#pyg-in li{counter-increment:s;display:flex;gap:12px;align-items:flex-start;margin:0 0 10px;padding:12px;border-radius:14px;background:#1a1b33;font-size:16px}' +
    '#pyg-in li::before{content:counter(s);flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#a9ff45;color:#0b120a;font-weight:900}' +
    '#pyg-in li b{color:#fff}#pyg-in .k{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:26px;padding:0 6px;margin:0 2px;border-radius:7px;background:#2c2d4c;color:#fff;font-weight:900;vertical-align:middle}' +
        '#pyg-in .why{margin:0 0 14px;font-size:13px;color:#aaa9bc}' +
    '#pyg-in .bt{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}' +
    '#pyg-in .bt a,#pyg-in .bt button{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:99px;border:1.5px solid #3a3b58;background:transparent;color:#f9f8ff;font:800 15px system-ui,sans-serif;text-decoration:none;cursor:pointer}' +
    '#pyg-in .bt .go{background:#a9ff45;border-color:#a9ff45;color:#0b120a;flex:1 1 auto}#pyg-in .bt a:focus-visible,#pyg-in .bt button:focus-visible{outline:3px solid #49e7ff;outline-offset:2px}' +
    '#pyg-in [hidden]{display:none!important}';
  // each step is one sentence (data-t), so lang.js translates it whole; menu names stay in English, as most phones show them
  var DOTS = '<b class="k">⋮</b>', LINES = '<b class="k">≡</b>', SHARE = '<b class="k">⬆</b>';
  function steps() {
    if (inApp) return ['Open in Chrome first', [
      'This page is open inside another app, which cannot add games to your home screen.',
      android ? 'Tap <b>Open in Chrome</b> below. If nothing happens, tap ' + DOTS + ' at the top and choose <b>Open in browser</b>.'
        : 'Tap ' + DOTS + ' or ' + SHARE + ' and choose <b>Open in Safari</b> (or Open in browser).',
      'Then tap <b>Get the app</b> again.'], android ? 'chrome' : ''];
    if (ios) return ['Add to Home Screen', [
      'Tap ' + SHARE + ' (Share) at the bottom of Safari, or at the top on iPad.',
      'Scroll down and tap <b>Add to Home Screen</b>.',
      'Tap <b>Add</b>. Play Your Game is now on your home screen.'], ''];
    if (samsung) return ['Add to Home screen', [
      'Tap ' + LINES + ' at the bottom of the screen.',
      'Tap <b>Add page to</b>, then <b>Home screen</b>.',
      'Tap <b>Add</b>. Play Your Game is now on your home screen.'], ''];
    if (android) return ['Add to Home screen', [
      firefox || opera || mi ? 'Tap ' + DOTS + ' at the top or bottom of the browser.' : 'Tap ' + DOTS + ' at the top right of the browser.',
      'Tap <b>Add to Home screen</b> or <b>Install app</b>.',
      'Tap <b>Install</b> or <b>Add</b>. Play Your Game is now on your home screen.'], ''];
    return ['Install on this computer', [
      'In Chrome or Edge, click the install icon at the right end of the address bar.',
      'Or open the browser menu ' + DOTS + ' and choose <b>Install Play Your Game</b> (in Chrome under Cast, save and share).',
      'Click <b>Install</b>. It opens in its own window, like an app.'], ''];
  }
  // Android: the same page in Chrome (an intent link); with no Chrome it stays here
  function chromeLink() { return 'intent://' + location.host + location.pathname + location.search + '#Intent;scheme=https;package=com.android.chrome;end'; }

  function close() { if (!box) return; box.remove(); box = null; if (back && back.focus) try { back.focus(); } catch (e) {} }
  function refresh() { // the browser's own offer arrived while the card was open
    if (!box || !offer) return; var g = box.querySelector('.now'); if (g) g.hidden = false;
  }
  function prompt(where) {
    var e = offer; if (!e) return false; offer = window.PYG_BIP = null;
    var back2 = function () { offer = window.PYG_BIP = e; close(); sheet(where); }; // refused (no real tap): keep the offer, show the steps
    try { var r = e.prompt(); if (r && r.catch) r.catch(back2); } catch (x) { offer = window.PYG_BIP = e; return false; }
    track('pwa_install_prompt_shown', { result: where });
    e.userChoice.then(function (c) {
      var yes = c && c.outcome === 'accepted'; track(yes ? 'pwa_install_accepted' : 'pwa_install_dismissed', { result: where });
      if (!yes) try { localStorage.setItem('pyg-install-later', String(Date.now() + 14 * 864e5)); } catch (x) {}
      tell();
    }).catch(function () {});
    close(); return true;
  }
  function open(where) {
    where = String(where || 'other');
    if (!inApp && offer && prompt(where)) return;
    sheet(where);
  }
  function sheet(where) {
    if (box) return;
    if (!document.getElementById('pyg-in-css')) { var st = document.createElement('style'); st.id = 'pyg-in-css'; st.textContent = css; document.head.appendChild(st); }
    back = document.activeElement;
    var s = steps(), done = standalone();
    track('pwa_install_prompt_shown', { result: done ? 'already' : inApp ? 'help_in_app' : 'help_' + where });
    box = document.createElement('div'); box.id = 'pyg-in';
    box.innerHTML = '<div class="bx" role="dialog" aria-modal="true" aria-labelledby="pyg-in-h">' + (done
      ? '<h2 id="pyg-in-h">Already installed</h2><p class="sub">Play Your Game is already on this device. Open it from your home screen.</p><div class="bt"><button type="button" class="go x">OK</button></div>'
      : '<h2 id="pyg-in-h">' + s[0] + '</h2><p class="sub">Free, with no Play Store and no sign-up. Open your games from the home screen, and play the ones you have opened even without internet.</p>' +
        '<ol>' + s[1].map(function (t) { return '<li><span data-t>' + t + '</span></li>'; }).join('') + '</ol>' +
        '<p class="why">Your stars and levels stay on this device.</p>' +
        '<div class="bt"><button type="button" class="x">Close</button>' +
        (s[2] === 'chrome' ? '<a class="go" href="' + chromeLink() + '">Open in Chrome</a>' : '') +
        '<button type="button" class="go now"' + (offer && !inApp ? '' : ' hidden') + '>Install now</button></div>') + '</div>';
    ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'touchmove', 'click', 'wheel', 'contextmenu'].forEach(function (t) {
      box.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: t !== 'keydown' && t !== 'click' });
    });
    box.addEventListener('click', function (e) {
      var t = e.target;
      if (t === box || (t.classList && t.classList.contains('x'))) close();
      else if (t.classList && t.classList.contains('now')) prompt(where);
      else if (t.closest && t.closest('a.go')) track('pwa_install_prompt_shown', { result: 'open_in_chrome' });
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } });
    document.body.appendChild(box);
    var f = box.querySelector('.go:not([hidden]), .x'); if (f) f.focus();
  }
  window.PYGInstall = {
    open: open,
    // worth offering: not installed yet, and not put off in the last 14 days
    can: function () { var later = 0; try { later = Number(localStorage.getItem('pyg-install-later') || 0); } catch (e) {} return !standalone() && later < Date.now(); },
    installed: standalone,
    offered: function () { return !!offer; },
    phone: android || ios,
    onChange: function (f) { subs.push(f); }
  };
  try { dispatchEvent(new Event('pyg:install')); } catch (e) {}
})();
