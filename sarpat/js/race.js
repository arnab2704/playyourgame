// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does urging on the gallop's beat, with stamina you win back by riding behind a rival, make a horse race feel like riding a horse rather than driving a car?
// Date: 2026-12-22
// race.js: the race itself, with no drawing and no page: the gallop, breath, lanes, boxing in, jumps,
// ground and the rivals' riding. Every horse, yours too, runs on the same rules. The game calls make,
// step, urge, lane and jump; whatever happens comes back through on(kind, horse, extra).
(() => {
'use strict';
const T = new Proxy({}, { get: (_, k) => window.CONFIG[k].value });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const FOOT = [0.58, 0.68, 0.8]; // the three lighter hoof beats before the lead foreleg's DUM at 0 (ta-ka-ta-DUM)
const JUMP_LEN = { bales: 1.2, ditch: 3.4, stream: 3.0, wall: 1.0 }; // metres across each kind of jump

// the ground's rise in metres at x, and its slope: a gentle start, then the meet's hills
function height(M, x) {
  if (!M.hills) return 0;
  const { amp, len } = M.hills, ramp = clamp(x / 90, 0, 1);
  return amp * ramp * ramp * (0.65 * Math.sin(TAU * x / len) + 0.35 * Math.sin(TAU * x / (len * 0.47) + 1.3));
}
const slope = (M, x) => (height(M, x + 0.5) - height(M, x - 0.5));

// opts: { horse (index), rating (-1..1), mode }. rng: the seeded random.
function make(mi, opts, rng) {
  const D = window.MEETS, M = D.MEETS[mi], mine = D.HORSES[opts.horse || 0], R = opts.rating || 0;
  const horses = [], looks = [];
  const add = (look, o) => { looks.push(look); horses.push(Object.assign({ i: horses.length, x: 0, px: 0, lane: 0, laneTo: 0, v: 0, p: 0, br: 1, tired: false,
    ph: rng(), beats: 0, streak: 0, lastUrge: 0, air: 0, airT: 0, knock: 0, cd: 0, fin: null, draft: 0, mud: false, boxed: false, think: rng() * T.ai_think,
    urgeT: 0, plan: {}, misses: 0, goods: 0 }, o)); };
  // you start in lane 2 of the front row; the field fills the gates around you
  add(Object.assign({ num: 1 }, mine, D.ME), { me: true, name: mine.name, rider: 'You', style: 'you', skill: 1, top: mine.top, acc: mine.accel, drain: mine.drain, lr: mine.lane, airDur: mine.air, lane: 2, laneTo: 2 });
  const field = D.RIVALS.map(r => Object.assign({}, r)).concat([Object.assign({ style: 'champ', skill: 0.08 }, M.champ)]);
  const slots = [[0, 0], [1, 0], [3, 0], [0, -3.2], [3, -3.2]], order = field.map((_, k) => k); // gates: lane and how far back
  for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
  order.forEach((fi, si) => {
    const r = field[fi], br = D.BREEDS[r.breed], [lane, x] = slots[si];
    add(Object.assign({ num: si + 2 }, r), { name: r.name, rider: r.rider, style: r.style, skill: clamp(M.skill + (r.skill || 0) + R * T.rating_skill, 0, 1),
      top: r.top * (1 + R * T.rating_speed), acc: 1.9 + (br.leg - 1) * 2, drain: 1, lr: 2.6 + (1 - br.size) * 4, airDur: 0.56 + (1 - br.size) * 0.5, lane, laneTo: lane, x, px: x });
  });
  const jumps = (M.jumps || []).map(([x, kind]) => ({ x, kind, len: JUMP_LEN[kind] }));
  const patches = [];
  if (M.patches) { const P = M.patches; for (let x = 120; x < M.dist - 120; x += P.every * (0.7 + rng() * 0.6)) { if (jumps.some(j => Math.abs(j.x - x) < 18)) continue; patches.push({ x, len: P.len[0] + rng() * (P.len[1] - P.len[0]), lane: Math.floor(rng() * 4), kind: P.kind }); } }
  const helpMode = opts.help || 'auto';
  return { mi, M, horses, looks, jumps, patches, t: 0, run: false, final: false, helpMode, help: helpMode === 'on', rating: R };
}

const sameLane = (a, b) => Math.abs(a.lane - b.lane) < 0.6;
function ahead(S, h) { // the nearest horse in front in your lane, and its gap nose to nose
  let best = null, g = 1e9;
  for (const o of S.horses) if (o !== h && sameLane(o, h)) { const d = o.x - h.x; if (d > 0 && d < g) { g = d; best = o; } }
  return [best, g];
}
function inPatch(S, h) { const L = Math.round(h.lane); return S.patches.find(p => p.lane === L && h.x > p.x && h.x < p.x + p.len) || null; }
function laneFree(S, h, to) {
  for (const o of S.horses) if (o !== h && (Math.abs(o.lane - to) < 0.6 || o.laneTo === to) && Math.abs(o.x - h.x) < T.lane_clear) return false;
  return true;
}
// a lane change: dir -1 is toward the far rail, +1 toward you
function lane(S, h, dir, on) {
  const to = h.laneTo + dir;
  if (to < 0 || to > 3 || h.air > 0) return false;
  if (!laneFree(S, h, to)) { on && on('blocked', h, to); return false; }
  h.laneTo = to; on && on('lane', h, to); return true;
}
function jump(S, h, on) {
  if (h.air > 0 || h.cd > 0 || !S.run) return false;
  h.air = h.airT = h.airDur; h.br = Math.max(0, h.br - T.jump_cost); on && on('jump', h); return true;
}
const stride = h => T.stride_base + T.stride_per_ms * h.v; // strides per second
// a tap: judged by its time from the nearest DUM. Returns perfect, good or miss.
function urge(S, h, on) {
  if (!S.run || h.fin != null) return null;
  const f = stride(h), late = h.ph / f - T.beat_offset, early = (1 - h.ph) / f + T.beat_offset;
  const err = late < early ? late : -early, id = late < early ? h.beats : h.beats + 1, k = S.help ? T.help_widen : 1;
  let g = Math.abs(err) <= T.perfect_window * k ? 'perfect' : Math.abs(err) <= T.good_window * k ? 'good' : 'miss';
  if (id === h.judged) g = 'miss'; // one urge a stride: tapping twice breaks it
  h.judged = id; h.lastUrge = h.beats; h.urgeT = 1;
  if (g === 'perfect') { h.p += T.push_perfect; h.streak++; h.br -= T.urge_cost_perfect * h.drain; h.misses = 0; h.goods++; }
  else if (g === 'good') { h.p += T.push_good; h.br -= T.urge_cost_good * h.drain; h.misses = 0; h.goods++; }
  else { h.p += T.push_miss; h.streak = 0; h.v *= 1 - T.miss_slow; h.br -= T.urge_cost_miss * h.drain; h.misses++; h.goods = 0; }
  h.p = clamp(h.p, 0, 1); h.br = Math.max(0, h.br);
  on && on('urge', h, { g, err });
  if (S.helpMode === 'auto') { // rhythm help: on after misses in a row, off again once the beat is found
    if (!S.help && h.misses >= T.help_after_misses) { S.help = true; on && on('help', h, true); }
    else if (S.help && h.goods >= T.help_off_after) { S.help = false; on && on('help', h, false); }
  }
  return g;
}

// a rival's riding: how hard, which lane, when to jump
function think(S, h, dt, rng, on) {
  const me = S.horses[0], M = S.M, left = M.dist - h.x, rel = h.x / M.dist, fs = left <= T.final_stretch;
  // pace by budget: keep what the final stretch needs, spread the rest over the distance before it
  const k = T.breath_drain * h.drain, tap = stride(h) * (T.urge_cost_perfect * h.skill + T.urge_cost_good * (1 - h.skill)) * 0.5;
  const inv = rate => rate > 0 ? Math.pow(rate / k, 1 / T.drain_curve) : 0, over = 1 + (1 - h.skill) * T.ai_misjudge;
  let want;
  if (h.fin != null) want = 0.05;
  else if (fs) { // the final stretch: all out if the breath lasts; a skilled rider spreads what is left
    const tl = left / Math.max(8, h.v), even = clamp(inv(h.br / tl - tap), 0.3, 1);
    want = h.skill > 0.5 ? even : 1;
  } else {
    const fin = T.final_stretch / (h.top * 0.95) * (k + tap) * (h.style === 'closer' ? 1.15 : 1) + T.ai_save * (1 - h.skill * 0.5);
    const tm = (left - T.final_stretch) / Math.max(8, h.v), pace = clamp(inv((h.br - fin) / tm - tap) * over, 0, 1);
    switch (h.style) {
      case 'front': want = rel < 0.45 ? Math.max(0.92, pace) : pace; break; // goes hard from the gate and pays later
      case 'closer': want = pace * 0.8; break;
      case 'steady': want = pace; break;
      case 'drafter': want = h.draft > 0.3 ? pace * 0.9 : pace; break;
      default: want = pace * 1.02; // the champion
    }
    if (h.tired) want = Math.min(want, 0.25);
  }
  const cap = clamp(T.ai_effort_base + T.ai_effort_skill * h.skill, 0, 1);
  h.p += (Math.min(want, cap) - h.p) * Math.min(1, dt * 2.5);
  h.streak = h.p > 0.5 ? Math.round(h.skill * T.streak_max * 0.6) : 0;
  // lanes, a few times a second
  if ((h.think -= dt) <= 0 && h.fin == null && h.air <= 0) {
    h.think = T.ai_think * (0.7 + rng() * 0.6);
    const [a, gap] = ahead(S, h), dirs = rng() < 0.5 ? [-1, 1] : [1, -1];
    const pAhead = S.patches.find(p => p.lane === h.laneTo && p.x > h.x && p.x - h.x < 22);
    const stuck = a && gap < T.horse_length * 1.7 && a.v < h.v + 0.4 && want > 0.4;
    if (stuck || (pAhead && rng() < h.skill + 0.25)) { for (const d of dirs) if (lane(S, h, d)) break; }
    else if (h.style === 'drafter' && !fs && (!a || gap > 10)) { // look for a horse to sit behind
      for (const o of S.horses) if (o !== h && o.x - h.x > 3 && o.x - h.x < 12 && Math.abs(o.laneTo - h.laneTo) === 1) { lane(S, h, o.laneTo - h.laneTo); break; }
    }
    else if (M.rail_pull && h.laneTo > 0 && rng() < M.rail_pull) lane(S, h, -1); // a tight field crowds the rail
  }
  // jumps: each planned once, with an error that shrinks with skill
  for (let j = 0; j < S.jumps.length; j++) {
    const J = S.jumps[j], mid = J.x + J.len / 2, d = mid - h.x;
    if (d < 0 || d > 30) continue;
    if (h.plan[j] == null) h.plan[j] = h.v * h.airDur * (0.5 + (rng() - 0.5) * (1.05 - h.skill) * T.ai_jump_spread);
    if (d <= h.plan[j] && h.air <= 0 && !h.plan['j' + j]) { h.plan['j' + j] = 1; jump(S, h, on); }
  }
}

function step(S, dt, rng, on) {
  const M = S.M; S.t += dt;
  const fsAt = M.dist - T.final_stretch;
  for (const h of S.horses) h.px = h.x;
  for (const h of S.horses) {
    if (!S.run) continue;
    if (!h.me) think(S, h, dt, rng, on);
    else { h.p *= Math.exp(-T.push_decay * dt); if (h.fin != null) h.p = 0; }
    h.cd = Math.max(0, h.cd - dt); h.urgeT = Math.max(0, h.urgeT - dt * 4);
    // riding behind: close behind a horse in your lane, the air is easier
    const [a, gap] = ahead(S, h), space = gap - T.horse_length;
    h.draft = a && space >= -0.2 && space <= T.draft_far ? (space <= T.draft_near ? 1 : 1 - (space - T.draft_near) / (T.draft_far - T.draft_near)) : 0;
    const pt = inPatch(S, h); h.mud = !!pt && h.air <= 0;
    // the speed it wants, and how fast it gets there
    const streak = 1 + T.streak_bonus * Math.min(h.streak, T.streak_max), catchUp = !h.me && S.horses[0].x - h.x > T.catch_up_gap ? 1 + T.catch_up : 1;
    const ground = h.mud ? T.mud_slow : 1, top = h.top * streak * catchUp * ground, cruise = h.top * T.cruise_share * ground;
    let target = cruise + (top - cruise) * h.p;
    if (h.tired) target = Math.min(target, h.top * T.tired_share);
    if (h.knock > 0) { target *= 0.75; h.knock -= dt; }
    if (h.v < target) h.v = Math.min(target, h.v + h.acc * dt * (h.v < cruise * 0.5 ? 2.2 : 1)); else h.v = Math.max(target, h.v - T.decel * dt);
    if (h.air <= 0) h.v -= slope(M, h.x) * T.slope_drag * dt;
    h.v = clamp(h.v, 0, h.top * 1.2);
    // boxed in: no way through the horse in front
    h.boxed = false;
    if (a && gap < T.horse_length && h.air <= 0 && a.air <= 0) { if (h.v > a.v) { h.v = a.v; h.boxed = true; } }
    // breath
    let drain = T.breath_drain * h.drain * Math.pow(h.p, T.drain_curve) * (1 - T.draft_saving * h.draft) + (h.mud ? T.mud_drain : 0);
    if (!h.me && h.p > 0.05) drain += stride(h) * (T.urge_cost_perfect * h.skill + T.urge_cost_good * (1 - h.skill)) * clamp(h.p / 0.5, 0, 1) * 0.5; // a rival's urging, by its skill
    let rec = h.p < T.ease_effort ? T.breath_recover * (1 - h.p / T.ease_effort) : 0;
    rec = (rec + T.draft_recover * h.draft) * M.air;
    h.br = clamp(h.br + (rec - drain) * dt, 0, 1);
    if (h.br <= 0 && !h.tired) { h.tired = true; h.streak = 0; on && on('tired', h); }
    if (h.tired && h.br >= T.tired_until) { h.tired = false; on && on('fresh', h); }
    // the stride: four footfalls, the lead foreleg's DUM at 0
    const was = h.ph; h.ph += stride(h) * dt;
    for (let k = 0; k < 3; k++) if (was < FOOT[k] && h.ph >= FOOT[k]) on && on('foot', h, k);
    if (h.ph >= 1) {
      h.ph -= 1; h.beats++; on && on('beat', h);
      if (h.me && h.beats - h.lastUrge > 2) h.streak = 0; // you let go of the reins: the streak ends
      if (!h.me && h.p > 0.3 && rng() < T.ai_stumble * (1 - h.skill) * h.p) { h.v *= 1 - T.miss_slow; h.p = Math.max(0, h.p - 0.1); on && on('stumble', h); }
    }
    // lanes
    if (h.lane !== h.laneTo) { const d = h.laneTo - h.lane, m = h.lr * dt; h.lane = Math.abs(d) <= m ? h.laneTo : h.lane + Math.sign(d) * m; }
    // the leap and the jumps
    const x0 = h.x; h.x += h.v * dt;
    if (h.air > 0) { h.air -= dt; if (h.air <= 0) { h.air = 0; h.cd = 0.12; on && on('land', h); } }
    for (const J of S.jumps) {
      const mid = J.x + J.len / 2;
      if (x0 < mid && h.x >= mid) {
        const u = h.air > 0 ? 1 - h.air / h.airT : -1;
        if (u >= T.jump_clear_lo && u <= T.jump_clear_hi) on && on('clear', h, J);
        else { h.v *= 1 - T.knock_slow; h.br = Math.max(0, h.br - T.knock_breath); h.knock = 0.6; h.streak = 0; h.p *= 0.6; on && on('knock', h, J); }
      }
    }
    if (h.x >= fsAt && x0 < fsAt && !S.final) { S.final = true; on && on('final', h); }
    if (h.fin == null && h.x >= M.dist) { h.fin = S.t - (h.x - M.dist) / Math.max(1, h.v); on && on('finish', h); }
  }
}
// places: finished horses by time, then the rest by distance
function order(S) { return S.horses.slice().sort((a, b) => (a.fin != null) !== (b.fin != null) ? (a.fin != null ? -1 : 1) : a.fin != null ? a.fin - b.fin : b.x - a.x); }
window.RACE = { make, step, urge, lane, jump, order, ahead, height, slope, stride, FOOT, inPatch };
})();
