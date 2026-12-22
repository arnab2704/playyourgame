// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does turning canal stones until water reaches every field, in levels that never run out and grow a little harder each time, hold a player for one more level?
// Date: 2026-12-22
// game.js: screens, input, the water's animation, sound and saving. Levels are made in levels.js,
// drawn by art.js, and every tuning value is in config.js.
(() => {
'use strict';
// ---------------- built to be checked ----------------
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value });
const STEP = 1 / 60, MANUAL = params.get('manual') === '1';
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
let seed = 1;
function rng() { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const events = [];
const LV = window.LEVELS, A = window.ART;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const FONT = 'system-ui, "Segoe UI", sans-serif', INK = '#2b1c0e', CREAM = '#fff6e2', GOLD = '#ffcf5a', SOFT = 'rgba(255,246,226,0.85)', PANEL = 'rgba(52,34,18,0.95)';
const TWIST_NAME = { boulders: 'boulders', fixed: 'fixed stones', wells: 'two wells', tied: 'tied stones' };
const looks = A.prng(777); // birdsong timing and other looks: never the levels

// ---------------- saved progress ----------------
const SAVE_KEY = 'nahar-v1';
const save = { best: 1, stars: {}, cur: null };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s) Object.assign(save, s); } catch (e) { /* no storage: progress lasts this visit */ }
const writeSave = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } };
const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);

// ---------------- the screen ----------------
const cv = document.getElementById('game'), c = cv.getContext('2d');
let W = 720, H = 1280, RES = 1, PORTRAIT = true, L = {};
function fit() {
  const iw = Math.max(1, innerWidth), ih = Math.max(1, innerHeight);
  PORTRAIT = ih >= iw;
  if (PORTRAIT) { W = 720; H = Math.round(clamp(720 * ih / iw, 1040, 1600)); } else { H = 720; W = Math.round(clamp(720 * iw / ih, 1000, 1400)); }
  const z = Math.min(iw / W, ih / H); cv.style.width = Math.round(W * z) + 'px'; cv.style.height = Math.round(H * z) + 'px';
  cv.style.marginTop = Math.max(0, Math.floor((ih - H * z) / 2)) + 'px';
  RES = Math.min(2.5, Math.max(1, z * (devicePixelRatio || 1))); if (params.get('render') === 'cheap') RES = 1;
  cv.width = Math.round(W * RES); cv.height = Math.round(H * RES);
  if (G) layoutGrid();
}
function layoutGrid() {
  const { cols, rows } = G.L;
  if (PORTRAIT) {
    L.top = { x: 20, y: 20, w: W - 40, h: 132 };
    const bw = (W - 40 - 3 * 12) / 4; L.btn = [0, 1, 2, 3].map(i => ({ x: 20 + i * (bw + 12), y: H - 94, w: bw, h: 70 }));
    const ax = 24, ay = L.top.y + L.top.h + 30, aw = W - 48, ah = H - 94 - 30 - ay;
    L.cs = Math.floor(Math.min(168, aw / cols, ah / rows)); L.gx = Math.round(ax + (aw - L.cs * cols) / 2); L.gy = Math.round(ay + (ah - L.cs * rows) / 2);
  } else {
    const pw = 300, px = W - pw - 24; L.top = { x: px, y: 24, w: pw, h: 250, side: true };
    const bw = (pw - 12) / 2; L.btn = [0, 1, 2, 3].map(i => ({ x: px + (i % 2) * (bw + 12), y: H - 24 - 70 * 2 - 12 + Math.floor(i / 2) * 82, w: bw, h: 70 }));
    const ax = 36, ay = 36, aw = px - 36 - ax, ah = H - 72;
    L.cs = Math.floor(Math.min(110, aw / cols, ah / rows)); L.gx = Math.round(ax + (aw - L.cs * cols) / 2); L.gy = Math.round(ay + (ah - L.cs * rows) / 2);
  }
}
function txt(s, x, y, size, col, align = 'center', weight = 700, base = 'middle') { c.fillStyle = col; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y); }
function fitTxt(s, x, y, size, col, maxW, align = 'center', weight = 700) { c.font = `${weight} ${size}px ${FONT}`; while (size > 12 && c.measureText(s).width > maxW) { size--; c.font = `${weight} ${size}px ${FONT}`; } txt(s, x, y, size, col, align, weight); }
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function panel(x, y, w, h, a) { c.fillStyle = a ? `rgba(52,34,18,${a})` : PANEL; rr(x, y, w, h, 18); c.fill(); c.strokeStyle = 'rgba(255,207,90,0.5)'; c.lineWidth = 2; c.stroke(); }
let zones = [];
const zone = (x, y, w, h, fn) => zones.push({ x, y, w, h, fn });
function button(b, label, fn, on, size = 22, dim = false) {
  c.globalAlpha = dim ? 0.45 : 1; c.fillStyle = on ? GOLD : 'rgba(52,34,18,0.9)'; rr(b.x, b.y, b.w, b.h, 16); c.fill();
  c.strokeStyle = on ? '#8a5a14' : 'rgba(255,207,90,0.6)'; c.lineWidth = 2; c.stroke();
  fitTxt(label, b.x + b.w / 2, b.y + b.h / 2 + 1, size, on ? INK : CREAM, b.w - 14, 'center', 800); c.globalAlpha = 1;
  if (!dim) zone(b.x - 3, b.y - 3, b.w + 6, b.h + 6, fn);
}
function star(x, y, r, on) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } c.closePath(); c.fillStyle = on ? GOLD : 'rgba(255,246,226,0.25)'; c.fill(); if (on) { c.strokeStyle = '#8a5a14'; c.lineWidth = 1.5; c.stroke(); } }

// ---------------- sound, all made in code ----------------
let ac = null, out = null, muted = false, noiseBuf = null, water = null;
function audioInit() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; return; }
  out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; out.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0), r = A.prng(5); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.9; water = ac.createGain(); water.gain.value = 0; s.connect(f).connect(water).connect(out); s.start();
}
function setMuted(m) { muted = m; if (out) out.gain.value = m ? 0 : tune.volume; }
addEventListener('tune', () => setMuted(muted));
function tone(freq, dur, type = 'sine', vol = 0.2, at = 0, slide = 0) {
  if (!ac || muted) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function grind() { if (!ac || muted) return; const t = ac.currentTime, s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const g = ac.createGain(); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); s.connect(f).connect(g).connect(out); s.start(t, looks() * 1.5); s.stop(t + 0.14); tone(140, 0.1, 'triangle', 0.12); }
const sfx = {
  turn: grind,
  nope: () => tone(160, 0.14, 'triangle', 0.15),
  bloom: i => tone(660 * Math.pow(2, (i % 6) / 12 * 2), 0.3, 'sine', 0.08),
  solve: () => [523, 659, 784, 988, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, i * 0.09)),
  click: () => tone(700, 0.05, 'triangle', 0.08),
  bird: () => { const b = 2200 + looks() * 1400; for (let i = 0; i < 3; i++) tone(b, 0.09, 'sine', 0.04, i * 0.12, 1.3 + looks() * 0.3); },
};

// ---------------- a level in play ----------------
let G = null, scene = 'title', state = null, time = 0, pickerPage = 0;
function startLevel(n, resume = false) {
  const lv = LV.make(n, tune, Number(params.get('seed')) || CONFIG.seed);
  const cells = lv.grid.length;
  G = { L: lv, n, moves: 0, hist: [], fill: new Array(cells).fill(0), grow: new Array(cells).fill(0), turn: new Array(cells).fill(null), solved: false, solvedT: 0, stars: 0, cursor: 0,
    banner: lv.firstOfRegion ? 3.6 : 0, shake: null, birdT: 2 + looks() * 4, flow: null, bloomed: new Set(), hold: null };
  if (resume && save.cur && save.cur.n === n && save.cur.ks && save.cur.ks.length === cells) { save.cur.ks.forEach((k, i) => { lv.grid[i].k = k; }); G.moves = save.cur.moves || 0; G.banner = 0; }
  // the solution's distances, for the teaching pulse
  const keep = lv.grid.map(q => q.k); lv.grid.forEach(q => { q.k = 0; }); G.solDist = LV.flow(lv).dist; lv.grid.forEach((q, i) => { q.k = keep[i]; });
  G.cursor = lv.grid.findIndex(q => q.well >= 0);
  G.flow = LV.flow(lv); state = G; scene = 'play';
  for (let i = 0; i < cells; i++) if (lv.grid[i].well >= 0) G.fill[i] = 1;
  layoutGrid(); storeLevel();
  events.push({ type: 'level', n, cols: lv.cols, rows: lv.rows, par: lv.par, twists: lv.twists });
}
function storeLevel() { if (!G) return; save.cur = G.solved ? null : { n: G.n, ks: G.L.grid.map(q => q.k), moves: G.moves }; writeSave(); }
const turnable = q => q.kind === 'tile' && q.well < 0 && !q.fixed && LV.bits(q.sol) < 4;
function turn(i, dir, record = true) {
  if (!G || G.solved) return false;
  const q = G.L.grid[i]; if (!q) return false;
  if (!turnable(q)) { if (q.kind === 'tile') { G.shake = { i, t0: time }; sfx.nope(); } return false; }
  const group = q.tie >= 0 ? G.L.grid.map((x, j) => [x, j]).filter(([x]) => x.tie === q.tie) : [[q, i]];
  for (const [x, j] of group) { x.k = (x.k + dir + 4) % 4; G.turn[j] = { dir, t0: time }; }
  if (record) { G.moves++; G.hist.push([i, dir]); }
  G.flow = LV.flow(G.L); sfx.turn(); storeLevel();
  events.push({ type: 'turn', i, dir });
  return true;
}
function undo() { if (!G || G.solved || !G.hist.length) return; const [i, dir] = G.hist.pop(); turn(i, -dir, false); G.moves = Math.max(0, G.moves - 1); storeLevel(); }
function restart() { if (!G) return; save.cur = null; startLevel(G.n); G.banner = 0; }
function starsFor(moves, par) { if (moves <= par) return 3; if (moves <= par + Math.ceil(par * tune.two_star_share) + tune.two_star_extra) return 2; return 1; }
function solve() {
  G.solved = true; G.solvedT = 0; G.stars = starsFor(G.moves, G.L.par);
  save.stars[G.n] = Math.max(save.stars[G.n] || 0, G.stars); save.best = Math.max(save.best, G.n + 1); save.cur = null; writeSave();
  sfx.solve(); events.push({ type: 'solved', n: G.n, moves: G.moves, par: G.L.par, stars: G.stars });
  // a site that hosts the game can ask for a rating here, once a region; nothing listens when it plays on its own
  try { dispatchEvent(new CustomEvent('pyg:level', { detail: { level: G.L.region.name.toLowerCase(), label: 'the ' + G.L.region.name + ' farm' } })); } catch (e) { /* optional */ }
}
function nextLevel() { startLevel(G.n + 1); }
function hintCell() { // teaching levels: the wrong stone nearest the well in the finished network
  if (G.n > tune.teach_levels || G.solved) return -1;
  let best = -1, bd = 1e9;
  G.L.grid.forEach((q, i) => { if (!turnable(q) || LV.rot(q.sol, q.k) === q.sol) return; const d = G.solDist[i]; if (d < bd) { bd = d; best = i; } });
  return best;
}
function updateWater(dt) {
  const f = G.flow, g = G.L.grid; let filling = 0;
  for (let i = 0; i < g.length; i++) {
    if (g[i].kind !== 'tile') continue;
    if (f.reach[i] >= 0) {
      if (g[i].well >= 0) { G.fill[i] = 1; continue; }
      const up = f.from[i]; if (up < 0 || G.fill[up] > 0.85) { if (G.fill[i] < 1) filling++; G.fill[i] = Math.min(1, G.fill[i] + dt * tune.flow_speed); }
    } else G.fill[i] = Math.max(0, G.fill[i] - dt * tune.drain_speed);
    if (g[i].field) {
      if (G.fill[i] > 0.95 && f.reach[i] >= 0) { G.grow[i] = Math.min(1, G.grow[i] + dt / tune.grow_time); if (!G.bloomed.has(i)) { G.bloomed.add(i); sfx.bloom(G.bloomed.size); } }
      else { G.grow[i] = Math.max(0, G.grow[i] - dt / (tune.grow_time * 2)); if (G.grow[i] < 0.05) G.bloomed.delete(i); }
    }
  }
  if (water && !muted) water.gain.value = Math.min(0.12, filling * 0.025 + (f.spills.length ? 0.03 : 0));
  if (!G.solved && f.done && g.every((q, i) => q.kind !== 'tile' || G.fill[i] > 0.97)) solve();
}

// ---------------- input ----------------
const down = new Set(), hit = new Set();
const pressed = code => hit.has(code);
addEventListener('keydown', e => { audioInit(); if (!e.repeat) { down.add(e.code); hit.add(e.code); } if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => down.delete(e.code));
addEventListener('blur', () => down.clear());
function toLogical(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
const cellAt = (x, y) => { if (!G) return -1; const cx = Math.floor((x - L.gx) / L.cs), cy = Math.floor((y - L.gy) / L.cs); if (cx < 0 || cy < 0 || cx >= G.L.cols || cy >= G.L.rows) return -1; return cy * G.L.cols + cx; };
cv.addEventListener('pointerdown', e => {
  audioInit(); e.preventDefault(); const [x, y] = toLogical(e);
  for (let i = zones.length - 1; i >= 0; i--) { const z = zones[i]; if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) { z.fn(); sfx.click(); return; } }
  if (scene !== 'play' || !G) return;
  if (G.banner > 0) { G.banner = 0; return; }
  if (G.solved) { if (G.solvedT > 0.4) nextLevel(); return; }
  const i = cellAt(x, y); if (i < 0) return;
  G.cursor = i;
  if (e.button === 2) { turn(i, -1); return; }
  G.hold = { id: e.pointerId, i, t0: time, x, y, done: false };
});
cv.addEventListener('pointermove', e => { if (!G || !G.hold || G.hold.id !== e.pointerId) return; const [x, y] = toLogical(e); if (Math.hypot(x - G.hold.x, y - G.hold.y) > L.cs * 0.4) G.hold = null; });
cv.addEventListener('pointerup', e => { if (!G || !G.hold || G.hold.id !== e.pointerId) return; const h = G.hold; G.hold = null; if (!h.done) turn(h.i, 1); });
cv.addEventListener('pointercancel', () => { if (G) G.hold = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());

// ---------------- scenes ----------------
const scenes = {
  title: {
    update() { if (pressed('Enter') || pressed('Space')) startLevel(save.cur ? save.cur.n : save.best, !!save.cur); if (pressed('KeyL')) { scene = 'levels'; pickerPage = Math.floor((save.best - 1) / 40); } },
    draw() {
      const p = A.PAL.wheat; drawBackdrop(p);
      const cx = W / 2, top = PORTRAIT ? Math.max(H * 0.17, H / 2 - 330) : 110; // the block sits in the middle of a tall phone
      c.save(); c.shadowColor = 'rgba(70,40,10,0.55)'; c.shadowBlur = 14; c.shadowOffsetY = 4; txt('Nahar', cx, top, PORTRAIT ? 120 : 104, CREAM, 'center', 900); c.restore();
      txt('Bring the water to every field', cx, top + (PORTRAIT ? 80 : 66), PORTRAIT ? 30 : 26, '#7a430c', 'center', 800);
      // a little scene: the farmer, the bullock and a short run of channel into a green field
      const sy = top + (PORTRAIT ? 250 : 200), s = PORTRAIT ? 110 : 90;
      A.soil(c, cx - s * 1.5, sy - s / 2, s, p, 4); A.channel(c, cx - s * 1.5, sy - s / 2, s, 2 | 8, 1, time, A.WATER[0]);
      A.soil(c, cx - s * 0.5, sy - s / 2, s, p, 7); A.field(c, cx - s * 0.5, sy - s / 2, s, p, 'wheat', 0.6 + 0.4 * Math.sin(time), 9); A.channel(c, cx - s * 0.5, sy - s / 2, s, 8, 1, time, A.WATER[0]);
      A.soil(c, cx - s * 2.5, sy - s / 2, s, p, 2); A.well(c, cx - s * 2.5, sy - s / 2, s, time, true, 0, time * 1.2);
      A.farmer(c, cx + s * 1.0, sy - s * 0.55, s * 1.1, 0.5 + 0.5 * Math.sin(time * 1.5), time);
      A.bullockSide(c, cx + s * 2.1, sy + s * 0.1, s * 0.9, time);
      const bw = PORTRAIT ? 440 : 400, bx = cx - bw / 2; let y = sy + s * (PORTRAIT ? 1.2 : 0.95);
      const n = save.cur ? save.cur.n : save.best;
      button({ x: bx, y, w: bw, h: PORTRAIT ? 76 : 64 }, n > 1 ? `Continue: level ${n}` : 'Play', () => startLevel(n, !!save.cur), true, 26); y += PORTRAIT ? 92 : 78;
      const hw = (bw - 12) / 2;
      button({ x: bx, y, w: hw, h: 60 }, 'Levels', () => { scene = 'levels'; pickerPage = Math.floor((save.best - 1) / 40); }, false, 21);
      button({ x: bx + hw + 12, y, w: hw, h: 60 }, `Sound: ${muted ? 'off' : 'on'}`, () => setMuted(!muted), false, 21); y += PORTRAIT ? 96 : 80;
      const lines = ['Tap a stone to turn it · right-click or hold to turn it back', 'Water every field with no channel spilling · the levels never end', 'Keys: arrows and Space · X turns back · U undo · R restart · M mute'];
      lines.forEach((l, i) => fitTxt(l, cx, y + i * 30, 19, CREAM, W - 60, 'center', 650));
      if (totalStars()) fitTxt(`${totalStars()} stars · ${save.best - 1} levels watered`, cx, Math.min(H - 28, y + 100), 18, GOLD, W - 60, 'center', 700);
    },
  },
  levels: {
    update() { if (pressed('Escape') || pressed('Backspace')) scene = G ? 'play' : 'title'; if (pressed('ArrowRight')) pickerPage++; if (pressed('ArrowLeft')) pickerPage = Math.max(0, pickerPage - 1); },
    draw() {
      drawBackdrop(A.PAL.wheat, false);
      txt('Levels', W / 2, 60, 52, INK, 'center', 900);
      txt(`${save.best - 1} watered · ${totalStars()} stars · they never run out`, W / 2, 104, 20, INK, 'center', 700);
      const per = 40, cols = PORTRAIT ? 5 : 10, rows = per / cols, gx = 30, gy = 140, cw = (W - gx * 2) / cols, ch = Math.min(PORTRAIT ? 150 : 106, (H - gy - 120) / rows);
      const maxPage = Math.floor((save.best - 1) / per); pickerPage = clamp(pickerPage, 0, maxPage);
      for (let k = 0; k < per; k++) {
        const n = pickerPage * per + k + 1, x = gx + (k % cols) * cw, y = gy + Math.floor(k / cols) * ch, open = n <= save.best, reg = LV.REGIONS[Math.floor((n - 1) / tune.region_levels) % LV.REGIONS.length];
        const p = A.PAL[reg.crop];
        c.globalAlpha = open ? 1 : 0.4; c.fillStyle = p.soil; rr(x + 6, y + 6, cw - 12, ch - 12, 16); c.fill(); c.strokeStyle = n === save.best ? GOLD : 'rgba(52,34,18,0.6)'; c.lineWidth = n === save.best ? 4 : 2; c.stroke();
        txt(String(n), x + cw / 2, y + ch * 0.4, Math.min(34, ch * 0.32), INK, 'center', 900);
        const st = save.stars[n] || 0; for (let s = 0; s < 3; s++) star(x + cw / 2 + (s - 1) * Math.min(22, cw * 0.2), y + ch * 0.72, Math.min(9, ch * 0.08), st > s);
        c.globalAlpha = 1;
        if (open) zone(x + 6, y + 6, cw - 12, ch - 12, () => startLevel(n, save.cur && save.cur.n === n));
      }
      const by = H - 92;
      button({ x: 24, y: by, w: 180, h: 66 }, 'Back', () => { scene = G ? 'play' : 'title'; }, false, 22);
      button({ x: W - 24 - 140 * 2 - 12, y: by, w: 140, h: 66 }, 'Earlier', () => { pickerPage = Math.max(0, pickerPage - 1); }, false, 21, pickerPage === 0);
      button({ x: W - 24 - 140, y: by, w: 140, h: 66 }, 'Later', () => { pickerPage++; }, false, 21, pickerPage >= maxPage);
    },
  },
  play: {
    update(dt) {
      if (pressed('Escape') || pressed('KeyP')) { scene = 'pause'; return; }
      if (G.banner > 0) { G.banner -= dt; if (pressed('Enter') || pressed('Space')) G.banner = 0; }
      if (G.hold && !G.hold.done && time - G.hold.t0 > 0.45) { G.hold.done = true; turn(G.hold.i, -1); }
      const cols = G.L.cols;
      if (pressed('ArrowLeft')) G.cursor = Math.floor(G.cursor / cols) * cols + Math.max(0, G.cursor % cols - 1);
      if (pressed('ArrowRight')) G.cursor = Math.floor(G.cursor / cols) * cols + Math.min(cols - 1, G.cursor % cols + 1);
      if (pressed('ArrowUp')) G.cursor = Math.max(G.cursor % cols, G.cursor - cols);
      if (pressed('ArrowDown')) G.cursor = Math.min(G.L.grid.length - cols + G.cursor % cols, G.cursor + cols);
      if (!G.solved) {
        if (pressed('Space') || pressed('Enter')) turn(G.cursor, 1);
        if (pressed('KeyX') || pressed('KeyZ')) turn(G.cursor, -1);
        if (pressed('KeyU') || pressed('Backspace')) undo();
        if (pressed('KeyR')) restart();
      } else { G.solvedT += dt; if ((G.solvedT > tune.solved_pause && !document.querySelector('[aria-modal="true"]')) || ((pressed('Enter') || pressed('Space') || pressed('KeyN')) && G.solvedT > 0.4)) nextLevel(); }
      if (pressed('KeyL')) { scene = 'levels'; pickerPage = Math.floor((G.n - 1) / 40); }
      updateWater(dt);
      G.birdT -= dt; if (G.birdT <= 0) { G.birdT = 4 + looks() * 7; sfx.bird(); }
    },
    draw() { drawPlay(); },
  },
  pause: {
    update() { if (pressed('Escape') || pressed('KeyP') || pressed('Enter')) scene = 'play'; },
    draw() {
      drawPlay(true); c.fillStyle = 'rgba(30,18,8,0.55)'; c.fillRect(0, 0, W, H);
      const w = 420, x = W / 2 - w / 2, y = H / 2 - 190; panel(x, y, w, 380, 0.94);
      txt('Paused', W / 2, y + 54, 44, CREAM, 'center', 900);
      button({ x: x + 40, y: y + 96, w: w - 80, h: 64 }, 'Resume', () => { scene = 'play'; }, true, 24);
      button({ x: x + 40, y: y + 172, w: w - 80, h: 58 }, 'Levels', () => { scene = 'levels'; pickerPage = Math.floor((G.n - 1) / 40); }, false, 21);
      button({ x: x + 40, y: y + 242, w: w - 80, h: 58 }, 'Title', () => { scene = 'title'; }, false, 21);
      button({ x: x + 40, y: y + 312, w: w - 80, h: 50 }, `Sound: ${muted ? 'off' : 'on'} (M)`, () => setMuted(!muted), false, 19);
    },
  },
  figures: {
    update() {},
    draw() {
      drawBackdrop(A.PAL.wheat, false);
      const s = PORTRAIT ? 104 : 92, gap = 18; let x = 30, y = 30;
      const label = (t, lx, ly) => fitTxt(t, lx, ly, 15, CREAM, s + gap - 2, 'center', 800);
      const put = (fn, name) => { if (x + s > W - 20) { x = 30; y += s + 44; } fn(x, y); label(name, x + s / 2, y + s + 14); x += s + gap; };
      put((px, py) => { A.soil(c, px, py, s, A.PAL.wheat, 1); A.well(c, px, py, s, time, true, 0, time); }, 'Well and bullock');
      for (const crop of ['wheat', 'mustard', 'paddy', 'tea', 'cotton']) put((px, py) => { const p = A.PAL[crop]; A.soil(c, px, py, s, p, 2); A.field(c, px, py, s, p, crop, 1, 3); A.channel(c, px, py, s, 8, 1, time, A.WATER[0]); }, crop + ' field');
      put((px, py) => { A.soil(c, px, py, s, A.PAL.wheat, 2); A.field(c, px, py, s, A.PAL.wheat, 'wheat', 0, 3); A.channel(c, px, py, s, 8, 0, time, A.WATER[0]); }, 'Dry field');
      [['Boulder', 0], ['Neem tree', 1], ['Haystack', 2]].forEach(([n, k]) => put((px, py) => A.rock(c, px, py, s, k, A.PAL.mustard, 5), n));
      [['End', 1], ['Straight', 5], ['Bend', 3], ['Junction', 7], ['Crossroads', 15]].forEach(([n, m], i) => put((px, py) => { A.soil(c, px, py, s, A.PAL.wheat, 9 + i); A.channel(c, px, py, s, m, i % 2, time, A.WATER[i % 3]); }, n));
      put((px, py) => { A.soil(c, px, py, s, A.PAL.paddy, 4); A.channel(c, px, py, s, 6, 1, time, A.WATER[0]); A.pins(c, px, py, s); }, 'Fixed stone');
      put((px, py) => { A.soil(c, px, py, s, A.PAL.cotton, 4); A.channel(c, px, py, s, 3, 0, time, A.WATER[0]); A.rope(c, px + s * 0.5, py + s * 0.5, px + s * 1.18, py + s * 0.5, s); }, 'Tied stones');
      put((px, py) => { A.soil(c, px, py, s, A.PAL.wheat, 4); A.channel(c, px, py, s, 5, 1, time, A.WATER[0]); A.spill(c, px, py, s, 0, time, A.WATER[0]); }, 'A spill');
      put((px, py) => A.farmer(c, px + s / 2, py, s, 0, time), 'Farmer');
      put((px, py) => A.farmer(c, px + s / 2, py, s, 1, time), 'Farmer cheering');
      put((px, py) => A.bullockSide(c, px + s / 2, py + s * 0.55, s * 0.8, time), 'Bullock');
    },
  },
};

// ---------------- drawing ----------------
function drawBackdrop(p, clouds = true) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.sky); g.addColorStop(0.25, p.bg); g.addColorStop(1, A.mix(p.bg, '#3a2a14', 0.35)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = A.prng(31); c.strokeStyle = 'rgba(80,60,30,0.12)'; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const y = H * (0.28 + i * 0.03); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + (r() - 0.5) * 30, W * 0.7, y + (r() - 0.5) * 30, W, y); c.stroke(); }
  if (clouds) { const cy = PORTRAIT && scene !== 'title' ? H * 0.15 : H * 0.07; A.cloud(c, W * 0.12, cy, 26); A.cloud(c, W * 0.6, cy + 30, 20); }
}
function drawPlay(still = false) {
  if (!still) zones = [];
  const lv = G.L, p = A.PAL[lv.region.crop], cs = L.cs, f = G.flow;
  drawBackdrop(p);
  // the raised field everything sits on
  c.fillStyle = 'rgba(40,26,10,0.3)'; rr(L.gx - 14, L.gy - 8, lv.cols * cs + 28, lv.rows * cs + 28, 22); c.fill();
  c.fillStyle = A.mix(p.grass, '#3a2a14', 0.25); rr(L.gx - 12, L.gy - 12, lv.cols * cs + 24, lv.rows * cs + 24, 20); c.fill();
  const shakeX = i => G.shake && G.shake.i === i && time - G.shake.t0 < 0.3 ? Math.sin((time - G.shake.t0) * 60) * 4 * (1 - (time - G.shake.t0) / 0.3) : 0;
  lv.grid.forEach((q, i) => {
    const x = L.gx + q.x * cs + shakeX(i), y = L.gy + q.y * cs;
    if (q.kind === 'rock') { A.rock(c, x, y, cs, q.deco % 3, p, q.deco); return; }
    A.soil(c, x, y, cs, p, q.deco);
    const tn = G.turn[i]; let ang = 0; if (tn) { const u = (time - tn.t0) / tune.turn_time; if (u >= 1) G.turn[i] = null; else ang = -tn.dir * (Math.PI / 2) * (1 - ease(u)); }
    c.save(); if (ang) { c.translate(x + cs / 2, y + cs / 2); c.rotate(ang); c.translate(-x - cs / 2, -y - cs / 2); }
    const m = LV.cur(q), tint = A.WATER[Math.max(0, f.reach[i]) % 3];
    if (q.field) A.field(c, x, y, cs, p, lv.region.crop, G.grow[i], q.deco);
    A.channel(c, x, y, cs, m, G.fill[i], time + i * 0.37, tint);
    c.restore();
    if (q.well >= 0) A.well(c, x, y, cs, time, G.fill.some((v, j) => v > 0.05 && v < 1 && f.reach[j] === q.well) || G.solved, q.well, time * 1.1 + q.well);
    if (q.fixed) A.pins(c, x, y, cs);
  });
  // ropes between tied stones
  const tied = {}; lv.grid.forEach((q, i) => { if (q.tie >= 0) (tied[q.tie] = tied[q.tie] || []).push(q); });
  for (const k in tied) { const [a, b] = tied[k]; if (b) A.rope(c, L.gx + (a.x + 0.5) * cs, L.gy + (a.y + 0.5) * cs, L.gx + (b.x + 0.5) * cs, L.gy + (b.y + 0.5) * cs, cs); }
  // spills where water reaches an open end
  for (const [i, di] of f.spills) if (G.fill[i] > 0.6) { const q = lv.grid[i]; A.spill(c, L.gx + q.x * cs, L.gy + q.y * cs, cs, di, time, A.WATER[Math.max(0, f.reach[i]) % 3]); }
  // teaching pulse
  const h = hintCell(); if (h >= 0) { const q = lv.grid[h], u = (time * 1.4) % 1; c.strokeStyle = `rgba(255,236,140,${1 - u})`; c.lineWidth = 6; rr(L.gx + q.x * cs + 4 - u * 8, L.gy + q.y * cs + 4 - u * 8, cs - 8 + u * 16, cs - 8 + u * 16, cs * 0.16); c.stroke(); }
  if (kbUsed && !G.solved) { const q = lv.grid[G.cursor]; c.strokeStyle = '#7fe0ff'; c.lineWidth = 4; rr(L.gx + q.x * cs + 3, L.gy + q.y * cs + 3, cs - 6, cs - 6, cs * 0.14); c.stroke(); }
  drawTop(p);
  if (!still) {
    button(L.btn[0], 'Undo', undo, false, 21, !G.hist.length || G.solved);
    button(L.btn[1], 'Restart', restart, false, 21, G.solved);
    button(L.btn[2], 'Levels', () => { scene = 'levels'; pickerPage = Math.floor((G.n - 1) / 40); }, false, 21);
    button(L.btn[3], 'Menu', () => { scene = 'pause'; }, false, 21);
  }
  if (G.banner > 0) drawBanner();
  if (G.solved && G.solvedT > 0.35) drawSolved();
}
function drawTop(p) {
  const t = L.top, f = G.flow, lv = G.L; panel(t.x, t.y, t.w, t.h);
  const fieldsDry = lv.grid.filter((q, i) => q.field && !(f.reach[i] >= 0)).length, spills = f.spills.length;
  const twist = lv.twists.map(x => TWIST_NAME[x]).join(', ');
  const status = G.solved ? 'Every field drinks!' : f.meet ? 'The two waters meet: keep them apart' : fieldsDry || spills ? [fieldsDry ? `${fieldsDry} field${fieldsDry > 1 ? 's' : ''} dry` : '', spills ? `${spills} spill${spills > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ') : 'Nearly there';
  const live = starsFor(G.moves, lv.par);
  if (!t.side) {
    txt(`Level ${G.n}`, t.x + 22, t.y + 34, 34, CREAM, 'left', 900);
    fitTxt(`${lv.region.name}${twist ? ' · ' + twist : ''}`, t.x + 22, t.y + 70, 20, GOLD, t.w - 330, 'left', 750);
    fitTxt(status, t.x + 22, t.y + 104, 20, f.meet ? '#ffb0a0' : SOFT, t.w - 330, 'left', 650);
    txt(`Turns ${G.moves} · par ${lv.par}`, t.x + t.w - 22, t.y + 34, 20, CREAM, 'right', 750);
    for (let s = 0; s < 3; s++) star(t.x + t.w - 106 + s * 34, t.y + 72, 13, (G.solved ? G.stars : live) > s);
    A.farmer(c, t.x + t.w - 270, t.y + 22, 62, G.solved ? 1 : 0, time);
  } else {
    txt(`Level ${G.n}`, t.x + t.w / 2, t.y + 36, 36, CREAM, 'center', 900);
    fitTxt(`${lv.region.name}${twist ? ' · ' + twist : ''}`, t.x + t.w / 2, t.y + 72, 19, GOLD, t.w - 24, 'center', 750);
    txt(`Turns ${G.moves} · par ${lv.par}`, t.x + t.w / 2, t.y + 104, 20, CREAM, 'center', 750);
    for (let s = 0; s < 3; s++) star(t.x + t.w / 2 + (s - 1) * 36, t.y + 138, 14, (G.solved ? G.stars : live) > s);
    fitTxt(status, t.x + t.w / 2, t.y + 172, 19, f.meet ? '#ffb0a0' : SOFT, t.w - 24, 'center', 650);
    A.farmer(c, t.x + t.w / 2, t.y + 192, 50, G.solved ? 1 : 0, time);
    const hx = t.x, hy = t.y + t.h + 20; panel(hx, hy, t.w, 120, 0.6);
    ['Tap a stone to turn it', 'Right-click or hold: turn back', 'Water every field, spill none'].forEach((l, i) => fitTxt(l, hx + t.w / 2, hy + 28 + i * 32, 17, CREAM, t.w - 20, 'center', 650));
  }
}
function drawBanner() {
  const lv = G.L, u = ease(Math.min(1, (3.6 - G.banner) / 0.3)) * Math.min(1, G.banner / 0.3), w = Math.min(W - 60, 600), h = 150, x = W / 2 - w / 2, y = L.gy + 20;
  c.globalAlpha = u; panel(x, y, w, h, 0.95);
  txt(lv.cycle ? `${lv.region.name} again` : `Welcome to ${lv.region.name}`, W / 2, y + 42, 32, CREAM, 'center', 900);
  fitTxt(lv.region.twist ? lv.region.line : 'Turn each stone until water reaches every field', W / 2, y + 86, 20, GOLD, w - 30, 'center', 750);
  fitTxt(lv.cycle ? 'Every twist can turn up now, mixed together' : 'Tap to begin', W / 2, y + 120, 17, SOFT, w - 30, 'center', 650);
  c.globalAlpha = 1;
}
function drawSolved() {
  const u = ease((G.solvedT - 0.35) / 0.3), w = Math.min(W - 60, 520), h = 220, x = W / 2 - w / 2, y = L.gy + (G.L.rows * L.cs) / 2 - h / 2;
  c.globalAlpha = u; panel(x, y + (1 - u) * 20, w, h, 0.94);
  txt(`Level ${G.n} watered!`, W / 2, y + 48, 36, CREAM, 'center', 900);
  for (let s = 0; s < 3; s++) star(W / 2 + (s - 1) * 60, y + 104, 24, G.stars > s);
  txt(`${G.moves} turns · par ${G.L.par}`, W / 2, y + 146, 19, SOFT, 'center', 650);
  button({ x: x + w / 2 - 130, y: y + h - 62, w: 260, h: 50 }, `Next: level ${G.n + 1}`, nextLevel, true, 20);
  c.globalAlpha = 1;
}

// ---------------- loop ----------------
let kbUsed = false;
function step() {
  if (pressed('KeyM')) { setMuted(!muted); hit.delete('KeyM'); }
  if (pressed('ArrowLeft') || pressed('ArrowRight') || pressed('ArrowUp') || pressed('ArrowDown')) kbUsed = true;
  time += STEP; scenes[scene].update(STEP); hit.clear();
}
function drawFrame() { c.setTransform(RES, 0, 0, RES, 0, 0); zones = []; scenes[scene].draw(); }
let last, acc = 0;
function tick() { const now = clock.now(); acc += Math.min(now - last, 0.25); last = now; while (acc >= STEP) { step(); acc -= STEP; } drawFrame(); }
function frame() { tick(); requestAnimationFrame(frame); }
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }

window.game = {
  get scene() { return scene === 'play' && G && G.solved && G.solvedT > 0.35 ? 'results' : scene; }, // the solved card reads as its own scene
  get state() { return state; },
  press(code) { hit.add(code); },
  hold(code, on) { on ? down.add(code) : down.delete(code); },
  get events() { return events; },
  step(n = 1, draw = true) { for (let i = 0; i < n; i++) step(); if (draw) drawFrame(); },
  turn(i, dir = 1) { return turn(i, dir); },
};

addEventListener('resize', () => { fit(); drawFrame(); }); fit();
seed = Number(params.get('seed')) || CONFIG.seed;
scene = params.get('scene') || 'title';
if (scene === 'play') startLevel(clamp(Number(params.get('level')) || 1, 1, 100000));
else if (scene === 'figures') { /* drawn as it is */ }
state = G;
last = clock.now();
if (MANUAL) drawFrame();
else { requestAnimationFrame(frame); setInterval(timer, 50); }
})();
