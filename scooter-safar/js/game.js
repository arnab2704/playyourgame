// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do seasons that change the road's grip, and gap-squeezing that earns a boost, make each Indian place feel like a different ride?
// Date: 2026-12-15
// game.js: the road, the race, the screens. The road engine is Tuktuk Dash's, turned into a scooter's:
// grip that changes with the season, slick patches, gusts, speed breakers, and the Josh meter.
(() => {
'use strict';
let sharp = 1.75, W = 960, H = 540, PORT = false, XS = 480, YS = 270, CY = 270, RES = 1; // set by fit(): XS and YS scale the road, CY is the eye line
const STEP = 1 / 60, FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const cv = document.getElementById('c'); let c = cv.getContext('2d', { alpha: false });
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => (window.CONFIG[k] && typeof window.CONFIG[k] === 'object') ? window.CONFIG[k].value : window.CONFIG[k] });
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const SEED = params.has('seed') ? Number(params.get('seed')) : window.CONFIG.seed;
let rng = mulberry32(SEED);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const PNT = window.PAINT;

// ---------------- input ----------------
const held = new Set(), pressed = new Set(), taps = new Set();
const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'horn', KeyH: 'horn', ShiftLeft: 'boost', ShiftRight: 'boost', KeyB: 'boost', Enter: 'enter', KeyP: 'pause', Escape: 'pause', KeyM: 'mute', KeyR: 'restart', KeyZ: 'zoomin', KeyX: 'zoomout', KeyL: 'detail', KeyF: 'mode', KeyQ: 'prevS', KeyE: 'nextS', KeyG: 'shop', KeyT: 'traffic', KeyC: 'police' };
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
  whistle: () => { tone(2350, 0.14, 'square', 0.04, 2450); tone(2350, 0.42, 'square', 0.04, 2500, 0.2); }, caught: () => { tone(2350, 0.5, 'square', 0.035, 2300); [392, 330].forEach((f, i) => tone(f, 0.28, 'triangle', 0.09, null, 0.5 + i * 0.2)); },
  splash: () => noise(0.3, 0.28, 2600, 'bandpass', 700), gust: () => noise(1.1, 0.25, 350, 'bandpass', 1400),
  beep: hi => tone(hi ? 880 : 440, hi ? 0.5 : 0.18, 'square', 0.08), lap: () => [660, 880].forEach((f, i) => tone(f, 0.15, 'square', 0.06, null, i * 0.12)),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'square', 0.06, null, i * 0.13)), lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, null, i * 0.18)), click: () => tone(1200, 0.03, 'square', 0.04),
};
let siren = null;
function sirenSet(v) { // two falling and rising notes, louder as it closes in
  if (!ac || (!siren && !v)) return; if (!siren) { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 820; l.type = 'triangle'; l.frequency.value = 0.9; lg.gain.value = 260; f.type = 'lowpass'; f.frequency.value = 1500; g.gain.value = 0; l.connect(lg); lg.connect(o.frequency); o.connect(f); f.connect(g); g.connect(master); o.start(); l.start(); siren = g; }
  siren.gain.setTargetAtTime(v * vol(), ac.currentTime, 0.1);
}
function engineSet(on, sp = 0, boosting = false) {
  const k = on && scene === 'race' && state && state.cop; sirenSet(k ? 0.012 + 0.03 * clamp(1 - (k.gap || 0) / (20 * SEG), 0, 1) * (state.held > 0 ? 0.3 : 1) : 0); // a small two-stroke putter, higher than a tuktuk's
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
  if (!ac || !music.on) return; const fast = scene === 'race' && state && state.lap === LAPS() && state.countdown <= 0, e = 60 / (tune.music_bpm * (fast ? tune.music_final_lap_speedup : 1)) / 2;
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
  copbike: { w: 350, ar: 2.15, draw: (x, y, w, s) => PNT.copbike(c, x, y, w, s, vt) },
  goat: { w: 300, ar: 0.9, draw: (x, y, w, s) => PNT.goat(c, x, y, w, s, vt) }, ped: { w: 220, ar: 2.9, draw: (x, y, w, s) => PNT.ped(c, x, y, w, s, vt) }, drink: { w: 230, ar: 1.6, draw: (x, y, w, s) => PNT.drink(c, x, y, w, s, vt) },
};
for (const k in PNT.SIZES) SPR[k] = { w: PNT.SIZES[k][0], ar: PNT.SIZES[k][1], draw: (x, y, w, s) => PNT.scenery(c, k, x, y, w, s, rid, vt, LITE) };
// vehicles, people and animals in the distance are stamped from small pictures painted once; only the few close by are painted live
const FRAMES = { copbike: 4, scooty: 4, bike: 3, cycle: 6, rickshaw: 4, ped: 6 }, LEVELS = [48, 130, 300], TAU = Math.PI * 2, stamps = new Map(); let stampPx = 0, stampNew = 0, stampId = 0;
const clearStamps = () => { stamps.clear(); stampPx = 0; };
function drawThing(type, x, y, w, s) {
  const sp = SPR[type], size = w * Math.max(1, sp.ar) * RES; if (PNT.SIZES[type] || size > 300 || !s.z && type !== 'drink') return sp.draw(x, y, w, s);
  const lv = size <= 48 ? 0 : size <= 130 ? 1 : 2, n = size < 22 ? 1 : type === 'ped' && !s.crossing ? 1 : FRAMES[type] || 1, k = s.k || 0, turn = type === 'ped' ? vt * 12 * (s.walk || 0.4) : type === 'cycle' || type === 'rickshaw' ? s.z / 90 + k : vt * 10 + k * 2, f = n === 1 ? 0 : ((Math.floor(turn / TAU * n) % n) + n) % n;
  if (!s.sid) s.sid = ++stampId; const key = s.sid * 1000 + lv * 100 + n * 10 + f; let e = stamps.get(key);
  if (!e) {
    if (stampNew >= 3) return sp.draw(x, y, w, s); stampNew++; // spread the painting over frames
    const W0 = LEVELS[lv] / Math.max(1, sp.ar), cw = Math.ceil(W0 * 1.7), ch = Math.ceil(W0 * sp.ar * 1.2 + W0 * 0.12), cvs = document.createElement('canvas'); cvs.width = cw; cvs.height = ch; const main = c, t0 = vt, a = f / n * TAU; c = cvs.getContext('2d'); vt = type === 'ped' ? a / (12 * (s.walk || 0.4)) : type === 'drink' ? -k / 4 : (a - k * 2) / 10;
    try { sp.draw(cw / 2, ch - W0 * 0.12, W0, Object.assign({}, s, { lean: 0, z: type === 'ped' ? 0 : (a - k) * 90 || 1, spin: f / n })); } finally { c = main; vt = t0; }
    e = { cv: cvs, w: W0, fx: cw / 2, fy: ch - W0 * 0.12 }; stamps.set(key, e); stampPx += cw * ch; if (stampPx > 1.2e7) { const [k0, e0] = stamps.entries().next().value; stamps.delete(k0); stampPx -= e0.cv.width * e0.cv.height; }
  }
  const z = w / e.w; if (type === 'drink' && !PNT.RM) y += Math.sin(vt * 4 + k) * 0.08 * w;
  if (s.lean) { c.save(); c.translate(x, y); c.rotate(s.lean); c.drawImage(e.cv, -e.fx * z, -e.fy * z, e.cv.width * z, e.cv.height * z); c.restore(); } else c.drawImage(e.cv, x - e.fx * z, y - e.fy * z, e.cv.width * z, e.cv.height * z);
}
const LITE_KEY = 'scootersafar.detail';
let LITE = (() => { if (params.get('lite') === '1') return true; if (params.get('lite') === '0') return false; try { const v = localStorage.getItem(LITE_KEY); if (v) return v === 'low'; } catch (e) { /* no storage */ } return matchMedia('(pointer: coarse)').matches && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4); })();
PNT.setLite(LITE);
// how full the roads are: players found the full roads too crowded, so Light (fewer vehicles, people and animals) is the default
const TRAFFIC_KEY = 'scootersafar.traffic', TRAFFIC = ['Light', 'Normal', 'Busy'];
let TR = (() => { const q = TRAFFIC.findIndex(n => n.toLowerCase() === (params.get('traffic') || '').toLowerCase()); if (q >= 0) return q; try { const v = TRAFFIC.indexOf(localStorage.getItem(TRAFFIC_KEY)); if (v >= 0) return v; } catch (e) { /* no storage */ } return 0; })();
function setTraffic(i) { TR = (i + TRAFFIC.length) % TRAFFIC.length; try { localStorage.setItem(TRAFFIC_KEY, TRAFFIC[TR]); } catch (e) { /* ignore */ } sfx.click(); }
const trafficMul = () => [tune.traffic_light, 1, tune.traffic_busy][TR];
// the police in a race: Off (no checkposts, no chases), Normal (checkposts), Wanted (a patrol comes after you from the start)
const POLICE_KEY = 'scootersafar.police', POLICE = ['Off', 'Normal', 'Wanted'];
let PO = (() => { const q = POLICE.findIndex(n => n.toLowerCase() === (params.get('police') || '').toLowerCase()); if (q >= 0) return q; try { const v = POLICE.indexOf(localStorage.getItem(POLICE_KEY)); if (v >= 0) return v; } catch (e) { /* no storage */ } return 1; })();
function setPolice(i) { PO = (i + POLICE.length) % POLICE.length; try { localStorage.setItem(POLICE_KEY, POLICE[PO]); } catch (e) { /* ignore */ } sfx.click(); }
function setLite(v, auto) { LITE = v; PNT.setLite(v); if (!auto) try { localStorage.setItem(LITE_KEY, v ? 'low' : 'high'); } catch (e) { /* ignore */ } paintKey = null; fit(); if (state) say('Detail: ' + (v ? 'Low' : 'High'), 1); }

// ---------------- track ----------------
const SEG = 200, CAM_H = 1000, DRAW = 220, RUMBLE = 3, DEPTH = 1 / Math.tan(50 * Math.PI / 180), PLAYER_Z = CAM_H * DEPTH * 1.8;
let posts = [], segments = [], trackLength = 0, PL = PLACES[0], SN = seasonAt(PLACES[0], 'sard'), rid = 'goa:sard', COL = null, GRIP = 1;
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
  // police checkposts, from their own random so the rest of the road stays the same: a warning board, then a post
  posts = []; const pr = mulberry32(SEED + PID[PL.id] * 57 + 3), side = seaOn(1) ? -1 : seaOn(-1) ? 1 : pr() < 0.5 ? -1 : 1, nP = chaseLvl !== null || PO === 0 ? 0 : Math.round(careerLvl !== null && careerLvl < 4 ? Math.min(1, tune.police_posts) : tune.police_posts);
  for (let k = 0; k < nP; k++) { let best = null; for (let t = 0; t < 30; t++) { const i = Math.floor((k + 0.35 + pr() * 0.5) * segments.length / nP); let q = i < 130 || i > segments.length - 40 ? 50 : 0; for (let j = -tune.police_zone; j < 4; j++) { const e = segments[(i + j + segments.length) % segments.length]; q += Math.abs(e.curve) * 0.2 + (e.breaker || e.patch ? 2 : 0); } if (!best || q < best.q) best = { i, q }; }
    const i = best.i; posts.push({ i, id: k }); const put = (n, type, w, s = side, gap = 1.2) => segments[(n + segments.length) % segments.length].sprites.push({ type, offset: s * (gap + w / PL.roadWidth * 0.5), k, text: String(tune.police_limit) }); put(i, 'naka', 1500); put(i - 1, 'officer', 420, side, 1.06); put(i - Math.round(tune.police_warn * 0.6), 'copsign', 560); put(i - Math.round(tune.police_warn * 0.6), 'copsign', 560, -side); }
  PNT.decorate(segments, rid); PNT.warm(segments, rid);
}
const findSegment = z => segments[Math.floor(z / SEG) % segments.length], increase = (s, inc, max) => { let r = (s + inc) % max; if (r < 0) r += max; return r; };
function setColours() {
  fogMix.clear(); clearStamps();
  const L = PNT.look(rid), wet = SN.weather === 'rain', road = SN.snow ? PNT.mix(PL.road, '#dfe7f0', 0.5) : wet ? PNT.mix(PL.road, '#2e3844', 0.35) : PL.road;
  COL = { grass: [L.ground, L.groundDk], road: [road, PNT.mix(road, '#1c1220', 0.05)], rumble: PL.rumble, lane: PL.lane, fog: L.fog, dens: SN.dens, water: L.water, shore: PL.lake ? PNT.mix(L.ground, '#6a5a44', 0.2) : SN.snow ? '#eef2f6' : '#ecd9a8', L };
}

// ---------------- the race ----------------
let state = null, scene = 'menu', sel = 0, mode = 0, freeS = 2, pauseSel = 0, careerLvl = null, chaseLvl = null, raceArgs = null;
const LAPS = () => chaseLvl !== null ? tune.chase_laps : tune.laps, chasing = () => chaseLvl !== null, wanted = () => chaseLvl !== null || PO === 2;
const SAVE_KEY = 'scootersafar.v1', save = { stars: [], chase: [], best: {}, cash: 0, own: [], paint: 'orange', hat: 'sunny' };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && Array.isArray(s.stars)) { save.stars = s.stars.slice(0, PLACES.length); if (Array.isArray(s.chase)) save.chase = s.chase.slice(0, PLACES.length); save.best = s.best || {}; save.cash = Math.max(0, Number(s.cash) || 0); if (Array.isArray(s.own)) save.own = s.own.map(String); save.paint = s.paint || 'orange'; save.hat = s.hat || 'sunny'; } } catch (e) { /* no storage: progress lasts this visit */ }
const writeSave = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } };
const furthest = a => { let n = 0; while (n < PLACES.length - 1 && a[n] > 0) n++; return n; }, unlocked = () => furthest(save.stars), chaseOpen = () => furthest(save.chase); // index of the furthest open stop, and chase
sel = unlocked();
const ZOOMS = ['Close', 'Normal', 'Far', 'High'];
let zoomIdx = clamp(Math.round(tune.camera_zoom), 0, 3), zoomCur = zoomIdx;
const camDist = () => 1 + (zoomCur - 1) * tune.cam_dist_step, camHeight = () => Math.max(0.8, 1 + (zoomCur - 1) * tune.cam_height_step);
const HERO = { color: '#e8552e', top: '#fbeed2', shirt: '#2f8f9a', helmet: '#f2b81e', scarf: '#e0457a', bag: '#8a4a2a', load: 'bag', plate: 'SS 01', leg: '#3a4a6a', k: 1 };
// ---------------- the Dukaan: scooter paints and helmets for your savings. Looks only: nothing here rides faster ----------------
const SHOP = [
  [{ id: 'orange', name: 'Orange', color: '#e8552e', top: '#fbeed2' }, { id: 'mint', name: 'Mint', color: '#4ab89a', top: '#f6f2e0' }, { id: 'sky', name: 'Sky blue', color: '#4a9ad8', top: '#fdf4e0' }, { id: 'rani', name: 'Rani pink', color: '#d8307a', top: '#ffe0a0' },
    { id: 'haldi', name: 'Turmeric', color: '#f0b41e', top: '#6a3a2a' }, { id: 'jamun', name: 'Berry purple', color: '#6a3a9a', top: '#f2c8dc' }, { id: 'raat', name: 'Black night', color: '#2c3040', top: '#e8b84a' }, { id: 'sona', name: 'Gold', color: '#d8a02a', top: '#fff2c0' }],
  [{ id: 'sunny', name: 'Sunny', helmet: '#f2b81e' }, { id: 'tarbooz', name: 'Watermelon', helmet: '#4aa04a', hat: 'tarbooz' }, { id: 'phool', name: 'Flower', helmet: '#e0568a', hat: 'phool' }, { id: 'zebra', name: 'Zebra', helmet: '#f6f2ea', hat: 'zebra' },
    { id: 'taare', name: 'Stars', helmet: '#26346a', hat: 'taare' }, { id: 'aag', name: 'Fire', helmet: '#2a2630', hat: 'aag' }, { id: 'rangoli', name: 'Rangoli', helmet: '#7a2a6a', hat: 'rangoli' }, { id: 'taj', name: 'Maharaja', helmet: '#e8b434', hat: 'taj' }],
];
let shopTab = 0, shopSel = [0, 0], shopFx = 0;
const priceOf = (tab, i) => i ? Math.round((tab ? tune.helmet_price : tune.paint_price) * (1 + (i - 1) * tune.price_step) / 50) * 50 : 0, owns = (tab, i) => i === 0 || save.own.includes((tab ? 'h:' : 'p:') + SHOP[tab][i].id);
const wornAt = tab => Math.max(0, SHOP[tab].findIndex((q, i) => q.id === (tab ? save.hat : save.paint) && owns(tab, i)));
function applyLook() { const p = SHOP[0][wornAt(0)], h = SHOP[1][wornAt(1)]; Object.assign(HERO, { color: p.color, top: p.top, helmet: h.helmet, hat: h.hat || null }); for (const k in thumbs) delete thumbs[k]; }
const canBuyAny = () => SHOP.some((L, t) => L.some((q, i) => !owns(t, i) && priceOf(t, i) <= save.cash));
function openShop() { scene = 'shop'; shopSel = [wornAt(0), wornAt(1)]; sfx.click(); }
function shopAct() { // the one button: buy it, or put it on
  const t = shopTab, i = shopSel[t], q = SHOP[t][i], price = priceOf(t, i); if (!owns(t, i)) { if (save.cash < price) { sfx.lose(); return; } save.cash -= price; save.own.push((t ? 'h:' : 'p:') + q.id); sfx.win(); shopFx = 1; } else sfx.drink();
  save[t ? 'hat' : 'paint'] = q.id; applyLook(); writeSave();
}
function updateShop(dt) {
  shopFx = Math.max(0, shopFx - dt); const t = shopTab, i = shopSel[t]; if (pressed.has('pause') || pressed.has('shop')) { scene = 'menu'; sfx.click(); return; } if (pressed.has('mode') || pressed.has('prevS') || pressed.has('nextS')) { shopTab = 1 - t; sfx.click(); return; }
  const d = pressed.has('left') ? -1 : pressed.has('right') ? 1 : pressed.has('up') ? -4 : pressed.has('down') ? 4 : 0; if (d) { shopSel[t] = (i + d + 8) % 8; sfx.click(); } if (pressed.has('enter') || pressed.has('horn')) shopAct();
}
function drawShop() {
  drawMenu.back(); const t = shopTab, i = shopSel[t], q = SHOP[t][i], tm = performance.now() / 1000; c.fillStyle = 'rgba(18,14,28,0.35)'; c.fillRect(0, 0, W, H);
  txt('SHOP', W / 2, PORT ? 62 : 36, PORT ? 46 : 40, CREAM, 'center', 900); txt('Savings ' + rupees(save.cash), W - 24, PORT ? 22 : 36, 18, GOLD, 'right', 800);
  ['Scooters', 'Helmets'].forEach((l, k) => { const w = 130, x = W / 2 - w - 6 + k * (w + 12), y = PORT ? 94 : 64, on = t === k; if (on) { c.fillStyle = GOLD; rr(x, y, w, 32, 16); c.fill(); } else panel(x, y, w, 32, 0.6, 16); txt(l, x + w / 2, y + 17, 16, on ? INK : CREAM, 'center', 800); zone(x, y - 6, w, 44, () => { shopTab = k; sfx.click(); }); });
  // what you would look like
  const lx = PORT ? 18 : 24, ly = PORT ? 140 : 110, lw = PORT ? W - 36 : 280, lh = PORT ? 300 : H - ly - 58; panel(lx, ly, lw, lh, 0.66, 16); const p = SHOP[0][t ? wornAt(0) : i], h = SHOP[1][t ? i : wornAt(1)], me = Object.assign({}, HERO, { color: p.color, top: p.top, helmet: h.helmet, hat: h.hat || null, season: 'garmi', lean: PNT.RM ? 0 : Math.sin(tm * 1.6) * 0.04, spin: tm }), cx = lx + (PORT ? 130 : lw / 2), fy = ly + (PORT ? lh - 30 : lh - 106), z = PORT ? 118 : 112;
  { const a = c.createRadialGradient(cx, fy - 110, 10, cx, fy - 110, 150); a.addColorStop(0, 'rgba(255,226,150,' + (0.3 + shopFx * 0.5) + ')'); a.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = a; c.fillRect(Math.max(lx, cx - 150), ly + 4, Math.min(300, lw), lh - 8); } c.lineWidth = 1; PNT.scooty(c, cx, fy, z, me, tm);
  const own = owns(t, i), worn = own && wornAt(t) === i, price = priceOf(t, i), short = price - save.cash, bx = PORT ? lx + 270 : lx + 16, bw = PORT ? lw - 288 : lw - 32, by = ly + (PORT ? 190 : lh - 60); txt(q.name, PORT ? bx + bw / 2 : cx, PORT ? ly + 90 : by - 20, 22, GOLD, 'center', 900); if (PORT) txt(t ? 'Helmet' : 'Scooter paint', bx + bw / 2, ly + 120, 15, SOFT, 'center', 600);
  if (worn) { panel(bx, by, bw, 46, 0.5, 14); txt('You have this on', bx + bw / 2, by + 24, 16, LIME, 'center', 800); } else if (!own && short > 0) { panel(bx, by, bw, 46, 0.5, 14); txt(rupees(short) + ' more to buy', bx + bw / 2, by + 24, 16, SOFT, 'center', 800); } else button(bx, by, bw, 46, own ? 'Put it on' : 'Buy ' + rupees(price), shopAct, GOLD, INK, 19);
  // the shelf
  const gx = PORT ? 18 : lx + lw + 14, gy = PORT ? ly + lh + 14 : ly, gw = W - gx - (PORT ? 18 : 24), gp = 10, cw = (gw - gp * 3) / 4, ch = PORT ? 136 : (lh - gp) / 2;
  SHOP[t].forEach((o, k) => { const x = gx + (k % 4) * (cw + gp), y = gy + Math.floor(k / 4) * (ch + gp), on = k === i, mine = owns(t, k), w0 = wornAt(t) === k, pr = priceOf(t, k); c.fillStyle = mine ? '#fbf3e0' : '#eee2cc'; rr(x, y, cw, ch, 9); c.fill(); if (on) { c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke(); }
    const mx = x + cw / 2; c.save(); rr(x, y, cw, ch, 9); c.clip(); if (t) { const u = Math.min(cw, ch - 50) / 56; c.translate(mx, y + (ch - 46) / 2 + 6 + 170 * u); PNT.helmet(c, u, o, HERO.top); } else { const u = Math.min(cw * 0.8, (ch - 52) / 0.82); c.beginPath(); c.rect(x, y + 4, cw, ch - 48); c.clip(); PNT.scooty(c, mx, y + ch - 50, u, Object.assign({}, HERO, { color: o.color, top: o.top, season: 'garmi' }), 0); } c.restore();
    txt(o.name, mx, y + ch - 33, 15, INK, 'center', 800); txt(w0 ? 'On' : mine ? 'Yours' : rupees(pr), mx, y + ch - 14, 14, w0 ? '#2a7a3a' : mine ? '#6a5a4a' : pr <= save.cash ? '#b0441e' : '#8a7a6a', 'center', 800); zone(x, y, cw, ch, () => { shopSel[t] = k; sfx.click(); }); });
  if (PORT || touchMode) button(W - 146, H - 50, 122, 38, 'Back', () => { scene = 'menu'; sfx.click(); }, null, CREAM, 16); else { button(W - 146, H - 50, 122, 38, 'Back', () => { scene = 'menu'; sfx.click(); }, null, CREAM, 16); txt('Arrows choose · Enter buys or puts on · F scooters or helmets · Esc back', 24, H - 30, 14, SOFT, 'left', 600); }
}
const RIDERS = [
  { name: 'Bittu', color: '#3a8a5a', top: '#f6ecd6', shirt: '#e8c24a', helmet: '#3a5ac8', load: 'tiffin', plate: 'BT 07', scarf: '#e8622a', rivalCoat: '#4a8ac8' },
  { name: 'Zoya', color: '#d6409a', top: '#fbe0ec', shirt: '#7a4ab0', helmet: '#f6ecd6', load: 'guitar', plate: 'ZY 21', scarf: '#f2c20d', rivalCoat: '#9a5ac0' },
  { name: 'Appu', color: '#2f6cc4', top: '#f2f2f2', shirt: '#d8452f', helmet: '#2a2a30', load: 'parcel', plate: 'AP 44', scarf: '#2fa39a', rivalCoat: '#d85a3a' },
  { name: 'Pema', color: '#8ac0c8', top: '#8a3a34', shirt: '#b03a3a', helmet: '#d8402e', load: 'flowers', plate: 'PM 88', scarf: '#f2a20d', rivalCoat: '#3a9a7a' },
  { name: 'Jojo & Nani', color: '#f2c20d', top: '#2a6a4a', shirt: '#f2f2f2', helmet: '#2a8a5a', load: 'pillion', plate: 'JN 60', scarf: '#8a3a8a', rivalCoat: '#e87ab0' },
];
function addCar(car) { car.seg = findSegment(car.z); car.seg.cars.push(car); state.cars.push(car); }
function newRace(pid, sid, lvl = null, chase = null) {
  asked = false; // each ride may ask for the full screen again, in case the player left it
  PL = PLACES[PID[pid]]; SN = seasonAt(PL, sid); rid = pid + ':' + sid; careerLvl = lvl; chaseLvl = chase; raceArgs = [pid, sid, lvl, chase]; GRIP = typeof SN.grip === 'string' ? tune[SN.grip] : SN.grip; setColours(); buildTrack();
  const u = chase !== null ? chase / (PLACES.length - 1) : lvl === null ? tune.free_level : lvl / (PLACES.length - 1), pace = lerp(tune.rival_pace_start, tune.rival_pace_end, u), amount = lerp(tune.traffic_start, tune.traffic_end, u) * trafficMul();
  state = { upT: -9, t: 0, position: 0, playerX: 0, vx: 0, speed: 0, wobble: 0, dir: 1, down: 0, hop: 0, josh: 0.3, boosting: false, lap: 1, lapStart: 0, lapTimes: [], raceTime: 0, countdown: 3.5, hornCd: 0, honks: 0, falls: 0, bumps: 0, passes: 0, combo: 0, comboT: 0, slip: 0, shake: 0, gustT: tune.gust_every * 0.7, gust: null, cars: [], rivals: [], cop: null, copRest: 0, challans: [], escapes: 0, heat: 0, wantT: chase !== null ? tune.chase_delay : tune.wanted_delay, busted: false, limit: 0, slip2: null, finished: false, finishOrder: [], msg: '', msgT: 0, skyOff: 0, hillOff: 0, treeOff: 0, steer: 0, lastZ: 0, grace: 0 };
  if (chase === null) RIDERS.forEach((rv, i) => { const off = (i % 2 ? 0.42 : -0.42) * (PL.lanes === 1 ? 0.8 : 1), r = Object.assign({}, rv, { rival: true, type: 'scooty', season: sid, k: i * 1.7, z: (5 + i * 3.4) * SEG + PLAYER_Z, offset: off, targetOffset: off, speed: 0, skill: pace * (1 - tune.rival_spread / 2 + tune.rival_spread * i / (RIDERS.length - 1)) * (1 - (1 - GRIP) * 0.1), lap: 1, done: false, time: 0, w: 300 }); addCar(r); state.rivals.push(r); });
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
const startStop = i => newRace(PLACES[i].id, PLACES[i].home, i), startChaseStop = i => newRace(PLACES[i].id, PLACES[i].home, null, i), restartRace = () => newRace(...raceArgs);
const goNext = () => chasing() ? startChaseStop(state.nextLvl) : startStop(state.nextLvl);
const overlap = (x1, w1, x2, w2, pct = 1) => Math.abs(x1 - x2) < (w1 + w2) / 2 * pct;
function say(m, t = 1.8) { state.msg = m; state.msgT = t; }

function update(dt) {
  if (pressed.has('mute')) muted = !muted; if (pressed.has('detail')) setLite(!LITE); if (pressed.has('zoomin') || pressed.has('zoomout')) setZoom(zoomIdx + (pressed.has('zoomout') ? 1 : -1));
  zoomCur += (zoomIdx - zoomCur) * Math.min(1, dt * 6); musicSet(scene === 'menu' || scene === 'shop' || scene === 'race'); weatherSet();
  if (scene === 'menu') { if (pressed.has('traffic')) setTraffic(TR + 1); if (pressed.has('police')) setPolice(PO + 1); updateMenu(); } else if (scene === 'shop') updateShop(dt);
  else if (scene === 'pause') { if (pressed.has('up')) { pauseSel = (pauseSel + 2) % 3; sfx.click(); } if (pressed.has('down')) { pauseSel = (pauseSel + 1) % 3; sfx.click(); } if (pressed.has('pause')) scene = 'race'; else if (pressed.has('restart')) restartRace(); else if (pressed.has('enter') || pressed.has('horn')) pauseAction(pauseSel); }
  else if (scene === 'results') { state.anim += dt; if (pressed.has('enter')) { if (state.nextLvl != null) goNext(); else restartRace(); } else if (pressed.has('restart')) restartRace(); else if (pressed.has('pause')) toMenu(); }
  else if (scene === 'race') { if (pressed.has('restart')) restartRace(); else if (pressed.has('pause')) pauseRace(); else updateRace(dt); }
  pressed.clear(); for (const k of taps) held.delete(k); taps.clear();
}
function setZoom(z) { z = clamp(z, 0, 3); if (z === zoomIdx) return; zoomIdx = z; sfx.click(); if (state && scene === 'race') say('Camera: ' + ZOOMS[z], 1); }
function pauseRace() { if (scene !== 'race') return; scene = 'pause'; pauseSel = 0; engineSet(false); }
function toMenu() { scene = 'menu'; engineSet(false); const L = careerLvl !== null ? careerLvl : chaseLvl; if (L !== null) { mode = chasing() ? 2 : 0; sel = state && state.nextLvl != null ? state.nextLvl : L; } }
function pauseAction(i) { if (i === 0) scene = 'race'; else if (i === 1) restartRace(); else toMenu(); }
const cols = () => PORT ? 3 : 6, openStop = i => mode === 1 || i <= (mode === 2 ? chaseOpen() : unlocked());
function ride() { if (!openStop(sel)) { sfx.click(); return; } if (mode === 0) startStop(sel); else if (mode === 2) startChaseStop(sel); else newRace(PLACES[sel].id, SEASON_IDS[freeS]); }
function setMode(m) { if (mode !== m) { mode = m; sfx.click(); if (m === 1) freeS = SEASON_IDS.indexOf(PLACES[sel].home); else sel = Math.min(sel, m === 2 ? chaseOpen() : unlocked()); } }
function updateMenu() {
  const n = PLACES.length, d = pressed.has('left') ? -1 : pressed.has('right') ? 1 : pressed.has('up') ? -cols() : pressed.has('down') ? cols() : 0;
  if (d) { const k = cols(), row = Math.floor(sel / k), col = row % 2 ? k - 1 - sel % k : sel % k, rows = n / k; let r = row, q = col; if (Math.abs(d) > 1) r = (row + Math.sign(d) + rows) % rows; else { q += d; if (q < 0 || q >= k) { sel = (sel + (row % 2 ? -d : d) + n) % n; q = -1; } } if (q >= 0) sel = r * k + (r % 2 ? k - 1 - q : q); sfx.click(); } // the stops wind back and forth, so move by what is on screen
  if (pressed.has('shop')) { openShop(); return; }
  if (pressed.has('mode')) setMode((mode + 1) % 3);
  const q = pressed.has('prevS') ? -1 : pressed.has('nextS') ? 1 : 0; if (q) { if (mode === 0) setMode(1); freeS = (freeS + q + 5) % 5; sfx.click(); }
  if (pressed.has('enter') || pressed.has('horn')) ride();
}
function updateRace(dt) {
  const s = state, max = tune.max_speed; s.t += dt; if (s.msgT > 0) s.msgT -= dt; if (s.shake > 0) s.shake -= dt;
  if (s.countdown > 0) { s.steer = steerNow(); s.rev = held.has('up'); const a = Math.ceil(s.countdown - 0.5); s.countdown -= dt; const b = Math.ceil(s.countdown - 0.5); if (b !== a) sfx.beep(b <= 0); engineSet(true, held.has('up') ? 0.5 : 0.05); if (s.countdown <= 0) say(firstHint(), 3.2); return; }
  s.raceTime += dt; const pSeg = findSegment(s.position + PLAYER_Z), sp = s.speed / max, steerIn = steerNow(), hard = Math.abs(steerIn); s.steer = steerIn;
  // grip: the season's, and much less on a slick patch
  const pa = pSeg.patch, on = pa && s.hop <= 0 && Math.abs(s.playerX - pa.x) < pa.w + 0.04, grip = GRIP * (on ? tune.grip_patch : 1);
  if (on && s.patchId !== pa.id + s.lap * 1e5) { s.patchId = pa.id + s.lap * 1e5; if (sp > 0.25) { if (SN.patch === 'puddle') sfx.splash(); else noise(0.25, 0.14, 1200, 'bandpass'); s.patchFx = true; if (s.msgT <= 0 && !s.toldPatch) { s.toldPatch = true; say({ puddle: 'Puddle! Hold the bars straight.', ice: 'Ice! Hold the bars straight.', leaves: 'Slippery leaves! Hold straight.', sand: 'Sand! Hold the bars straight.', gravel: 'Loose gravel! Hold straight.' }[SN.patch]); } } }
  s.onPatch = on; if (!(s.held > 0)) s.position = increase(s.position, dt * s.speed, trackLength);
  const canBoost = !(s.held > 0) && held.has('boost') && s.josh > 0.001 && s.down <= 0 && (s.boosting || s.josh > 0.12);
  if (canBoost && !s.boosting) sfx.boost(); s.boosting = canBoost; if (s.boosting) s.josh = Math.max(0, s.josh - tune.josh_drain * dt);
  if (s.held > 0) { updateHeld(dt); updateCars(dt); lapCheck(sp); return; }
  if (s.down > 0) { s.down -= dt; s.speed = Math.max(0, s.speed - max * 1.8 * dt); s.vx = 0; if (s.down <= 0) { s.wobble = 0; s.grace = 1; s.upT = s.t; } }
  else {
    if (s.hop > 0) { s.hop -= dt; if (s.hop <= 0) sfx.land(); }
    const want = steerIn * tune.steer * Math.max(sp, 0.4); if (s.hop <= 0) s.vx += (want - s.vx) * Math.min(1, tune.steer_response * grip * dt);
    s.playerX += s.vx * dt - dt * tune.steer * sp * sp * pSeg.curve * tune.centrifugal;
    if (held.has('up') || s.boosting) s.speed += max * tune.accel * (s.boosting ? tune.boost_accel : 1) * (s.t - s.upT < 1 ? tune.fall_pickup : 1) * dt; else if (held.has('down')) s.speed -= max * tune.brake * (0.4 + 0.6 * grip) * dt; else s.speed -= max * tune.coast * dt;
    s.braking = held.has('down') && !held.has('up'); s.speed -= (pSeg.p2.world.y - pSeg.p1.world.y) / SEG * tune.hill_drag * max * 0.25 * dt;
    if (on && (SN.patch === 'sand' || SN.patch === 'gravel') && sp > 0.35) s.speed -= max * tune.sand_drag * dt;
    const over = clamp((sp - tune.wobble_start) / (1 - tune.wobble_start), 0, 1.4); let dw = -tune.wobble_fall;
    if (steerIn && over > 0) { dw = tune.wobble_rise * over * hard / Math.sqrt(GRIP); s.dir = Math.sign(steerIn); } if (on && sp > 0.35) dw = steerIn ? Math.max(0, dw) + tune.wobble_patch * sp * hard : 0.15; // a gentle slide wobbles less than full lock
    s.wobble = clamp(s.wobble + dw * dt, 0, 1.2);
    if (pSeg.breaker && s.hop <= 0 && s.breakSeg !== pSeg.index - 1) { s.breakSeg = pSeg.index; if (sp > tune.breaker_speed) { s.hop = tune.hop_time; s.wobble += tune.breaker_wobble; sfx.hop(); s.shake = 0.15; if (!s.toldBump) { s.toldBump = true; say('Speed breaker! Slow down or fly.'); } } }
    updateGust(dt);
    if (s.wobble >= 1) { s.down = tune.fall_time; s.falls++; s.wobble = 0; s.josh *= 0.5; s.speed *= 0.3; s.shake = 0.5; s.hop = 0; s.combo = 0; say('Slipped! Ease off the bars when it wobbles.'); sfx.fall(); }
  }
  if (Math.abs(s.playerX) > 1.03 && s.speed > max * tune.offroad_limit) s.speed -= max * 1.2 * dt; const lim = side => seaOn(side) ? 1.3 : 2; s.playerX = clamp(s.playerX, -lim(-1), lim(1));
  s.slip = Math.max(0, s.slip - dt); if (slipCheck()) s.slip = 0.5; const cap = max * (1 + (s.slip > 0 ? tune.slip_bonus : 0) + (s.boosting ? tune.boost_speed : 0)); if (s.speed > cap) s.speed = Math.max(cap, s.speed - max * 0.5 * dt); s.speed = Math.max(0, s.speed);
  s.hornCd -= dt; if (pressed.has('horn') && s.hornCd <= 0) honk(); s.grace = Math.max(0, s.grace - dt); s.comboT -= dt; if (s.comboT <= 0) s.combo = 0;
  const it = pSeg.item; if (it && it.got !== s.lap && Math.abs(it.x - s.playerX) < 0.26) { it.got = s.lap; s.josh = Math.min(1, s.josh + tune.josh_drink); sfx.drink(); pop({ nariyal: 'Coconut water!', chai: 'Hot chai!', nimbu: 'Lemon water!', lassi: 'Lassi!', kahwa: 'Kahwa!' }[it.kind]); s.drinkFx = true; }
  // touching traffic, riders or animals
  const pW = 260 / PL.roadWidth;
  if (s.down <= 0) hits: for (let n = 0; n < 2; n++) for (const car of segments[(pSeg.index + n) % segments.length].cars) {
    if (car.police) continue; const cw = car.w / PL.roadWidth * (car.obstacle ? 0.78 : 0.92); if ((s.grace > 0 && (car.obstacle || s.grace > 0.5)) || (car === s.hitCar && s.t - s.lastHit < tune.bump_grace)) continue;
    if (s.speed > car.speed && overlap(s.playerX, pW, car.offset, cw, 0.84)) {
      if (car.obstacle) { const fast = s.speed > max * 0.6; s.speed = Math.min(s.speed, max * 0.15); s.playerX += (s.playerX >= car.offset ? 1 : -1) * 0.14; s.grace = 0.5; if (car.type === 'ped' && fast) startChase('Knocked someone', tune.fine_knock); if (car.beast) (car.type === 'cow' ? sfx.moo : sfx.grunt)(); else { car.targetOffset = car.offset < s.playerX ? -1.35 : 1.35; car.crossing = true; car.walk = 1.4; } }
      else { s.speed = Math.max(car.speed * 0.8, s.speed * 0.5); let side = s.playerX >= car.offset ? 1 : -1; if (car.offset * side > 0.45) side = -side; s.playerX += side * tune.bump_nudge; s.vx = side * tune.bump_slide; } // a nudge toward the open side, so you are never stuck behind it
      s.position = increase(car.z, -PLAYER_Z - SEG * 0.6, trackLength); s.bumps++; s.combo = 0; s.wobble = Math.min(0.9, s.wobble + 0.25); s.shake = 0.25; s.lastHit = s.t; s.hitCar = car; sfx.bump(); break hits;
    }
  }
  updateCars(dt); updatePolice(dt); lapCheck(sp);
}
function lapCheck(sp) {
  const s = state, pz = increase(s.position, PLAYER_Z, trackLength);
  if (pz < s.lastZ - trackLength / 2) { s.lapTimes.push(s.raceTime - s.lapStart); s.lapStart = s.raceTime; if (s.lap >= LAPS()) { s.finished = true; s.finishOrder.push('You'); finishRace(); return; } s.lap++; say(s.lap === LAPS() ? 'Final lap!' : 'Lap ' + s.lap); sfx.lap(); }
  s.lastZ = pz; const seg = findSegment(s.position + PLAYER_Z); for (const [k, v] of [['skyOff', 0.001], ['hillOff', 0.002], ['treeOff', 0.003]]) s[k] = (s[k] + v * seg.curve * sp + 1) % 1;
  engineSet(true, Math.min(1.2, sp), s.boosting);
}
const firstHint = () => chasing() ? 'Police behind you! Squeeze through traffic to lose them' : careerLvl === 0 || careerLvl === null ? 'Squeeze past traffic to fill Boost, then ' + (touchMode ? 'hold BOOST' : 'hold Shift') : { rain: 'Wet road: steer early, brake early', snow: 'Snow: gentle on the bars', dust: 'Watch for the hot wind', leaf: 'Leaf piles are slippery', petal: 'Narrow road: find the gaps', mote: SN.foggy ? 'Thick fog: watch for tail lights' : 'Squeeze past traffic for Boost' }[SN.weather] || 'Ride well!';
// ---------------- police: break the limit at a checkpost, or knock someone down, and a patrol bike comes after you ----------------
const kmh = v => v / tune.max_speed * tune.top_kmh, rupees = n => '₹' + Math.round(n).toLocaleString('en-IN'), gapTo = (a, b) => { let d = a - b; if (d > trackLength / 2) d -= trackLength; if (d < -trackLength / 2) d += trackLength; return d; };
function startChase(why, fine, force = false) {
  const s = state; if (s.cop || (!force && s.copRest > 0) || s.down > 0 && why === 'Overspeeding' || PO === 0 && !chasing()) return; const me = increase(s.position, PLAYER_Z, trackLength), x = s.playerX > 0 ? -0.4 : 0.4;
  const cop = { police: true, type: 'copbike', z: increase(me, -(chasing() ? tune.chase_start : tune.police_start) * SEG, trackLength), offset: x, targetOffset: x, speed: tune.max_speed * 0.9, w: 300, k: 1, color: '#f4f4f0', shirt: '#b89a62', helmet: '#f6f6f2', plate: 'POLICE', leg: '#8a7046', why, fine, t: 0, nab: 0, seg: null, hunt: chasing() || why === 'Wanted' }; // a hunt: a chase, or Police: Wanted, rides by fairer rules
  addCar(cop); s.cop = cop; say(chasing() ? (s.heat ? 'Another patrol, and quicker!' : 'Police! Lose them in the traffic!') : why === 'Wanted' ? 'Police! You are wanted. Outrun them!' : 'Police! ' + why + '. Outrun them or pull over!', 2.4); sfx.whistle();
}
function endChase() { const s = state, i = s.cars.indexOf(s.cop); if (i >= 0) s.cars.splice(i, 1); const q = s.cop.seg.cars.indexOf(s.cop); if (q >= 0) s.cop.seg.cars.splice(q, 1); s.cop = null; s.copRest = tune.police_rest; s.wantT = chasing() ? tune.chase_rest : tune.police_rest; }
function updatePolice(dt) {
  const s = state, max = tune.max_speed, me = increase(s.position, PLAYER_Z, trackLength); s.copRest = Math.max(0, s.copRest - dt); s.limit = 0;
  for (const p of posts) { const d = gapTo(p.i * SEG, me) / SEG; if (d > 0 && d < tune.police_warn) { s.limit = tune.police_limit; s.limitIn = d; if (d < tune.police_warn - 1 && s.told !== p.id + s.lap * 10) { s.told = p.id + s.lap * 10; if (!s.cop) say('Police check ahead: ' + tune.police_limit + ' km/h', 2); }
    if (d < tune.police_zone && s.seen !== p.id + s.lap * 10 && s.down <= 0 && kmh(s.speed) > tune.police_limit + 2 && !s.cop) { s.seen = p.id + s.lap * 10; if (slipCheck()) pop('Hidden by the truck!'); else startChase('Overspeeding', tune.fine_speed); } } }
  if (wanted() && !s.cop && !s.finished) { s.wantT -= dt; if (s.wantT <= 0) startChase(chasing() ? 'Escaping' : 'Wanted', tune.fine_speed, true); } // Wanted, or a chase: the next patrol is never far away
  const c0 = s.cop; if (!c0) return; c0.t += dt; const gap = gapTo(me, c0.z), dx = s.playerX - c0.offset; c0.gap = gap; c0.hold = Math.max(0, (c0.hold || 0) - dt);
  // it rides a little quicker than you can without Josh, but must also find its way through the traffic
  let target = max * (tune.police_speed + (chasing() ? lerp(tune.chase_pace, tune.chase_pace_end, chaseLvl / (PLACES.length - 1)) + Math.min(s.heat, tune.chase_heat_max) * tune.chase_heat_step : 0) + clamp(gap / SEG / 30, 0, 1) * 0.1) * (c0.hold > 0 ? tune.police_held : 1); if (c0.hunt) { let worst = 0; for (let n = 2; n < 16; n++) worst = Math.max(worst, Math.abs(segments[(c0.seg.index + n) % segments.length].curve)); if (worst > 0) target *= Math.min(1, 0.95 / (tune.centrifugal * worst)) * (1 - (1 - GRIP) * 0.5); } // in a chase it takes the bends like everyone else
  if (gap < 1.5 * SEG) target = Math.min(target, s.speed + clamp(gap / SEG + 0.4, -1, 1) * max * 0.12);
  if (gap > 0) target = Math.min(target, s.speed + Math.sqrt(2.4 * max * gap) * 0.9 + max * 0.03); // brakes in time when you pull over
  const b = carAhead(c0, 14); let want = clamp(s.playerX + (s.playerX > 0 ? -0.42 : 0.42), -0.95, 0.95); if (gap > 5 * SEG && Math.abs(want) > 0.8) want *= 0.7; if (b && b !== c0) { const o = b.offset > 0 ? b.offset - 0.75 : b.offset + 0.75; want = clamp(o, -1.05, 1.05); if (Math.abs(b.offset - c0.offset) < 0.3 && gapTo(b.z, c0.z) < 5 * SEG) target = Math.min(target, (b.speed || 0) + max * 0.45); }
  c0.targetOffset = want; c0.lean = clamp((want - c0.offset) * 0.35, -0.2, 0.2); c0.speed = Math.max(0, c0.speed + clamp(target - c0.speed, -max * 1.6 * dt, max * 0.5 * dt));
  if (Math.abs(gap) < (s.speed < max * 0.2 ? 12 : 2.4) * SEG && Math.abs(dx) < (s.speed < max * 0.2 ? 2 : 0.75)) c0.nab = Math.min(1, c0.nab + dt / (c0.hunt ? tune.chase_catch : tune.police_catch) * (s.speed < max * 0.25 ? 3 : 1)); else c0.nab = Math.max(0, c0.nab - dt * 0.5);
  if (c0.nab >= 1) return caught();
  if (gap > tune.police_lose * SEG || c0.t > tune.police_time) { endChase(); s.escapes++; if (chasing()) s.heat++; s.josh = Math.min(1, s.josh + 0.25); s.msgT = 0; pop(chasing() ? 'Shook them off!' : 'Got away!'); sfx.lap(); }
}
function caught() {
  const s = state, c0 = s.cop, own = s.speed < tune.max_speed * 0.25 && s.down <= 0 && s.braking, n = s.challans.length, fine = c0.hunt ? tune.chase_fine : Math.round(c0.fine * Math.min(3, 1 + n * 0.5) * (own ? 0.5 : 1) / 10) * 10; s.challans.push({ why: c0.why, fine });
  s.held = tune.police_stop * (own ? 0.6 : 1); s.heldFor = s.held; s.slip2 = { why: c0.why, fine, own, n: n + 1 }; s.boosting = false; s.combo = 0; s.msgT = 0; s.wobble = 0; s.hop = 0; s.down = 0; c0.parked = true; sfx.caught();
}
function updateHeld(dt) { // pulled over: both roll to the kerb, the challan is written, then you go
  const s = state, max = tune.max_speed, side = s.playerX > 0 ? 1 : -1; s.held -= dt; s.speed = Math.max(0, s.speed - max * 1.4 * dt); s.position = increase(s.position, dt * s.speed, trackLength); s.vx = 0; s.playerX += clamp(side * 0.78 - s.playerX, -0.9 * dt, 0.9 * dt); s.steer = 0; s.braking = true;
  const c0 = s.cop, me = increase(s.position, PLAYER_Z, trackLength); c0.speed = clamp(s.speed + gapTo(me + 1.6 * SEG, c0.z) * 1.5, 0, max); c0.targetOffset = clamp(s.playerX - side * 0.5, -0.9, 0.9); c0.lean = 0;
  if (s.held <= 0) { endChase(); if (chasing()) s.wantT = tune.chase_rest_caught; s.slip2 = null; s.grace = 1.4; s.upT = s.t; s.braking = false; if (chasing() && s.challans.length >= tune.chase_strikes) { s.busted = true; finishRace(); return; } say(chasing() ? 'Caught ' + s.challans.length + ' of ' + tune.chase_strikes + '. Go!' : 'Paid. Off you go, and ride safe!', 1.6); }
}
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
    if (car.rival || car.police) continue; const d = Math.abs(car.offset - s.playerX); if (car.beast) { if (d < 0.6) beast = car.type; continue; }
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
      if (car.targetOffset != null) { const v = car.police ? 1.7 : car.type === 'bike' ? 0.6 : 0.9; car.offset += clamp(car.targetOffset - car.offset, -dt * v, dt * v); }
      if (car.police) car.z = increase(car.z, dt * car.speed, trackLength); else if (!car.rival) { const a = carAhead(car, 6); car.z = increase(car.z, dt * (a ? Math.min(car.speed, a.speed || 0) : car.speed), trackLength); }
    }
    car.seg = findSegment(car.z); if (old !== car.seg) { old.cars.splice(old.cars.indexOf(car), 1); car.seg.cars.push(car); }
    // a close pass: it was ahead, now it is behind, and you never touched it
    let dz = car.z - me; if (dz > trackLength / 2) dz -= trackLength; if (dz < -trackLength / 2) dz += trackLength;
    if (car.police) continue;
    if (Math.abs(dz) < 6 * SEG) {
      if (car.was > 0 && dz <= 0 && s.down <= 0 && sp > 0.4 && !(s.t - s.lastHit < 0.8)) { const gap = Math.abs(car.offset - s.playerX) - (260 + car.w * 0.92) / PL.roadWidth / 2 * 0.84; if (gap < tune.near_gap && Math.abs(s.playerX) < 1.1) { s.passes++; s.combo++; if (s.cop && !(s.held > 0)) s.cop.hold = tune.police_hold; s.comboT = 2.6; s.josh = Math.min(1, s.josh + tune.josh_pass * (car.obstacle ? 0.6 : 1)); sfx.near(s.combo); s.passFx = true; pop(car.rival ? 'Passed ' + car.name + '!' : s.combo > 1 ? 'Close! x' + s.combo : ['Squeezed!', 'Amazing!', 'Well done!'][s.passes % 3]); } }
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
  const before = r.z; r.z = increase(r.z, dt * r.speed, trackLength); if (r.z < before - trackLength / 2) { r.lap++; if (r.lap > LAPS()) { r.done = true; r.time = s.raceTime; s.finishOrder.push(r.name); } }
}
const progressOf = e => e === 'player' ? (state.lap - 1) * trackLength + increase(state.position, PLAYER_Z, trackLength) : (e.lap - 1) * trackLength + e.z;
function placeNow() { const s = state; if (s.finished) return s.finishOrder.indexOf('You') + 1; const me = progressOf('player'); return s.finishOrder.length + 1 + s.rivals.filter(r => !r.done && progressOf(r) > me).length; }
function finishChase() { // reach the finish to escape; caught too often and you are busted
  const s = state, n = s.challans.length; s.place = 0; s.bestLap = s.lapTimes.length ? Math.min(...s.lapTimes) : s.raceTime; s.nextLvl = null; s.anim = 0; s.msgT = 0; s.stars = s.busted ? 0 : Math.max(1, 3 - n);
  const key = 'chase:' + rid, o = save.best[key]; if (!s.busted && (!o || s.raceTime < o)) { save.best[key] = Math.round(s.raceTime * 100) / 100; s.record = !!o; }
  if (s.stars) { const was = chaseOpen(); save.chase[chaseLvl] = Math.max(save.chase[chaseLvl] || 0, s.stars); for (let i = 0; i < save.chase.length; i++) save.chase[i] = save.chase[i] || 0; s.unlockedNew = chaseOpen() > was; if (chaseLvl + 1 < PLACES.length) s.nextLvl = chaseLvl + 1; }
  s.prize = s.stars * tune.chase_prize; s.passPay = s.passes * tune.pass_pay; s.fines = s.challans.reduce((a, q) => a + q.fine, 0); s.net = s.prize + s.passPay - s.fines; save.cash = Math.max(0, save.cash + s.net); s.cop = null;
  writeSave(); scene = 'results'; engineSet(false); s.stars ? sfx.win() : sfx.lose();
  try { dispatchEvent(new CustomEvent('pyg:level', { detail: { level: 'chase-' + (chaseLvl + 1), label: PL.name + ' chase' } })); } catch (_) { /* the site's review box is optional */ }
}
function finishRace() {
  if (chasing()) return finishChase();
  const s = state; s.place = s.finishOrder.indexOf('You') + 1; s.bestLap = Math.min(...s.lapTimes); s.nextLvl = null; s.anim = 0; s.stars = s.place === 1 ? 3 : s.place === 2 ? 2 : s.place <= tune.podium ? 1 : 0; s.msgT = 0;
  const o = save.best[rid]; if (!o || s.raceTime < o) { save.best[rid] = Math.round(s.raceTime * 100) / 100; s.record = !!o; }
  if (careerLvl !== null && s.stars) { const was = unlocked(); save.stars[careerLvl] = Math.max(save.stars[careerLvl] || 0, s.stars); for (let i = 0; i < save.stars.length; i++) save.stars[i] = save.stars[i] || 0; s.unlockedNew = unlocked() > was; if (careerLvl + 1 < PLACES.length) s.nextLvl = careerLvl + 1; }
  s.prize = [tune.prize_1, tune.prize_2, tune.prize_3][s.place - 1] || tune.prize_rest; s.passPay = s.passes * tune.pass_pay; s.fines = s.challans.reduce((a, q) => a + q.fine, 0); s.net = s.prize + s.passPay - s.fines; save.cash = Math.max(0, save.cash + s.net); s.cop = null;
  writeSave(); scene = 'results'; engineSet(false); s.stars ? sfx.win() : sfx.lose();
  try { dispatchEvent(new CustomEvent('pyg:level', { detail: careerLvl !== null ? { level: careerLvl + 1, label: PL.name } : { level: 'free-ride', label: 'this ride' } })); } catch (_) { /* the site's review box is optional */ }
}

// ---------------- render ----------------
function project(p, cx, cy, cz) { const k = p.camera, s = p.screen; k.x = -cx; k.y = p.world.y - cy; k.z = p.world.z - cz; s.scale = DEPTH / k.z; s.x = Math.round(W / 2 + s.scale * k.x * XS); s.y = Math.round((CY - s.scale * k.y * YS) * RES) / RES; s.w = Math.round(s.scale * PL.roadWidth * XS); }
function poly(x1, y1, x2, y2, x3, y3, x4, y4, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.lineTo(x4, y4); c.closePath(); c.fill(); }
const band = (p1, p2, a, b, col) => poly(p1.x + p1.w * a, p1.y, p1.x + p1.w * b, p1.y, p2.x + p2.w * b, p2.y, p2.x + p2.w * a, p2.y, col);
const PATCH = { puddle: ['rgba(150,176,194,0.72)', 'rgba(232,242,248,0.6)'], ice: ['rgba(196,226,244,0.85)', 'rgba(255,255,255,0.9)'], leaves: ['rgba(196,98,34,0.78)', 'rgba(240,180,60,0.95)'], sand: ['rgba(232,204,140,0.85)', 'rgba(250,232,184,0.9)'], gravel: ['rgba(150,134,120,0.8)', 'rgba(206,192,172,0.95)'] };
const fogMix = new Map();
function fogged(col, lv) { if (!lv || col[0] !== '#') return col; let m = fogMix.get(col); if (!m) fogMix.set(col, m = []); return m[lv] || (m[lv] = PNT.mix(col, COL.fog, lv / 32)); } // fog mixed into the colour costs nothing to draw
function renderSegment(seg, q2, fog) {
  const q1 = seg.p1.screen, p1 = { x: q1.x, w: q1.w, y: q1.y + 1 }, p2 = q2, d = seg.dark, C = COL, h = q1.y - p2.y, over = p1.w > 40 || seg.patch || seg.breaker || seg.pool, lv = over || fog >= 0.995 ? 0 : Math.round((1 - fog) * 32), wave = lv ? 1 - lv / 32 : 1; if (lv >= 31 && !PL.sea) { c.fillStyle = C.fog; c.fillRect(0, p2.y, W, h + 1); return; } c.fillStyle = fogged(C.grass[d], lv); c.fillRect(0, p2.y, W, h + 1); // a pixel of overlap, drawn far to near, so no seams show
  if (PL.sea) for (const m of [-1, 1]) if (seaOn(m)) { const far1 = (m < 0 ? -p1.x : W - p1.x) / (p1.w || 1), far2 = (m < 0 ? -p2.x : W - p2.x) / (p2.w || 1), o1 = m * Math.max(1.7, Math.abs(far1)), o2 = m * Math.max(1.7, Math.abs(far2)); poly(p1.x + m * p1.w * 1.2, p1.y, p1.x + o1 * p1.w, p1.y, p2.x + o2 * p2.w, p2.y, p2.x + m * p2.w * 1.2, p2.y, fogged(C.shore, lv)); poly(p1.x + m * p1.w * 1.66, p1.y, p1.x + o1 * p1.w, p1.y, p2.x + o2 * p2.w, p2.y, p2.x + m * p2.w * 1.66, p2.y, fogged(C.water[d], lv)); c.globalAlpha = wave; const f = Math.sin(vt * 1.6 + seg.index * 0.35) * 0.05; band(p1, p2, m * (1.6 + f), m * (1.69 + f), 'rgba(255,255,252,0.78)'); if (h > 1 && seg.index % 3 === 0) { const q = 2 + ((seg.index * 37) % 50) / 12 + Math.sin(vt + seg.index) * 0.1; band(p1, p1.w > 30 ? { x: p1.x, w: p1.w, y: p1.y - Math.max(1.4, h * 0.2) } : p2, m * q, m * (q + 0.5), 'rgba(255,255,250,0.35)'); } c.globalAlpha = 1; }
  const r1 = 1 + 1 / 7; band(p1, p2, -r1, r1, fogged(C.rumble[d], lv)); band(p1, p2, -1, 1, fogged(C.road[d], lv));
  if (p1.w > 40) { band(p1, p2, -1, -0.9, 'rgba(40,24,30,0.13)'); band(p1, p2, 0.9, 1, 'rgba(40,24,30,0.13)'); if (SN.snow) { for (const m of [-0.55, 0.3]) band(p1, p2, m, m + 0.22, 'rgba(90,96,110,0.22)'); band(p1, p2, -1, -0.82, 'rgba(250,252,255,0.75)'); band(p1, p2, 0.82, 1, 'rgba(250,252,255,0.75)'); } if (SN.weather === 'rain') band(p1, p2, -0.5 + Math.sin(seg.index * 0.7) * 0.1, 0.1, 'rgba(190,210,224,0.1)'); }
  if (C.lane && d === 0 && PL.lanes > 1) for (let i = 1; i < PL.lanes; i++) { const x = -1 + 2 * i / PL.lanes; band(p1, p2, x - 0.013, x + 0.013, fogged(C.lane, lv)); }
  if (PL.lanes === 1) band(p1, p2, -0.16, 0.16, 'rgba(120,90,60,0.16)');
  if (seg.pool) band(p1, p2, seg.poolX - 0.8, seg.poolX + 0.8, seg.pool > 0 ? 'rgba(255,226,160,0.16)' : 'rgba(48,34,70,0.15)');
  if (seg.patch) { const q = seg.patch, n = segments[(seg.index + 1) % segments.length].patch, w2 = n && n.id === q.id ? n.w : q.w * 0.3, K = PATCH[SN.patch]; poly(p1.x + p1.w * (q.x - q.w), p1.y, p1.x + p1.w * (q.x + q.w), p1.y, p2.x + p2.w * (q.x + w2), p2.y, p2.x + p2.w * (q.x - w2), p2.y, K[0]); if (h > 2) { c.fillStyle = K[1]; for (let i = 0; i < 8; i++) { const a = ((seg.index * 31 + i * 47) % 97) / 97, b = ((seg.index * 17 + i * 29) % 89) / 89, y = p2.y + h * b, w = lerp(p2.w, p1.w, b), x = lerp(p2.x, p1.x, b) + w * (q.x + (a * 2 - 1) * q.w * 0.85); const z = Math.max(1, w * 0.012); if (SN.patch === 'puddle' || SN.patch === 'ice') c.fillRect(x - z * 4, y, z * 8, Math.max(1, z * 0.6)); else { c.beginPath(); c.ellipse(x, y, z * 1.3, Math.max(0.7, z * 0.55), i, 0, 7); c.fill(); } } } }
  if (seg.breaker) for (let i = 0; i < 10; i++) band(p1, p2, -1 + i * 0.2, -0.8 + i * 0.2, (i + (segments[(seg.index + 1) % segments.length].breaker ? 1 : 0)) % 2 ? '#f2c230' : '#2e2a30');
  if (over && fog < 0.995) { c.globalAlpha = 1 - fog; c.fillStyle = C.fog; c.fillRect(0, p2.y, W, h + 1); c.globalAlpha = 1; }
}
function renderSprite(type, scale, x, y, clipY, inst, fog = 1) {
  const sp = SPR[type], w = sp.w * scale * XS, h = w * sp.ar; if (w < 2.5 || y - h * 1.1 > clipY || x + w < -W * 0.1 || x - w > W * 1.1) return; const a = COL.dens > 6 ? clamp(fog * 1.35, 0, 1) : 1; if (a < 0.03) return;
  if (clipY >= y) { c.globalAlpha = a; drawThing(type, x, y, w, inst || {}); c.globalAlpha = 1; return; }
  c.save(); c.beginPath(); c.rect(0, 0, W, clipY); c.clip(); c.globalAlpha = a; drawThing(type, x, y, w, inst || {}); c.restore();
}
let acc = 0, paintKey = null, lastPaint = 0, leanV = 0, dustT = 0, horizonS = 0, visR = mulberry32(99), pdt = 0;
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
  stampNew = 0; const s = state, L = COL.L, moving = scene === 'race' && s.countdown <= 0 && s.down <= 0, ahead = moving ? acc : 0, camD = PLAYER_Z * camDist(), camH = CAM_H * camHeight(); vt = s.t;
  const posN = increase(s.position, s.speed * ahead, trackLength), camPos = increase(posN, PLAYER_Z - camD, trackLength), base = findSegment(camPos), bp = (camPos % SEG) / SEG, pSeg = findSegment(posN + PLAYER_Z), pp = ((posN + PLAYER_Z) % SEG) / SEG, playerY = lerp(pSeg.p1.world.y, pSeg.p2.world.y, pp), sp = s.speed / tune.max_speed;
  c.save(); if (s.shake > 0) { const k = PNT.RM ? 0.3 : 1; c.translate((visR() - 0.5) * 32 * s.shake * k, (visR() - 0.5) * 24 * s.shake * k); }
  const drawN = LITE ? Math.round(tune.lite_draw) : DRAW, vis = [], draws = []; let maxy = H, x = 0, dx = -(base.curve * bp);
  for (let n = 0; n < drawN; n++) {
    const seg = segments[(base.index + n) % segments.length], cz = camPos - (seg.index < base.index ? trackLength : 0); seg.clip = maxy; seg.fog = 1 / Math.exp(Math.pow(n / drawN, 2) * COL.dens);
    project(seg.p1, s.playerX * PL.roadWidth - x, playerY + camH, cz); project(seg.p2, s.playerX * PL.roadWidth - x - dx, playerY + camH, cz); x += dx; dx += seg.curve; vis.push(seg);
    if (seg.p1.camera.z <= DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) continue; const l = draws[draws.length - 1]; if (l && l.n === n - 1 && l.seg.p1.screen.y - l.p2.y < 2 && !seg.patch && !l.seg.patch && !seg.breaker && !l.seg.breaker) { l.p2 = seg.p2.screen; l.n = n; } else draws.push({ seg, p2: seg.p2.screen, n }); maxy = seg.p2.screen.y; // thin far strips are joined
  }
  const hz = Math.min(maxy, H * 0.7); horizonS = s._hz ? horizonS + (hz - horizonS) * 0.12 : hz; s._hz = true;
  c.fillStyle = L.sky[3]; c.fillRect(-20, -20, W + 40, H + 40); PNT.backdrop(c, rid, W, H, horizonS + 25, [s.skyOff, s.hillOff, s.treeOff], s.t, LITE);
  if (SN.foggy || SN.weather === 'rain' || SN.snow) { const g = c.createLinearGradient(0, horizonS - 240, 0, horizonS + 20), a = SN.foggy ? 0.92 : 0.45; g.addColorStop(0, PNT.rgba(COL.fog, 0)); g.addColorStop(1, PNT.rgba(COL.fog, a)); c.fillStyle = g; c.fillRect(-20, horizonS - 240, W + 40, 270); }
  c.fillStyle = COL.grass[0]; c.fillRect(-20, maxy, W + 40, H); for (let i = draws.length - 1; i >= 0; i--) renderSegment(draws[i].seg, draws[i].p2, draws[i].seg.fog);
  const psc = DEPTH / camD, ppy = CY - psc * lerp(pSeg.p1.camera.y, pSeg.p2.camera.y, pp) * YS, ppx = W / 2 + psc * (lerp(pSeg.p1.camera.x, pSeg.p2.camera.x, pp) + s.playerX * PL.roadWidth) * XS;
  paintStep(s, sp, ppx, ppy, psc); if (!PNT.RM) PNT.particlesDraw(c, rid);
  for (let n = vis.length - 1; n > 0; n--) {
    const seg = vis[n], a = seg.p1.screen, b = seg.p2.screen;
    if (n >= Math.floor(camD / SEG) - 1) {
      for (const q of seg.sprites) if (!(q.decor && LITE)) renderSprite(q.type, a.scale, a.x + a.scale * q.offset * PL.roadWidth * XS, a.y, seg.clip, q, seg.fog);
      if (seg.item && seg.item.got !== s.lap) renderSprite('drink', a.scale, a.x + a.w * seg.item.x, a.y, seg.clip, seg.item, seg.fog);
      for (const car of seg.cars) { const k = (car.z % SEG + (car.speed || 0) * ahead) / SEG, sc = lerp(a.scale, b.scale, k); if (car.rival) car.spin = car.z / 260; renderSprite(car.type, sc, lerp(a.x, b.x, k) + sc * car.offset * PL.roadWidth * XS, lerp(a.y, b.y, k), seg.clip, car, seg.fog); }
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
  const s = state, pw = 166; panel(12, 12, pw, 74); if (chasing()) { const lv = Math.min(5, s.heat + (s.cop ? 1 : 0)); txt('WANTED', 24, 36, 16, lv ? '#ff8a76' : CREAM, 'left', 900); for (let k = 0; k < 5; k++) star(116 + k * 12, 35, 5.5, k < lv); txt('Caught ' + s.challans.length + '/' + tune.chase_strikes + '   ' + fmtT(s.raceTime), 24, 71, 14, CREAM, 'left', 600); }
  else { txt(ord(placeNow()), 24, 40, 34, GOLD, 'left', 800); txt('of 6', 96, 46, 14, SOFT, 'left', 600); txt('Lap ' + Math.min(s.lap, LAPS()) + '/' + LAPS() + '   ' + fmtT(s.raceTime), 24, 71, 14, CREAM, 'left', 600); }
  panel(W - pw - 12, 12, pw, 74); txt(Math.round(s.speed / tune.max_speed * tune.top_kmh), W - 76, 40, 34, CREAM, 'right', 800); txt('km/h', W - 70, 46, 14, SOFT, 'left', 600); txt(PL.name + ' · ' + SN.name, W - 22, 71, 14, SOFT, 'right', 600);
  const px = PORT ? 24 : 200, w = PORT ? W - 48 : W - 400, py = PORT ? 100 : 22, total = LAPS() * trackLength; c.fillStyle = 'rgba(22,18,32,0.5)'; rr(px, py, w, 8, 4); c.fill(); c.strokeStyle = 'rgba(246,236,214,0.3)'; c.lineWidth = 1; c.stroke();
  const dot = (p, col, r) => { c.fillStyle = col; c.beginPath(); c.arc(px + w * clamp(p / total, 0, 1), py + 4, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,16,20,0.6)'; c.stroke(); }; for (const r of s.rivals) dot(r.done ? total : progressOf(r), r.color, 5); dot(progressOf('player'), GOLD, 7);
  const mw = 270, mx = W / 2 - mw / 2, my = PORT ? 124 : H - 62; panel(mx - 12, my - 9, mw + 24, 50, 0.5);
  meter('BOOST', mx, my, mw, s.josh, s.boosting ? '#ff9a3a' : s.josh > 0.12 ? GOLD : '#b89a5a', s.josh > 0.5 && !s.boosting ? (touchMode ? 'hold BOOST' : 'hold Shift') : ''); meter('WOBBLE', mx, my + 19, mw, s.wobble, s.wobble > 0.7 ? '#ff5a46' : s.wobble > 0.45 ? '#ffb43a' : LIME);
  if (s.slip > 0) txt('slipstream', W / 2, my - 22, 14, LIME, 'center', 800); if (s.wobble > 0.7 && s.down <= 0) txt('EASE OFF!', W / 2, PORT ? 285 : s.cop ? 188 : 112, 24, '#ff5a46', 'center', 900); drawPolice(s);
  (s.pops || []).forEach((p, i, A) => { if (p.t > 1) return; c.globalAlpha = Math.min(1, (1 - p.t) * 2.5); c.lineWidth = 5; c.strokeStyle = 'rgba(40,18,20,0.75)'; c.font = `900 25px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const y = CY - 62 - p.t * 22 - (A.length - 1 - i) * 30; c.strokeText(p.s, W / 2, y); c.fillStyle = GOLD; c.fillText(p.s, W / 2, y); c.globalAlpha = 1; });
  if (s.msgT > 0 && !(s.held > 0)) { c.globalAlpha = Math.min(1, s.msgT * 2); const size = PORT ? 18 : 20; c.font = `800 ${size}px ${FONT}`; const m = c.measureText(s.msg).width, y = PORT ? 186 : 124; panel(W / 2 - m / 2 - 18, y, m + 36, 42, 0.88); txt(s.msg, W / 2, y + 21, size, CREAM, 'center', 800); c.globalAlpha = 1; }
  if (s.countdown > 0) { const n = Math.ceil(s.countdown - 0.5); txt(n > 0 ? String(n) : 'GO!', W / 2, CY - 60, 88, n > 0 ? GOLD : LIME, 'center', 900); txt(PL.area + ' · ' + SN.name + ', ' + SN.en, W / 2, CY, 20, CREAM, 'center', 800); }
  if (touchMode) { if (scene === 'race') drawTouchPads(); } else if (!PORT) txt('Esc pause · R restart · Z/X camera · M ' + (muted ? 'unmute' : 'mute') + ' · L detail', 12, H - 11, 14, SOFT, 'left', 500);
}
function drawPolice(s) {
  if (s.limit && !(s.held > 0)) { const over = kmh(s.speed) > s.limit + 2, x = W - 52, y = PORT ? 142 : 126, z = over && !PNT.RM ? 1 + Math.sin(s.t * 12) * 0.05 : 1; if (over) { c.fillStyle = 'rgba(255,90,70,0.35)'; c.beginPath(); c.arc(x, y, 37 * z, 0, 7); c.fill(); } c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x, y, 27 * z, 0, 7); c.fill(); c.strokeStyle = '#d42a2a'; c.lineWidth = 6; c.stroke(); txt(s.limit, x, y + 1, 24, INK, 'center', 900); if (over) txt('SLOW!', x, y + 47, 15, '#ff6a54', 'center', 900); }
  const k = s.cop; if (!k) return;
  if (!(s.held > 0)) { // red and blue light from behind, then how close it is
    const b = PNT.RM ? 0.5 : 0.5 + 0.5 * Math.sin(s.t * 7), near = clamp(1.1 - (k.gap || 0) / (18 * SEG), 0.25, 1); for (const [m, col, a] of [[0, '255,60,50', b], [1, '60,110,255', 1 - b]]) { const x = m ? W : 0, q = c.createRadialGradient(x, H, 10, x, H, 260); q.addColorStop(0, 'rgba(' + col + ',' + (0.5 * a * near).toFixed(3) + ')'); q.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = q; c.fillRect(m ? W - 260 : 0, H - 260, 260, 260); }
    const w = 264, x = W / 2 - w / 2, y = PORT ? 236 : 86; panel(x, y, w, 32, 0.8); const m = Math.max(0, Math.round((k.gap || 0) / 100)); txt(k.hold > 0 ? 'POLICE · stuck in traffic' : m > 4 ? 'POLICE · ' + m + ' m behind' : 'POLICE · right beside you!', W / 2, y + 13, 14, k.nab > 0 ? '#ff8a76' : CREAM, 'center', 800); c.fillStyle = 'rgba(246,236,214,0.18)'; c.fillRect(x + 12, y + 23, w - 24, 4); c.fillStyle = '#ff5a46'; c.fillRect(x + 12, y + 23, (w - 24) * k.nab, 4); return; }
  // the challan
  const q = s.slip2, u = clamp((s.heldFor - s.held - 0.35) / 0.25, 0, 1); if (!q || u <= 0) return; const w = 290, h = 188, x = W / 2, y = (PORT ? H * 0.36 : 222) - (1 - u) * 60; c.save(); c.globalAlpha = u; c.translate(x, y); c.rotate(-0.035); c.fillStyle = 'rgba(20,10,20,0.4)'; rr(-w / 2 + 4, -h / 2 + 6, w, h, 6); c.fill(); c.fillStyle = '#fbf3df'; rr(-w / 2, -h / 2, w, h, 6); c.fill(); c.fillStyle = '#2f4a8a'; c.fillRect(-w / 2, -h / 2 + 8, w, 34); txt('TRAFFIC FINE', 0, -h / 2 + 26, 19, '#fbf3df', 'center', 900);
  txt(q.why, 0, -32, 18, INK, 'center', 800); txt(rupees(q.fine), 0, 2, 36, '#c22f24', 'center', 900); txt(chasing() ? 'Caught ' + q.n + ' of ' + tune.chase_strikes + (q.n >= tune.chase_strikes ? ': busted!' : '') : q.own ? 'Half fine: you pulled over yourself' : q.n > 1 ? 'Fine number ' + q.n + ' today: it costs more' : 'Comes out of your race money', 0, 34, 13, '#5a4a42', 'center', 700); if (s.heldFor - s.held > 1.1) { c.translate(100, 66); c.rotate(-0.2); c.strokeStyle = 'rgba(194,47,36,0.8)'; c.lineWidth = 3; rr(-34, -14, 68, 28, 5); c.stroke(); txt('PAID', 0, 1, 17, 'rgba(194,47,36,0.9)', 'center', 900); } c.restore();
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
drawMenu.back = () => {
  const hy = PORT ? H * 0.5 : H * 0.62, bg = 'darjeeling:basant', L = PNT.look(bg); thumb.busy = false;
  if (!drawMenu.bg || drawMenu.bg.width !== Math.round(W)) { const b = drawMenu.bg = document.createElement('canvas'); b.width = Math.round(W); b.height = Math.round(H); const g = b.getContext('2d'); g.fillStyle = L.sky[3]; g.fillRect(0, 0, W, H); PNT.backdrop(g, bg, W, H, hy, [0.1, 0.2, 0.3], 0, false); const q = g.createLinearGradient(0, hy + 10, 0, H); q.addColorStop(0, '#86b366'); q.addColorStop(1, '#4c7b43'); g.fillStyle = q; g.fillRect(0, hy + 8, W, H); const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, 'rgba(18,14,28,0.16)'); d.addColorStop(0.3, 'rgba(18,14,28,0.28)'); d.addColorStop(1, 'rgba(18,14,28,0.56)'); g.fillStyle = d; g.fillRect(0, 0, W, H); g.globalAlpha = tune.paint_grain; g.drawImage(PNT.paper(Math.round(W), Math.round(H)), 0, 0); thumb.busy = true; }
  c.drawImage(drawMenu.bg, 0, 0, W, H);
};
function drawMenu() {
  drawMenu.back(); const t = performance.now() / 1000, m = PNT.RM ? 0 : t;
  c.save(); c.shadowColor = 'rgba(30,18,30,0.6)'; c.shadowBlur = 12; c.shadowOffsetY = 3; txt('SCOOTER SAFAR', W / 2, PORT ? 62 : 40, PORT ? 50 : 46, CREAM, 'center', 900); c.restore();
  ['Journey', 'Free ride', 'Chase'].forEach((l, i) => { const w = 124, x = W / 2 - (w * 3 + 24) / 2 + i * (w + 12), y = PORT ? 94 : 72, on = mode === i; if (on) { c.fillStyle = GOLD; rr(x, y, w, 32, 16); c.fill(); } else panel(x, y, w, 32, 0.55, 16); txt(l, x + w / 2, y + 17, 16, on ? INK : CREAM, 'center', 800); zone(x, y - 6, w, 44, () => setMode(i)); });
  { const w = 168, x = PORT ? W / 2 - w - 6 : W - w - 20, y = PORT ? H - 82 : 18, hot = canBuyAny(); button(x, y, w, 40, '', openShop, hot ? GOLD : null, CREAM, 16); txt('Shop  ' + rupees(save.cash), x + w / 2, y + 21, 16, hot ? INK : GOLD, 'center', 900); }
  { const w = 168, x = PORT ? W / 2 + 6 : W - w - 20, y = PORT ? H - 82 : 66; button(x, y, w, PORT ? 40 : 34, 'Traffic: ' + TRAFFIC[TR], () => setTraffic(TR + 1), null, CREAM, 15); }
  { const w = 168, x = PORT ? W / 2 - w / 2 : 20, y = PORT ? H - 130 : 84; button(x, y, w, PORT ? 40 : 34, 'Police: ' + POLICE[PO], () => setPolice(PO + 1), PO === 2 && mode !== 2 ? '#ff8a76' : null, PO === 2 && mode !== 2 ? INK : CREAM, 15); }
  const R = cardRects(), un = unlocked();
  // the road that joins the stops
  c.lineJoin = 'round'; for (const [w, col, dash] of [[15, 'rgba(60,44,50,0.85)', []], [2, '#f2e2b8', [9, 8]]]) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); R.forEach((r, i) => { const x = r.x + r.w / 2, y = r.y + r.h / 2; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); } c.setLineDash([]);
  R.forEach((r, i) => {
    const p = PLACES[i], on = i === sel, open = openStop(i), tc = thumb(keyFor(i)), k = on && !PNT.RM ? Math.sin(m * 3) * 1.2 : 0; c.save(); c.translate(0, on ? -3 + k * 0.5 : 0);
    c.fillStyle = 'rgba(20,10,20,0.35)'; rr(r.x + 2, r.y + 4, r.w, r.h, 7); c.fill(); c.fillStyle = '#fbf3e0'; rr(r.x, r.y, r.w, r.h, 7); c.fill(); if (on) { c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke(); }
    c.save(); rr(r.x + 5, r.y + 5, r.w - 10, r.h - 32, 4); c.clip(); if (tc) { const z = Math.max((r.w - 10) / 340, (r.h - 32) / 190); c.drawImage(tc, r.x + r.w / 2 - 170 * z, r.y + r.h - 27 - 190 * z, 340 * z, 190 * z); } else { c.fillStyle = PNT.look(keyFor(i)).sky[1]; c.fillRect(r.x, r.y, r.w, r.h); }
    if (!open) { c.fillStyle = 'rgba(30,22,36,0.62)'; c.fillRect(r.x, r.y, r.w, r.h); lock(r.x + r.w / 2, r.y + (r.h - 24) / 2, 13); } c.restore();
    txt((i + 1) + '. ' + p.name, r.x + 8, r.y + r.h - 13, p.name.length > 9 ? 13.5 : 15, INK, 'left', 800); const got = mode === 2 ? save.chase[i] : mode === 0 ? save.stars[i] : 0; if (open && got) for (let q = 0; q < got; q++) star(r.x + r.w - 13 - q * 15, r.y + r.h - 14, 7.5, true); c.restore();
    zone(r.x, r.y, r.w, r.h, () => { if (sel === i) ride(); else { sel = i; sfx.click(); } });
  });
  // what waits at the chosen stop
  const p = PLACES[sel], sid = mode === 1 ? SEASON_IDS[freeS] : p.home, S = seasonAt(p, sid), last = R[R.length - 1], y = R[6] && !PORT ? R[6].y + R[6].h + 12 : last.y + last.h + 12, pw = Math.min(W - 36, 740), x = W / 2 - pw / 2, ph = PORT ? 150 : 84; panel(x, y, pw, ph, 0.72, 14);
  const a = PORT ? 'center' : 'left', tx = PORT ? W / 2 : x + 20; txt(p.name + ' · ' + p.area, tx, y + 24, PORT ? 20 : 21, GOLD, a, 900); txt(S.name + '  ·  ' + ['one narrow lane', 'two lanes', 'three lanes'][p.lanes - 1], tx, y + 48, 15, CREAM, a, 700);
  const watch = [{ puddle: 'puddles', ice: 'ice', leaves: 'leaf piles', sand: 'sand', gravel: 'loose gravel' }[S.patch], S.gust && S.gust.toLowerCase() + ' gusts', S.foggy && 'thick fog', { camel: 'camels', yak: 'yaks', cow: 'cows' }[p.animals[0][0]]].filter(Boolean); txt('Watch for ' + watch.slice(0, -1).join(', ') + (watch.length > 1 ? ' and ' : '') + watch[watch.length - 1], tx, y + 68, 14, SOFT, a, 600);
  const open = openStop(sel), bt = save.best[(mode === 2 ? 'chase:' : '') + p.id + ':' + sid]; if (PORT) { if (bt) txt('Your best ' + fmtT(bt), W / 2, y + 90, 14, LIME, 'center', 700); } else if (bt) txt('Best ' + fmtT(bt), x + pw - 204, y + 24, 14, LIME, 'right', 700);
  const bw = PORT ? 220 : 176, bx = PORT ? W / 2 - 110 : x + pw - bw - 12, by = PORT ? y + 102 : y + 18; if (open) button(bx, by, bw, PORT ? 40 : 48, 'GO!', ride, GOLD, INK, 22); else { panel(bx, by, bw, PORT ? 40 : 48, 0.6, 14); txt(mode === 2 ? 'Escape at chase ' + (chaseOpen() + 1) : 'Finish top 3 at stop ' + (un + 1), bx + bw / 2, by + (PORT ? 20 : 24), 14, SOFT, 'center', 700); }
  if (mode === 1) { const n = 5, cw = PORT ? (W - 36 - 24) / 5 : 108, X = W / 2 - (cw * n + 6 * 4) / 2, Y = y + ph + 10; SEASON_IDS.forEach((id, i) => { const on = i === freeS; if (on) { c.fillStyle = LIME; rr(X + i * (cw + 6), Y, cw, 34, 10); c.fill(); } else panel(X + i * (cw + 6), Y, cw, 34, 0.6, 10); txt(SEASONS[id].name, X + i * (cw + 6) + cw / 2, Y + 18, 15, on ? INK : CREAM, 'center', 800); zone(X + i * (cw + 6), Y - 4, cw, 42, () => { freeS = i; sfx.click(); }); }); }
  else txt(mode === 2 ? 'Lose the police and reach the finish. Caught ' + tune.chase_strikes + ' times and you are out' : 'Finish in the top 3 to open the next stop', W / 2, y + ph + 22, 15, CREAM, 'center', 700);
  const fy = H - 22; if (touchMode) { button(TURN ? 92 : 14, H - 48, 124, 36, muted ? 'Sound: off' : 'Sound: on', () => { muted = !muted; }, null, CREAM, 14); button(W - 138, H - 48, 124, 36, 'Detail: ' + (LITE ? 'low' : 'high'), () => setLite(!LITE), null, CREAM, 14); }
  else if (PORT) { txt('Arrows pick · Enter rides · F mode · Q/E season · G shop · T traffic · C police', W / 2, fy, 14, SOFT, 'center', 600); } else txt('Arrows pick a stop · Enter rides · F mode · Q/E season · G shop · T traffic · C police · Race: arrows, Space horn, Shift boost', W / 2, fy, 14, SOFT, 'center', 600);
}
function lock(x, y, r) { c.strokeStyle = CREAM; c.lineWidth = r * 0.3; c.beginPath(); c.arc(x, y - r * 0.35, r * 0.55, Math.PI, 0); c.lineTo(x + r * 0.55, y); c.moveTo(x - r * 0.55, y - r * 0.35); c.lineTo(x - r * 0.55, y); c.stroke(); c.fillStyle = CREAM; rr(x - r * 0.85, y - r * 0.1, r * 1.7, r * 1.25, r * 0.25); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, y + r * 0.4, r * 0.2, 0, 7); c.fill(); }
function drawResults() {
  render(); const s = state, a = s.anim || 0, good = s.stars > 0, ch = chasing(), done = good && (ch ? chaseLvl : careerLvl) === PLACES.length - 1; c.fillStyle = good ? 'rgba(30,14,24,0.5)' : 'rgba(16,12,32,0.66)'; c.fillRect(0, 0, W, H);
  const w = Math.min(W - 36, 560), h = PORT ? 548 : 448, x = W / 2 - w / 2, y = Math.max(16, H / 2 - h / 2), T = H / 2 - h / 2 < 16 ? 16 : y; panel(x, T, w, h, 0.78, 18);
  txt(ch ? (done ? 'EVERY CHASE WON!' : s.busted ? 'BUSTED!' : 'ESCAPED!') : done ? 'JOURNEY COMPLETE!' : s.place === 1 ? 'WELL DONE!' : ord(s.place) + ' place', W / 2, T + 44, 42, good ? GOLD : CREAM, 'center', 900); txt(PL.name + ' · ' + SN.name + (ch ? ' · Police chase' : ''), W / 2, T + 78, 16, SOFT, 'center', 700);
  for (let k = 0; k < 3; k++) { const u = clamp((a - 0.3 - k * 0.25) / 0.3, 0, 1), got = s.stars > k, z = got ? (u > 0 ? 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2) : 0.01) : 1; c.save(); c.translate(W / 2 - 62 + k * 62, T + 122); c.scale(z, z); if (got) { const g = c.createRadialGradient(0, 0, 4, 0, 0, 46); g.addColorStop(0, 'rgba(255,214,110,0.5)'); g.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = g; c.fillRect(-46, -46, 92, 92); } star(0, 0, 25, got); c.restore(); }
  const order = [...s.finishOrder]; for (const r of [...s.rivals].sort((p, q) => progressOf(q) - progressOf(p))) if (!order.includes(r.name)) order.push(r.name); const lx = x + 34, rx = x + w - 34, y0 = T + 172;
  if (ch) [['Patrols shaken', s.escapes], ['Times caught', s.challans.length + '/' + tune.chase_strikes], ['Top wanted level', Math.min(5, s.heat + 1)]].forEach(([k, v], i) => txt(k + '  ' + v, lx, y0 + i * 25, 17, i === 1 && s.busted ? '#ff8a76' : CREAM, 'left', 700));
  else order.forEach((n, i) => { const me = n === 'You', r = RIDERS.find(q => q.name === n), yy = y0 + i * 25; c.fillStyle = me ? HERO.color : r.color; c.beginPath(); c.arc(lx + 6, yy, 6, 0, 7); c.fill(); txt(ord(i + 1) + '  ' + n, lx + 22, yy, 17, me ? GOLD : CREAM, 'left', me ? 900 : 700); });
  [['Time', fmtT(s.raceTime) + (s.record ? ' (best!)' : '')], ...(ch ? [] : [['Best lap', fmtT(s.bestLap)]]), ['Close passes', s.passes], ['Falls', s.falls], ['Bumps', s.bumps], ['Fines', s.challans.length]].forEach(([k, v], i) => txt(k + '  ' + v, rx, y0 + i * 25, 16, CREAM, 'right', 600));
  { const big = !PORT, line = 'Prize ' + rupees(s.prize) + '  +  passes ' + rupees(s.passPay) + (s.fines ? '  −  fines ' + rupees(s.fines) : ''); txt(line + '  =  ' + (s.net < 0 ? '−' : '') + rupees(Math.abs(s.net)), W / 2, y0 + 160, big ? 16 : 14, s.net < 0 ? '#ff8a76' : GOLD, 'center', 800); }
  if (s.unlockedNew) txt((ch ? 'New chase: ' : 'New stop: ') + PLACES[s.nextLvl].name + ', in ' + SEASONS[PLACES[s.nextLvl].home].name, W / 2, y0 + 190, 18, LIME, 'center', 800); else if (ch && !good) txt('Escape the police to open the next chase', W / 2, y0 + 190, 16, SOFT, 'center', 600); else if (careerLvl !== null && !good) txt('Finish in the top 3 to open the next stop', W / 2, y0 + 190, 16, SOFT, 'center', 600);
  const opts = (s.nextLvl != null ? [[ch ? 'Next chase' : 'Next stop', goNext]] : []).concat([['Ride again', restartRace], ['All stops', toMenu]]), n = opts.length, bw = PORT ? w - 68 : 156; opts.forEach(([l, fn], i) => PORT ? button(x + 34, T + h - 12 - (n - i) * 48, bw, 42, l, fn, i ? null : GOLD, i ? CREAM : INK, 18) : button(W / 2 - (n * bw + (n - 1) * 14) / 2 + i * (bw + 14), T + h - 62, bw, 46, l, fn, i ? null : GOLD, i ? CREAM : INK, 18));
}
function drawPause() { c.fillStyle = 'rgba(18,14,28,0.55)'; c.fillRect(0, 0, W, H); const ph = touchMode ? 392 : 340, y0 = H / 2 - ph / 2; panel(W / 2 - 170, y0, 340, ph, 0.76, 16); txt('Paused', W / 2, y0 + 44, 42, CREAM, 'center', 900); ['Resume', 'Restart race', 'All stops'].forEach((l, i) => { const y = y0 + 90 + i * 56, on = i === pauseSel; zone(W / 2 - 130, y - 4, 260, 52, () => pauseAction(i)); c.fillStyle = on ? GOLD : 'rgba(246,236,214,0.12)'; rr(W / 2 - 130, y, 260, 44, 12); c.fill(); txt(l, W / 2, y + 23, 19, on ? INK : CREAM, 'center', 800); }); button(W / 2 - 130, y0 + 268, 102, 44, muted ? 'Sound: off' : 'Sound: on', () => { muted = !muted; }, null, CREAM, 15); button(W / 2 - 20, y0 + 268, 150, 44, 'Camera: ' + ZOOMS[zoomIdx], () => setZoom((zoomIdx + 1) % 4), null, CREAM, 13); if (touchMode) button(W / 2 - 130, y0 + 324, 260, 44, STICK ? 'Steering: joystick' : 'Steering: slider', () => setStick(!STICK), null, CREAM, 15); }
function drawFigures() {
  rid = params.get('look') || 'jaipur:sharad'; c.fillStyle = '#e9dcc4'; c.fillRect(0, 0, W, H); const L = [['You', 'scooty', Object.assign({}, HERO, { season: 'sharad' })], ...RIDERS.map((r, i) => [r.name, 'scooty', Object.assign({}, r, { season: 'sharad', k: i })])];
  for (const k of ['auto', 'bus', 'taxi', 'car', 'jeep', 'truck', 'scooter', 'bike', 'cycle', 'rickshaw', 'cart', 'tractor', 'cow', 'camel', 'yak', 'goat', 'ped', 'copbike']) L.push([k, k, { k: 1, pillion: k === 'bike' ? '#e86aa0' : null }]); for (const k of ['chai', 'nariyal', 'nimbu', 'lassi', 'kahwa']) L.push([k, 'drink', { kind: k }]); if (params.get('page') === '2') { L.length = 0; for (const k of Object.keys(PNT.SIZES)) if (PNT.SC[k]) L.push([k, k, { k: 1, color: '#e9a96a', text: k === 'milestone' ? 'SAFAR 12' : 'CHAI EXPRESS' }]); }
  const n = params.get('page') === '2' ? 12 : 10, rows = Math.ceil(L.length / n), cw = W / n, rh = H / rows; L.forEach(([name, k, s], i) => { const x = cw * (i % n + 0.5), y = rh * Math.floor(i / n) + rh - 24, sp = SPR[k], w = Math.min(cw * 0.8, (rh - 40) / sp.ar); sp.draw(x, y, w, s); txt(name, x, y + 14, 12, INK, 'center', 700); });
}
function draw() { c.setTransform(RES, 0, 0, RES, 0, 0); zones = []; if (scene === 'menu') drawMenu(); else if (scene === 'shop') drawShop(); else if (scene === 'race') render(); else if (scene === 'pause') { render(); drawPause(); } else if (scene === 'results') drawResults(); else if (scene === 'figures') drawFigures(); if (TURN && scene === 'menu') turnHint(); }
function turnHint() { // readable while the phone is still upright, gone after a few seconds
  const t = performance.now() / 1000; if (!turnT) turnT = t; const a = clamp(3.6 - (t - turnT), 0, 1); if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(18,14,28,0.72)'; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); panel(-190, -150, 380, 300, 0.9, 20);
  c.save(); c.translate(0, -44); c.rotate(PNT.RM ? -Math.PI / 2 : -Math.PI / 2 * clamp((t - turnT) % 1.8 / 0.8, 0, 1)); c.fillStyle = CREAM; rr(-30, -52, 60, 104, 10); c.fill(); c.fillStyle = '#3a6a8a'; c.fillRect(-24, -42, 48, 80); c.restore(); txt('Turn your phone sideways', 0, 62, 24, CREAM, 'center', 800); txt('Scooter Safar plays in landscape', 0, 98, 17, SOFT, 'center', 600); c.restore();
}

// ---------------- touch and the window ----------------
let TURN = false, turnT = 0, asked = false, touchMode = matchMedia('(pointer: coarse)').matches || params.get('touch') === '1', zones = [];
const zone = (x, y, w, h, fn) => zones.push({ x, y, w, h, fn });
function button(x, y, w, h, label, fn, bg, fg, size) { if (bg) { c.fillStyle = bg; rr(x, y, w, h, 14); c.fill(); } else panel(x, y, w, h, 0.6, 14); txt(label, x + w / 2, y + h / 2 + 1, size, fg, 'center', 900); zone(x - 4, y - 4, w + 8, h + 8, fn); }
let PADS = {}, SLIDER = [0, 0, 0, 0]; // SLIDER: the steering pad's centre x, y and half width, height
// phones steer with a joystick that starts wherever the left thumb lands, or with the older slider (the pause menu has the choice).
// either way: how far from where the thumb landed sets how hard you steer, and lifting it rides straight
const STICK_KEY = 'scootersafar.stick'; let STICK = (() => { const q = params.get('stick'); if (q === '1' || q === '0') return q === '1'; try { return localStorage.getItem(STICK_KEY) !== '0'; } catch (e) { return true; } })();
function setStick(v) { STICK = v; letGoAll(); try { localStorage.setItem(STICK_KEY, v ? '1' : '0'); } catch (e) { /* ignore */ } sfx.click(); }
let steerPtr = null, steerX0 = 0, steerY0 = 0, touchSteer = null, STICK_AT = [130, 436]; // STICK_AT: where the joystick rests
const keySteer = () => (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), steerNow = () => touchSteer !== null ? touchSteer : keySteer();
const onSlider = p => { const [x, y, hw, hh] = SLIDER; if (STICK) return p.x < W * 0.46 && p.y > H * 0.36; return Math.abs(p.x - x) < hw + 24 && p.y > y - hh - 44 && p.y < H + 10; };
function slideTo(px) {
  if (STICK) { const R = tune.touch_stick_reach, z = tune.touch_stick_dead; steerX0 = clamp(steerX0, px - R, px + R); /* past the rim the ring comes along, so turning back is quick */ const q = (px - steerX0) / R; touchSteer = Math.sign(q) * Math.pow(clamp((Math.abs(q) - z) / (1 - z), 0, 1), tune.touch_stick_curve); return; }
  const d = (px - steerX0) / tune.touch_steer_range, m = Math.abs(d), dz = tune.touch_steer_dead; touchSteer = Math.sign(d) * clamp((m - dz) / (1 - dz), 0, 1); }
function slideEnd() { steerPtr = null; touchSteer = null; }
function letGoAll() { ptrs.clear(); slideEnd(); syncTouch(); } // when the touches cannot be trusted any more: the page lost focus, or the picture turned
function fit() { // fills the window either way up; the road keeps its shape
  let iw = Math.max(1, innerWidth), ih = Math.max(1, innerHeight); const was = PORT, turned = TURN; TURN = touchMode && ih > iw * 1.05; if (turned !== TURN && ptrs.size) letGoAll(); if (TURN) [iw, ih] = [ih, iw]; // a phone held upright shows the game sideways
  PORT = ih > iw * 1.05;
  if (PORT) { W = 540; H = clamp(Math.round(540 * ih / iw), 760, 1240); XS = 340; YS = 400; CY = Math.round(H * 0.45); SLIDER = [146, H - 122, 124, 56]; STICK_AT = [112, H - 122]; PADS = { down: [340, H - 74, 44], up: [462, H - 122, 70], boost: [466, H - 268, 50], horn: [346, H - 190, 42] }; }
  else { H = 540; W = clamp(Math.round(540 * iw / ih), 860, 1260); XS = 480; YS = 270; CY = 262; SLIDER = [164, H - 84, 140, 54]; STICK_AT = [130, H - 104]; PADS = { down: [W - 218, H - 62, 48], up: [W - 88, H - 104, 72], horn: [W - 190, H - 176, 42], boost: [W - 70, H - 244, 50] }; }
  const z = Math.min(iw / W, ih / H); cv.style.width = W * z + 'px'; cv.style.height = H * z + 'px'; cv.style.transform = 'translate(-50%,-50%)' + (TURN ? ' rotate(90deg)' : ''); RES = LITE ? 1 : Math.min(sharp, Math.max(1, z * (devicePixelRatio || 1))); cv.width = Math.round(W * RES); cv.height = Math.round(H * RES); if (was !== PORT) paintKey = null;
}
const ptrs = new Map(); let touchHeld = new Set();
function toCanvas(e) { const b = cv.getBoundingClientRect(); if (TURN) return { x: (e.clientY - b.top) * W / b.height, y: (b.right - e.clientX) * H / b.width }; return { x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height }; }
function goWide() { // where the browser allows it, the first ride goes full screen and locks to landscape
  if (asked || !touchMode || scene !== 'race') return; asked = true; const lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p) p.catch(() => {}); } catch (e) { /* not allowed here: the turned picture still works */ } };
  try { const el = document.documentElement; if (document.fullscreenElement || !el.requestFullscreen) return lock(); el.requestFullscreen({ navigationUI: 'hide' }).then(lock, () => {}); } catch (e) { /* ignore */ }
}
function padAt(p) { let best = null, bd = 1.3; for (const k in PADS) { const [x, y, r] = PADS[k], d = Math.hypot(p.x - x, p.y - y) / r; if (d < bd) { bd = d; best = k; } } return best; }
function syncTouch() { const now = new Set(); if (scene !== 'race') slideEnd(); if (scene === 'race' && touchMode) for (const [id, p] of ptrs) { if (id === steerPtr) continue; const k = padAt(p); if (k && k !== 'horn') now.add(k); } for (const k of touchHeld) if (!now.has(k)) held.delete(k); for (const k of now) held.add(k); touchHeld = now; }
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); if (e.pointerType !== 'mouse' && !touchMode) { touchMode = true; fit(); } audioInit(); if (ac && ac.state === 'suspended') ac.resume(); const p = toCanvas(e);
  for (let i = zones.length - 1; i >= 0; i--) { const z = zones[i]; if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) { z.fn(); return; } } // a tap on a button never also steers
  if (scene === 'race' && touchMode && steerPtr === null && onSlider(p)) { steerPtr = e.pointerId; steerX0 = p.x; steerY0 = p.y; touchSteer = 0; }
  ptrs.set(e.pointerId, p); if (scene === 'race' && touchMode && e.pointerId !== steerPtr && padAt(p) === 'horn') pressed.add('horn'); syncTouch();
});
cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; const p = toCanvas(e); ptrs.set(e.pointerId, p); if (e.pointerId === steerPtr) slideTo(p.x); syncTouch(); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { ptrs.delete(e.pointerId); if (e.pointerId === steerPtr) slideEnd(); syncTouch(); if (t === 'pointerup') goWide(); });
cv.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { letGoAll(); pauseRace(); if (ac) ac.suspend(); } else if (ac) ac.resume(); });
addEventListener('blur', letGoAll);
addEventListener('resize', () => { fit(); if (MANUAL) draw(); });
function drawTouchPads() {
  const s = state, pad = (k, on, fn, dim) => { const [x, y, r] = PADS[k]; c.globalAlpha = dim ? 0.5 : 1; c.fillStyle = on ? 'rgba(255,214,107,0.62)' : 'rgba(22,18,32,0.42)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = on ? GOLD : 'rgba(246,236,214,0.7)'; c.lineWidth = 3; c.stroke(); fn(x, y, on ? INK : CREAM); c.globalAlpha = 1; };
  if (STICK) { const on = steerPtr !== null, R = tune.touch_stick_reach, x = on ? steerX0 : STICK_AT[0], y = on ? steerY0 : STICK_AT[1], p = on && ptrs.get(steerPtr), kx = x + (p ? clamp(p.x - x, -R, R) : keySteer() * R), v = on ? touchSteer : keySteer();
    c.globalAlpha = on ? 1 : 0.8; c.fillStyle = 'rgba(22,18,32,0.42)'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.strokeStyle = on ? GOLD : 'rgba(246,236,214,0.7)'; c.lineWidth = 3; c.stroke(); for (const m of [-1, 1]) { c.globalAlpha = v * m > 0.05 ? 1 : 0.55; tri(x + m * (R - 16), y, 14, m, CREAM); } c.globalAlpha = 1;
    c.fillStyle = on ? 'rgba(255,214,107,0.9)' : 'rgba(246,236,214,0.85)'; c.beginPath(); c.arc(kx, y, R * 0.46, 0, 7); c.fill(); c.strokeStyle = on ? '#8a5a14' : 'rgba(30,16,20,0.45)'; c.lineWidth = 2; c.stroke(); if (!on) { txt('STEER', kx, y + 1, 12, INK, 'center', 900); if (s.t < 6) txt('slide to steer', x, y - R - 14, 13, CREAM, 'center', 800); } }
  else { const [x, y, hw, hh] = SLIDER, on = touchSteer !== null, v = on ? touchSteer : keySteer(), kx = x + v * (hw - hh * 0.62), kr = hh * 0.62; c.fillStyle = 'rgba(22,18,32,0.42)'; rr(x - hw, y - hh * 0.5, hw * 2, hh, hh * 0.5); c.fill(); c.strokeStyle = on ? GOLD : 'rgba(246,236,214,0.7)'; c.lineWidth = 3; c.stroke();
    for (const m of [-1, 1]) { c.globalAlpha = v * m > 0.05 ? 1 : 0.55; tri(x + m * (hw - 22), y, 18, m, CREAM); } c.globalAlpha = 1; c.fillStyle = 'rgba(246,236,214,0.35)'; for (let i = -3; i <= 3; i++) if (i) { c.beginPath(); c.arc(x + i * (hw - 50) / 3, y, 2.4, 0, 7); c.fill(); }
    c.fillStyle = on ? 'rgba(255,214,107,0.9)' : 'rgba(246,236,214,0.85)'; c.beginPath(); c.arc(kx, y, kr, 0, 7); c.fill(); c.strokeStyle = on ? '#8a5a14' : 'rgba(30,16,20,0.45)'; c.lineWidth = 2; c.stroke(); txt(on ? '' : 'STEER', kx, y + 1, 12, INK, 'center', 900); if (!on && s.t < 6) txt('slide to steer', x, y - hh * 0.5 - 14, 13, CREAM, 'center', 800); } pad('down', held.has('down'), (x, y, q) => txt('BRAKE', x, y + 1, 15, q, 'center', 900)); pad('up', held.has('up'), (x, y, q) => txt('GAS', x, y + 1, 28, q, 'center', 900)); pad('horn', s.hornCd > tune.horn_cooldown - 0.25, (x, y, q) => txt('HORN', x, y + 1, 15, q, 'center', 900));
  pad('boost', s.boosting, (x, y, q) => txt('BOOST', x, y + 1, 19, q, 'center', 900), s.josh < 0.12); const [bx, by, br] = PADS.boost; c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath(); c.arc(bx, by, br + 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.josh); c.stroke();
  const b = PORT ? [W / 2 - 24, 22] : [W / 2 - 24, 40]; button(b[0], b[1], 48, 42, '', pauseRace, null, CREAM, 18); c.fillStyle = CREAM; c.fillRect(b[0] + 16, b[1] + 12, 5, 18); c.fillRect(b[0] + 27, b[1] + 12, 5, 18);
}

// ---------------- boot ----------------
const MANUAL = params.get('manual') === '1'; applyLook(); sharp = tune.sharpness; fit();
const qP = params.get('place'), qS = params.get('season'), qSc = params.get('scene');
if (qSc === 'figures') scene = 'figures'; else if (params.has('chase')) { const i = params.get('chase') in PID ? PID[params.get('chase')] : 0; sel = i; mode = 2; startChaseStop(i); } else if (qSc === 'play' || qP) { const i = qP in PID ? PID[qP] : 0; sel = i; if (qS && SEASONS[qS]) newRace(PLACES[i].id, qS); else startStop(i); }
const now = () => (typeof window.GAME_CLOCK === 'function' ? window.GAME_CLOCK() : performance.now());
let last = now(), slowAvg = 0, slowN = 0, slowWas = 0, slowOff = false, workAvg = 0;
const AUTO_LITE = !MANUAL && !params.get('lite') && typeof window.GAME_CLOCK !== 'function';
function watchSpeed(ms) { // a device that draws slowly first gets a softer picture, then low detail, unless the player has chosen
  if (!AUTO_LITE || slowOff || LITE || scene !== 'race' || ms > 250) { slowN = 0; return; }
  slowAvg = slowN ? slowAvg + (ms - slowAvg) * 0.04 : ms; if (++slowN < 90 || slowAvg < tune.slow_frame) return;
  slowN = 0; if (slowWas && slowAvg > slowWas * 0.9 && workAvg < 9) { slowOff = true; sharp = tune.sharpness; fit(); return; } // softer did not help and drawing is quick: the screen itself is capped (battery saver)
  slowWas = slowAvg; if (sharp > 1) { sharp = sharp > 1.3 ? 1.25 : 1; fit(); return; } let chose = null; try { chose = localStorage.getItem(LITE_KEY); } catch (e) { /* no storage */ } if (!chose) setLite(true, true);
}
function frame() { const t = now(), w0 = performance.now(); watchSpeed(t - last); let dt = Math.min(0.1, (t - last) / 1000); last = t; const near = Math.round(dt / STEP); if (typeof window.GAME_CLOCK !== 'function' && near > 0 && Math.abs(dt - near * STEP) < 0.0025) { dt = near * STEP; if (acc < 0.004 || acc > STEP - 0.001) acc = 0; } /* a 60 Hz screen gets exactly one step a frame */ acc += dt; while (acc >= STEP - 1e-6) { update(STEP); acc = Math.max(0, acc - STEP); } draw(); workAvg += (performance.now() - w0 - workAvg) * 0.05; if (!MANUAL) requestAnimationFrame(frame); }
window.game = {
  chase(why = 'Overspeeding', force = false) { startChase(why, tune.fine_speed, force); }, get posts() { return posts; }, SEG, PLAYER_Z, get trackLength() { return trackLength; },
  shop: openShop, get save() { return save; },
  get scene() { return scene === 'race' ? 'play' : scene; }, get state() { return state; }, get place() { return PL; },
  start(p, s) { newRace(p, s); }, level(i) { startStop(i); }, chaseStop(i) { startChaseStop(i); }, police(i) { if (i != null) PO = i; return POLICE[PO]; }, get chasing() { return chasing(); }, menu(m, i, f) { scene = 'menu'; mode = m; sel = i; if (f != null) freeS = f; }, placeNow,
  get pads() { return { stick: STICK_AT, slider: SLIDER, ...PADS, W, H, TURN, on: STICK, steer: touchSteer, held: [...held] }; },
  press(k) { const q = KEYS[k] || k; pressed.add(q); held.add(q); taps.add(q); }, hold(k, down = true) { const q = KEYS[k] || k; down ? held.add(q) : held.delete(q); },
  step(n = 1) { for (let i = 0; i < n; i++) update(STEP); draw(); }, sim(n = 1) { for (let i = 0; i < n; i++) update(STEP); },
  segAhead(n) { return segments[(findSegment(state.position + PLAYER_Z).index + n) % segments.length]; },
};
draw(); if (!MANUAL) requestAnimationFrame(frame);
})();
