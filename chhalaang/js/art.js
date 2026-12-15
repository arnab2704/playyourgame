// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is running and leaping through an Indian village, bopping monkeys and gliding on a kite, fun across eight short levels?
// Date: 2026-12-15
// Every figure, tile and backdrop drawn in code: Indian folk painting with dark ink outlines,
// then the shared watercolour wash (kit.js). Looks use hrand(), never the gameplay rng().
'use strict';

function ink(g, w) { g.strokeStyle = INKC; g.lineWidth = w; g.stroke(); }
function fillInk(g, c, w = 2.4) { g.fillStyle = c; g.fill(); ink(g, w); }
function limb(g, pts, w, c) { // a bent limb: an ink pass, then the colour
  g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.strokeStyle = INKC; g.lineWidth = w + 3.2; g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke();
}
function ell(g, x, y, rx, ry, c, w = 2.4, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); fillInk(g, c, w); }

// ---- Chhotu: a village boy in a saffron kurta and white pyjama -------------------------------------------
const SKIN = '#b9764a', HAIR = '#22140e', KURTA = '#ee8526', PYJ = '#f3ede0';
function drawChhotu(g, o) { // o: { t, pose: idle|run|jump|fall|glide|hurt|dead|cheer, face, speed, power, squash }
  const f = o.face || 1, t = o.t || 0, pose = o.pose || 'idle';
  g.save(); g.scale(f, 1);
  const sq = o.squash || 0; g.scale(1 + sq * 0.12, 1 - sq * 0.12);
  let ph = pose === 'run' ? t * (8 + (o.speed || 0) / 30) : 0, s = Math.sin(ph), bob = pose === 'run' ? Math.abs(Math.cos(ph)) * -3 : pose === 'idle' ? Math.sin(t * 3) * 0.8 : 0;
  // legs
  let lA, lB;
  if (pose === 'run') { lA = [-2, -24, 6 * s + 2, -12, 12 * s, -1]; lB = [-2, -24, -6 * s + 2, -12 - Math.max(0, s) * 4, -12 * s, -1 - Math.max(0, s) * 6]; }
  else if (pose === 'jump' || pose === 'glide') { lA = [-2, -24, 8, -16, 4, -6]; lB = [-2, -24, -6, -14, -10, -8]; }
  else if (pose === 'fall') { lA = [-2, -24, 6, -12, 8, -2]; lB = [-2, -24, -5, -12, -8, -1]; }
  else if (pose === 'hurt' || pose === 'dead') { lA = [-2, -24, 8, -16, 14, -10]; lB = [-2, -24, -8, -14, -14, -6]; }
  else { lA = [-1, -24, 3, -12, 4, -1]; lB = [-3, -24, -4, -12, -5, -1]; }
  g.translate(0, bob);
  limb(g, lB, 6.5, shade(PYJ, -0.12)); ell(g, lB[4] + 2, lB[5], 5, 2.6, '#6a3a1e', 1.8);
  // the back arm
  const armSw = pose === 'run' ? -s * 9 : 0;
  const backArm = pose === 'glide' ? [6, -42, 10, -54, 12, -64] : pose === 'jump' ? [-2, -42, -10, -50, -14, -58] : pose === 'hurt' || pose === 'dead' ? [-2, -42, -12, -50, -18, -56] : [-2, -42, -4 - armSw * 0.6, -33, -4 - armSw, -25];
  limb(g, backArm, 5, shade(SKIN, -0.15));
  // the kurta
  g.beginPath(); g.moveTo(-8, -46); g.lineTo(8, -46); g.quadraticCurveTo(11, -34, 11, -21); g.lineTo(-11, -21); g.quadraticCurveTo(-11, -34, -8, -46); g.closePath(); fillInk(g, KURTA);
  g.strokeStyle = '#f9d36a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-10, -24); g.lineTo(10, -24); g.moveTo(1, -46); g.lineTo(1, -38); g.stroke();
  limb(g, lA, 6.5, PYJ); ell(g, lA[4] + 2, lA[5], 5, 2.6, '#6a3a1e', 1.8);
  g.beginPath(); g.moveTo(-10, -23); g.lineTo(10, -23); g.lineTo(11, -20); g.lineTo(-11, -20); g.closePath(); fillInk(g, KURTA, 1.8);
  // head: face, ear, hair with a tuft
  ell(g, 2, -55, 9.5, 10, SKIN);
  g.beginPath(); g.moveTo(-8, -55); g.quadraticCurveTo(-9, -67, 2, -67); g.quadraticCurveTo(12, -67, 11, -58); g.quadraticCurveTo(6, -62, 0, -60); g.quadraticCurveTo(-3, -56, -6, -50); g.closePath(); fillInk(g, HAIR, 2);
  g.beginPath(); g.moveTo(0, -66); g.quadraticCurveTo(-2, -73, 4, -72); g.quadraticCurveTo(2, -69, 3, -66); fillInk(g, HAIR, 1.6);
  ell(g, -2, -54, 2.2, 3, shade(SKIN, -0.1), 1.4);
  const blink = (t * 0.7 % 3) > 2.9;
  g.fillStyle = INKC; if (pose === 'hurt' || pose === 'dead') { g.lineWidth = 1.6; g.strokeStyle = INKC; g.beginPath(); g.moveTo(5, -58); g.lineTo(9, -54); g.moveTo(9, -58); g.lineTo(5, -54); g.stroke(); }
  else if (!blink) { g.beginPath(); g.arc(7, -56, 1.6, 0, 7); g.fill(); } else g.fillRect(5.5, -56, 3.4, 1.1);
  g.strokeStyle = INKC; g.lineWidth = 1.3; g.beginPath(); if (pose === 'hurt' || pose === 'dead') g.arc(8, -48, 2, 3.4, 6.1); else g.arc(7, -51, 2.6, 0.3, 1.9); g.stroke();
  g.fillStyle = '#e8b23a'; g.beginPath(); g.arc(-1, -48, 1.5, 0, 7); g.fill(); // an earring stud
  // the front arm, with what he holds
  const frontArm = pose === 'glide' ? [4, -42, 8, -55, 9, -66] : pose === 'jump' ? [3, -42, 12, -48, 16, -56] : pose === 'hurt' || pose === 'dead' ? [3, -42, 12, -48, 18, -52] : o.shoot ? [3, -42, 14, -42, 22, -42] : [3, -42, 4 + armSw * 0.6, -33, 4 + armSw, -25];
  limb(g, frontArm, 5, SKIN);
  if (o.power === 'gulel' && pose !== 'glide') drawGulel(g, frontArm[4] + 2, frontArm[5] - 2, 0.8);
  g.restore();
}
function drawGulel(g, x, y, k = 1) { // a forked catapult of neem wood with a rubber band
  g.save(); g.translate(x, y); g.scale(k, k);
  limb(g, [0, 8, 0, 0], 3, '#8a5a2a'); limb(g, [0, 0, -4, -9], 2.6, '#8a5a2a'); limb(g, [0, 0, 5, -9], 2.6, '#8a5a2a');
  g.strokeStyle = '#c0392b'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-4, -8); g.quadraticCurveTo(0, -2, 5, -8); g.stroke();
  g.restore();
}
function drawKite(g, x, y, k = 1, rot = 0) { // a patang: a diamond with a tail
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.beginPath(); g.moveTo(0, -18); g.lineTo(14, 0); g.lineTo(0, 20); g.lineTo(-14, 0); g.closePath(); fillInk(g, '#e8336a', 2);
  g.beginPath(); g.moveTo(0, -18); g.lineTo(14, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = '#ffd23a'; g.fill();
  g.beginPath(); g.moveTo(0, 20); g.lineTo(-7, 30); g.lineTo(7, 30); g.closePath(); fillInk(g, '#2a8a6a', 1.6);
  g.strokeStyle = INKC; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 20); g.moveTo(-14, 0); g.quadraticCurveTo(0, -6, 14, 0); g.stroke();
  g.restore();
}
function drawJalebi(g, x, y, k = 1) { // a coil of jalebi: a fried orange spiral
  g.save(); g.translate(x, y); g.scale(k, k);
  g.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = 2 + a * 0.85; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.85); }
  g.strokeStyle = INKC; g.lineWidth = 6.4; g.stroke(); g.strokeStyle = '#f08a1a'; g.lineWidth = 3.8; g.stroke(); g.strokeStyle = 'rgba(255,230,120,.7)'; g.lineWidth = 1.2; g.stroke();
  g.restore();
}
function drawLaddoo(g, x, y, k = 1) { // a round sweet with a glint and boondi dots
  g.save(); g.translate(x, y); g.scale(k, k);
  g.beginPath(); g.arc(0, 0, 10, 0, 7); fillInk(g, '#f2a62a', 2);
  g.fillStyle = '#ffd36a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(Math.cos(i * 1.1) * 5, Math.sin(i * 1.7) * 5, 1.6, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,240,.8)'; g.beginPath(); g.ellipse(-3.5, -4, 3, 1.8, -0.6, 0, 7); g.fill();
  g.restore();
}
function drawHeart(g, x, y, r, full) {
  g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.8, y - r * 1.1, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
  g.fillStyle = full ? '#e8364a' : 'rgba(255,255,255,.15)'; g.fill(); g.strokeStyle = full ? '#5a1010' : 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.stroke();
}

// ---- The creatures: each its own silhouette ---------------------------------------------------------------
function drawMonkey(g, t, face, st) { // a langur-ish bandar on all fours, tail curled high
  g.save(); g.scale(-face, 1);
  if (st === 'flat') { g.scale(1.3, 0.35); }
  const s = Math.sin(t * 10);
  g.beginPath(); g.moveTo(14, -16); g.bezierCurveTo(26, -18, 30, -40, 20, -44); g.bezierCurveTo(14, -46, 13, -38, 18, -37); g.strokeStyle = INKC; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#9a8670'; g.lineWidth = 3.4; g.stroke();
  limb(g, [10, -14, 12 - s * 4, -6, 12 - s * 6, 0], 4.5, '#7a6852'); limb(g, [-8, -14, -8 + s * 4, -6, -9 + s * 6, 0], 4.5, '#7a6852');
  ell(g, 2, -18, 16, 10, '#9a8670');
  limb(g, [8, -14, 10 + s * 4, -6, 10 + s * 6, 0], 4.5, '#a8957c'); limb(g, [-10, -14, -10 - s * 4, -6, -11 - s * 6, 0], 4.5, '#a8957c');
  ell(g, -16, -26, 9, 9, '#a8957c'); ell(g, -19, -25, 5.6, 6, '#e0a487', 1.8);
  ell(g, -9, -30, 3, 3.4, '#a8957c', 1.6);
  g.fillStyle = INKC; g.beginPath(); g.arc(-20, -27, 1.4, 0, 7); g.arc(-17, -27, 1.4, 0, 7); g.fill();
  g.strokeStyle = INKC; g.lineWidth = 1.2; g.beginPath(); g.arc(-19, -22, 2, 0.2, 2.8); g.stroke();
  g.restore();
}
function drawCrow(g, t, face) { // a kauwa: black with a grey collar, beating wings
  g.save(); g.scale(-face, 1); g.translate(0, -14);
  const w = Math.sin(t * 12);
  g.beginPath(); g.moveTo(4, -2); g.lineTo(18, -18 * w - 4); g.lineTo(22, -12 * w); g.lineTo(10, 2); g.closePath(); fillInk(g, '#26262c', 2);
  ell(g, 2, 0, 15, 8, '#2e2e36');
  g.beginPath(); g.moveTo(14, -2); g.lineTo(26, -6); g.lineTo(24, 4); g.closePath(); fillInk(g, '#26262c', 2);
  ell(g, -12, -4, 7, 7, '#55555e');
  g.beginPath(); g.moveTo(-18, -5); g.lineTo(-27, -2); g.lineTo(-18, -1); g.closePath(); fillInk(g, '#3a3a40', 1.6);
  g.fillStyle = '#f6ecd6'; g.beginPath(); g.arc(-13, -6, 1.8, 0, 7); g.fill(); g.fillStyle = INKC; g.beginPath(); g.arc(-13.5, -6, 0.9, 0, 7); g.fill();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(12, -16 * -w - 6); g.lineTo(16, -8 * -w); g.lineTo(6, 4); g.closePath(); fillInk(g, '#3a3a42', 2);
  g.restore();
}
function drawGoat(g, t, face, st) { // a bakri: white with brown patches, curved horns, a beard
  g.save(); g.scale(-face, 1);
  const charge = st === 'charge', warn = st === 'warn', s = Math.sin(t * (charge ? 22 : 8));
  const dip = charge ? 8 : warn ? 4 : 0;
  limb(g, [14, -18, 15 + s * 3, -8, 14 + s * 5, 0], 3.4, '#cfc6b6'); limb(g, [-12, -18, -12 - s * 3, -8, -13 - s * 5, 0], 3.4, '#cfc6b6');
  ell(g, 2, -24, 20, 10, '#ece6da');
  ell(g, 8, -27, 7, 5, '#8a5a3a', 1.4); ell(g, -6, -22, 5, 4, '#8a5a3a', 1.4);
  limb(g, [12, -18, 12 - s * 3, -8, 11 - s * 5, 0], 3.4, '#ece6da'); limb(g, [-14, -18, -14 + s * 3 + (warn ? Math.sin(t * 30) * 3 : 0), -8, -15 + s * 5, 0], 3.4, '#ece6da');
  g.beginPath(); g.moveTo(20, -30); g.lineTo(25, -36); g.lineTo(22, -26); g.closePath(); fillInk(g, '#ece6da', 1.6); // the tail
  g.save(); g.translate(-18, -30 + dip); g.rotate(charge ? 0.5 : warn ? 0.25 : 0);
  ell(g, -4, 0, 9, 7, '#ece6da'); ell(g, -10, 3, 5, 4.2, '#f0e8dc', 1.6);
  g.beginPath(); g.moveTo(-2, -5); g.quadraticCurveTo(6, -14, 12, -8); g.quadraticCurveTo(6, -10, 1, -3); g.closePath(); fillInk(g, '#7a6a52', 1.6);
  g.beginPath(); g.moveTo(0, -2); g.lineTo(8, 2); g.lineTo(1, 3); g.closePath(); fillInk(g, '#d8cfc0', 1.4);
  g.beginPath(); g.moveTo(-9, 6); g.lineTo(-8, 14); g.lineTo(-6, 6); fillInk(g, '#cfc6b6', 1.2);
  g.fillStyle = INKC; g.beginPath(); g.arc(-6, -2, 1.5, 0, 7); g.fill();
  g.restore();
  g.restore();
}
function drawCrab(g, t, face, snapping) { // a kekda from the ghat: wide shell, eyes on stalks
  g.save(); g.scale(face, 1);
  const s = Math.sin(t * 14);
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) limb(g, [k * 12, -8, k * (20 + i * 2), -10 + i * 3 + s * k * 2, k * (24 + i * 2), -1], 2.4, '#b8401e');
  ell(g, 0, -11, 17, 10, '#d8562a');
  g.fillStyle = 'rgba(255,200,150,.5)'; g.beginPath(); g.ellipse(-4, -15, 7, 3, -0.2, 0, 7); g.fill();
  limb(g, [-4, -18, -5, -26], 2, '#d8562a'); limb(g, [4, -18, 5, -26], 2, '#d8562a');
  ell(g, -5, -27, 2.6, 2.6, '#f6ecd6', 1.4); ell(g, 5, -27, 2.6, 2.6, '#f6ecd6', 1.4);
  for (const k of [-1, 1]) {
    const up = snapping ? 1 : 0, cx = k * 20, cy = -16 - up * 16, op = snapping ? Math.abs(Math.sin(t * 16)) * 0.6 : 0.15;
    limb(g, [k * 12, -12, k * 18, -14 - up * 8, cx, cy + 4], 3, '#c84a22');
    g.save(); g.translate(cx, cy); g.scale(k, 1);
    g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(8, -2 - op * 6, 10, -6 - op * 6); g.quadraticCurveTo(4, -4, 0, 0); g.closePath(); fillInk(g, '#e86a3a', 1.8);
    g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(9, 6 + op * 6, 11, 2 + op * 6); g.quadraticCurveTo(4, 2, 0, 2); g.closePath(); fillInk(g, '#e86a3a', 1.8);
    g.restore();
  }
  g.restore();
}
function drawCoconut(g, x, y) {
  ell(g, x, y, 11, 12, '#7a5a2a'); g.fillStyle = '#4a3418'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x - 3 + i * 3, y - 4, 1.3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,230,170,.3)'; g.beginPath(); g.ellipse(x - 4, y - 5, 4, 2, -0.6, 0, 7); g.fill();
}
function drawHandi(g, x, y, t, holds, rope = 400) { // a dahi handi: a clay pot on ropes, garlanded with marigolds
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - rope); g.lineTo(x, y + 6); g.stroke();
  g.save(); g.translate(x, y + 8); g.rotate(Math.sin(t * 1.4) * 0.05);
  g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.lineTo(10, 6); g.quadraticCurveTo(24, 14, 22, 26); g.quadraticCurveTo(18, 40, 0, 40); g.quadraticCurveTo(-18, 40, -22, 26); g.quadraticCurveTo(-24, 14, -10, 6); g.closePath(); fillInk(g, '#b8582a');
  g.strokeStyle = '#f4ead6'; g.lineWidth = 2; g.beginPath(); g.moveTo(-19, 20); g.quadraticCurveTo(0, 26, 19, 20); g.stroke();
  g.fillStyle = '#f4ead6'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-12 + i * 6, 30, 1.4, 0, 7); g.fill(); }
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.15 + i * 0.7 / 6); ell(g, Math.cos(a) * 21 * (i % 2 ? 1 : 1), 14 + Math.sin(a) * 4 - 4, 3.6, 3.6, i % 2 ? '#f0a020' : '#e86a1a', 1.2); }
  if (holds && holds !== 'laddoos') { g.fillStyle = 'rgba(255,230,120,.9)'; g.beginPath(); g.arc(0, -2, 2.4 + Math.sin(t * 6) * 0.8, 0, 7); g.fill(); }
  g.restore();
}
function drawPalm(g, x, y) { // a coconut palm, a curving trunk with fronds
  g.beginPath(); g.moveTo(x - 8, y); g.quadraticCurveTo(x - 14, y - 150, x + 2, y - 280); g.lineTo(x + 10, y - 280); g.quadraticCurveTo(x - 4, y - 150, x + 8, y); g.closePath(); fillInk(g, '#8a6a42');
  g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 1.5; for (let i = 1; i < 14; i++) { const yy = y - i * 20; g.beginPath(); g.moveTo(x - 10 + i * 0.4, yy); g.lineTo(x + 6 + i * 0.4, yy - 3); g.stroke(); }
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + i * Math.PI / 6 + 0.1, ex = x + 6 + Math.cos(a) * 80, ey = y - 284 + Math.sin(a) * 40 + 30;
    g.beginPath(); g.moveTo(x + 6, y - 284); g.quadraticCurveTo(x + 6 + Math.cos(a) * 50, y - 310 + Math.sin(a) * 30, ex, ey); g.quadraticCurveTo(x + 6 + Math.cos(a) * 40, y - 290 + Math.sin(a) * 20, x + 6, y - 278); fillInk(g, i % 2 ? '#4a8a3a' : '#5a9a42', 2);
  }
}
function drawBush(g, x, y, k) {
  const c = ['#4f8a3a', '#5d9a44', '#6aa84f'][k % 3];
  for (const [dx, dy, r] of [[-16, -12, 14], [0, -20, 16], [16, -12, 13]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); fillInk(g, c, 2.2); }
  g.fillStyle = k % 2 ? '#f0a020' : '#f6ecd6'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - 18 + i * 9, y - 14 - (i % 2) * 10, 2.4, 0, 7); g.fill(); }
}
function drawDiya(g, x, y, t, lit) { // the checkpoint: a clay lamp on a carved stand
  g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 3, y - 40); g.lineTo(x + 3, y - 40); g.lineTo(x + 6, y); g.closePath(); fillInk(g, '#a85a3a');
  ell(g, x, y - 2, 14, 4, '#8a4a2a', 2);
  g.beginPath(); g.moveTo(x - 14, y - 44); g.quadraticCurveTo(x, y - 34, x + 14, y - 44); g.lineTo(x + 18, y - 47); g.lineTo(x - 14, y - 46); g.closePath(); fillInk(g, '#c8683a', 2);
  if (lit) {
    const f = Math.sin(t * 13) * 1.5;
    g.fillStyle = 'rgba(255,190,80,.25)'; g.beginPath(); g.arc(x + 12, y - 56, 26, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x + 10, y - 47); g.quadraticCurveTo(x + 4 + f, y - 58, x + 13 + f, y - 70); g.quadraticCurveTo(x + 20, y - 56, x + 14, y - 47); g.closePath(); g.fillStyle = '#ffb02a'; g.fill(); g.strokeStyle = '#a84a10'; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = '#fff4b0'; g.beginPath(); g.ellipse(x + 13, y - 52, 2.5, 4, 0, 0, 7); g.fill();
  }
}
function drawGate(g, x, y, t, ring) { // the end: a small temple gateway with a brass bell
  const c = '#e9d6b0', r = '#b5583a';
  for (const k of [-1, 1]) { g.beginPath(); g.rect(x + k * 58 - 12, y - 170, 24, 170); fillInk(g, c); g.beginPath(); g.rect(x + k * 58 - 16, y - 178, 32, 12); fillInk(g, r); }
  g.beginPath(); g.moveTo(x - 76, y - 178); g.lineTo(x + 76, y - 178); g.lineTo(x + 64, y - 200); g.lineTo(x - 64, y - 200); g.closePath(); fillInk(g, r);
  g.beginPath(); g.moveTo(x - 40, y - 200); g.quadraticCurveTo(x - 36, y - 260, x, y - 290); g.quadraticCurveTo(x + 36, y - 260, x + 40, y - 200); g.closePath(); fillInk(g, c);
  g.strokeStyle = r; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x - 40 + i * 4, y - 200 - i * 14); g.lineTo(x + 40 - i * 4, y - 200 - i * 14); g.stroke(); }
  g.beginPath(); g.moveTo(x - 4, y - 290); g.lineTo(x, y - 312); g.lineTo(x + 4, y - 290); fillInk(g, '#e8b23a', 1.6);
  g.beginPath(); g.moveTo(x + 2, y - 312); g.lineTo(x + 22, y - 306); g.lineTo(x + 2, y - 300); g.closePath(); fillInk(g, '#f07a1a', 1.4); // a saffron flag
  g.fillStyle = '#f0a020'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x - 46 + i * 11.5, y - 160 + Math.sin(i / 8 * Math.PI) * 14, 4, 0, 7); g.fill(); } // a marigold toran
  const sw = ring ? Math.sin(t * 9) * 0.5 * Math.max(0, 1 - t / 3) : Math.sin(t * 1.5) * 0.04;
  g.save(); g.translate(x, y - 166); g.rotate(sw);
  g.strokeStyle = INKC; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 22); g.stroke();
  g.beginPath(); g.moveTo(-6, 22); g.quadraticCurveTo(-8, 34, -16, 46); g.lineTo(16, 46); g.quadraticCurveTo(8, 34, 6, 22); g.closePath(); fillInk(g, '#d9a42a', 2);
  g.fillStyle = '#7a5a10'; g.beginPath(); g.arc(0, 48, 3.5, 0, 7); g.fill();
  g.restore();
}
function drawMover(g, m, t) { // a boat on the river, a charpai on ropes, or a fair's swing
  const x = m.px, y = m.y, w = m.w;
  if (m.style === 'boat') {
    g.beginPath(); g.moveTo(x - 10, y - 4); g.lineTo(x + w + 10, y - 4); g.quadraticCurveTo(x + w, y + 22, x + w - 24, y + 24); g.lineTo(x + 24, y + 24); g.quadraticCurveTo(x, y + 22, x - 10, y - 4); g.closePath(); fillInk(g, '#2a6a8a');
    g.fillStyle = '#e8b23a'; g.fillRect(x, y + 4, w, 4); g.fillStyle = '#c0392b'; g.fillRect(x + 6, y + 12, w - 12, 3);
    return;
  }
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + 6, y - 600); g.moveTo(x + w - 6, y); g.lineTo(x + w - 6, y - 600); g.stroke();
  if (m.style === 'swing') { g.beginPath(); g.rect(x, y - 2, w, 12); fillInk(g, '#c0392b'); g.fillStyle = '#ffd23a'; for (let i = 0; i < 6; i++) g.fillRect(x + 6 + i * 22, y + 2, 8, 4); return; }
  g.beginPath(); g.rect(x - 4, y - 3, w + 8, 10); fillInk(g, '#8a5a2a');
  g.strokeStyle = '#e8d6a8'; g.lineWidth = 1.5; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(x + i * 12, y - 2); g.lineTo(x + i * 12 + 8, y + 6); g.stroke(); }
}

// ---- Tiles, painted once per theme and variant ----------------------------------------------------------------
const THEME = {
  village: { top: '#6aa84f', soil: '#9a6440', dark: '#6a4028', fleck: '#c8925a' },
  field: { top: '#7ab648', soil: '#8a5a3a', dark: '#5a3a24', fleck: '#ffd23a' },
  roof: { top: '#efe6d6', soil: '#e0a87a', dark: '#b8785a', fleck: '#6aa8c8', walls: ['#e8b8c8', '#a8d0e0', '#f0d080', '#c8e0a8'] },
  ghat: { top: '#d8b47a', soil: '#c49a62', dark: '#8a6a42', fleck: '#f0d8a8' },
  orchard: { top: '#5a9a42', soil: '#8a5a3a', dark: '#5a3a24', fleck: '#f0a020' },
  hill: { top: '#7a9a4a', soil: '#8a7a6a', dark: '#5a4e44', fleck: '#b8aa98' },
  mela: { top: '#c0392b', soil: '#7a5040', dark: '#4a3028', fleck: '#f0a020' },
  fort: { top: '#c8683a', soil: '#b5583a', dark: '#7a3a24', fleck: '#e8a07a' },
};
function tileStamp(theme, kind, v) {
  return stamp(`t:${theme}:${kind}:${v}`, T, T, g => {
    const P = THEME[theme], salt = v * 97 + kind.length * 13 + theme.length * 31;
    if (kind === 'crate') { g.fillStyle = '#a8743a'; g.fillRect(1, 1, T - 2, T - 2); g.strokeStyle = INKC; g.lineWidth = 2.4; g.strokeRect(2, 2, T - 4, T - 4); g.strokeStyle = '#6a4220'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 6); g.lineTo(T - 6, T - 6); g.moveTo(T - 6, 6); g.lineTo(6, T - 6); g.stroke(); g.strokeRect(6, 6, T - 12, T - 12); return; }
    if (kind === 'plank') { g.beginPath(); g.rect(0, 2, T, 12); g.fillStyle = '#a8743a'; g.fill(); g.strokeStyle = INKC; g.lineWidth = 2; g.stroke(); g.strokeStyle = '#6a4220'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 8); g.lineTo(T, 8); g.stroke(); g.fillStyle = INKC; g.beginPath(); g.arc(6, 8, 1.4, 0, 7); g.arc(T - 6, 8, 1.4, 0, 7); g.fill(); return; }
    if (kind === 'thorn') {
      g.strokeStyle = INKC; g.lineWidth = 2; g.fillStyle = '#3a5a2a';
      for (let i = 0; i < 4; i++) { const x = 6 + i * 12; g.beginPath(); g.moveTo(x - 7, T); g.lineTo(x, T - 24 - hrand(salt + i) * 10); g.lineTo(x + 7, T); g.closePath(); g.fill(); g.stroke(); }
      g.strokeStyle = '#e8e0c8'; g.lineWidth = 1.4; for (let i = 0; i < 10; i++) { const x = 3 + i * 4.6, y = T - 10 - hrand(salt + i * 5) * 18; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (i % 2 ? 5 : -5), y - 4); g.stroke(); }
      return;
    }
    let base = P.soil;
    if (theme === 'roof') base = P.walls[v % 4];
    g.fillStyle = base; g.fillRect(0, 0, T, T);
    if (theme === 'fort' || theme === 'ghat') { // cut stone blocks
      g.strokeStyle = rgba(P.dark.length === 7 ? P.dark : '#000000', 0.7); g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(0, T / 2); g.lineTo(T, T / 2); const o = v % 2 ? 12 : 30; g.moveTo(o, 0); g.lineTo(o, T / 2); g.moveTo((o + 24) % T, T / 2); g.lineTo((o + 24) % T, T); g.stroke();
    } else if (theme === 'roof') {
      if (v % 3 === 1 && kind === 'fill') { g.beginPath(); g.moveTo(14, 40); g.lineTo(14, 18); g.quadraticCurveTo(24, 6, 34, 18); g.lineTo(34, 40); g.closePath(); fillInk(g, '#3a5a7a', 2); g.strokeStyle = '#f6ecd6'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(24, 12); g.lineTo(24, 40); g.moveTo(14, 26); g.lineTo(34, 26); g.stroke(); }
    } else {
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? P.dark : P.fleck; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(hrand(salt + i) * T, hrand(salt + i * 3) * T, 2 + hrand(salt + i * 7) * 3, 1.5 + hrand(salt + i * 9) * 2, hrand(i) * 3, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    if (kind === 'top') {
      if (theme === 'roof') { g.fillStyle = P.top; g.fillRect(0, 0, T, 12); g.fillStyle = '#c0392b'; g.fillRect(0, 12, T, 4); g.strokeStyle = INKC; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(T, 1); g.moveTo(0, 16); g.lineTo(T, 16); g.stroke(); }
      else if (theme === 'fort') { g.fillStyle = P.top; g.fillRect(0, 0, T, 9); g.strokeStyle = INKC; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(T, 1); g.stroke(); }
      else if (theme === 'ghat') { g.fillStyle = shade(P.top, 0.2); g.fillRect(0, 0, T, 8); g.strokeStyle = INKC; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(T, 1); g.moveTo(0, 8); g.lineTo(T, 8); g.stroke(); }
      else if (theme === 'mela') { g.fillStyle = '#8a6a4a'; g.fillRect(0, 0, T, 10); g.fillStyle = P.fleck; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(hrand(salt + i * 11) * T, 4 + hrand(salt + i) * 4, 2.2, 0, 7); g.fill(); } g.strokeStyle = INKC; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(T, 1); g.stroke(); }
      else { // grass with tufts, and flowers in the fields
        g.fillStyle = P.top; g.beginPath(); g.moveTo(0, 0); g.lineTo(T, 0); g.lineTo(T, 9);
        for (let i = 6; i >= 0; i--) g.lineTo(i * 8, 9 + (i % 2 ? 4 : 0) + hrand(salt + i) * 3);
        g.closePath(); g.fill(); g.strokeStyle = INKC; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(T, 1); g.stroke();
        g.strokeStyle = shade(P.top, -0.25); g.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const x = 4 + hrand(salt + i * 3) * 40; g.beginPath(); g.moveTo(x, 2); g.lineTo(x - 2, -6); g.moveTo(x, 2); g.lineTo(x + 3, -5); g.stroke(); }
        if (theme === 'field' || theme === 'orchard') { g.fillStyle = P.fleck; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(6 + hrand(salt + i * 13) * 36, -4 + hrand(salt + i) * 3, 2.6, 0, 7); g.fill(); } }
      }
    }
  }, 0.9);
}

// ---- Backdrops: sky, a far line of hills and temples, a near line for each place ---------------------------------
const SKY = {
  day: ['#86c0e6', '#cfe6ee', '#f6ead0'], gold: ['#e8a860', '#f6cf8e', '#fbe8c0'],
  dusk: ['#4a3468', '#c8607a', '#f4a868'], night: ['#0e1430', '#24204a', '#4a2a5a'],
};
function skyGrad(g, sky, y0, h) { const c = SKY[sky], gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, c[0]); gr.addColorStop(0.6, c[1]); gr.addColorStop(1, c[2]); return gr; }
function farLayer(sky) { // hills with a temple shikhara or two, tinted into the sky
  return stamp(`far:${sky}`, 1600, 420, g => {
    const c = sky === 'night' ? '#2a2850' : sky === 'dusk' ? '#7a4a7a' : sky === 'gold' ? '#c8885a' : '#8ab0c0';
    g.fillStyle = c; g.beginPath(); g.moveTo(0, 420);
    for (let x = 0; x <= 1600; x += 40) g.lineTo(x, 260 - Math.sin(x / 1600 * Math.PI * 4) * 50 - Math.sin(x / 1600 * Math.PI * 10 + 1) * 18);
    g.lineTo(1600, 420); g.closePath(); g.fill();
    for (const tx of [300, 1100]) { const y = 260 - Math.sin(tx / 1600 * Math.PI * 4) * 50 - Math.sin(tx / 1600 * Math.PI * 10 + 1) * 18; g.beginPath(); g.moveTo(tx - 24, y); g.quadraticCurveTo(tx - 20, y - 60, tx, y - 86); g.quadraticCurveTo(tx + 20, y - 60, tx + 24, y); g.closePath(); g.fill(); g.fillRect(tx - 1, y - 100, 2, 16); }
    g.fillStyle = shade(c, -0.12); g.beginPath(); g.moveTo(0, 420);
    for (let x = 0; x <= 1600; x += 50) g.lineTo(x, 330 - Math.sin(x / 1600 * Math.PI * 6 + 2) * 30);
    g.lineTo(1600, 420); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-atop'; washBlooms(g, 1600, 420, 18, [shade(c, -0.3), shade(c, 0.3)], 404, 0.16, 0.12);
  }, 0.5);
}
function midLayer(theme, sky) { // the near backdrop of each place
  return stamp(`mid:${theme}:${sky}`, 1600, 460, g => {
    const night = sky === 'night', dim = k => night ? shade(k, -0.55) : sky === 'dusk' ? shade(k, -0.25) : k;
    const base = 460;
    if (theme === 'ghat') { g.fillStyle = dim('#3a7a9a'); g.fillRect(0, base - 120, 1600, 120); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = hrand(i * 3) * 1600, y = base - 110 + hrand(i * 5) * 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y); g.stroke(); } }
    const tree = (x, s, c) => { g.fillStyle = dim('#6a4a2a'); g.fillRect(x - 5 * s, base - 110 * s, 10 * s, 110 * s); for (const [dx, dy, r] of [[-30, -120, 40], [20, -130, 44], [0, -160, 46], [-10, -110, 36]]) { g.beginPath(); g.arc(x + dx * s, base + dy * s, r * s, 0, 7); g.fillStyle = dim(c); g.fill(); g.strokeStyle = INKC; g.lineWidth = 2; g.stroke(); } };
    const house = (x, w, h, c, dome) => { g.beginPath(); g.rect(x, base - h, w, h); g.fillStyle = dim(c); g.fill(); g.strokeStyle = INKC; g.lineWidth = 2; g.stroke(); g.fillStyle = dim('#3a4a6a'); for (let i = 0; i < Math.floor(w / 40); i++) { g.beginPath(); g.moveTo(x + 14 + i * 40, base - h + 60); g.lineTo(x + 14 + i * 40, base - h + 34); g.quadraticCurveTo(x + 24 + i * 40, base - h + 22, x + 34 + i * 40, base - h + 34); g.lineTo(x + 34 + i * 40, base - h + 60); g.closePath(); g.fill(); } if (dome) { g.beginPath(); g.moveTo(x + w / 2 - 30, base - h); g.quadraticCurveTo(x + w / 2 - 30, base - h - 50, x + w / 2, base - h - 60); g.quadraticCurveTo(x + w / 2 + 30, base - h - 50, x + w / 2 + 30, base - h); g.closePath(); g.fillStyle = dim('#f0e6d0'); g.fill(); g.stroke(); } };
    const hut = (x, c) => { g.beginPath(); g.rect(x, base - 70, 100, 70); g.fillStyle = dim(c); g.fill(); g.strokeStyle = INKC; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(x - 14, base - 66); g.lineTo(x + 50, base - 120); g.lineTo(x + 114, base - 66); g.closePath(); g.fillStyle = dim('#c8a050'); g.fill(); g.stroke(); g.fillStyle = dim('#4a3020'); g.fillRect(x + 40, base - 44, 22, 44); };
    if (theme === 'village') { for (let i = 0; i < 6; i++) hut(40 + i * 270, ['#e8c89a', '#d8a8a0', '#c8d8b0'][i % 3]); for (let i = 0; i < 5; i++) tree(180 + i * 320, 0.9, '#4f8a3a'); }
    if (theme === 'field') { for (let r = 0; r < 4; r++) { g.fillStyle = dim(r % 2 ? '#f0d040' : '#e8c030'); g.fillRect(0, base - 60 + r * 15, 1600, 15); } for (let i = 0; i < 4; i++) tree(200 + i * 400, 1.1, '#4f8a3a'); hut(700, '#e8c89a'); }
    if (theme === 'roof') { let x = 0, k = 0; while (x < 1600) { const w = 160 + hrand(k) * 120, h = 180 + hrand(k + 9) * 160; house(x, w, h, ['#e8b8c8', '#a8d0e0', '#f0d080', '#c8e0a8', '#f0c0a0'][k % 5], k % 3 === 1); x += w + 6; k++; } }
    if (theme === 'ghat') { for (let i = 0; i < 4; i++) house(60 + i * 400, 200, 200 + (i % 2) * 60, ['#e8d0a8', '#f0c0a0'][i % 2], true); }
    if (theme === 'orchard') { for (let i = 0; i < 7; i++) tree(80 + i * 230, 1.2, i % 2 ? '#3f7a32' : '#4f8a3a'); g.fillStyle = dim('#f0a020'); for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(hrand(i * 7) * 1600, base - 120 - hrand(i * 3) * 80, 5, 7, 0, 0, 7); g.fill(); } }
    if (theme === 'hill') { for (let i = 0; i < 12; i++) { const x = 40 + i * 140, s = 0.7 + hrand(i) * 0.5; g.beginPath(); g.moveTo(x, base - 230 * s); g.lineTo(x - 50 * s, base); g.lineTo(x + 50 * s, base); g.closePath(); g.fillStyle = dim('#3a6a4a'); g.fill(); g.strokeStyle = INKC; g.lineWidth = 2; g.stroke(); } }
    if (theme === 'mela') {
      const cx = 900, cy = base - 220; g.strokeStyle = dim('#8a5a3a'); g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 80, base); g.lineTo(cx, cy); g.lineTo(cx + 80, base); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 170, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 170, cy + Math.sin(a) * 170); g.stroke(); g.fillStyle = ['#e8364a', '#f0a020', '#3a8ac0'][i % 3]; g.fillRect(cx + Math.cos(a) * 170 - 10, cy + Math.sin(a) * 170, 20, 16); }
      for (let i = 0; i < 4; i++) { const x = 80 + i * 380 - (i > 1 ? -200 : 0); g.beginPath(); g.moveTo(x, base); g.lineTo(x + 10, base - 90); g.lineTo(x + 70, base - 140); g.lineTo(x + 130, base - 90); g.lineTo(x + 140, base); g.closePath(); g.fillStyle = i % 2 ? '#c0392b' : '#e8a030'; g.fill(); g.strokeStyle = INKC; g.lineWidth = 2; g.stroke(); }
      for (let i = 0; i < 60; i++) { const x = i * 27, y = base - 260 + Math.sin(i / 60 * Math.PI * 6) * 30; g.fillStyle = ['#ffe27a', '#ff8a5a', '#a8e0ff'][i % 3]; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    }
    if (theme === 'fort') { g.beginPath(); g.moveTo(0, base); g.lineTo(0, base - 240); for (let x = 0; x <= 1600; x += 40) { g.lineTo(x, base - 240); g.lineTo(x, base - 256); g.lineTo(x + 20, base - 256); g.lineTo(x + 20, base - 240); } g.lineTo(1600, base); g.closePath(); g.fillStyle = dim('#a8502e'); g.fill(); g.strokeStyle = INKC; g.lineWidth = 2; g.stroke(); for (const x of [200, 700, 1250]) { g.beginPath(); g.rect(x, base - 330, 90, 330); g.fillStyle = dim('#b85a34'); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 6, base - 330); g.quadraticCurveTo(x + 45, base - 400, x + 96, base - 330); g.closePath(); g.fillStyle = dim('#e8d6b0'); g.fill(); g.stroke(); } }
    g.globalCompositeOperation = 'source-atop'; washBlooms(g, 1600, 460, 16, ['#3a2418', '#fff6e0'], 77 + theme.length, 0.1, 0.12);
  }, 0.8);
}
