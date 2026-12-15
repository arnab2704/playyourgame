// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is running and leaping through an Indian village, bopping monkeys and gliding on a kite, fun across eight short levels?
// Date: 2026-12-15
// Play: Chhotu's running and leaping, the creatures, the dahi handis, pick-ups, checkpoints and the
// temple bell at the end. Every gameplay random call reads rng(); every number reads tune.<name>.
'use strict';

const BODY = { monkey: [34, 34], goat: [52, 40], crab: [40, 24], crow: [40, 26] };

function startLevel(i) {
  const B = buildLevel(i);
  const S = {
    lv: { i }, L: B.L, grid: B.grid, cols: B.cols, endX: B.endX, t: 0,
    ents: [], parts: [], pops: [], movers: [], laddoos: 0, total: 0, lives: tune.lives, deaths: 0,
    phase: 'play', phaseT: 0, result: null, cam: { x: 0, y: 0 }, shake: 0,
  };
  for (const e of B.ents) {
    if (e.kind === 'start') { S.check = { x: e.x, y: e.y }; continue; }
    if (e.kind === 'laddoo') S.total++;
    if (e.kind === 'handi' && e.holds === 'laddoos') S.total += 4;
    if (BODY[e.kind]) { const [w, h] = BODY[e.kind]; Object.assign(e, { w, h, vx: -1, vy: 0, face: -1, on: false, st: 'walk', st_t: 0, home: e.x, y0: e.y, hop: 1 + rng() * 2, ph: rng() * 6 }); }
    if (e.kind === 'mover') { e.w = 3 * T; e.x0 = e.x - T / 2; e.px = e.x0; e.dir = 1; e.dx = 0; S.movers.push(e); }
    if (e.kind === 'fruit') { e.st = 'hang'; e.vy = 0; }
    if (e.kind === 'diya') e.lit = false;
    e.alive = true;
    S.ents.push(e);
  }
  S.p = newChhotu(S.check.x, S.check.y);
  S.cam.x = Math.max(0, S.p.x - 300);
  state = S;
  motesReset(MOTE_KINDS[S.L.sky] || MOTE_KINDS.day, 16); motesFor = '';
  return S;
}
const MOTE_KINDS = { day: ['leaf', 'bird', 'leaf', 'mote'], gold: ['dust', 'bird', 'leaf', 'petal'], dusk: ['dust', 'bird', 'mote'], night: ['firefly', 'spark', 'firefly'] };
function newChhotu(x, y) { return { x, y, vx: 0, vy: 0, w: 26, h: 58, on: true, face: 1, coyote: 0, buffer: 0, hearts: tune.hearts, power: null, inv: 0, anim: 0, glide: false, shootT: 0, mover: null, squash: 0, held: false }; }

// ---- Input -------------------------------------------------------------------------------------------
const vhold = new Set(), vhit = new Set(); // touch buttons held and tapped
const inLeft = () => down.has('ArrowLeft') || down.has('KeyA') || vhold.has('left');
const inRight = () => down.has('ArrowRight') || down.has('KeyD') || vhold.has('right');
const inJump = () => down.has('Space') || down.has('ArrowUp') || down.has('KeyW') || down.has('KeyZ') || vhold.has('jump');
const inJumpHit = () => pressed('Space') || pressed('ArrowUp') || pressed('KeyW') || pressed('KeyZ') || vhit.has('jump');
const inRun = () => down.has('ShiftLeft') || down.has('ShiftRight') || touchMode;
const inShoot = () => pressed('KeyX') || pressed('KeyK') || pressed('KeyJ') || vhit.has('act');

// ---- The tile world ---------------------------------------------------------------------------------------
function tileAt(c, r) { const S = state; if (c < 0 || c >= S.cols) return '#'; if (r < 0 || r >= ROWS) return ' '; return S.grid[r][c]; }
function moveX(b, dx) {
  b.x += dx; b.wall = 0;
  const r0 = Math.floor((b.y - b.h + 2) / T), r1 = Math.floor((b.y - 2) / T);
  if (dx > 0) { const c = Math.floor((b.x + b.w / 2) / T); for (let r = r0; r <= r1; r++) if (isSolid(tileAt(c, r))) { b.x = c * T - b.w / 2 - 0.01; b.vx = 0; b.wall = 1; break; } }
  else if (dx < 0) { const c = Math.floor((b.x - b.w / 2) / T); for (let r = r0; r <= r1; r++) if (isSolid(tileAt(c, r))) { b.x = (c + 1) * T + b.w / 2 + 0.01; b.vx = 0; b.wall = -1; break; } }
}
function moveY(b, dy) {
  const prev = b.y; b.y += dy; b.on = false; b.bump = false;
  const c0 = Math.floor((b.x - b.w / 2 + 2) / T), c1 = Math.floor((b.x + b.w / 2 - 2) / T);
  if (dy > 0) {
    const r = Math.floor(b.y / T);
    for (let c = c0; c <= c1; c++) { const ch = tileAt(c, r); if (isSolid(ch) || (ch === '=' && prev <= r * T + 0.5 && !b.drop)) { b.y = r * T; b.vy = 0; b.on = true; break; } }
  } else if (dy < 0) {
    const r = Math.floor((b.y - b.h) / T);
    for (let c = c0; c <= c1; c++) if (isSolid(tileAt(c, r))) { b.y = (r + 1) * T + b.h; b.vy = 0; b.bump = true; break; }
  }
}
const groundAhead = (b, dir) => { const c = Math.floor((b.x + dir * (b.w / 2 + 2)) / T), r = Math.floor((b.y + 4) / T); const ch = tileAt(c, r); return isSolid(ch) || ch === '='; };
const touches = (a, b, pad = 0) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 - pad && a.y - a.h < b.y - pad && b.y - b.h < a.y - pad;

// ---- The step -----------------------------------------------------------------------------------------------
function updatePlay(dt) {
  const S = state; S.t += dt; S.shake = Math.max(0, S.shake - dt * 3);
  for (const m of S.movers) { const sp = tune.mover_speed * m.dir * dt; const nx = Math.max(m.x0, Math.min(m.x0 + m.span, m.px + sp)); m.dx = nx - m.px; m.px = nx; if (nx === m.x0 || nx === m.x0 + m.span) m.dir *= -1; }
  if (S.phase === 'play') updateChhotu(S, dt);
  else if (S.phase === 'dead') { const p = S.p; p.vy += tune.gravity * 0.7 * dt; p.y += p.vy * dt; S.phaseT += dt; if (S.phaseT > 1.6) afterDeath(S); }
  else if (S.phase === 'win') { const p = S.p; S.phaseT += dt; p.anim += dt; if (Math.abs(p.x - S.gate.x + 30) > 4 && S.phaseT < 1.2) { p.x += Math.sign(S.gate.x - 30 - p.x) * 160 * dt; p.vx = 160; } else p.vx = 0; if (S.phaseT > 2.6) finishLevel(true); }
  for (const e of S.ents) if (e.alive) updateEnt(S, e, dt);
  S.ents = S.ents.filter(e => e.alive);
  for (const q of S.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; }
  S.parts = S.parts.filter(q => q.t < q.life);
  for (const q of S.pops) { q.t += dt; q.y -= 40 * dt; }
  S.pops = S.pops.filter(q => q.t < 1.1);
  motesStep(dt);
  // the camera
  const v = view(), p = S.p;
  const tx = Math.max(0, Math.min(S.cols * T - v.w, p.x + p.face * tune.camera_lead - v.w / 2));
  S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 5);
}

function updateChhotu(S, dt) {
  const p = S.p; p.anim += dt; p.inv = Math.max(0, p.inv - dt); p.shootT = Math.max(0, p.shootT - dt); p.squash = Math.max(0, p.squash - dt * 4);
  const dir = (inRight() ? 1 : 0) - (inLeft() ? 1 : 0), top = inRun() ? tune.run_speed : tune.walk_speed;
  if (dir) {
    const a = p.on ? tune.accel : tune.air_accel;
    if (Math.sign(p.vx) !== dir && p.on && Math.abs(p.vx) > 120) { p.vx += dir * a * 1.6 * dt; if (hrand(S.t * 60 | 0) < 0.3) dust(S, p.x, p.y, 1); } // a skid
    else p.vx += dir * a * dt;
    if (Math.abs(p.vx) > top) p.vx = Math.sign(p.vx) * Math.max(top, Math.abs(p.vx) - tune.friction * dt);
    p.face = dir;
  } else if (p.on) { const f = tune.friction * dt; p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f; }
  // jumping: coyote time and a buffered press
  p.coyote = p.on ? tune.coyote_time : p.coyote - dt;
  p.buffer = inJumpHit() ? tune.jump_buffer : p.buffer - dt;
  if (p.buffer > 0 && p.coyote > 0) {
    p.vy = -(tune.jump_speed + tune.run_jump_bonus * Math.min(1, Math.max(0, (Math.abs(p.vx) - tune.walk_speed) / Math.max(1, tune.run_speed - tune.walk_speed))));
    p.on = false; p.coyote = 0; p.buffer = 0; p.mover = null; p.held = true; jumpS(); dust(S, p.x, p.y, 4);
  }
  if (p.held && !inJump()) { p.held = false; if (p.vy < 0) p.vy *= tune.jump_cut; }
  p.drop = (down.has('ArrowDown') || down.has('KeyS') || vhold.has('down')) && p.on; // drop through a plank
  // gravity, and the kite's glide
  p.vy += tune.gravity * dt;
  p.glide = p.power === 'kite' && inJump() && p.vy > tune.glide_fall && !p.on;
  if (p.glide) p.vy = Math.max(tune.glide_fall, p.vy - tune.gravity * 1.6 * dt);
  p.vy = Math.min(tune.max_fall, p.vy);
  const wasOn = p.on;
  if (p.mover) { moveX(p, p.mover.dx); }
  moveX(p, p.vx * dt);
  const prevBot = p.y;
  moveY(p, p.vy * dt);
  if (p.drop && wasOn && !p.on) p.held = false;
  // land on a boat, a swing or a charpai
  p.mover = null;
  if (p.vy >= 0) for (const m of S.movers) {
    if (prevBot <= m.y + 1 && p.y >= m.y && p.x > m.px - 6 && p.x < m.px + m.w + 6) { p.y = m.y; p.vy = 0; p.on = true; p.mover = m; }
  }
  if (p.on && !wasOn) { p.squash = 1; if (prevBot < p.y - 2 || p.vy === 0) dust(S, p.x, p.y, 3); }
  if (p.bump) headBump(S, p);
  // the gulel
  if (p.power === 'gulel' && inShoot() && p.shootT <= 0) {
    p.shootT = tune.pebble_gap; shootS();
    S.ents.push({ kind: 'pebble', x: p.x + p.face * 20, y: p.y - 38, w: 10, h: 10, vx: p.face * tune.pebble_speed + p.vx * 0.3, vy: -120, alive: true, life: 1.4 });
  }
  // thorns and water
  const cL = Math.floor((p.x - p.w / 2 + 4) / T), cR = Math.floor((p.x + p.w / 2 - 4) / T), rf = Math.floor((p.y - 6) / T);
  for (let c = cL; c <= cR; c++) if (tileAt(c, rf) === '^') hurt(S, 0);
  if (p.y > ROWS * T + 60) { die(S, true); return; }
  // the checkpoint diya and the gate
  for (const e of S.ents) {
    if (e.kind === 'diya' && !e.lit && p.x > e.x - 10) { e.lit = true; S.check = { x: e.x, y: e.y }; diyaS(); pop(S, e.x, e.y - 80, 'Diya jal gaya!', GOLD); }
    if (e.kind === 'gate' && p.x > e.x - 40) { S.phase = 'win'; S.phaseT = 0; S.gate = e; p.vx = 0; bellS(); events.push({ t: 'win', level: S.lv.i }); }
  }
}

function headBump(S, p) {
  const r = Math.floor((p.y - p.h - 2) / T), c = Math.floor(p.x / T);
  dust(S, p.x, (r + 1) * T, 2); bumpS();
}

function updateEnt(S, e, dt) {
  const p = S.p, v = view();
  const near = Math.abs(e.x - (S.cam.x + v.w / 2)) < v.w * 0.75 + 200;
  if (e.kind === 'laddoo' || e.kind === 'drop') {
    if (e.kind === 'drop') { e.vy += tune.gravity * 0.8 * dt; e.vx *= 0.99; e.w = e.h = 24; moveX(e, e.vx * dt); moveY(e, e.vy * dt); if (e.on) e.vx *= 0.8; e.t = (e.t || 0) + dt; if (e.y > ROWS * T + 80) e.alive = false; }
    const box = e.kind === 'laddoo' ? { x: e.x, y: e.y + 14, w: 26, h: 28 } : { x: e.x, y: e.y, w: 30, h: 30 };
    if (S.phase === 'play' && (e.kind === 'laddoo' || e.t > 0.25) && touches(p, box)) collect(S, e);
    return;
  }
  if (e.kind === 'pebble') {
    e.life -= dt; e.vy += 900 * dt; e.x += e.vx * dt; e.y += e.vy * dt;
    if (e.life <= 0 || isSolid(tileAt(Math.floor(e.x / T), Math.floor(e.y / T)))) { e.alive = false; dust(S, e.x, e.y, 2); return; }
    for (const f of S.ents) if (f.alive && f !== e && (BODY[f.kind] || f.kind === 'fruit' || f.kind === 'handi') && f.st !== 'out') {
      const fb = f.kind === 'handi' ? handiBox(f) : f.kind === 'fruit' ? { x: f.x, y: f.y + 16, w: 28, h: 30 } : f;
      if (touches(e, fb)) { e.alive = false; if (f.kind === 'handi') breakHandi(S, f); else if (f.kind === 'fruit') { f.alive = false; burst(S, f.x, f.y, '#7a5a2a', 8); } else knockOut(S, f, Math.sign(e.vx)); return; }
    }
    return;
  }
  if (e.kind === 'handi') {
    e.sw = (e.sw || 0) * 0.95; e.ph = (e.ph || 0) + dt;
    if (S.phase === 'play' && p.vy < 0 && touches(p, handiBox(e))) { breakHandi(S, e); p.vy = 140; }
    else if (S.phase === 'play' && p.vy > 0 && touches(p, handiBox(e)) && p.y < e.y + 30) { breakHandi(S, e); p.vy = -tune.stomp_bounce; }
    return;
  }
  if (e.kind === 'fruit') {
    if (e.st === 'hang' && S.phase === 'play' && Math.abs(p.x - e.x) < tune.fruit_trigger && p.y > e.y) { e.st = 'shake'; e.t = 0; }
    if (e.st === 'shake') { e.t += dt; if (e.t > 0.25) { e.st = 'fall'; dropS(); } }
    if (e.st === 'fall') {
      e.vy += tune.gravity * 0.75 * dt; e.y += e.vy * dt;
      if (S.phase === 'play' && touches(p, { x: e.x, y: e.y + 30, w: 26, h: 28 })) hurt(S, Math.sign(p.x - e.x));
      const r = Math.floor((e.y + 30) / T); if (isSolid(tileAt(Math.floor(e.x / T), r))) { e.alive = false; burst(S, e.x, r * T, '#8a6a3a', 9); thudS(); }
      if (e.y > ROWS * T + 80) e.alive = false;
    }
    return;
  }
  if (!BODY[e.kind]) { if (e.kind === 'diya' || e.kind === 'gate') e.ph = (e.ph || 0) + dt; return; }
  // the creatures
  e.ph += dt;
  if (e.st === 'out') { e.vy += tune.gravity * dt; e.y += e.vy * dt; e.x += e.vx * dt; e.rot = (e.rot || 0) + dt * 8; if (e.y > ROWS * T + 200) e.alive = false; return; }
  if (e.st === 'flat') { e.st_t += dt; if (e.st_t > 0.5) e.alive = false; return; }
  if (!near) return;
  if (e.kind === 'crow') {
    e.st_t += dt; e.x += e.face * tune.crow_speed * dt; e.y = e.y0 + Math.sin(e.ph * 1.6) * tune.crow_swoop * 0.5;
    if (Math.abs(e.x - e.home) > 240) { e.face = Math.sign(e.home - e.x); e.x += e.face * 2; }
  } else {
    let sp = e.kind === 'monkey' ? tune.monkey_speed : e.kind === 'crab' ? tune.crab_speed : tune.goat_speed;
    if (e.kind === 'goat') {
      e.st_t += dt;
      const sees = Math.abs(p.y - e.y) < 50 && Math.sign(p.x - e.x) === e.face && Math.abs(p.x - e.x) < tune.goat_sight && S.phase === 'play';
      if (e.st === 'walk' && sees && e.st_t > 0.6) { e.st = 'warn'; e.st_t = 0; bleatS(); }
      else if (e.st === 'warn') { sp = 0; if (e.st_t > tune.goat_warn) { e.st = 'charge'; e.st_t = 0; } }
      else if (e.st === 'charge') { sp = tune.goat_charge; if (e.st_t > 0.4 && hrand(S.t * 60 | 0) < 0.08) dust(S, e.x - e.face * 20, e.y, 1); if (e.st_t > 2.2) { e.st = 'rest'; e.st_t = 0; } }
      else if (e.st === 'rest') { sp = 0; if (e.st_t > 0.8) { e.st = 'walk'; e.st_t = 0; } }
    }
    if (e.kind === 'monkey' && e.on) { e.hop -= dt; if (e.hop <= 0) { e.vy = -520; e.hop = 1.6 + rng() * 2.4; } }
    e.vx = e.face * sp; e.vy += tune.gravity * dt;
    moveX(e, e.vx * dt); moveY(e, Math.min(e.vy, tune.max_fall) * dt);
    if (e.wall || (e.on && !groundAhead(e, e.face))) { e.face *= -1; if (e.st === 'charge') { e.st = 'rest'; e.st_t = 0; S.shake = 0.3; thudS(); } }
    if (e.y > ROWS * T + 80) e.alive = false;
  }
  // meeting Chhotu
  if (S.phase !== 'play' || p.inv > tune.hurt_time - 0.15) return;
  if (!touches(p, e, 3)) return;
  const snapping = e.kind === 'crab' && (e.ph % tune.crab_cycle) / tune.crab_cycle < tune.crab_snap;
  if (p.vy > 60 && p.y - p.vy / 60 <= e.y - e.h + 14 && !snapping) { // a bop on the head
    p.vy = -(inJump() ? tune.stomp_bounce_held : tune.stomp_bounce); p.held = inJump();
    if (e.kind === 'goat' && !e.dazed) { e.dazed = true; e.st = 'rest'; e.st_t = -1.2; stompS(); pop(S, e.x, e.y - 60, 'Meh!', CREAM); return; }
    e.st = 'flat'; e.st_t = 0; stompS(); pop(S, e.x, e.y - 50, 'Bop!', GOLD); burst(S, e.x, e.y - 10, '#f6ecd6', 6);
  } else hurt(S, Math.sign(p.x - e.x) || -e.face);
}
const handiBox = e => ({ x: e.x, y: e.y + 48, w: 40, h: 42 });
function knockOut(S, e, dir) { e.st = 'out'; e.vx = dir * 120; e.vy = -420; stompS(); pop(S, e.x, e.y - 50, 'Bop!', GOLD); }

function breakHandi(S, e) {
  e.alive = false; breakS(); S.shake = 0.25;
  burst(S, e.x, e.y + 30, '#b8582a', 12); burst(S, e.x, e.y + 34, '#fff6e8', 8); // pot shards and dahi
  const n = e.holds === 'laddoos' ? 4 : 1;
  for (let k = 0; k < n; k++) S.ents.push({ kind: 'drop', what: e.holds === 'laddoos' ? 'laddoo' : e.holds, x: e.x, y: e.y + 40, vx: (k - (n - 1) / 2) * 90 + (n === 1 ? 60 : 0), vy: -420 - k * 30, w: 24, h: 24, alive: true, t: 0 });
  pop(S, e.x, e.y + 10, 'Dahi handi!', CREAM);
}
function collect(S, e) {
  e.alive = false; const p = S.p, what = e.kind === 'laddoo' ? 'laddoo' : e.what;
  if (what === 'laddoo') { S.laddoos++; laddooS(); sparkle(S, e.x, e.y + 10); return; }
  if (what === 'jalebi') { p.hearts = Math.min(tune.hearts, p.hearts + 1); powerS(); pop(S, e.x, e.y - 30, 'Jalebi! +1', GOLD); return; }
  p.power = what; powerS(); pop(S, e.x, e.y - 30, what === 'kite' ? 'Patang! Hold jump to glide' : 'Gulel! X to shoot', GOLD);
  events.push({ t: 'power', what });
}
function hurt(S, dir) {
  const p = S.p; if (p.inv > 0 || S.phase !== 'play') return;
  p.inv = tune.hurt_time; p.vx = (dir || -p.face) * 260; p.vy = -420; p.on = false; S.shake = 0.35;
  if (p.power) { pop(S, p.x, p.y - 80, p.power === 'kite' ? 'The patang tore!' : 'The gulel snapped!', CREAM); p.power = null; hurtS(); return; }
  p.hearts--; hurtS();
  if (p.hearts <= 0) die(S, false);
}
function die(S, fell) {
  const p = S.p; S.phase = 'dead'; S.phaseT = fell ? 0.8 : 0; p.vy = fell ? 0 : -700; p.vx = 0; S.deaths++; dieS();
  events.push({ t: 'die', fell });
}
function afterDeath(S) {
  S.lives--;
  if (S.lives <= 0) { finishLevel(false); return; }
  S.p = newChhotu(S.check.x, S.check.y); S.p.inv = 1; S.phase = 'play';
  const v = view(); S.cam.x = Math.max(0, Math.min(S.cols * T - v.w, S.p.x - v.w * 0.35));
}
function finishLevel(win) {
  if (state.result) return;
  const S = state; S.phase = 'over'; const stars = win ? 1 + (S.laddoos >= Math.ceil(S.total * tune.star_laddoos) ? 1 : 0) + (S.deaths === 0 ? 1 : 0) : 0;
  S.result = { win, stars, laddoos: S.laddoos, total: S.total, time: S.t };
  if (win) {
    const sv = SAVE.load(); sv.stars[S.lv.i] = Math.max(sv.stars[S.lv.i] || 0, stars); SAVE.save(sv); winTune();
    dispatchEvent(new CustomEvent('pyg:level', { detail: { level: S.lv.i + 1, label: S.L.name } }));
  } else sadTune();
  scene = 'results';
}

// ---- Little effects ---------------------------------------------------------------------------------------------
function dust(S, x, y, n) { for (let k = 0; k < n; k++) S.parts.push({ x: x + (hrand(S.t * 999 + k) - 0.5) * 20, y: y - 4, vx: (hrand(S.t * 777 + k) - 0.5) * 80, vy: -30 - hrand(k + S.t * 31) * 40, t: 0, life: 0.5, r: 5 + hrand(k) * 5, c: '#d9c29a', kind: 'puff' }); }
function burst(S, x, y, c, n) { for (let k = 0; k < n; k++) { const a = hrand(S.t * 400 + k * 3) * 6.28, v = 120 + hrand(S.t * 300 + k) * 220; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, g: 1400, t: 0, life: 0.8, r: 3 + hrand(k * 7) * 4, c, kind: 'chip' }); } }
function sparkle(S, x, y) { for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; S.parts.push({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, t: 0, life: 0.4, r: 2.5, c: '#ffe27a', kind: 'spark' }); } }
function pop(S, x, y, s, c) { S.pops.push({ x, y, s, c, t: 0 }); }
