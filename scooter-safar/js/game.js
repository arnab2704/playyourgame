// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do seasons that change the road's grip, and gap-squeezing that earns a boost, make each Indian place feel like a different ride?
// Date: 2026-12-15
// game.js: the road, the race, the screens. The road engine is Tuktuk Dash's, turned into a scooter's:
// grip that changes with the season, slick patches, gusts, speed breakers, and the Josh meter.
(() => {
'use strict';
let W = 960, H = 540, PORT = false, XS = 480, YS = 270, CY = 270, RES = 1; // set by fit(): XS and YS scale the road, CY is the eye line
const STEP = 1 / 60, FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const cv = document.getElementById('c'), c = cv.getContext('2d');
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => (window.CONFIG[k] && typeof window.CONFIG[k] === 'object') ? window.CONFIG[k].value : window.CONFIG[k] });
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const SEED = params.has('seed') ? Number(params.get('seed')) : window.CONFIG.seed;
let rng = mulberry32(SEED);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const PNT = window.PAINT;

// ---------------- input ----------------
const held = new Set(), pressed = new Set(), taps = new Set();
const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'horn', KeyH: 'horn', ShiftLeft: 'boost', ShiftRight: 'boost', KeyB: 'boost', Enter: 'enter', KeyP: 'pause', Escape: 'pause', KeyM: 'mute', KeyR: 'restart', KeyZ: 'zoomin', KeyX: 'zoomout', KeyL: 'detail', KeyF: 'mode', KeyQ: 'prevS', KeyE: 'nextS' };
addEventListener('keydown', e => { const k = KEYS[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) pressed.add(k); held.add(k); audioInit(); });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) held.delete(k); });
addEventListener('blur', () => held.clear());

// ---------------- audio ----------------
let ac = null, master = null, muted = false, engine = null, weatherN = null, noiseBuf = null;
function audioInit() {
  if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); } catch (e) { ac = null; return; }
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const x = noiseBuf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; // audio texture only
  setInterval(musicTick, 40);
}
const vol = () => muted ? 0 : tune.volume;
function tone(f, d, type = 'square', v = 0.1, f2 = null, delay = 0) {
  if (!ac || !vol()) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v * vol(), t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
}
function noise(d, v = 0.2, f = 800, type = 'lowpass', f2 = null) {
  if (!ac || !vol()) return; const t = ac.currentTime, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v * vol(), t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(g); g.connect(master); s.start(t, (t * 3.7) % 1.5); s.stop(t + d + 0.05);
}
const sfx = {
  horn: () => { tone(620, 0.12, 'square', 0.06, 600); tone(780, 0.12, 'square', 0.04, 760); tone(620, 0.2, 'square', 0.06, 590, 0.16); tone(780, 0.2, 'square', 0.04, 750, 0.16); }, // peep-peeep
  moo: () => tone(140, 0.7, 'sawtooth', 0.06, 95), grunt: () => { tone(170, 0.35, 'sawtooth', 0.06, 110); tone(120, 0.5, 'sawtooth', 0.05, 80, 0.3); },
  bump: () => { noise(0.18, 0.4, 500); tone(90, 0.15, 'sine', 0.2, 50); },
  fall: () => { noise(0.6, 0.4, 1600, 'bandpass', 300); tone(420, 0.5, 'triangle', 0.1, 90); },
  hop: () => { tone(180, 0.2, 'sine', 0.2, 420); noise(0.08, 0.25, 900); }, land: () => { noise(0.1, 0.3, 500); tone(80, 0.12, 'sine', 0.2, 50); },
  near: n => { const f = 660 * Math.pow(2, Math.min(n, 6) / 6); noise(0.16, 0.12, 1800, 'bandpass', 5000); tone(f, 0.12, 'triangle', 0.09); tone(f * 1.5, 0.16, 'triangle', 0.07, null, 0.06); },
  drink: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.12, 'triangle', 0.09, null, i * 0.06)),
  boost: () => { noise(0.5, 0.2, 500, 'bandpass', 3200); tone(160, 0.45, 'sawtooth', 0.06, 420); },
  splash: () => noise(0.3, 0.28, 2600, 'bandpass', 700), gust: () => noise(1.1, 0.25, 350, 'bandpass', 1400),
  beep: hi => tone(hi ? 880 : 440, hi ? 0.5 : 0.18, 'square', 0.08), lap: () => [660, 880].forEach((f, i) => tone(f, 0.15, 'square', 0.06, null, i * 0.12)),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'square', 0.06, null, i * 0.13)), lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, null, i * 0.18)), click: () => tone(1200, 0.03, 'square', 0.04),
};
function engineSet(on, sp = 0, boosting = false) { // a small two-stroke putter, higher than a tuktuk's
  if (!ac) return;
  if (on && !engine) { const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(); o2.start(); engine = { o, o2, g, f }; }
  if (!engine) return; const t = ac.currentTime;
  if (!on) { engine.g.gain.setTargetAtTime(0, t, 0.05); return; }
  const f = 46 + sp * 105 + (boosting ? 26 : 0); engine.o.frequency.setTargetAtTime(f, t, 0.05); engine.o2.frequency.setTargetAtTime(f * 2.02, t, 0.05); engine.f.frequency.setTargetAtTime(380 + sp * 1100, t, 0.05); engine.g.gain.setTargetAtTime(0.034 * vol(), t, 0.05);
}
function weatherSet() { // rain or wind under the race
  if (!ac) return; const on = scene === 'race' && SN, kind = on ? SN.weather : null, v = kind === 'rain' ? 0.5 : kind === 'snow' ? 0.22 : on && SN.gust ? 0.14 : 0;
  if (!weatherN && v) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); weatherN = { f, g }; }
  if (!weatherN) return; weatherN.f.type = kind === 'rain' ? 'highpass' : 'bandpass'; weatherN.f.frequency.setTargetAtTime(kind === 'rain' ? 2400 : 420 + Math.sin(ac.currentTime * 0.6) * 160, ac.currentTime, 0.3); weatherN.g.gain.setTargetAtTime(v * 0.3 * tune.weather_volume * vol(), ac.currentTime, 0.4);
}
// music: a travelling tune made in code (harmonium lead, bass, strummed chords, dholak); each place plays it in its own key
const music = { on: false, next: 0, step: 0 };
const MEL = [[0, 1], [4, 1], [7, 2], [9, 1], [7, 1], [4, 2], [5, 1], [7, 1], [9, 2], [12, 1], [9, 1], [7, 2], [4, 1], [5, 1], [7, 1], [4, 1], [2, 2], [4, 1], [2, 1], [0, 1], [2, 1], [4, 1], [2, 1], [-1, 2], [0, 2],
  [12, 2], [11, 1], [9, 1], [7, 2], [9, 1], [11, 1], [12, 1], [14, 1], [12, 1], [9, 1], [7, 3], [null, 1], [5, 1], [9, 1], [7, 1], [5, 1], [4, 1], [7, 1], [5, 1], [4, 1], [2, 1], [4, 1], [2, 1], [-1, 1], [0, 3], [null, 1]];
const MEL_AT = {}; let MEL_LEN = 0; for (const [n, l] of MEL) { if (n !== null) MEL_AT[MEL_LEN] = [n, l]; MEL_LEN += l; }
const CHORD = [0, 5, 7, 0, 5, 9, 7, 0], mVol = () => muted ? 0 : tune.volume * tune.music_volume;
function voice(type, f, t, d, v, o = {}) {
  const osc = ac.createOscillator(), g = ac.createGain(); osc.type = type; osc.frequency.setValueAtTime(f, t); if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + d); let out = osc;
  if (o.filter) { const fl = ac.createBiquadFilter(); fl.type = o.filter[0]; fl.frequency.value = o.filter[1]; osc.connect(fl); out = fl; }
  if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5; lg.gain.value = f * o.vib; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + d + 0.05); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.att || 0.01)); g.gain.setValueAtTime(v, t + Math.max(d * 0.55, (o.att || 0.01) + 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); out.connect(g); g.connect(master); osc.start(t); osc.stop(t + d + 0.05);
}
function hit(t, d, v, type, f, q = 1) { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(g); g.connect(master); s.start(t, (t * 7.3) % 1.8, d + 0.02); }
function playStep(k, t, e) {
  const v = mVol(); if (!v) return; const root = 293.66 * Math.pow(2, (scene === 'race' && PL ? PL.root : 0) / 12), hz = n => root * Math.pow(2, n / 12), i = k % 8, bar = Math.floor(k / 8) % 8, m = MEL_AT[k % MEL_LEN], ch = CHORD[bar];
  if (m) { const d = m[1] * e; voice('sawtooth', hz(m[0]), t, d * 0.96, 0.034 * v, { filter: ['lowpass', 1900], vib: 0.006, att: 0.03 }); voice('square', hz(m[0]) * 2, t, d * 0.9, 0.012 * v, { filter: ['lowpass', 2400], att: 0.03 }); }
  if (i === 0 || i === 3 || i === 6) voice('triangle', hz(ch + (i === 3 ? 7 : 0)) / 4, t, e * 1.5, 0.2 * v);
  if (i === 2 || i === 5 || i === 7) [0, 4, 7].forEach((n, q) => voice('triangle', hz(ch + (ch === 9 && n === 4 ? 3 : n)), t + q * 0.012, e * 0.8, 0.034 * v));
  if (i === 0 || i === 3 || i === 4) voice('sine', i === 4 ? 105 : 145, t, 0.2, 0.4 * v, { f2: 60 }); if (i === 2 || i === 5 || i === 6 || (bar === 7 && i > 3)) hit(t, 0.07, 0.2 * v, 'bandpass', 1900, 2); hit(t, 0.025, (i % 2 ? 0.07 : 0.035) * v, 'highpass', 7500);
}
function musicTick() {
  if (!ac || !music.on) return; const fast = scene === 'race' && state && state.lap === tune.laps && state.countdown <= 0, e = 60 / (tune.music_bpm * (fast ? tune.music_final_lap_speedup : 1)) / 2;
  if (music.next < ac.currentTime - 0.1) music.next = ac.currentTime + 0.05; while (music.next < ac.currentTime + 0.15) { playStep(music.step, music.next, e); music.next += e; music.step++; }
}
function musicSet(on, restart = false) { if (!ac) return; if (on && (!music.on || restart)) { music.on = true; music.step = 0; music.next = ac.currentTime + 0.08; } else if (!on) music.on = false; }

// ---------------- sprites: w is the width in world units, ar is height / width ----------------
function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function txt(t, x, y, size, col, align = 'center', weight = 700) { c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(t, x, y); }
let vt = 0;
const SPR = {
  scooty: { w: 340, ar: 1.95, draw: (x, y, w, s) => PNT.scooty(c, x, y, w, s, vt) },
  auto: { w: 560, ar: 1.12, draw: (x, y, w, s) => PNT.tuktuk(c, x, y, w, { color: s.k > 3 ? '#2a9a5a' : '#f2d000', top: s.k > 3 ? '#f2d000' : '#151515', plate: s.plate, spin: (s.z || 0) / 300 }, vt) },
  bus: { w: 1050, ar: 1.2, draw: (x, y, w, s) => PNT.bus(c, x, y, w, s) }, truck: { w: 1050, ar: 1.15, draw: (x, y, w, s) => PNT.truck(c, x, y, w, s) },
  taxi: { w: 760, ar: 0.72, draw: (x, y, w) => { const t = PL && PL.taxi || ['#f4efe4', '#f2c20d']; PNT.car(c, x, y, w, t[0], t[1]); } }, car: { w: 760, ar: 0.72, draw: (x, y, w, s) => PNT.car(c, x, y, w, s.color || '#e6e6e6', null) }, jeep: { w: 800, ar: 0.84, draw: (x, y, w) => PNT.jeep(c, x, y, w) },
  scooter: { w: 300, ar: 2.0, draw: (x, y, w, s) => PNT.scooter(c, x, y, w, s, vt) }, cycle: { w: 240, ar: 2.3, draw: (x, y, w, s) => PNT.cycle(c, x, y, w, s, vt) }, bike: { w: 340, ar: 2.1, draw: (x, y, w, s) => PNT.bike(c, x, y, w, s, vt) },
  rickshaw: { w: 600, ar: 1.7, draw: (x, y, w, s) => PNT.rickshaw(c, x, y, w, s, vt) }, cart: { w: 700, ar: 1.2, draw: (x, y, w) => PNT.cart(c, x, y, w) }, tractor: { w: 700, ar: 1.15, draw: (x, y, w) => PNT.tractor(c, x, y, w) },
  cow: { w: 620, ar: 0.7, draw: (x, y, w, s) => PNT.cow(c, x, y, w, s, vt) }, camel: { w: 800, ar: 1.15, draw: (x, y, w, s) => PNT.camel(c, x, y, w, s, vt) }, yak: { w: 680, ar: 0.85, draw: (x, y, w, s) => PNT.yak(c, x, y, w, s, vt) },
  goat: { w: 300, ar: 0.9, draw: (x, y, w, s) => PNT.goat(c, x, y, w, s, vt) }, ped: { w: 220, ar: 2.9, draw: (x, y, w, s) => PNT.ped(c, x, y, w, s, vt) }, drink: { w: 230, ar: 1.6, draw: (x, y, w, s) => PNT.drink(c, x, y, w, s, vt) },
};
for (const k in PNT.SIZES) SPR[k] = { w: PNT.SIZES[k][0], ar: PNT.SIZES[k][1], draw: (x, y, w, s) => PNT.scenery(c, k, x, y, w, s, rid, vt, LITE) };
const LITE_KEY = 'scootersafar.detail';
let LITE = (() => { if (params.get('lite') === '1') return true; if (params.get('lite') === '0') return false; try { const v = localStorage.getItem(LITE_KEY); if (v) return v === 'low'; } catch (e) { /* no storage */ } return matchMedia('(pointer: coarse)').matches && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4); })();
PNT.setLite(LITE);
function setLite(v, auto) { LITE = v; PNT.setLite(v); if (!auto) try { localStorage.setItem(LITE_KEY, v ? 'low' : 'high'); } catch (e) { /* ignore */ } paintKey = null; fit(); if (state) say('Detail: ' + (v ? 'Low' : 'High'), 1); }

// ---------------- track ----------------
const SEG = 200, CAM_H = 1000, DRAW = 220, RUMBLE = 3, DEPTH = 1 / Math.tan(50 * Math.PI / 180), PLAYER_Z = CAM_H * DEPTH * 1.8;
let segments = [], trackLength = 0, PL = PLACES[0], SN = seasonAt(PLACES[0], 'sard'), rid = 'goa:sard', COL = null, GRIP = 1;
const easeIn = (a, b, p) => a + (b - a) * p * p, easeInOut = (a, b, p) => a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + 0.5);
const lastY = () => segments.length ? segments[segments.length - 1].p2.world.y : 0;
function addSegment(curve, y) { const n = segments.length; segments.push({ index: n, p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} }, p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} }, curve, sprites: [], cars: [], dark: Math.floor(n / RUMBLE) % 2 }); }
function addRoad(enter, hold, leave, curve, y) {
  const sy = lastY(), ey = sy + y * SEG, total = enter + hold + leave;
  for (let n = 0; n < enter; n++) addSegment(easeIn(0, curve, n / enter), easeInOut(sy, ey, n / total)); for (let n = 0; n < hold; n++) addSegment(curve, easeInOut(sy, ey, (enter + n) / total)); for (let n = 0; n < leave; n++) addSegment(easeInOut(curve, 0, n / leave), easeInOut(sy, ey, (enter + hold + n) / total));
}
const pick = a => a ? a[Math.floor(rng() * a.length)] : undefined;
const SCOLORS = { tower: ['#9a8f86', '#a7a09a', '#8a95a3', '#b3a48f'], tower2: ['#c79a6a', '#d8b48a', '#e1c9a0'], billboard: ['#ffcf33', '#ff8a3a', '#62c3ef'], shop: ['#e9a96a', '#f2d17a', '#9fd0c8', '#e8a0a8'], shop2: ['#e9a96a', '#f2d17a', '#9fd0c8', '#e8a0a8'] };
const BILL = ['CHAI EXPRESS', 'MANGO FIZZ', 'SPEEDY TYRES', 'TIFFIN TIME'];
const seaOn = side => PL.sea === 2 || PL.sea === side;
function laneOffset(i) { const n = PL.lanes; return n === 1 ? 0 : -1 + (2 * i + 1) / n; }
function buildTrack() {
  segments = []; rng = mulberry32(SEED + PID[PL.id] * 101 + 7); for (const p of PL.track) addRoad(...p); const close = -lastY() / SEG; if (Math.abs(close) > 0.5) addRoad(30, 20, 30, 0, close); addRoad(20, 20, 20, 0, 0); trackLength = segments.length * SEG;
  for (let i = 6; i < segments.length; i += PL.gap) for (const side of [-1, 1]) {
    if (seaOn(side) || rng() < 0.16) continue; const type = pick(PL.scenery), sp = SPR[type];
    segments[i].sprites.push({ type, offset: side * (1.16 + (sp.w / PL.roadWidth) * 0.5 + rng() * (type === 'tower' ? 1.2 : 0.5)), k: Math.floor(rng() * 100), color: pick(SCOLORS[type]), text: type === 'milestone' ? PL.name.slice(0, 6).toUpperCase() + ' ' + (2 + Math.floor(rng() * 40)) : pick(BILL) });
  }
  segments[2].sprites.push({ type: 'start', offset: 0 });
  // what the season leaves on the road
  if (SN.patch && SN.patchRate) for (let i = 60; i < segments.length - 30; i += Math.round(tune.patch_gap / SN.patchRate * (0.6 + rng() * 0.8))) { const len = 5 + Math.floor(rng() * 6), w = 0.3 + rng() * 0.3, x = (rng() * 2 - 1) * (1 - w) * 0.9; for (let k = 0; k < len; k++) segments[i + k].patch = { x, w: w * Math.sin((k + 0.7) / (len + 0.4) * Math.PI), id: i, len, k }; }
  // speed breakers, on straight road only
  for (let b = 0, tries = 0; b < PL.breakers && tries < 80; tries++) { const i = 80 + Math.floor(rng() * (segments.length - 120)); let ok = true; for (let k = -12; k < 13; k++) if (Math.abs(segments[i + k].curve) > 1 || segments[i + k].breaker || segments[i + k].patch) ok = false; if (!ok) continue; segments[i].breaker = segments[i + 1].breaker = true; b++; }
  // drinks by the racing line
  for (let d = 0; d < tune.drinks_per_lap; d++) { const i = Math.floor(70 + (d + 0.2 + rng() * 0.6) * (segments.length - 100) / tune.drinks_per_lap); if (segments[i]) segments[i].item = { kind: PL.drink, x: (rng() * 2 - 1) * 0.7, got: 0, k: d }; }
  PNT.decorate(segments, rid); PNT.warm(segments, rid);
}
const findSegment = z => segments[Math.floor(z / SEG) % segments.length], increase = (s, inc, max) => { let r = (s + inc) % max; if (r < 0) r += max; return r; };
function setColours() {
  const L = PNT.look(rid), wet = SN.weather === 'rain', road = SN.snow ? PNT.mix(PL.road, '#dfe7f0', 0.5) : wet ? PNT.mix(PL.road, '#2e3844', 0.35) : PL.road;
  COL = { grass: [L.ground, L.groundDk], road: [road, PNT.mix(road, '#1c1220', 0.05)], rumble: PL.rumble, lane: PL.lane, fog: L.fog, dens: SN.dens, water: L.water, shore: PL.lake ? PNT.mix(L.ground, '#6a5a44', 0.2) : SN.snow ? '#eef2f6' : '#ecd9a8', L };
}

// ---------------- the race ----------------
let state = null, scene = 'menu', sel = 0, mode = 0, freeS = 2, pauseSel = 0, careerLvl = null, raceArgs = null;
const SAVE_KEY = 'scootersafar.v1', save = { stars: [], best: {} };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && Array.isArray(s.stars)) { save.stars = s.stars.slice(0, PLACES.length); save.best = s.best || {}; } } catch (e) { /* no storage: progress lasts this visit */ }
const writeSave = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } };
const unlocked = () => { let n = 0; while (n < PLACES.length - 1 && save.stars[n] > 0) n++; return n; }; // index of the furthest open stop
sel = unlocked();
const ZOOMS = ['Close', 'Normal', 'Far', 'High'];
let zoomIdx = clamp(Math.round(tune.camera_zoom), 0, 3), zoomCur = zoomIdx;
const camDist = () => 1 + (zoomCur - 1) * tune.cam_dist_step, camHeight = () => Math.max(0.8, 1 + (zoomCur - 1) * tune.cam_height_step);
const HERO = { color: '#e8552e', top: '#fbeed2', shirt: '#2f8f9a', helmet: '#f2b81e', scarf: '#e0457a', bag: '#8a4a2a', load: 'bag', plate: 'SS 01', leg: '#3a4a6a', k: 1 };
const RIDERS = [
  { name: 'Bittu', color: '#3a8a5a', top: '#f6ecd6', shirt: '#e8c24a', helmet: '#3a5ac8', load: 'tiffin', plate: 'BT 07', scarf: '#e8622a', rivalCoat: '#4a8ac8' },
  { name: 'Zoya', color: '#d6409a', top: '#fbe0ec', shirt: '#7a4ab0', helmet: '#f6ecd6', load: 'guitar', plate: 'ZY 21', scarf: '#f2c20d', rivalCoat: '#9a5ac0' },
  { name: 'Appu', color: '#2f6cc4', top: '#f2f2f2', shirt: '#d8452f', helmet: '#2a2a30', load: 'parcel', plate: 'AP 44', scarf: '#2fa39a', rivalCoat: '#d85a3a' },
  { name: 'Pema', color: '#8ac0c8', top: '#8a3a34', shirt: '#b03a3a', helmet: '#d8402e', load: 'flowers', plate: 'PM 88', scarf: '#f2a20d', rivalCoat: '#3a9a7a' },
  { name: 'Jojo & Nani', color: '#f2c20d', top: '#2a6a4a', shirt: '#f2f2f2', helmet: '#2a8a5a', load: 'pillion', plate: 'JN 60', scarf: '#8a3a8a', rivalCoat: '#e87ab0' },
];
function addCar(car) { car.seg = findSegment(car.z); car.seg.cars.push(car); state.cars.push(car); }
function newRace(pid, sid, lvl = null) {
  PL = PLACES[PID[pid]]; SN = seasonAt(PL, sid); rid = pid + ':' + sid; careerLvl = lvl; raceArgs = [pid, sid, lvl]; GRIP = typeof SN.grip === 'string' ? tune[SN.grip] : SN.grip; setColours(); buildTrack();
  const u = lvl === null ? tune.free_level : lvl / (PLACES.length - 1), pace = lerp(tune.rival_pace_start, tune.rival_pace_end, u), amount = lerp(tune.traffic_start, tune.traffic_end, u);
  state = { upT: -9, t: 0, position: 0, playerX: 0, vx: 0, speed: 0, wobble: 0, dir: 1, down: 0, hop: 0, josh: 0.3, boosting: false, lap: 1, lapStart: 0, lapTimes: [], raceTime: 0, countdown: 3.5, hornCd: 0, honks: 0, falls: 0, bumps: 0, passes: 0, combo: 0, comboT: 0, slip: 0, shake: 0, gustT: tune.gust_every * 0.7, gust: null, cars: [], rivals: [], finished: false, finishOrder: [], msg: '', msgT: 0, skyOff: 0, hillOff: 0, treeOff: 0, steer: 0, lastZ: 0, grace: 0 };
  RIDERS.forEach((rv, i) => { const off = (i % 2 ? 0.42 : -0.42) * (PL.lanes === 1 ? 0.8 : 1), r = Object.assign({}, rv, { rival: true, type: 'scooty', season: sid, k: i * 1.7, z: (5 + i * 3.4) * SEG + PLAYER_Z, offset: off, targetOffset: off, speed: 0, skill: pace * (1 - tune.rival_spread / 2 + tune.rival_spread * i / (RIDERS.length - 1)) * (1 - (1 - GRIP) * 0.1), lap: 1, done: false, time: 0, w: 300 }); addCar(r); state.rivals.push(r); });
  const minZ = 45 * SEG;
  for (const [type, n] of PL.traffic) for (let i = 0; i < Math.round(n * amount); i++) {
    const kerb = type === 'cycle' || type === 'rickshaw', lane = kerb ? (PL.lanes === 1 ? -0.55 : -0.75) + (rng() - 0.5) * 0.1 : laneOffset(Math.floor(rng() * PL.lanes)) + (PL.lanes === 1 ? (rng() < 0.5 ? -0.35 : 0.35) : 0);
    const sp = type === 'bus' || type === 'truck' ? 0.24 + rng() * 0.15 : type === 'cart' || type === 'tractor' || type === 'rickshaw' ? 0.11 + rng() * 0.08 : type === 'cycle' ? 0.09 + rng() * 0.06 : type === 'bike' ? 0.4 + rng() * 0.2 : 0.27 + rng() * 0.22;
    addCar({ type, z: minZ + rng() * (trackLength - minZ - 20 * SEG), offset: lane, targetOffset: lane, speed: tune.max_speed * sp, w: SPR[type].w, k: rng() * 6, weave: type === 'bike' ? rng() * tune.bike_weave : null, pillion: type === 'bike' && rng() < 0.4 ? pick(['#e86aa0', '#f2c20d', '#1e8a5a']) : null, dupatta: rng() < 0.5 ? pick(['#e86aa0', '#f2c20d', '#9a2a8a']) : null, load: type === 'cycle' ? pick(['can', 'bag', null]) : null, leg: pick(['#3b3b5a', '#f2f2f2', '#6a4a2a']), plate: pick(['AB 12', 'CD 40', 'KL 07', 'SR 77']), color: pick(['#e6e6e6', '#c8322a', '#2b6cc4', '#3a3a3a', '#d8b48a', '#1e8a5a']), shirt: pick(['#f2f2f2', '#d8452f', '#2b6cc4', '#f2c20d']), helmet: pick(['#333', '#c8322a', '#2b6cc4']), route: pick(['45 STATION', '12 MARKET', '7 COLLEGE', '221 FORT']) });
  }
  for (const [type, n] of PL.peds) for (let i = 0; i < Math.round(n * amount); i++) {
    const side = rng() < 0.5 ? -1 : 1, crossing = type === 'ped' && rng() < 0.45;
    addCar({ type, obstacle: true, crossing, z: minZ + rng() * (trackLength - minZ - 10 * SEG), offset: crossing ? side * 1.25 : side * (0.72 + rng() * 0.5), targetOffset: crossing ? -side * 1.25 : null, speed: 0, w: SPR[type].w, face: side, shirt: pick(['#d8452f', '#2b6cc4', '#f2c20d', '#1e8a5a', '#e86aa0', '#f2f2f2']), leg: pick(['#3b3b5a', '#f2f2f2', '#6a4a2a']), dupatta: rng() < 0.4 ? pick(['#e86aa0', '#f2c20d', '#9a2a8a']) : null, color: pick(['#3a2e28', '#f2efe6', '#8a6a4a']), walk: 0.3 + rng() * 0.2 });
  }
  const used = []; for (const [type, n] of PL.animals) for (let i = 0; i < Math.round(n * amount); i++) { let z, tries = 0; do z = 60 * SEG + rng() * (trackLength - 80 * SEG); while (used.some(o => Math.abs(o - z) < 18 * SEG) && ++tries < 20); used.push(z); addCar({ type, obstacle: true, beast: true, z, offset: (rng() * 2 - 1) * 0.8, speed: 0, w: SPR[type].w, k: i, face: rng() < 0.5 ? -1 : 1 }); }
  scene = 'race'; held.delete('enter'); engineSet(true, 0); musicSet(true, true);
}
const startStop = i => newRace(PLACES[i].id, PLACES[i].home, i), restartRace = () => newRace(...raceArgs);
const overlap = (x1, w1, x2, w2, pct = 1) => Math.abs(x1 - x2) < (w1 + w2) / 2 * pct;
function say(m, t = 1.8) { state.msg = m; state.msgT = t; }

function update(dt) {
  if (pressed.has('mute')) muted = !muted; if (pressed.has('detail')) setLite(!LITE); if (pressed.has('zoomin') || pressed.has('zoomout')) setZoom(zoomIdx + (pressed.has('zoomout') ? 1 : -1));
  zoomCur += (zoomIdx - zoomCur) * Math.min(1, dt * 6); musicSet(scene === 'menu' || scene === 'race'); weatherSet();
  if (scene === 'menu') updateMenu();
  else if (scene === 'pause') { if (pressed.has('up')) { pauseSel = (pauseSel + 2) % 3; sfx.click(); } if (pressed.has('down')) { pauseSel = (pauseSel + 1) % 3; sfx.click(); } if (pressed.has('pause')) scene = 'race'; else if (pressed.has('restart')) restartRace(); else if (pressed.has('enter') || pressed.has('horn')) pauseAction(pauseSel); }
  else if (scene === 'results') { state.anim += dt; if (pressed.has('enter')) { if (state.nextLvl != null) startStop(state.nextLvl); else restartRace(); } else if (pressed.has('restart')) restartRace(); else if (pressed.has('pause')) toMenu(); }
  else if (scene === 'race') { if (pressed.has('restart')) restartRace(); else if (pressed.has('pause')) pauseRace(); else updateRace(dt); }
  pressed.clear(); for (const k of taps) held.delete(k); taps.clear();
}
function setZoom(z) { z = clamp(z, 0, 3); if (z === zoomIdx) return; zoomIdx = z; sfx.click(); if (state && scene === 'race') say('Camera: ' + ZOOMS[z], 1); }
function pauseRace() { if (scene !== 'race') return; scene = 'pause'; pauseSel = 0; engineSet(false); }
function toMenu() { scene = 'menu'; engineSet(false); if (careerLvl !== null) { mode = 0; sel = state && state.nextLvl != null ? state.nextLvl : careerLvl; } }
function pauseAction(i) { if (i === 0) scene = 'race'; else if (i === 1) restartRace(); else toMenu(); }
const cols = () => PORT ? 3 : 6, openStop = i => mode === 1 || i <= unlocked();
function ride() { if (!openStop(sel)) { sfx.click(); return; } if (mode === 0) startStop(sel); else newRace(PLACES[sel].id, SEASON_IDS[freeS]); }
function setMode(m) { if (mode !== m) { mode = m; sfx.click(); if (m === 1) freeS = SEASON_IDS.indexOf(PLACES[sel].home); else sel = Math.min(sel, unlocked()); } }
function updateMenu() {
  const n = PLACES.length, d = pressed.has('left') ? -1 : pressed.has('right') ? 1 : pressed.has('up') ? -cols() : pressed.has('down') ? cols() : 0;
  if (d) { const k = cols(), row = Math.floor(sel / k), col = row % 2 ? k - 1 - sel % k : sel % k, rows = n / k; let r = row, q = col; if (Math.abs(d) > 1) r = (row + Math.sign(d) + rows) % rows; else { q += d; if (q < 0 || q >= k) { sel = (sel + (row % 2 ? -d : d) + n) % n; q = -1; } } if (q >= 0) sel = r * k + (r % 2 ? k - 1 - q : q); sfx.click(); } // the stops wind back and forth, so move by what is on screen
  if (pressed.has('mode')) setMode(1 - mode);
  const q = pressed.has('prevS') ? -1 : pressed.has('nextS') ? 1 : 0; if (q) { if (mode === 0) setMode(1); freeS = (freeS + q + 5) % 5; sfx.click(); }
  if (pressed.has('enter') || pressed.has('horn')) ride();
}
function updateRace(dt) {
  const s = state, max = tune.max_speed; s.t += dt; if (s.msgT > 0) s.msgT -= dt; if (s.shake > 0) s.shake -= dt;
  if (s.countdown > 0) { s.steer = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0); s.rev = held.has('up'); const a = Math.ceil(s.countdown - 0.5); s.countdown -= dt; const b = Math.ceil(s.countdown - 0.5); if (b !== a) sfx.beep(b <= 0); engineSet(true, held.has('up') ? 0.5 : 0.05); if (s.countdown <= 0) say(firstHint(), 3.2); return; }
  s.raceTime += dt; const pSeg = findSegment(s.position + PLAYER_Z), sp = s.speed / max, steerIn = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0); s.steer = steerIn;
  // grip: the season's, and much less on a slick patch
  const pa = pSeg.patch, on = pa && s.hop <= 0 && Math.abs(s.playerX - pa.x) < pa.w + 0.04, grip = GRIP * (on ? tune.grip_patch : 1);
  if (on && s.patchId !== pa.id + s.lap * 1e5) { s.patchId = pa.id + s.lap * 1e5; if (sp > 0.25) { if (SN.patch === 'puddle') sfx.splash(); else noise(0.25, 0.14, 1200, 'bandpass'); s.patchFx = true; if (s.msgT <= 0 && !s.toldPatch) { s.toldPatch = true; say({ puddle: 'Puddle! Hold the bars straight.', ice: 'Ice! Hold the bars straight.', leaves: 'Slippery leaves! Hold straight.', sand: 'Sand! Hold the bars straight.', gravel: 'Loose gravel! Hold straight.' }[SN.patch]); } } }
  s.onPatch = on; s.position = increase(s.position, dt * s.speed, trackLength);
  const canBoost = held.has('boost') && s.josh > 0.001 && s.down <= 0 && (s.boosting || s.josh > 0.12);
  if (canBoost && !s.boosting) sfx.boost(); s.boosting = canBoost; if (s.boosting) s.josh = Math.max(0, s.josh - tune.josh_drain * dt);
  if (s.down > 0) { s.down -= dt; s.speed = Math.max(0, s.speed - max * 1.8 * dt); s.vx = 0; if (s.down <= 0) { s.wobble = 0; s.grace = 1; s.upT = s.t; } }
  else {
    if (s.hop > 0) { s.hop -= dt; if (s.hop <= 0) sfx.land(); }
    const want = steerIn * tune.steer * Math.max(sp, 0.4); if (s.hop <= 0) s.vx += (want - s.vx) * Math.min(1, tune.steer_response * grip * dt);
    s.playerX += s.vx * dt - dt * tune.steer * sp * sp * pSeg.curve * tune.centrifugal;
    if (held.has('up') || s.boosting) s.speed += max * tune.accel * (s.boosting ? tune.boost_accel : 1) * (s.t - s.upT < 1 ? tune.fall_pickup : 1) * dt; else if (held.has('down')) s.speed -= max * tune.brake * (0.4 + 0.6 * grip) * dt; else s.speed -= max * tune.coast * dt;
    s.braking = held.has('down') && !held.has('up'); s.speed -= (pSeg.p2.world.y - pSeg.p1.world.y) / SEG * tune.hill_drag * max * 0.25 * dt;
    if (on && (SN.patch === 'sand' || SN.patch === 'gravel') && sp > 0.35) s.speed -= max * tune.sand_drag * dt;
    const over = clamp((sp - tune.wobble_start) / (1 - tune.wobble_start), 0, 1.4); let dw = -tune.wobble_fall;
    if (steerIn && over > 0) { dw = tune.wobble_rise * over / Math.sqrt(GRIP); s.dir = steerIn; } if (on && sp > 0.35) dw = steerIn ? Math.max(0, dw) + tune.wobble_patch * sp : 0.15;
    s.wobble = clamp(s.wobble + dw * dt, 0, 1.2);
    if (pSeg.breaker && s.hop <= 0 && s.breakSeg !== pSeg.index - 1) { s.breakSeg = pSeg.index; if (sp > tune.breaker_speed) { s.hop = tune.hop_time; s.wobble += tune.breaker_wobble; sfx.hop(); s.shake = 0.15; if (!s.toldBump) { s.toldBump = true; say('Speed breaker! Slow down or fly.'); } } }
    updateGust(dt);
    if (s.wobble >= 1) { s.down = tune.fall_time; s.falls++; s.wobble = 0; s.josh *= 0.5; s.speed *= 0.3; s.shake = 0.5; s.hop = 0; s.combo = 0; say('Slipped! Ease off the bars when it wobbles.'); sfx.fall(); }
  }
  if (Math.abs(s.playerX) > 1.03 && s.speed > max * tune.offroad_limit) s.speed -= max * 1.2 * dt; const lim = side => seaOn(side) ? 1.3 : 2; s.playerX = clamp(s.playerX, -lim(-1), lim(1));
  s.slip = Math.max(0, s.slip - dt); if (slipCheck()) s.slip = 0.5; const cap = max * (1 + (s.slip > 0 ? tune.slip_bonus : 0) + (s.boosting ? tune.boost_speed : 0)); if (s.speed > cap) s.speed = Math.max(cap, s.speed - max * 0.5 * dt); s.speed = Math.max(0, s.speed);
  s.hornCd -= dt; if (pressed.has('horn') && s.hornCd <= 0) honk(); s.grace = Math.max(0, s.grace - dt); s.comboT -= dt; if (s.comboT <= 0) s.combo = 0;
  const it = pSeg.item; if (it && it.got !== s.lap && Math.abs(it.x - s.playerX) < 0.26) { it.got = s.lap; s.josh = Math.min(1, s.josh + tune.josh_drink); sfx.drink(); pop({ nariyal: 'Nariyal pani!', chai: 'Garam chai!', nimbu: 'Nimbu pani!', lassi: 'Lassi!', kahwa: 'Kahwa!' }[it.kind]); s.drinkFx = true; }
  // touching traffic, riders or animals
  const pW = 260 / PL.roadWidth;
  if (s.down <= 0) hits: for (let n = 0; n < 2; n++) for (const car of segments[(pSeg.index + n) % segments.length].cars) {
    const cw = car.w / PL.roadWidth * (car.obstacle ? 0.78 : 0.92); if ((s.grace > 0 && (car.obstacle || s.grace > 0.5)) || (car === s.hitCar && s.t - s.lastHit < tune.bump_grace)) continue;
    if (s.speed > car.speed && overlap(s.playerX, pW, car.offset, cw, 0.84)) {
      if (car.obstacle) { s.speed = Math.min(s.speed, max * 0.15); s.playerX += (s.playerX >= car.offset ? 1 : -1) * 0.14; s.grace = 0.5; if (car.beast) (car.type === 'cow' ? sfx.moo : sfx.grunt)(); else { car.targetOffset = car.offset < s.playerX ? -1.35 : 1.35; car.crossing = true; car.walk = 1.4; } }
      else { s.speed = Math.max(car.speed * 0.8, s.speed * 0.5); let side = s.playerX >= car.offset ? 1 : -1; if (car.offset * side > 0.45) side = -side; s.playerX += side * tune.bump_nudge; s.vx = side * tune.bump_slide; } // a nudge toward the open side, so you are never stuck behind it
      s.position = increase(car.z, -PLAYER_Z - SEG * 0.6, trackLength); s.bumps++; s.combo = 0; s.wobble = Math.min(0.9, s.wobble + 0.25); s.shake = 0.25; s.lastHit = s.t; s.hitCar = car; sfx.bump(); break hits;
    }
  }
  updateCars(dt);
  const pz = increase(s.position, PLAYER_Z, trackLength);
  if (pz < s.lastZ - trackLength / 2) { s.lapTimes.push(s.raceTime - s.lapStart); s.lapStart = s.raceTime; if (s.lap >= tune.laps) { s.finished = true; s.finishOrder.push('You'); finishRace(); return; } s.lap++; say(s.lap === tune.laps ? 'Final lap!' : 'Lap ' + s.lap); sfx.lap(); }
  s.lastZ = pz; const seg = findSegment(s.position + PLAYER_Z); for (const [k, v] of [['skyOff', 0.001], ['hillOff', 0.002], ['treeOff', 0.003]]) s[k] = (s[k] + v * seg.curve * sp + 1) % 1;
  engineSet(true, Math.min(1.2, sp), s.boosting);
}
const firstHint = () => careerLvl === 0 || careerLvl === null ? 'Squeeze past traffic to fill Josh, then ' + (touchMode ? 'hold JOSH' : 'hold Shift') : { rain: 'Wet road: steer early, brake early', snow: 'Snow: gentle on the bars', dust: 'Watch for the loo gusts', leaf: 'Leaf piles are slippery', petal: 'Narrow road: find the gaps', mote: SN.foggy ? 'Thick fog: watch for tail lights' : 'Squeeze past traffic for Josh' }[SN.weather] || 'Ride well!';
function pop(t) { state.pops = (state.pops || []).filter(p => p.t < 0.9).slice(-2); state.pops.push({ s: t, t: 0 }); }
function updateGust(dt) { // a warning, then a push from one side
  const s = state; if (!SN.gust) return;
  if (!s.gust) { s.gustT -= dt; if (s.gustT <= 0) { s.gust = { t: 0, dir: rng() < 0.5 ? -1 : 1 }; s.gustT = tune.gust_every * (0.7 + rng() * 0.6); sfx.gust(); } return; }
  const g = s.gust; g.t += dt; const k = (g.t - tune.gust_warn) / tune.gust_time; if (k > 0 && k < 1 && s.hop <= 0) { s.playerX += g.dir * tune.gust_push * Math.sin(k * Math.PI) * dt; } if (k >= 1) s.gust = null;
}
function slipCheck() { const s = state, base = findSegment(s.position + PLAYER_Z).index; if (s.speed < tune.max_speed * 0.4) return false; for (let n = 1; n < 13; n++) for (const car of segments[(base + n) % segments.length].cars) if ((car.type === 'bus' || car.type === 'truck') && Math.abs(car.offset - s.playerX) < 0.3) return true; return false; }
function honk() {
  const s = state, base = findSegment(s.position + PLAYER_Z).index; s.hornCd = tune.horn_cooldown; s.honks++; sfx.horn(); let beast = null;
  for (let n = 1; n < tune.horn_range; n++) for (const car of segments[(base + n) % segments.length].cars) {
    if (car.rival) continue; const d = Math.abs(car.offset - s.playerX); if (car.beast) { if (d < 0.6) beast = car.type; continue; }
    if (car.obstacle) { if (d < 0.7) { car.targetOffset = car.offset < 0 ? -1.3 : 1.3; car.crossing = true; car.walk = 0.7; } continue; } if (d < 0.45) car.targetOffset = freeLaneAway(car, s.playerX);
  }
  if (beast) { (beast === 'cow' ? sfx.moo : sfx.grunt)(); say('The ' + beast + ' does not care.', 1.4); }
}
function freeLaneAway(car, px) { const n = PL.lanes; if (n === 1) return car.offset <= px ? -0.75 : 0.75; let best = car.offset, bd = -1; for (let i = 0; i < n; i++) { const o = laneOffset(i), d = Math.abs(o - px); if (d > bd) { bd = d; best = o; } } return best; }
function updateCars(dt) {
  const s = state, me = increase(s.position, PLAYER_Z, trackLength), sp = s.speed / tune.max_speed;
  for (const car of s.cars) {
    const old = car.seg; if (car.rival) updateRival(car, dt);
    if (car.obstacle) { if (car.crossing && car.targetOffset !== null) { const d = car.targetOffset - car.offset; car.offset += Math.sign(d) * Math.min(Math.abs(d), car.walk * dt); if (Math.abs(d) < 0.01) { car.targetOffset = null; car.crossing = false; } } }
    else {
      if (car.weave != null) { car.weave -= dt; if (car.weave <= 0) { car.weave = tune.bike_weave * (0.5 + rng()); const e = PL.lanes === 1 ? 0.7 : 0.85; car.targetOffset = clamp(laneOffset(Math.floor(rng() * PL.lanes)) + (rng() - 0.5) * 0.5, -e, e); } car.lean = clamp((car.targetOffset - car.offset) * 0.6, -0.18, 0.18); }
      if (car.targetOffset != null) { const v = car.type === 'bike' ? 0.6 : 0.9; car.offset += clamp(car.targetOffset - car.offset, -dt * v, dt * v); }
      if (!car.rival) { const a = carAhead(car, 6); car.z = increase(car.z, dt * (a ? Math.min(car.speed, a.speed || 0) : car.speed), trackLength); }
    }
    car.seg = findSegment(car.z); if (old !== car.seg) { old.cars.splice(old.cars.indexOf(car), 1); car.seg.cars.push(car); }
    // a close pass: it was ahead, now it is behind, and you never touched it
    let dz = car.z - me; if (dz > trackLength / 2) dz -= trackLength; if (dz < -trackLength / 2) dz += trackLength;
    if (Math.abs(dz) < 6 * SEG) {
      if (car.was > 0 && dz <= 0 && s.down <= 0 && sp > 0.4 && !(s.t - s.lastHit < 0.8)) { const gap = Math.abs(car.offset - s.playerX) - (260 + car.w * 0.92) / PL.roadWidth / 2 * 0.84; if (gap < tune.near_gap && Math.abs(s.playerX) < 1.1) { s.passes++; s.combo++; s.comboT = 2.6; s.josh = Math.min(1, s.josh + tune.josh_pass * (car.obstacle ? 0.6 : 1)); sfx.near(s.combo); s.passFx = true; pop(car.rival ? 'Passed ' + car.name + '!' : s.combo > 1 ? 'Close! x' + s.combo : ['Squeezed!', 'Kya baat!', 'Shabash!'][s.passes % 3]); } }
      car.was = dz;
    } else car.was = 0;
  }
}
function carAhead(car, look) { for (let n = 0; n < look; n++) for (const o of segments[(car.seg.index + n) % segments.length].cars) { if (o === car) continue; const dz = increase(o.z, -car.z, trackLength); if (dz > 0 && dz < look * SEG && Math.abs(o.offset - car.offset) < (o.w + car.w) / PL.roadWidth * 0.45) return o; } return null; }
function updateRival(r, dt) {
  const s = state, max = tune.max_speed; if (r.done) { r.speed = Math.max(max * 0.3, r.speed - max * 0.3 * dt); r.z = increase(r.z, dt * r.speed, trackLength); return; }
  let worst = 0; for (let n = 2; n < 16; n++) worst = Math.max(worst, Math.abs(segments[(r.seg.index + n) % segments.length].curve));
  let target = max * Math.min(r.skill, worst > 0 ? Math.min(1, 0.95 / (tune.centrifugal * worst)) : 1); target *= 1 - clamp((r.seg.p2.world.y - r.seg.p1.world.y) / SEG * 0.25, -0.1, 0.25);
  const b = carAhead(r, 18), pd = increase(s.position + PLAYER_Z, -r.z, trackLength), pa = pd > 0 && pd < 12 * SEG && Math.abs(s.playerX - r.offset) < 0.3;
  if (b || pa) { const bx = b ? b.offset : s.playerX, n = PL.lanes, opts = n === 1 ? [-0.72, 0.72] : [...Array(n * 2 - 1).keys()].map(i => laneOffset(i / 2)); let best = r.targetOffset, bd = -9; for (const o of opts) { const d = Math.min(0.75, Math.abs(o - bx)) - Math.abs(o - r.offset) * 0.3; if (d > bd) { bd = d; best = o; } } r.targetOffset = best; if (b && Math.abs(b.offset - r.offset) < 0.28) target = Math.min(target, (b.speed || 0) + max * 0.12); }
  r.lean = clamp((r.targetOffset - r.offset) * 0.35, -0.2, 0.2); r.offset += clamp(r.targetOffset - r.offset, -dt * 1.2, dt * 1.2); r.speed += clamp(target - r.speed, -max * 1.2 * dt, max * tune.accel * 0.95 * dt);
  const before = r.z; r.z = increase(r.z, dt * r.speed, trackLength); if (r.z < before - trackLength / 2) { r.lap++; if (r.lap > tune.laps) { r.done = true; r.time = s.raceTime; s.finishOrder.push(r.name); } }
}
const progressOf = e => e === 'player' ? (state.lap - 1) * trackLength + increase(state.position, PLAYER_Z, trackLength) : (e.lap - 1) * trackLength + e.z;
function placeNow() { const s = state; if (s.finished) return s.finishOrder.indexOf('You') + 1; const me = progressOf('player'); return s.finishOrder.length + 1 + s.rivals.filter(r => !r.done && progressOf(r) > me).length; }
function finishRace() {
  const s = state; s.place = s.finishOrder.indexOf('You') + 1; s.bestLap = Math.min(...s.lapTimes); s.nextLvl = null; s.anim = 0; s.stars = s.place === 1 ? 3 : s.place === 2 ? 2 : s.place <= tune.podium ? 1 : 0; s.msgT = 0;
  const o = save.best[rid]; if (!o || s.raceTime < o) { save.best[rid] = Math.round(s.raceTime * 100) / 100; s.record = !!o; }
  if (careerLvl !== null && s.stars) { const was = unlocked(); save.stars[careerLvl] = Math.max(save.stars[careerLvl] || 0, s.stars); for (let i = 0; i < save.stars.length; i++) save.stars[i] = save.stars[i] || 0; s.unlockedNew = unlocked() > was; if (careerLvl + 1 < PLACES.length) s.nextLvl = careerLvl + 1; }
  writeSave(); scene = 'results'; engineSet(false); s.stars ? sfx.win() : sfx.lose();
  try { dispatchEvent(new CustomEvent('pyg:level', { detail: careerLvl !== null ? { level: careerLvl + 1, label: PL.name } : { level: 'free-ride', label: 'this ride' } })); } catch (_) { /* the site's review box is optional */ }
}

// ---------------- render ----------------
function project(p, cx, cy, cz) { const k = p.camera, s = p.screen; k.x = -cx; k.y = p.world.y - cy; k.z = p.world.z - cz; s.scale = DEPTH / k.z; s.x = Math.round(W / 2 + s.scale * k.x * XS); s.y = Math.round(CY - s.scale * k.y * YS); s.w = Math.round(s.scale * PL.roadWidth * XS); }
function poly(x1, y1, x2, y2, x3, y3, x4, y4, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.lineTo(x4, y4); c.closePath(); c.fill(); }
const band = (p1, p2, a, b, col) => poly(p1.x + p1.w * a, p1.y, p1.x + p1.w * b, p1.y, p2.x + p2.w * b, p2.y, p2.x + p2.w * a, p2.y, col);
const PATCH = { puddle: ['rgba(150,176,194,0.72)', 'rgba(232,242,248,0.6)'], ice: ['rgba(196,226,244,0.85)', 'rgba(255,255,255,0.9)'], leaves: ['rgba(196,98,34,0.78)', 'rgba(240,180,60,0.95)'], sand: ['rgba(232,204,140,0.85)', 'rgba(250,232,184,0.9)'], gravel: ['rgba(150,134,120,0.8)', 'rgba(206,192,172,0.95)'] };
function renderSegment(seg, fog) {
  const q1 = seg.p1.screen, p1 = { x: q1.x, w: q1.w, y: q1.y + 1 }, p2 = seg.p2.screen, d = seg.dark, C = COL, h = q1.y - p2.y; c.fillStyle = C.grass[d]; c.fillRect(0, p2.y, W, h + 1); // a pixel of overlap, drawn far to near, so no seams show
  if (PL.sea) for (const m of [-1, 1]) if (seaOn(m)) { const far1 = (m < 0 ? -p1.x : W - p1.x) / (p1.w || 1), far2 = (m < 0 ? -p2.x : W - p2.x) / (p2.w || 1), o1 = m * Math.max(1.7, Math.abs(far1)), o2 = m * Math.max(1.7, Math.abs(far2)); poly(p1.x + m * p1.w * 1.2, p1.y, p1.x + o1 * p1.w, p1.y, p2.x + o2 * p2.w, p2.y, p2.x + m * p2.w * 1.2, p2.y, C.shore); poly(p1.x + m * p1.w * 1.66, p1.y, p1.x + o1 * p1.w, p1.y, p2.x + o2 * p2.w, p2.y, p2.x + m * p2.w * 1.66, p2.y, C.water[d]); const f = Math.sin(vt * 1.6 + seg.index * 0.35) * 0.05; band(p1, p2, m * (1.6 + f), m * (1.69 + f), 'rgba(255,255,252,0.78)'); if (h > 1 && seg.index % 3 === 0) { const q = 2 + ((seg.index * 37) % 50) / 12 + Math.sin(vt + seg.index) * 0.1; band(p1, p1.w > 30 ? { x: p1.x, w: p1.w, y: p1.y - Math.max(1.4, h * 0.2) } : p2, m * q, m * (q + 0.5), 'rgba(255,255,250,0.35)'); } }
  const r1 = 1 + 1 / 7; band(p1, p2, -r1, -1, C.rumble[d]); band(p1, p2, 1, r1, C.rumble[d]); band(p1, p2, -1, 1, C.road[d]);
  if (p1.w > 40) { band(p1, p2, -1, -0.9, 'rgba(40,24,30,0.13)'); band(p1, p2, 0.9, 1, 'rgba(40,24,30,0.13)'); if (SN.snow) { for (const m of [-0.55, 0.3]) band(p1, p2, m, m + 0.22, 'rgba(90,96,110,0.22)'); band(p1, p2, -1, -0.82, 'rgba(250,252,255,0.75)'); band(p1, p2, 0.82, 1, 'rgba(250,252,255,0.75)'); } if (SN.weather === 'rain') band(p1, p2, -0.5 + Math.sin(seg.index * 0.7) * 0.1, 0.1, 'rgba(190,210,224,0.1)'); }
  if (C.lane && d === 0 && PL.lanes > 1) for (let i = 1; i < PL.lanes; i++) { const x = -1 + 2 * i / PL.lanes; band(p1, p2, x - 0.013, x + 0.013, C.lane); }
  if (PL.lanes === 1) band(p1, p2, -0.16, 0.16, 'rgba(120,90,60,0.16)');
  if (seg.pool) band(p1, p2, seg.poolX - 0.8, seg.poolX + 0.8, seg.pool > 0 ? 'rgba(255,226,160,0.16)' : 'rgba(48,34,70,0.15)');
  if (seg.patch) { const q = seg.patch, n = segments[(seg.index + 1) % segments.length].patch, w2 = n && n.id === q.id ? n.w : q.w * 0.3, K = PATCH[SN.patch]; poly(p1.x + p1.w * (q.x - q.w), p1.y, p1.x + p1.w * (q.x + q.w), p1.y, p2.x + p2.w * (q.x + w2), p2.y, p2.x + p2.w * (q.x - w2), p2.y, K[0]); if (h > 2) { c.fillStyle = K[1]; for (let i = 0; i < 8; i++) { const a = ((seg.index * 31 + i * 47) % 97) / 97, b = ((seg.index * 17 + i * 29) % 89) / 89, y = p2.y + h * b, w = lerp(p2.w, p1.w, b), x = lerp(p2.x, p1.x, b) + w * (q.x + (a * 2 - 1) * q.w * 0.85); const z = Math.max(1, w * 0.012); if (SN.patch === 'puddle' || SN.patch === 'ice') c.fillRect(x - z * 4, y, z * 8, Math.max(1, z * 0.6)); else { c.beginPath(); c.ellipse(x, y, z * 1.3, Math.max(0.7, z * 0.55), i, 0, 7); c.fill(); } } } }
  if (seg.breaker) for (let i = 0; i < 10; i++) band(p1, p2, -1 + i * 0.2, -0.8 + i * 0.2, (i + (segments[(seg.index + 1) % segments.length].breaker ? 1 : 0)) % 2 ? '#f2c230' : '#2e2a30');
  if (fog < 0.995) { c.globalAlpha = 1 - fog; c.fillStyle = C.fog; c.fillRect(0, p2.y, W, h + 1); c.globalAlpha = 1; }
}
function renderSprite(type, scale, x, y, clipY, inst, fog = 1) {
  const sp = SPR[type], w = sp.w * scale * XS, h = w * sp.ar; if (w < 2.5 || y - h * 1.1 > clipY || x + w < -W * 0.1 || x - w > W * 1.1) return; const a = COL.dens > 6 ? clamp(fog * 1.35, 0, 1) : 1; if (a < 0.03) return;
  c.save(); if (clipY < y) { c.beginPath(); c.rect(0, 0, W, clipY); c.clip(); } c.globalAlpha = a; sp.draw(x, y, w, inst || {}); c.restore();
}
let paintKey = null, lastPaint = 0, leanV = 0, dustT = 0, horizonS = 0, visR = mulberry32(99), pdt = 0;
function paintStep(s, sp, px, py, sc) { // visual only: particles, dust, splashes
  const t = performance.now() / 1000; pdt = MANUAL ? 1 / 60 : Math.min(0.05, Math.max(0, t - lastPaint)); lastPaint = t; const key = rid + W + H + (LITE ? 'L' : 'H');
  if (paintKey !== key) { paintKey = key; PNT.particlesReset(rid, Math.round(LITE ? tune.paint_particles_lite : tune.paint_particles), W, H, Math.round(tune.weather_drops * (LITE ? 0.4 : 1))); }
  if (scene !== 'race') { pdt = 0; return; } PNT.particlesStep(pdt, s.steer, sp);
  const u = SPR.scooty.w * sc * XS / 100, off = Math.abs(s.playerX) > 1; dustT -= pdt;
  if (dustT <= 0 && s.countdown > 0 && s.rev) { dustT = 0.09; PNT.dust(px - 12 * u, py - 6 * u, '#c9c2bb', 1, 12 * u); } // revving at the line
  if (dustT <= 0 && s.countdown <= 0 && sp > 0.15 && s.hop <= 0 && (off || s.onPatch || SN.weather === 'rain' || PL.dry || s.boosting || s.down > 0)) { dustT = LITE ? 0.1 : 0.045; PNT.dust(px, py - 4 * u, s.boosting ? '#ffd48a' : SN.snow ? '#f4f8ff' : SN.weather === 'rain' ? '#c8d6de' : '#d8bc8c', 1, 16 * u); }
  if (s.patchFx) { s.patchFx = false; PNT.spray(px, py - 8 * u, { puddle: '#d4e4ee', ice: '#ffffff', leaves: '#e08a34', sand: '#ecd49a', gravel: '#b8a48e' }[SN.patch]); }
  if (s.passFx) { s.passFx = false; PNT.overtake(px, py - 60 * u); } if (s.drinkFx) { s.drinkFx = false; PNT.overtake(px, py - 90 * u); PNT.spray(px, py - 90 * u, '#ffe08a'); } for (const p of s.pops || []) p.t += pdt;
}
function render() {
  const s = state, L = COL.L, camD = PLAYER_Z * camDist(), camH = CAM_H * camHeight(); vt = s.t;
  const camPos = increase(s.position, PLAYER_Z - camD, trackLength), base = findSegment(camPos), bp = (camPos % SEG) / SEG, pSeg = findSegment(s.position + PLAYER_Z), pp = ((s.position + PLAYER_Z) % SEG) / SEG, playerY = lerp(pSeg.p1.world.y, pSeg.p2.world.y, pp), sp = s.speed / tune.max_speed;
  c.save(); if (s.shake > 0) { const k = PNT.RM ? 0.3 : 1; c.translate((visR() - 0.5) * 32 * s.shake * k, (visR() - 0.5) * 24 * s.shake * k); }
  const drawN = LITE ? Math.round(tune.lite_draw) : DRAW, vis = [], draws = []; let maxy = H, x = 0, dx = -(base.curve * bp);
  for (let n = 0; n < drawN; n++) {
    const seg = segments[(base.index + n) % segments.length], cz = camPos - (seg.index < base.index ? trackLength : 0); seg.clip = maxy; seg.fog = 1 / Math.exp(Math.pow(n / drawN, 2) * COL.dens);
    project(seg.p1, s.playerX * PL.roadWidth - x, playerY + camH, cz); project(seg.p2, s.playerX * PL.roadWidth - x - dx, playerY + camH, cz); x += dx; dx += seg.curve; vis.push(seg);
    if (seg.p1.camera.z <= DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) continue; draws.push(seg); maxy = seg.p2.screen.y;
  }
  const hz = Math.min(maxy, H * 0.7); horizonS = s._hz ? horizonS + (hz - horizonS) * 0.12 : hz; s._hz = true;
  c.fillStyle = L.sky[3]; c.fillRect(-20, -20, W + 40, H + 40); PNT.backdrop(c, rid, W, H, horizonS + 25, [s.skyOff, s.hillOff, s.treeOff], s.t, LITE);
  if (SN.foggy || SN.weather === 'rain' || SN.snow) { const g = c.createLinearGradient(0, horizonS - 240, 0, horizonS + 20), a = SN.foggy ? 0.92 : 0.45; g.addColorStop(0, PNT.rgba(COL.fog, 0)); g.addColorStop(1, PNT.rgba(COL.fog, a)); c.fillStyle = g; c.fillRect(-20, horizonS - 240, W + 40, 270); }
  c.fillStyle = COL.grass[0]; c.fillRect(-20, maxy, W + 40, H); for (let i = draws.length - 1; i >= 0; i--) renderSegment(draws[i], draws[i].fog);
  const psc = DEPTH / camD, ppy = CY - psc * lerp(pSeg.p1.camera.y, pSeg.p2.camera.y, pp) * YS, ppx = W / 2 + psc * (lerp(pSeg.p1.camera.x, pSeg.p2.camera.x, pp) + s.playerX * PL.roadWidth) * XS;
  paintStep(s, sp, ppx, ppy, psc); if (!PNT.RM) PNT.particlesDraw(c, rid);
  for (let n = vis.length - 1; n > 0; n--) {
    const seg = vis[n], a = seg.p1.screen, b = seg.p2.screen;
    if (n >= Math.floor(camD / SEG) - 1) {
      for (const q of seg.sprites) if (!(q.decor && LITE)) renderSprite(q.type, a.scale, a.x + a.scale * q.offset * PL.roadWidth * XS, a.y, seg.clip, q, seg.fog);
      if (seg.item && seg.item.got !== s.lap) renderSprite('drink', a.scale, a.x + a.w * seg.item.x, a.y, seg.clip, seg.item, seg.fog);
      for (const car of seg.cars) { const k = (car.z % SEG) / SEG, sc = lerp(a.scale, b.scale, k); if (car.rival) car.spin = car.z / 260; renderSprite(car.type, sc, lerp(a.x, b.x, k) + sc * car.offset * PL.roadWidth * XS, lerp(a.y, b.y, k), seg.clip, car, seg.fog); }
    }
    if (seg === pSeg) {
      const rm = PNT.RM ? 0.3 : 1; leanV += ((s.down > 0 ? 0 : s.countdown > 0 ? s.steer * 0.09 + (s.rev ? Math.sin(s.t * 46) * 0.12 * rm : 0) : s.steer * sp * 0.2 + s.vx * 0.03) - leanV) * 0.14;
      const lean = s.down > 0 ? s.dir * Math.min(1.35, (tune.fall_time - s.down) * 6) * Math.min(1, s.down * 5) : leanV + Math.sin(s.t * 24) * s.wobble * 0.13 * rm, hop = s.hop > 0 ? Math.sin(s.hop / tune.hop_time * Math.PI) : 0;
      renderSprite('scooty', psc, ppx, ppy + (PNT.RM ? 0 : Math.sin(s.t * 30) * sp * (Math.abs(s.playerX) > 1 ? 3 : 0.8)), H, Object.assign({}, HERO, { season: SN.id, lean, hop, spin: s.position / 260, brake: s.braking, bob: PNT.RM ? 0 : Math.sin(s.t * 13) * 1.2 * sp }));
    }
  }
  PNT.fxDraw(c); c.restore(); PNT.weatherDraw(c, pdt, sp, s.steer); if (s.gust) drawGust(s);
  if (s.boosting && !PNT.RM) { c.strokeStyle = 'rgba(255,240,200,0.4)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 22; i++) { const a = visR() * 6.28, r = Math.min(W, H) * (0.42 + visR() * 0.2), X = W / 2 + Math.cos(a) * r * (W / H > 1 ? 1.3 : 0.9), Y = CY + Math.sin(a) * r * (W / H > 1 ? 0.9 : 1.3); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * 60, Y + Math.sin(a) * 60); } c.stroke(); }
  if (!LITE && tune.paint_grain > 0) { c.globalAlpha = tune.paint_grain; c.drawImage(PNT.paper(W, H), 0, 0); c.globalAlpha = 1; }
  if (scene !== 'results') drawHUD();
}
function drawGust(s) { const g = s.gust, warn = g.t < tune.gust_warn, k = warn ? g.t / tune.gust_warn * 0.4 : 1, x0 = g.dir > 0 ? 0 : W; c.strokeStyle = SN.id === 'garmi' && !PL.sea ? `rgba(246,214,150,${0.6 * k})` : `rgba(250,252,255,${0.55 * k})`; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 12; i++) { const y = H * 0.16 + (i * 97 % 100) / 100 * H * 0.6, x = x0 + g.dir * (((g.t * 900 + i * 171) % (W + 300)) - 150); c.moveTo(x, y); c.bezierCurveTo(x + g.dir * 40, y - 9, x + g.dir * 80, y + 9, x + g.dir * 130, y); } c.stroke(); if (warn) { const a = 0.6 + 0.4 * Math.sin(g.t * 18), X = g.dir > 0 ? 44 : W - 44, Y = H * 0.42; c.globalAlpha = a; tri(X, Y, 20, g.dir, '#ffd66b'); tri(X + g.dir * 22, Y, 20, g.dir, '#ffd66b'); txt(SN.gust + '!', X + g.dir * 12, Y + 36, 18, '#fff4dc', g.dir > 0 ? 'center' : 'center', 900); c.globalAlpha = 1; } }

// ---------------- HUD & screens ----------------
function panel(x, y, w, h, a = 0.55, rad = 10) { c.fillStyle = `rgba(22,18,32,${a})`; rr(x, y, w, h, rad); c.fill(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,248,230,0.13)'); g.addColorStop(0.45, 'rgba(255,248,230,0)'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(246,236,214,0.26)'; c.lineWidth = 1; c.stroke(); }
const CREAM = '#f6ecd6', GOLD = '#ffd66b', LIME = '#c8e86a', SOFT = 'rgba(246,236,214,0.82)', INK = '#2a1c1a', ord = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th'), fmtT = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(2).padStart(5, '0');
function tri(x, y, r, dir, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x + dir * r * 0.7, y); c.lineTo(x - dir * r * 0.5, y - r * 0.75); c.lineTo(x - dir * r * 0.5, y + r * 0.75); c.closePath(); c.fill(); }
function star(x, y, r, full) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); if (full) { c.fillStyle = '#ffcf4a'; c.fill(); c.strokeStyle = '#8a5a14'; c.lineWidth = Math.max(1, r * 0.09); c.stroke(); } else { c.fillStyle = 'rgba(246,236,214,0.14)'; c.fill(); c.strokeStyle = 'rgba(246,236,214,0.6)'; c.lineWidth = 1.2; c.stroke(); } }
function meter(label, x, y, w, v, col, note) { txt(label, x, y + 6, 13, CREAM, 'left', 800); c.fillStyle = 'rgba(246,236,214,0.18)'; rr(x + 66, y, w - 66, 12, 6); c.fill(); if (v > 0.01) { c.fillStyle = col; rr(x + 66, y, Math.max(12, (w - 66) * Math.min(1, v)), 12, 6); c.fill(); } if (note) txt(note, x + 66 + (w - 66) / 2, y + 6.5, 10.5, INK, 'center', 900); }
function drawHUD() {
  const s = state, pw = 166; panel(12, 12, pw, 74); txt(ord(placeNow()), 24, 40, 34, GOLD, 'left', 800); txt('of 6', 96, 46, 14, SOFT, 'left', 600); txt('Lap ' + Math.min(s.lap, tune.laps) + '/' + tune.laps + '   ' + fmtT(s.raceTime), 24, 71, 14, CREAM, 'left', 600);
  panel(W - pw - 12, 12, pw, 74); txt(Math.round(s.speed / tune.max_speed * tune.top_kmh), W - 76, 40, 34, CREAM, 'right', 800); txt('km/h', W - 70, 46, 14, SOFT, 'left', 600); txt(PL.name + ' · ' + SN.name, W - 22, 71, 14, SOFT, 'right', 600);
  const px = PORT ? 24 : 200, w = PORT ? W - 48 : W - 400, py = PORT ? 100 : 22, total = tune.laps * trackLength; c.fillStyle = 'rgba(22,18,32,0.5)'; rr(px, py, w, 8, 4); c.fill(); c.strokeStyle = 'rgba(246,236,214,0.3)'; c.lineWidth = 1; c.stroke();
  const dot = (p, col, r) => { c.fillStyle = col; c.beginPath(); c.arc(px + w * clamp(p / total, 0, 1), py + 4, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,16,20,0.6)'; c.stroke(); }; for (const r of s.rivals) dot(r.done ? total : progressOf(r), r.color, 5); dot(progressOf('player'), GOLD, 7);
  const mw = 270, mx = W / 2 - mw / 2, my = PORT ? 124 : H - 62; panel(mx - 12, my - 9, mw + 24, 50, 0.5);
  meter('JOSH', mx, my, mw, s.josh, s.boosting ? '#ff9a3a' : s.josh > 0.12 ? GOLD : '#b89a5a', s.josh > 0.5 && !s.boosting ? (touchMode ? 'hold JOSH' : 'hold Shift') : ''); meter('WOBBLE', mx, my + 19, mw, s.wobble, s.wobble > 0.7 ? '#ff5a46' : s.wobble > 0.45 ? '#ffb43a' : LIME);
  if (s.slip > 0) txt('slipstream', W / 2, my - 22, 14, LIME, 'center', 800); if (s.wobble > 0.7 && s.down <= 0) txt('EASE OFF!', W / 2, PORT ? 250 : 112, 24, '#ff5a46', 'center', 900);
  (s.pops || []).forEach((p, i, A) => { if (p.t > 1) return; c.globalAlpha = Math.min(1, (1 - p.t) * 2.5); c.lineWidth = 5; c.strokeStyle = 'rgba(40,18,20,0.75)'; c.font = `900 25px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const y = CY - 62 - p.t * 22 - (A.length - 1 - i) * 30; c.strokeText(p.s, W / 2, y); c.fillStyle = GOLD; c.fillText(p.s, W / 2, y); c.globalAlpha = 1; });
  if (s.msgT > 0) { c.globalAlpha = Math.min(1, s.msgT * 2); const size = PORT ? 18 : 20; c.font = `800 ${size}px ${FONT}`; const m = c.measureText(s.msg).width, y = PORT ? 186 : 124; panel(W / 2 - m / 2 - 18, y, m + 36, 42, 0.88); txt(s.msg, W / 2, y + 21, size, CREAM, 'center', 800); c.globalAlpha = 1; }
  if (s.countdown > 0) { const n = Math.ceil(s.countdown - 0.5); txt(n > 0 ? String(n) : 'CHALO!', W / 2, CY - 60, 88, n > 0 ? GOLD : LIME, 'center', 900); txt(PL.area + ' · ' + SN.name + ', ' + SN.en, W / 2, CY, 20, CREAM, 'center', 800); }
  if (touchMode) { if (scene === 'race') drawTouchPads(); } else if (!PORT) txt('Esc pause · R restart · Z/X camera · M ' + (muted ? 'unmute' : 'mute') + ' · L detail', 12, H - 11, 14, SOFT, 'left', 500);
}
// menu: twelve painted postcards along one road
const thumbs = {};
function thumb(key) { // one new painting a frame at most, so the menu never freezes
  if (thumbs[key]) return thumbs[key]; if (thumb.busy) return null; thumb.busy = true; const t = document.createElement('canvas'), w = 340, h = 190; t.width = w; t.height = h; const g = t.getContext('2d'), L = PNT.look(key), p = L.p; PNT.thumb(g, key, 0, 0, w, h); if (L.S.foggy) { g.fillStyle = PNT.rgba(L.fog, 0.5); g.fillRect(0, 0, w, h); }
  const y = h * 0.7; g.fillStyle = L.ground; g.fillRect(0, y, w, h); for (const m of [-1, 1]) if (p.sea === 2 || p.sea === m) { g.fillStyle = L.water[0]; g.beginPath(); g.moveTo(w / 2 + m * 34, y); g.lineTo(m < 0 ? 0 : w, y); g.lineTo(m < 0 ? 0 : w, h); g.lineTo(w / 2 + m * 168, h); g.fill(); g.strokeStyle = 'rgba(255,255,250,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2 + m * 34, y); g.lineTo(w / 2 + m * 168, h); g.stroke(); }
  g.fillStyle = L.S.snow ? '#a8b0bc' : p.road; g.beginPath(); g.moveTo(w / 2 - 16, y); g.lineTo(w / 2 + 16, y); g.lineTo(w * 0.8, h); g.lineTo(w * 0.2, h); g.fill(); g.strokeStyle = p.rumble[0]; g.lineWidth = 3; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + m * 16, y); g.lineTo(w / 2 + m * w * 0.3, h); g.stroke(); }
  const near = p.scenery.filter(k => !['tea', 'mustard', 'lamp', 'stonewall', 'guard', 'kash'].includes(k)), sides = [-1, 1].filter(m => !(p.sea === 2 || p.sea === m)); (sides.length ? sides : [1]).forEach((m, i) => { const k = near[i % near.length], z = PNT.SIZES[k], sw = Math.min(150, 150 / z[1]); if (sides.length) PNT.scenery(g, k, w / 2 + m * (w * 0.5 - sw * 0.36), h - 8, sw, { k: i + 1, color: '#e9a96a', text: 'CHAI EXPRESS' }, key, 0, true); });
  PNT.scooty(g, w / 2 + 6, h - 8, 48, Object.assign({}, HERO, { season: L.S.id, lean: 0.08 }), 1); return (thumbs[key] = t);
}
function cardRects() { const n = cols(), gap = PORT ? 12 : 12, mx = PORT ? 18 : 24, w = Math.min(PORT ? 170 : 186, (W - mx * 2 - gap * (n - 1)) / n), x0 = W / 2 - (w * n + gap * (n - 1)) / 2, h = PORT ? Math.min(136, (H - 470) / 4) : 112, y0 = PORT ? 138 : 122; return PLACES.map((p, i) => { const row = Math.floor(i / n), col = row % 2 ? n - 1 - i % n : i % n; return { x: x0 + col * (w + gap), y: y0 + row * (h + (PORT ? 12 : 12)), w, h }; }); }
const keyFor = i => PLACES[i].id + ':' + (mode === 0 ? PLACES[i].home : SEASON_IDS[freeS]);
function drawMenu() {
  const t = performance.now() / 1000, m = PNT.RM ? 0 : t, hy = PORT ? H * 0.5 : H * 0.62, bg = 'darjeeling:basant', L = PNT.look(bg); thumb.busy = false;
  if (!drawMenu.bg || drawMenu.bg.width !== Math.round(W)) { const b = drawMenu.bg = document.createElement('canvas'); b.width = Math.round(W); b.height = Math.round(H); const g = b.getContext('2d'); g.fillStyle = L.sky[3]; g.fillRect(0, 0, W, H); PNT.backdrop(g, bg, W, H, hy, [0.1, 0.2, 0.3], 0, false); const q = g.createLinearGradient(0, hy + 10, 0, H); q.addColorStop(0, '#86b366'); q.addColorStop(1, '#4c7b43'); g.fillStyle = q; g.fillRect(0, hy + 8, W, H); const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, 'rgba(18,14,28,0.16)'); d.addColorStop(0.3, 'rgba(18,14,28,0.28)'); d.addColorStop(1, 'rgba(18,14,28,0.56)'); g.fillStyle = d; g.fillRect(0, 0, W, H); g.globalAlpha = tune.paint_grain; g.drawImage(PNT.paper(Math.round(W), Math.round(H)), 0, 0); thumb.busy = true; }
  c.drawImage(drawMenu.bg, 0, 0, W, H);
  c.save(); c.shadowColor = 'rgba(30,18,30,0.6)'; c.shadowBlur = 12; c.shadowOffsetY = 3; txt('SCOOTER SAFAR', W / 2, PORT ? 62 : 40, PORT ? 50 : 46, CREAM, 'center', 900); c.restore();
  ['Safar', 'Free ride'].forEach((l, i) => { const w = 130, x = W / 2 - w - 6 + i * (w + 12), y = PORT ? 94 : 72, on = mode === i; if (on) { c.fillStyle = GOLD; rr(x, y, w, 32, 16); c.fill(); } else panel(x, y, w, 32, 0.55, 16); txt(l, x + w / 2, y + 17, 16, on ? INK : CREAM, 'center', 800); zone(x, y - 6, w, 44, () => setMode(i)); });
  const R = cardRects(), un = unlocked();
  // the road that joins the stops
  c.lineJoin = 'round'; for (const [w, col, dash] of [[15, 'rgba(60,44,50,0.85)', []], [2, '#f2e2b8', [9, 8]]]) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); R.forEach((r, i) => { const x = r.x + r.w / 2, y = r.y + r.h / 2; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); } c.setLineDash([]);
  R.forEach((r, i) => {
    const p = PLACES[i], on = i === sel, open = openStop(i), tc = thumb(keyFor(i)), k = on && !PNT.RM ? Math.sin(m * 3) * 1.2 : 0; c.save(); c.translate(0, on ? -3 + k * 0.5 : 0);
    c.fillStyle = 'rgba(20,10,20,0.35)'; rr(r.x + 2, r.y + 4, r.w, r.h, 7); c.fill(); c.fillStyle = '#fbf3e0'; rr(r.x, r.y, r.w, r.h, 7); c.fill(); if (on) { c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke(); }
    c.save(); rr(r.x + 5, r.y + 5, r.w - 10, r.h - 32, 4); c.clip(); if (tc) { const z = Math.max((r.w - 10) / 340, (r.h - 32) / 190); c.drawImage(tc, r.x + r.w / 2 - 170 * z, r.y + r.h - 27 - 190 * z, 340 * z, 190 * z); } else { c.fillStyle = PNT.look(keyFor(i)).sky[1]; c.fillRect(r.x, r.y, r.w, r.h); }
    if (!open) { c.fillStyle = 'rgba(30,22,36,0.62)'; c.fillRect(r.x, r.y, r.w, r.h); lock(r.x + r.w / 2, r.y + (r.h - 24) / 2, 13); } c.restore();
    txt((i + 1) + '. ' + p.name, r.x + 8, r.y + r.h - 13, p.name.length > 9 ? 13.5 : 15, INK, 'left', 800); if (mode === 0 && open && save.stars[i]) for (let q = 0; q < save.stars[i]; q++) star(r.x + r.w - 13 - q * 15, r.y + r.h - 14, 7.5, true); c.restore();
    zone(r.x, r.y, r.w, r.h, () => { if (sel === i) ride(); else { sel = i; sfx.click(); } });
  });
  // what waits at the chosen stop
  const p = PLACES[sel], sid = mode === 0 ? p.home : SEASON_IDS[freeS], S = seasonAt(p, sid), last = R[R.length - 1], y = R[6] && !PORT ? R[6].y + R[6].h + 12 : last.y + last.h + 12, pw = Math.min(W - 36, 740), x = W / 2 - pw / 2, ph = PORT ? 150 : 84; panel(x, y, pw, ph, 0.72, 14);
  const a = PORT ? 'center' : 'left', tx = PORT ? W / 2 : x + 20; txt(p.name + ' · ' + p.area, tx, y + 24, PORT ? 20 : 21, GOLD, a, 900); txt(S.name + ' (' + S.en + ')  ·  ' + ['one narrow lane', 'two lanes', 'three lanes'][p.lanes - 1], tx, y + 48, 15, CREAM, a, 700);
  const watch = [{ puddle: 'puddles', ice: 'ice', leaves: 'leaf piles', sand: 'sand', gravel: 'loose gravel' }[S.patch], S.gust && S.gust.toLowerCase() + ' gusts', S.foggy && 'thick fog', { camel: 'camels', yak: 'yaks', cow: 'cows' }[p.animals[0][0]]].filter(Boolean); txt('Watch for ' + watch.slice(0, -1).join(', ') + (watch.length > 1 ? ' and ' : '') + watch[watch.length - 1], tx, y + 68, 14, SOFT, a, 600);
  const open = openStop(sel), bt = save.best[p.id + ':' + sid]; if (PORT) { if (bt) txt('Your best ' + fmtT(bt), W / 2, y + 90, 14, LIME, 'center', 700); } else if (bt) txt('Best ' + fmtT(bt), x + pw - 204, y + 24, 14, LIME, 'right', 700);
  const bw = PORT ? 220 : 176, bx = PORT ? W / 2 - 110 : x + pw - bw - 12, by = PORT ? y + 102 : y + 18; if (open) button(bx, by, bw, PORT ? 40 : 48, 'CHALO!', ride, GOLD, INK, 22); else { panel(bx, by, bw, PORT ? 40 : 48, 0.6, 14); txt('Finish top 3 at stop ' + (un + 1), bx + bw / 2, by + (PORT ? 20 : 24), 14, SOFT, 'center', 700); }
  if (mode === 1) { const n = 5, cw = PORT ? (W - 36 - 24) / 5 : 108, X = W / 2 - (cw * n + 6 * 4) / 2, Y = y + ph + 10; SEASON_IDS.forEach((id, i) => { const on = i === freeS; if (on) { c.fillStyle = LIME; rr(X + i * (cw + 6), Y, cw, 34, 10); c.fill(); } else panel(X + i * (cw + 6), Y, cw, 34, 0.6, 10); txt(SEASONS[id].name, X + i * (cw + 6) + cw / 2, Y + 18, 15, on ? INK : CREAM, 'center', 800); zone(X + i * (cw + 6), Y - 4, cw, 42, () => { freeS = i; sfx.click(); }); }); }
  else txt('Finish in the top 3 to open the next stop', W / 2, y + ph + 22, 15, CREAM, 'center', 700);
  const fy = H - 22; if (touchMode) { button(14, H - 48, 124, 36, muted ? 'Sound: off' : 'Sound: on', () => { muted = !muted; }, null, CREAM, 14); button(W - 138, H - 48, 124, 36, 'Detail: ' + (LITE ? 'low' : 'high'), () => setLite(!LITE), null, CREAM, 14); }
  else if (PORT) { txt('Arrows pick · Enter rides · F free ride · Q/E season', W / 2, fy, 14, SOFT, 'center', 600); } else txt('Arrows pick a stop · Enter rides · F free ride · Q/E season · Race: Up gas, Down brake, Left/Right steer, Space horn, Shift Josh', W / 2, fy, 14, SOFT, 'center', 600);
}
function lock(x, y, r) { c.strokeStyle = CREAM; c.lineWidth = r * 0.3; c.beginPath(); c.arc(x, y - r * 0.35, r * 0.55, Math.PI, 0); c.lineTo(x + r * 0.55, y); c.moveTo(x - r * 0.55, y - r * 0.35); c.lineTo(x - r * 0.55, y); c.stroke(); c.fillStyle = CREAM; rr(x - r * 0.85, y - r * 0.1, r * 1.7, r * 1.25, r * 0.25); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, y + r * 0.4, r * 0.2, 0, 7); c.fill(); }
function drawResults() {
  render(); const s = state, a = s.anim || 0, good = s.stars > 0, done = good && careerLvl === PLACES.length - 1; c.fillStyle = good ? 'rgba(30,14,24,0.5)' : 'rgba(16,12,32,0.66)'; c.fillRect(0, 0, W, H);
  const w = Math.min(W - 36, 560), h = PORT ? 520 : 420, x = W / 2 - w / 2, y = Math.max(16, H / 2 - h / 2), T = H / 2 - h / 2 < 16 ? 16 : y; panel(x, T, w, h, 0.78, 18);
  txt(done ? 'SAFAR COMPLETE!' : s.place === 1 ? 'SHABASH!' : good ? ord(s.place) + ' place' : ord(s.place) + ' place', W / 2, T + 44, 42, good ? GOLD : CREAM, 'center', 900); txt(PL.name + ' · ' + SN.name, W / 2, T + 78, 16, SOFT, 'center', 700);
  for (let k = 0; k < 3; k++) { const u = clamp((a - 0.3 - k * 0.25) / 0.3, 0, 1), got = s.stars > k, z = got ? (u > 0 ? 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2) : 0.01) : 1; c.save(); c.translate(W / 2 - 62 + k * 62, T + 122); c.scale(z, z); if (got) { const g = c.createRadialGradient(0, 0, 4, 0, 0, 46); g.addColorStop(0, 'rgba(255,214,110,0.5)'); g.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = g; c.fillRect(-46, -46, 92, 92); } star(0, 0, 25, got); c.restore(); }
  const order = [...s.finishOrder]; for (const r of [...s.rivals].sort((p, q) => progressOf(q) - progressOf(p))) if (!order.includes(r.name)) order.push(r.name); const lx = x + 34, rx = x + w - 34, y0 = T + 172;
  order.forEach((n, i) => { const me = n === 'You', r = RIDERS.find(q => q.name === n), yy = y0 + i * 25; c.fillStyle = me ? HERO.color : r.color; c.beginPath(); c.arc(lx + 6, yy, 6, 0, 7); c.fill(); txt(ord(i + 1) + '  ' + n, lx + 22, yy, 17, me ? GOLD : CREAM, 'left', me ? 900 : 700); });
  [['Time', fmtT(s.raceTime) + (s.record ? ' (best!)' : '')], ['Best lap', fmtT(s.bestLap)], ['Close passes', s.passes], ['Falls', s.falls], ['Bumps', s.bumps]].forEach(([k, v], i) => txt(k + '  ' + v, rx, y0 + i * 25, 16, CREAM, 'right', 600));
  if (s.unlockedNew) txt('New stop: ' + PLACES[s.nextLvl].name + ', in ' + SEASONS[PLACES[s.nextLvl].home].name, W / 2, y0 + 164, 18, LIME, 'center', 800); else if (careerLvl !== null && !good) txt('Finish in the top 3 to open the next stop', W / 2, y0 + 164, 16, SOFT, 'center', 600);
  const opts = (s.nextLvl != null ? [['Next stop', () => startStop(s.nextLvl)]] : []).concat([['Ride again', restartRace], ['All stops', toMenu]]), n = opts.length, bw = PORT ? w - 68 : 156; opts.forEach(([l, fn], i) => PORT ? button(x + 34, T + h - 12 - (n - i) * 48, bw, 42, l, fn, i ? null : GOLD, i ? CREAM : INK, 18) : button(W / 2 - (n * bw + (n - 1) * 14) / 2 + i * (bw + 14), T + h - 62, bw, 46, l, fn, i ? null : GOLD, i ? CREAM : INK, 18));
}
function drawPause() { c.fillStyle = 'rgba(18,14,28,0.55)'; c.fillRect(0, 0, W, H); const y0 = H / 2 - 170; panel(W / 2 - 170, y0, 340, 340, 0.76, 16); txt('Paused', W / 2, y0 + 44, 42, CREAM, 'center', 900); ['Resume', 'Restart race', 'All stops'].forEach((l, i) => { const y = y0 + 90 + i * 56, on = i === pauseSel; zone(W / 2 - 130, y - 4, 260, 52, () => pauseAction(i)); c.fillStyle = on ? GOLD : 'rgba(246,236,214,0.12)'; rr(W / 2 - 130, y, 260, 44, 12); c.fill(); txt(l, W / 2, y + 23, 19, on ? INK : CREAM, 'center', 800); }); button(W / 2 - 130, y0 + 268, 124, 44, muted ? 'Sound: off' : 'Sound: on', () => { muted = !muted; }, null, CREAM, 15); button(W / 2 + 6, y0 + 268, 124, 44, 'Camera: ' + ZOOMS[zoomIdx], () => setZoom((zoomIdx + 1) % 4), null, CREAM, 14); }
function drawFigures() {
  rid = params.get('look') || 'jaipur:sharad'; c.fillStyle = '#e9dcc4'; c.fillRect(0, 0, W, H); const L = [['You', 'scooty', Object.assign({}, HERO, { season: 'sharad' })], ...RIDERS.map((r, i) => [r.name, 'scooty', Object.assign({}, r, { season: 'sharad', k: i })])];
  for (const k of ['auto', 'bus', 'taxi', 'car', 'jeep', 'truck', 'scooter', 'bike', 'cycle', 'rickshaw', 'cart', 'tractor', 'cow', 'camel', 'yak', 'goat', 'ped']) L.push([k, k, { k: 1, pillion: k === 'bike' ? '#e86aa0' : null }]); for (const k of ['chai', 'nariyal', 'nimbu', 'lassi', 'kahwa']) L.push([k, 'drink', { kind: k }]); if (params.get('page') === '2') { L.length = 0; for (const k of Object.keys(PNT.SIZES)) if (PNT.SC[k]) L.push([k, k, { k: 1, color: '#e9a96a', text: k === 'milestone' ? 'SAFAR 12' : 'CHAI EXPRESS' }]); }
  const n = params.get('page') === '2' ? 12 : 10, rows = Math.ceil(L.length / n), cw = W / n, rh = H / rows; L.forEach(([name, k, s], i) => { const x = cw * (i % n + 0.5), y = rh * Math.floor(i / n) + rh - 24, sp = SPR[k], w = Math.min(cw * 0.8, (rh - 40) / sp.ar); sp.draw(x, y, w, s); txt(name, x, y + 14, 12, INK, 'center', 700); });
}
function draw() { c.setTransform(RES, 0, 0, RES, 0, 0); zones = []; if (scene === 'menu') drawMenu(); else if (scene === 'race') render(); else if (scene === 'pause') { render(); drawPause(); } else if (scene === 'results') drawResults(); else if (scene === 'figures') drawFigures(); }

// ---------------- touch and the window ----------------
let touchMode = matchMedia('(pointer: coarse)').matches || params.get('touch') === '1', zones = [];
const zone = (x, y, w, h, fn) => zones.push({ x, y, w, h, fn });
function button(x, y, w, h, label, fn, bg, fg, size) { if (bg) { c.fillStyle = bg; rr(x, y, w, h, 14); c.fill(); } else panel(x, y, w, h, 0.6, 14); txt(label, x + w / 2, y + h / 2 + 1, size, fg, 'center', 900); zone(x - 4, y - 4, w + 8, h + 8, fn); }
let PADS = {};
function fit() { // fills the window either way up; the road keeps its shape
  const iw = Math.max(1, innerWidth), ih = Math.max(1, innerHeight), was = PORT; PORT = ih > iw * 1.05;
  if (PORT) { W = 540; H = clamp(Math.round(540 * ih / iw), 760, 1240); XS = 340; YS = 400; CY = Math.round(H * 0.45); PADS = { left: [72, H - 122, 62], right: [212, H - 122, 62], down: [340, H - 74, 44], up: [462, H - 122, 70], boost: [466, H - 268, 50], horn: [346, H - 190, 42] }; }
  else { H = 540; W = clamp(Math.round(540 * iw / ih), 860, 1260); XS = 480; YS = 270; CY = 262; PADS = { left: [86, H - 88, 64], right: [230, H - 88, 64], down: [W - 218, H - 62, 48], up: [W - 88, H - 104, 72], horn: [W - 190, H - 176, 42], boost: [W - 70, H - 244, 50] }; }
  const z = Math.min(iw / W, ih / H); cv.style.width = W * z + 'px'; cv.style.height = H * z + 'px'; RES = LITE ? 1 : Math.min(1.75, Math.max(1, z * (devicePixelRatio || 1))); cv.width = Math.round(W * RES); cv.height = Math.round(H * RES); if (was !== PORT) paintKey = null;
}
const ptrs = new Map(); let touchHeld = new Set();
function toCanvas(e) { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height }; }
function padAt(p) { let best = null, bd = 1.3; for (const k in PADS) { const [x, y, r] = PADS[k], d = Math.hypot(p.x - x, p.y - y) / r; if (d < bd) { bd = d; best = k; } } return best; }
function syncTouch() { const now = new Set(); if (scene === 'race' && touchMode) for (const p of ptrs.values()) { const k = padAt(p); if (k && k !== 'horn') now.add(k); } for (const k of touchHeld) if (!now.has(k)) held.delete(k); for (const k of now) held.add(k); touchHeld = now; }
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); if (e.pointerType !== 'mouse') touchMode = true; audioInit(); if (ac && ac.state === 'suspended') ac.resume(); const p = toCanvas(e);
  for (let i = zones.length - 1; i >= 0; i--) { const z = zones[i]; if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) { z.fn(); return; } } // a tap on a button never also steers
  ptrs.set(e.pointerId, p); if (scene === 'race' && touchMode && padAt(p) === 'horn') pressed.add('horn'); syncTouch();
});
cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, toCanvas(e)); syncTouch(); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { ptrs.delete(e.pointerId); syncTouch(); });
cv.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseRace(); if (ac) ac.suspend(); } else if (ac) ac.resume(); });
addEventListener('resize', () => { fit(); if (MANUAL) draw(); });
function drawTouchPads() {
  const s = state, pad = (k, on, fn, dim) => { const [x, y, r] = PADS[k]; c.globalAlpha = dim ? 0.5 : 1; c.fillStyle = on ? 'rgba(255,214,107,0.62)' : 'rgba(22,18,32,0.42)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = on ? GOLD : 'rgba(246,236,214,0.7)'; c.lineWidth = 3; c.stroke(); fn(x, y, on ? INK : CREAM); c.globalAlpha = 1; };
  pad('left', held.has('left'), (x, y, q) => tri(x, y, 30, -1, q)); pad('right', held.has('right'), (x, y, q) => tri(x, y, 30, 1, q)); pad('down', held.has('down'), (x, y, q) => txt('BRAKE', x, y + 1, 15, q, 'center', 900)); pad('up', held.has('up'), (x, y, q) => txt('GAS', x, y + 1, 28, q, 'center', 900)); pad('horn', s.hornCd > tune.horn_cooldown - 0.25, (x, y, q) => txt('HORN', x, y + 1, 15, q, 'center', 900));
  pad('boost', s.boosting, (x, y, q) => txt('JOSH', x, y + 1, 19, q, 'center', 900), s.josh < 0.12); const [bx, by, br] = PADS.boost; c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath(); c.arc(bx, by, br + 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.josh); c.stroke();
  const b = PORT ? [W / 2 - 24, 22] : [W / 2 - 24, 40]; button(b[0], b[1], 48, 42, '', pauseRace, null, CREAM, 18); c.fillStyle = CREAM; c.fillRect(b[0] + 16, b[1] + 12, 5, 18); c.fillRect(b[0] + 27, b[1] + 12, 5, 18);
}

// ---------------- boot ----------------
const MANUAL = params.get('manual') === '1'; fit();
const qP = params.get('place'), qS = params.get('season'), qSc = params.get('scene');
if (qSc === 'figures') scene = 'figures'; else if (qSc === 'play' || qP) { const i = qP in PID ? PID[qP] : 0; sel = i; if (qS && SEASONS[qS]) newRace(PLACES[i].id, qS); else startStop(i); }
const now = () => (typeof window.GAME_CLOCK === 'function' ? window.GAME_CLOCK() : performance.now());
let last = now(), acc = 0, slowAvg = 0, slowN = 0;
const AUTO_LITE = !MANUAL && !params.get('lite') && typeof window.GAME_CLOCK !== 'function';
function watchSpeed(ms) { // a device that draws slowly drops to low detail, unless the player has chosen
  if (!AUTO_LITE || LITE || scene !== 'race' || ms > 250) { slowN = 0; return; }
  slowAvg = slowN ? slowAvg + (ms - slowAvg) * 0.04 : ms; if (++slowN < 120 || slowAvg < tune.slow_frame) return;
  slowN = 0; let chose = null; try { chose = localStorage.getItem(LITE_KEY); } catch (e) { /* no storage */ } if (!chose) setLite(true, true);
}
function frame() { const t = now(); watchSpeed(t - last); acc += Math.min(0.25, (t - last) / 1000); last = t; while (acc >= STEP) { update(STEP); acc -= STEP; } draw(); if (!MANUAL) requestAnimationFrame(frame); }
window.game = {
  get scene() { return scene === 'race' ? 'play' : scene; }, get state() { return state; }, get place() { return PL; },
  start(p, s) { newRace(p, s); }, level(i) { startStop(i); }, menu(m, i, f) { scene = 'menu'; mode = m; sel = i; if (f != null) freeS = f; }, placeNow,
  press(k) { const q = KEYS[k] || k; pressed.add(q); held.add(q); taps.add(q); }, hold(k, down = true) { const q = KEYS[k] || k; down ? held.add(q) : held.delete(q); },
  step(n = 1) { for (let i = 0; i < n; i++) update(STEP); draw(); }, sim(n = 1) { for (let i = 0; i < n; i++) update(STEP); },
  segAhead(n) { return segments[(findSegment(state.position + PLAYER_Z).index + n) % segments.length]; },
};
draw(); if (!MANUAL) requestAnimationFrame(frame);
})();
