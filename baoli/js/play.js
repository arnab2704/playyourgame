// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is careful ledge-climbing, trap-dodging and parry-timed sword duels, climbing up out of a stepwell fort, tense and fun for a twenty-minute session?
// Date: 2026-12-15
// Play: Veera's running, careful steps, jumps, ledge hangs and climbs, ropes, the traps of the
// baoli, the duel (strike, parry, riposte) and the guards. Gameplay randomness reads rng();
// every number reads tune.<name>.
'use strict';

const GUARD = { g: 'sipahi', f: 'chor', b: 'pahalwan', B: 'senapati' };
const REACH = { sipahi: 92, chor: 74, pahalwan: 104, senapati: 96 };
const IDEAL = { sipahi: 78, chor: 64, pahalwan: 92, senapati: 80 };
const H_STAND = 96, H_CROUCH = 58, HANG = 104; // feet below the hands while hanging

function startLevel(i) {
  const L = LEVELS[i], map = L.map.map(r => r.split(''));
  const S = {
    lv: { i }, L, map, cols: map[0].length, rows: map.length, t: 0,
    guards: [], items: [], darts: [], debris: [], parts: [], pops: [], gates: [], levers: [], spouts: [], loose: {}, torches: [],
    hasKey: false, needsKey: false, deaths: 0, phase: 'play', phaseT: 0, result: null, cam: { x: 0, y: 0 }, shake: 0, msg: null,
  };
  for (let r = 0; r < S.rows; r++) for (let c = 0; c < S.cols; c++) {
    const ch = map[r][c], x = c * CW + CW / 2, y = (r + 1) * RH;
    if (ch === 'P') S.start = { x, y };
    else if (GUARD[ch]) { const kind = GUARD[ch]; S.guards.push({ kind, x, y, face: -1, hp: tune[kind + '_hp'], st: 'idle', t: 0, cd: 1, kvx: 0, vy: 0, ph: hrand(c * 7 + r) * 6 }); }
    else if (ch === 'h' || ch === 'H' || ch === 'k') { S.items.push({ kind: ch === 'k' ? 'key' : ch === 'H' ? 'golden' : 'lota', x, y, alive: true }); if (ch === 'k') S.needsKey = true; }
    else if (ch === 'c') S.items.push({ kind: 'diya', x, y, alive: true, lit: false });
    else if (ch === 'E') S.exit = { x, y, c, r };
    else if (ch === 'G') S.gates.push({ c, r, open: 0, lift: 0 });
    else if (ch === 'l') S.levers.push({ c, r, x, y, on: 0 });
    else if (ch === 'a' || ch === 'A') S.spouts.push({ c, r, dir: ch === 'a' ? 1 : -1, t: hrand(c * 13 + r) * tune.dart_every });
    else if (ch === 'S') map[r][c] = 'S';
    // torches on the back wall, placed by look only
    if (!isWallCh(ch) && ch !== 'r' && r > 0 && hrand(c * 31 + r * 17 + i * 7) < 0.16 && c % 2 === 1) S.torches.push({ x, y: y - 92, ph: hrand(c + r) * 6 });
  }
  S.check = { x: S.start.x, y: S.start.y };
  S.p = newVeera(S.start.x, S.start.y);
  for (const g of S.guards) g.face = Math.sign(S.p.x - g.x) || -1;
  state = S;
  centerCam(S, true);
  motesReset(['drip', 'mote', 'spark', 'mote'], 14); motesFor = '';
  return S;
}
function newVeera(x, y) { return { x, y, vx: 0, vy: 0, face: 1, st: 'stand', t: 0, hp: Math.min(tune.max_health, tune.health), maxhp: Math.min(tune.max_health, tune.health), peak: y, parryT: 0, struck: false, ledge: null, rope: null, anim: 0, inv: 0, crouch: false, sword: 0 }; }

// ---- Input ---------------------------------------------------------------------------------------
const vhold = new Set(), vhit = new Set();
const inLeft = () => down.has('ArrowLeft') || down.has('KeyA') || vhold.has('left');
const inRight = () => down.has('ArrowRight') || down.has('KeyD') || vhold.has('right');
const inUp = () => down.has('ArrowUp') || down.has('KeyW') || down.has('Space') || vhold.has('up');
const inUpHit = () => pressed('ArrowUp') || pressed('KeyW') || pressed('Space') || vhit.has('up');
const inDown = () => down.has('ArrowDown') || down.has('KeyS') || vhold.has('down');
const inDownHit = () => pressed('ArrowDown') || pressed('KeyS') || vhit.has('down');
const inCareful = () => down.has('ShiftLeft') || down.has('ShiftRight') || vhold.has('walk');
const inStrike = () => pressed('KeyX') || pressed('KeyJ') || pressed('KeyE') || pressed('Enter') || vhit.has('strike');
const inParry = () => pressed('KeyZ') || pressed('KeyK') || pressed('KeyC') || vhit.has('parry');

// ---- The well ------------------------------------------------------------------------------------
function cell(c, r) { const S = state; if (c < 0 || c >= S.cols || r < 0) return '#'; if (r >= S.rows) return '~'; return S.map[r][c]; }
function wallAt(c, r) { if (isWallCh(cell(c, r))) return true; const g = gateAt(c, r); return !!(g && g.lift < 0.8); }
function gateAt(c, r) { return state.gates.find(g => g.c === c && g.r === r); }
function floorAt(c, r) { const ch = cell(c, r); if (isWallCh(ch) || ch === '~') return false; return SLAB.includes(ch) || isWallCh(cell(c, r + 1)); }
const colOf = x => Math.floor(x / CW), rowOf = y => Math.floor((y - 1) / RH); // the row whose floor is at or below the feet
function onFloor(b) { const r = rowOf(b.y); return Math.abs(b.y - (r + 1) * RH) < 1.5 && floorAt(colOf(b.x), r); }
function blockedX(b, nx, h) { // is the body at x = nx inside a wall cell or a shut gate?
  const r0 = Math.floor((b.y - h + 4) / RH), r1 = Math.floor((b.y - 4) / RH), half = 12;
  for (let r = r0; r <= r1; r++) for (const ex of [nx - half, nx + half]) {
    const c = colOf(ex); if (isWallCh(cell(c, r))) return true;
    const g = gateAt(c, r); if (g && g.lift < 0.8 && Math.abs(ex - (c * CW + CW / 2)) < 10 + half) return true;
  }
  return false;
}
function moveX(b, dx, h) { const nx = b.x + dx; if (!blockedX(b, nx, h)) { b.x = nx; return false; } return true; }
// A ledge the hands can catch: the corner of a floor beside open air. Returns { x, y, side, c, r } or null.
function findLedge(hx, hyTop, hyBot, dirPref) {
  const S = state; let best = null;
  const r0 = Math.floor(hyTop / RH) - 1, r1 = Math.floor(hyBot / RH) + 1;
  for (let r = Math.max(0, r0); r <= Math.min(S.rows - 1, r1); r++) {
    const y = (r + 1) * RH; if (y < hyTop || y > hyBot) continue;
    const c0 = colOf(hx) - 1, c1 = colOf(hx) + 1;
    for (let c = c0; c <= c1; c++) {
      if (!floorAt(c, r)) continue;
      for (const side of [-1, 1]) {
        const oc = c + side; if (floorAt(oc, r) || wallAt(oc, r)) continue;
        const x = side > 0 ? (c + 1) * CW : c * CW, hangX = x + side * 14;
        const d = Math.abs(hx - hangX); if (d > tune.grab_reach) continue;
        const score = d - (dirPref && side === dirPref ? 20 : 0);
        if (!best || score < best.score) best = { x, y, side, c, r, score };
      }
    }
  }
  return best;
}
function ropeAt(x, yTop, yBot) {
  const S = state, c = colOf(x); if (Math.abs(x - (c * CW + CW / 2)) > 22) return null;
  let top = -1, bot = -1;
  for (let r = 0; r < S.rows; r++) if (cell(c, r) === 'r') { if (top < 0) top = r; bot = r; }
  if (top < 0) return null;
  const rt = top * RH, rb = (bot + 1) * RH;
  if (yBot < rt || yTop > rb) return null;
  return { c, x: c * CW + CW / 2, top: rt, bot: rb };
}

// ---- The step --------------------------------------------------------------------------------------
function updatePlay(dt) {
  const S = state; S.t += dt; S.shake = Math.max(0, S.shake - dt * 3);
  if (S.msg) { S.msg.t -= dt; if (S.msg.t <= 0) S.msg = null; }
  updateTraps(S, dt);
  if (S.phase === 'play') updateVeera(S, dt);
  else if (S.phase === 'dead') { S.phaseT += dt; S.p.t += dt; if (S.phaseT > 1.7) respawn(S); }
  else if (S.phase === 'win') { S.phaseT += dt; S.p.t += dt; if (S.phaseT > 1.6) finishLevel(true); }
  for (const g of S.guards) updateGuard(S, g, dt);
  for (const q of S.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; }
  S.parts = S.parts.filter(q => q.t < q.life);
  for (const q of S.pops) { q.t += dt; q.y -= 30 * dt; }
  S.pops = S.pops.filter(q => q.t < 1.4);
  motesStep(dt);
  centerCam(S, false, dt);
}
function centerCam(S, snap, dt = 1) {
  const v = view(), p = S.p, ww = S.cols * CW, wh = S.rows * RH;
  let tx = p.x - v.w / 2, ty = p.y - 60 - v.h * 0.55;
  tx = ww <= v.w ? (ww - v.w) / 2 : Math.max(0, Math.min(ww - v.w, tx));
  ty = wh <= v.h ? (wh - v.h) / 2 : Math.max(0, Math.min(wh - v.h, ty));
  if (snap) { S.cam.x = tx; S.cam.y = ty; } else { const k = Math.min(1, dt * 4); S.cam.x += (tx - S.cam.x) * k; S.cam.y += (ty - S.cam.y) * k; }
}

function nearestFoe(S, p) {
  let best = null;
  for (const g of S.guards) {
    if (g.st === 'dead' || g.st === 'fall' || g.st === 'gone') continue;
    if (Math.abs(g.y - p.y) > 4) continue;
    const d = Math.abs(g.x - p.x); if (d > tune.engage_range || !clearLine(g.x, p.x, p.y)) continue;
    if (!best || d < Math.abs(best.x - p.x)) best = g;
  }
  return best;
}
function clearLine(x0, x1, y) { const r = rowOf(y), a = Math.min(colOf(x0), colOf(x1)), b = Math.max(colOf(x0), colOf(x1)); for (let c = a + 1; c < b; c++) if (wallAt(c, r)) return false; return true; }

function updateVeera(S, dt) {
  const p = S.p; p.t += dt; p.anim += dt; p.parryT = Math.max(0, p.parryT - dt); p.inv = Math.max(0, p.inv - dt);
  const dir = (inRight() ? 1 : 0) - (inLeft() ? 1 : 0);
  const ground = ['stand', 'run', 'step', 'crouch', 'duel', 'strike', 'parry', 'land', 'hurt', 'pull'].includes(p.st);
  if (ground) {
    if (!onFloor(p)) { p.st = 'fall'; p.vy = 0; p.peak = p.y; p.vx *= 0.5; return; }
    const foe = nearestFoe(S, p);
    p.sword = foe ? Math.min(1, p.sword + dt * 6) : Math.max(0, p.sword - dt * 2);
    if (p.st === 'land' || p.st === 'hurt' || p.st === 'pull') { p.t2 -= dt; p.vx *= 0.8; moveX(p, p.vx * dt, H_STAND); if (p.t2 <= 0) p.st = 'stand'; return; }
    if (p.st === 'strike') {
      p.t2 -= dt;
      if (!p.struck && p.t2 <= tune.strike_recover) { p.struck = true; resolveStrike(S, p); }
      if (p.t2 <= 0) p.st = foe ? 'duel' : 'stand';
      return;
    }
    if (p.st === 'parry') { p.t2 -= dt; if (p.t2 <= 0) p.st = foe ? 'duel' : 'stand'; return; }
    // a lever within reach is pulled by the strike key
    const lever = S.levers.find(l => Math.abs(l.x - p.x) < 40 && Math.abs(l.y - p.y) < 4);
    if (lever && !foe && inStrike()) { pullLever(S, lever); p.st = 'pull'; p.t2 = 0.35; p.vx = 0; return; }
    if (foe) {
      p.st = 'duel'; p.face = Math.sign(foe.x - p.x) || p.face;
      if (inStrike()) { p.st = 'strike'; p.t2 = tune.strike_windup + tune.strike_recover; p.struck = false; swishS(); return; }
      if (inParry()) { p.st = 'parry'; p.t2 = 0.28; p.parryT = tune.parry_window; return; }
      if (inUpHit()) { jumpUp(S, p); return; }
      p.vx = dir * tune.duel_speed; const nx = p.x + p.vx * dt;
      if (floorAt(colOf(nx), rowOf(p.y)) || !dir) moveX(p, p.vx * dt, H_STAND); // a duel never walks you off a ledge
      return;
    }
    if (p.st === 'duel') p.st = 'stand';
    p.crouch = inDown() && !dir;
    // jumping
    if (inUpHit()) {
      const rope = ropeAt(p.x, p.y - 140, p.y);
      if (Math.abs(p.vx) > tune.run_speed * 0.6) { p.st = 'jump'; p.vx = p.face * tune.run_jump_vx; p.vy = -tune.run_jump_vy; p.peak = p.y; jumpS(); return; }
      if (dir) { p.face = dir; p.st = 'jump'; p.vx = dir * tune.stand_jump_vx; p.vy = -tune.stand_jump_vy; p.peak = p.y; jumpS(); return; }
      if (rope) { grabRope(p, rope); return; }
      jumpUp(S, p); return;
    }
    // climbing down from an edge
    if (inDownHit()) {
      const r = rowOf(p.y);
      for (const side of [p.face, -p.face]) {
        const c = colOf(p.x), ex = side > 0 ? (c + 1) * CW : c * CW;
        if (Math.abs(p.x - ex) < 40 && !floorAt(c + side, r) && !wallAt(c + side, r)) {
          p.st = 'climbDown'; p.t2 = tune.climb_down_time; p.ledge = { x: ex, y: p.y, side, c, r }; p.from = { x: p.x, y: p.y }; p.face = -side; p.vx = 0; return;
        }
      }
    }
    if (p.crouch) { p.st = 'crouch'; p.vx = 0; return; }
    if (dir) {
      if (dir !== p.face && Math.abs(p.vx) > 60) { p.vx *= 0.7; p.face = dir; } // a quick turn
      p.face = dir;
      if (inCareful()) { // a careful step stops at the very edge
        p.st = 'step'; p.vx = dir * tune.step_speed;
        const nx = p.x + p.vx * dt, r = rowOf(p.y);
        if (!floorAt(colOf(nx + dir * 10), r)) { const c = colOf(p.x), edge = dir > 0 ? (c + 1) * CW - 11 : c * CW + 11; p.x = dir > 0 ? Math.min(nx, edge) : Math.max(nx, edge); p.vx = 0; }
        else moveX(p, p.vx * dt, H_STAND);
      } else {
        p.st = 'run'; p.vx += dir * tune.run_accel * dt; if (Math.abs(p.vx) > tune.run_speed) p.vx = dir * tune.run_speed;
        if (moveX(p, p.vx * dt, H_STAND)) p.vx = 0;
      }
    } else { p.vx *= Math.pow(0.0004, dt); if (Math.abs(p.vx) < 8) p.vx = 0; moveX(p, p.vx * dt, H_STAND); p.st = Math.abs(p.vx) > 30 ? 'run' : 'stand'; }
    return;
  }
  if (p.st === 'jump' || p.st === 'jumpUp' || p.st === 'fall') { air(S, p, dt, dir); return; }
  if (p.st === 'hang') {
    const L = p.ledge;
    if (!floorAt(L.c, L.r)) { p.st = 'fall'; p.vy = 0; p.peak = p.y; return; } // the slab gave way
    p.x = L.x + L.side * 14; p.y = L.y + HANG; looseStep(S, L.c, L.r);
    if (inUpHit() || (inUp() && p.t > 0.25)) { p.st = 'climb'; p.t2 = tune.climb_time; p.from = { x: p.x, y: p.y }; climbS(); return; }
    if (inDownHit()) { p.st = 'fall'; p.vy = 0; p.peak = p.y; p.vx = 0; return; }
    return;
  }
  if (p.st === 'climb') {
    p.t2 -= dt; const L = p.ledge, k = 1 - Math.max(0, p.t2) / tune.climb_time, ease = k * k * (3 - 2 * k);
    const tx = L.x - L.side * 20, ty = L.y;
    const xk = Math.max(0, Math.min(1, (k - 0.35) / 0.65)), yk = Math.min(1, k / 0.75);
    p.x = p.from.x + (tx - p.from.x) * xk * xk * (3 - 2 * xk);
    p.y = p.from.y + (ty - p.from.y) * yk * (2 - yk);
    if (!floorAt(L.c, L.r)) { p.st = 'fall'; p.vy = 0; p.peak = p.y; return; }
    if (p.t2 <= 0) { p.x = tx; p.y = ty; p.st = 'stand'; p.vx = 0; }
    return;
  }
  if (p.st === 'climbDown') {
    p.t2 -= dt; const L = p.ledge, k = 1 - Math.max(0, p.t2) / tune.climb_down_time;
    p.x = p.from.x + (L.x + L.side * 14 - p.from.x) * k; p.y = p.from.y + HANG * k;
    if (p.t2 <= 0) { p.st = 'hang'; p.t = 0; }
    return;
  }
  if (p.st === 'rope') {
    const R = p.rope; p.x = R.x;
    if (dir && inUpHit()) { p.st = 'jump'; p.face = dir; p.vx = dir * tune.stand_jump_vx * 1.2; p.vy = -tune.stand_jump_vy * 0.75; p.peak = p.y; p.rope = null; p.ropeCool = 0.25; jumpS(); return; }
    const v = (inUp() ? -1 : 0) + (inDown() ? 1 : 0);
    const topY = R.top + 112, botY = R.bot + 100;
    p.y = Math.max(topY, Math.min(botY, p.y + v * tune.rope_speed * dt)); if (v) p.anim += dt * 2;
    p.topT = p.y <= topY && inUp() ? (p.topT || 0) + dt : 0;
    if (p.y <= topY && (inUpHit() || p.topT > 0.3)) { p.st = 'jumpUp'; p.vy = -tune.jump_up_speed; p.vx = 0; p.peak = p.y; p.rope = null; p.ropeCool = 0.4; return; }
    if (p.y >= botY && inDownHit()) { p.st = 'fall'; p.vy = 0; p.peak = p.y; p.rope = null; p.ropeCool = 0.4; }
    if (dir) p.face = dir;
    return;
  }
}
function jumpUp(S, p) { p.st = 'jumpUp'; p.vx = 0; p.vy = -tune.jump_up_speed; p.peak = p.y; jumpS(); }
function grabRope(p, R) { p.st = 'rope'; p.rope = R; p.x = R.x; p.vx = 0; p.vy = 0; p.y = Math.max(R.top + 112, Math.min(R.bot + 100, p.y)); ropeS(); }
function air(S, p, dt, dir) {
  p.ropeCool = Math.max(0, (p.ropeCool || 0) - dt);
  p.vy += tune.gravity * dt; p.vy = Math.min(p.vy, 1400);
  if (p.st === 'fall' && dir) p.vx += dir * 200 * dt; // a little steering while falling
  if (moveX(p, p.vx * dt, H_STAND)) p.vx = 0;
  const prevY = p.y; p.y += p.vy * dt; p.peak = Math.min(p.peak, p.y);
  if (p.vy > 0 && p.st === 'jumpUp') p.st = 'fall';
  // the head against a slab or the stone above
  if (p.vy < 0) { const head = p.y - H_STAND, hr = Math.floor(head / RH), c = colOf(p.x), sy = hr * RH + 18; if (wallAt(c, hr) || (head < sy && prevY - H_STAND >= sy && floorAt(c, hr - 1))) { p.y = prevY; p.vy = 60; bumpS(); } }
  // catching a ledge or a rope (hold Down to let things pass)
  if (!inDown() && (p.st !== 'fall' || inUp())) { // jumps catch edges; a fall catches one while Up is held
    const hands = p.y - 112, prevHands = prevY - 112;
    const L = findLedge(p.x + (p.st === 'jumpUp' ? 0 : p.face * 6), Math.min(hands, prevHands) - 6, Math.max(hands, prevHands) + (p.vy > 0 ? 18 : 30), p.st === 'jumpUp' ? 0 : -p.face);
    if (L && (p.st !== 'jump' || p.vy > -200 || L.y > hands)) { p.st = 'hang'; p.ledge = L; p.vx = 0; p.vy = 0; p.face = -L.side; p.t = 0; grabS(); looseStep(S, L.c, L.r); return; }
    if (!p.ropeCool) { const R = ropeAt(p.x, p.y - 120, p.y - 60); if (R) { grabRope(p, R); return; } }
  }
  // landing
  if (p.vy > 0) {
    const r = rowOf(prevY), fy = (r + 1) * RH; // the floor below where the feet were
    if (prevY <= fy + 0.5 && p.y >= fy && floorAt(colOf(p.x), r)) {
      p.y = fy; const drop = (p.y - p.peak) / RH; p.vy = 0;
      if (cell(colOf(p.x), r) === 'x' && spearUp(S, colOf(p.x), r)) { die(S, 'The spears were up.'); return; }
      if (drop >= tune.deadly_drop) { die(S, 'Too far a fall.'); return; }
      if (drop >= tune.safe_drop) { p.st = 'land'; p.t2 = 0.65; p.vx = 0; hurtV(S, 1, 'A hard landing'); thudS(); dust(S, p.x, p.y, 6); return; }
      p.st = 'land'; p.t2 = p.peak < p.y - 40 ? 0.14 : 0.05; p.vx *= 0.4; landS(); dust(S, p.x, p.y, 3);
      looseStep(S, colOf(p.x), r);
      return;
    }
  }
  if (cell(colOf(p.x), rowOf(p.y)) === '~' || p.y > state.rows * RH + 40) { splashS(); die(S, 'Into the deep water.'); }
}

// ---- Traps ------------------------------------------------------------------------------------------
function spearUp(S, c, r) { const k = ((S.t + c * 0.37 + r * 0.21) % tune.spear_cycle) / tune.spear_cycle; return k < tune.spear_up / tune.spear_cycle; }
function bladeAngle(S, c, r) { return Math.sin((S.t + c * 0.5 + r * 0.3) * Math.PI * 2 / tune.blade_period) * 1.15; }
function looseStep(S, c, r) {
  if (cell(c, r) !== 'L') return;
  const k = c + ',' + r; if (!S.loose[k]) { S.loose[k] = { t: tune.loose_delay }; crackS(); }
}
function updateTraps(S, dt) {
  const p = S.p;
  // cracked slabs shake, then drop
  for (const k in S.loose) {
    const L = S.loose[k]; if (L.done) continue; L.t -= dt;
    if (L.t <= 0) { const [c, r] = k.split(',').map(Number); S.map[r][c] = ' '; L.done = true; S.debris.push({ x: c * CW + CW / 2, y: (r + 1) * RH + 10, vy: 0, peak: (r + 1) * RH }); rumbleS(); S.shake = 0.3; }
  }
  for (const d of S.debris) {
    if (d.done) continue; d.vy += tune.gravity * dt; const py = d.y; d.y += d.vy * dt;
    const r = rowOf(py), fy = (r + 1) * RH, c = colOf(d.x);
    if (S.phase === 'play' && Math.abs(p.x - d.x) < 34 && d.y > p.y - H_STAND && py < p.y - 20 && p.st !== 'dead') { d.done = true; hurtV(S, 1, 'A falling slab!'); burst(S, d.x, d.y, '#c8a070', 10); continue; }
    for (const g of S.guards) if (g.st !== 'dead' && g.st !== 'gone' && Math.abs(g.x - d.x) < 34 && d.y > g.y - 90 && py < g.y - 20) { d.done = true; hitGuard(S, g, 2, 0); burst(S, d.x, d.y, '#c8a070', 10); }
    if (!d.done && py <= fy && d.y >= fy && floorAt(c, r)) { d.done = true; d.y = fy; burst(S, d.x, fy - 6, '#c8a070', 12); rumbleS(); S.shake = 0.25; looseStep(S, c, r); }
    if (d.y > S.rows * RH + 100) d.done = true;
  }
  S.debris = S.debris.filter(d => !d.done);
  // gates and levers
  for (const g of S.gates) { g.open = Math.max(0, g.open - dt); const want = g.open > 0 ? 1 : 0, was = g.lift; g.lift += Math.sign(want - g.lift) * Math.min(Math.abs(want - g.lift), dt * 3); if (was > 0.5 && g.lift <= 0.5) gateS(); if (g.open > 0 && g.open < 3 && Math.floor(g.open * 4) !== Math.floor((g.open + dt) * 4)) tickS(); }
  for (const l of S.levers) l.on = Math.max(0, l.on - dt);
  // darts from the makara spouts
  for (const s of S.spouts) {
    s.t -= dt;
    if (s.t <= 0) { s.t = tune.dart_every; const x = s.dir > 0 ? (s.c + 1) * CW : s.c * CW, y = (s.r + 1) * RH - 74; if (Math.abs(y - p.y) < 500) { S.darts.push({ x, y, vx: s.dir * tune.dart_speed }); dartS(); } }
  }
  for (const d of S.darts) {
    d.x += d.vx * dt; const c = colOf(d.x), r = rowOf(d.y + 1);
    if (wallAt(c, Math.floor(d.y / RH))) { d.done = true; dust(S, d.x, d.y, 2); continue; }
    if (S.phase === 'play' && p.st !== 'dead' && Math.abs(d.x - p.x) < 14) { const h = p.st === 'crouch' ? H_CROUCH : ['hang', 'climb', 'rope'].includes(p.st) ? 0 : H_STAND; if (h && d.y > p.y - h && d.y < p.y) { d.done = true; hurtV(S, 1, 'A dart!'); } }
  }
  S.darts = S.darts.filter(d => !d.done);
  if (S.phase !== 'play' || p.st === 'dead') return;
  // spears and blades under Veera's feet
  const pc = colOf(p.x), pr = rowOf(p.y), onIt = ['stand', 'run', 'step', 'crouch', 'duel', 'strike', 'parry', 'land', 'hurt', 'pull'].includes(p.st);
  if (onIt && cell(pc, pr) === 'x' && spearUp(S, pc, pr)) die(S, 'The spears rose.');
  for (let dc = -1; dc <= 1; dc++) {
    const c = pc + dc; if (cell(c, pr) !== 'S') continue;
    const a = bladeAngle(S, c, pr), bx = c * CW + CW / 2 + Math.sin(a) * 96, by = pr * RH + 18 + Math.cos(a) * 96;
    if (Math.abs(bx - p.x) < 22 && by > p.y - (p.st === 'crouch' ? H_CROUCH : H_STAND) && by < p.y + 4 && !['hang', 'climb'].includes(p.st)) die(S, 'The blade swung through.');
  }
  // items and the way out
  for (const it of S.items) {
    if (!it.alive || Math.abs(it.x - p.x) > 26 || Math.abs(it.y - p.y) > 8) continue;
    if (it.kind === 'diya') { if (!it.lit) { it.lit = true; S.check = { x: it.x, y: it.y }; pop(S, it.x, it.y - 120, 'The diya is lit', GOLD); diyaS(); } continue; }
    it.alive = false; drinkS();
    if (it.kind === 'lota') { p.hp = Math.min(p.maxhp, p.hp + 1); pop(S, it.x, it.y - 110, '+1 flame', GOLD); }
    else if (it.kind === 'golden') { p.maxhp = Math.min(tune.max_health, p.maxhp + 1); p.hp = p.maxhp; pop(S, it.x, it.y - 110, 'Golden lota: one more flame', GOLD); }
    else if (it.kind === 'key') { S.hasKey = true; pop(S, it.x, it.y - 110, 'The chaabi!', GOLD); }
  }
  if (S.exit && Math.abs(S.exit.x - p.x) < 24 && Math.abs(S.exit.y - p.y) < 4 && onIt) {
    if (S.needsKey && !S.hasKey) { if (!S.msg) S.msg = { s: 'Locked. Find the chaabi (key)!', t: 2 }; }
    else { S.phase = 'win'; S.phaseT = 0; p.st = 'stand'; p.vx = 0; doorS(); events.push({ t: 'win', level: S.lv.i }); }
  }
}
function pullLever(S, l) {
  const i = S.levers.indexOf(l), g = S.gates[i] || S.gates[S.gates.length - 1];
  l.on = 0.6; leverS();
  if (g) { g.open = tune.gate_time; pop(S, l.x, l.y - 120, `The gate opens for ${tune.gate_time} seconds!`, GOLD); events.push({ t: 'lever', i }); }
}

// ---- The duel ----------------------------------------------------------------------------------------
function resolveStrike(S, p) {
  const g = nearestFoe(S, p); if (!g || Math.abs(g.x - p.x) > tune.strike_reach || Math.sign(g.x - p.x) !== p.face) return;
  if (g.st === 'stagger' || g.st === 'wind' || g.st === 'hurt' || rng() >= tune[g.kind + '_block']) { hitGuard(S, g, 1, p.face); return; }
  g.st = 'block'; g.t = 0.3; clangS(); spark(S, (g.x + p.x) / 2, p.y - 70); g.kvx = p.face * 60;
}
function hitGuard(S, g, n, dir) {
  g.hp -= n; g.kvx = dir * tune.knockback; hitS(); burst(S, g.x, g.y - 60, '#a8202a', 6);
  if (g.hp <= 0) { g.st = 'dead'; g.t = 0; pop(S, g.x, g.y - 120, g.kind === 'senapati' ? 'The Senapati falls!' : 'Down!', CREAM); events.push({ t: 'guard', kind: g.kind }); }
  else { g.st = 'hurt'; g.t = 0.32; }
}
function hurtV(S, n, why) {
  const p = S.p; if (p.inv > 0 || S.phase !== 'play') return;
  p.hp -= n; p.inv = 0.6; S.shake = 0.35; hurtS(); burst(S, p.x, p.y - 60, '#a8202a', 6);
  if (why) pop(S, p.x, p.y - 120, why, '#ffb0a0');
  if (p.hp <= 0) die(S, why || 'Veera falls.');
}
function updateGuard(S, g, dt) {
  g.ph += dt; g.t -= dt; const p = S.p;
  if (g.st === 'gone') return;
  if (g.st === 'dead') { g.kvx *= Math.pow(0.02, dt); tryMove(g, g.kvx * dt); if (g.t < -2.5) g.st = 'gone'; return; }
  if (g.st === 'fall') {
    g.vy += tune.gravity * dt; const py = g.y; g.y += g.vy * dt; g.x += g.kvx * dt * 0.5;
    const r = rowOf(py), fy = (r + 1) * RH;
    if (py <= fy && g.y >= fy && floorAt(colOf(g.x), r)) { g.y = fy; g.vy = 0; const drop = (g.y - g.peak) / RH; thudS(); if (drop >= tune.safe_drop || (cell(colOf(g.x), r) === 'x' && spearUp(S, colOf(g.x), r))) { g.st = 'dead'; g.t = 0; g.hp = 0; events.push({ t: 'guard', kind: g.kind }); pop(S, g.x, g.y - 110, 'Down!', CREAM); } else { g.st = 'duel'; } }
    if (g.y > S.rows * RH + 60 || cell(colOf(g.x), rowOf(g.y)) === '~') { g.st = 'gone'; splashS(); }
    return;
  }
  // knocked back: off a ledge means a fall
  if (Math.abs(g.kvx) > 1) { g.kvx *= Math.pow(0.004, dt); tryMove(g, g.kvx * dt); if (!floorAt(colOf(g.x), rowOf(g.y))) { g.st = 'fall'; g.vy = 0; g.peak = g.y; return; } }
  const same = Math.abs(g.y - p.y) < 4 && S.phase === 'play' && p.st !== 'dead', d = Math.abs(p.x - g.x);
  const sees = same && d < tune.guard_sight && clearLine(g.x, p.x, g.y) && ['stand', 'run', 'step', 'crouch', 'duel', 'strike', 'parry', 'land', 'hurt', 'pull'].includes(p.st);
  if (g.st === 'idle') { if (sees) { g.st = 'duel'; g.cd = 0.6 + rng() * 0.5; alertS(); } return; }
  if (g.st === 'block' || g.st === 'hurt') { if (g.t <= 0) g.st = 'duel'; return; }
  if (g.st === 'stagger') { if (g.t <= 0) { g.st = 'duel'; g.cd = 0.5; } return; }
  if (g.st === 'recover') { if (g.t <= 0) g.st = 'duel'; return; }
  if (g.st === 'wind') {
    if (g.t <= 0) { // the blow lands now
      const reach = REACH[g.kind];
      if (same && d < reach + 12) {
        if (p.parryT > 0 && p.face === Math.sign(g.x - p.x) && g.kind !== 'pahalwan') { g.st = 'stagger'; g.t = tune.riposte_time; clangS(); spark(S, (g.x + p.x) / 2, p.y - 78); p.st = 'parry'; p.t2 = 0.2; events.push({ t: 'parry' }); return; }
        if (p.parryT > 0 && g.kind === 'pahalwan') { clangS(); thudS(); p.vx = -Math.sign(g.x - p.x) * 420; p.st = 'hurt'; p.t2 = 0.4; S.shake = 0.4; pop(S, p.x, p.y - 120, 'Too heavy to parry: step back!', '#ffb0a0'); }
        else { hurtV(S, g.kind === 'pahalwan' ? 2 : 1, null); if (S.p.hp > 0) { p.st = 'hurt'; p.t2 = 0.3; p.vx = -Math.sign(g.x - p.x) * 180; } }
      } else swishS();
      g.st = 'recover'; g.t = 0.35; g.cd = tune[g.kind + '_gap'] * (0.7 + rng() * 0.6);
    }
    return;
  }
  if (g.st === 'duel') {
    if (!sees) { if (d > tune.guard_sight * 1.4 || !same) { g.st = 'idle'; } return; }
    g.face = Math.sign(p.x - g.x) || g.face;
    const want = d - IDEAL[g.kind]; if (Math.abs(want) > 6) { const mv = Math.sign(want) * g.face * tune.guard_speed * (g.kind === 'chor' ? 1.3 : g.kind === 'pahalwan' ? 0.7 : 1) * dt; const nx = g.x + mv; if (floorAt(colOf(nx + Math.sign(mv) * 10), rowOf(g.y))) tryMove(g, mv); }
    g.cd -= dt;
    if (g.cd <= 0 && d < REACH[g.kind] + 24) { g.st = 'wind'; g.t = tune[g.kind + '_windup']; windS(g.kind); }
  }
}
function tryMove(g, dx) { const b = { x: g.x, y: g.y }; if (!blockedX(b, g.x + dx, 90)) g.x += dx; else g.kvx = 0; }

function die(S, why) {
  const p = S.p; if (S.phase !== 'play') return;
  S.phase = 'dead'; S.phaseT = 0; p.st = 'dead'; p.t = 0; S.deaths++; dieS(); S.msg = { s: why, t: 1.7 };
  events.push({ t: 'die', why });
}
function respawn(S) {
  const keepMax = S.p.maxhp; S.p = newVeera(S.check.x, S.check.y); S.p.maxhp = keepMax; S.p.hp = keepMax; S.p.inv = 1; S.phase = 'play';
  for (const g of S.guards) if (g.st !== 'dead' && g.st !== 'gone') { g.st = 'idle'; g.hp = Math.max(g.hp, 1); }
}
function finishLevel(win) {
  const S = state; if (S.result) return;
  S.phase = 'over';
  const stars = win ? 1 + (S.deaths === 0 ? 1 : 0) + (S.t <= S.L.par ? 1 : 0) : 0;
  S.result = { win, stars, deaths: S.deaths, time: S.t };
  if (win) {
    const sv = SAVE.load(); sv.stars[S.lv.i] = Math.max(sv.stars[S.lv.i] || 0, stars); SAVE.save(sv); winTune();
    dispatchEvent(new CustomEvent('pyg:level', { detail: { level: S.lv.i + 1, label: S.L.name } }));
  }
  scene = 'results';
}

// ---- Little effects -------------------------------------------------------------------------------------
function dust(S, x, y, n) { for (let k = 0; k < n; k++) S.parts.push({ x: x + (hrand(S.t * 999 + k) - 0.5) * 30, y: y - 4, vx: (hrand(S.t * 777 + k) - 0.5) * 80, vy: -20 - hrand(k + S.t * 31) * 40, t: 0, life: 0.6, r: 5 + hrand(k) * 6, c: '#bfa27a', kind: 'puff' }); }
function burst(S, x, y, c, n) { for (let k = 0; k < n; k++) { const a = hrand(S.t * 400 + k * 3) * 6.28, v = 80 + hrand(S.t * 300 + k) * 200; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, g: 1400, t: 0, life: 0.7, r: 2.5 + hrand(k * 7) * 3.5, c, kind: 'chip' }); } }
function spark(S, x, y) { for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; S.parts.push({ x, y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, t: 0, life: 0.28, r: 2.2, c: '#ffe7a0', kind: 'spark' }); } }
function pop(S, x, y, s, c) { S.pops.push({ x, y, s, c, t: 0 }); }
