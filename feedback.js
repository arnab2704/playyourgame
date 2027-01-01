// Play Your Game: the "Send feedback" box. nav.js (in every game) and the home page load it on first use and call
// PYGFeedback.open({ game, kind }). It posts to /api/feedback; the notes show on /admin/.
// The box keeps every key and tap to itself, so the game underneath never moves while someone types.
// Without internet a note waits on this device (pyg-fb-q, at most 10) and goes by itself once the internet is back:
// nav.js and the home page load this file at start whenever a note is waiting.
(function () {
  if (window.PYGFeedback) return;
  var n = navigator;
  var DEV = /iPad|Tablet|PlayBook|Silk|^(?!.*Mobile).*Android/i.test(n.userAgent) || (/Macintosh/.test(n.userAgent) && n.maxTouchPoints > 1) ? 'tablet' : /Mobi|iPhone|Android/i.test(n.userAgent) ? 'phone' : 'computer';
  var KINDS = [['translation', 'Translation fix'], ['bug', 'Something is wrong'], ['idea', 'An idea'], ['other', 'Other']];
  var css =
    '#pyg-fb{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));background:rgba(4,5,14,.72);font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#f9f8ff;touch-action:manipulation}' +
    '#pyg-fb *{box-sizing:border-box}' +
    '#pyg-fb .bx{width:min(480px,100%);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:20px;border-radius:18px;background:#121324;border:2px solid rgba(169,255,69,.5);box-shadow:0 16px 40px rgba(0,0,0,.55)}' +
    '#pyg-fb h2{margin:0 0 4px;font:900 22px/1.15 "Arial Black","Segoe UI Black",system-ui,sans-serif;letter-spacing:.3px;text-transform:uppercase;color:#a9ff45}' +
    '#pyg-fb .sub{margin:0 0 14px;color:#c3c3d2;font-size:14px}' +
    '#pyg-fb fieldset{border:0;margin:0 0 12px;padding:0;display:flex;flex-wrap:wrap;gap:8px}#pyg-fb legend{padding:0;margin:0 0 8px;font-weight:700;font-size:14px;color:#c3c3d2}' +
    '#pyg-fb .ch{position:relative}#pyg-fb .ch input{position:absolute;opacity:0;width:1px;height:1px}' +
    '#pyg-fb .ch span{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:99px;border:1.5px solid #3a3b58;background:#1a1b33;font-weight:700;font-size:15px;cursor:pointer}' +
    '#pyg-fb .ch input:checked+span{background:#a9ff45;border-color:#a9ff45;color:#0b120a}#pyg-fb .ch input:focus-visible+span{outline:3px solid #49e7ff;outline-offset:2px}' +
    '#pyg-fb label.f{display:block;margin:0 0 12px;font-weight:700;font-size:14px;color:#c3c3d2}' +
    '#pyg-fb input.t,#pyg-fb textarea{display:block;width:100%;margin-top:6px;padding:10px 12px;border-radius:10px;border:1.5px solid #3a3b58;background:#0b0c1c;color:#f9f8ff;font:16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;user-select:text;-webkit-user-select:text}' +
    '#pyg-fb textarea{min-height:96px;resize:vertical}#pyg-fb input.t:focus,#pyg-fb textarea:focus{outline:3px solid #49e7ff;outline-offset:1px;border-color:transparent}' +
    '#pyg-fb .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '#pyg-fb .note{margin:0 0 14px;font-size:13px;color:#aaa9bc}#pyg-fb .note a{color:#49e7ff}' +
    '#pyg-fb .err{margin:0 0 12px;padding:10px 12px;border-radius:10px;background:#3a1230;color:#ffd9ea;font-size:14px}' +
    '#pyg-fb .bt{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}' +
    '#pyg-fb .bt button{min-height:46px;padding:0 20px;border-radius:99px;border:1.5px solid #3a3b58;background:transparent;color:#f9f8ff;font:800 15px system-ui,sans-serif;cursor:pointer}' +
    '#pyg-fb .bt button.go{background:#a9ff45;border-color:#a9ff45;color:#0b120a}#pyg-fb .bt button:disabled{opacity:.55;cursor:default}#pyg-fb .bt button:focus-visible{outline:3px solid #49e7ff;outline-offset:2px}' +
    '#pyg-fb .ok{text-align:center;padding:12px 0 4px}#pyg-fb .ok p{margin:0 0 16px;color:#c3c3d2}#pyg-fb .ok .bt{justify-content:center}' +
    '#pyg-fb [hidden]{display:none!important}';
  var box = null, back = null;

  // ---- notes waiting for the internet ----
  var QK = 'pyg-fb-q', busy = false;
  function qload() { try { var q = JSON.parse(localStorage.getItem(QK)); return Array.isArray(q) ? q : []; } catch (e) { return []; } }
  function qsave(q) { try { if (q.length) localStorage.setItem(QK, JSON.stringify(q.slice(-10))); else localStorage.removeItem(QK); } catch (e) {} }
  function post(body) { return fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { if (r.ok) return; throw r.status; }); }
  function flush() {
    if (busy || n.onLine === false) return; var q = qload(); if (!q.length) return; busy = true;
    var left = [], i = 0;
    (function next() {
      if (i >= q.length) { qsave(left); busy = false; return; }
      var b = q[i++]; post(b).then(next, function (s) { if (typeof s !== 'number' || s >= 500 || s === 429) left.push(b); next(); }); // a refused note (400) is not sent again
    })();
  }
  addEventListener('online', function () { setTimeout(flush, 1500); });
  setTimeout(flush, 2500);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function close() {
    if (!box) return; box.remove(); box = null;
    if (back && back.focus) try { back.focus(); } catch (e) {}
  }
  function open(o) {
    o = o || {}; if (box) return;
    if (!document.getElementById('pyg-fb-css')) { var st = document.createElement('style'); st.id = 'pyg-fb-css'; st.textContent = css; document.head.appendChild(st); }
    back = document.activeElement;
    var kind = KINDS.some(function (k) { return k[0] === o.kind; }) ? o.kind : 'translation';
    box = document.createElement('div'); box.id = 'pyg-fb';
    box.innerHTML = '<div class="bx" role="dialog" aria-modal="true" aria-labelledby="pyg-fb-h"><form novalidate>' +
      '<h2 id="pyg-fb-h">Send feedback</h2><p class="sub">Spotted a wrong word, a problem or have an idea? Tell us. We read every note.</p>' +
      '<fieldset><legend>What is it about?</legend>' + KINDS.map(function (k) { return '<label class="ch"><input type="radio" name="k" value="' + k[0] + '"' + (k[0] === kind ? ' checked' : '') + '><span>' + esc(k[1]) + '</span></label>'; }).join('') + '</fieldset>' +
      '<div class="tr"><label class="f">Text as it appears<input class="t" name="shown" maxlength="300" autocomplete="off"></label>' +
      '<label class="f">Better wording in your language<input class="t" name="better" maxlength="300" autocomplete="off"></label></div>' +
      '<label class="f"><span class="ml">Anything else?</span><textarea name="msg" maxlength="1000"></textarea></label>' +
      '<label class="f">Name or email, only if you want a reply<input class="t" name="contact" maxlength="120" autocomplete="email"></label>' +
      '<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<p class="note">We also receive the game, the language and the kind of device you are on. <a href="/privacy.html#feedback" target="_blank" rel="noopener">Privacy</a></p>' +
      '<p class="err" role="alert" hidden></p>' +
      '<div class="bt"><button type="button" class="x">Cancel</button><button type="submit" class="go">Send</button></div></form>' +
      '<div class="ok" hidden><h2>Thank you!</h2><p>Your note has reached us.</p><div class="bt"><button type="button" class="go x">OK</button></div></div></div>';
    // keep every key, tap and scroll inside the box, away from the game
    ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'touchmove', 'click', 'wheel', 'contextmenu'].forEach(function (t) {
      box.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: t !== 'keydown' && t !== 'click' });
    });
    var form = box.querySelector('form'), err = box.querySelector('.err'), send = box.querySelector('.go'), tr = box.querySelector('.tr'), ml = box.querySelector('.ml'), msg = form.elements.msg;
    function sync() {
      var k = form.querySelector('input[name=k]:checked').value; tr.hidden = k !== 'translation';
      ml.textContent = k === 'translation' ? 'Anything else? (optional)' : 'Your message';
    }
    form.addEventListener('change', sync); sync();
    box.addEventListener('click', function (e) { if (e.target === box || (e.target.classList && e.target.classList.contains('x'))) close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') { // keep the focus inside the box
        var f = [].filter.call(box.querySelectorAll('input:not([tabindex="-1"]),textarea,button,a'), function (x) { return x.offsetParent !== null; });
        if (!f.length) return; var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); err.hidden = true;
      var k = form.querySelector('input[name=k]:checked').value, v = function (x) { return (form.elements[x].value || '').trim(); };
      if (!v('msg') && !(k === 'translation' && (v('shown') || v('better')))) { err.textContent = k === 'translation' ? 'Write the text as it appears, or a better wording.' : 'Write a few words first.'; err.hidden = false; (k === 'translation' ? form.elements.shown : msg).focus(); return; }
      var app = matchMedia('(display-mode: standalone)').matches || n.standalone === true;
      var body = { kind: k, game: o.game || 'other', lang: (window.PYG && PYG.lang) || 'en', dev: DEV, app: app, msg: v('msg'), shown: k === 'translation' ? v('shown') : '', better: k === 'translation' ? v('better') : '', contact: v('contact'), website: form.elements.website.value };
      send.disabled = true;
      var shown = function (txt) { form.hidden = true; var ok = box.querySelector('.ok'); if (txt) ok.querySelector('p').textContent = txt; ok.hidden = false; ok.querySelector('button').focus(); };
      var wait = function () { var q = qload(); q.push(body); qsave(q); shown('No internet right now. Your note is saved on this device and will be sent by itself when you are online.'); };
      if (n.onLine === false) return wait();
      post(body).then(function () { shown(); }, function (s) {
        if (typeof s !== 'number' || s >= 500) return wait(); // no connection, or the server could not save it
        send.disabled = false;
        err.textContent = s === 429 ? 'You have sent a lot of notes. Please try again in an hour.' : 'Could not send. Check your internet connection and try again. Your note is still here.';
        err.hidden = false;
      });
    });
    document.body.appendChild(box);
    var first = form.querySelector('input[name=k]:checked'); if (first) first.focus();
  }
  window.PYGFeedback = { open: open, close: close };
})();
