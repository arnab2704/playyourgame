// Play Your Game: one language for the whole site. Load it first in every page's <head>: <script src="/lang.js"></script>
// The games are written in English. This file swaps each piece of text for the player's language as it is drawn
// (canvas) or added to the page (HTML). Dictionaries: /lang/<code>/common.js for everything, /lang/<code>/<game>.js per game;
// they are built from lang/src by `node lang/build.mjs`. Text without a translation stays in English.
(function () {
  if (window.PYG) return;
  var LANGS = { en: 'English', hi: 'हिन्दी', bn: 'বাংলা', or: 'ଓଡ଼ିଆ', ta: 'தமிழ்', te: 'తెలుగు', kn: 'ಕನ್ನಡ' };
  var DONE = ['baoli', 'barf-ladai', 'bokaata', 'chhalaang', 'chhota-chef', 'chhupan-chhupai', 'drone-rush', 'ek-tappa', 'garma-garam', 'ghat-chadhai', 'gudiya-ghar', 'gudiya-ki-shaadi', 'gulel', 'gully-rumble', 'gyaan-yatra', 'hariyali', 'jyoti-daud', 'kanche', 'lakshya', 'last-light', 'ludo-quest', 'mausam', 'maut-ka-kuan', 'mela-darts', 'mohalla-match', 'murga-jhapat', 'nahar', 'navratna', 'rambaan', 'rangoli-drop', 'sarpat', 'scooter-safar', 'shatranj', 'striker-saga', 'tuktuk-dash', 'vallam-kali']; // games with a dictionary of their own; filled in by the build
  var KEY = 'pyg-lang', lang = 'en', chosen = null;
  try { chosen = localStorage.getItem(KEY); } catch (e) {}
  var asked = /[?&]lang=([a-z]{2})\b/.exec(location.search);
  // a page of its own in a language (/hi/ek-tappa/, made by seo/build.mjs) is always in that language, and makes it the choice
  var PRE = /^\/(hi|bn|or|ta|te|kn)(?=\/)/, at = PRE.exec(location.pathname);
  if (at) { lang = at[1]; try { localStorage.setItem(KEY, lang); } catch (e) {} }
  else if (asked && LANGS[asked[1]]) lang = asked[1];
  else if (chosen && LANGS[chosen]) lang = chosen;
  else { // first visit: the first language of the device that the site has
    var ls = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < ls.length; i++) { var l = String(ls[i]).slice(0, 2).toLowerCase(); if (LANGS[l]) { lang = l; break; } }
  }
  var exact = Object.create(null), pats = [], cache = new Map(), missing = null;
  var NUM = /\d[\d,.:]*\d|\d/g, LATIN = /[A-Za-z]/, BREAK = /( {2,}|\s*·\s*)/;
  if (/[?&]langdebug\b/.test(location.search)) missing = {};
  function norm(k) { return k.trim().toLowerCase(); }
  function add(d) {
    for (var k in d) {
      exact[norm(k)] = d[k];
      if (k.indexOf('{}') >= 0 && k.replace(/\{\}/g, '').trim().length > 1) {
        pats.push({ re: new RegExp('^' + norm(k).split('{}').map(function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('(.+?)') + '$', 'i'), v: d[k], n: k.length });
      }
    }
    pats.sort(function (a, b) { return b.n - a.n; }); cache.clear();
  }
  // "{}" takes the pieces in order, "{2}" the second piece
  function fill(v, parts) { var i = 0; return v.replace(/\{(\d?)\}/g, function (_, n) { var p = parts[n ? n - 1 : i++]; return p == null ? '' : p; }); }
  function look(s) {
    var k = norm(s), v = exact[k]; if (v != null) return v;
    var nums = k.match(NUM);
    if (nums) { v = exact[k.replace(NUM, '{}')]; if (v != null) return fill(v, nums); }
    return null;
  }
  function one(s, deep) {
    var v = look(s); if (v != null) return v;
    for (var i = 0; i < pats.length; i++) {
      var m = pats[i].re.exec(s.trim());
      if (m && m.slice(1).some(function (p) { return BREAK.test(p); })) continue; // never match across " · "
      if (m) return fill(pats[i].v, m.slice(1).map(function (p) { return !LATIN.test(p) ? p : deep < 3 ? whole(p, deep + 1) : look(p) || p; }));
    }
    return null;
  }
  function whole(s, deep) {
    var v = one(s, deep); if (v != null) return v;
    if (BREAK.test(s.trim())) { // a row of pieces: change it only when at least half of them have a translation
      var all = 0, got = 0, row = s.split(BREAK).map(function (p) { if (!LATIN.test(p)) return p; var w = whole(p, deep + 1); all++; if (w !== p) got++; return w; }).join('');
      return got * 2 >= all ? row : s;
    }
    if (deep < 2 && s.indexOf(', ') > 0 && s.length < 80) { // lists of known words: "Red, Green"
      var ps = s.split(', ').map(function (p) { return LATIN.test(p) ? one(p, 3) : p; });
      if (ps.every(function (p) { return p != null; })) return ps.join(', ');
    }
    v = joined(s, deep); if (v != null) return v;
    if (missing) missing[s] = (missing[s] || 0) + 1;
    return s;
  }
  function known(p, deep) { if (!LATIN.test(p)) return p; var w = one(p, 3); if (w != null) return w; if (p.indexOf(', ') > 0) { var ps = p.split(', ').map(function (q) { return one(q, 3); }); if (ps.every(function (q) { return q != null; })) return ps.join(', '); } return joined(p, deep + 1); }
  // known pieces put together: "Delhi: Cold morning", "Clear. Dry roads.", "Hit a vehicle!" (all or nothing)
  function joined(s, deep) {
    if (deep > 2) return null; var m, a, b;
    if ((m = /^(.+?[.!?]) (\S.*)$/.exec(s))) { a = known(m[1], deep); b = a != null ? known(m[2], deep) : null; if (b != null) return a + ' ' + b; return null; }
    if ((m = /^(.+)([.!?])$/.exec(s))) { a = known(m[1], deep); return a == null ? null : a + (m[2] === '.' && /^(hi|bn|or)$/.test(lang) ? '\u0964' : m[2]); }
    if ((m = /^(.+?): (.+)$/.exec(s))) { a = known(m[1], deep); b = a != null ? known(m[2], deep) : null; if (b != null) return a + ': ' + b; }
    return null;
  }
  var off = false;
  function raw(fn) { var o = off; off = true; try { return fn(); } finally { off = o; } } // a game's logo keeps its own letters
  function t(s) {
    if (off || lang === 'en' || typeof s !== 'string' || s.length < 2 && !exact[norm(s)] || !LATIN.test(s)) return s;
    var v = cache.get(s); if (v !== undefined) return v;
    var a = /^\s*/.exec(s)[0], b = s.trim() ? /\s*$/.exec(s)[0] : ''; v = whole(s.trim(), 0);
    v = v === s.trim() ? s : a + v + b;
    if (cache.size > 4000) cache.clear(); cache.set(s, v); return v;
  }
  function set(l) { if (!LANGS[l]) return; try { localStorage.setItem(KEY, l); } catch (e) {} var u = new URL(location.href); u.searchParams.delete('lang'); if (at && l !== at[1]) u.pathname = u.pathname.replace(PRE, '') || '/'; var w = window.PYG_TURNED ? parent : window; u.href === location.href ? w.location.reload() : w.location.replace(u.href); }
  window.PYG = { lang: lang, LANGS: LANGS, t: t, raw: raw, add: add, set: set, missing: missing };
  if (lang === 'en') return;

  document.documentElement.lang = lang;
  var slug = location.pathname.replace(PRE, '').split('/').filter(Boolean)[0] || '', files = ['common'];
  if (DONE.indexOf(slug) >= 0) files.push(slug);
  files.forEach(function (f) { document.write('<script src="/lang/' + lang + '/' + f + '.js"><\/script>'); }); // before the game's own scripts run

  // ---------- canvas ----------
  // A translation can be longer than the English the layout was made for: shrink it to fit, down to 70%.
  [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D].forEach(function (C) {
    if (!C) return; var p = C.prototype, F = p.fillText, S = p.strokeText, M = p.measureText, sizes = new Map();
    function plan(c, s, v) {
      var font = c.font, k = font + '|' + s, q = sizes.get(k); if (q) return q;
      var px = parseFloat((/([\d.]+)px/.exec(font) || [0, 16])[1]), w0 = M.call(c, s).width, w1 = M.call(c, v).width, room = w0 * 1.18 + px * 1.1;
      q = { font: font }; if (w1 > room) q.font = font.replace(/([\d.]+)px/, (px * Math.max(0.7, room / w1)).toFixed(2) + 'px');
      if (sizes.size > 3000) sizes.clear(); sizes.set(k, q); return q;
    }
    function draw(fn) {
      return function (s, x, y, max) {
        s = String(s); var v = t(s); if (v === s) return max === undefined ? fn.call(this, s, x, y) : fn.call(this, s, x, y, max);
        var ls = this.letterSpacing; if (ls && ls !== '0px') this.letterSpacing = '0px'; // spacing pulls joined letters apart
        var f = this.font, q = plan(this, s, v); if (q.font !== f) this.font = q.font;
        max === undefined ? fn.call(this, v, x, y) : fn.call(this, v, x, y, max);
        if (q.font !== f) this.font = f; if (ls && ls !== '0px') this.letterSpacing = ls;
      };
    }
    p.fillText = draw(F); p.strokeText = draw(S);
    p.measureText = function (s) { s = String(s); var v = t(s); if (v === s) return M.call(this, s); var f = this.font, q = plan(this, s, v); if (q.font === f) return M.call(this, v); this.font = q.font; var m = M.call(this, v); this.font = f; return m; };
  });

  // ---------- HTML ----------
  var ours = slug === 'mohalla-match'; // that page belongs to React: touch only the site's own cards in it
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
  function node(n) {
    if (ours) { var at = n.nodeType === 1 ? n : n.parentNode; if (!at || !at.closest || !at.closest('[id^=pyg-]')) return; }
    if (n.nodeType === 3) { var e = n.parentNode; if (!e || SKIP[e.nodeName] || e.closest && e.closest('[translate=no]')) return; var s = n.nodeValue, v = t(s.replace(/\s+/g, ' ')); if (v !== s.replace(/\s+/g, ' ')) n.nodeValue = v; return; }
    if (n.nodeType !== 1 || SKIP[n.nodeName]) return;
    ['aria-label', 'title', 'placeholder'].forEach(function (a) { var s = n.getAttribute(a); if (s) { var v = t(s); if (v !== s) n.setAttribute(a, v); } });
    if (n.hasAttribute('data-t')) { var h = n.textContent.replace(/\s+/g, ' '), w = t(h); if (w !== h) { n.textContent = w; return; } } // a heading cut into coloured pieces is one sentence
    for (var c = n.firstChild; c; c = c.nextSibling) node(c);
  }
  new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') node(m.target); else m.addedNodes.forEach(node); }); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
