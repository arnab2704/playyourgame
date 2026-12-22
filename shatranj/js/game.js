// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a chess journey against eight opponents who play at your level, on a carved Indian board with threats shown, keep a new player coming back for the next game?
// Date: 2026-12-22
// game.js: the screens, the layout, input, sound and the journey. Rules and search are in
// engine.js, the drawing in art.js and every tuning value in config.js.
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
const C = window.CHESS, A = window.ART;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const FONT = 'system-ui, "Segoe UI", sans-serif', INK = '#2a140b', CREAM = '#fbf1dc', GOLD = '#f0c560', SOFT = 'rgba(251,241,220,0.8)', RED = '#e0483a';
const NAMES = ['', 'Pyada', 'Ghoda', 'Oont', 'Haathi', 'Wazir', 'Raja'], ENG = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];

// ---------------- the journey ----------------
const OPP = [
  { name: 'Chhotu', place: 'Chai stall, the village chaupal', hello: 'Bhaiya, one game while the chai boils?', lost: 'Arre! Again, again!', won: 'Chai is on you today!',
    face: { bg: '#e7a95b', skin: '#a8673f', hair: '#1c120c', head: 'mess', cloth: '#3b7fc4', scarf: '#d23b2f', grin: true, cheeks: true } },
  { name: 'Dadi Amma', place: 'The aangan of the family home', hello: 'Sit, beta. I taught your father this game.', lost: 'Shabash! You have grown.', won: 'Eat something, then try again.',
    face: { bg: '#d8b6d8', skin: '#b67d52', hair: '#d9d4cf', head: 'dupatta', hat: '#f4efe4', cloth: '#f4efe4', glasses: true, bindi: true, earrings: true } },
  { name: 'Masterji', place: 'The school verandah', hello: 'Think before you touch a piece.', lost: 'Full marks. Well played.', won: 'Homework: guard your pieces.',
    face: { bg: '#9fc7a2', skin: '#9b6440', hair: '#2a2220', head: 'part', cloth: '#e9e2d0', glasses: true, tache: 'thin', raise: 2 } },
  { name: 'Pandit Ji', place: 'Assi Ghat, Varanasi', hello: 'Patience, like the river.', lost: 'The river carries us both. Well done.', won: 'Slow down. The Ganga does not hurry.',
    face: { bg: '#f2c26b', skin: '#a66b43', hair: '#efeae2', head: 'bald', cloth: '#f2a33a', tilak: true, beard: true, facial: '#efeae2' } },
  { name: 'Colonel Sahab', place: 'The club lawn, Shimla', hello: 'Mind your flanks! Shall we?', lost: 'A fine campaign. My salute.', won: 'Regroup and come again!',
    face: { bg: '#a9bfd6', skin: '#b07a4e', hair: '#bdb7b0', head: 'cap', hat: '#6b6d3a', cloth: '#6b6d3a', tache: 'handlebar', facial: '#e8e3dc', raise: 3 } },
  { name: 'Begum Sahiba', place: 'A haveli in Lucknow', hello: 'Pehle aap. You move first.', lost: 'How graceful. I am impressed.', won: 'Such haste. Try again, with tehzeeb.',
    face: { bg: '#c9a3c9', skin: '#c08a5f', hair: '#1c120c', head: 'dupatta', hat: '#2f7d6d', cloth: '#2f7d6d', nath: true, earrings: true, bindi: false } },
  { name: 'Diwan Sahab', place: 'The court hall, Mysore', hello: 'Every piece has its duty.', lost: 'The kingdom needs players like you.', won: 'A loose piece is a weak treasury.',
    face: { bg: '#e0c38a', skin: '#8f5a37', hair: '#2a2220', head: 'peta', hat: '#e8dcc0', cloth: '#26314f', glasses: true, tache: 'handlebar', facial: '#2a2220' } },
  { name: 'The Maharaja', place: 'The durbar, Jaipur', hello: 'The whole court is watching.', lost: 'Checkmate, in my own durbar! Bravo.', won: 'Come back when you are ready.',
    face: { bg: '#e46a5a', skin: '#b17a4c', hair: '#1c120c', head: 'safa', hat: '#e2872b', cloth: '#7d1e3a', beard: true, tache: 'handlebar', pearls: true, ring: '#ffe08a' } },
];
// in the opening the noise is smaller, so even Chhotu develops like a person and does not push flank pawns at random
const level = (n, pos) => { const early = pos && pos.full <= tune.opening_moves; return { depth: tune['o' + n + '_depth'], nodes: tune['o' + n + '_nodes'], temp: tune['o' + n + '_temp'] * (early ? tune.opening_calm : 1), blunder: tune['o' + n + '_blunder'] * (early ? tune.opening_calm : 1), quiesce: n >= tune.quiesce_from }; };

// ---------------- saved progress ----------------
const SAVE_KEY = 'shatranj-v1';
const save = { open: 1, stars: [0, 0, 0, 0, 0, 0, 0, 0], color: 0, threats: true, games: 0, game: null };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s) { Object.assign(save, s); save.stars = (s.stars || []).concat([0, 0, 0, 0, 0, 0, 0, 0]).slice(0, 8); } } catch (e) { /* no storage: progress lasts this visit */ }
const writeSave = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } };
const COLOR_SET = ['White', 'Black', 'Either'];

// ---------------- the screen ----------------
const cv = document.getElementById('game'), c = cv.getContext('2d');
let W = 720, H = 1280, RES = 1, PORTRAIT = true, L = {};
const bg = document.createElement('canvas'), bgc = bg.getContext('2d'); let bgKey = '';
function fit() {
  const iw = Math.max(1, innerWidth), ih = Math.max(1, innerHeight);
  PORTRAIT = ih >= iw;
  if (PORTRAIT) { W = 720; H = Math.round(clamp(720 * ih / iw, 1120, 1600)); } else { H = 720; W = Math.round(clamp(720 * iw / ih, 1020, 1400)); }
  const z = Math.min(iw / W, ih / H); cv.style.width = Math.round(W * z) + 'px'; cv.style.height = Math.round(H * z) + 'px';
  cv.style.marginTop = Math.max(0, Math.floor((ih - H * z) / 2)) + 'px';
  RES = Math.min(2.5, Math.max(1, z * (devicePixelRatio || 1))); if (params.get('render') === 'cheap') RES = 1;
  cv.width = Math.round(W * RES); cv.height = Math.round(H * RES);
  layout(); bgKey = '';
}
function layout() {
  L = {};
  if (PORTRAIT) {
    const bs = Math.floor((W - 36) / 1.105 / 8) * 8, bw = bs / 8 * 0.42;
    const content = 100 + 18 + bs + 2 * bw + 12 + 22 + 100 + 12 + 40 + 28 + 66, extra = Math.max(0, H - 36 - content), gap = Math.min(40, extra / 5), y0 = 18 + (extra - gap * 4) / 2;
    L.opp = { x: 24, y: y0, w: W - 48, h: 100 };
    L.bs = bs; L.bw = bw; L.bx = Math.round((W - bs) / 2); L.by = Math.round(L.opp.y + L.opp.h + 18 + gap + bw + 6);
    L.you = { x: 24, y: L.by + bs + bw + 22 + gap, w: W - 48, h: 100 };
    L.tick = { x: 24, y: L.you.y + L.you.h + 12, w: W - 48, h: 40 };
    const by = L.tick.y + L.tick.h + 28 + gap, bwid = (W - 48 - 3 * 12) / 4;
    L.btn = [0, 1, 2, 3].map(i => ({ x: 24 + i * (bwid + 12), y: by, w: bwid, h: 66 }));
  } else {
    const bs = Math.floor((H - 56) / 1.105 / 8) * 8, bw = bs / 8 * 0.42;
    L.bs = bs; L.bw = bw; L.bx = Math.round(24 + bw + 6); L.by = Math.round((H - bs) / 2);
    const px = L.bx + bs + bw + 30, pw = W - px - 24;
    L.opp = { x: px, y: 24, w: pw, h: 100 };
    L.you = { x: px, y: H - 24 - 66 * 2 - 12 - 16 - 100, w: pw, h: 100 };
    L.tick = { x: px, y: 140, w: pw, h: L.you.y - 156, list: true };
    const bwid = (pw - 12) / 2, by = H - 24 - 66 * 2 - 12;
    L.btn = [0, 1, 2, 3].map(i => ({ x: px + (i % 2) * (bwid + 12), y: by + Math.floor(i / 2) * 78, w: bwid, h: 66 }));
  }
  L.sq = L.bs / 8;
}
function paintBg(flip) {
  const key = W + 'x' + H + ':' + RES + ':' + (flip ? 1 : 0);
  if (key === bgKey) return; bgKey = key;
  bg.width = cv.width; bg.height = cv.height; bgc.setTransform(RES, 0, 0, RES, 0, 0);
  A.cloth(bgc, W, H); A.board(bgc, L.bx, L.by, L.bs, flip);
}
function txt(s, x, y, size, col, align = 'center', weight = 700, base = 'middle') { c.fillStyle = col; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y); }
function fitTxt(s, x, y, size, col, maxW, align = 'left', weight = 700) { c.font = `${weight} ${size}px ${FONT}`; while (size > 12 && c.measureText(s).width > maxW) { size -= 1; c.font = `${weight} ${size}px ${FONT}`; } txt(s, x, y, size, col, align, weight); }
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function panel(x, y, w, h, a = 0.78) { c.fillStyle = `rgba(42,20,11,${a})`; rr(x, y, w, h, 16); c.fill(); c.strokeStyle = 'rgba(240,197,96,0.55)'; c.lineWidth = 2; c.stroke(); }
let zones = [];
const zone = (x, y, w, h, fn) => zones.push({ x, y, w, h, fn });
function button(b, label, fn, on, size = 22, dim = false) {
  c.globalAlpha = dim ? 0.45 : 1;
  c.fillStyle = on ? GOLD : 'rgba(42,20,11,0.86)'; rr(b.x, b.y, b.w, b.h, 14); c.fill();
  c.strokeStyle = on ? '#8a5a14' : 'rgba(240,197,96,0.6)'; c.lineWidth = 2; c.stroke();
  fitTxt(label, b.x + b.w / 2, b.y + b.h / 2 + 1, size, on ? INK : CREAM, b.w - 16, 'center', 800);
  c.globalAlpha = 1; if (!dim) zone(b.x - 3, b.y - 3, b.w + 6, b.h + 6, fn);
}
function star(x, y, r, on) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } c.closePath(); c.fillStyle = on ? GOLD : 'rgba(251,241,220,0.22)'; c.fill(); if (on) { c.strokeStyle = '#8a5a14'; c.lineWidth = 1.5; c.stroke(); } }
function lock(x, y, s) { c.strokeStyle = CREAM; c.lineWidth = 3 * s; c.beginPath(); c.arc(x, y - 6 * s, 7 * s, Math.PI, TAU); c.stroke(); c.fillStyle = CREAM; rr(x - 11 * s, y - 6 * s, 22 * s, 17 * s, 3 * s); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, y + 1 * s, 2.6 * s, 0, TAU); c.fill(); }

// ---------------- sound, all made in code ----------------
let ac = null, out = null, muted = false, noiseBuf = null;
function audioInit() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; return; }
  out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; out.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.5), ac.sampleRate); const d = noiseBuf.getChannelData(0), r = A.prng(9); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
}
function setMuted(m) { muted = m; if (out) out.gain.value = m ? 0 : tune.volume; }
addEventListener('tune', () => setMuted(muted));
function tone(freq, dur, type = 'sine', vol = 0.2, at = 0, slide = 0) {
  if (!ac || muted) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function knock(freq, vol, dur = 0.09) { // a wooden knock: a filtered noise tap over a short low tone
  if (!ac || muted) return; const t = ac.currentTime, s = ac.createBufferSource(); s.buffer = noiseBuf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3; const g = ac.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur + 0.02);
  tone(freq / 9, dur * 1.3, 'triangle', vol * 0.6);
}
const sfx = {
  move: () => knock(1900, 0.5),
  capture: () => { knock(900, 0.8, 0.14); knock(1500, 0.35, 0.07); },
  check: () => { tone(880, 0.25, 'sine', 0.16); tone(1320, 0.35, 'sine', 0.12, 0.09); },
  castle: () => { knock(1700, 0.45); setTimeout(() => knock(1800, 0.4), 90); },
  lift: () => tone(520, 0.05, 'triangle', 0.08),
  nope: () => tone(180, 0.12, 'triangle', 0.14),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.15, i * 0.11)),
  lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, 0.4, 'sine', 0.13, i * 0.16)),
  draw: () => [523, 523, 659].forEach((f, i) => tone(f, 0.3, 'sine', 0.12, i * 0.14)),
  click: () => tone(660, 0.05, 'triangle', 0.1),
};

// ---------------- the game in play ----------------
let G = null, scene = 'title', state = null, time = 0, flipFriend = false;
function newGame(mode, lvl, you) {
  G = { mode, lvl, you, pos: C.Pos.start(), rec: [], sel: -1, targets: [], cursor: you === 1 ? 6 * 16 + 4 : 16 + 4, drag: null, anim: null, knocks: [], aiT: 0, over: null, resT: 0,
    undoUsed: false, promo: null, thinking: false, started: time, hello: 2.6 };
  state = G; scene = 'play'; seed = (Number(params.get('seed')) || CONFIG.seed) + save.games * 7919 + lvl * 104729;
  events.push({ type: 'start', mode, lvl, you });
}
function startJourney(n) {
  const you = save.color === 2 ? (save.games % 2) : save.color;
  newGame('ai', n, you); storeGame();
}
function storeGame() { if (!G) return; save.game = G.over ? null : { mode: G.mode, lvl: G.lvl, you: G.you, moves: G.rec.map(r => r.m), undoUsed: G.undoUsed }; writeSave(); }
function resumeGame() {
  const s = save.game; if (!s) return false;
  newGame(s.mode, s.lvl, s.you); G.undoUsed = s.undoUsed; G.hello = 0;
  for (const m of s.moves) { const legal = G.pos.legal(); if (!legal.includes(m)) break; applyMove(m, true); }
  return true;
}
const flipped = () => G ? (G.mode === 'ai' ? G.you === 1 : flipFriend) : false;
const humanTurn = () => G && !G.over && (G.mode === 'friend' || G.pos.side === G.you);
function sqXY(s) { const f = s & 7, r = s >> 4, fl = flipped(); const col = fl ? 7 - f : f, row = fl ? r : 7 - r; return [L.bx + (col + 0.5) * L.sq, L.by + (row + 0.5) * L.sq]; }
function xySq(x, y) { const col = Math.floor((x - L.bx) / L.sq), row = Math.floor((y - L.by) / L.sq); if (col < 0 || col > 7 || row < 0 || row > 7) return -1; const fl = flipped(); const f = fl ? 7 - col : col, r = fl ? row : 7 - row; return r * 16 + f; }
function select(s) {
  const p = G.pos.b[s];
  if (p && (p >> 3) === G.pos.side) { G.sel = s; G.targets = G.pos.legal().filter(m => C.mF(m) === s); sfx.lift(); return true; }
  G.sel = -1; G.targets = []; return false;
}
function tryMove(to, near) { // move the selected piece to square `to`, or to the nearest legal square to point near
  if (G.sel < 0) return false;
  let list = G.targets.filter(m => C.mT(m) === to);
  if (!list.length && near) {
    let best = null, bd = L.sq * 0.75;
    for (const m of G.targets) { const [x, y] = sqXY(C.mT(m)), d = Math.hypot(x - near[0], y - near[1]); if (d < bd) { bd = d; best = C.mT(m); } }
    if (best !== null) list = G.targets.filter(m => C.mT(m) === best);
  }
  if (!list.length) return false;
  if (list.length > 1) { G.promo = { list, to: C.mT(list[0]) }; return true; }
  applyMove(list[0]); return true;
}
function applyMove(m, quiet = false) {
  const pos = G.pos, legal = pos.legal(), san = pos.san(m, legal), f = C.mF(m), t = C.mT(m), fl = C.mFl(m);
  const pc = pos.b[f]; let capSq = t; if (fl & 1) capSq = t + (pos.side ? 16 : -16);
  const cap = pos.b[capSq];
  pos.make(m);
  G.rec.push({ m, san, cap, pc, side: pos.side ^ 1 });
  G.sel = -1; G.targets = []; G.promo = null; G.aiT = 0;
  if (!quiet) {
    G.anim = { pc, f, t, t0: time, rook: fl & 2 ? [t > f ? f + 3 : f - 4, t > f ? f + 1 : f - 1] : null };
    if (cap) G.knocks.push({ pc: cap, s: capSq, t0: time + tune.slide_time * 0.8 });
    if (pos.inCheck()) sfx.check(); else if (cap) sfx.capture(); else if (fl & 2) sfx.castle(); else sfx.move();
    events.push({ type: 'move', san });
  }
  const res = pos.result();
  if (res) endGame(res, quiet);
  else if (!quiet) storeGame();
}
function endGame(res, quiet) {
  G.over = res; G.resT = 0; G.over.t0 = time;
  let starsNow = 0;
  if (G.mode === 'ai' && res.winner === G.you) {
    const yourMoves = Math.ceil(G.rec.length / 2);
    starsNow = 1 + (G.undoUsed ? 0 : 1) + (yourMoves <= tune.star_moves ? 1 : 0);
    const i = G.lvl - 1; save.stars[i] = Math.max(save.stars[i], starsNow); save.open = Math.max(save.open, Math.min(8, G.lvl + 1));
  }
  G.over.stars = starsNow;
  if (G.mode === 'ai') save.games++;
  save.game = null; writeSave();
  if (!quiet) { const youWon = G.mode === 'friend' ? res.winner >= 0 : res.winner === G.you; if (res.winner < 0) sfx.draw(); else if (youWon) sfx.win(); else sfx.lose(); }
  // a site that hosts the game can ask for a rating here; nothing listens when it plays on its own
  if (!quiet) try { dispatchEvent(new CustomEvent('pyg:level', { detail: G.mode === 'ai' ? { level: G.lvl, label: 'your game with ' + OPP[G.lvl - 1].name } : { level: 'vs-friend', label: 'this game' } })); } catch (e) { /* optional */ }
  events.push({ type: 'end', kind: res.kind, winner: res.winner });
}
function undo() {
  if (!G || G.anim || G.promo || !G.rec.length) return;
  const back = () => { G.pos.unmake(); G.rec.pop(); };
  if (G.mode === 'friend') back();
  else {
    if (!G.rec.some(r => r.side === G.you)) return; // nothing of yours to take back
    while (G.rec.length) { const r = G.rec[G.rec.length - 1]; back(); if (r.side === G.you) break; }
  }
  G.over = null; G.undoUsed = G.mode === 'ai' ? true : G.undoUsed; G.sel = -1; G.targets = []; G.aiT = 0; G.knocks = [];
  sfx.click(); storeGame(); events.push({ type: 'undo' });
}
function aiStep(dt) {
  if (G.mode !== 'ai' || G.over || G.anim || G.pos.side === G.you) return;
  G.aiT += dt; G.thinking = true;
  if (G.aiT < tune.ai_pause) return;
  C.setStyle({ flank: tune.flank_pawn }); const res = C.think(G.pos, level(G.lvl, G.pos), rng);
  G.thinking = false;
  if (res) applyMove(res.move);
}
function resign() { if (!G || G.over) return; endGame({ kind: 'resign', winner: G.mode === 'ai' ? G.you ^ 1 : G.pos.side ^ 1 }, false); }

// ---------------- input ----------------
const down = new Set(), hit = new Set();
const pressed = code => hit.has(code);
addEventListener('keydown', e => { audioInit(); if (!e.repeat) { down.add(e.code); hit.add(e.code); } if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => down.delete(e.code));
addEventListener('blur', () => down.clear());
let ptr = null;
function toLogical(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
cv.addEventListener('pointerdown', e => {
  audioInit(); e.preventDefault(); const [x, y] = toLogical(e);
  for (let i = zones.length - 1; i >= 0; i--) { const z = zones[i]; if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) { z.fn(); sfx.click(); return; } }
  if (scene !== 'play' || !humanTurn() || G.anim) return;
  if (G.promo) return;
  const s = xySq(x, y); if (s < 0) { G.sel = -1; G.targets = []; return; }
  if (G.sel >= 0 && G.targets.some(m => C.mT(m) === s)) { tryMove(s); return; }
  if (select(s)) { ptr = { id: e.pointerId, x0: x, y0: y, x, y, drag: false }; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } }
  else { G.sel = -1; G.targets = []; }
});
cv.addEventListener('pointermove', e => { if (!ptr || ptr.id !== e.pointerId) return; const [x, y] = toLogical(e); ptr.x = x; ptr.y = y; if (Math.hypot(x - ptr.x0, y - ptr.y0) > 10) ptr.drag = true; });
cv.addEventListener('pointerup', e => {
  if (!ptr || ptr.id !== e.pointerId) return; const p = ptr; ptr = null;
  if (!p.drag || !G || G.sel < 0) return;
  const s = xySq(p.x, p.y);
  if (s === G.sel) return; // dropped back: stays picked
  if (!tryMove(s, [p.x, p.y])) { sfx.nope(); G.sel = -1; G.targets = []; }
});
cv.addEventListener('contextmenu', e => e.preventDefault());

function keyboardPlay() {
  if (!humanTurn() || G.anim) return;
  if (G.promo) { const map = { Digit1: 5, KeyQ: 5, Digit2: 4, KeyR: 4, Digit3: 3, KeyB: 3, Digit4: 2, KeyN: 2 }; for (const k in map) if (pressed(k)) { const m = G.promo.list.find(x => C.mPr(x) === map[k]); if (m) applyMove(m); } if (pressed('Escape')) G.promo = null; return; }
  const fl = flipped(); let f = G.cursor & 7, r = G.cursor >> 4;
  if (pressed('ArrowLeft')) f += fl ? 1 : -1; if (pressed('ArrowRight')) f += fl ? -1 : 1;
  if (pressed('ArrowUp')) r += fl ? -1 : 1; if (pressed('ArrowDown')) r += fl ? 1 : -1;
  G.cursor = clamp(r, 0, 7) * 16 + clamp(f, 0, 7);
  if (pressed('Space') || pressed('Enter')) {
    if (G.sel >= 0 && G.targets.some(m => C.mT(m) === G.cursor)) tryMove(G.cursor);
    else if (!select(G.cursor)) sfx.nope();
  }
}

// ---------------- scenes ----------------
const firstUnbeaten = () => { for (let i = 0; i < save.open; i++) if (!save.stars[i]) return i + 1; return save.open; };
const scenes = {
  title: {
    update() {
      if (pressed('Enter') || pressed('Space')) { if (!resumeGame()) startJourney(firstUnbeaten()); }
      if (pressed('KeyF')) newGame('friend', 0, 0);
      if (pressed('KeyJ')) scene = 'map';
    },
    draw() {
      drawCloth(); const cx = W / 2, P2 = PORTRAIT, top = P2 ? H * 0.15 : 78;
      c.fillStyle = 'rgba(42,20,11,0.55)'; rr(cx - (P2 ? 330 : 460), top - 70, P2 ? 660 : 920, H - top + 40, 30); c.fill();
      txt('Shatranj', cx, top, P2 ? 104 : 88, CREAM, 'center', 900);
      txt('Chess as India plays it', cx, top + (P2 ? 70 : 58), P2 ? 28 : 24, GOLD, 'center', 700);
      const ps = P2 ? 88 : 72, row = top + (P2 ? 175 : 140);
      [4, 2, 3, 5, 6, 1].forEach((t, i) => { const x = cx + (i - 2.5) * ps * 1.12; A.piece(c, t, i % 2, x, row, ps, { shadow: 1 }); txt(NAMES[t], x, row + ps * 0.6, 16, SOFT, 'center', 700); });
      const bw = P2 ? 440 : 400, bh = P2 ? 70 : 56, gap = P2 ? 84 : 66, bx = cx - bw / 2; let y = row + ps * 0.6 + (P2 ? 50 : 28);
      if (save.game) { button({ x: bx, y, w: bw, h: bh }, `Continue: ${save.game.mode === 'ai' ? 'vs ' + OPP[save.game.lvl - 1].name : 'a friend'}`, () => resumeGame(), true, 24); y += gap; }
      button({ x: bx, y, w: bw, h: bh }, 'The journey', () => { scene = 'map'; }, !save.game, 24); y += gap;
      button({ x: bx, y, w: bw, h: bh }, 'Play a friend on this device', () => newGame('friend', 0, 0), false, 21); y += gap;
      const hw = (bw - 12) / 2;
      button({ x: bx, y, w: hw, h: bh - 8 }, `Play as: ${COLOR_SET[save.color]}`, () => { save.color = (save.color + 1) % 3; writeSave(); }, false, 18);
      button({ x: bx + hw + 12, y, w: hw, h: bh - 8 }, `Sound: ${muted ? 'off' : 'on'}`, () => setMuted(!muted), false, 18); y += gap + (P2 ? 10 : 0);
      const lines = ['Tap a piece, then a square, or drag it · U take back · T threat marks', 'Enter: your next opponent · J the journey · F a friend · M mute'];
      lines.forEach((l, i) => fitTxt(l, cx, Math.min(H - 44 + i * 26, y + i * 28), 18, SOFT, (P2 ? 640 : 900) - 20, 'center', 600));
    },
  },
  map: {
    update() { if (pressed('Escape') || pressed('Backspace')) scene = 'title'; if (pressed('Enter')) startJourney(firstUnbeaten()); },
    draw() {
      drawCloth();
      txt('The journey', W / 2, 60, 52, CREAM, 'center', 900);
      const total = save.stars.reduce((a, b) => a + b, 0);
      txt(`From the chai stall to the Maharaja's durbar · ${total} of 24 stars`, W / 2, 106, 20, GOLD, 'center', 700);
      const cols = PORTRAIT ? 2 : 4, rows = 8 / cols, gx = 24, gy = 136, cw = (W - gx * 2 - (cols - 1) * 14) / cols, ch = Math.min(PORTRAIT ? 230 : 250, (H - gy - 110 - (rows - 1) * 14) / rows);
      // the road joining the stops

      for (let i = 0; i < 8; i++) {
        const col = i % cols, rw = Math.floor(i / cols), x = gx + col * (cw + 14), y = gy + rw * (ch + 14), o = OPP[i], open = i < save.open;
        panel(x, y, cw, ch, open ? 0.86 : 0.6);
        const fr = Math.min(56, ch * 0.26);
        c.globalAlpha = open ? 1 : 0.45; A.face(c, x + cw / 2, y + 18 + fr, fr, o.face); c.globalAlpha = 1;
        if (!open) lock(x + cw / 2, y + 18 + fr, 1.6);
        fitTxt(`${i + 1}. ${o.name}`, x + cw / 2, y + 36 + fr * 2, 24, open ? CREAM : SOFT, cw - 20, 'center', 800);
        fitTxt(o.place, x + cw / 2, y + 64 + fr * 2, 16, SOFT, cw - 20, 'center', 600);
        for (let s = 0; s < 3; s++) star(x + cw / 2 + (s - 1) * 30, y + ch - 24, 11, save.stars[i] > s);
        if (open) zone(x, y, cw, ch, () => startJourney(i + 1));
      }
      button({ x: 24, y: H - 88, w: 200, h: 64 }, 'Back', () => { scene = 'title'; }, false, 22);
      fitTxt('Tap an opponent to play · Enter plays the next one', W - 24, H - 56, 18, SOFT, W - 270, 'right', 600);
    },
  },
  play: {
    update(dt) {
      if (G.over) G.resT += dt;
      if (G.hello > 0) G.hello -= dt;
      if (pressed('Escape') || pressed('KeyP')) { if (G.promo) G.promo = null; else { scene = 'pause'; return; } }
      if (G.anim && time - G.anim.t0 >= tune.slide_time) G.anim = null;
      G.knocks = G.knocks.filter(k => time - k.t0 < 0.45);
      if (pressed('KeyU') || pressed('Backspace')) undo();
      if (pressed('KeyT')) { save.threats = !save.threats; writeSave(); }
      if (G.over && G.resT > tune.results_delay) { if (pressed('Enter') || pressed('KeyN')) nextAfter(); if (pressed('KeyR')) rematch(); return; }
      keyboardPlay();
      aiStep(dt);
    },
    draw() { drawPlay(); },
  },
  pause: {
    update() { if (pressed('Escape') || pressed('KeyP') || pressed('Enter')) scene = 'play'; },
    draw() {
      drawPlay(true); c.fillStyle = 'rgba(20,8,4,0.6)'; c.fillRect(0, 0, W, H);
      const w = 420, x = W / 2 - w / 2, y = H / 2 - 200; panel(x, y, w, 400, 0.92);
      txt('Paused', W / 2, y + 56, 44, CREAM, 'center', 900);
      button({ x: x + 40, y: y + 100, w: w - 80, h: 64 }, 'Resume', () => { scene = 'play'; }, true, 24);
      button({ x: x + 40, y: y + 178, w: w - 80, h: 60 }, 'Start this game again', () => { save.game = null; G.mode === 'ai' ? startJourney(G.lvl) : newGame('friend', 0, 0); }, false, 21);
      button({ x: x + 40, y: y + 252, w: w - 80, h: 60 }, G.mode === 'ai' ? 'The journey' : 'Title', () => { scene = G.mode === 'ai' ? 'map' : 'title'; }, false, 21);
      button({ x: x + 40, y: y + 326, w: w - 80, h: 52 }, `Sound: ${muted ? 'off' : 'on'} (M)`, () => setMuted(!muted), false, 19);
    },
  },
  figures: {
    update() {},
    draw() {
      drawCloth();
      txt('The pieces', W / 2, 50, 40, CREAM, 'center', 900);
      const ps = PORTRAIT ? 104 : 96, cols = 6, x0 = W / 2 - (cols - 1) * ps * 0.55;
      for (let col = 0; col < 2; col++) for (let t = 1; t <= 6; t++) {
        const x = x0 + (t - 1) * ps * 1.1, y = 140 + col * (ps + 50);
        A.piece(c, t, col, x, y, ps, { shadow: 1 });
        txt(NAMES[t], x, y + ps * 0.58, 18, CREAM, 'center', 800); txt(`(${ENG[t]})`, x, y + ps * 0.58 + 20, 14, SOFT, 'center', 600);
      }
      const fy = 140 + 2 * (ps + 50) + 40; txt('The opponents', W / 2, fy, 34, CREAM, 'center', 900);
      const fc = PORTRAIT ? 4 : 8, fr = PORTRAIT ? 62 : 54, fw = (W - 40) / fc;
      OPP.forEach((o, i) => { const x = 20 + (i % fc + 0.5) * fw, y = fy + 40 + fr + Math.floor(i / fc) * (fr * 2 + 70); A.face(c, x, y, fr, o.face); fitTxt(o.name, x, y + fr + 22, 17, CREAM, fw - 8, 'center', 800); });
      A.piece(c, 6, 1, W - 90, 64, 80, { tip: 1, shadow: 1 }); txt('A beaten Raja', W - 90, 112, 14, SOFT, 'center', 700);
    },
  },
};
function nextAfter() { if (G.mode === 'friend') { newGame('friend', 0, 0); return; } const won = G.over.winner === G.you; startJourney(won && G.lvl < 8 ? G.lvl + 1 : G.lvl); }
function rematch() { G.mode === 'friend' ? newGame('friend', 0, 0) : startJourney(G.lvl); }

let clothKey = '', clothC = document.createElement('canvas');
function drawCloth() {
  const key = W + 'x' + H + ':' + RES; if (key !== clothKey) { clothKey = key; clothC.width = cv.width; clothC.height = cv.height; const g = clothC.getContext('2d'); g.setTransform(RES, 0, 0, RES, 0, 0); A.cloth(g, W, H); }
  c.drawImage(clothC, 0, 0, W, H);
}

// ---------------- drawing the game ----------------
function drawBar(b, who, col, mine) {
  panel(b.x, b.y, b.w, b.h, 0.82);
  const fr = 38, fx = b.x + 14 + fr, fy = b.y + b.h / 2;
  if (who === 'ai') A.face(c, fx, fy, fr, OPP[G.lvl - 1].face);
  else { c.fillStyle = col ? '#3b1a10' : '#efe0bf'; c.beginPath(); c.arc(fx, fy, fr, 0, TAU); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke(); A.piece(c, 6, col, fx, fy + 2, fr * 1.5); }
  const name = who === 'ai' ? OPP[G.lvl - 1].name : G.mode === 'friend' ? (col ? 'Black' : 'White') : 'You';
  const nx = fx + fr + 16, maxW = b.w - (nx - b.x) - 16;
  const turn = !G.over && G.pos.side === col;
  fitTxt(name + (G.mode === 'ai' && who !== 'ai' ? ` (${col ? 'Black' : 'White'})` : ''), nx, b.y + 28, 24, turn ? GOLD : CREAM, maxW * 0.62, 'left', 800);
  let status = '';
  if (G.over) { status = G.over.winner === col ? 'Wins' : G.over.winner < 0 ? 'Draw' : ''; }
  else if (turn) { status = G.pos.inCheck() ? 'Check!' : who === 'ai' ? 'Thinking' + '.'.repeat(1 + Math.floor(time * 3) % 3) : 'Your move'; }
  else if (who === 'ai' && G.hello > 0) status = '"' + OPP[G.lvl - 1].hello + '"';
  else if (who === 'ai') status = OPP[G.lvl - 1].place;
  fitTxt(status, nx, b.y + 58, 18, status === 'Check!' ? '#ff8a7a' : SOFT, maxW, 'left', 650);
  // the tray: pieces this side has taken, and the material lead
  const taken = G.rec.filter(r => r.cap && r.side === col).map(r => r.cap & 7).sort((a, z) => z - a);
  let tx = nx, ty = b.y + 84; const ts = 26;
  for (const t of taken) { if (tx > b.x + b.w - 70) break; A.piece(c, t, col ^ 1, tx + ts / 2, ty, ts); tx += ts * 0.62; }
  const mat = side => G.rec.filter(r => r.cap && r.side === side).reduce((a, r) => a + C.VAL[r.cap & 7], 0) + G.rec.filter(r => r.side === side && C.mPr(r.m)).reduce((a, r) => a + C.VAL[C.mPr(r.m)] - 100, 0);
  const lead = Math.round((mat(col) - mat(col ^ 1)) / 100);
  if (lead > 0) txt('+' + lead, b.x + b.w - 26, ty, 20, GOLD, 'right', 800);
  if (turn) { c.strokeStyle = GOLD; c.lineWidth = 3; rr(b.x + 2, b.y + 2, b.w - 4, b.h - 4, 14); c.stroke(); }
}
function drawPlay(still = false) {
  zones = still ? zones : [];
  const fl = flipped(); paintBg(fl); c.drawImage(bg, 0, 0, W, H);
  const pos = G.pos, sq = L.sq;
  const sqRect = (s, col, inset = 0) => { const [x, y] = sqXY(s); c.fillStyle = col; c.fillRect(x - sq / 2 + inset, y - sq / 2 + inset, sq - inset * 2, sq - inset * 2); };
  // the last move
  const last = G.rec[G.rec.length - 1];
  if (last) { sqRect(C.mF(last.m), 'rgba(240,197,96,0.38)'); sqRect(C.mT(last.m), 'rgba(240,197,96,0.5)'); }
  if (G.sel >= 0) sqRect(G.sel, 'rgba(120,200,120,0.5)');
  // check glow
  if (!G.over || G.over.kind !== 'mate') { if (pos.inCheck()) { const [x, y] = sqXY(pos.ks[pos.side]); const g = c.createRadialGradient(x, y, 2, x, y, sq * 0.7); g.addColorStop(0, 'rgba(255,60,40,0.85)'); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.fillRect(x - sq / 2, y - sq / 2, sq, sq); } }
  else { const [x, y] = sqXY(pos.ks[pos.side]); c.fillStyle = 'rgba(200,30,20,0.45)'; c.fillRect(x - sq / 2, y - sq / 2, sq, sq); }
  // threat marks: your loose pieces in red, the other side's in gold
  if (save.threats && !G.over && !G.anim) {
    const me = G.mode === 'ai' ? G.you : pos.side;
    for (const s of pos.hanging(me)) { const [x, y] = sqXY(s); c.strokeStyle = 'rgba(255,70,50,0.95)'; c.lineWidth = 4; c.setLineDash([7, 5]); c.beginPath(); c.arc(x, y, sq * 0.44, 0, TAU); c.stroke(); c.setLineDash([]); }
    for (const s of pos.hanging(me ^ 1)) { const [x, y] = sqXY(s); c.strokeStyle = 'rgba(255,214,90,0.95)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, sq * 0.44, 0, TAU); c.stroke(); }
  }
  // the pieces
  const animating = G.anim ? ease((time - G.anim.t0) / tune.slide_time) : 1;
  const dragging = ptr && ptr.drag && G.sel >= 0;
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const s = r * 16 + f, p = pos.b[s]; if (!p) continue;
    if (G.anim && (s === G.anim.t || (G.anim.rook && s === G.anim.rook[1]))) continue;
    if (dragging && s === G.sel) continue;
    const [x, y] = sqXY(s);
    let tip = 0; if (G.over && G.over.kind === 'mate' && (p & 7) === 6 && (p >> 3) === pos.side) tip = ease((time - G.over.t0 - tune.slide_time) / tune.tip_time);
    if (G.over && G.over.kind === 'resign' && (p & 7) === 6 && (p >> 3) !== G.over.winner) tip = ease((time - G.over.t0) / tune.tip_time);
    A.piece(c, p & 7, p >> 3, x, y - (s === G.sel ? sq * 0.06 : 0), sq * 0.92, { tip, shadow: s === G.sel ? 1 : 0 });
  }
  if (G.anim) {
    const [x0, y0] = sqXY(G.anim.f), [x1, y1] = sqXY(G.anim.t), p = pos.b[G.anim.t];
    if (G.anim.rook) { const [a0, b0] = sqXY(G.anim.rook[0]), [a1, b1] = sqXY(G.anim.rook[1]), rp = pos.b[G.anim.rook[1]]; A.piece(c, rp & 7, rp >> 3, lerp(a0, a1, animating), lerp(b0, b1, animating), sq * 0.92); }
    A.piece(c, p & 7, p >> 3, lerp(x0, x1, animating), lerp(y0, y1, animating) - Math.sin(animating * Math.PI) * sq * 0.12, sq * 0.92, { shadow: 1 });
  }
  for (const k of G.knocks) { // a taken piece knocked aside
    const u = clamp((time - k.t0) / 0.45, 0, 1); if (time < k.t0) continue; const [x, y] = sqXY(k.s);
    c.globalAlpha = 1 - u; A.piece(c, k.pc & 7, k.pc >> 3, x + u * sq * 0.6, y - Math.sin(u * Math.PI) * sq * 0.3, sq * 0.92 * (1 - u * 0.3), { tip: u * 0.9 }); c.globalAlpha = 1;
  }
  // legal squares for the picked piece
  for (const m of G.targets) { const [x, y] = sqXY(C.mT(m)); if (pos.b[C.mT(m)] || C.mFl(m) & 1) { c.strokeStyle = 'rgba(30,60,30,0.6)'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, sq * 0.42, 0, TAU); c.stroke(); } else { c.fillStyle = 'rgba(30,60,30,0.45)'; c.beginPath(); c.arc(x, y, sq * 0.15, 0, TAU); c.fill(); } }
  if (dragging) { const p = pos.b[G.sel]; A.piece(c, p & 7, p >> 3, ptr.x, ptr.y - sq * 0.25, sq * 1.06, { shadow: 2 }); }
  // the keyboard's square
  if (humanTurn() && kbUsed) { const [x, y] = sqXY(G.cursor); c.strokeStyle = '#7fe0ff'; c.lineWidth = 4; c.strokeRect(x - sq / 2 + 3, y - sq / 2 + 3, sq - 6, sq - 6); }
  // bars: the far side of the board is the top bar
  const topCol = fl ? 0 : 1;
  drawBar(L.opp, G.mode === 'ai' ? 'ai' : 'p', topCol, false);
  drawBar(L.you, 'p', topCol ^ 1, true);
  // the moves so far
  const t = L.tick; panel(t.x, t.y, t.w, t.h, 0.7);
  if (t.list) { // a column of numbered moves, newest at the bottom
    fitTxt(G.mode === 'ai' ? `${G.lvl}. ${OPP[G.lvl - 1].place}` : 'Two players, one device', t.x + t.w / 2, t.y + 24, 18, GOLD, t.w - 20, 'center', 700);
    const rows = Math.max(1, Math.floor((t.h - 52) / 28)), total = Math.ceil(G.rec.length / 2), from = Math.max(0, total - rows);
    if (!total) txt('Moves appear here', t.x + t.w / 2, t.y + 64, 18, SOFT, 'center', 650);
    for (let i = from; i < total; i++) {
      const y = t.y + 60 + (i - from) * 28, a1 = G.rec[i * 2], b1 = G.rec[i * 2 + 1];
      txt(`${i + 1}.`, t.x + 54, y, 18, SOFT, 'right', 650); txt(a1.san, t.x + 66, y, 19, CREAM, 'left', 750); if (b1) txt(b1.san, t.x + 66 + (t.w - 80) / 2, y, 19, CREAM, 'left', 750);
    }
  } else {
    let s = ''; for (let i = 0; i < G.rec.length; i += 2) s += `${i / 2 + 1}. ${G.rec[i].san}${G.rec[i + 1] ? ' ' + G.rec[i + 1].san : ''}   `;
    c.save(); c.beginPath(); c.rect(t.x + 10, t.y, t.w - 20, t.h); c.clip();
    c.font = `650 18px ${FONT}`; const tw = c.measureText(s).width; txt(s || 'Moves appear here', tw > t.w - 20 ? t.x + t.w - 10 - tw : t.x + 12, t.y + t.h / 2 + 1, 18, s ? CREAM : SOFT, 'left', 650);
    c.restore();
  }
  // buttons
  if (!still) {
    const canUndo = G.rec.length > 0 && !G.anim && (G.mode === 'friend' || G.rec.length > (G.you === 1 ? 1 : 0));
    button(L.btn[0], 'Take back', undo, false, 20, !canUndo);
    button(L.btn[1], `Threats ${save.threats ? 'on' : 'off'}`, () => { save.threats = !save.threats; writeSave(); }, save.threats, 20);
    if (G.mode === 'friend') button(L.btn[2], 'Turn board', () => { flipFriend = !flipFriend; }, flipFriend, 20);
    else button(L.btn[2], 'Resign', resign, false, 20, !!G.over);
    button(L.btn[3], 'Menu', () => { scene = 'pause'; }, false, 20);
  }
  if (G.promo) drawPromo();
  if (G.over && G.resT > tune.results_delay && !still) drawResults();
}
function drawPromo() {
  const col = G.pos.side, w = L.sq * 4.6, h = L.sq * 1.7, x = L.bx + L.bs / 2 - w / 2, y = L.by + L.bs / 2 - h / 2;
  c.fillStyle = 'rgba(20,8,4,0.45)'; c.fillRect(L.bx, L.by, L.bs, L.bs);
  panel(x, y, w, h, 0.95); txt('Promote to', x + w / 2, y + 18, 18, GOLD, 'center', 800);
  [5, 4, 3, 2].forEach((t, i) => {
    const px = x + w * (0.14 + i * 0.24), py = y + h * 0.58; A.piece(c, t, col, px, py, L.sq * 0.95);
    txt(`${i + 1}`, px + L.sq * 0.36, py + L.sq * 0.4, 14, SOFT, 'center', 700);
    zone(px - L.sq * 0.5, py - L.sq * 0.6, L.sq, L.sq * 1.1, () => { const m = G.promo.list.find(z => C.mPr(z) === t); if (m) applyMove(m); });
  });
}
function drawResults() {
  const o = G.over, w = Math.min(560, W - 60), h = 360, x = W / 2 - w / 2, y = L.by + L.bs / 2 - h / 2;
  const u = ease((G.resT - tune.results_delay) / 0.35);
  c.globalAlpha = u; panel(x, y + (1 - u) * 30, w, h, 0.94);
  const kind = { mate: 'Checkmate', stalemate: 'Stalemate', fifty: 'Draw by the 50-move rule', repetition: 'Draw: the same position three times', material: 'Draw: too little to mate', resign: 'Resigned' }[o.kind];
  let head, line = '';
  if (G.mode === 'friend') head = o.winner < 0 ? 'A draw' : `${o.winner ? 'Black' : 'White'} wins`;
  else { const op = OPP[G.lvl - 1]; if (o.winner === G.you) { head = `You beat ${op.name}!`; line = '"' + op.lost + '"'; } else if (o.winner < 0) { head = 'A draw'; line = '"Well fought. Again?"'; } else { head = `${op.name} wins`; line = '"' + op.won + '"'; } }
  txt(head, W / 2, y + 50, 36, CREAM, 'center', 900); txt(kind, W / 2, y + 88, 20, GOLD, 'center', 700);
  if (line) fitTxt(line, W / 2, y + 120, 19, SOFT, w - 40, 'center', 600);
  if (G.mode === 'ai') {
    for (let s = 0; s < 3; s++) star(W / 2 + (s - 1) * 56, y + 172, 22, o.stars > s);
    const why = ['Win', 'No take-backs', `Within ${tune.star_moves} moves`];
    why.forEach((t, i) => txt(t, W / 2 + (i - 1) * 150, y + 210, 15, SOFT, 'center', 600));
  }
  const won = G.mode === 'ai' && o.winner === G.you, bw = (w - 60) / 2;
  if (G.mode === 'ai') {
    button({ x: x + 20, y: y + h - 96, w: bw, h: 64 }, won && G.lvl < 8 ? 'Next opponent' : 'Play again', nextAfter, true, 21);
    button({ x: x + 40 + bw, y: y + h - 96, w: bw, h: 64 }, 'The journey', () => { scene = 'map'; }, false, 21);
  } else {
    button({ x: x + 20, y: y + h - 96, w: bw, h: 64 }, 'Play again', nextAfter, true, 21);
    button({ x: x + 40 + bw, y: y + h - 96, w: bw, h: 64 }, 'Title', () => { scene = 'title'; }, false, 21);
  }
  c.globalAlpha = 1;
}

// ---------------- loop ----------------
let kbUsed = false;
addEventListener('keydown', e => { if (e.code.startsWith('Arrow')) kbUsed = true; });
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
  get scene() { return scene === 'play' && G && G.over && G.resT > tune.results_delay ? 'results' : scene; }, // the results card reads as its own scene
  get state() { return state; },
  press(code) { hit.add(code); },
  hold(code, on) { on ? down.add(code) : down.delete(code); },
  get events() { return events; },
  step(n = 1, draw = true) { for (let i = 0; i < n; i++) step(); if (draw) drawFrame(); },
  move(san) { if (!G) return false; const l = G.pos.legal(); const m = l.find(x => G.pos.san(x, l).replace(/[+#]/, '') === san.replace(/[+#]/, '')); if (m === undefined) return false; applyMove(m); return true; },
};

addEventListener('resize', () => { fit(); drawFrame(); }); fit();
seed = Number(params.get('seed')) || CONFIG.seed;
scene = params.get('scene') || 'title';
if (scene === 'play') { const lv = clamp(Number(params.get('level')) || 1, 1, 8); newGame(params.get('mode') === 'friend' ? 'friend' : 'ai', lv, Number(params.get('as')) === 1 ? 1 : 0); }
state = G;
last = clock.now();
if (MANUAL) drawFrame();
else { requestAnimationFrame(frame); setInterval(timer, 50); }
})();
