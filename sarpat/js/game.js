// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does urging on the gallop's beat, with stamina you win back by riding behind a rival, make a horse race feel like riding a horse rather than driving a car?
// Date: 2026-12-22
// game.js: screens, keys and touch, sound, the camera and the HUD. The race's rules are in race.js,
// the drawing in paint.js, the meets in meets.js and every tuning value in config.js.
(() => {
'use strict';
// ---------------- built to be checked ----------------
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value });
const SHOT = params.get('shot') === '1'; // a picture for the site's cards: the race with no HUD
const STEP = 1 / 60, CHEAP = params.get('render') === 'cheap', MANUAL = params.get('manual') === '1';
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
let seed = 1;
function rng() { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const events = [];
const D = window.MEETS, P = window.PAINT, R = window.RACE;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const vr = P.prng(4242); // looks only (dust, rain): never gameplay
const FONT = 'system-ui, "Segoe UI", sans-serif', INK = '#1d1420', CREAM = '#fbf3e2', GOLD = '#ffcf5a', SOFT = 'rgba(251,243,226,0.82)', RED = '#e0483a', GREEN = '#7ad66a';
const ORD = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const RIVALS_SET = ['Adaptive', 'Easy', 'Normal', 'Hard'], HELP_SET = ['Auto', 'On', 'Off'];

// ---------------- saved progress ----------------
const SAVE_KEY = 'sarpat-v1';
const save = { open: 1, stars: [0, 0, 0, 0, 0, 0, 0, 0], best: {}, R: 0, horse: 0, rivals: 0, help: 0, lose: 0, hint: 0 };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s) { Object.assign(save, s); save.stars = (s.stars || []).concat([0, 0, 0, 0, 0, 0, 0, 0]).slice(0, 8); } } catch (e) { /* no storage: progress lasts this visit */ }
const writeSave = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } };
const ratingNow = () => [save.R, -0.7, 0, 0.7][save.rivals];

// ---------------- the screen ----------------
const cv = document.getElementById('game'), c = cv.getContext('2d');
let W = 1100, H = 600, RES = 1, TURN = false, touchMode = matchMedia('(pointer: coarse)').matches || params.get('touch') === '1';
let PADS = {};
function fit() { // fills the window either way up; a phone held upright shows the race sideways
  let iw = Math.max(1, innerWidth), ih = Math.max(1, innerHeight); TURN = touchMode && ih > iw * 1.05; if (TURN) [iw, ih] = [ih, iw];
  H = 600; W = clamp(Math.round(600 * iw / ih), 900, 1300);
  PADS = { up: [74, H - 186, 48], down: [74, H - 76, 48], jump: [W - 246, H - 72, 52], urge: [W - 100, H - 118, 80] };
  const z = Math.min(iw / W, ih / H); cv.style.width = W * z + 'px'; cv.style.height = H * z + 'px';
  cv.style.transform = 'translate(-50%,-50%)' + (TURN ? ' rotate(90deg)' : '');
  RES = Math.min(2, Math.max(1, z * (devicePixelRatio || 1))); if (CHEAP) RES = 1;
  cv.width = Math.round(W * RES); cv.height = Math.round(H * RES);
}
const LANE_Y = [430, 466, 506, 552], FAR_RAIL = 406, NEAR_RAIL = 592;
const sc = l => 1 - tune.lane_shrink * (3 - l);
const laneY = l => { const a = Math.floor(clamp(l, 0, 3)), b = Math.min(3, a + 1); return lerp(LANE_Y[a], LANE_Y[b], clamp(l, 0, 3) - a); };
function txt(s, x, y, size, col, align = 'center', weight = 700, base = 'middle') { c.fillStyle = col; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y); }
function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function panel(x, y, w, h, a = 0.62, r = 14) { c.fillStyle = `rgba(29,20,32,${a})`; rr(x, y, w, h, r); c.fill(); }
let zones = [];
const zone = (x, y, w, h, fn) => zones.push({ x, y, w, h, fn });
function button(x, y, w, h, label, fn, on, size = 17) {
  c.fillStyle = on ? GOLD : 'rgba(29,20,32,0.72)'; rr(x, y, w, h, 12); c.fill();
  c.strokeStyle = on ? '#8a5a14' : 'rgba(251,243,226,0.45)'; c.lineWidth = 2; c.stroke();
  txt(label, x + w / 2, y + h / 2 + 1, size, on ? INK : CREAM, 'center', 800); zone(x - 3, y - 3, w + 6, h + 6, fn);
}
function star(x, y, r, on) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } c.closePath(); c.fillStyle = on ? GOLD : 'rgba(251,243,226,0.22)'; c.fill(); if (on) { c.strokeStyle = '#9a6a1a'; c.lineWidth = 1.5; c.stroke(); } }
function lock(x, y, s) { c.strokeStyle = CREAM; c.lineWidth = 3 * s; c.beginPath(); c.arc(x, y - 6 * s, 7 * s, Math.PI, TAU); c.stroke(); c.fillStyle = CREAM; rr(x - 11 * s, y - 6 * s, 22 * s, 17 * s, 3 * s); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, y + 1 * s, 2.6 * s, 0, TAU); c.fill(); }
function shoe(x, y, r, col, w = 6) { // a horseshoe: the beat's mark
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, Math.PI * 0.78, Math.PI * 2.22); c.stroke();
  c.fillStyle = INK; for (let i = 0; i < 6; i++) { const q = Math.PI * (0.9 + i * 0.24); c.beginPath(); c.arc(x + Math.cos(q) * r, y + Math.sin(q) * r, w * 0.22, 0, TAU); c.fill(); }
}

// ---------------- sound, all made in code ----------------
let ac = null, out = null, muted = false, noiseBuf = null, loops = {};
function audioInit() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; return; }
  out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; out.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0), r = P.prng(9); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  const loop = (type, f, q) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(out); s.start(); return g; };
  loops = { crowd: loop('bandpass', 1100, 0.7), rumble: loop('lowpass', 170, 0.8), air: loop('highpass', 2400, 0.5), wind: loop('bandpass', 420, 0.6) };
}
function setMuted(m) { muted = m; if (out) out.gain.value = m ? 0 : tune.volume; }
addEventListener('tune', () => setMuted(muted));
function tone(freq, dur, type = 'sine', vol = 0.2, slide = 0, at = 0) {
  if (!ac || muted) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, f, vol = 0.2, type = 'bandpass', at = 0, q = 1) {
  if (!ac || muted) return; const t = ac.currentTime + at, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(fl).connect(g).connect(out); s.start(t, vr() * 1.5); s.stop(t + dur + 0.02);
}
const loopTo = (k, v) => { if (loops[k] && ac) loops[k].gain.setTargetAtTime(muted ? 0 : v, ac.currentTime, 0.25); };
const sfx = {
  hoof(dum, mud) { const hv = tune.hoof_volume; if (dum) { tone(96, 0.16, 'sine', 0.42 * hv, 0.45); noise(0.05, mud ? 300 : 900, 0.16 * hv); } else { tone(130, 0.07, 'sine', 0.16 * hv, 0.6); noise(0.035, mud ? 260 : 1300, 0.08 * hv); } },
  perfect() { tone(1320, 0.12, 'triangle', 0.12); tone(1980, 0.1, 'triangle', 0.06, 0, 0.03); },
  good() { tone(990, 0.08, 'triangle', 0.09); },
  miss() { tone(150, 0.16, 'sawtooth', 0.07, 0.6); },
  click() { tone(880, 0.05, 'triangle', 0.08); },
  blocked() { tone(220, 0.08, 'square', 0.05); },
  jump() { noise(0.35, 700, 0.12, 'bandpass', 0, 0.6); },
  knock() { tone(80, 0.25, 'sine', 0.35, 0.5); noise(0.12, 500, 0.25); },
  count(go) { tone(go ? 988 : 660, go ? 0.45 : 0.18, 'square', 0.08); if (go) noise(0.3, 300, 0.25, 'lowpass'); },
  fanfare(win) { const n = win ? [523, 659, 784, 1047] : [392, 494, 587]; n.forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, 0, i * 0.12)); },
};
// a dhol tune for the menu and results: the bass head, the treble stick
let dholAt = 0, dholStep = 0;
const DHOL = 'D.tD.tt.D.tDt.tt'; // sixteen steps a bar
function dhol(dt) {
  if (!ac || muted) return; dholAt -= dt; if (dholAt > 0) return; dholAt += 60 / 104 / 2;
  const s = DHOL[dholStep++ % DHOL.length], acc = dholStep % 8 === 1 ? 1.25 : 1;
  if (s === 'D') { tone(78, 0.28, 'sine', 0.3 * acc, 0.55); noise(0.06, 500, 0.06); }
  else if (s === 't') { noise(0.06, 2600, 0.09 * acc, 'bandpass', 0, 2); tone(420, 0.05, 'triangle', 0.04); }
}

// ---------------- the scenes ----------------
let scene = 'title', state = null, sel = Math.min(save.open - 1, 7), mode = 0, menuT = 0, toast = '', toastT = 0;
let art = null, artFor = -1, view = { ppm: tune.ppm_near }, fx = [], thumbs = [];
const KEY = { up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], urge: ['Space'], jump: ['KeyJ', 'ShiftLeft', 'ShiftRight'] };
const hit = new Set();
const pressed = k => (KEY[k] || [k]).some(q => hit.has(q));
function startRace(mi) {
  seed = (Number(params.get('seed')) || CONFIG.seed) + mi * 101 + (state && state.again ? state.again : 0) * 7919;
  const S = R.make(mi, { horse: save.horse, rating: ratingNow(), help: HELP_SET[save.help].toLowerCase(), mode }, rng);
  if (artFor !== mi) { art = P.build(S.M); artFor = mi; }
  const again = state && state.mi === mi ? (state.again || 0) + 1 : 0;
  state = { mi, S, phase: 'gate', t: 0, again, beat: 'gate', gained: '', msg: '', msgT: 0, banner: '', bannerT: 0, pop: '', popT: 0, stats: { perfect: 0, good: 0, miss: 0, knock: 0, clear: 0, tired: 0, boxed: 0, draftT: 0 },
    cd: { boxed: 0, blocked: 0 }, hint: save.hint ? 99 : 0, fsShown: false, finT: 0, margin: 0, place: 0, result: null, free: mode === 1, lit: [0, 0, 0, 0] };
  view.ppm = tune.ppm_near; fx = []; scene = 'play';
}
function say(s, t = 2.4) { state.msg = s; state.msgT = t; }
// what the race tells the game
function on(kind, h, x) {
  const st = state; if (!st) return;
  if (kind === 'foot' || kind === 'beat') { // dust, and your own hooves are the beat
    if (h.me) { sfx.hoof(kind === 'beat', h.mud); st.lit[kind === 'beat' ? 3 : x] = 1; }
    if (!CHEAP && fx.length < 160 && h.air <= 0 && Math.abs(h.x - st.S.horses[0].x) < 30) for (let i = 0; i < (kind === 'beat' ? 3 : 1); i++) fx.push({ x: h.x - 1.2 - vr() * 0.8, l: h.lane, y: 0, vx: h.v * (0.1 + vr() * 0.2), vy: 1 + vr() * 1.6, life: 0.5 + vr() * 0.4, t: 0, mud: h.mud });
    return;
  }
  if (!h.me) { if (kind === 'knock' && Math.abs(h.x - st.S.horses[0].x) < 25) sfx.knock(); return; }
  switch (kind) {
    case 'urge': st.stats[x.g]++; st.pop = x.g; st.popT = 0.7; sfx[x.g]();
      events.push({ kind: 'loop', step: 'act' }, { kind: 'loop', step: 'result', g: x.g }); if (x.g === 'perfect') events.push({ kind: 'loop', step: 'reward' }); break;
    case 'blocked': sfx.blocked(); if (st.cd.blocked <= 0) { say('No room in that lane yet'); st.cd.blocked = 2; } break;
    case 'jump': sfx.jump(); break;
    case 'clear': st.stats.clear++; say('Clean jump!', 1.2); tone(1180, 0.1, 'triangle', 0.08); break;
    case 'knock': st.stats.knock++; sfx.knock(); say(touchMode ? 'Knocked it! Tap JUMP as you reach the chalk mark' : 'Knocked it! Press J as you reach the chalk mark', 2.6); break;
    case 'tired': st.stats.tired++; say('Out of breath! Ease off until it comes back', 3); tone(200, 0.4, 'sine', 0.12, 0.6); break;
    case 'fresh': say('Breath back: urge again', 1.6); break;
    case 'help': say(x ? 'Rhythm help on: the beat window is wider' : 'Rhythm help off: you have the beat', 2.4); break;
    case 'finish': finish(); break;
  }
}
function finish() {
  const st = state, S = st.S, me = S.horses[0], ord = R.order(S), place = ord.indexOf(me) + 1;
  st.phase = 'finish'; st.finT = 0; st.place = place; st.beat = 'finish';
  const others = S.horses.filter(h => h !== me);
  st.margin = place === 1 ? S.M.dist - Math.max(...others.map(h => h.x)) : -(Math.max(...others.map(h => h.fin != null ? S.M.dist : h.x)) - S.M.dist);
  st.banner = ORD(place) + (place === 1 ? '! A win' : place <= tune.place_to_pass ? '! Placed' : ''); st.bannerT = 3; sfx.fanfare(place <= tune.place_to_pass);
  if (ac) noise(1.6, 1200, 0.3 * tune.crowd_volume, 'bandpass', 0, 0.5);
}
function results() { // run the rest of the field home, then score the race
  const st = state, S = st.S, me = S.horses[0];
  for (let n = 0; n < 60 * 90 && S.horses.some(h => h.fin == null); n++) R.step(S, STEP, rng, null);
  const ord = R.order(S), place = ord.indexOf(me) + 1, M = S.M, pass = place <= tune.place_to_pass;
  let rate = 0, line = '';
  if (save.rivals === 0) {
    rate = place === 1 ? (st.margin > tune.win_big_gap ? tune.rating_win_big : tune.rating_win) : place === 2 ? tune.rating_second : place === 3 ? 0 : tune.rating_lose + (save.lose >= 1 ? tune.rating_lose_again : 0);
    save.R = clamp(save.R + rate, -1, 1);
    line = rate > 0.001 ? 'Rivals will ride sharper next time' : rate < -0.001 ? 'Rivals will ease off next time' : 'Rivals stay as they are';
  } else line = 'Rivals: ' + RIVALS_SET[save.rivals];
  save.lose = pass ? 0 : save.lose + 1;
  const was = save.stars[st.mi], stars = pass ? 4 - place : 0; let opened = false;
  if (!st.free) { save.stars[st.mi] = Math.max(was, stars); if (pass && save.open < st.mi + 2 && st.mi < 7) { save.open = st.mi + 2; opened = true; } }
  const best = save.best[M.id], newBest = best == null || me.fin < best; if (newBest) save.best[M.id] = me.fin;
  save.hint = 1; writeSave();
  const s = st.stats, tip = s.miss > s.perfect + s.good ? 'Many urges missed the beat: tap as the big hoof lands, when the ring closes' : s.tired ? 'You ran out of breath: urge every other beat in the middle, all out in the last 300 m'
    : s.knock ? 'Jump as you reach the chalk mark before each jump' : s.draftT < 4 ? 'Ride close behind a horse to win your breath back' : place > 1 ? 'Save more breath for the final stretch' : 'Try the next meet, or a sharper Rivals setting';
  st.result = { ord: ord.map(h => ({ name: h.name, rider: h.rider, me: !!h.me, fin: h.fin, silk: S.looks[h.i].silks })), place, pass, stars, opened, rate: line, tip, newBest, time: me.fin };
  st.gained = `${ORD(place)} at ${M.name} in ${me.fin.toFixed(1)} s`;
  scene = 'results'; events.push({ kind: 'loop', step: pass ? 'reward' : 'result' });
  try { dispatchEvent(new CustomEvent('pyg:level', { detail: st.free ? { level: 'free-' + M.id, label: M.name + ' free race' } : { level: st.mi + 1, label: M.name } })); } catch (_) { /* the site's review box is optional */ }
}
function pause() { if (scene === 'play') { scene = 'pause'; sfx.click(); } }
function menu() { scene = 'title'; sfx.click(); }
function act(k) { // one input, from a key or a touch pad
  audioInit();
  const st = state;
  if (scene !== 'play' || !st || st.phase !== 'run') return;
  const me = st.S.horses[0];
  if (k === 'urge') R.urge(st.S, me, on);
  else if (k === 'up' || k === 'down') R.lane(st.S, me, k === 'up' ? -1 : 1, on);
  else if (k === 'jump') R.jump(st.S, me, on);
}
function update(dt) {
  menuT += dt; if (toastT > 0) toastT -= dt;
  if (hit.has('KeyM')) setMuted(!muted);
  if (scene === 'title') updateMenu(dt);
  else if (scene === 'play') updatePlay(dt);
  else if (scene === 'pause') { if (hit.has('KeyP') || hit.has('Escape') || hit.has('Enter')) scene = 'play'; else if (hit.has('KeyR')) startRace(state.mi); else if (hit.has('KeyQ') || hit.has('Backspace')) menu(); }
  else if (scene === 'results') {
    dhol(dt); const r = state.result;
    if (hit.has('Enter') || hit.has('Space')) { if (r.pass && state.mi < 7 && (state.free || save.open > state.mi + 1)) { sel = state.mi + 1; state = null; startRace(sel); } else startRace(state.mi); }
    else if (hit.has('KeyR')) startRace(state.mi); else if (hit.has('Escape') || hit.has('KeyQ')) menu();
  } else if (scene === 'figures') { /* still */ }
  if (scene !== 'play') { loopTo('crowd', 0.015 * tune.crowd_volume); loopTo('rumble', 0); loopTo('air', 0); loopTo('wind', 0); }
  hit.clear();
}
function updateMenu(dt) {
  dhol(dt);
  const open = save.open;
  if (pressed('ArrowLeft') || hit.has('KeyA')) { sel = (sel + 7) % 8; sfx.click(); }
  if (pressed('ArrowRight') || hit.has('KeyD')) { sel = (sel + 1) % 8; sfx.click(); }
  if (hit.has('ArrowUp') || hit.has('ArrowDown') || hit.has('KeyW') || hit.has('KeyS')) { sel = (sel + 4) % 8; sfx.click(); }
  ['Digit1', 'Digit2', 'Digit3'].forEach((k, i) => { if (hit.has(k)) { save.horse = i; writeSave(); sfx.click(); } });
  if (hit.has('KeyF')) { mode = 1 - mode; sfx.click(); }
  if (hit.has('KeyV')) { save.rivals = (save.rivals + 1) % 4; writeSave(); sfx.click(); }
  if (hit.has('KeyH')) { save.help = (save.help + 1) % 3; writeSave(); sfx.click(); }
  if (hit.has('Enter') || hit.has('Space')) go(sel, open);
}
function go(i, open = save.open) {
  if (i >= open) { toast = `Finish in the top ${tune.place_to_pass} at ${D.MEETS[open - 1].name} to open ${D.MEETS[i].name}`; toastT = 2.6; sfx.blocked(); return; }
  sfx.click(); state = null; startRace(i);
}
function updatePlay(dt) {
  const st = state, S = st.S, me = S.horses[0];
  if (hit.has('KeyP') || hit.has('Escape')) { pause(); return; }
  if (hit.has('KeyR')) { startRace(st.mi); return; }
  st.t += dt; st.msgT -= dt; st.popT -= dt; st.bannerT -= dt; st.cd.boxed -= dt; st.cd.blocked -= dt;
  for (let i = 0; i < 4; i++) st.lit[i] = Math.max(0, st.lit[i] - dt * 4);
  if (st.phase === 'gate') {
    const intro = 1.8, n = tune.gate_count, k = st.t - intro;
    if (k >= 0) { const was = Math.floor(k - dt), now = Math.floor(k); if (now !== was && now < n) sfx.count(false); }
    if (k >= 0 && !st.hint) { say(touchMode ? 'Tap URGE as the big hoof lands: the DUM, when the ring closes' : 'Tap Space as the big hoof lands: the DUM, when the ring closes', 6 + n); st.hint = 1; }
    if (k >= n) { st.phase = 'run'; S.run = true; st.beat = 'race'; sfx.count(true); st.bannerT = 0.9; st.banner = 'Go!'; }
  } else {
    for (const k of ['urge', 'up', 'down', 'jump']) if (pressed(k) && st.phase === 'run') act(k);
    R.step(S, dt, rng, on);
    if (st.phase === 'finish') { st.finT += dt; if (st.finT >= tune.finish_linger) { results(); return; } }
    else { // what the hints and messages watch for
      if (me.boxed && st.cd.boxed <= 0) { st.stats.boxed++; say(touchMode ? 'Boxed in! Tap a lane button to get out' : 'Boxed in! Up or Down to change lane', 2.2); st.cd.boxed = 5; }
      if (me.draft > 0.4) st.stats.draftT += dt;
      if (st.hint === 1 && st.t > 14 && st.msgT <= 0) { say('Breath runs down as you urge: stop tapping for a moment to get it back', 4.5); st.hint = 2; }
      if (st.hint === 2 && me.draft > 0.5 && st.msgT <= 0) { say('Riding close behind a horse: your breath comes back faster', 4); st.hint = 3; }
      if (!st.fsShown && me.x >= S.M.dist - tune.final_stretch) { st.fsShown = true; st.banner = 'Final stretch!'; st.bannerT = 2.6; st.beat = 'final'; noise(1.2, 1300, 0.22 * tune.crowd_volume, 'bandpass', 0, 0.6); }
    }
    // the camera pulls back with speed
    const want = lerp(tune.ppm_near, tune.ppm_fast, clamp(me.v / me.top, 0, 1)); view.ppm += (want - view.ppm) * Math.min(1, dt * 1.2);
  }
  for (const p of fx) { p.t += dt; p.x += p.vx * dt * 0.2; p.y += p.vy * dt; p.vy -= 6 * dt; }
  fx = fx.filter(p => p.t < p.life);
  // the soundscape
  const near = S.horses.filter(h => h !== me && Math.abs(h.x - me.x) < 12).length, M = S.M;
  loopTo('crowd', (st.fsShown ? 0.16 : 0.035) * tune.crowd_volume); loopTo('rumble', S.run ? near * 0.05 * tune.hoof_volume : 0);
  loopTo('air', M.weather === 'rain' ? 0.08 : 0.012 + me.v * 0.0016); loopTo('wind', M.weather === 'wind' || M.weather === 'dust' ? 0.07 : 0);
}

// ---------------- drawing the race ----------------
let cam = 0;
const sxOf = (x, l) => W * tune.anchor + (x - cam) * view.ppm * sc(l);
function gy(sx) { const M = state.S.M; if (!M.hills) return 0; const xw = cam + (sx - W * tune.anchor) / view.ppm; return -(R.height(M, xw) - R.height(M, cam)) * tune.hill_scale * view.ppm; }
function render(alpha, bare) {
  const st = state, S = st.S, M = S.M, me = S.horses[0], t = st.t;
  cam = lerp(me.px, me.x, alpha);
  P.sky(c, M, W, FAR_RAIL + 20, t);
  const ppm = view.ppm;
  P.tile(c, art.far, cam * ppm * 0.035, FAR_RAIL - 230, W);
  if (M.weather === 'mist') { const g = c.createLinearGradient(0, FAR_RAIL - 240, 0, FAR_RAIL - 60); g.addColorStop(0, 'rgba(240,244,240,0)'); g.addColorStop(1, 'rgba(240,244,240,0.55)'); c.fillStyle = g; c.fillRect(0, FAR_RAIL - 240, W, 190); }
  P.tile(c, art.mid, cam * ppm * 0.13, FAR_RAIL - 136, W);
  // the ground, rising and falling with the hills
  const cols = []; for (let x = -20; x <= W + 20; x += 16) cols.push([x, gy(x)]);
  const gg = c.createLinearGradient(0, FAR_RAIL, 0, H); gg.addColorStop(0, M.ground[0]); gg.addColorStop(1, M.ground[1]); c.fillStyle = gg;
  c.beginPath(); c.moveTo(-20, H); for (const [x, y] of cols) c.lineTo(x, FAR_RAIL - 4 + y); c.lineTo(W + 20, H); c.closePath(); c.fill();
  // the crowd on the far side, in slices that follow the ground
  const cw = art.crowd.width, srail = sc(0) * 0.92, coff = cam * ppm * srail;
  for (let x = 0; x < W; x += 32) { const sxw = ((x + coff) % cw + cw) % cw, w = Math.min(32, cw - sxw); c.drawImage(art.crowd, sxw, 0, w, 60, x, FAR_RAIL - 62 + gy(x + 16), w + 0.5, 60); if (w < 32) c.drawImage(art.crowd, 0, 0, 32 - w, 60, x + w, FAR_RAIL - 62 + gy(x + 16), 32 - w + 0.5, 60); }
  rail(FAR_RAIL, srail, S.M.rail, 24);
  // distance posts on the far rail, with the metres still to run, and the finish post
  for (let m = 200; m < M.dist; m += 200) { const x = W * tune.anchor + (m - cam) * ppm * srail; if (x > -60 && x < W + 60) P.post(c, x, FAR_RAIL + gy(x), ppm * srail / 100 * 0.6, String(M.dist - m), false); }
  // lanes: the churned ground, patches and jumps, then the horses, far to near
  for (let l = 0; l < 4; l++) {
    const s = sc(l), y0 = LANE_Y[l];
    c.fillStyle = 'rgba(60,40,20,0.16)'; const step = 1.7, x0 = Math.floor((cam - W * tune.anchor / (ppm * s)) / step) * step;
    for (let x = x0; x < x0 + W / (ppm * s) + step * 2; x += step) { const k = Math.abs(Math.sin(x * 12.9898 + l * 78.233)) % 1, sx = sxOf(x, l), y = y0 + gy(sx) + (k - 0.5) * 16 * s; c.beginPath(); c.ellipse(sx, y, 5 * s, 2 * s, 0, 0, TAU); c.fill(); }
    if (l > 0) { c.strokeStyle = 'rgba(255,250,235,0.16)'; c.lineWidth = 2; c.beginPath(); cols.forEach(([x, gyv], i) => { const y = (LANE_Y[l - 1] + y0) / 2 + gyv; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
  }
  // the finish line across the course
  { const xs = [0, 3].map(l => [sxOf(M.dist, l), laneY(l)]); c.strokeStyle = '#fbfaf4'; c.lineWidth = 5; c.beginPath(); c.moveTo(xs[0][0], FAR_RAIL + 6 + gy(xs[0][0])); c.lineTo(xs[1][0], NEAR_RAIL - 8 + gy(xs[1][0])); c.stroke(); }
  // each jump runs across all four lanes: a band on the ground ties the lanes' pieces together
  for (const J of S.jumps) { const a0 = sxOf(J.x, 0), a3 = sxOf(J.x, 3), wet = J.kind === 'ditch' || J.kind === 'stream', off = J.kind === 'ditch' ? 0.8 : 0, b0 = sxOf(J.x + J.len, 0), b3 = sxOf(J.x + J.len, 3);
    if (b3 < -40 || a0 > W + 40) continue; const f0 = sxOf(J.x + off, 0), f3 = sxOf(J.x + off, 3);
    c.fillStyle = wet ? 'rgba(79,143,182,0.85)' : 'rgba(80,56,24,0.22)'; c.beginPath(); c.moveTo(f0, FAR_RAIL + 8 + gy(f0)); c.lineTo(b0, FAR_RAIL + 8 + gy(b0)); c.lineTo(b3, NEAR_RAIL - 14 + gy(b3)); c.lineTo(f3, NEAR_RAIL - 14 + gy(f3)); c.closePath(); c.fill();
    if (wet) { c.strokeStyle = 'rgba(230,246,255,0.5)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { const u = k / 4, x0 = lerp(f0, f3, u), x1 = lerp(b0, b3, u), y = lerp(FAR_RAIL + 8, NEAR_RAIL - 14, u) + gy(x0); c.beginPath(); c.moveTo(x0 + 6, y); c.lineTo(x1 - 6, y); c.stroke(); } } }
  const order = S.horses.slice().sort((a, b) => a.lane - b.lane || a.x - b.x);
  let hi = 0;
  for (let l = 0; l < 4; l++) {
    const s = sc(l), y0 = LANE_Y[l], px = ppm * s / 100;
    for (const p of S.patches) if (p.lane === l) { const a = sxOf(p.x, l), b = sxOf(p.x + p.len, l); if (b > -20 && a < W + 20) P.patch(c, p.kind, a, b, y0 + gy((a + b) / 2), s * ppm / 58, t); }
    for (const J of S.jumps) { const a = sxOf(J.x, l); if (a > -200 && a < W + 60) P.jump(c, J.kind, a, y0 + 6 * s + gy(a), px, J.len * 100); }
    if (st.phase === 'gate' || (S.t < 3 && cam < 30)) { const a = sxOf(0.3, l); P.gate(c, a, y0 + 8 * s + gy(a), px * 0.9, st.phase !== 'gate'); }
    // the chalk mark: where to take off for the next jump, in your lane
    if (l === Math.round(me.laneTo) && st.phase === 'run') { const J = S.jumps.find(j => j.x + j.len / 2 > me.x && j.x - me.x < 40); if (J) { const mid = J.x + J.len / 2, k = me.v * me.airDur, a = sxOf(mid - k * tune.jump_clear_hi, l), b = sxOf(mid - k * tune.jump_clear_lo, l), m = sxOf(mid - k * 0.5, l), y = y0 + gy(m);
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(a, y - 3, b - a, 8); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.beginPath(); c.moveTo(m, y - 8); c.lineTo(m, y + 10); c.stroke(); } }
    while (hi < order.length && order[hi].lane < l + 0.5) { drawHorse(order[hi], alpha); hi++; }
  }
  while (hi < order.length) drawHorse(order[hi++], alpha);
  // hoof dust
  for (const p of fx) { const sx = sxOf(p.x, p.l), y = laneY(p.l) + gy(sx) - p.y * ppm * 0.3 * sc(p.l), k = 1 - p.t / p.life; c.fillStyle = p.mud ? `rgba(70,48,28,${0.5 * k})` : `rgba(${hex3(M.ground[0])},${0.45 * k})`; c.beginPath(); c.arc(sx, y, (3 + p.t * 12) * sc(p.l), 0, TAU); c.fill(); }
  rail(NEAR_RAIL, 1.12, S.M.rail, 30);
  weather(M, t);
  if (!CHEAP) P.paper(c, W, H);
  if (!bare && !SHOT) hud(alpha);
}
const hex3 = col => { const n = parseInt(col.slice(1), 16); return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; };
function rail(y0, s, col, h) { // a white running rail with its posts
  const ppm = view.ppm, step = 3, x0 = Math.floor((cam - W * tune.anchor / (ppm * s)) / step) * step;
  c.fillStyle = 'rgba(0,0,0,0.12)';
  const top = []; for (let x = -10; x <= W + 10; x += 20) top.push([x, y0 - h + gy(x)]);
  for (let x = x0; x < x0 + W / (ppm * s) + step * 2; x += step) { const sx = W * tune.anchor + (x - cam) * ppm * s, y = y0 + gy(sx); c.fillStyle = col; c.fillRect(sx - 2.5 * s, y - h, 5 * s, h); c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(sx + 1 * s, y - h, 1.5 * s, h); }
  c.strokeStyle = col; c.lineWidth = 6 * s; c.beginPath(); top.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,0.14)'; c.lineWidth = 2; c.beginPath(); top.forEach(([x, y], i) => i ? c.lineTo(x, y + 3 * s) : c.moveTo(x, y + 3 * s)); c.stroke();
}
function drawHorse(h, alpha) {
  const st = state, S = st.S, look = S.looks[h.i], B = D.BREEDS[look.breed], s = sc(h.lane), ppm = view.ppm, px = ppm * s / 100;
  const x = lerp(h.px, h.x, alpha), nose = sxOf(x, h.lane), ox = nose - 128 * B.size * px;
  if (ox > W + 60 || nose < -40) return;
  const ground = laneY(h.lane) + gy(ox), u = h.air > 0 ? 1 - h.air / h.airT : 0, lift = h.air > 0 ? 4 * tune.jump_height * u * (1 - u) * ppm * s : 0;
  c.fillStyle = `rgba(30,20,10,${0.22 * (1 - lift / 160)})`; c.beginPath(); c.ellipse(ox - 4 * px, ground + 2, 92 * px * B.size * (1 - lift / 300), 9 * px, 0, 0, TAU); c.fill();
  if (h.me && !SHOT) { c.strokeStyle = 'rgba(255,207,90,0.85)'; c.lineWidth = 3; c.beginPath(); c.ellipse(ox - 4 * px, ground + 3, 70 * px * B.size, 8 * px + 2, 0, 0, TAU); c.stroke(); }
  const tilt = h.air > 0 ? (0.5 - u) * 0.5 : -Math.atan(R.slope(S.M, h.x) * tune.hill_scale) * 0.8;
  const ph = st.phase === 'gate' ? 0.32 + Math.sin(st.t * 3 + h.i) * 0.03 : h.ph;
  P.horse(c, look, ox, ground - lift, px, ph, { t: st.t + h.i, air: h.air > 0 ? Math.sin(u * Math.PI) : 0, tired: h.tired, urge: h.urgeT, tilt });
  if (h.me) { h._sx = nose; h._sy = ground - lift - 236 * px * B.size; }
  else if (st.phase !== 'gate' && !SHOT) { const ty = ground - lift - 250 * px * B.size; const fs = Math.round(13 * Math.max(0.85, s)); c.font = `800 ${fs}px ${FONT}`; const tw = c.measureText(h.name).width; c.globalAlpha = 0.9; panel(ox - 26, ty - 11, tw + 38, 22, 0.62, 8); c.fillStyle = look.silks[0]; rr(ox - 20, ty - 7, 9, 14, 3); c.fill(); txt(h.name, ox - 5, ty + 1, fs, CREAM, 'left', 800); c.globalAlpha = 1; }
}
function weather(M, t) {
  const w = M.weather;
  if (w === 'rain') { c.fillStyle = 'rgba(40,50,70,0.12)'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(220,230,245,0.45)'; c.lineWidth = 1.5; c.beginPath(); const r = P.prng(5); for (let i = 0; i < (CHEAP ? 40 : 150); i++) { const x = (r() * W * 1.2 - t * 260 * (0.8 + r() * 0.4) - cam * view.ppm * 0.3) % (W * 1.2), y = (r() * H + t * 900 * (0.8 + r() * 0.4)) % H; const xx = ((x % (W * 1.2)) + W * 1.2) % (W * 1.2) - W * 0.1; c.moveTo(xx, y); c.lineTo(xx - 6, y + 18); } c.stroke(); }
  else if (w === 'mist') { for (let i = 0; i < 3; i++) { const y = 300 + i * 90, x = ((t * (8 + i * 5) - cam * view.ppm * (0.2 + i * 0.25)) % (W + 600)); c.fillStyle = 'rgba(245,248,244,0.18)'; for (let k = -1; k < 3; k++) { c.beginPath(); c.ellipse(((x + k * 600) % (W + 600) + W + 600) % (W + 600) - 300, y, 360, 46, 0, 0, TAU); c.fill(); } } c.fillStyle = 'rgba(240,244,240,0.1)'; c.fillRect(0, 0, W, H); }
  else if (w === 'dust') { const g = c.createLinearGradient(0, 300, 0, H); g.addColorStop(0, 'rgba(240,200,140,0.0)'); g.addColorStop(1, 'rgba(240,200,140,0.22)'); c.fillStyle = g; c.fillRect(0, 300, W, H - 300); c.fillStyle = 'rgba(250,220,170,0.5)'; const r = P.prng(8); for (let i = 0; i < (CHEAP ? 20 : 70); i++) { const x = ((r() * W - t * 120 * (0.5 + r()) - cam * view.ppm * 0.5) % W + W) % W, y = 320 + r() * 270 + Math.sin(t * 2 + i) * 8; c.fillRect(x, y, 3, 2); } }
  else if (w === 'wind') { c.strokeStyle = 'rgba(255,255,255,0.32)'; c.lineWidth = 1.5; c.beginPath(); const r = P.prng(6); for (let i = 0; i < (CHEAP ? 10 : 34); i++) { const x = ((r() * W - t * 520 * (0.6 + r()) - cam * view.ppm) % (W + 200) + W + 200) % (W + 200) - 100, y = 80 + r() * 480; c.moveTo(x, y); c.lineTo(x + 50 + r() * 60, y - 3); } c.stroke(); }
}

// ---------------- the HUD ----------------
function hud(alpha) {
  const st = state, S = st.S, M = S.M, me = S.horses[0], ord = R.order(S), place = ord.indexOf(me) + 1;
  // place, time and breath
  panel(14, 14, 236, 118);
  txt(ORD(st.phase === 'finish' ? st.place : place), 30, 46, 34, GOLD, 'left', 900); txt('of ' + S.horses.length, 30 + c.measureText(ORD(place)).width + 8, 52, 16, SOFT, 'left', 700);
  txt((S.t < 0.05 ? 0 : (me.fin != null ? me.fin : S.t)).toFixed(1) + ' s', 236, 46, 20, CREAM, 'right', 800);
  const bx = 30, bw = 204;
  txt('BREATH', bx, 80, 12, SOFT, 'left', 800); if (me.draft > 0.3 && st.phase === 'run') txt('riding behind: breath back', bx + bw, 80, 12, GREEN, 'right', 800);
  c.fillStyle = 'rgba(255,255,255,0.14)'; rr(bx, 90, bw, 13, 6); c.fill();
  c.fillStyle = me.tired ? RED : me.br < 0.25 ? '#ffb43a' : me.draft > 0.3 ? GREEN : '#8fd6ff'; rr(bx, 90, Math.max(6, bw * me.br), 13, 6); c.fill();
  if (me.tired) { c.strokeStyle = RED; c.lineWidth = 2; rr(bx, 90, bw, 13, 6); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(bx + bw * tune.tired_until - 1, 88, 2, 17); }
  txt('EFFORT', bx, 117, 12, SOFT, 'left', 800); c.fillStyle = 'rgba(255,255,255,0.14)'; rr(bx + 62, 111, bw - 62, 9, 4); c.fill(); c.fillStyle = GOLD; rr(bx + 62, 111, Math.max(4, (bw - 62) * me.p), 9, 4); c.fill();
  // the course: every horse on one line, the final stretch in gold, the jumps as ticks
  const px0 = W * 0.33, px1 = W * 0.67, py = 30, mx = x => px0 + (px1 - px0) * clamp(x / M.dist, 0, 1);
  panel(px0 - 16, 12, px1 - px0 + 32, 40, 0.5, 12);
  c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(px0, py - 2, px1 - px0, 4); c.fillStyle = 'rgba(255,207,90,0.65)'; c.fillRect(mx(M.dist - tune.final_stretch), py - 2, px1 - mx(M.dist - tune.final_stretch), 4);
  c.fillStyle = CREAM; for (const J of S.jumps) c.fillRect(mx(J.x) - 1, py - 7, 2, 14);
  c.fillStyle = '#fbfaf4'; c.fillRect(px1 - 1, py - 12, 3, 22); c.fillStyle = RED; c.fillRect(px1 + 2, py - 12, 10, 7);
  for (const h of S.horses.slice().sort((a, b) => !!a.me - !!b.me)) { const x = mx(h.x); c.fillStyle = S.looks[h.i].silks[0]; c.beginPath(); c.arc(x, py, h.me ? 8 : 5.5, 0, TAU); c.fill(); c.strokeStyle = h.me ? '#fff' : 'rgba(0,0,0,0.5)'; c.lineWidth = h.me ? 3 : 1.5; c.stroke(); }
  txt(M.name, px0, py + 15, 11, SOFT, 'left', 700); txt(Math.max(0, Math.round(M.dist - me.x)) + ' m to go', px1, py + 15, 11, SOFT, 'right', 700);
  // horses off the screen: a tag at the edge with the gap
  const tags = S.horses.filter(h => !h.me).map(h => ({ h, sx: sxOf(h.x, h.lane), y: laneY(h.lane) - 70 * sc(h.lane) })).filter(o => o.sx > W + 10 || o.sx < 40).sort((a, b) => a.y - b.y);
  for (const side of [true, false]) { let lastY = -99; for (const o of tags) if ((o.sx > W) === side) { o.y = Math.max(o.y, lastY + 26); lastY = o.y; } }
  for (const { h, sx, y } of tags) { const gap = h.x - me.x; { const right = sx > W; c.globalAlpha = 0.85; c.fillStyle = S.looks[h.i].silks[0]; c.beginPath(); if (right) { c.moveTo(W - 6, y); c.lineTo(W - 22, y - 12); c.lineTo(W - 22, y + 12); } else { c.moveTo(6, y); c.lineTo(22, y - 12); c.lineTo(22, y + 12); } c.fill(); txt(`${h.name} ${gap > 0 ? '+' : ''}${gap.toFixed(0)} m`, right ? W - 28 : 28, y, 13, CREAM, right ? 'right' : 'left', 800); c.globalAlpha = 1; } }
  // the beat ring over your horse: it closes on the DUM; tap inside the gold
  if (st.phase !== 'finish' && me._sx != null) {
    const gate = st.phase === 'gate', gp = (st.t * tune.stride_base) % 1, f = gate ? tune.stride_base : R.stride(me), tl = (1 - (gate ? gp : me.ph)) / f, since = (gate ? gp : me.ph) / f, x = clamp(me._sx + 30, 60, W - 60), y = clamp(me._sy - 74, 150, 318), r0 = 22, k = 120, help = S.help ? tune.help_widen : 1;
    c.fillStyle = 'rgba(29,20,32,0.45)'; c.beginPath(); c.arc(x, y, r0 + 8, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,207,90,0.38)'; c.lineWidth = tune.perfect_window * help * k; c.beginPath(); c.arc(x, y, r0 + c.lineWidth / 2, 0, TAU); c.stroke();
    { const rr2 = r0 + tl * k; c.globalAlpha = gate ? 0.6 : 1; c.strokeStyle = tl < tune.perfect_window * help ? GOLD : CREAM; c.lineWidth = 3; c.beginPath(); c.arc(x, y, rr2, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    const flash = since < 0.09 ? 1 : 0; shoe(x, y, r0 * 0.62, flash ? GOLD : CREAM, 6);
    for (let i = 0; i < 4; i++) { c.fillStyle = st.lit[i] > 0.1 ? (i === 3 ? GOLD : CREAM) : 'rgba(251,243,226,0.25)'; c.beginPath(); c.arc(x - 27 + i * 18, y + r0 + 16, i === 3 ? 5 : 3.5, 0, TAU); c.fill(); }
    if (st.popT > 0) { const g = st.pop, col = g === 'perfect' ? GOLD : g === 'good' ? CREAM : RED; c.globalAlpha = clamp(st.popT / 0.3, 0, 1); txt(g.toUpperCase(), x, y - r0 - 26 - (0.7 - st.popT) * 30, g === 'perfect' ? 22 : 18, col, 'center', 900); c.globalAlpha = 1; }
    if (me.streak >= 3) txt(`streak ${Math.min(me.streak, tune.streak_max)}${me.streak >= tune.streak_max ? ' max' : ''}`, x + r0 + 14, y, 13, GOLD, 'left', 800);
    if (S.help) txt('rhythm help', x, y + r0 + 34, 11, SOFT, 'center', 700);
  }
  // a jump is coming
  if (st.phase === 'run') { const J = S.jumps.find(j => j.x + j.len / 2 > me.x && j.x - me.x < 26); if (J && me.air <= 0) { const m = touchMode ? 'JUMP at the chalk mark' : 'J to jump at the chalk mark'; c.font = `900 18px ${FONT}`; const w = c.measureText(m).width + 32; panel(W / 2 - w / 2, 152, w, 36, 0.66, 10); txt(m, W / 2, 171, 18, GOLD, 'center', 900); } }
  // messages and banners
  if (st.msgT > 0 && st.msg) { c.globalAlpha = clamp(st.msgT / 0.4, 0, 1); c.font = `800 18px ${FONT}`; const w = c.measureText(st.msg).width + 40; panel(W / 2 - w / 2, 70, w, 40, 0.7, 12); txt(st.msg, W / 2, 91, 18, CREAM, 'center', 800); c.globalAlpha = 1; }
  if (st.bannerT > 0 && st.banner) { const a = clamp(st.bannerT / 0.4, 0, 1), y = 236; c.globalAlpha = a; c.fillStyle = 'rgba(176,32,40,0.86)'; c.beginPath(); c.moveTo(W / 2 - 250, y - 34); c.lineTo(W / 2 + 250, y - 34); c.lineTo(W / 2 + 230, y); c.lineTo(W / 2 + 250, y + 34); c.lineTo(W / 2 - 250, y + 34); c.lineTo(W / 2 - 230, y); c.closePath(); c.fill(); txt(st.banner, W / 2, y + 2, 38, GOLD, 'center', 900); c.globalAlpha = 1; }
  if (st.phase === 'gate') {
    const intro = 1.8, k = st.t - intro;
    if (k < 0) { panel(W / 2 - 300, 170, 600, 110, 0.72); txt(M.name + (M.area ? ' · ' + M.area : ''), W / 2, 200, 26, GOLD, 'center', 900); txt(`${M.dist} m · ${M.note}`, W / 2, 236, 16, CREAM, 'center', 700); txt(st.free ? 'Free race' : `Meet ${st.mi + 1} of 8`, W / 2, 262, 13, SOFT, 'center', 700); }
    else { const n = Math.ceil(tune.gate_count - k); txt(String(Math.max(1, n)), W / 2, 230, 96, CREAM, 'center', 900); txt(touchMode ? 'tap URGE on the beat' : 'Space on the beat', W / 2, 300, 18, SOFT, 'center', 800); }
  }
  if (touchMode) drawPads(); else { panel(6, H - 26, 640, 22, 0.55, 8); } if (!touchMode) txt('Space urge on the DUM · Up/Down lane · J or Shift jump · P pause · R restart · M ' + (muted ? 'unmute' : 'mute'), 14, H - 12, 13, SOFT, 'left', 600);
  { const b = [W - 62, 14]; button(b[0], b[1], 48, 42, '', pause); c.fillStyle = CREAM; c.fillRect(b[0] + 16, b[1] + 12, 5, 18); c.fillRect(b[0] + 27, b[1] + 12, 5, 18); }
}
function drawPads() {
  const st = state, me = st.S.horses[0];
  const pad = (k, label, size, on) => { const [x, y, r] = PADS[k]; c.fillStyle = on ? 'rgba(255,207,90,0.6)' : 'rgba(29,20,32,0.42)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = on ? GOLD : 'rgba(251,243,226,0.7)'; c.lineWidth = 3; c.stroke(); txt(label, x, y + 1, size, on ? INK : CREAM, 'center', 900); };
  const tri = (x, y, d) => { c.fillStyle = CREAM; c.beginPath(); c.moveTo(x, y + d * 14); c.lineTo(x - 14, y - d * 8); c.lineTo(x + 14, y - d * 8); c.closePath(); c.fill(); };
  pad('up', '', 14, false); tri(PADS.up[0], PADS.up[1] - 4, -1); pad('down', '', 14, false); tri(PADS.down[0], PADS.down[1] + 4, 1);
  const J = st.S.jumps.find(j => j.x + j.len / 2 > me.x && j.x - me.x < 26); pad('jump', 'JUMP', 16, me.air > 0 || !!J);
  // the URGE pad pulses with the stride: its ring closes on the DUM
  const f = R.stride(me), tl = (1 - me.ph) / f, [ux, uy, ur] = PADS.urge; pad('urge', 'URGE', 24, st.popT > 0.45 && st.pop !== 'miss');
  if (st.phase === 'run') { c.strokeStyle = tl < tune.perfect_window * (st.S.help ? tune.help_widen : 1) ? GOLD : 'rgba(251,243,226,0.65)'; c.lineWidth = 4; c.beginPath(); c.arc(ux, uy, ur * 0.55 + tl * 90, 0, TAU); c.stroke(); }
}

// ---------------- the menu ----------------
function thumb(i) { // a small painted card for each meet, made a few at a time
  if (thumbs[i]) return thumbs[i];
  const M = D.MEETS[i], L = P.build(M), cvs = document.createElement('canvas'); cvs.width = 240; cvs.height = 120; const x = cvs.getContext('2d');
  P.sky(x, M, 240, 120, 0); x.drawImage(L.far, 300, 0, 600, 150, 0, 14, 240, 60); x.drawImage(L.mid, 200, 0, 480, 120, 0, 42, 240, 60);
  x.fillStyle = M.ground[0]; x.fillRect(0, 96, 240, 24); x.drawImage(L.crowd, 100, 0, 240, 60, 0, 82, 240, 20); x.fillStyle = M.rail; x.fillRect(0, 100, 240, 3);
  return (thumbs[i] = cvs);
}
function drawMenu() {
  const M = D.MEETS[sel]; P.sky(c, M, W, H, menuT);
  if (thumbs[sel]) { c.globalAlpha = 0.5; c.drawImage(thumbs[sel], 0, 0, 240, 120, 0, 0, W, H); c.globalAlpha = 1; }
  c.fillStyle = 'rgba(29,20,32,0.45)'; c.fillRect(0, 0, W, H);
  txt('Sarpat', 36, 44, 46, GOLD, 'left', 900); txt('a horse race across India: urge on the beat, save your breath', 36 + 168, 50, 16, CREAM, 'left', 700);
  // the eight meets
  const gx = 36, gw = W - 72, cw = (gw - 36) / 4, ch = 116, gy0 = 84;
  for (let i = 0; i < 8; i++) {
    const x = gx + (i % 4) * (cw + 12), y = gy0 + Math.floor(i / 4) * (ch + 12), open = i < save.open, T = D.MEETS[i];
    c.save(); rr(x, y, cw, ch, 12); c.clip(); if (thumbs[i]) c.drawImage(thumbs[i], x, y, cw, ch); else { c.fillStyle = T.sky[1]; c.fillRect(x, y, cw, ch); }
    c.fillStyle = open ? 'rgba(29,20,32,0.35)' : 'rgba(29,20,32,0.68)'; c.fillRect(x, y + ch - 52, cw, 52); c.restore();
    c.strokeStyle = i === sel ? GOLD : 'rgba(251,243,226,0.35)'; c.lineWidth = i === sel ? 4 : 2; rr(x, y, cw, ch, 12); c.stroke();
    txt(`${i + 1}  ${T.name}`, x + 12, y + ch - 34, 16, CREAM, 'left', 900); txt(`${T.area} · ${T.dist} m`, x + 12, y + ch - 14, 12, SOFT, 'left', 700);
    if (open) for (let k = 0; k < 3; k++) star(x + cw - 66 + k * 22, y + 18, 9, save.stars[i] > k); else lock(x + cw - 24, y + 24, 1);
    zone(x, y, cw, ch, () => { if (sel === i) go(i); else { sel = i; sfx.click(); } });
  }
  // the three horses
  const hy = gy0 + 2 * (ch + 12) + 6, hw = (gw - 24) / 3, hh = 132;
  D.HORSES.forEach((Hs, i) => {
    const x = gx + i * (hw + 12), on = save.horse === i; panel(x, hy, hw, hh, on ? 0.7 : 0.45); c.strokeStyle = on ? GOLD : 'rgba(251,243,226,0.25)'; c.lineWidth = on ? 3 : 1.5; rr(x, hy, hw, hh, 14); c.stroke();
    const look = Object.assign({ num: null }, Hs, D.ME);
    const hs = clamp(hw / 1000, 0.3, 0.42), tx = x + hw * 0.44, [n1, n2] = Hs.note.split(' · ');
    P.horse(c, look, x + hw * 0.22, hy + hh - 18, hs, on ? (menuT * 1.9) % 1 : 0.3, { t: menuT });
    txt(`${i + 1}  ${Hs.name}`, tx, hy + 26, 20, on ? GOLD : CREAM, 'left', 900); txt(n1, tx, hy + 48, 13, CREAM, 'left', 700); txt(n2 || '', tx, hy + 64, 12, SOFT, 'left', 600);
    const bars = [['speed', (Hs.top - 17.6) / 1.6], ['breath', 1.6 - Hs.drain], ['quick', (Hs.accel - 1.2) / 1.5], ['nimble', (Hs.lane - 2.2) / 1.9]], bw0 = x + hw - 18 - (tx + 50);
    bars.forEach(([n, v], k) => { const by = hy + 84 + k * 12; txt(n, tx, by, 10, SOFT, 'left', 700); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(tx + 50, by - 3, bw0, 6); c.fillStyle = on ? GOLD : CREAM; c.fillRect(tx + 50, by - 3, bw0 * clamp(v, 0.08, 1), 6); });
    zone(x, hy, hw, hh, () => { save.horse = i; writeSave(); sfx.click(); });
  });
  // settings and the start
  const by = hy + hh + 16, bh = 44;
  button(gx, by, 150, bh, 'Journey', () => { mode = 0; sfx.click(); }, mode === 0); button(gx + 158, by, 150, bh, 'Free race', () => { mode = 1; sfx.click(); }, mode === 1);
  button(gx + 330, by, 200, bh, 'Rivals: ' + RIVALS_SET[save.rivals], () => { save.rivals = (save.rivals + 1) % 4; writeSave(); sfx.click(); });
  button(gx + 540, by, 210, bh, 'Rhythm help: ' + HELP_SET[save.help], () => { save.help = (save.help + 1) % 3; writeSave(); sfx.click(); });
  if (W > 1100) button(gx + 760, by, 110, bh, muted ? 'Sound off' : 'Sound on', () => { setMuted(!muted); audioInit(); });
  c.fillStyle = '#d4302c'; rr(W - 36 - 170, by - 4, 170, bh + 8, 14); c.fill(); txt('Race!', W - 36 - 85, by + bh / 2, 24, CREAM, 'center', 900); zone(W - 36 - 170, by - 4, 170, bh + 8, () => go(sel));
  const info = mode === 1 ? 'Free race: any opened meet; no stars or unlocks' : save.rivals === 0 ? `Rivals adapt to your results (now ${save.R > 0.15 ? 'sharper' : save.R < -0.15 ? 'gentler' : 'even'})` : '';
  txt(touchMode ? info : 'Arrows choose a meet · 1 2 3 horse · F free race · V rivals · H rhythm help · Enter race   ' + info, 36, H - 14, 13, SOFT, 'left', 600);
  if (toastT > 0) { c.font = `800 17px ${FONT}`; const w = c.measureText(toast).width + 40; panel(W / 2 - w / 2, H / 2 - 24, w, 46, 0.85); txt(toast, W / 2, H / 2, 17, CREAM, 'center', 800); }
  for (let i = 0, made = 0; i < 8 && made < 1; i++) if (!thumbs[i]) { thumb(i); made++; }
}
function drawResults() {
  render(1, true); const r = state.result, M = state.S.M;
  c.fillStyle = 'rgba(20,12,20,0.55)'; c.fillRect(0, 0, W, H); zones = [];
  const w = 560, x = W / 2 - w / 2, y = 40; panel(x, y, w, 520, 0.88, 18);
  txt(`${ORD(r.place)} at ${M.name}`, W / 2, y + 40, 32, r.pass ? GOLD : CREAM, 'center', 900);
  if (!state.free) for (let k = 0; k < 3; k++) star(W / 2 - 40 + k * 40, y + 82, 15, r.stars > k);
  txt(`${r.time.toFixed(2)} s${r.newBest ? ' · best time' : ''}`, W / 2, y + 114, 16, CREAM, 'center', 700);
  r.ord.forEach((h, i) => { const ry = y + 146 + i * 32; if (h.me) { c.fillStyle = 'rgba(255,207,90,0.16)'; rr(x + 24, ry - 14, w - 48, 28, 8); c.fill(); }
    txt(ORD(i + 1), x + 46, ry, 15, h.me ? GOLD : CREAM, 'left', 900); c.fillStyle = h.silk[0]; rr(x + 96, ry - 9, 12, 18, 3); c.fill(); c.fillStyle = h.silk[1]; c.fillRect(x + 99, ry - 3, 6, 6);
    txt(h.me ? 'You' : `${h.name}`, x + 120, ry, 15, CREAM, 'left', 800); if (!h.me) txt(h.rider, x + 220, ry, 13, SOFT, 'left', 600);
    txt(i === 0 ? h.fin.toFixed(2) + ' s' : '+' + (h.fin - r.ord[0].fin).toFixed(2) + ' s', x + w - 46, ry, 14, CREAM, 'right', 700); });
  txt(r.opened ? `${D.MEETS[state.mi + 1].name} is open!` : r.pass ? 'Placed!' : `Finish in the top ${tune.place_to_pass} to open the next meet`, W / 2, y + 352, 16, r.pass ? GREEN : CREAM, 'center', 800);
  txt(r.rate, W / 2, y + 378, 14, SOFT, 'center', 700); txt('Tip: ' + r.tip, W / 2, y + 404, 13, SOFT, 'center', 600);
  const next = r.pass && state.mi < 7 && (state.free || save.open > state.mi + 1), bw = 160, by = y + 440;
  if (next) button(x + 24, by, bw, 48, 'Next meet', () => { sel = state.mi + 1; const m = sel; state = null; startRace(m); }, true);
  button(next ? x + 24 + bw + 12 : x + 24, by, bw, 48, 'Race again', () => startRace(state.mi), !next);
  button(x + w - 24 - bw, by, bw, 48, 'Menu', menu);
  if (!touchMode) txt(next ? 'Enter next meet · R race again · Esc menu' : 'Enter race again · Esc menu', W / 2, y + 506, 12, SOFT, 'center', 600);
}
function drawPause() { c.fillStyle = 'rgba(20,12,20,0.5)'; c.fillRect(0, 0, W, H); zones = []; panel(W / 2 - 180, 170, 360, 260, 0.88); txt('Paused', W / 2, 210, 32, GOLD, 'center', 900);
  button(W / 2 - 120, 246, 240, 46, 'Resume', () => { scene = 'play'; }, true); button(W / 2 - 120, 302, 240, 46, 'Restart race', () => startRace(state.mi)); button(W / 2 - 120, 358, 240, 46, 'Menu', menu);
  if (!touchMode) txt('P resume · R restart · Q menu', W / 2, 452, 13, SOFT, 'center', 600); }
function drawFigures() { // every horse and every thing on the course, named: the outline check
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6d9a8'); g.addColorStop(1, '#e8c286'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const all = D.HORSES.map(h => [Object.assign({ num: 1 }, h, D.ME), h.name + ' (yours)']).concat(D.RIVALS.map((r, i) => [Object.assign({ num: i + 2 }, r), r.name + ' · ' + r.style])).concat(D.MEETS.map(m => [Object.assign({ num: 6 }, m.champ), m.champ.name + ' · ' + m.id]));
  const cols = 5, cw = W / cols, rh = 132;
  all.forEach(([look, name], i) => { const x = (i % cols) * cw + cw / 2 + 20, y = 30 + Math.floor(i / cols) * rh + 104; c.fillStyle = 'rgba(60,40,20,0.18)'; c.beginPath(); c.ellipse(x - 40, y + 2, 50, 5, 0, 0, TAU); c.fill(); P.horse(c, look, x - 50, y, 0.4, (i * 0.17) % 1, { t: i }); txt(name, x - 40, y + 16, 12, INK, 'center', 800); });
  const py = H - 40, sp = (W - 40) / 7, items = [['bales', 'hay bales'], ['ditch', 'water ditch'], ['stream', 'stream'], ['wall', 'stone wall']];
  items.forEach(([k, n], i) => { const x = 30 + i * sp; P.jump(c, k, x, py - 8, 0.62, 130); txt(n, x + 55, py + 14, 12, INK, 'center', 800); });
  [['mud', 'mud'], ['sand', 'deep sand'], ['rocks', 'rocks']].forEach(([k, n], i) => { const x = 30 + (4 + i) * sp; P.patch(c, k, x, x + sp * 0.7, py - 12, 0.6, 0); txt(n, x + sp * 0.35, py + 14, 12, INK, 'center', 800); });
}
function draw(alpha = 1) {
  c.setTransform(RES, 0, 0, RES, 0, 0); zones = [];
  if (scene === 'title') drawMenu();
  else if (scene === 'play') render(alpha);
  else if (scene === 'pause') { render(alpha); drawPause(); }
  else if (scene === 'results') drawResults();
  else if (scene === 'figures') drawFigures();
  if (TURN && scene === 'title' && menuT < 4) { panel(W / 2 - 200, H / 2 - 30, 400, 60, 0.85); txt('Turn your phone sideways for a bigger race', W / 2, H / 2, 16, CREAM, 'center', 800); }
}

// ---------------- keys and touch ----------------
addEventListener('keydown', e => { audioInit(); if (!e.repeat) { hit.add(e.code); if (scene === 'play' && state && state.phase === 'run') { for (const k of ['urge', 'up', 'down', 'jump']) if (KEY[k].includes(e.code)) { act(k); hit.delete(e.code); } } }
  if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Backspace') e.preventDefault(); });
// a key in the race acts at once (not on the next step), so the beat is judged at the moment you tap
function toCanvas(e) { const b = cv.getBoundingClientRect(); if (TURN) return { x: (e.clientY - b.top) * W / b.height, y: (b.right - e.clientX) * H / b.width }; return { x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height }; }
let asked = false;
function goWide() { if (asked || !touchMode || scene !== 'play') return; asked = true; const lockIt = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p) p.catch(() => {}); } catch (e) { /* the turned picture still works */ } };
  try { const el = document.documentElement; if (document.fullscreenElement || !el.requestFullscreen) return lockIt(); el.requestFullscreen({ navigationUI: 'hide' }).then(lockIt, () => {}); } catch (e) { /* ignore */ } }
function padAt(p) { let best = null, bd = 1.25; for (const k in PADS) { const [x, y, r] = PADS[k], d = Math.hypot(p.x - x, p.y - y) / r; if (d < bd) { bd = d; best = k; } } return best; }
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); if (e.pointerType !== 'mouse' && !touchMode) { touchMode = true; fit(); } audioInit(); const p = toCanvas(e);
  for (let i = zones.length - 1; i >= 0; i--) { const z = zones[i]; if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) { z.fn(); return; } }
  if (scene === 'play' && touchMode) { const k = padAt(p); if (k) act(k); else act('urge'); }
});
addEventListener('pointerup', () => goWide());
cv.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (ac) ac.suspend(); } else if (ac) ac.resume(); });
addEventListener('resize', () => { fit(); if (MANUAL) draw(); });

// ---------------- the loop: a fixed step ----------------
let last = clock.now(), acc = 0, ALPHA = 1;
function tick() { const now = clock.now(); let dt = Math.min(now - last, 0.25); last = now; const near = Math.round(dt / STEP); if (!window.GAME_CLOCK && near > 0 && Math.abs(dt - near * STEP) < 0.0025) { dt = near * STEP; if (acc < 0.004 || acc > STEP - 0.001) acc = 0; } acc += dt; while (acc >= STEP - 1e-6) { update(STEP); acc = Math.max(0, acc - STEP); } ALPHA = clamp(acc / STEP, 0, 1); draw(ALPHA); }
function frame() { tick(); requestAnimationFrame(frame); }
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }
window.game = {
  get scene() { return scene; }, get state() { return state; }, get save() { return save; },
  press(code) { hit.add(code); if (scene === 'play' && state && state.phase === 'run') for (const k of ['urge', 'up', 'down', 'jump']) if (KEY[k].includes(code)) { act(k); hit.delete(code); } },
  hold(code, on) { if (on) this.press(code); },
  get events() { return events; },
  step(n = 1, drawIt = true, alpha = 1) { for (let i = 0; i < n; i++) update(STEP); if (drawIt) draw(alpha); },
  race(mi = 0) { startRace(mi); }, meet: i => { sel = i; },
};
fit();
const q = params.get('scene'), qm = Number(params.get('meet'));
if (params.has('meet') && qm >= 0 && qm < 8) sel = qm;
if (q === 'figures') scene = 'figures'; else if (q === 'play') startRace(sel); else scene = 'title';
if (q === 'play' && params.has('run')) { while (state.phase === 'gate') update(STEP); }
if (q === 'play' && params.has('at')) { const at = Number(params.get('at')) || 0; for (const h of state.S.horses) { h.x += at; h.px = h.x; h.v = 15; } } // a check's shortcut to a part of the course
if (MANUAL) draw(); else { requestAnimationFrame(frame); setInterval(timer, 50); }
})();
