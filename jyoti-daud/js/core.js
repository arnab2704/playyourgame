// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does carrying a fragile lamp flame through a lane runner, where the flame is both your life and your light, make each run tense enough to chase across eight mythic lands?
// Date: 2026-12-14
// core.js: the checked hooks (fixed step, clock, rng), the screen, input, sound, save and the lands.
'use strict';

// ---- Built to be checked ----------------------------------------------------------------
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value }); // live: tune.run_speed is CONFIG.run_speed.value
const STEP = 1 / 60;
const TITLE = 'Jyoti Daud';
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
const CHEAP = params.get('render') === 'cheap';
const COARSE = matchMedia('(pointer: coarse)').matches;
const LITE = params.get('lite') === '1' || (params.get('lite') !== '0' && (CHEAP || (COARSE && (navigator.hardwareConcurrency || 4) <= 4) || (navigator.deviceMemory || 8) <= 2)); // lite=1 / lite=0 force it, for checks
let seed = 1;
function rng() { // mulberry32; every gameplay random call reads this, never Math.random
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const rr = (a, b) => a + (b - a) * rng();
const ri = n => Math.floor(rng() * n);
// Looks only (textures, scenery wobble): a hash, so the gameplay stream never moves with the art.
function hrand(n) { n = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B); n ^= n >>> 13; n = Math.imul(n, 0xC2B2AE35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
const events = [];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const FONT = 'system-ui, "Segoe UI", Roboto, sans-serif';
const SERIF = '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';

// ---- Screen: WebGL under a 2D HUD. The short side is always 720 logical px ------------------
let W = 1280, H = 720, PORTRAIT = false, viewScale = 1;
const wrap = document.getElementById('wrap');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const glCanvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: !CHEAP && !LITE, powerPreference: 'high-performance' });
renderer.setPixelRatio(CHEAP ? 0.5 : Math.min(devicePixelRatio || 1, LITE ? 1 : COARSE ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.2, 900);
function fit() {
  const a = innerWidth / Math.max(1, innerHeight);
  if (a >= 1) { H = 720; W = Math.round(clamp(720 * a, 720, 1650)); } else { W = 520; H = Math.round(clamp(520 / a, 520, 1250)); } // phones upright: a smaller logical width, so text stays readable
  PORTRAIT = H > W;
  const s = Math.min(innerWidth / W, innerHeight / H), r = s * (devicePixelRatio || 1);
  viewScale = s;
  const cw = Math.round(W * s), ch = Math.round(H * s);
  wrap.style.width = cw + 'px'; wrap.style.height = ch + 'px';
  wrap.style.top = Math.max(0, Math.floor((innerHeight - ch) / 2)) + 'px';
  canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
  canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  ctx.setTransform(r, 0, 0, r, 0, 0);
  renderer.setSize(cw, ch, false); glCanvas.style.width = cw + 'px'; glCanvas.style.height = ch + 'px';
  camera.aspect = W / H; camera.fov = PORTRAIT ? 78 : 62; camera.updateProjectionMatrix();
}
addEventListener('resize', fit); fit();

// ---- Input: keys, swipes and taps -------------------------------------------------------
const down = new Set(), hit = new Set();
const pressed = code => hit.has(code);
const actions = []; // 'left' | 'right' | 'up' | 'down', from keys or swipes, used by play
const KEYACT = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down' };
addEventListener('keydown', e => {
  startAudio();
  if (!e.repeat) { down.add(e.code); hit.add(e.code); if (KEYACT[e.code]) actions.push(KEYACT[e.code]); }
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
addEventListener('blur', () => down.clear());
let clickAt = null, ui = [];
const swipe = { id: null, x: 0, y: 0, done: false };
function toLogical(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / viewScale, y: (e.clientY - r.top) / viewScale }; }
canvas.addEventListener('pointerdown', e => {
  startAudio(); e.preventDefault();
  if (swipe.id !== null) return;
  const p = toLogical(e); swipe.id = e.pointerId; swipe.x = p.x; swipe.y = p.y; swipe.done = false;
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== swipe.id || swipe.done) return;
  const p = toLogical(e), dx = p.x - swipe.x, dy = p.y - swipe.y, d = Math.hypot(dx, dy);
  if (d < 34) return;
  if (scene !== 'play' || onButton(swipe.x, swipe.y)) return; // swipes only steer the runner
  swipe.done = true;
  actions.push(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
});
function endPointer(e) {
  if (e.pointerId !== swipe.id) return;
  if (!swipe.done && e.type === 'pointerup') clickAt = { x: swipe.x, y: swipe.y };
  swipe.id = null;
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
function onButton(x, y) { return ui.some(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); }
function clicked(id) {
  if (!clickAt) return false;
  const b = ui.find(u => u.id === id);
  return !!b && clickAt.x >= b.x && clickAt.x <= b.x + b.w && clickAt.y >= b.y && clickAt.y <= b.y + b.h;
}

// ---- Sound: Web Audio, made in code -----------------------------------------------------
let audio = null, muted = false;
function startAudio() {
  if (!audio) {
    try {
      const ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)();
      const out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; out.connect(ac.destination);
      const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = hrand(i + 77) * 2 - 1;
      audio = { ac, out, noise: nb };
      makeLoops();
    } catch (_) { return; }
  }
  if (audio.ac.state === 'suspended') audio.ac.resume();
}
function setMuted(m) { muted = m; if (audio) audio.out.gain.value = m ? 0 : tune.volume; }
addEventListener('tune', () => setMuted(muted));
function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
function tone(freq, dur, type = 'sine', vol = 0.2, delay = 0, slide = 0) {
  if (!audio || muted) return;
  const t = audio.ac.currentTime + delay, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  env(g, t, 0.005, vol, dur); o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, freq, q, vol, delay = 0, type = 'bandpass') {
  if (!audio || muted) return;
  const t = audio.ac.currentTime + delay, s = audio.ac.createBufferSource(), f = audio.ac.createBiquadFilter(), g = audio.ac.createGain();
  s.buffer = audio.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
  env(g, t, 0.01, vol, dur); s.connect(f).connect(g).connect(audio.out); s.start(t, hrand(Math.floor(t * 1000)) * 1.5); s.stop(t + dur + 0.05);
}
const sfx = {
  bell() { [523, 1046 * 1.003, 1568 * 0.998, 2093].forEach((f, i) => tone(f, 2.2 - i * 0.4, 'sine', 0.12 / (i + 1))); },
  ghee(n) { tone(880 + (n % 5) * 70, 0.18, 'triangle', 0.08); tone(1760 + (n % 5) * 140, 0.12, 'sine', 0.04, 0.03); },
  jump() { noise(0.25, 900, 0.8, 0.12); },
  slide() { noise(0.35, 400, 0.6, 0.12, 0, 'lowpass'); },
  lane() { noise(0.12, 1500, 1.2, 0.05); },
  thud() { tone(90, 0.35, 'sine', 0.35, 0, 0.5); noise(0.3, 300, 0.7, 0.25, 0, 'lowpass'); },
  splash() { noise(0.7, 1200, 0.5, 0.3); noise(0.5, 300, 0.5, 0.2, 0.05, 'lowpass'); },
  smash() { noise(0.4, 2400, 0.7, 0.2); tone(200, 0.3, 'square', 0.06, 0, 0.4); },
  fall() { tone(500, 0.8, 'sine', 0.15, 0, 0.25); },
  shell() { tone(233, 1.4, 'sawtooth', 0.05, 0, 1.06); tone(466, 1.4, 'sine', 0.06, 0, 1.06); }, // shankh at the start
  out() { tone(220, 1.6, 'sine', 0.2, 0, 0.4); noise(1.5, 200, 0.5, 0.25, 0, 'lowpass'); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.9, 'triangle', 0.1, i * 0.13)); sfx.bell(); },
  click() { tone(660, 0.06, 'triangle', 0.08); },
};
// Loops: a soft tanpura-like drone, the wind and Andhkaar's growl. Their volume follows the run.
const loops = {};
function makeLoops() {
  const ac = audio.ac;
  const mk = (type, freq, filt) => {
    const g = ac.createGain(); g.gain.value = 0; g.connect(audio.out);
    let src;
    if (type === 'noise') { src = ac.createBufferSource(); src.buffer = audio.noise; src.loop = true; }
    else { src = ac.createOscillator(); src.type = type; src.frequency.value = freq; }
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filt;
    src.connect(f).connect(g); src.start(); return { g, f };
  };
  loops.drone = [mk('sawtooth', 110, 420), mk('sawtooth', 164.8, 380), mk('sawtooth', 220.5, 500)];
  loops.wind = mk('noise', 0, 900); loops.wind.f.type = 'bandpass'; loops.wind.f.Q.value = 0.6;
  loops.growl = mk('noise', 0, 160);
}
function setLoops(drone, wind, growl) {
  if (!audio || !loops.wind) return;
  const t = audio.ac.currentTime;
  loops.drone.forEach((o, i) => o.g.gain.setTargetAtTime(drone * (i === 1 ? 0.018 : 0.025), t, 0.4));
  loops.wind.g.gain.setTargetAtTime(wind * 0.22, t, 0.2);
  loops.wind.f.frequency.setTargetAtTime(500 + wind * 900, t, 0.2);
  loops.growl.g.gain.setTargetAtTime(growl * 0.4, t, 0.3);
}

// ---- Save ---------------------------------------------------------------------------------
const SAVE_KEY = 'jyoti-daud-save';
const save = { stars: [], best: 0, daily: { date: '', best: 0 }, outfit: 0, lamp: 0, boon: 0, plays: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (_) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {} }
const totalStars = () => save.stars.reduce((a, b) => a + (b || 0), 0);
const unlocked = i => i === 0 || (save.stars[i - 1] || 0) > 0;
const endlessOpen = () => (save.stars[2] || 0) > 0;

// ---- The eight lands, Kashi to Shambhala -------------------------------------------------------
// kinds: obstacle builders in props.js, with what each asks of you: low (jump), high (slide), block (move).
const LANDS = [
  { name: 'Kashi', sub: 'River steps at prayer time', sky: ['#0b0a24', '#3a1d3c', '#8a4a32'], fog: '#2a1726', amb: 0.55, moon: 0.5,
    road: 'sandstone', side: 'ghat', water: 'left', waterCol: '#1d2440', props: ['temple', 'lampost', 'chhatri', 'bellframe'], sky2: 'kashi',
    kinds: [['boat', 'block', 3], ['diyatray', 'low', 3], ['garland', 'high', 3], ['umbrella', 'block', 2]], accent: '#ffb347' },
  { name: 'Panchavati', sub: 'The forest by the Godavari', sky: ['#04120f', '#0f2b23', '#3b5a3a'], fog: '#0f231c', amb: 0.5, moon: 0.45,
    road: 'earth', side: 'grass', props: ['tree', 'tree', 'hut', 'bush'], sky2: 'forest',
    kinds: [['log', 'low', 3], ['branch', 'high', 3], ['trunk', 'block', 2], ['deer', 'block', 1.5], ['roots', 'low', 2]], forks: true, accent: '#9be37a' },
  { name: 'Kishkindha', sub: 'The hills of the monkey kingdom', sky: ['#120b18', '#3b2032', '#9a5a3c'], fog: '#2c1b22', amb: 0.55, moon: 0.5,
    road: 'rock', side: 'dryrock', props: ['crag', 'crag', 'palm', 'cave'], sky2: 'hills', gaps: true,
    kinds: [['boulder', 'block', 3], ['rocks', 'low', 3], ['vines', 'high', 2.5]], forks: true, accent: '#ffa36b' },
  { name: 'Golden Lanka', sub: 'Streets of gold across the sea', sky: ['#0d0614', '#38163a', '#b0542a'], fog: '#33182a', amb: 0.6, moon: 0.4,
    road: 'gold', side: 'goldpave', props: ['palace', 'pillar', 'palace', 'banner'], sky2: 'lanka',
    kinds: [['stall', 'block', 3], ['spears', 'high', 3], ['pots', 'low', 3], ['firejet', 'block', 2]], forks: true, accent: '#ffd34a' },
  { name: 'Kurukshetra', sub: 'The field of the great war', sky: ['#120806', '#3a1a10', '#a0482a'], fog: '#3a2016', amb: 0.55, moon: 0.35,
    road: 'dust', side: 'field', props: ['tent', 'flag', 'chariotwreck', 'tent'], sky2: 'field', wind: 0.8, windName: 'Dust storm',
    kinds: [['wheel', 'block', 3], ['arrowbed', 'low', 3], ['flagpole', 'high', 3], ['chariot', 'block', 1.5]], forks: true, accent: '#ff8a4a' },
  { name: 'Dwarka', sub: 'The city by the western sea', sky: ['#04101e', '#0f3150', '#4f8aa0'], fog: '#123045', amb: 0.65, moon: 0.55,
    road: 'shore', side: 'sand', water: 'left', waterCol: '#0f3a55', props: ['seapalace', 'palm', 'seapalace', 'rockpile'], sky2: 'sea', gaps: true,
    kinds: [['wave', 'low', 2.5], ['coral', 'block', 3], ['net', 'high', 3]], forks: true, accent: '#6fe0ff' },
  { name: 'Kailash', sub: 'The snows of the high Himalaya', sky: ['#060c1e', '#1c2c52', '#7a8cb8'], fog: '#3a4a6a', amb: 0.8, moon: 0.7,
    road: 'snow', side: 'snowfield', props: ['peak', 'pine', 'cairn', 'pine'], sky2: 'peaks', wind: 1, windName: 'Mountain wind',
    kinds: [['icepillar', 'block', 3], ['drift', 'low', 3], ['icicles', 'high', 2.5], ['snowball', 'block', 1.5]], forks: true, accent: '#bfe4ff' },
  { name: 'Shambhala', sub: 'The hidden kingdom', sky: ['#0a0726', '#2c1a5c', '#d27ab0'], fog: '#2a2050', amb: 0.8, moon: 0.6,
    road: 'marble', side: 'meadow', water: 'right', waterCol: '#1a5a6a', props: ['spire', 'wishtree', 'spire', 'stupa'], sky2: 'shambhala', gaps: true, lotus: true,
    kinds: [['crystal', 'block', 3], ['jewels', 'low', 3], ['arch', 'high', 3]], forks: true, accent: '#d9a8ff' },
];
const LEVELS = 24;
const levelLand = i => Math.floor(i / 3);
function levelSpec(i) {
  const li = levelLand(i), j = i % 3;
  return {
    index: i, land: li, stage: j, final: i === LEVELS - 1,
    length: tune.level_length + i * tune.length_per_level * 0.5 + j * tune.length_per_level,
    speed: tune.run_speed + li * tune.speed_per_land + j * tune.speed_per_level,
    hard: clamp((li * 3 + j) / 23, 0, 1),
  };
}
const BOONS = [
  { name: 'No boon', need: 0, text: 'Run as you are' },
  { name: 'Vayu', need: 3, text: 'Gusts take half as much flame' },
  { name: "Hanuman's leap", need: 6, text: 'Jump higher and farther' },
  { name: 'Lakshmi', need: 10, text: 'Every ghee drop counts half again' },
];
const OUTFITS = [
  { name: 'Saffron', need: 0, kurta: '#e8782a', dhoti: '#f4ead2', scarf: '#c8352a', band: '#d9a53a' },
  { name: 'Peacock', need: 4, kurta: '#1d6f8a', dhoti: '#efe6cf', scarf: '#2fa37a', band: '#e0b84a' },
  { name: 'Kumkum', need: 8, kurta: '#b3202e', dhoti: '#f6ecd6', scarf: '#f0a020', band: '#f0c75a' },
  { name: 'Ivory gold', need: 14, kurta: '#f2e6c8', dhoti: '#fbf4e2', scarf: '#c9962e', band: '#c9962e' },
  { name: 'Night indigo', need: 20, kurta: '#2b2f7a', dhoti: '#e9e3d4', scarf: '#8a5ad8', band: '#e8c45a' },
];
const LAMPS = [
  { name: 'Clay lamp', need: 0, col: '#9a4a28', rough: true },
  { name: 'Brass lamp', need: 5, col: '#c9973a' },
  { name: 'Silver lamp', need: 12, col: '#c8cdd6' },
  { name: 'Gold lamp', need: 24, col: '#f0c040' },
];
