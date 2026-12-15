// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is seeking hiders who can race you to base, and hiding then sneaking to base for dhappa, fun for a ten-minute session?
// Date: 2026-12-14
// The rules of both modes: seeking as Krishna and hiding as Radha. Runs on the fixed step.
'use strict';

function startLevel(i) {
  seed = (Number(params.get('seed')) || CONFIG.seed) * 7919 + i * 104729;
  const lv = buildLevel(i), L = lv.L, b = lv.base;
  const ground = paintGround(lv);
  const S = state = {
    t: 0, score: 0, gained: '', lv, L, ground, mode: L.mode, phase: 'count',
    countT: L.mode === 'seek' ? tune.count_time : tune.hide_count,
    timeLeft: (L.sun || 0) * tune.sun_mult, timeAll: (L.sun || 0) * tune.sun_mult,
    p: { x: b.x + (L.mode === 'seek' ? 34 : 60), y: b.y + 30, ang: Math.PI / 2, face: 1, moving: false, run: false, ph: 0, act: 0, actSpot: null, hidden: null, noiseT: 0, flute: 0, id: L.mode === 'seek' ? 'krishna' : 'radha' },
    sakhis: [], fx: [], prints: [], msg: '', msgT: 0, msgKey: '', flutes: tune.flute_uses, found: 0, safe: 0,
    susp: 0, maxSusp: 0, k: null, result: null, hintFlags: {}, endT: 0, cam: { x: b.x, y: b.y }, thinkT: 0,
  };
  // the sakhis for this place, each sent to her own hiding place
  const ids = SAKHI_IDS.slice(0, L.sakhis);
  const pool = lv.spots.filter(s => !s.decoy);
  ids.forEach((id, k) => {
    let s = null, best = -1;
    for (let tries = 0; tries < 12; tries++) { // spread them out: prefer spots far from those already taken
      const c = pool[Math.floor(rng() * pool.length)]; if (!c || c.who) continue;
      const d = Math.min(...S.sakhis.map(o => Math.hypot(o.spot.x - c.x, o.spot.y - c.y)), 9999) + rng() * 120;
      if (d > best) { best = d; s = c; }
    }
    if (!s) s = pool.find(c => !c.who); if (!s) return;
    const sk = { id, x: b.x + (k - ids.length / 2) * 30, y: b.y + 20, st: 'hidden', spot: s, path: null, nerves: 0, hintT: tune.hint_every * (0.4 + rng()), face: 1, ph: 0, seat: -1, mark: '' };
    s.who = sk;
    if (S.mode === 'seek') trailPrints(S, b, s);
    sk.st = 'go'; sk.path = findPath(lv, sk.x, sk.y, s.x, s.y + 6); // everyone scurries off while Krishna counts
    S.sakhis.push(sk);
  });
  if (S.mode === 'hide') {
    S.k = { x: b.x - 20, y: b.y + 18, ang: Math.PI / 2, st: 'count', path: null, t: 0, plan: [], planI: 0, target: null, ph: 0, lookA: 0, noiseCool: 0, found: [] };
    say(i === 2 ? 'Hide! Walk to a bush or haystack and press Space' : 'Krishna is counting. Hide!', 'hidecount', 5);
  } else say(i === 0 ? 'Krishna counts... then follow the footprints, or listen for the payal' : 'Ek, do, teen... the sakhis are hiding!', 'count', 4);
  S.cam.x = S.p.x; S.cam.y = S.p.y;
  motesReset(L.light, i === 4); // looks only: paint.js has its own random
  events.push({ type: 'level', i, mode: S.mode });
}
function trailPrints(S, b, s) { // footprints from the base to a hiding place, fading as the search goes on
  const path = findPath(S.lv, b.x, b.y + 20, s.x, s.y + 4); let px = b.x, py = b.y + 20, k = 0;
  const keep = S.L.prints || 0; if (!keep) return;
  for (const q of path) {
    const d = Math.hypot(q.x - px, q.y - py), a = Math.atan2(q.y - py, q.x - px), n = Math.floor(d / 26);
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = px + (q.x - px) * t, y = py + (q.y - py) * t; if (rng() < keep && Math.hypot(x - s.x, y - s.y) > 40) S.prints.push({ x: x + Math.cos(a + 1.57) * (k % 2 ? 4 : -4), y: y + Math.sin(a + 1.57) * (k % 2 ? 4 : -4), a, left: k % 2 }); k++; }
    px = q.x; py = q.y;
  }
}
function say(m, key, dur = 3.5) { const S = state; if (key && S.hintFlags[key]) return; if (key) S.hintFlags[key] = 1; S.msg = m; S.msgT = dur; }
function pop(x, y, text, col = '#fff4d6', life = 1.6) { state.fx.push({ k: 'pop', x, y, text, col, t: 0, life }); }
function ring(x, y, col, life = 1.1, r = 46) { state.fx.push({ k: 'ring', x, y, col, t: 0, life, r }); }
function leaves(x, y, n, col = '#4f9a48') { for (let i = 0; i < n; i++) state.fx.push({ k: 'leaf', x: x + (rng() - 0.5) * 50, y: y - 20 - rng() * 30, vx: (rng() - 0.5) * 120, vy: -40 - rng() * 80, r: rng() * 6, col, t: 0, life: 0.9 + rng() * 0.5 }); }
function notes(x, y, n, col = GOLDC, spread = 1) { for (let i = 0; i < n; i++) state.fx.push({ k: 'note', x: x + (rng() - 0.5) * 40 * spread, y: y - 30, vx: (rng() - 0.5) * 40 * spread, vy: -50 - rng() * 40, col, t: -i * 0.12, life: 1.6 }); }
function seats(S) { const b = S.lv.base, used = S.sakhis.filter(s => s.seat >= 0).length; return { k: used, x: b.x - 120 + (used % 8) * 34 + (used >= 8 ? 17 : 0), y: b.y + 58 + Math.floor(used / 8) * 26 }; }
function sendToBase(S, sk, how) {
  if (sk.spot) { sk.spot.who = null; sk.spot = null; }
  const st = seats(S); sk.seat = st.k; sk.st = how === 'safe' ? 'homeSafe' : 'home'; sk.mark = how;
  sk.path = findPath(S.lv, sk.x, sk.y, st.x, st.y); sk.sx = st.x; sk.sy = st.y;
}
function walkPath(lv, b, speed, dt) { // follow b.path; returns true on arrival
  if (!b.path || !b.path.length) return true;
  const q = b.path[0], dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy), m = speed * dt;
  if (d > 0.01) { b.ang = Math.atan2(dy, dx); b.face = dx >= 0 ? 1 : -1; }
  if (d <= m) { b.x = q.x; b.y = q.y; b.path.shift(); return !b.path.length; }
  b.x += dx / d * m; b.y += dy / d * m; b.ph = (b.ph || 0) + dt * speed * 0.075; return false;
}

// ---- Input to a move --------------------------------------------------------------------------------
function moveInput() {
  let x = 0, y = 0;
  if (down.has('ArrowLeft') || down.has('KeyA')) x -= 1; if (down.has('ArrowRight') || down.has('KeyD')) x += 1;
  if (down.has('ArrowUp') || down.has('KeyW')) y -= 1; if (down.has('ArrowDown') || down.has('KeyS')) y += 1;
  let run = down.has('ShiftLeft') || down.has('ShiftRight');
  if (stick.on) { const m = Math.hypot(stick.dx, stick.dy); if (m > 0.15) { x = stick.dx; y = stick.dy; if (m > 0.82) run = true; } }
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  return { x, y, run: run && m > 0.1, m: Math.min(1, m) };
}
const actPressed = () => pressed('Space') || pressed('KeyE') || vhit.has('act');
const flutePressed = () => pressed('KeyF') || vhit.has('flute');

function movePlayer(S, dt, canMove) {
  const p = S.p, inp = canMove ? moveInput() : { x: 0, y: 0, run: false, m: 0 };
  p.moving = inp.m > 0.1; p.run = inp.run;
  if (p.moving) {
    const sp = (p.run ? tune.run_speed : tune.walk_speed) * Math.max(0.35, inp.m);
    moveBody(S.lv, p, inp.x * sp * dt, inp.y * sp * dt);
    p.ang = Math.atan2(inp.y, inp.x); if (Math.abs(inp.x) > 0.1) p.face = inp.x > 0 ? 1 : -1;
    p.ph += dt * sp * 0.075;
    if (p.run) { p.noiseT -= dt; if (p.noiseT <= 0) { p.noiseT = 0.38; ring(p.x, p.y, '#fff4d6', 0.7, 34); } }
  }
}
function nearestSpot(S, r, filter) { let best = null, bd = r; for (const s of S.lv.spots) { const d = Math.hypot(s.x - S.p.x, s.y - 10 - S.p.y); if (d < bd && (!filter || filter(s))) { bd = d; best = s; } } return best; }

// ---- Seeking: Krishna is the player -----------------------------------------------------------------
function seekUpdate(dt) {
  const S = state, lv = S.lv, p = S.p, b = lv.base;
  if (S.phase === 'count') {
    S.countT -= dt; const n = Math.ceil(S.countT / tune.count_time * 10);
    if (n !== S.lastN) { S.lastN = n; if (n > 0) knock(); }
    for (const sk of S.sakhis) if (sk.st === 'go' && walkPath(lv, sk, tune.sakhi_speed, dt)) { sk.st = 'hidden'; sk.x = sk.spot.x; sk.y = sk.spot.y; }
    if (S.countT <= 0) { for (const sk of S.sakhis) if (sk.st === 'go') { sk.st = 'hidden'; sk.x = sk.spot.x; sk.y = sk.spot.y; sk.path = null; }
      S.phase = 'play'; events.push({ type: 'go' }); say(S.lv.i === 0 ? 'Walk along the footprints. Space searches a hiding place' : 'Search! Gold rings and a jingle mean a payal is near', 'go', 4.5); }
    return;
  }
  if (S.phase !== 'play') return;
  S.timeLeft -= dt;
  // searching or playing the flute holds Krishna still
  if (p.act > 0) { p.act -= dt; if (p.act <= 0 && p.actSpot) { resolveSearch(S, p.actSpot); p.actSpot = null; } }
  if (p.flute > 0) { p.flute -= dt; p.noteT = (p.noteT || 0) - dt; if (p.noteT <= 0) { p.noteT = 0.2; notes(p.x + 26 * p.face, p.y - 58, 1, '#ffe9a0', 0.6); } }
  movePlayer(S, dt, p.act <= 0 && p.flute <= 0);
  if (actPressed() && p.act <= 0 && p.flute <= 0) {
    const s = nearestSpot(S, tune.search_reach, s => !s.searched || s.searched < S.t - 0.5);
    if (s) { p.act = tune.search_time; p.actSpot = s; p.face = s.x >= p.x ? 1 : -1; s.shake = 1; rustle(); }
    else say('Stand next to a hiding place to search it', 'nospot', 2.5);
  }
  if (flutePressed() && p.act <= 0 && p.flute <= 0) {
    if (S.flutes > 0) { S.flutes--; p.flute = 1.5; playFlute(); notes(p.x + 20 * p.face, p.y - 50, 7, '#ffe9a0', 1.6);
      for (const sk of S.sakhis) if (sk.st === 'hidden') { const d = Math.hypot(sk.x - p.x, sk.y - p.y); if (d < tune.flute_range) { sk.giggleT = 0.5 + d / 700; sk.nerves = Math.min(1.5, sk.nerves + tune.flute_nerves); } }
      events.push({ type: 'flute' });
    } else say('The flute is resting: no plays left here', 'noflute', 2.5);
  }
  if (!S.hintFlags.flutehint && S.t > 28 && S.found < S.sakhis.length && S.flutes > 0) say('Stuck? Press F to play the flute: hidden sakhis giggle', 'flutehint', 4.5);
  // the sakhis
  S.thinkT -= dt; const think = S.thinkT <= 0; if (think) S.thinkT = tune.sneak_check;
  const kFar = Math.hypot(p.x - b.x, p.y - b.y);
  for (const sk of S.sakhis) {
    if (sk.st === 'hidden') {
      const d = Math.hypot(sk.x - p.x, sk.y - p.y);
      sk.hintT -= dt;
      if (sk.hintT <= 0) { sk.hintT = tune.hint_every * (0.6 + rng() * 0.8); if (d < tune.hint_range) { ring(sk.spot.x, sk.spot.y - 24, GOLDC, 1.3, 50); sk.spot.shake = 0.6; jingle((sk.x - p.x) / tune.hint_range, 1 - d / tune.hint_range); } }
      if (sk.giggleT > 0) { sk.giggleT -= dt; if (sk.giggleT <= 0) { notes(sk.spot.x, sk.spot.y - 40, 4); sk.spot.shake = 0.8; giggle((sk.x - p.x) / tune.flute_range, 1 - d / tune.flute_range); } }
      if (p.run && d < tune.run_noise) sk.nerves = Math.min(1.5, sk.nerves + dt * 0.12);
      if (d < tune.nerves_near && !(p.actSpot === sk.spot)) sk.nerves = Math.min(1.5, sk.nerves + dt * 0.25);
      sk.nerves = Math.max(0, sk.nerves - dt * 0.03);
      if (think && S.L.sneak > 0) {
        const away = angDiff(p.ang, Math.atan2(sk.y - p.y, sk.x - p.x)) * 57.3 > tune.look_away;
        if (away && kFar > tune.sneak_far && d > tune.sneak_gap && rng() < S.L.sneak * tune.sneak_mult * (1 + sk.nerves)) {
          sk.st = 'dash'; sk.spot.who = null; sk.spot = null; sk.path = findPath(lv, sk.x, sk.y, b.x, b.y + 8); events.push({ type: 'dash', id: sk.id });
          say(PEOPLE[sk.id].name + ' is running for the base! Catch her!', null, 2.5);
        } else if (away && d < tune.nerves_near * 1.2 && sk.nerves > 0.5 && rng() < 0.3) { // slip to another hiding place
          const to = lv.spots.filter(s => !s.who && !s.decoy && s !== sk.spot && Math.hypot(s.x - p.x, s.y - p.y) > 260).sort((a, c) => Math.hypot(a.x - sk.x, a.y - sk.y) - Math.hypot(c.x - sk.x, c.y - sk.y))[0];
          if (to) { sk.spot.who = null; sk.spot.shake = 1; leaves(sk.spot.x, sk.spot.y, 5); sk.spot = to; to.who = sk; sk.st = 'move'; sk.path = findPath(lv, sk.x, sk.y, to.x, to.y + 4); sk.nerves = 0; }
        }
      }
    } else if (sk.st === 'dash' || sk.st === 'move') {
      const arrived = walkPath(lv, sk, tune.sakhi_speed, dt);
      if (Math.hypot(sk.x - p.x, sk.y - 30 - (p.y - 30)) < tune.tag_reach) { foundSakhi(S, sk, true); continue; }
      if (sk.st === 'dash' && Math.hypot(sk.x - b.x, sk.y - b.y) < tune.base_radius) { S.safe++; dhappa(); pop(sk.x, sk.y - 80, 'Dhappa!', '#ffb0b0'); ring(b.x, b.y, '#ff8fb1', 1, 80); sendToBase(S, sk, 'safe'); events.push({ type: 'safe', id: sk.id }); }
      else if (sk.st === 'move' && arrived) { sk.st = 'hidden'; sk.x = sk.spot.x; sk.y = sk.spot.y; sk.spot.shake = 1; }
    } else if (sk.st === 'home' || sk.st === 'homeSafe') {
      if (walkPath(lv, sk, tune.walk_speed, dt)) sk.st = sk.st === 'home' ? 'sit' : 'sitSafe';
    }
  }
  // decoys rustle with no payal
  for (const s of lv.spots) if (s.decoy && !s.decoyOut) { s.hintT -= dt; if (s.hintT <= 0) { s.hintT = tune.hint_every * (0.8 + rng()); const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < tune.hint_range) { s.shake = 0.7; leaves(s.x, s.y, 4); chirp((s.x - p.x) / tune.hint_range, 1 - d / tune.hint_range); } } }
  // the end: everyone home, or the sun sets
  const left = S.sakhis.filter(s => s.st === 'hidden' || s.st === 'dash' || s.st === 'move').length;
  if (!left || S.timeLeft <= 0) endSeek(S);
}
function resolveSearch(S, s) {
  s.searched = S.t;
  if (s.who && s.who.st === 'hidden') { foundSakhi(S, s.who, false); return; }
  if (s.decoy && !s.decoyOut) { s.decoyOut = 1; s.decoyT = 0; leaves(s.x, s.y, 8); chirp(0, 1); pop(s.x, s.y - 90, 'Just a ' + s.decoy + '!', '#c8e86a'); events.push({ type: 'decoy' }); return; }
  leaves(s.x, s.y, 6); pop(s.x, s.y - 80, 'Khaali (empty)', '#e8dcc0', 1.2);
}
function foundSakhi(S, sk, onRun) {
  S.found++; giggle(0, 1); chime(); notes(sk.x, sk.y - 40, 5, '#ffd6e8');
  pop(sk.x, sk.y - 86, 'Mil gayi, ' + PEOPLE[sk.id].name + '!', '#ffe38f', 2);
  if (sk.spot) { sk.spot.shake = 1; leaves(sk.spot.x, sk.spot.y, 6); sk.x = sk.spot.x + 26; sk.y = sk.spot.y + 18; }
  sk.popT = 0.9; sendToBase(S, sk, 'found'); events.push({ type: 'found', id: sk.id, onRun });
}
function endSeek(S) {
  if (S.phase !== 'play') return;
  S.phase = 'end'; S.endT = 1.4;
  const win = S.found >= S.L.need, all = S.found === S.sakhis.length;
  const stars = win ? 1 + (all ? 1 : 0) + (S.timeLeft > S.timeAll * 0.35 ? 1 : 0) : 0;
  S.result = { win, stars, title: win ? (all ? 'Sab mil gayi! (Found them all!)' : 'Shabash, Kanha!') : (S.timeLeft <= 0 ? 'Suraj dhal gaya (The sun has set)' : 'They got home first!'),
    line: `Found ${S.found} of ${S.sakhis.length}` + (S.safe ? ` · ${S.safe} said Dhappa` : '') + ` · needed ${S.L.need}` };
  if (win) winTune(); else sadTune();
  events.push({ type: 'end', win, stars });
}

// ---- Hiding: Radha is the player; Krishna seeks --------------------------------------------------------
function hideUpdate(dt) {
  const S = state, lv = S.lv, p = S.p, b = lv.base, K = S.k, L = S.L;
  if (S.phase === 'end') return;
  // the player: hide in a place, come out, and touch the base for Dhappa
  if (p.hidden) { p.moving = false; if (actPressed()) { p.hidden.who = null; p.x = p.hidden.x + 30 * p.face; p.y = p.hidden.y + 16; p.hidden.shake = 1; leaves(p.hidden.x, p.hidden.y, 4); p.hidden = null; rustle(); } }
  else {
    movePlayer(S, dt, true);
    if (actPressed()) {
      const s = nearestSpot(S, tune.search_reach, s => !s.who);
      if (s) { p.hidden = s; S.hidOnce = true; s.who = 'radha'; p.x = s.x; p.y = s.y; s.shake = 1; leaves(s.x, s.y, 5); rustle(); events.push({ type: 'hid' }); if (S.phase === 'count') say('Good! Watch his golden gaze; Space comes out', 'hid', 4); }
      else say(nearestSpot(S, tune.search_reach) ? 'Someone is already hiding there' : 'Stand next to a bush, haystack or cart, then press Space', 'nospot2', 2.5);
    }
  }
  if (S.phase === 'play' && !p.hidden && Math.hypot(p.x - b.x, p.y - b.y) < tune.base_radius) { if (S.hidOnce) { winHide(S); return; } say('Dhappa counts only after you have hidden somewhere', 'nohide', 3); }
  if (S.phase === 'count' && !p.hidden && Math.hypot(p.x - b.x, p.y - b.y) < tune.base_radius && S.countT < tune.hide_count - 2) say('Hide first: Dhappa counts only after he stops counting', 'early', 3);
  // the other sakhis
  for (const sk of S.sakhis) {
    if (sk.st === 'go') { if (walkPath(lv, sk, tune.sakhi_speed * 0.9, dt)) { sk.st = 'hidden'; sk.x = sk.spot.x; sk.y = sk.spot.y; sk.spot.shake = 1; } }
    else if (sk.st === 'dash') {
      walkPath(lv, sk, tune.sakhi_speed, dt);
      if (Math.hypot(sk.x - K.x, sk.y - K.y) < tune.tag_reach) { pop(sk.x, sk.y - 86, 'Mil gayi, ' + PEOPLE[sk.id].name + '!', '#ffe38f'); giggle(0, 0.6); sendToBase(S, sk, 'found'); }
      else if (Math.hypot(sk.x - b.x, sk.y - b.y) < tune.base_radius) { dhappa(); pop(sk.x, sk.y - 80, 'Dhappa!', '#ffb0b0'); sendToBase(S, sk, 'safe'); }
    } else if (sk.st === 'home' || sk.st === 'homeSafe') { if (walkPath(lv, sk, tune.walk_speed, dt)) sk.st = sk.st === 'home' ? 'sit' : 'sitSafe'; }
    else if (sk.st === 'hidden' && S.phase === 'play') {
      sk.thinkT = (sk.thinkT || rng() * 2) - dt;
      if (sk.thinkT <= 0) { sk.thinkT = tune.sneak_check * 1.5;
        const away = angDiff(K.ang, Math.atan2(sk.y - K.y, sk.x - K.x)) * 57.3 > tune.look_away;
        if (away && Math.hypot(K.x - b.x, K.y - b.y) > tune.sneak_far && Math.hypot(K.x - sk.x, K.y - sk.y) > tune.sneak_gap && rng() < (L.sneak || 0) * tune.sneak_mult) {
          sk.st = 'dash'; sk.spot.who = null; sk.spot = null; sk.path = findPath(lv, sk.x, sk.y, b.x, b.y + 8);
        }
      }
    }
  }
  // Krishna
  if (S.phase === 'count') {
    S.countT -= dt; const n = Math.ceil(S.countT); if (n !== S.lastN) { S.lastN = n; if (n > 0) knock(); }
    if (S.countT <= 0) { S.phase = 'play'; K.st = 'next'; kCall('Aa raha hoon! (Here I come!)'); events.push({ type: 'go' });
      say(S.lv.i === 2 ? 'The golden cone is his gaze. Slip out when he looks away and touch the base: Dhappa!' : 'Here he comes! Reach the base unseen for Dhappa', 'hidego', 5); }
    return;
  }
  const sp = tune.k_speed * (L.kspeed || 1);
  K.noiseCool -= dt;
  const range = tune.k_sight * (L.sight || 1) * (L.night ? 1 - L.night * 0.35 : 1);
  // sight: in his gaze, close enough, and not behind a tree or a house
  let seen = false;
  if (!p.hidden) {
    const d = Math.hypot(p.x - K.x, p.y - K.y);
    if (d < tune.tag_reach + 6) { caught(S, 'tag'); return; }
    if (d < range && angDiff(K.ang, Math.atan2(p.y - K.y, p.x - K.x)) * 57.3 < tune.k_cone * (L.cone || 1) / 2 && sightClear(lv, K.x, K.y - 30, p.x, p.y - 30)) {
      seen = true; S.susp += tune.suspicion_up * (1 + (1 - d / range)) * dt * (p.moving ? 1.25 : 0.8);
      K.last = { x: p.x, y: p.y };
    }
    // hearing: running is loud, walking soft
    const hear = p.run ? tune.k_hear_run : p.moving ? tune.k_hear_walk : 0;
    if (!seen && d < hear && K.noiseCool <= 0 && K.st !== 'seen') { K.noiseCool = 2; kGo(S, p.x + (rng() - 0.5) * 60, p.y + (rng() - 0.5) * 60, 'noise'); pop(K.x, K.y - 92, 'Kaun hai? (Who is it?)', '#fff4d6', 1.4); }
  }
  if (!seen) S.susp = Math.max(0, S.susp - tune.suspicion_down * dt);
  S.maxSusp = Math.max(S.maxSusp, S.susp);
  if (S.susp >= 1) { caught(S, 'seen'); return; }
  if (seen && S.susp > 0.4 && K.st !== 'seen') { kGo(S, K.last.x, K.last.y, 'seen'); }
  else if (K.st === 'seen' && seen) { K.path = [{ x: p.x, y: p.y }]; }
  // what he is doing
  if (K.st === 'next') kNext(S);
  else if (K.st === 'go' || K.st === 'noise' || K.st === 'seen' || K.st === 'guard') {
    const arrived = walkPath(lv, K, sp * (K.st === 'seen' ? 1.3 : K.st === 'noise' ? 1.15 : 1), dt);
    if (arrived) {
      if (K.st === 'go' && K.target) { K.st = 'peek'; K.t = tune.k_peek; K.face = K.target.x >= K.x ? 1 : -1; K.ang = Math.atan2(K.target.y - K.y, K.target.x - K.x); K.target.shake = 1; }
      else { K.st = 'look'; K.t = tune.k_look; K.lookA = K.ang; }
    }
  } else if (K.st === 'peek') {
    K.t -= dt;
    if (K.t <= 0) { const s = K.target; K.target = null;
      if (s.who === 'radha') { caught(S, 'spot'); return; }
      if (s.who && s.who.st === 'hidden') { const sk = s.who; sk.x = s.x + 24; sk.y = s.y + 16; pop(sk.x, sk.y - 86, 'Mil gayi, ' + PEOPLE[sk.id].name + '!', '#ffe38f'); giggle((sk.x - p.x) / 600, 0.7); leaves(s.x, s.y, 5); sendToBase(S, sk, 'found'); }
      else leaves(s.x, s.y, 3);
      if (rng() < (L.guard || 0) * tune.k_guard && Math.hypot(K.x - b.x, K.y - b.y) > 300) { kGo(S, b.x + (rng() - 0.5) * 160, b.y + 70 + rng() * 60, 'guard'); }
      else K.st = 'next';
    }
  } else if (K.st === 'look') {
    K.t -= dt; K.ang = K.lookA + Math.sin((tune.k_look - K.t) * 3.2) * 1.1; K.face = Math.cos(K.ang) >= 0 ? 1 : -1;
    if (K.t <= 0) K.st = 'next';
  }
}
function kGo(S, x, y, st) { const K = S.k; K.st = st; K.path = findPath(S.lv, K.x, K.y, x, y); }
function kNext(S) { // the next hiding place on his round
  const K = S.k, lv = S.lv;
  if (K.planI >= K.plan.length) { // a new round: nearest first from where he stands, with a twist from rng
    const left = lv.spots.slice(); K.plan = []; let cx = K.x, cy = K.y;
    while (left.length) { left.sort((a, c) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(c.x - cx, c.y - cy)); const j = rng() < 0.3 && left.length > 1 ? 1 : 0; const s = left.splice(j, 1)[0]; K.plan.push(s); cx = s.x; cy = s.y; }
    K.planI = 0;
  }
  const s = K.plan[K.planI++]; K.target = s; K.st = 'go';
  const a = Math.atan2(K.y - s.y, K.x - s.x); K.path = findPath(lv, K.x, K.y, s.x + Math.cos(a) * 52, s.y + 10 + Math.sin(a) * 30);
}
function caught(S, how) {
  if (S.phase === 'end') return;
  S.phase = 'end'; S.endT = 1.6; const p = S.p;
  if (p.hidden) { p.x = p.hidden.x + 26; p.y = p.hidden.y + 16; leaves(p.hidden.x, p.hidden.y, 8); p.hidden.who = null; p.hidden = null; }
  S.k.ang = Math.atan2(p.y - S.k.y, p.x - S.k.x); S.k.face = p.x >= S.k.x ? 1 : -1;
  pop(S.k.x, S.k.y - 92, 'Mil gayi, Radha!', '#ffe38f', 2.4); giggle(0, 1); sadTune();
  S.result = { win: false, stars: 0, title: 'Mil gayi, Radha! (Found!)', line: how === 'spot' ? 'He checked your hiding place. Slip out before he gets there' : how === 'tag' ? 'He touched you. Keep a tree or a house between you' : 'His gaze saw you for too long. Move when he looks away' };
  events.push({ type: 'end', win: false });
}
function winHide(S) {
  S.phase = 'end'; S.endT = 1.4; dhappa(); winTune();
  pop(S.p.x, S.p.y - 90, 'Dhappa!', '#ffb0b0', 2.4); ring(S.lv.base.x, S.lv.base.y, '#ff8fb1', 1.2, 90);
  const quiet = S.maxSusp < 0.35, quick = S.t < 75 + S.lv.spots.length * 4;
  const stars = 1 + (quiet ? 1 : 0) + (quick ? 1 : 0);
  S.result = { win: true, stars, title: 'Dhappa! Radha is safe', line: (quiet ? 'He never noticed you' : 'He glimpsed you, but you made it') + (quick ? ' · quick as the wind' : '') };
  events.push({ type: 'end', win: true, stars });
}

// ---- Shared per-step things -------------------------------------------------------------------------
function updateCommon(dt) {
  const S = state, lv = S.lv;
  S.t += dt; if (S.msgT > 0) S.msgT -= dt;
  for (const f of S.fx) { f.t += dt; if (f.k === 'leaf') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; f.r += dt * 4; } else if (f.k === 'note') { if (f.t > 0) { f.x += (f.vx + Math.sin(f.t * 6) * 30) * dt; f.y += f.vy * dt; } } else if (f.k === 'pop') f.y -= 18 * dt; }
  S.fx = S.fx.filter(f => f.t < f.life);
  for (const s of lv.spots) { if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 1.6); if (s.decoyOut) s.decoyT += dt; }
  for (const c of lv.cows) { // cows graze and amble about home
    c.t -= dt; if (c.t <= 0) { c.t = 3 + rng() * 5; c.tx = c.hx + (rng() - 0.5) * 220; c.ty = c.hy + (rng() - 0.5) * 140; }
    const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
    c.walk = d > 6; if (c.walk) { const m = 34 * dt; moveBody(lv, c, dx / d * m, dy / d * m, 24); c.face = dx >= 0 ? 1 : -1; } }
  for (const sk of S.sakhis) if (sk.popT > 0) sk.popT -= dt;
  motesStep(dt);
  // the camera follows the player
  const p = S.p; S.cam.x += (p.x - S.cam.x) * Math.min(1, dt * 6); S.cam.y += (p.y - 30 - S.cam.y) * Math.min(1, dt * 6);
  if (S.phase === 'end') { S.endT -= dt; if (S.endT <= 0 && scene === 'play') finishLevel(); }
}
function finishLevel() {
  const S = state, i = S.lv.i;
  if (S.result.win) { const st = loadProgress(); st.stars[i] = Math.max(st.stars[i] || 0, S.result.stars); saveProgress(st); }
  if (S.result.win) try { dispatchEvent(new CustomEvent('pyg:level', { detail: { level: i + 1, label: `${i + 1}. ${S.L.name}` } })); } catch (_) {} // the site asks for a level review (nav.js)
  scene = 'results'; events.push({ type: 'results', win: S.result.win });
}
