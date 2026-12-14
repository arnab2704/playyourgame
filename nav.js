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
  setInterval(function () {
    var g = window.game, s = g && g.scene, off = !!(s && ACTIVE[s]);
    nav.classList.toggle('off', off); if (off) setOpen(false);
  }, 250);
})();
