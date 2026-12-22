// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a chess journey against eight opponents who play at your level, on a carved Indian board with threats shown, keep a new player coming back for the next game?
// Date: 2026-12-22
// art.js: everything drawn: the carved pieces, the inlaid board, the bandhani cloth and the
// opponents' faces. Pieces are drawn in a 100 x 100 box, base at the bottom, facing left.
(() => {
'use strict';
const TAU = Math.PI * 2;
const prng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---- the pieces ----
// each is a list of shapes; a shape adds one closed sub-path to the context.
const el = (x, y, rx, ry) => c => { c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, TAU); };
const rr = (x, y, w, h, r) => c => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const path = d => c => { d(c); c.closePath(); };
const BASE = [rr(15, 83, 70, 11, 5), rr(23, 75, 54, 11, 5)];
const SHAPES = {
  1: [ ...BASE, // Pyada: a foot soldier in a pagdi
    path(c => { c.moveTo(37, 77); c.bezierCurveTo(40, 66, 44, 61, 44, 55); c.lineTo(56, 55); c.bezierCurveTo(56, 61, 60, 66, 63, 77); }),
    el(50, 52, 14, 6), el(50, 40, 9.5, 10), el(50, 31, 12, 6.5), el(57, 26, 4, 4) ],
  2: [ ...BASE, // Ghoda: a horse's head with an arched neck
    path(c => { c.moveTo(30, 77); c.bezierCurveTo(30, 64, 36, 60, 36, 54); c.bezierCurveTo(28, 52, 18, 50, 16, 42); c.bezierCurveTo(14, 36, 20, 32, 26, 32);
      c.bezierCurveTo(32, 26, 38, 18, 46, 14); c.lineTo(47, 5); c.lineTo(54, 12); c.bezierCurveTo(68, 16, 76, 30, 74, 48); c.bezierCurveTo(72, 62, 68, 70, 70, 77); }) ],
  3: [ ...BASE, // Oont: a kneeling camel, hump high, its long neck and head raised
    path(c => { c.moveTo(28, 77); c.bezierCurveTo(26, 66, 32, 60, 42, 58); c.bezierCurveTo(46, 48, 54, 42, 62, 46); c.bezierCurveTo(70, 44, 78, 50, 78, 60);
      c.bezierCurveTo(80, 68, 78, 74, 76, 77); }),
    path(c => { c.moveTo(36, 62); c.bezierCurveTo(34, 52, 34, 40, 32, 32); c.bezierCurveTo(31, 28, 30, 26, 30, 24); c.bezierCurveTo(28, 20, 22, 19, 16, 21);
      c.bezierCurveTo(11, 22, 9, 27, 12, 30); c.bezierCurveTo(16, 32, 22, 31, 26, 32); c.bezierCurveTo(30, 36, 40, 50, 46, 58); }),
    el(31, 19, 2.6, 4.2) ],
  4: [ ...BASE, // Haathi: an elephant's head with a howdah
    el(30, 54, 13, 15), el(70, 54, 13, 15), el(50, 54, 17, 17),
    path(c => { c.moveTo(43, 62); c.bezierCurveTo(42, 70, 40, 74, 36, 76); c.lineTo(46, 77); c.bezierCurveTo(52, 72, 56, 68, 57, 62); }),
    rr(31, 26, 38, 13, 3), path(c => { c.moveTo(33, 27); c.bezierCurveTo(34, 12, 66, 12, 67, 27); }), el(50, 11, 3.5, 3.5), rr(48.5, 11, 3, 6, 1) ],
  5: [ ...BASE, // Wazir: a minister in a turban with a plume
    path(c => { c.moveTo(29, 77); c.bezierCurveTo(33, 62, 39, 54, 41, 46); c.lineTo(59, 46); c.bezierCurveTo(61, 54, 67, 62, 71, 77); }),
    el(50, 46, 17, 6.5), el(50, 34, 9, 9.5), el(50, 25, 13, 8),
    path(c => { c.moveTo(55, 21); c.bezierCurveTo(58, 12, 64, 6, 70, 3); c.bezierCurveTo(68, 10, 64, 16, 59, 22); }) ],
  6: [ ...BASE, // Raja: a king beneath a chhatri crown
    path(c => { c.moveTo(26, 77); c.bezierCurveTo(31, 62, 37, 54, 39, 47); c.lineTo(61, 47); c.bezierCurveTo(63, 54, 69, 62, 74, 77); }),
    el(50, 47, 18, 6.5), el(50, 36, 9, 9.5), rr(37, 23, 26, 6, 2),
    path(c => { c.moveTo(34, 24); c.bezierCurveTo(36, 10, 64, 10, 66, 24); }), el(50, 7, 3.5, 3.5), rr(48.6, 7, 2.8, 6, 1) ],
};
// carving lines on top, in a darker shade
const DETAIL = {
  1: c => { c.moveTo(39, 31); c.quadraticCurveTo(50, 36, 61, 31); c.moveTo(42, 66); c.lineTo(58, 66); },
  2: c => { c.moveTo(50, 16); c.bezierCurveTo(62, 22, 66, 34, 64, 50); c.moveTo(54, 18); c.bezierCurveTo(66, 26, 70, 38, 68, 54); c.moveTo(22, 40); c.lineTo(36, 46); },
  3: c => { c.moveTo(50, 56); c.bezierCurveTo(56, 50, 66, 50, 72, 58); c.moveTo(46, 66); c.lineTo(74, 66); c.moveTo(12, 28); c.lineTo(17, 27); },
  4: c => { c.moveTo(33, 33); c.lineTo(67, 33); c.moveTo(40, 52); c.quadraticCurveTo(34, 60, 38, 66); c.moveTo(60, 52); c.quadraticCurveTo(66, 60, 62, 66); },
  5: c => { c.moveTo(38, 25); c.quadraticCurveTo(50, 31, 62, 25); c.moveTo(44, 56); c.lineTo(50, 74); c.lineTo(56, 56); },
  6: c => { c.moveTo(40, 15); c.lineTo(42, 23); c.moveTo(50, 12); c.lineTo(50, 23); c.moveTo(60, 15); c.lineTo(58, 23); c.moveTo(43, 57); c.lineTo(50, 74); c.lineTo(57, 57); },
};
const SETS = [
  { name: 'ivory', hi: '#fff8e8', lo: '#d9c39a', edge: '#5b3c22', line: 'rgba(110,72,36,0.55)', gem: '#c7362f' },
  { name: 'sheesham', hi: '#9a5235', lo: '#3b1a10', edge: '#1a0b06', line: 'rgba(240,196,110,0.6)', gem: '#e9b949' },
];
// draw piece type t of colour col with its box's centre at (x, y), box size s
function piece(c, t, col, x, y, s, opt = {}) {
  const k = s / 100, set = SETS[col];
  c.save(); c.translate(x, y);
  if (opt.tip) { c.translate(0, s * 0.42); c.rotate(-opt.tip * Math.PI / 2); c.translate(0, -s * 0.42); }
  c.translate(-s / 2, -s / 2); c.scale(k, k);
  if (opt.shadow) { c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(54, 96, 36 + opt.shadow * 6, 6, 0, 0, TAU); c.fill(); }
  const shapes = SHAPES[t];
  c.beginPath(); for (const sh of shapes) sh(c);
  c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = set.edge; c.stroke();
  const g = c.createLinearGradient(15, 0, 85, 0); g.addColorStop(0, set.hi); g.addColorStop(0.55, set.lo); g.addColorStop(1, set.lo);
  c.fillStyle = g; for (const sh of shapes) { c.beginPath(); sh(c); c.fill(); }
  // a soft highlight down the lit side
  c.beginPath(); DETAIL[t](c); c.lineWidth = 2.2; c.lineCap = 'round'; c.strokeStyle = set.line; c.stroke();
  c.beginPath(); c.moveTo(20, 86); c.lineTo(80, 86); c.lineWidth = 1.6; c.stroke();
  // eyes and jewels
  c.fillStyle = set.edge;
  if (t === 2) { c.beginPath(); c.arc(32, 32, 2.6, 0, TAU); c.fill(); c.fillStyle = set.gem; c.beginPath(); c.arc(40, 44, 4, 0, TAU); c.fill(); c.strokeStyle = set.gem; c.lineWidth = 2.4; c.beginPath(); c.moveTo(40, 48); c.lineTo(38, 58); c.stroke(); }
  if (t === 3) { c.beginPath(); c.arc(22, 24, 2.2, 0, TAU); c.fill(); c.fillStyle = set.gem; c.beginPath(); c.arc(60, 61, 3.2, 0, TAU); c.fill(); }
  if (t === 4) { c.beginPath(); c.arc(42, 50, 2.4, 0, TAU); c.arc(58, 50, 2.4, 0, TAU); c.fill(); c.fillStyle = set.gem; c.beginPath(); c.arc(50, 42, 3.4, 0, TAU); c.fill(); c.strokeStyle = '#fff8e8'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(41, 62); c.lineTo(36, 66); c.moveTo(59, 62); c.lineTo(64, 66); c.stroke(); }
  if (t === 5 || t === 6) { c.fillStyle = set.gem; c.beginPath(); c.arc(50, t === 5 ? 24 : 26, 2.8, 0, TAU); c.fill(); }
  if (t === 1) { c.fillStyle = set.gem; c.beginPath(); c.arc(57, 26, 2, 0, TAU); c.fill(); }
  c.restore();
}

// ---- the cloth and the board ----
function cloth(c, w, h) { // red bandhani: rings of tiny tie-dye dots
  c.fillStyle = '#8c1f22'; c.fillRect(0, 0, w, h);
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(255,120,80,0.18)'); g.addColorStop(1, 'rgba(20,0,0,0.45)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const r = prng(77), step = 46;
  for (let y = -step; y < h + step; y += step) for (let x = -step; x < w + step; x += step) {
    const ox = x + ((y / step) & 1 ? step / 2 : 0);
    const ring = (n, rad, col, d) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const q = i / n * TAU; c.beginPath(); c.arc(ox + Math.cos(q) * rad, y + Math.sin(q) * rad, d, 0, TAU); c.fill(); } };
    ring(8, 11, 'rgba(255,236,200,0.75)', 1.8); ring(1, 0, 'rgba(255,210,90,0.85)', 2.4);
    if (r() < 0.5) ring(12, 19, 'rgba(255,236,200,0.28)', 1.2);
  }
}
const LIGHT = '#e8d2a6', DARK = '#7a4227';
function board(c, x, y, size, flip) { // the inlaid board with its brass border; the squares fill [x, y, size]
  const sq = size / 8, bw = sq * 0.42, r = prng(11);
  // border: brass with a jaali lattice
  c.fillStyle = '#3a1d10'; c.beginPath(); c.roundRect(x - bw - 6, y - bw - 6, size + bw * 2 + 12, size + bw * 2 + 12, 14); c.fill();
  const g = c.createLinearGradient(x, y - bw, x + size, y + size + bw); g.addColorStop(0, '#e7c66e'); g.addColorStop(0.5, '#b8862f'); g.addColorStop(1, '#d9b158');
  c.fillStyle = g; c.beginPath(); c.roundRect(x - bw, y - bw, size + bw * 2, size + bw * 2, 9); c.fill();
  c.strokeStyle = 'rgba(80,44,10,0.55)'; c.lineWidth = 1.3;
  const lat = bw * 0.62;
  const jaali = (cx, cy) => { c.beginPath(); c.moveTo(cx, cy - lat / 2); c.lineTo(cx + lat / 2, cy); c.lineTo(cx, cy + lat / 2); c.lineTo(cx - lat / 2, cy); c.closePath(); c.stroke(); c.beginPath(); c.arc(cx, cy, lat * 0.14, 0, TAU); c.stroke(); };
  for (let i = 0; i < 8; i++) { for (const [cx, cy] of [[x + (i + 0.5) * sq, y - bw / 2], [x + (i + 0.5) * sq, y + size + bw / 2], [x - bw / 2, y + (i + 0.5) * sq], [x + size + bw / 2, y + (i + 0.5) * sq]]) jaali(cx, cy); }
  // squares with wood grain
  for (let rk = 0; rk < 8; rk++) for (let f = 0; f < 8; f++) {
    const sx = x + f * sq, sy = y + rk * sq, dark = (rk + f) % 2 === 1;
    c.fillStyle = dark ? DARK : LIGHT; c.fillRect(sx, sy, sq + 0.5, sq + 0.5);
    c.strokeStyle = dark ? 'rgba(30,10,4,0.28)' : 'rgba(150,100,50,0.22)'; c.lineWidth = 1;
    for (let k = 0; k < 4; k++) { const yy = sy + r() * sq; c.beginPath(); c.moveTo(sx, yy); c.bezierCurveTo(sx + sq * 0.3, yy + (r() - 0.5) * 8, sx + sq * 0.7, yy + (r() - 0.5) * 8, sx + sq, yy + (r() - 0.5) * 4); c.stroke(); }
  }
  c.strokeStyle = 'rgba(60,30,10,0.8)'; c.lineWidth = 2; c.strokeRect(x, y, size, size);
  // file and rank letters in brass
  c.fillStyle = '#4a2a0c'; c.font = `700 ${Math.round(bw * 0.5)}px system-ui, "Segoe UI", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) {
    const file = 'abcdefgh'[flip ? 7 - i : i], rank = String(flip ? i + 1 : 8 - i);
    c.fillText(file, x + (i + 0.5) * sq, y + size + bw / 2 + 1); c.fillText(rank, x - bw / 2, y + (i + 0.5) * sq + 1);
  }
}

// ---- the opponents' faces ----
// spec: skin, hair colour, head ('mess' | 'bun' | 'part' | 'bald' | 'cap' | 'dupatta' | 'peta' | 'safa'), and touches
function face(c, x, y, r, sp) {
  c.save(); c.translate(x, y); const k = r / 50; c.scale(k, k);
  // backdrop medallion
  c.fillStyle = sp.bg; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.clip();
  // shoulders and clothes
  c.fillStyle = sp.cloth; c.beginPath(); c.ellipse(0, 58, 40, 26, 0, 0, TAU); c.fill();
  if (sp.scarf) { c.fillStyle = sp.scarf; c.beginPath(); c.ellipse(0, 36, 20, 8, 0, 0, TAU); c.fill(); }
  if (sp.pearls) { c.fillStyle = '#fff6dc'; for (let i = 0; i < 9; i++) { const q = Math.PI * (0.15 + i * 0.0875); c.beginPath(); c.arc(Math.cos(q) * 22, 30 + Math.sin(q) * 12, 2.4, 0, TAU); c.fill(); } }
  if (sp.head === 'dupatta') { c.fillStyle = sp.hat; c.beginPath(); c.ellipse(0, 2, 34, 42, 0, 0, TAU); c.fill(); }
  // neck and face
  c.fillStyle = sp.skin; c.fillRect(-8, 14, 16, 18);
  c.beginPath(); c.ellipse(0, 0, 23, 27, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(-23, 2, 4, 7, 0, 0, TAU); c.ellipse(23, 2, 4, 7, 0, 0, TAU); c.fill();
  // hair or headwear
  c.fillStyle = sp.hair;
  if (sp.head === 'mess') { c.beginPath(); c.ellipse(0, -16, 25, 15, 0, Math.PI, TAU); c.fill(); for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(i * 7, -26, 6, 7, i * 0.3, 0, TAU); c.fill(); } }
  if (sp.head === 'bun') { c.beginPath(); c.ellipse(0, -14, 24, 15, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.arc(0, -32, 10, 0, TAU); c.fill(); }
  if (sp.head === 'part') { c.beginPath(); c.moveTo(-24, -4); c.bezierCurveTo(-26, -30, 20, -36, 24, -6); c.bezierCurveTo(16, -18, 0, -22, -6, -16); c.bezierCurveTo(-12, -14, -18, -10, -24, -4); c.fill(); }
  if (sp.head === 'bald') { c.beginPath(); c.ellipse(-20, -4, 5, 9, 0, 0, TAU); c.ellipse(20, -4, 5, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(0, -27); c.quadraticCurveTo(6, -38, 3, -44); c.lineWidth = 3; c.strokeStyle = sp.hair; c.stroke(); }
  if (sp.head === 'cap') { c.fillStyle = sp.hat; c.beginPath(); c.ellipse(2, -20, 27, 12, -0.12, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-6, -14, 30, 5, -0.1, 0, TAU); c.fill(); c.fillStyle = '#e9b949'; c.beginPath(); c.arc(10, -22, 3.4, 0, TAU); c.fill(); }
  if (sp.head === 'dupatta') { c.fillStyle = sp.hair; c.beginPath(); c.ellipse(0, -14, 23, 13, 0, Math.PI, TAU); c.fill(); c.fillStyle = sp.hat; c.beginPath(); c.ellipse(0, -20, 30, 16, 0, Math.PI, TAU); c.fill(); c.strokeStyle = '#e9b949'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -20, 30, 16, 0, Math.PI, TAU); c.stroke(); }
  if (sp.head === 'peta' || sp.head === 'safa') {
    c.fillStyle = sp.hat; c.beginPath(); c.ellipse(0, -20, 28, 16, 0, Math.PI * 0.95, Math.PI * 2.05); c.lineTo(26, -10); c.lineTo(-26, -10); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -14 - i * 6, 26 - i * 3, 5, 0, Math.PI, TAU); c.stroke(); }
    c.fillStyle = '#e9b949'; c.beginPath(); c.arc(0, -26, 4.5, 0, TAU); c.fill();
    if (sp.head === 'safa') { c.fillStyle = '#fff6dc'; c.beginPath(); c.moveTo(2, -28); c.bezierCurveTo(10, -44, 20, -50, 28, -52); c.bezierCurveTo(22, -42, 14, -34, 6, -26); c.fill(); c.fillStyle = sp.hat; c.beginPath(); c.moveTo(18, -14); c.bezierCurveTo(30, -4, 32, 14, 28, 30); c.lineTo(22, 28); c.bezierCurveTo(24, 14, 22, 2, 14, -8); c.fill(); }
  }
  // eyes, brows, mouth
  c.fillStyle = '#20140e';
  c.beginPath(); c.ellipse(-9, -2, 2.8, 3.4, 0, 0, TAU); c.ellipse(9, -2, 2.8, 3.4, 0, 0, TAU); c.fill();
  c.strokeStyle = sp.brow || '#20140e'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-14, -10 - (sp.raise || 0)); c.lineTo(-5, -11); c.moveTo(5, -11); c.lineTo(14, -10 - (sp.raise || 0)); c.stroke();
  c.strokeStyle = 'rgba(120,50,30,0.7)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -2); c.lineTo(-2, 7); c.lineTo(1, 8); c.stroke();
  c.strokeStyle = '#6a2418'; c.lineWidth = 2.4; c.beginPath();
  if (sp.grin) { c.moveTo(-9, 13); c.quadraticCurveTo(0, 21, 9, 13); } else { c.moveTo(-7, 15); c.quadraticCurveTo(0, 18, 7, 15); }
  c.stroke();
  if (sp.cheeks) { c.fillStyle = 'rgba(230,90,80,0.25)'; c.beginPath(); c.arc(-14, 8, 5, 0, TAU); c.arc(14, 8, 5, 0, TAU); c.fill(); }
  if (sp.tache === 'thin') { c.strokeStyle = sp.facial || sp.hair; c.lineWidth = 3; c.beginPath(); c.moveTo(-9, 11); c.quadraticCurveTo(0, 8, 9, 11); c.stroke(); }
  if (sp.tache === 'handlebar') { c.fillStyle = sp.facial || sp.hair; c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-8, 7, -16, 10, -20, 4); c.bezierCurveTo(-18, 13, -8, 14, 0, 12); c.bezierCurveTo(8, 14, 18, 13, 20, 4); c.bezierCurveTo(16, 10, 8, 7, 0, 9); c.fill(); }
  if (sp.beard) { c.fillStyle = sp.facial || sp.hair; c.beginPath(); c.moveTo(-22, 6); c.bezierCurveTo(-20, 30, 20, 30, 22, 6); c.bezierCurveTo(16, 18, -16, 18, -22, 6); c.fill(); c.strokeStyle = '#6a2418'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-6, 16); c.quadraticCurveTo(0, 19, 6, 16); c.stroke(); }
  if (sp.glasses) { c.strokeStyle = '#2b2b2b'; c.lineWidth = 2.2; c.beginPath(); c.arc(-9, -2, 7, 0, TAU); c.moveTo(16, -2); c.arc(9, -2, 7, 0, TAU); c.moveTo(-2, -3); c.lineTo(2, -3); c.stroke(); }
  if (sp.bindi) { c.fillStyle = '#c7362f'; c.beginPath(); c.arc(0, -13, 2.6, 0, TAU); c.fill(); }
  if (sp.tilak) { c.strokeStyle = '#f4f0e0'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-9, -20 + i * 3.4); c.lineTo(9, -20 + i * 3.4); c.stroke(); } c.fillStyle = '#c7362f'; c.beginPath(); c.arc(0, -17, 2, 0, TAU); c.fill(); }
  if (sp.nath) { c.strokeStyle = '#e9b949'; c.lineWidth = 1.8; c.beginPath(); c.arc(-5, 9, 4, -1, 2.6); c.stroke(); }
  if (sp.earrings) { c.fillStyle = '#e9b949'; c.beginPath(); c.arc(-23, 12, 3, 0, TAU); c.arc(23, 12, 3, 0, TAU); c.fill(); }
  c.restore();
  c.strokeStyle = sp.ring || '#e9b949'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 49, 0, TAU); c.stroke();
  c.restore();
}

window.ART = { piece, cloth, board, face, prng, LIGHT, DARK, SETS };
})();
