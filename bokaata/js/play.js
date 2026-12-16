// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is a rooftop kite fight (pech), pulling and letting out string to cut rivals' kites, fun round after round without end?
// Date: 2026-12-15
// The rounds, your patang, the rival kites, the pech (crossed strings) and the pigeons.
'use strict';

// ---- Rounds without end: five times of day make a day, and each day moves to another rooftop ----------------
const PLACES = [
  { id: 'pol', name: 'Old Lane Rooftops', sub: 'the old wooden houses' },
  { id: 'haveli', name: 'Mansion Rooftops', sub: 'wide roofs, strong wind' },
  { id: 'ghat', name: 'Riverside Rooftops', sub: 'above the river steps' },
  { id: 'bazaar', name: 'Market Rooftops', sub: 'over the busy market' },
  { id: 'qila', name: 'Facing the Fort', sub: 'the last great sky' },
];
function roundInfo(i) { // i counts from 0, forever
  const day = Math.floor(i / 5), tod = TOD_ORDER[i % 5], place = PLACES[day % PLACES.length], n = i + 1;
  return {
    i, n, day: day + 1, tod, place, name: place.name, sub: `Day ${day + 1} · ${TODS[tod].name}`,
    rivals: Math.min(5, Math.floor(tune.rivals_base + (n - 1) * tune.rivals_growth)),
    target: Math.min(12, Math.floor(tune.cuts_base + (n - 1) * tune.cuts_growth)),
    str: Math.min(1.15, tune.rival_str + (n - 1) * tune.rival_str_growth),
    aggro: Math.min(0.95, tune.rival_aggro + (n - 1) * tune.rival_aggro_growth),
    speed: Math.min(220, tune.rival_speed + (n - 1) * tune.rival_speed_growth),
    wind: Math.min(140, tune.wind_base + (n - 1) * tune.wind_growth),
    gust: Math.min(0.6, tune.gust_base + (n - 1) * tune.gust_growth),
    pigeons: n >= tune.pigeons_from,
  };
}
const SAVE = makeSave('bokaata.v1', () => 1e9);

function layout() { // where the roofs and hands are on this screen
  const portrait = H > W, roofY = Math.round(H * (portrait ? 0.84 : 0.8));
  return { roofY, ax: Math.round(W * (portrait ? 0.2 : 0.13)), ay: roofY - 80, portrait };
}
function newKite(S) { const A = S.anchor; return { x: A.x + 40, y: A.y - 90, vx: 30, vy: -120, nose: 0.2, L: 120, mode: 'pay', m: 0, mt: 0, state: 'fly', grace: tune.grace, tumble: 0, lm: 0 }; }

function startLevel(i) {
  const R = roundInfo(i), lay = layout();
  const S = {
    lv: { i }, R, L: R, t: 0, phase: 'play', phaseT: 0, result: null, lay,
    anchor: { x: lay.ax, y: lay.ay }, kites: tune.kites, lost: 0, cuts: 0, loot: 0, score: 0,
    rivals: [], loose: [], pigeons: [], fx: [], shouts: [], nextRival: 0.8, nextPigeon: tune.pigeon_every * 0.6, rivalN: 0,
    tip: i === 0 ? 0 : -1, tipT: 0,
  };
  S.p = newKite(S);
  state = S;
  motesReset(TODS[R.tod].night ? ['spark', 'firefly', 'spark'] : ['bird', 'mote', 'bird', 'petal'], 12); motesFor = '';
  return S;
}

// ---- Input -----------------------------------------------------------------------------------------
const vhold = new Set(), vhit = new Set();
let touchMode = false, mouseHold = false;
const isDown = (...codes) => codes.some(c => down.has(c));
function inputs() {
  return {
    left: isDown('ArrowLeft', 'KeyA') || vhold.has('left'),
    right: isDown('ArrowRight', 'KeyD') || vhold.has('right'),
    pull: isDown('Space', 'ArrowUp', 'KeyW', 'KeyZ') || vhold.has('pull') || mouseHold,
  };
}

// ---- Wind: it swells and drops, never quite the same --------------------------------------------------
function windAt(S, y) { const R = S.R, t = S.t, g = 1 + R.gust * (Math.sin(t * 0.7 + Math.sin(t * 0.23) * 3) * 0.7 + Math.sin(t * 1.9) * 0.3); return R.wind * g * (0.75 + 0.35 * (1 - y / S.lay.roofY)); }

// ---- Strings: a sagging curve from the hand to the kite, sampled into points -----------------------------
function linePts(ax, ay, x, y, L, n = 9) {
  const d = Math.hypot(x - ax, y - ay), sag = Math.max(0, L - d) * 0.45 + d * 0.07;
  const cx = (ax + x) / 2, cy = (ay + y) / 2 + sag, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; pts.push([a * ax + b * cx + c * x, a * ay + b * cy + c * y]); }
  return pts;
}
function segX(p, q, r, s) { // where segments pq and rs cross, or null
  const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (!d) return null;
  const u = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, v = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])] : null;
}
function ptSeg(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l)); return Math.hypot(px - a[0] - u * dx, py - a[1] - u * dy); }
function linesMeet(A, B) { // a crossing point, else the nearest gap between two strings
  for (let i = 1; i < A.length; i++) for (let j = 1; j < B.length; j++) { const x = segX(A[i - 1], A[i], B[j - 1], B[j]); if (x) return { x: x[0], y: x[1], gap: 0 }; }
  let best = { gap: 1e9 };
  for (let i = 1; i < A.length - 1; i++) for (let j = 1; j < B.length; j++) { const d = ptSeg(A[i][0], A[i][1], B[j - 1], B[j]); if (d < best.gap) best = { x: A[i][0], y: A[i][1], gap: d }; }
  return best;
}

// ---- Your patang ---------------------------------------------------------------------------------------
function moveYou(S, dt, inp) {
  const p = S.p, A = S.anchor, w = windAt(S, p.y);
  if (p.state !== 'fly') return;
  p.grace = Math.max(0, p.grace - dt);
  const pull = p.tumble > 0 ? false : inp.pull, mode = pull ? 'pull' : 'pay';
  if (mode !== p.mode) { p.m *= tune.switch_keep; p.mode = mode; p.mt = 0; if (pull) pullS(); }
  p.mt += dt; p.m = Math.min(1, p.m + dt / tune.momentum_time);
  // the nose: steered, or swinging by itself the way a patang's head does
  if (p.tumble > 0) { p.tumble -= dt; p.nose += 9 * dt; p.m = 0; }
  else {
    const steer = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (steer) p.nose += steer * tune.turn_rate * dt;
    else p.nose += (Math.sin(S.t * 1.9) * 0.9 + Math.sin(S.t * 0.7 + 1) * 0.5) * tune.wobble * dt + (pull ? 0 : (0.35 - p.nose) * 0.5 * dt);
  }
  p.nose = Math.atan2(Math.sin(p.nose), Math.cos(p.nose));
  if (pull) { // khencho: the kite darts along its nose; the string stays taut behind it
    const tx = Math.sin(p.nose) * tune.pull_speed + w * 0.25, ty = -Math.cos(p.nose) * tune.pull_speed, k = Math.min(1, tune.pull_grip * dt);
    p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k;
  } else { // dheel: the string pays out and the kite drifts with the wind, sinking slowly
    p.L = Math.min(tune.line_max, p.L + tune.pay_out * dt);
    const k = Math.min(1, 2.5 * dt); p.vx += (w * tune.drift - p.vx) * k; p.vy += (tune.sink - p.vy) * k;
  }
  const ox = p.x, oy = p.y;
  p.x += p.vx * dt; p.y += p.vy * dt;
  const dx = p.x - A.x, dy = p.y - A.y, d = Math.hypot(dx, dy);
  if (pull) p.L = Math.max(tune.line_min, Math.min(tune.line_max, d));
  if (d > p.L) { const ux = dx / d, uy = dy / d; p.x = A.x + ux * p.L; p.y = A.y + uy * p.L; const out = p.vx * ux + p.vy * uy; if (out > 0) { p.vx -= out * ux; p.vy -= out * uy; } }
  if (p.x < 34) { p.x = 34; p.vx = Math.max(0, p.vx); } if (p.x > W - 40) { p.x = W - 40; p.vx = Math.min(0, p.vx); }
  if (p.y < 56) { p.y = 56; p.vy = Math.max(0, p.vy); }
  if (p.y > S.lay.roofY - 16) { loseKite(S, 'roof'); }
  const moved = Math.hypot(p.x - ox, p.y - oy) / dt; // is the string moving at all?
  p.lm = pull ? Math.min(1, moved / (tune.pull_speed * 0.5)) : (p.L < tune.line_max ? 1 : 0);
}
function loseKite(S, why) {
  const p = S.p; if (p.state !== 'fly') return;
  p.state = 'gone'; S.kites--; S.lost++; p.respawn = tune.relaunch;
  S.loose.push({ x: p.x, y: p.y, vx: 0, vy: why === 'roof' ? 0 : -20, nose: p.nose, st: 0, t: 0, mine: true, landed: why === 'roof' });
  events.push({ t: 'lost', why, round: S.R.n }); lostS();
  S.shouts.push({ s: why === 'roof' ? 'Stuck!' : 'Cut!', x: p.x, y: p.y - 40, t: 0, c: '#ff9a8a' });
  if (S.kites <= 0) { S.phase = 'lose'; S.phaseT = 0; }
}

// ---- Rival kites --------------------------------------------------------------------------------------
const RIVAL_COLS = ['#5a3a8a', '#2a5a7a', '#7a2a2a', '#3a6a3a', '#6a4a1a'];
function spawnRival(S) {
  const R = S.R, lay = S.lay, k = S.rivalN++;
  const onScreen = rng() < 0.6, ax = onScreen ? W * (0.42 + rng() * 0.5) : W + 40 + rng() * 200, ay = onScreen ? lay.roofY - 20 - rng() * 40 : lay.roofY - 60 - rng() * 120;
  const str = R.str * (0.88 + rng() * 0.24);
  S.rivals.push({
    id: k, st: 1 + Math.floor(rng() * (KSTYLES.length - 1)), anchor: { x: ax, y: ay, on: onScreen, c: RIVAL_COLS[k % RIVAL_COLS.length] },
    x: onScreen ? ax : W + 30, y: onScreen ? ay - 60 : ay - 200, vx: 0, vy: -60, nose: 0, L: 200, str, mode: 'pull', m: 0.5, modeT: 1,
    hunt: rng() < R.aggro, tx: 0, ty: 0, retarget: 0, cut: 0, pech: false, pechT: 0, apart: 0, state: 'fly', enter: 1.2,
  });
  events.push({ t: 'rival', id: k });
}
function moveRival(S, e, dt) {
  const R = S.R, p = S.p, w = windAt(S, e.y);
  e.retarget -= dt;
  if (e.pech && p.state === 'fly') { e.tx = p.x + (e.x > p.x ? 30 : -30); e.ty = p.y - 70 * Math.min(1, e.str); } // fight for the height
  else if (e.retarget <= 0) {
    e.retarget = 1.5 + rng() * 2.5; e.hunt = rng() < R.aggro;
    if (e.hunt && p.state === 'fly') { const side = rng() < 0.5 ? -1 : 1; e.tx = p.x + side * (50 + rng() * 60); e.ty = p.y - 30 - rng() * 50; e.retarget = 1 + rng(); }
    else { e.tx = W * (0.3 + rng() * 0.62); e.ty = S.lay.roofY * (0.12 + rng() * 0.5); }
  }
  const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy) || 1, sp = R.speed * (e.pech ? 0.5 : 1) * Math.min(1, d / 80);
  const k = Math.min(1, 2 * dt); e.vx += (dx / d * sp + w * 0.2 - e.vx) * k; e.vy += (dy / d * sp - e.vy) * k;
  e.x += e.vx * dt; e.y += e.vy * dt; e.y = Math.max(40, Math.min(S.lay.roofY - 60, e.y)); e.x = Math.max(30, Math.min(W - 30, e.x));
  const want = Math.atan2(e.vx, -e.vy) * 0.5 + Math.sin(S.t * 1.7 + e.id) * 0.35; e.nose += (want - e.nose) * Math.min(1, 3 * dt);
  const L0 = e.L; e.L = Math.hypot(e.x - e.anchor.x, e.y - e.anchor.y) + 12;
  // in a pech it works its string one way, and now and then it switches
  e.modeT -= dt; if (e.modeT <= 0) { e.mode = e.mode === 'pull' ? 'pay' : 'pull'; e.m *= tune.switch_keep; e.modeT = (0.8 + rng() * 1.8) * (0.7 + e.str * 0.5); }
  e.m = Math.min(1, e.m + dt / tune.momentum_time);
  e.lineV = (e.L - L0) / dt;
}

// ---- The pech: crossed strings saw at each other ---------------------------------------------------------
function pechStep(S, e, dt) {
  const p = S.p; if (p.state !== 'fly' || e.state !== 'fly') { e.pech = false; return; }
  const A = linePts(S.anchor.x, S.anchor.y, p.x, p.y, p.L), B = linePts(e.anchor.x, e.anchor.y, e.x, e.y, e.L), m = linesMeet(A, B);
  if (p.grace > 0 || e.enter > 0 || (!e.pech && S.rivals.some(o => o !== e && o.pech))) { e.pech = false; return; } // one pech at a time
  if (m.gap < 14 || (e.pech && m.gap < tune.pech_hold * 3)) {
    if (!e.pech) { e.pech = true; e.pechT = 0; events.push({ t: 'pech', id: e.id }); pechS(); }
    e.apart = 0; e.px = m.x; e.py = m.y; e.pechT += dt;
    const above = p.y < e.y - 8, hb = tune.height_bonus;
    const mine = p.m * p.lm * (above ? hb : 1 / hb), theirs = e.str * e.m * (above ? 1 / hb : hb);
    e.mine = mine; e.theirs = theirs;
    e.cut += (mine - theirs) * tune.cut_rate * dt;
    if (S.t % 0.05 < dt) { const k = Math.abs(mine - theirs); sawS(Math.min(1, (mine + theirs) * 0.6)); for (let i = 0; i < 2; i++) S.fx.push({ x: m.x, y: m.y, vx: (vr() - 0.5) * 160, vy: (vr() - 0.7) * 160, t: 0, life: 0.35 + vr() * 0.2, c: k > 0.3 ? '#ffe08a' : '#fff6d0' }); }
    if (e.cut >= 1) cutRival(S, e);
    else if (e.cut <= -1) { e.cut = 0; e.pech = false; loseKite(S, 'cut'); events.push({ t: 'cutby', id: e.id }); }
  } else if (e.pech) { e.apart += dt; if (e.apart > 0.4) { e.pech = false; events.push({ t: 'pechend', id: e.id }); } }
  else e.cut *= Math.max(0, 1 - 1.2 * dt);
}
function cutRival(S, e) {
  e.state = 'gone'; e.pech = false; S.cuts++; S.score += 100 * S.R.n;
  S.loose.push({ x: e.x, y: e.y, vx: e.vx * 0.3, vy: -30, nose: e.nose, st: e.st, t: 0, mine: false, landed: false, loot: true });
  S.shouts.push({ s: 'Vo.. Kaatta!', x: e.px || e.x, y: (e.py || e.y) - 30, t: 0, c: GOLD });
  for (let i = 0; i < 22; i++) S.fx.push({ x: e.x, y: e.y, vx: (vr() - 0.5) * 260, vy: (vr() - 0.8) * 220, t: 0, life: 0.7 + vr() * 0.5, c: KSTYLES[e.st % KSTYLES.length][i % 2], paper: true });
  events.push({ t: 'cut', id: e.id, round: S.R.n }); kaataS();
  if (S.cuts >= S.R.target) { S.phase = 'win'; S.phaseT = 0; }
}

// ---- Pigeons: a flock crosses now and then; brush one and your kite spins (the birds fly on unharmed) -------
function spawnFlock(S) {
  const dir = rng() < 0.5 ? 1 : -1, y = S.lay.roofY * (0.2 + rng() * 0.5), n = 4 + Math.floor(rng() * 4);
  for (let i = 0; i < n; i++) S.pigeons.push({ x: dir > 0 ? -40 - i * 34 : W + 40 + i * 34, y: y + (rng() - 0.5) * 60, vx: dir * (170 + rng() * 40), vy: 0, ph: rng() * 6, scared: 0 });
  events.push({ t: 'flock' }); flapS();
}
function movePigeons(S, dt) {
  const p = S.p;
  for (const b of S.pigeons) {
    b.ph += dt; b.x += b.vx * dt; b.y += (b.vy + Math.sin(b.ph * 3) * 20) * dt; if (b.scared > 0) { b.scared -= dt; b.vy -= 300 * dt; }
    if (p.state === 'fly' && p.tumble <= 0 && !b.scared && Math.hypot(b.x - p.x, b.y - p.y) < 28) { p.tumble = tune.tumble_time; b.scared = 1; b.vy = -120; flapS(); events.push({ t: 'pigeon' }); S.shouts.push({ s: 'Pigeon!', x: p.x, y: p.y - 40, t: 0, c: '#d8e8f0' }); }
  }
  S.pigeons = S.pigeons.filter(b => b.x > -300 && b.x < W + 300 && b.y > -100);
}

// ---- One step of play ------------------------------------------------------------------------------------
function updatePlay(dt) {
  const S = state; S.t += dt; motesStep(dt);
  const inp = S.phase === 'play' ? inputs() : { left: false, right: false, pull: false };
  if (S.tip >= 0) { S.tipT += dt; if (S.tipT > 6 && S.tip < TIPS.length - 1) { S.tip++; S.tipT = 0; } }
  const p = S.p;
  if (p.state === 'fly') moveYou(S, dt, inp);
  else if (S.phase === 'play' && S.kites > 0) { p.respawn -= dt; if (p.respawn <= 0) { S.p = newKite(S); launchS(); } }
  // rivals come up while there is room in the sky
  if (S.phase === 'play') {
    S.nextRival -= dt; const flying = S.rivals.filter(e => e.state === 'fly').length;
    if (S.nextRival <= 0 && flying < S.R.rivals) { spawnRival(S); S.nextRival = 2.5 + rng() * 2; }
    if (S.R.pigeons) { S.nextPigeon -= dt; if (S.nextPigeon <= 0) { spawnFlock(S); S.nextPigeon = tune.pigeon_every * (0.7 + rng() * 0.6); } }
  }
  for (const e of S.rivals) if (e.state === 'fly') {
    e.enter = Math.max(0, e.enter - dt);
    if (S.phase !== 'play') { e.vy -= 40 * dt; e.x += 60 * dt; e.y -= 30 * dt; continue; } // the round is over: they drift off
    moveRival(S, e, dt); pechStep(S, e, dt);
  }
  S.rivals = S.rivals.filter(e => e.state === 'fly' && e.y > -80);
  movePigeons(S, dt);
  // cut kites flutter down; touch one with yours to loot it
  for (const k of S.loose) {
    k.t += dt; if (k.landed) continue;
    const w = windAt(S, k.y); k.vx += (w * 0.9 + Math.sin(k.t * 2.3) * 40 - k.vx) * Math.min(1, dt); k.vy += (38 - k.vy) * Math.min(1, dt);
    k.x += k.vx * dt; k.y += k.vy * dt; k.nose = Math.sin(k.t * 3) * 0.9;
    if (k.loot && S.p.state === 'fly' && Math.hypot(k.x - S.p.x, k.y - S.p.y) < tune.loot_radius) { k.loot = false; k.gone = true; S.loot++; S.score += 50 * S.R.n; lootS(); events.push({ t: 'loot' }); S.shouts.push({ s: 'Caught it!', x: k.x, y: k.y - 30, t: 0, c: '#b8f0a0' }); }
    if (k.y > S.lay.roofY - 10) { k.landed = true; k.y = S.lay.roofY - 10; }
  }
  S.loose = S.loose.filter(k => !k.gone && k.x < W + 80 && k.t < 9);
  for (const f of S.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.paper ? 120 : 300) * dt; if (f.paper) f.vx *= 0.98; }
  S.fx = S.fx.filter(f => f.t < f.life);
  for (const s of S.shouts) s.t += dt; S.shouts = S.shouts.filter(s => s.t < 1.6);
  if (S.phase === 'win' || S.phase === 'lose') { S.phaseT += dt; if (S.phaseT > 1.8) finishLevel(S.phase === 'win'); }
}
function finishLevel(win) {
  const S = state; if (S.result) return;
  S.phase = 'over';
  const stars = win ? 1 + (S.lost === 0 ? 1 : 0) + (S.loot > 0 ? 1 : 0) : 0;
  S.result = { win, stars, cuts: S.cuts, loot: S.loot, lost: S.lost, time: S.t, score: S.score, anim: 0 };
  if (win) {
    const sv = SAVE.load(); sv.stars[S.lv.i] = Math.max(sv.stars[S.lv.i] || 0, stars); sv.best = Math.max(sv.best || 0, S.lv.i + 1); SAVE.save(sv); winTune();
    dispatchEvent(new CustomEvent('pyg:level', { detail: { level: S.lv.i + 1, label: S.R.name } }));
  } else sadTune();
  events.push({ t: 'result', win, stars });
  scene = 'results';
}
