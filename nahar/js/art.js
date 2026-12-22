// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does turning canal stones until water reaches every field, in levels that never run out and grow a little harder each time, hold a player for one more level?
// Date: 2026-12-22
// art.js: everything drawn, top-down on warm painted farmland. Looks only: no gameplay here.
(() => {
'use strict';
const TAU = Math.PI * 2;
const prng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const PAL = {
  wheat:   { bg: '#cfa868', soil: '#b98a56', soil2: '#a6794a', grass: '#9fb556', crop: '#e2c45a', crop2: '#b9962e', leaf: '#8fa63e', sky: '#f6d9a0' },
  mustard: { bg: '#c9b26a', soil: '#c49a62', soil2: '#ad8450', grass: '#8fb04c', crop: '#f4d531', crop2: '#d9b012', leaf: '#5f9a3a', sky: '#f8e6a0' },
  paddy:   { bg: '#9fae6a', soil: '#8f8a55', soil2: '#7a7646', grass: '#79a84a', crop: '#9ad86a', crop2: '#5ea83e', leaf: '#4d8f3a', sky: '#d9ecc0', wet: true },
  tea:     { bg: '#7f9a5c', soil: '#8a6a44', soil2: '#755838', grass: '#5e8f45', crop: '#2f7d4a', crop2: '#1f5e36', leaf: '#3d8f55', sky: '#cfe3c6' },
  cotton:  { bg: '#d6bd8c', soil: '#c9a77a', soil2: '#b38f62', grass: '#a3ad5e', crop: '#fbfaf4', crop2: '#d8d4c4', leaf: '#6f8f3e', sky: '#f4e2bc' },
};
const WATER = ['#3d9be0', '#2fb8b0', '#7a7fe8'];
const STONE = '#e6d3a6', STONE_D = '#a88b5a', GROOVE = '#8a6d44';

function rrPath(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function soil(c, x, y, s, p, deco) {
  rrPath(c, x + 1, y + 1, s - 2, s - 2, s * 0.12); c.fillStyle = p.soil; c.fill();
  const r = prng(deco + 3); c.fillStyle = p.soil2;
  for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + s * (0.1 + r() * 0.8), y + s * (0.1 + r() * 0.8), s * (0.012 + r() * 0.02), 0, TAU); c.fill(); }
  c.fillStyle = p.grass; for (let i = 0; i < 4; i++) { const gx = x + s * (0.08 + r() * 0.84), gy = y + s * (0.08 + r() * 0.84); c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - s * 0.03, gy - s * 0.07); c.lineTo(gx + s * 0.01, gy - s * 0.02); c.lineTo(gx + s * 0.04, gy - s * 0.06); c.closePath(); c.fill(); }
}
// a stone channel: arms from the centre to each opening; water fills it by `wet` (0..1)
function channel(c, x, y, s, mask, wet, t, tint, field) {
  const cx = x + s / 2, cy = y + s / 2, arms = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]].filter(a => mask & a[2]);
  const band = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; for (const [dx, dy] of arms) { c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + dx * s / 2, cy + dy * s / 2); c.stroke(); } c.fillStyle = col; c.beginPath(); c.arc(cx, cy, w / 2, 0, TAU); c.fill(); };
  band(s * 0.38, STONE_D); band(s * 0.33, STONE); band(s * 0.2, GROOVE);
  // stone joints along the band
  c.strokeStyle = 'rgba(120,95,60,0.45)'; c.lineWidth = 1.2;
  for (const [dx, dy] of arms) for (const k of [0.3, 0.42]) { const px = cx + dx * s * k, py = cy + dy * s * k, ox = -dy * s * 0.17, oy = dx * s * 0.17; c.beginPath(); c.moveTo(px + ox, py + oy); c.lineTo(px + ox * 0.6, py + oy * 0.6); c.moveTo(px - ox, py - oy); c.lineTo(px - ox * 0.6, py - oy * 0.6); c.stroke(); }
  if (wet > 0.01) {
    c.globalAlpha = Math.min(1, wet * 1.4); band(s * 0.16 * Math.min(1, 0.35 + wet), tint);
    // moving glints
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = Math.max(1, s * 0.025); c.lineCap = 'round';
    for (const [dx, dy] of arms) { for (let g = 0; g < 2; g++) { const u = ((t * 0.9 + g * 0.5 + (dx + dy * 2) * 0.13) % 1); const px = cx + dx * s * 0.5 * u, py = cy + dy * s * 0.5 * u, ox = -dy * s * 0.03, oy = dx * s * 0.03; c.beginPath(); c.moveTo(px + ox - dx * s * 0.04, py + oy - dy * s * 0.04); c.lineTo(px + ox + dx * s * 0.04, py + oy + dy * s * 0.04); c.stroke(); } }
    c.globalAlpha = 1;
  }
}
function spill(c, x, y, s, di, t, tint) { // water spilling out of an open end: a puddle and splashes
  const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][di], ex = x + s / 2 + d[0] * s * 0.5, ey = y + s / 2 + d[1] * s * 0.5;
  c.fillStyle = tint; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(ex + d[0] * s * 0.06, ey + d[1] * s * 0.06, s * 0.16, s * 0.12, d[0] ? 0 : Math.PI / 2, 0, TAU); c.fill();
  c.globalAlpha = 0.9; c.fillStyle = '#dff2ff';
  for (let i = 0; i < 4; i++) { const u = ((t * 2.2 + i / 4) % 1), a = (i - 1.5) * 0.6; const px = ex + (d[0] * Math.cos(a) - d[1] * Math.sin(a)) * s * 0.22 * u, py = ey + (d[1] * Math.cos(a) + d[0] * Math.sin(a)) * s * 0.22 * u - Math.sin(u * Math.PI) * s * 0.06; c.beginPath(); c.arc(px, py, s * 0.025 * (1 - u * 0.5), 0, TAU); c.fill(); }
  c.globalAlpha = 1;
}
// a field at a channel's end: dry cracked earth that greens and sprouts its crop
function field(c, x, y, s, p, crop, grow, deco) {
  const i = s * 0.1, fx = x + i, fy = y + i, fw = s - i * 2;
  rrPath(c, fx, fy, fw, fw, s * 0.08);
  const dry = 1 - Math.min(1, grow * 1.6);
  c.fillStyle = mix('#c9a06a', p.wet ? '#6fa04a' : '#7fa448', 1 - dry); c.fill();
  c.strokeStyle = 'rgba(90,60,30,0.5)'; c.lineWidth = 2; c.stroke();
  const r = prng(deco);
  if (dry > 0.5) { c.strokeStyle = 'rgba(110,70,35,0.55)'; c.lineWidth = 1.2; for (let k = 0; k < 4; k++) { let px = fx + fw * (0.2 + r() * 0.6), py = fy + fw * (0.2 + r() * 0.6); c.beginPath(); c.moveTo(px, py); for (let j = 0; j < 3; j++) { px += (r() - 0.5) * fw * 0.3; py += (r() - 0.5) * fw * 0.3; c.lineTo(px, py); } c.stroke(); } }
  // furrows
  c.strokeStyle = 'rgba(80,55,25,0.28)'; c.lineWidth = 1.5; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(fx + fw * 0.08, fy + fw * k / 4); c.lineTo(fx + fw * 0.92, fy + fw * k / 4); c.stroke(); }
  if (grow <= 0.02) return;
  const g = Math.min(1, grow);
  for (let row = 1; row <= 3; row++) for (let col = 0; col < 4; col++) {
    const px = fx + fw * (0.16 + col * 0.23), py = fy + fw * (row / 4) - 1, h = fw * 0.2 * g;
    if (crop === 'wheat') { c.strokeStyle = p.leaf; c.lineWidth = 1.6; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - h); c.stroke(); if (g > 0.6) { c.fillStyle = p.crop; c.beginPath(); c.ellipse(px, py - h, fw * 0.025, fw * 0.06, 0, 0, TAU); c.fill(); } }
    else if (crop === 'mustard') { c.strokeStyle = p.leaf; c.lineWidth = 1.6; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - h); c.stroke(); if (g > 0.5) { c.fillStyle = p.crop; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(px + (k - 1) * fw * 0.03, py - h - (k % 2) * fw * 0.02, fw * 0.025, 0, TAU); c.fill(); } } }
    else if (crop === 'paddy') { c.strokeStyle = p.crop2; c.lineWidth = 1.4; for (const a of [-0.35, 0, 0.35]) { c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.sin(a) * h, py - Math.cos(a) * h); c.stroke(); } }
    else if (crop === 'tea') { if (col % 2 === row % 2) continue; c.fillStyle = p.crop; c.beginPath(); c.arc(px + fw * 0.11, py - fw * 0.05, fw * 0.1 * g, 0, TAU); c.fill(); c.fillStyle = p.leaf; c.beginPath(); c.arc(px + fw * 0.09, py - fw * 0.08, fw * 0.045 * g, 0, TAU); c.fill(); }
    else { c.fillStyle = p.leaf; c.beginPath(); c.arc(px, py - h * 0.5, fw * 0.04 * g, 0, TAU); c.fill(); if (g > 0.6) { c.fillStyle = p.crop; c.beginPath(); c.arc(px + fw * 0.02, py - h * 0.75, fw * 0.035, 0, TAU); c.fill(); } }
  }
}
// the well: a stone ring, a wooden Persian wheel with clay pots, and a bullock walking round
function well(c, x, y, s, t, turning, idx, bullockAngle) {
  const cx = x + s / 2, cy = y + s / 2;
  c.fillStyle = 'rgba(60,40,20,0.25)'; c.beginPath(); c.arc(cx, cy, s * 0.42, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(120,90,55,0.55)'; c.lineWidth = s * 0.05; c.setLineDash([s * 0.05, s * 0.05]); c.beginPath(); c.arc(cx, cy, s * 0.4, 0, TAU); c.stroke(); c.setLineDash([]); // the bullock's path
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.fillStyle = i % 2 ? '#bfae90' : '#a89878'; c.beginPath(); c.ellipse(cx + Math.cos(a) * s * 0.25, cy + Math.sin(a) * s * 0.25, s * 0.075, s * 0.06, a, 0, TAU); c.fill(); }
  c.fillStyle = '#23425e'; c.beginPath(); c.arc(cx, cy, s * 0.2, 0, TAU); c.fill();
  c.fillStyle = WATER[idx % 3]; c.globalAlpha = 0.85; c.beginPath(); c.arc(cx, cy, s * 0.16, 0, TAU); c.fill(); c.globalAlpha = 1;
  // the wheel, seen from above as a rim with pots
  const a0 = t * (turning ? 1.6 : 0);
  c.strokeStyle = '#6b4424'; c.lineWidth = s * 0.03; c.beginPath(); c.ellipse(cx, cy, s * 0.13, s * 0.05, 0, 0, TAU); c.stroke();
  for (let i = 0; i < 6; i++) { const a = a0 + i / 6 * TAU, px = cx + Math.cos(a) * s * 0.13, py = cy + Math.sin(a) * s * 0.05; c.fillStyle = Math.sin(a) > 0 ? '#c0623a' : '#9a4a2a'; c.beginPath(); c.arc(px, py, s * 0.025, 0, TAU); c.fill(); }
  c.strokeStyle = '#6b4424'; c.lineWidth = s * 0.025; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(bullockAngle) * s * 0.4, cy + Math.sin(bullockAngle) * s * 0.4); c.stroke(); // the beam
  bullockTop(c, cx + Math.cos(bullockAngle) * s * 0.4, cy + Math.sin(bullockAngle) * s * 0.4, s * 0.22, bullockAngle + Math.PI / 2, turning ? t : 0);
}
function bullockTop(c, x, y, s, heading, t) { // a white bullock seen from above, walking toward `heading`
  c.save(); c.translate(x, y); c.rotate(heading);
  const step = Math.sin(t * 9) * s * 0.06;
  c.fillStyle = '#4a3a2a'; for (const [lx, ly] of [[-0.18, -0.25], [0.18, -0.25], [-0.18, 0.25], [0.18, 0.25]]) { c.beginPath(); c.ellipse(lx * s, ly * s + (lx * ly > 0 ? step : -step), s * 0.06, s * 0.1, 0, 0, TAU); c.fill(); }
  c.fillStyle = '#efe8dc'; c.beginPath(); c.ellipse(0, 0, s * 0.24, s * 0.4, 0, 0, TAU); c.fill();
  c.fillStyle = '#e2d6c4'; c.beginPath(); c.ellipse(0, -s * 0.12, s * 0.16, s * 0.12, 0, 0, TAU); c.fill(); // hump
  c.fillStyle = '#efe8dc'; c.beginPath(); c.ellipse(0, -s * 0.48, s * 0.13, s * 0.16, 0, 0, TAU); c.fill();
  c.strokeStyle = '#7a5a3a'; c.lineWidth = s * 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s * 0.1, -s * 0.56); c.quadraticCurveTo(-s * 0.2, -s * 0.66, -s * 0.16, -s * 0.74); c.moveTo(s * 0.1, -s * 0.56); c.quadraticCurveTo(s * 0.2, -s * 0.66, s * 0.16, -s * 0.74); c.stroke();
  c.strokeStyle = '#c7362f'; c.lineWidth = s * 0.04; c.beginPath(); c.moveTo(-s * 0.13, -s * 0.36); c.lineTo(s * 0.13, -s * 0.36); c.stroke(); // a red collar
  c.strokeStyle = '#d9cfc0'; c.lineWidth = s * 0.04; c.beginPath(); c.moveTo(0, s * 0.38); c.quadraticCurveTo(s * 0.08, s * 0.5, s * 0.02, s * 0.58); c.stroke();
  c.restore();
}
function rock(c, x, y, s, kind, p, deco) {
  rrPath(c, x + 1, y + 1, s - 2, s - 2, s * 0.12); c.fillStyle = p.grass; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1;
  const cx = x + s / 2, cy = y + s / 2, r = prng(deco);
  c.fillStyle = 'rgba(40,30,15,0.25)'; c.beginPath(); c.ellipse(cx + s * 0.05, cy + s * 0.12, s * 0.34, s * 0.18, 0, 0, TAU); c.fill();
  if (kind === 0) { // a boulder
    c.fillStyle = '#8f8a80'; c.beginPath(); c.moveTo(cx - s * 0.32, cy + s * 0.12); c.bezierCurveTo(cx - s * 0.36, cy - s * 0.2, cx - s * 0.1, cy - s * 0.34, cx + s * 0.12, cy - s * 0.28); c.bezierCurveTo(cx + s * 0.36, cy - s * 0.2, cx + s * 0.38, cy + s * 0.12, cx + s * 0.22, cy + s * 0.2); c.bezierCurveTo(cx, cy + s * 0.28, cx - s * 0.2, cy + s * 0.24, cx - s * 0.32, cy + s * 0.12); c.fill();
    c.fillStyle = '#b3ada2'; c.beginPath(); c.ellipse(cx - s * 0.08, cy - s * 0.12, s * 0.14, s * 0.08, -0.4, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(60,55,50,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx + s * 0.05, cy - s * 0.05); c.lineTo(cx + s * 0.16, cy + s * 0.08); c.stroke();
  } else if (kind === 1) { // a neem tree, its canopy from above
    c.fillStyle = '#2f6b33'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r(); c.beginPath(); c.arc(cx + Math.cos(a) * s * 0.18, cy + Math.sin(a) * s * 0.18, s * 0.17, 0, TAU); c.fill(); }
    c.fillStyle = '#4f8f3e'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r(); c.beginPath(); c.arc(cx - s * 0.04 + Math.cos(a) * s * 0.12, cy - s * 0.05 + Math.sin(a) * s * 0.12, s * 0.11, 0, TAU); c.fill(); }
    c.fillStyle = '#7cb85a'; c.beginPath(); c.arc(cx - s * 0.08, cy - s * 0.1, s * 0.07, 0, TAU); c.fill();
  } else { // a haystack
    c.fillStyle = '#d9b24a'; c.beginPath(); c.ellipse(cx, cy, s * 0.32, s * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = '#e9c862'; c.beginPath(); c.ellipse(cx - s * 0.04, cy - s * 0.05, s * 0.2, s * 0.18, 0, 0, TAU); c.fill();
    c.strokeStyle = '#a8812a'; c.lineWidth = 1.2; for (let i = 0; i < 10; i++) { const a = r() * TAU, l = s * (0.1 + r() * 0.15); c.beginPath(); c.moveTo(cx + Math.cos(a) * s * 0.08, cy + Math.sin(a) * s * 0.08); c.lineTo(cx + Math.cos(a) * (s * 0.08 + l), cy + Math.sin(a) * (s * 0.08 + l)); c.stroke(); }
  }
}
function pins(c, x, y, s) { // a fixed stone: an iron-banded rim and four pins
  rrPath(c, x + 3, y + 3, s - 6, s - 6, s * 0.1); c.strokeStyle = 'rgba(60,60,70,0.75)'; c.lineWidth = 3; c.stroke();
  for (const [px, py] of [[0.14, 0.14], [0.86, 0.14], [0.14, 0.86], [0.86, 0.86]]) { c.fillStyle = '#4a4a55'; c.beginPath(); c.arc(x + s * px, y + s * py, s * 0.05, 0, TAU); c.fill(); c.fillStyle = '#9a9aa6'; c.beginPath(); c.arc(x + s * px - s * 0.012, y + s * py - s * 0.012, s * 0.018, 0, TAU); c.fill(); }
}
function rope(c, x0, y0, x1, y1, s) { // a twisted rope joining two tied stones
  c.strokeStyle = '#6b4a22'; c.lineWidth = s * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = '#c99a52'; c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  const n = 8; c.strokeStyle = '#7a5428'; c.lineWidth = 1.5;
  for (let i = 1; i < n; i++) { const u = i / n, px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u, dx = (x1 - x0), dy = (y1 - y0), l = Math.hypot(dx, dy) || 1, ox = -dy / l * s * 0.03, oy = dx / l * s * 0.03; c.beginPath(); c.moveTo(px - ox - dx / l * s * 0.02, py - oy - dy / l * s * 0.02); c.lineTo(px + ox + dx / l * s * 0.02, py + oy + dy / l * s * 0.02); c.stroke(); }
  for (const [px, py] of [[x0, y0], [x1, y1]]) { c.fillStyle = '#8a5f2a'; c.beginPath(); c.arc(px, py, s * 0.07, 0, TAU); c.fill(); }
}
// the farmer, side-on: pagdi, kurta and dhoti; cheer (0..1) raises the arms
function farmer(c, x, y, s, cheer, t) {
  c.save(); c.translate(x, y); const k = s / 100; c.scale(k, k);
  const bob = cheer > 0 ? Math.abs(Math.sin(t * 8)) * 4 * cheer : 0; c.translate(0, -bob);
  c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(0, 98 + bob, 26, 5, 0, 0, TAU); c.fill();
  c.fillStyle = '#6a3f22'; c.fillRect(-12, 78, 8, 18); c.fillRect(4, 78, 8, 18); // legs
  c.fillStyle = '#3a2416'; c.beginPath(); c.ellipse(-8, 97, 8, 3.5, 0, 0, TAU); c.ellipse(8, 97, 8, 3.5, 0, 0, TAU); c.fill(); // jootis
  c.fillStyle = '#f3efe4'; c.beginPath(); c.moveTo(-17, 54); c.lineTo(17, 54); c.lineTo(19, 84); c.lineTo(-19, 84); c.closePath(); c.fill(); // dhoti
  c.fillStyle = '#e9edf2'; c.beginPath(); c.moveTo(-18, 28); c.quadraticCurveTo(0, 22, 18, 28); c.lineTo(20, 60); c.lineTo(-20, 60); c.closePath(); c.fill(); // kurta
  c.strokeStyle = 'rgba(80,90,110,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 28); c.lineTo(0, 46); c.stroke();
  const arm = (side) => { const up = cheer; const sx = side * 16, sy = 32; const ex = sx + side * lerp(6, 10, up), ey = sy + lerp(26, -18, up), hx = ex + side * lerp(0, 4, up), hy = ey + lerp(8, -12, up); c.strokeStyle = '#e9edf2'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = '#8f5a36'; c.lineWidth = 7; c.beginPath(); c.moveTo(ex, ey); c.lineTo(hx, hy); c.stroke(); };
  arm(-1); arm(1);
  c.fillStyle = '#8f5a36'; c.fillRect(-4, 18, 8, 8); c.beginPath(); c.ellipse(0, 8, 12, 13, 0, 0, TAU); c.fill(); // head
  c.fillStyle = '#2b1e16'; c.beginPath(); c.arc(-4, 6, 1.6, 0, TAU); c.arc(5, 6, 1.6, 0, TAU); c.fill();
  c.strokeStyle = '#efe8dc'; c.lineWidth = 3; c.beginPath(); c.moveTo(-7, 13); c.quadraticCurveTo(0, 10, 7, 13); c.stroke(); // white moustache
  c.strokeStyle = '#6a2418'; c.lineWidth = 1.6; c.beginPath(); if (cheer > 0.3) { c.arc(0, 15, 4, 0.2, Math.PI - 0.2); } else { c.moveTo(-3, 17); c.lineTo(3, 17); } c.stroke();
  c.fillStyle = '#e2872b'; c.beginPath(); c.ellipse(0, -3, 15, 9, 0, Math.PI, TAU); c.lineTo(15, 0); c.lineTo(-15, 0); c.fill(); // pagdi
  c.strokeStyle = 'rgba(120,50,10,0.45)'; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -1 - i * 3.5, 14 - i * 2, 3, 0, Math.PI, TAU); c.stroke(); }
  c.fillStyle = '#e2872b'; c.beginPath(); c.moveTo(12, -4); c.quadraticCurveTo(20, 4, 18, 16); c.lineTo(14, 14); c.quadraticCurveTo(15, 6, 10, 0); c.fill(); // the tail of the pagdi
  c.restore();
}
function bullockSide(c, x, y, s, t) { // the bullock side-on, for the title
  c.save(); c.translate(x, y); const k = s / 100; c.scale(k, k);
  const w = Math.sin(t * 5) * 5;
  c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(0, 46, 52, 7, 0, 0, TAU); c.fill();
  c.fillStyle = '#d9cfc0'; for (const [lx, sw] of [[-30, w], [-18, -w], [22, -w], [34, w]]) { c.save(); c.translate(lx, 14); c.rotate(sw * 0.03); c.fillRect(-4, 0, 8, 30); c.fillStyle = '#3a2a1a'; c.fillRect(-4, 27, 8, 5); c.restore(); }
  c.fillStyle = '#efe8dc'; c.beginPath(); c.ellipse(0, 0, 46, 22, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(20, -16, 14, 12, 0, 0, TAU); c.fill(); // hump
  c.beginPath(); c.moveTo(34, -6); c.quadraticCurveTo(50, -14, 58, -4); c.lineTo(62, 12); c.quadraticCurveTo(54, 18, 48, 10); c.closePath(); c.fill(); // head
  c.fillStyle = '#e8b8a8'; c.beginPath(); c.ellipse(60, 10, 5, 4, 0, 0, TAU); c.fill();
  c.fillStyle = '#2b1e16'; c.beginPath(); c.arc(52, -2, 2, 0, TAU); c.fill();
  c.strokeStyle = '#7a5a3a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(48, -10); c.quadraticCurveTo(46, -22, 54, -28); c.stroke();
  c.strokeStyle = '#c7362f'; c.lineWidth = 4; c.beginPath(); c.moveTo(38, -8); c.lineTo(42, 14); c.stroke();
  c.strokeStyle = '#d9cfc0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-46, -4); c.quadraticCurveTo(-56, 10, -52, 24); c.stroke();
  c.restore();
}
function cloud(c, x, y, s) { c.fillStyle = 'rgba(255,255,255,0.7)'; for (const [dx, dy, r] of [[0, 0, 1], [0.8, 0.1, 0.8], [-0.8, 0.15, 0.7], [0.3, -0.4, 0.75]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill(); } }
const lerp = (a, b, t) => a + (b - a) * t;
function mix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; }

window.ART = { PAL, WATER, soil, channel, spill, field, well, bullockTop, bullockSide, rock, pins, rope, farmer, cloud, prng, mix };
})();
