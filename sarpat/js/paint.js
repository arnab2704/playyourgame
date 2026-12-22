// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does urging on the gallop's beat, with stamina you win back by riding behind a rival, make a horse race feel like riding a horse rather than driving a car?
// Date: 2026-12-22
// paint.js: everything drawn. Horses in a four-beat gallop with their riders, the eight meets' painted
// landscapes (pre-painted into repeating strips), the crowd, the jumps and the ground. No game logic here.
(() => {
'use strict';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
function prng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; } // looks only: never gameplay
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); }
const dark = (c, t) => mix(c, '#140c10', t), light = (c, t) => mix(c, '#fff8ea', t);

// ---------------- the horse ----------------
// Local units are centimetres, the horse faces right, its hooves stand on y = 0.
// phase: 0..1 through one stride; the lead foreleg lands at 0 (the DUM). Footfalls of a transverse gallop:
// left hind, right hind, left fore, then right fore (the lead), then a moment with no hoof on the ground.
const FOOT = { lh: 0.58, rh: 0.68, lf: 0.8, rf: 0.0 }, STANCE = 0.24;
function legPose(phase, foot) { // angle from straight down (forward is +) and how far the middle joint folds
  const u = (phase - foot + 1) % 1;
  if (u < STANCE) return { a: lerp(0.44, -0.52, u / STANCE), bend: 0.08, down: true };
  const w = (u - STANCE) / (1 - STANCE);
  return { a: lerp(-0.52, 0.5, smooth(w)), bend: Math.sin(w * Math.PI) * 1.35, down: false };
}
function seg(c, x1, y1, x2, y2, w1, w2, col) { // a tapered limb
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  c.fillStyle = col; c.beginPath();
  c.moveTo(x1 + nx * w1, y1 + ny * w1); c.lineTo(x2 + nx * w2, y2 + ny * w2); c.lineTo(x2 - nx * w2, y2 - ny * w2); c.lineTo(x1 - nx * w1, y1 - ny * w1); c.closePath(); c.fill();
  c.beginPath(); c.arc(x2, y2, w2, 0, TAU); c.fill();
}
// one leg: from the joint at (x, y), upper then lower, then the hoof
function leg(c, B, x, y, p, fore, coat, socks, tuck) {
  const up = (fore ? 44 : 50) * B.leg, lo = (fore ? 50 : 50) * B.leg;
  let a1 = p.a, bend = p.bend;
  if (tuck > 0) { a1 = lerp(a1, fore ? 0.95 : -0.75, tuck); bend = lerp(bend, fore ? 2.3 : 0.4, tuck); }
  const k1 = fore ? a1 : a1 - 0.32 - bend * 0.25;
  const kx = x + Math.sin(k1) * up, ky = y + Math.cos(k1) * up;
  const k2 = fore ? a1 - bend : a1 + 0.3 + bend * 0.55;
  const hx = kx + Math.sin(k2) * lo, hy = ky + Math.cos(k2) * lo;
  seg(c, x, y, kx, ky, fore ? 11 : 15, 6.2, coat);
  const sx = lerp(kx, hx, 0.45), sy = lerp(ky, hy, 0.45);
  seg(c, kx, ky, sx, sy, 6.2, 5.2, coat); seg(c, sx, sy, hx, hy, 5.2, 4.8, socks || coat);
  c.fillStyle = '#2a211c'; c.save(); c.translate(hx, hy); c.rotate(-k2 * 0.6);
  c.beginPath(); c.moveTo(-5.5, -2); c.lineTo(6.5, -2); c.lineTo(8, 5); c.lineTo(-6, 5); c.closePath(); c.fill(); c.restore();
  return { hx, hy };
}
function horse(c, H, x, y, s, phase, o = {}) {
  const B = window.MEETS.BREEDS[H.breed] || window.MEETS.BREEDS.deccani, t = o.t || 0, air = o.air || 0, tuck = clamp(air * 1.6, 0, 1);
  const L = B.leg, D = B.body;
  // the body rises in the moment of suspension and rocks fore and aft with the stride
  const susp = phase > STANCE && phase < FOOT.lh ? Math.sin(Math.PI * (phase - STANCE) / (FOOT.lh - STANCE)) : 0;
  const bob = (RM ? 0 : susp * 5 * L) + (o.tired ? 3 : 0), pitch = (RM ? 0 : Math.sin(TAU * (phase - 0.12)) * 0.045) + (o.tilt || 0);
  c.save(); c.translate(x, y); c.scale(s * B.size, s * B.size); c.rotate(pitch);
  c.translate(0, -bob);
  const sy = -86 * L - 10, hy = -88 * L - 10, sx = 38 * D, hx = -44 * D;
  const coat = H.coat, shade = H.shade || dark(coat, 0.35), far = dark(coat, 0.28), mane = H.mane;
  // shadow on the ground (drawn by the caller under the hooves when on the ground)
  // far legs first, in shade
  leg(c, B, sx - 4, sy + 2, legPose(phase, FOOT.lf), true, far, H.socks ? dark(H.socks, 0.25) : null, tuck);
  leg(c, B, hx + 4, hy + 2, legPose(phase, FOOT.lh), false, far, null, tuck);
  // tail
  const wv = RM ? 0 : Math.sin(t * 9 + phase * TAU) * 6, tx = hx - 22 * D, ty = hy - 30;
  c.strokeStyle = mane; c.lineCap = 'round';
  const tl = B.tail === 'thick' ? 1.3 : 1, th = B.tail === 'high' ? -26 : 0;
  for (let i = 0; i < 6; i++) {
    c.lineWidth = (B.tail === 'thick' ? 9 : 6) - i * 0.6; c.globalAlpha = 0.9 - i * 0.08;
    c.beginPath(); c.moveTo(tx + 4, ty + 2); c.quadraticCurveTo(tx - 26 * tl, ty + th - 6 + i * 3 + wv * 0.4, tx - 52 * tl, ty + 18 + i * 7 + wv + th * 0.3); c.stroke();
  }
  c.globalAlpha = 1;
  // the body: chest, back, croup and belly
  const g = c.createLinearGradient(0, sy - 40, 0, sy + 12); g.addColorStop(0, light(coat, 0.12)); g.addColorStop(0.55, coat); g.addColorStop(1, shade);
  c.fillStyle = g; c.beginPath();
  c.moveTo(sx + 22 * D, sy - 12);
  c.bezierCurveTo(sx + 26 * D, sy + 10, sx + 6 * D, sy + 16, sx - 6 * D, sy + 12);          // chest down to the belly
  c.bezierCurveTo(sx - 30 * D, sy + 18, hx + 22 * D, hy + 18, hx + 6 * D, hy + 10);         // the belly
  c.bezierCurveTo(hx - 6 * D, hy + 18, hx - 26 * D, hy + 4, hx - 24 * D, hy - 20);           // the gaskin and the buttock
  c.bezierCurveTo(hx - 22 * D, hy - 44, hx + 2 * D, hy - 44, hx + 16 * D, hy - 38);         // the croup
  c.bezierCurveTo(hx + 40 * D, hy - 34, sx - 22 * D, sy - 36, sx - 4 * D, sy - 40);         // the back to the withers
  c.bezierCurveTo(sx + 10 * D, sy - 44, sx + 22 * D, sy - 32, sx + 22 * D, sy - 12); c.closePath(); c.fill();
  // the neck, arched, and the head
  const N = B.neck, Hd = B.head, low = (o.tired ? 14 : 0) - (RM ? 0 : Math.sin(TAU * phase) * 3);
  const px = sx + 40 * N, py = sy - 66 * N + low, ang = 0.95 + (o.tired ? 0.15 : 0), mx = px + Math.cos(ang) * 46 * Hd, my = py + Math.sin(ang) * 46 * Hd;
  c.fillStyle = coat; c.beginPath();
  c.moveTo(sx - 6 * D, sy - 38); c.quadraticCurveTo(sx + 14 * N, sy - 70 * N + low, px - 6, py - 4);
  c.lineTo(px + 8, py + 6); c.quadraticCurveTo(sx + 34 * N, sy - 26 * N + low, sx + 24 * D, sy - 6); c.closePath(); c.fill();
  // head: the forehead, the face (a dished face for an Arab), the muzzle and the jaw
  const ca = Math.cos(ang), sa = Math.sin(ang), P = (u, v) => [px + ca * u - sa * v, py + sa * u + ca * v];
  const pts = [P(-4, -9), P(16, -11 + B.dish * 3), P(32, -8 + B.dish * 2), P(46 * Hd, -6), P(50 * Hd, 2), P(44 * Hd, 9), P(26, 12), P(8, 17), P(-6, 10)];
  c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]); c.closePath(); c.fill();
  c.fillStyle = shade; c.beginPath(); c.moveTo(...P(30, 9)); c.lineTo(...P(44 * Hd, 9)); c.lineTo(...P(50 * Hd, 2)); c.lineTo(...P(40, 4)); c.closePath(); c.fill(); // muzzle shade
  if (H.blaze) { c.fillStyle = '#f6f1e6'; c.beginPath(); c.moveTo(...P(6, -9)); c.lineTo(...P(44 * Hd, -5)); c.lineTo(...P(46 * Hd, 0)); c.lineTo(...P(8, -4)); c.closePath(); c.fill(); }
  c.fillStyle = '#1a120e'; c.beginPath(); c.arc(...P(14, -4), 2.6, 0, TAU); c.fill(); // eye
  c.beginPath(); c.arc(...P(45 * Hd, 3), 1.8, 0, TAU); c.fill(); // nostril
  // ears: Marwari tips curl in, Kathiawari tips meet, the rest point up
  const ear = (dx, col, flip) => {
    const [bx, by] = P(-2 + dx, -9); c.fillStyle = col; c.beginPath(); c.moveTo(bx - 3, by);
    if (B.ear === 'curl' || B.ear === 'meet') { const k = B.ear === 'meet' ? 1.4 : 1; c.quadraticCurveTo(bx - 10, by - 16, bx + (flip ? -2 : 6) * k, by - 22); c.quadraticCurveTo(bx + (flip ? 2 : 3), by - 12, bx + 5, by); }
    else { c.lineTo(bx - 4, by - 17); c.lineTo(bx + 4, by - 1); }
    c.closePath(); c.fill();
  };
  ear(-5, dark(coat, 0.3), true);
  // the mane along the top of the neck
  c.strokeStyle = mane; c.lineCap = 'round';
  const mn = B.mane === 'shaggy' ? 14 : B.mane === 'long' ? 11 : B.mane === 'roach' ? 0 : 6;
  for (let i = 0; i <= 9; i++) {
    const k = i / 9, ax = lerp(px - 4, sx - 4 * D, k), ay = lerp(py - 6, sy - 38, k) - Math.sin(k * Math.PI) * 10 * N;
    const flow = (RM ? 0 : Math.sin(t * 11 + i * 0.9 + phase * TAU)) * 4;
    c.lineWidth = B.mane === 'shaggy' ? 6 : 4;
    c.beginPath(); c.moveTo(ax, ay);
    if (B.mane === 'roach') c.lineTo(ax - 2, ay - 6); else c.quadraticCurveTo(ax - 8, ay - 4 + flow * 0.3, ax - mn - 6, ay + mn * 0.4 + flow);
    c.stroke();
  }
  // the near legs, in full colour
  leg(c, B, hx, hy, legPose(phase, FOOT.rh), false, coat, H.socks, tuck);
  leg(c, B, sx, sy, legPose(phase, FOOT.rf), true, coat, H.socks, tuck);
  // the cloth with the number, the saddle
  const cx = sx - 46 * D, cy = sy - 34;
  c.fillStyle = H.silks[0]; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 36, cy - 2); c.lineTo(cx + 34, cy + 30); c.lineTo(cx + 2, cy + 30); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.9)'; c.font = '900 17px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (H.num != null) { c.save(); c.fillStyle = H.silks[1]; c.fillText(String(H.num), cx + 18, cy + 15); c.restore(); }
  c.fillStyle = '#3a2418'; c.beginPath(); c.ellipse(cx + 26, cy - 3, 18, 5, -0.05, 0, TAU); c.fill();
  // the rider, crouched forward, moving with the stride; a push of the hands on each urge
  rider(c, H, sx, sy, phase, o);
  ear(3, coat, false);
  // reins from the hands to the bit
  c.strokeStyle = '#2b1b12'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx + 14 + (o.urge || 0) * 9, sy - 58); c.lineTo(...P(36, 8)); c.stroke();
  c.restore();
}
function rider(c, H, sx, sy, phase, o) {
  const pump = RM ? 0 : Math.sin(TAU * phase + 1.2) * 3, push = (o.urge || 0) * 9, lean = o.tired ? 4 : 0;
  const hipX = sx - 34, hipY = sy - 58 + pump * 0.5, shX = sx - 4 + push * 0.4, shY = sy - 82 + pump + lean, hdX = sx + 6 + push * 0.5, hdY = sy - 96 + pump + lean;
  const [a, b] = H.silks;
  // leg: thigh to the knee on the withers, boot in the stirrup
  seg(c, hipX, hipY, sx - 10, sy - 50, 7, 6, '#f2ede2'); seg(c, sx - 10, sy - 50, sx - 22, sy - 26, 6, 5, '#f2ede2');
  c.fillStyle = '#231a16'; c.beginPath(); c.ellipse(sx - 21, sy - 24, 8, 4.5, 0.2, 0, TAU); c.fill();
  // torso in silks, with its pattern
  c.save(); c.beginPath(); c.moveTo(hipX - 6, hipY + 4); c.lineTo(hipX + 4, hipY - 10); c.lineTo(shX + 8, shY - 8); c.lineTo(shX + 6, shY + 8); c.closePath();
  c.fillStyle = a; c.fill(); c.clip(); c.fillStyle = b;
  const pat = H.pattern, ox = hipX, oy = hipY - 20;
  if (pat === 'hoops') for (let i = 0; i < 5; i++) c.fillRect(ox - 10 + i * 12, oy - 20, 5, 60);
  else if (pat === 'stripes') for (let i = 0; i < 4; i++) { c.save(); c.translate(ox + i * 12, oy); c.rotate(-0.5); c.fillRect(-2, -30, 4, 70); c.restore(); }
  else if (pat === 'diamond') { const mx = (hipX + shX) / 2 + 4, my = (hipY + shY) / 2; c.beginPath(); c.moveTo(mx, my - 9); c.lineTo(mx + 8, my); c.lineTo(mx, my + 9); c.lineTo(mx - 8, my); c.closePath(); c.fill(); }
  else if (pat === 'sash') { c.beginPath(); c.moveTo(hipX - 4, hipY - 6); c.lineTo(hipX + 4, hipY - 12); c.lineTo(shX + 8, shY + 2); c.lineTo(shX + 2, shY + 8); c.closePath(); c.fill(); }
  else if (pat === 'star') { const mx = (hipX + shX) / 2 + 3, my = (hipY + shY) / 2; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 8, q = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(mx + Math.cos(q) * r, my + Math.sin(q) * r); } c.closePath(); c.fill(); }
  c.restore();
  // arms reaching to the reins
  seg(c, shX + 4, shY, sx + 2 + push * 0.6, sy - 66 + pump * 0.4, 5, 4.5, b);
  seg(c, sx + 2 + push * 0.6, sy - 66 + pump * 0.4, sx + 14 + push, sy - 58, 4.5, 3.8, a);
  c.fillStyle = '#8a5a3c'; c.beginPath(); c.arc(sx + 15 + push, sy - 58, 3.6, 0, TAU); c.fill();
  // head and hat
  c.fillStyle = '#9a6844'; c.beginPath(); c.ellipse(hdX + 2, hdY + 2, 8, 9, 0.2, 0, TAU); c.fill();
  c.fillStyle = '#2a1a12'; c.beginPath(); c.arc(hdX + 7, hdY + 1, 1.4, 0, TAU); c.fill();
  if (H.hat === 'pagdi') { // a wrapped turban with its tail streaming back
    c.fillStyle = a; c.beginPath(); c.ellipse(hdX, hdY - 5, 11, 8, 0.1, 0, TAU); c.fill();
    c.strokeStyle = b; c.lineWidth = 2.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(hdX, hdY - 5 + i * 2.5 - 2, 10.5, 5, 0.1, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
    c.strokeStyle = a; c.lineWidth = 4; c.beginPath(); c.moveTo(hdX - 9, hdY - 3); c.quadraticCurveTo(hdX - 20, hdY - 2 + (RM ? 0 : Math.sin((o.t || 0) * 12) * 3), hdX - 30, hdY + 4); c.stroke();
  } else if (H.hat === 'ladakhi') { // a felt hat with its brim turned up at the sides
    c.fillStyle = a; c.beginPath(); c.moveTo(hdX - 12, hdY - 3); c.quadraticCurveTo(hdX, hdY - 20, hdX + 12, hdY - 3); c.closePath(); c.fill();
    c.fillStyle = b; c.beginPath(); c.moveTo(hdX - 15, hdY - 2); c.lineTo(hdX - 10, hdY - 9); c.lineTo(hdX + 10, hdY - 9); c.lineTo(hdX + 15, hdY - 2); c.closePath(); c.fill();
  } else { // a racing cap with its peak
    c.fillStyle = a; c.beginPath(); c.arc(hdX, hdY - 2, 9.5, Math.PI, TAU); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(hdX + 6, hdY - 3); c.lineTo(hdX + 16, hdY - 1); c.lineTo(hdX + 6, hdY + 1); c.closePath(); c.fill();
    c.fillRect(hdX - 2, hdY - 11, 3, 9);
  }
}

// ---------------- props on the course ----------------
// x is the screen x of the jump's start, y the lane's ground, s pixels per centimetre
function jump(c, kind, x, y, s, len) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (kind === 'bales') { // two hay bales stacked, with straw and twine
    for (const [bx, by, bw, bh] of [[0, -40, 110, 40], [14, -76, 84, 36]]) {
      c.fillStyle = '#e3bd58'; c.fillRect(bx, by, bw, bh); c.fillStyle = '#c99a3a'; c.fillRect(bx, by + bh - 7, bw, 7);
      c.strokeStyle = 'rgba(140,96,30,0.55)'; c.lineWidth = 1.5; for (let i = 6; i < bw; i += 9) { c.beginPath(); c.moveTo(bx + i, by + 3); c.lineTo(bx + i - 4, by + bh - 3); c.stroke(); }
      c.strokeStyle = '#7a5520'; c.lineWidth = 2.5; for (const k of [0.3, 0.7]) { c.beginPath(); c.moveTo(bx + bw * k, by); c.lineTo(bx + bw * k, by + bh); c.stroke(); }
      c.fillStyle = 'rgba(255,240,180,0.5)'; c.fillRect(bx, by, bw, 4);
    }
  } else if (kind === 'ditch') { // a low brush fence and the water behind it
    c.fillStyle = '#5d8fb8'; c.beginPath(); c.ellipse(70 + len / 2, 4, len / 2 + 10, 10, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(220,240,255,0.6)'; for (let i = 0; i < 4; i++) c.fillRect(90 + i * len / 5, 1, 24, 2);
    c.fillStyle = '#3f6b2c'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 9, 0); c.lineTo(i * 9 + 5, -46 - (i % 3) * 6); c.lineTo(i * 9 + 11, 0); c.closePath(); c.fill(); }
    c.fillStyle = '#6b4a2a'; c.fillRect(-4, -14, 86, 6);
  } else if (kind === 'stream') { // a stream across the course, with stones
    c.fillStyle = '#4f8fb6'; c.beginPath(); c.moveTo(0, 2); c.bezierCurveTo(len * 0.3, -6, len * 0.6, 10, len, 2); c.lineTo(len, 12); c.bezierCurveTo(len * 0.6, 18, len * 0.3, 6, 0, 12); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(230,246,255,0.75)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(len * (0.12 + i * 0.22), 6); c.quadraticCurveTo(len * (0.2 + i * 0.22), 2, len * (0.28 + i * 0.22), 7); c.stroke(); }
    c.fillStyle = '#8b8a84'; for (const [sx, r] of [[-10, 9], [len + 6, 11], [len * 0.5, 6]]) { c.beginPath(); c.ellipse(sx, 2, r, r * 0.6, 0, 0, TAU); c.fill(); }
  } else if (kind === 'wall') { // a dry stone wall
    const rows = [[0, 22], [-22, 20], [-42, 18], [-60, 14]];
    rows.forEach(([ry, rh], j) => { let xx = j % 2 ? 6 : 0; let i = 0; while (xx < 86) { const w = 18 + ((i * 7 + j * 5) % 11); c.fillStyle = ['#a39a8e', '#8e857a', '#b3aa9c', '#968c80'][(i + j) % 4]; c.beginPath(); c.ellipse(xx + w / 2, ry - rh / 2, w / 2, rh / 2, 0, 0, TAU); c.fill(); xx += w - 2; i++; } });
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, -70, 86, 4);
  }
  c.restore();
}
// a patch of ground in a lane, from screen x0 to x1
function patch(c, kind, x0, x1, y, s, t) {
  const w = x1 - x0, h = 14 * s * 1.8;
  c.save();
  if (kind === 'mud') {
    c.fillStyle = '#5a4028'; c.beginPath(); c.ellipse(x0 + w / 2, y + 2, w / 2, h, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(160,190,210,0.45)'; c.beginPath(); c.ellipse(x0 + w * 0.42, y, w * 0.24, h * 0.4, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x0 + w * 0.74, y + 3, w * 0.12, h * 0.3, 0, 0, TAU); c.fill();
  } else if (kind === 'sand') {
    c.fillStyle = '#f0d39a'; c.beginPath(); c.ellipse(x0 + w / 2, y + 2, w / 2, h * 1.1, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(176,126,64,0.5)'; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x0 + w * i / 6 - 10 * s, y + h * 0.5); c.quadraticCurveTo(x0 + w * i / 6, y - h * 0.5, x0 + w * i / 6 + 10 * s, y + h * 0.5); c.stroke(); }
  } else if (kind === 'rocks') {
    const r = prng(Math.round(x0 * 7 + w));
    for (let i = 0; i < Math.max(4, w / (16 * s * 3)); i++) { const rx = x0 + r() * w, rr = (5 + r() * 9) * s * 2; c.fillStyle = ['#8f877d', '#a79f93', '#7a7268'][i % 3]; c.beginPath(); c.ellipse(rx, y + r() * h - h / 2, rr, rr * 0.6, r(), 0, TAU); c.fill(); }
  }
  c.restore();
}
// the starting gates: a stall frame per lane
function gate(c, x, y, s, open) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#2f5d8c'; c.fillRect(-6, -190, 12, 190); c.fillRect(-6, -196, 140, 12);
  c.fillStyle = '#f2ede2'; c.font = '900 30px system-ui, sans-serif'; c.textAlign = 'center';
  if (!open) { c.fillStyle = '#4c7fb3'; c.fillRect(4, -150, 12, 150); c.fillStyle = '#f2ede2'; for (let i = 0; i < 4; i++) c.fillRect(6, -140 + i * 34, 8, 4); }
  c.restore();
}
function post(c, x, y, s, label, finish) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (finish) {
    c.fillStyle = '#f4f0e6'; c.fillRect(-5, -260, 10, 260); c.fillStyle = '#c4302b'; for (let i = 0; i < 9; i++) c.fillRect(-5, -260 + i * 30, 10, 14);
    c.beginPath(); c.arc(0, -270, 18, 0, TAU); c.fillStyle = '#f2c230'; c.fill(); c.fillStyle = '#c4302b'; c.beginPath(); c.arc(0, -270, 10, 0, TAU); c.fill();
  } else {
    c.fillStyle = '#f4f0e6'; c.fillRect(-4, -150, 8, 150); c.fillStyle = '#1f2d6e'; c.fillRect(-30, -190, 60, 40); c.fillStyle = '#f4f0e6'; c.font = '900 28px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, -169);
  }
  c.restore();
}

// ---------------- people in the crowd ----------------
function person(c, x, y, h, cloth, head, kind, wave) {
  c.fillStyle = cloth; c.beginPath(); c.moveTo(x - h * 0.16, y); c.lineTo(x - h * 0.12, y - h * 0.62); c.quadraticCurveTo(x, y - h * 0.72, x + h * 0.12, y - h * 0.62); c.lineTo(x + h * 0.16, y); c.closePath(); c.fill();
  c.fillStyle = '#8f5f3e'; c.beginPath(); c.arc(x, y - h * 0.8, h * 0.11, 0, TAU); c.fill();
  if (wave) { c.strokeStyle = '#8f5f3e'; c.lineWidth = h * 0.06; c.beginPath(); c.moveTo(x + h * 0.1, y - h * 0.58); c.lineTo(x + h * 0.24, y - h * (0.86 + wave * 0.1)); c.stroke(); }
  if (kind === 'pagdi') { c.fillStyle = head; c.beginPath(); c.ellipse(x, y - h * 0.9, h * 0.14, h * 0.08, 0, 0, TAU); c.fill(); }
  else if (kind === 'dupatta') { c.fillStyle = head; c.beginPath(); c.moveTo(x - h * 0.14, y - h * 0.72); c.quadraticCurveTo(x, y - h * 1.02, x + h * 0.14, y - h * 0.72); c.lineTo(x + h * 0.1, y - h * 0.5); c.lineTo(x - h * 0.16, y - h * 0.5); c.closePath(); c.fill(); }
  else if (kind === 'umbrella') { c.fillStyle = head; c.beginPath(); c.moveTo(x - h * 0.34, y - h * 0.98); c.quadraticCurveTo(x, y - h * 1.34, x + h * 0.34, y - h * 0.98); c.closePath(); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - h * 1.0); c.lineTo(x, y - h * 0.7); c.stroke(); }
  else if (kind === 'cap') { c.fillStyle = head; c.beginPath(); c.arc(x, y - h * 0.84, h * 0.11, Math.PI, TAU); c.fill(); }
  else if (kind === 'ladakhi') { c.fillStyle = head; c.beginPath(); c.moveTo(x - h * 0.16, y - h * 0.84); c.lineTo(x, y - h * 1.0); c.lineTo(x + h * 0.16, y - h * 0.84); c.closePath(); c.fill(); }
}
function camel(c, x, y, h, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x - h * 0.5, y - h * 0.55); c.quadraticCurveTo(x - h * 0.2, y - h * 0.95, x, y - h * 0.6); c.quadraticCurveTo(x + h * 0.2, y - h * 0.5, x + h * 0.34, y - h * 0.62);
  c.lineTo(x + h * 0.5, y - h * 0.95); c.lineTo(x + h * 0.64, y - h * 0.92); c.lineTo(x + h * 0.6, y - h * 0.82); c.lineTo(x + h * 0.5, y - h * 0.5); c.quadraticCurveTo(x, y - h * 0.32, x - h * 0.5, y - h * 0.42); c.closePath(); c.fill();
  c.strokeStyle = col; c.lineWidth = h * 0.07; for (const lx of [-0.38, -0.26, 0.18, 0.3]) { c.beginPath(); c.moveTo(x + h * lx, y - h * 0.42); c.lineTo(x + h * lx, y); c.stroke(); }
  c.fillStyle = '#c4302b'; c.fillRect(x - h * 0.26, y - h * 0.72, h * 0.22, h * 0.1);
}

// ---------------- the landscape, pre-painted into repeating strips ----------------
const TW = 1800; // width of a strip; everything in it repeats
function wave(x, parts) { let v = 0; for (const [k, a, ph] of parts) v += Math.sin(TAU * k * x / TW + ph) * a; return v; } // whole-number k: seamless
function strip(h, fn) { const cv = document.createElement('canvas'); cv.width = TW; cv.height = h; const c = cv.getContext('2d'); fn(c, h); return cv; }
function farLayer(M, h) {
  const col = M.far.col, r = prng(M.id.length * 131 + 7);
  return strip(h, c => {
    const k = M.far.kind, base = h;
    const ridge = (yb, amp, parts, fill, jag) => { c.fillStyle = fill; c.beginPath(); c.moveTo(0, base); for (let x = 0; x <= TW; x += 6) { let y = yb + wave(x, parts) * amp; if (jag) y += Math.abs(wave(x, [[23, 1, 0.3], [41, 0.6, 1.1]])) * jag; c.lineTo(x, y); } c.lineTo(TW, base); c.closePath(); c.fill(); };
    if (k === 'snowpeaks') {
      ridge(h * 0.32, h * 0.28, [[3, 1, 0], [7, 0.5, 1.3], [13, 0.25, 2]], mix(col, '#e8eef6', 0.25), h * 0.14);
      c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#f6f9fc'; c.fillRect(0, 0, TW, h * 0.34); c.restore();
      ridge(h * 0.62, h * 0.18, [[5, 1, 2.2], [11, 0.4, 0.4]], mix(col, '#5d6a80', 0.25), h * 0.06);
    } else if (k === 'skyline') { // Mumbai: towers with lit windows
      let x = 0; while (x < TW) { const w = 30 + r() * 60, top = h * (0.12 + r() * 0.5); c.fillStyle = mix(col, '#2c2440', r() * 0.4); c.fillRect(x, top, w, h - top); c.fillStyle = 'rgba(255,214,140,0.55)'; for (let yy = top + 8; yy < h - 8; yy += 12) for (let xx = x + 5; xx < x + w - 6; xx += 10) if (r() < 0.35) c.fillRect(xx, yy, 4, 5); x += w + 4 + r() * 10; }
    } else if (k === 'dunes') {
      ridge(h * 0.42, h * 0.22, [[2, 1, 0.4], [5, 0.5, 1.7]], mix(col, '#f6d6a0', 0.3));
      ridge(h * 0.64, h * 0.2, [[3, 1, 2.1], [7, 0.4, 0.2]], col);
    } else if (k === 'trees' || k === 'plain') { // a tree line, rounder canopies for Kolkata, far clumps over the Punjab plain
      if (k === 'plain') ridge(h * 0.84, h * 0.04, [[4, 1, 0]], mix(col, '#c9d6a0', 0.3));
      const n = k === 'trees' ? 70 : 26; for (let i = 0; i < n; i++) { const x = (i + r() * 0.8) * TW / n, s = (k === 'trees' ? 34 : 22) + r() * 22, y = h * (k === 'trees' ? 0.78 : 0.86); c.fillStyle = mix(col, '#2f4a2c', r() * 0.4); for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(x + (j - 1.5) * s * 0.4, y - s * (0.6 + (j % 2) * 0.25), s * 0.5, s * 0.45, 0, 0, TAU); c.fill(); } c.fillRect(x - 2, y - s * 0.3, 4, h - y + s * 0.3); }
      c.fillStyle = mix(col, '#2f4a2c', 0.2); c.fillRect(0, h * 0.86, TW, h);
    } else { // rolling hills: Aravalli, Nilgiri ridges, Manipur's green hills
      const tone = k === 'nilgiri' ? '#c9d6de' : k === 'greenhills' ? '#cfe0cc' : '#f2d3b6';
      ridge(h * 0.3, h * 0.2, [[2, 1, 0.9], [5, 0.5, 2.4], [9, 0.2, 0.1]], mix(col, tone, 0.45));
      ridge(h * 0.5, h * 0.18, [[3, 1, 2.7], [8, 0.35, 1.1]], mix(col, tone, 0.2));
      ridge(h * 0.72, h * 0.14, [[4, 1, 0.3], [10, 0.3, 2.2]], col);
    }
  });
}
function midLayer(M, h) {
  const col = M.mid.col, r = prng(M.id.length * 977 + 3);
  return strip(h, c => {
    const k = M.mid.kind, gy = h;
    if (k === 'pushkar') { // ghats and temple spires by the lake, the fair's big wheel and its tents
      c.fillStyle = '#9fc3d0'; c.fillRect(0, h * 0.72, TW, h * 0.1);
      for (let i = 0; i < 8; i++) { const x = 60 + i * 225 + r() * 40, w = 50 + r() * 30, top = h * (0.38 + r() * 0.12); c.fillStyle = mix('#f1e3cf', col, 0.35); c.fillRect(x, top + 20, w, h * 0.72 - top - 20); c.beginPath(); c.moveTo(x + w * 0.1, top + 22); c.quadraticCurveTo(x + w / 2, top - 34, x + w * 0.9, top + 22); c.fill(); c.fillStyle = '#d24b2c'; c.fillRect(x + w / 2 - 1, top - 46, 2, 18); c.beginPath(); c.moveTo(x + w / 2 + 1, top - 46); c.lineTo(x + w / 2 + 14, top - 41); c.lineTo(x + w / 2 + 1, top - 36); c.fill(); }
      for (let s = 0; s < 6; s++) { c.fillStyle = mix('#e8d7bd', col, 0.2 + s * 0.06); c.fillRect(0, h * 0.82 + s * 4, TW, 4); }
      const wx = 1200, wy = h * 0.42, R = h * 0.34; c.strokeStyle = '#6a3b2a'; c.lineWidth = 3; c.beginPath(); c.arc(wx, wy, R, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * R, wy + Math.sin(a) * R); c.stroke(); c.fillStyle = ['#e24a3a', '#f2b631', '#3d8ad8'][i % 3]; c.fillRect(wx + Math.cos(a) * R - 5, wy + Math.sin(a) * R, 10, 8); }
      c.beginPath(); c.moveTo(wx - 20, h * 0.86); c.lineTo(wx, wy); c.lineTo(wx + 20, h * 0.86); c.stroke();
      for (let i = 0; i < 14; i++) { const x = r() * TW, w = 40 + r() * 30; c.fillStyle = ['#e9573f', '#f6bb42', '#8cc152', '#5d9cec'][i % 4]; c.beginPath(); c.moveTo(x, gy); c.lineTo(x + w / 2, gy - 34 - r() * 10); c.lineTo(x + w, gy); c.closePath(); c.fill(); }
    } else if (k === 'fort') { // the golden fort on its hill
      c.fillStyle = mix(col, '#e2b072', 0.3); c.beginPath(); c.moveTo(300, gy); c.quadraticCurveTo(700, h * 0.4, 1100, gy); c.fill();
      c.fillStyle = col; for (let i = 0; i < 9; i++) { const x = 420 + i * 70, top = h * (0.28 + (i % 3) * 0.05); c.fillRect(x, top, 56, h * 0.62 - top); c.beginPath(); c.arc(x + 28, top, 16, Math.PI, TAU); c.fill(); for (let j = 0; j < 5; j++) c.fillRect(x + j * 12, top - 8, 6, 8); c.fillStyle = dark(col, 0.35); c.fillRect(x + 22, top + 20, 10, 16); c.fillStyle = col; }
      for (let i = 0; i < 5; i++) { const x = 1300 + i * 90; camel(c, x, gy - 4, 38, '#a3743f'); }
    } else if (k === 'sea') { // the sea with sails
      c.fillStyle = col; c.fillRect(0, h * 0.35, TW, h * 0.65); c.fillStyle = 'rgba(255,220,180,0.35)'; for (let i = 0; i < 40; i++) c.fillRect(r() * TW, h * (0.4 + r() * 0.5), 30 + r() * 50, 2);
      for (let i = 0; i < 6; i++) { const x = r() * TW, y = h * (0.5 + r() * 0.2); c.fillStyle = '#4a3a30'; c.fillRect(x - 18, y, 36, 6); c.fillStyle = '#f4e6d0'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 34); c.lineTo(x + 20, y - 4); c.closePath(); c.fill(); }
      c.fillStyle = '#d9d2c2'; c.fillRect(0, h * 0.88, TW, h * 0.12);
    } else if (k === 'memorial') { // a white domed memorial among the trees
      for (let i = 0; i < 30; i++) { const x = r() * TW, s = 26 + r() * 20; c.fillStyle = mix('#4c6b45', '#2f4a2c', r()); c.beginPath(); c.ellipse(x, gy - s * 0.9, s * 0.7, s * 0.6, 0, 0, TAU); c.fill(); }
      const x = 800, w = 360; c.fillStyle = col; c.fillRect(x, h * 0.45, w, h * 0.55); c.beginPath(); c.ellipse(x + w / 2, h * 0.45, 70, 64, 0, Math.PI, TAU); c.fill(); for (const dx of [20, w - 20]) { c.fillRect(x + dx - 14, h * 0.3, 28, h * 0.2); c.beginPath(); c.arc(x + dx, h * 0.3, 14, Math.PI, TAU); c.fill(); }
      c.fillStyle = dark(col, 0.2); for (let i = 0; i < 9; i++) c.fillRect(x + 24 + i * 38, h * 0.6, 12, h * 0.28); c.fillStyle = '#2f3a3a'; c.fillRect(x + w / 2 - 2, h * 0.45 - 96, 4, 34);
    } else if (k === 'village') { // mud houses, a haystack and the mustard in flower
      for (let i = 0; i < 10; i++) { const x = 40 + i * 180 + r() * 50, w = 60 + r() * 40, ht = 30 + r() * 20; c.fillStyle = col; c.fillRect(x, gy - ht - 30, w, ht); c.fillStyle = dark(col, 0.25); c.fillRect(x - 4, gy - ht - 36, w + 8, 8); c.fillStyle = '#5a3a24'; c.fillRect(x + w * 0.4, gy - 52, 12, 22); if (i % 3 === 0) { c.fillStyle = '#d9b456'; c.beginPath(); c.moveTo(x + w + 20, gy - 30); c.quadraticCurveTo(x + w + 45, gy - 90, x + w + 70, gy - 30); c.closePath(); c.fill(); } }
      c.fillStyle = '#e8c93a'; c.fillRect(0, gy - 30, TW, 30); c.fillStyle = '#f6dc4c'; for (let i = 0; i < 260; i++) c.fillRect(r() * TW, gy - 30 + r() * 26, 5, 3); c.fillStyle = '#6f8f3a'; for (let i = 0; i < 160; i++) c.fillRect(r() * TW, gy - 12 + r() * 10, 2, 8);
    } else if (k === 'tea') { // rows of tea bushes on a slope, tall eucalyptus
      for (let row = 0; row < 5; row++) { const y = h * (0.5 + row * 0.11); c.fillStyle = mix(col, '#7fae5c', row * 0.12); for (let x = 0; x < TW; x += 26) { c.beginPath(); c.ellipse(x + (row % 2) * 13, y + Math.sin(x * 0.01 + row) * 6, 16, 9, 0, Math.PI, TAU); c.fill(); } }
      for (let i = 0; i < 16; i++) { const x = r() * TW, ht = h * (0.5 + r() * 0.4); c.fillStyle = '#d8cdbd'; c.fillRect(x, gy - ht, 6, ht); c.fillStyle = mix('#5f7f5a', '#2f4a32', r()); for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(x + 3 + (j - 1.5) * 10, gy - ht + j * 14, 18, 26, 0, 0, TAU); c.fill(); } }
    } else if (k === 'lake') { // Loktak's water, its floating islands of reeds and a hut on stilts
      c.fillStyle = col; c.fillRect(0, h * 0.4, TW, h * 0.6); c.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 40; i++) c.fillRect(r() * TW, h * (0.45 + r() * 0.5), 26 + r() * 30, 2);
      for (let i = 0; i < 14; i++) { const x = r() * TW, y = h * (0.5 + r() * 0.35), w = 40 + r() * 60; c.fillStyle = mix('#7d9a4c', '#55743a', r()); c.beginPath(); c.moveTo(x - w / 2, y); for (let j = 0; j <= 8; j++) c.lineTo(x - w / 2 + j * w / 8, y - 6 - (j % 2) * 4 - r() * 3); c.lineTo(x + w / 2, y + 4); c.closePath(); c.fill(); }
      for (let i = 0; i < 3; i++) { const x = 300 + i * 600; c.fillStyle = '#6b4a2e'; for (let j = 0; j < 4; j++) c.fillRect(x + j * 16, h * 0.55, 3, h * 0.25); c.fillStyle = '#b48a55'; c.fillRect(x - 6, h * 0.42, 66, h * 0.14); c.fillStyle = '#8a6a3c'; c.beginPath(); c.moveTo(x - 14, h * 0.43); c.lineTo(x + 27, h * 0.24); c.lineTo(x + 68, h * 0.43); c.closePath(); c.fill(); }
    } else if (k === 'monastery') { // a monastery up the hill, white chortens, lines of prayer flags
      c.fillStyle = mix(col, '#a88762', 0.3); c.beginPath(); c.moveTo(500, gy); c.quadraticCurveTo(900, h * 0.15, 1300, gy); c.fill();
      for (let i = 0; i < 7; i++) { const x = 700 + i * 60, top = h * (0.25 + Math.abs(i - 3) * 0.08); c.fillStyle = i % 2 ? '#f3ede2' : '#e8dfd0'; c.fillRect(x, top, 54, h * 0.62 - top); c.fillStyle = '#8f2a24'; c.fillRect(x, top, 54, 8); c.fillStyle = '#3a2a24'; c.fillRect(x + 12, top + 16, 8, 10); c.fillRect(x + 32, top + 16, 8, 10); }
      for (let i = 0; i < 6; i++) { const x = 150 + i * 260; c.fillStyle = '#f6f2ea'; c.fillRect(x - 12, gy - 30, 24, 30); c.beginPath(); c.arc(x, gy - 32, 12, Math.PI, TAU); c.fill(); c.fillRect(x - 2, gy - 58, 4, 16); }
      const fl = ['#2f6fd0', '#f4f4f0', '#d8342c', '#2f9a4a', '#f2c230']; for (let ln = 0; ln < 4; ln++) { const x0 = ln * 450 + 40, y0 = h * 0.5; for (let j = 0; j < 14; j++) { const fx = x0 + j * 24, fy = y0 + Math.sin(j / 13 * Math.PI) * 30; c.fillStyle = fl[j % 5]; c.fillRect(fx, fy, 14, 16); } }
    }
  });
}
// the crowd along the far rail
function crowdLayer(M, h) {
  const r = prng(M.id.length * 53 + 11);
  return strip(h, c => {
    const k = M.crowd, gy = h - 2;
    if (k === 'stands') { // a grandstand with its roof and people in rows
      for (let x = 0; x < TW; x += 300) { c.fillStyle = '#e9e2d4'; c.fillRect(x, gy - h * 0.86, 260, h * 0.86); c.fillStyle = '#7a3e2e'; c.beginPath(); c.moveTo(x - 10, gy - h * 0.86); c.lineTo(x + 270, gy - h * 0.86); c.lineTo(x + 250, gy - h); c.lineTo(x + 10, gy - h); c.closePath(); c.fill();
        for (let row = 0; row < 4; row++) for (let i = 0; i < 18; i++) person(c, x + 10 + i * 14 + (row % 2) * 7, gy - h * 0.66 + row * h * 0.17, h * 0.16, ['#e24a3a', '#3d8ad8', '#f6bb42', '#f2f2ee', '#8cc152'][(i + row) % 5], '#222', 'cap', 0); }
      return;
    }
    const kinds = { mela: 'pagdi', camels: 'pagdi', umbrellas: 'umbrella', village: 'pagdi', hill: 'cap', lake: 'cap', ladakh: 'ladakhi' }, hk = kinds[k] || 'cap';
    const cloth = k === 'ladakh' ? ['#7a2a2a', '#5a3a6a', '#8a5a2a', '#3a4a6a'] : ['#e24a3a', '#3d8ad8', '#f6bb42', '#f2f2ee', '#8cc152', '#d84a9a', '#f08c2a'];
    const hats = k === 'umbrellas' ? ['#1c1c22', '#2a2a36', '#3a2f5a'] : ['#f08c2a', '#e24a3a', '#f6d33c', '#f2f2ee', '#d84a9a'];
    for (let i = 0; i < 150; i++) { const x = (i + r() * 0.7) * TW / 150, ht = h * (0.6 + r() * 0.26); person(c, x, gy, ht, cloth[i % cloth.length], hats[(i * 3) % hats.length], r() < 0.3 && hk !== 'umbrella' ? 'dupatta' : hk, r() < 0.3 ? 1 : 0); }
    if (k === 'camels' || k === 'mela') for (let i = 0; i < 4; i++) camel(c, 200 + i * 440 + r() * 80, gy, h * 1.0, '#b88a52');
    const bunt = ['#e24a3a', '#f6bb42', '#3d8ad8', '#8cc152']; for (let x = 0; x < TW; x += 18) { c.fillStyle = bunt[(x / 18) % 4]; const y = 4 + Math.sin(x / TW * TAU * 12) * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y); c.lineTo(x + 7, y + 12); c.closePath(); c.fill(); }
  });
}
let grain = null;
function paper(c, W, H) { // a light paper grain over everything
  if (!grain) { const g = document.createElement('canvas'); g.width = g.height = 160; const x = g.getContext('2d'), r = prng(99); for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.5 ? 'rgba(80,50,30,0.09)' : 'rgba(255,250,235,0.12)'; x.fillRect(r() * 160, r() * 160, 1 + r() * 2, 1); } grain = c.createPattern(g, 'repeat'); }
  c.fillStyle = grain; c.fillRect(0, 0, W, H);
}
// everything a meet needs to draw, made once when it starts
function build(M) { return { far: farLayer(M, 150), mid: midLayer(M, 120), crowd: crowdLayer(M, 60) }; }
function tile(c, cv, off, y, W, scale = 1) { // a strip drawn repeating across the screen, scrolled by off
  const w = cv.width * scale, h = cv.height * scale; let x = -(((off % w) + w) % w); for (; x < W; x += w) c.drawImage(cv, x, y, w + 1, h);
}
function sky(c, M, W, Hs, t) {
  const g = c.createLinearGradient(0, 0, 0, Hs); g.addColorStop(0, M.sky[0]); g.addColorStop(0.55, M.sky[1]); g.addColorStop(1, M.sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, Hs);
  if (M.sun) { const [sx, sy, col] = M.sun, x = sx * W, y = sy * Hs * 2; const rg = c.createRadialGradient(x, y, 4, x, y, 120); rg.addColorStop(0, col); rg.addColorStop(0.25, mix(col, M.sky[1], 0.3) + 'cc'); rg.addColorStop(1, M.sky[1] + '00'); c.fillStyle = rg; c.fillRect(x - 130, y - 130, 260, 260); c.fillStyle = col; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.28)'; // soft watercolour clouds, drifting
  for (let i = 0; i < 6; i++) { const x = ((i * 233 + t * (6 + i)) % (W + 400)) - 200, y = 30 + (i * 47) % (Hs * 0.5); for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(x + j * 40, y + (j % 2) * 8, 50, 18, 0, 0, TAU); c.fill(); } }
}
window.PAINT = { horse, jump, patch, gate, post, person, camel, build, tile, sky, paper, mix, dark, light, RM, prng, TW };
})();
