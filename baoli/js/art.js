// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is careful ledge-climbing, trap-dodging and parry-timed sword duels, climbing up out of a stepwell fort, tense and fun for a twenty-minute session?
// Date: 2026-12-15
// Every figure and stone drawn in code: a Rajput miniature painting's flat rich colour and dark ink
// line, washed with the shared watercolour finish (kit.js). Looks use hrand(), never rng().
'use strict';

function ink(g, w) { g.strokeStyle = INKC; g.lineWidth = w; g.stroke(); }
function fillInk(g, c, w = 2.2) { g.fillStyle = c; g.fill(); ink(g, w); }
function limb(g, pts, w, c) {
  g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.strokeStyle = INKC; g.lineWidth = w + 3; g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke();
}
function ell(g, x, y, rx, ry, c, w = 2.2, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); fillInk(g, c, w); }
const lerp = (a, b, k) => a + (b - a) * k;

// ---- Who is who --------------------------------------------------------------------------------
const LOOK = {
  veera: { skin: '#b06a44', top: '#2f7fa8', trim: '#e8b23a', legs: '#efe4cc', sash: '#c0392b', hair: '#1a0f0a', weapon: 'talwar', s: 1, w: 1 },
  sipahi: { skin: '#a8643e', top: '#f2ead8', trim: '#c0392b', legs: '#d8cbb0', sash: '#e8b23a', turban: '#c0392b', weapon: 'talwar', s: 1.02, w: 1.05, tash: true },
  chor: { skin: '#8a5030', top: '#2c2c48', trim: '#5a5a7a', legs: '#24243a', sash: '#6a2a3a', mask: '#3a3a5a', weapon: 'katar', s: 0.96, w: 0.9 },
  pahalwan: { skin: '#9a5a34', top: null, trim: '#e8b23a', legs: '#e8762a', sash: '#c0392b', weapon: 'gada', s: 1.12, w: 1.5, bald: true, tash: true },
  senapati: { skin: '#a8643e', top: '#8a8a98', trim: '#e8b23a', legs: '#5a2a3a', sash: '#e8b23a', turban: '#5a2a6a', plume: true, cape: '#7a1a2a', weapon: 'talwar', shield: true, s: 1.06, w: 1.12, tash: true },
};

// Joints for a pose, facing right, feet at the origin.
function poseJoints(pose, t, k) {
  const J = { hip: [0, -50], sh: [1, -80], head: [2, -91], kA: [4, -25], fA: [6, 0], kB: [-3, -25], fB: [-5, 0], eA: [6, -62], hA: [9, -45], eB: [-5, -62], hB: [-7, -45], ang: 1.25, lean: 0 };
  const set = o => Object.assign(J, o);
  if (pose === 'run' || pose === 'step') {
    const a = pose === 'run' ? 1 : 0.55, s = Math.sin(t), c = Math.cos(t);
    set({ hip: [0, -50 - Math.abs(c) * 2 * a], sh: [3 * a, -80 - Math.abs(c) * 2 * a], head: [5 * a, -91 - Math.abs(c) * 2 * a],
      kA: [4 + 9 * s * a, -25 - Math.max(0, s) * 6 * a], fA: [15 * s * a, -Math.max(0, -c) * 12 * a], kB: [4 - 9 * s * a, -25 - Math.max(0, -s) * 6 * a], fB: [-15 * s * a, -Math.max(0, c) * 12 * a],
      eA: [3 - 9 * s * a, -62], hA: [4 - 16 * s * a, -50], eB: [3 + 9 * s * a, -62], hB: [4 + 16 * s * a, -50], ang: 1.0 });
  } else if (pose === 'jump') set({ hip: [0, -56], sh: [5, -84], head: [8, -95], kA: [12, -40], fA: [8, -18], kB: [-6, -34], fB: [-16, -16], eA: [14, -78], hA: [22, -90], eB: [8, -80], hB: [16, -96], ang: -0.6 });
  else if (pose === 'up' || pose === 'hang') { const sw = pose === 'hang' ? Math.sin(t * 2) * 2 : 0; set({ hip: [sw, -50], sh: [0, -80], head: [-1, -90], kA: [2 + sw, -25], fA: [1 + sw * 1.5, 0], kB: [-1 + sw, -25], fB: [-2 + sw * 1.5, 0], eA: [5, -97], hA: [6, -112], eB: [-2, -97], hB: [-1, -112], ang: -1.4 }); }
  else if (pose === 'fall') set({ hip: [0, -50], sh: [0, -80], head: [1, -91], kA: [8, -28], fA: [4, -6], kB: [-6, -22], fB: [-10, -2], eA: [12, -94], hA: [16, -108], eB: [-10, -92], hB: [-14, -104], ang: -1 });
  else if (pose === 'climb') { // k: 0 hanging .. 1 standing on the ledge
    const a = Math.min(1, k * 1.6), b = Math.max(0, (k - 0.5) * 2);
    set({ hip: [lerp(0, 4, a), lerp(-50, -36, b)], sh: [lerp(0, 10, a), lerp(-80, -60, b)], head: [lerp(-1, 14, a), lerp(-90, -70, b)], kA: [lerp(2, 16, a), lerp(-25, -40, a)], fA: [lerp(1, 12, a), lerp(0, -18, a * (1 - b))], kB: [-1, -25], fB: [-2, 0], eA: [lerp(5, 14, a), lerp(-97, -70, a)], hA: [lerp(6, 18, a), lerp(-112, -58, a)], eB: [lerp(-2, 6, a), lerp(-97, -70, a)], hB: [lerp(-1, 10, a), lerp(-112, -58, a)], ang: -1.2 });
  }
  else if (pose === 'crouch' || pose === 'land') set({ hip: [-2, -32], sh: [6, -56], head: [10, -66], kA: [10, -18], fA: [6, 0], kB: [-4, -16], fB: [-10, 0], eA: [12, -42], hA: [18, -32], eB: [2, -42], hB: [4, -30], ang: 0.6 });
  else if (pose === 'duel') { const b = Math.sin(t * 4) * 1.2; set({ hip: [0, -47 + b], sh: [-1, -77 + b], head: [1, -88 + b], kA: [12, -24], fA: [17, 0], kB: [-9, -24], fB: [-15, 0], eA: [11, -66 + b], hA: [22, -64 + b], eB: [-10, -71 + b], hB: [-17, -83 + b], ang: -0.4 }); }
  else if (pose === 'wind') set({ hip: [-2, -48], sh: [-4, -78], head: [-3, -89], kA: [12, -24], fA: [16, 0], kB: [-9, -24], fB: [-16, 0], eA: [2, -92], hA: [-6, -100], eB: [-12, -68], hB: [-8, -56], ang: -2.5 });
  else if (pose === 'strike') set({ hip: [6, -46], sh: [10, -75], head: [13, -86], kA: [20, -24], fA: [26, 0], kB: [-6, -22], fB: [-14, 0], eA: [22, -70], hA: [34, -66], eB: [-6, -66], hB: [-14, -58], ang: 0.15 });
  else if (pose === 'parry' || pose === 'block') set({ hip: [-2, -48], sh: [-3, -78], head: [-2, -89], kA: [10, -24], fA: [14, 0], kB: [-10, -24], fB: [-17, 0], eA: [10, -74], hA: [15, -78], eB: [4, -66], hB: [12, -74], ang: -1.5 });
  else if (pose === 'hurt' || pose === 'stagger') { const w = pose === 'stagger' ? Math.sin(t * 14) * 2 : 0; set({ hip: [-4, -48], sh: [-11 + w, -75], head: [-13 + w, -85], kA: [8, -24], fA: [10, 0], kB: [-10, -24], fB: [-16, 0], eA: [4, -62], hA: [14, -58], eB: [-18, -64], hB: [-24, -72], ang: 0.9 }); }
  else if (pose === 'rope') { const s = Math.sin(t * 6); set({ hip: [-2, -50], sh: [0, -80], head: [-4, -90], kA: [8, -32], fA: [2, -12], kB: [6, -24 + s * 2], fB: [0, -4], eA: [6, -100 + s * 3], hA: [3, -116 + s * 4], eB: [5, -92 - s * 3], hB: [3, -100 - s * 4], ang: -1.4 }); }
  else if (pose === 'pull') set({ hip: [0, -48], sh: [6, -76], head: [9, -87], kA: [10, -24], fA: [14, 0], kB: [-6, -24], fB: [-10, 0], eA: [18, -60], hA: [28, -48], eB: [10, -60], hB: [22, -50], ang: 1.3 });
  else if (pose === 'idle') { const b = Math.sin(t * 2) * 0.8; J.hip[1] += b; J.sh[1] += b; J.head[1] += b; J.ang = 1.35; }
  return J;
}

function drawFighter(g, who, pose, t, k = 0, sword = 1) {
  const L = LOOK[who], J = poseJoints(pose, t, k);
  g.save(); g.scale(L.s, L.s);
  if (pose === 'dead') { g.translate(-8, -6); g.rotate(-Math.PI / 2 + 0.08); }
  const W = L.w, [hx, hy] = J.hip, [sx, sy] = J.sh;
  if (L.cape) { g.beginPath(); g.moveTo(sx - 6, sy + 2); g.quadraticCurveTo(sx - 26, sy + 30 + Math.sin(t * 3) * 3, hx - 22, hy + 22); g.lineTo(hx - 4, hy + 10); g.closePath(); fillInk(g, L.cape, 2); }
  if (who === 'veera') { const sw = Math.sin(t * 3) * 3; g.beginPath(); g.moveTo(hx - 4, hy - 4); g.quadraticCurveTo(hx - 20, hy + 6 + sw, hx - 26, hy + 18 + sw); g.lineTo(hx - 18, hy + 20 + sw); g.quadraticCurveTo(hx - 12, hy + 6, hx + 2, hy); fillInk(g, L.sash, 1.8); }
  // back leg and back arm
  limb(g, [hx, hy, J.kB[0], J.kB[1], J.fB[0], J.fB[1]], 7 * W, shade(L.legs, -0.14)); ell(g, J.fB[0] + 3, J.fB[1] - 1, 5.5, 2.6, '#4a2a1a', 1.6);
  limb(g, [sx - 2, sy + 2, J.eB[0], J.eB[1], J.hB[0], J.hB[1]], 5.2 * W, shade(L.top || L.skin, -0.15));
  if (L.shield) { g.beginPath(); g.arc(J.hB[0] + 2, J.hB[1], 15, 0, 7); fillInk(g, '#6a4a2a', 2.2); g.beginPath(); g.arc(J.hB[0] + 2, J.hB[1], 10, 0, 7); g.strokeStyle = L.trim; g.lineWidth = 2; g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = L.trim; g.beginPath(); g.arc(J.hB[0] + 2 + Math.cos(i * 1.57 + 0.78) * 6, J.hB[1] + Math.sin(i * 1.57 + 0.78) * 6, 1.8, 0, 7); g.fill(); } }
  // torso: a kurta, an angarkha, mail, or a wrestler's bare chest
  const tw = 10 * W, skirt = who === 'pahalwan' ? 6 : who === 'chor' ? 10 : 16;
  g.beginPath(); g.moveTo(sx - tw, sy); g.lineTo(sx + tw, sy); g.quadraticCurveTo(hx + tw * 1.15, (sy + hy) / 2, hx + tw * 1.1 + (who === 'veera' ? 3 : 0), hy + skirt); g.lineTo(hx - tw * 1.1 - (who === 'veera' ? 3 : 0), hy + skirt); g.quadraticCurveTo(hx - tw * 1.15, (sy + hy) / 2, sx - tw, sy); g.closePath();
  fillInk(g, L.top || L.skin);
  if (who === 'pahalwan') { g.strokeStyle = shade(L.skin, -0.25); g.lineWidth = 1.6; g.beginPath(); g.arc(sx - 4, sy + 12, 6, 0.2, 2.6); g.arc(sx + 8, sy + 12, 6, 0.6, 2.9); g.stroke(); }
  if (who === 'senapati') { g.strokeStyle = 'rgba(40,40,60,.45)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(sx - tw, sy + 5 + i * 6); g.lineTo(sx + tw, sy + 5 + i * 6); g.stroke(); } }
  g.strokeStyle = L.trim; g.lineWidth = 2.2; g.beginPath(); g.moveTo(hx - tw * 1.1, hy + skirt - 2); g.lineTo(hx + tw * 1.1, hy + skirt - 2); g.stroke();
  if (who === 'sipahi' || who === 'veera') { g.beginPath(); g.moveTo(sx - 2, sy); g.lineTo(hx + 4, hy - 6); g.strokeStyle = L.trim; g.lineWidth = 1.6; g.stroke(); }
  g.beginPath(); g.rect(hx - tw * 1.05, hy - 6, tw * 2.1, 6); fillInk(g, L.sash, 1.6); // the waist sash (kamarband)
  // front leg
  limb(g, [hx, hy, J.kA[0], J.kA[1], J.fA[0], J.fA[1]], 7 * W, L.legs); ell(g, J.fA[0] + 3, J.fA[1] - 1, 5.5, 2.6, '#4a2a1a', 1.6);
  // head
  const [qx, qy] = J.head;
  limb(g, [sx + 1, sy + 1, qx - 1, qy + 6], 4, L.skin);
  ell(g, qx, qy, 8.6 * (who === 'pahalwan' ? 1.1 : 1), 9.5, L.skin);
  if (who === 'veera') { // hair in a long braid, a nose ring
    g.beginPath(); g.moveTo(qx - 8, qy + 2); g.quadraticCurveTo(qx - 9, qy - 11, qx + 2, qy - 11); g.quadraticCurveTo(qx + 10, qy - 10, qx + 9, qy - 3); g.quadraticCurveTo(qx + 3, qy - 7, qx - 2, qy - 4); g.quadraticCurveTo(qx - 4, qy + 2, qx - 6, qy + 7); g.closePath(); fillInk(g, L.hair, 1.8);
    const bs = Math.sin(t * 3) * 3; g.beginPath(); g.moveTo(qx - 7, qy + 2); g.quadraticCurveTo(qx - 16, qy + 16 + bs, qx - 14 + bs, qy + 32); g.strokeStyle = INKC; g.lineWidth = 6; g.stroke(); g.strokeStyle = L.hair; g.lineWidth = 3.6; g.stroke();
    g.fillStyle = '#c0392b'; g.beginPath(); g.arc(qx - 13 + bs, qy + 33, 2.6, 0, 7); g.fill();
    g.strokeStyle = '#e8b23a'; g.lineWidth = 1.2; g.beginPath(); g.arc(qx + 7.5, qy + 3, 1.8, 0, 7); g.stroke();
    g.fillStyle = '#c0392b'; g.beginPath(); g.arc(qx + 3, qy - 5, 1.2, 0, 7); g.fill(); // a bindi
  }
  if (L.turban) { // a pagdi wrapped in bands, a tail behind, a plume for the Senapati
    g.beginPath(); g.moveTo(qx - 9, qy - 2); g.quadraticCurveTo(qx - 11, qy - 16, qx, qy - 17); g.quadraticCurveTo(qx + 12, qy - 16, qx + 10, qy - 3); g.closePath(); fillInk(g, L.turban, 2);
    g.strokeStyle = shade(L.turban, 0.3); g.lineWidth = 1.4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(qx - 9, qy - 4 - i * 4); g.quadraticCurveTo(qx, qy - 8 - i * 4, qx + 10, qy - 5 - i * 4); g.stroke(); }
    g.beginPath(); g.moveTo(qx - 9, qy - 6); g.quadraticCurveTo(qx - 18, qy, qx - 16, qy + 12); g.lineTo(qx - 12, qy + 10); g.quadraticCurveTo(qx - 13, qy, qx - 8, qy - 2); fillInk(g, L.turban, 1.6);
    if (L.plume) { g.beginPath(); g.moveTo(qx + 2, qy - 16); g.quadraticCurveTo(qx + 8, qy - 30, qx - 2, qy - 36); g.quadraticCurveTo(qx + 2, qy - 26, qx - 2, qy - 16); fillInk(g, '#f6ecd6', 1.4); g.fillStyle = L.trim; g.beginPath(); g.arc(qx + 2, qy - 15, 2.5, 0, 7); g.fill(); }
  }
  if (L.bald) { g.beginPath(); g.moveTo(qx - 8, qy - 2); g.quadraticCurveTo(qx - 4, qy - 12, qx + 6, qy - 9); ink(g, 1.2); g.beginPath(); g.moveTo(qx - 6, qy - 8); g.quadraticCurveTo(qx - 12, qy - 16, qx - 8, qy - 20); ink(g, 2.4); } // a choti tuft
  if (L.mask) { g.beginPath(); g.moveTo(qx - 9, qy - 2); g.quadraticCurveTo(qx - 10, qy - 14, qx + 1, qy - 13); g.quadraticCurveTo(qx + 11, qy - 12, qx + 9, qy - 4); g.lineTo(qx + 9, qy - 1); g.lineTo(qx - 9, qy - 1); g.closePath(); fillInk(g, L.mask, 1.8); g.beginPath(); g.moveTo(qx - 4, qy + 1); g.lineTo(qx + 9, qy + 1); g.lineTo(qx + 7, qy + 8); g.lineTo(qx - 2, qy + 8); g.closePath(); fillInk(g, L.mask, 1.6); }
  // the eye, and a moustache for the men of the fort
  const dead = pose === 'dead';
  if (dead) { g.strokeStyle = INKC; g.lineWidth = 1.4; g.beginPath(); g.moveTo(qx + 3, qy - 3); g.lineTo(qx + 7, qy + 1); g.moveTo(qx + 7, qy - 3); g.lineTo(qx + 3, qy + 1); g.stroke(); }
  else { g.fillStyle = '#f6ecd6'; g.beginPath(); g.ellipse(qx + 5, qy - 1.5, 2.6, 1.6, 0, 0, 7); g.fill(); g.fillStyle = INKC; g.beginPath(); g.arc(qx + 5.8, qy - 1.5, 1.2, 0, 7); g.fill(); g.strokeStyle = INKC; g.lineWidth = 1.2; g.beginPath(); g.moveTo(qx + 2, qy - 4.5); g.lineTo(qx + 8, qy - 4); g.stroke(); }
  if (L.tash) { g.beginPath(); g.moveTo(qx + 3, qy + 4); g.quadraticCurveTo(qx + 9, qy + 2, qx + 13, qy); g.quadraticCurveTo(qx + 10, qy + 5, qx + 4, qy + 6); fillInk(g, '#1a0f0a', 1); }
  // the weapon arm
  limb(g, [sx + 2, sy + 2, J.eA[0], J.eA[1], J.hA[0], J.hA[1]], 5.2 * W, L.top || L.skin);
  ell(g, J.hA[0], J.hA[1], 3.4 * W, 3.4 * W, L.skin, 1.6);
  if (sword > 0.05) drawWeapon(g, L.weapon, J.hA[0], J.hA[1], sword > 0.5 ? J.ang : 1.35, sword);
  g.restore();
}
function drawWeapon(g, kind, x, y, ang, a = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha *= Math.min(1, a * 1.5);
  if (kind === 'talwar') { // a curved talwar with a disc pommel
    g.beginPath(); g.moveTo(-6, -4); g.lineTo(-6, 4); ink(g, 3); g.strokeStyle = '#e8b23a'; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.arc(-9, 0, 3, 0, 7); fillInk(g, '#e8b23a', 1.4);
    g.beginPath(); g.moveTo(4, -2.4); g.quadraticCurveTo(30, -4, 52, 6); g.quadraticCurveTo(30, 3, 4, 2.4); g.closePath(); fillInk(g, '#dfe6ee', 1.6);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(8, -0.8); g.quadraticCurveTo(30, -2, 48, 5); g.stroke();
  } else if (kind === 'katar') { // a punch dagger: an H grip and a short triangular blade
    g.beginPath(); g.rect(-6, -6, 10, 12); ink(g, 2.4); g.strokeStyle = '#8a8a9a'; g.lineWidth = 1.4; g.stroke();
    g.beginPath(); g.moveTo(4, -4); g.lineTo(28, 0); g.lineTo(4, 4); g.closePath(); fillInk(g, '#cfd6e0', 1.6);
  } else if (kind === 'gada') { // a mace: a long handle and a fluted round head
    limb(g, [-6, 0, 34, 0], 4, '#8a5a2a');
    g.beginPath(); g.arc(42, 0, 12, 0, 7); fillInk(g, '#c89a3a', 2.2);
    g.strokeStyle = '#7a5a1a'; g.lineWidth = 1.4; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(42, 0, 12, 4 + i * 2.5, 0, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(52, 0); g.lineTo(58, 0); ink(g, 3);
  }
  g.restore();
}

// ---- Items -------------------------------------------------------------------------------------------
function drawLota(g, x, y, gold, t = 0) { // a brass water pot, round with a flared neck
  const c = gold ? '#f2c840' : '#c8903a';
  g.beginPath(); g.moveTo(x - 6, y - 26); g.lineTo(x + 6, y - 26); g.lineTo(x + 5, y - 22); g.quadraticCurveTo(x + 16, y - 18, x + 14, y - 8); g.quadraticCurveTo(x + 11, y, x, y); g.quadraticCurveTo(x - 11, y, x - 14, y - 8); g.quadraticCurveTo(x - 16, y - 18, x - 5, y - 22); g.closePath(); fillInk(g, c, 2);
  g.beginPath(); g.ellipse(x, y - 26, 8, 2.6, 0, 0, 7); fillInk(g, shade(c, 0.2), 1.6);
  g.fillStyle = 'rgba(255,255,240,.7)'; g.beginPath(); g.ellipse(x - 6, y - 14, 2.5, 4.5, -0.4, 0, 7); g.fill();
  g.fillStyle = '#6ab8d8'; g.beginPath(); g.ellipse(x, y - 26, 5, 1.4, 0, 0, 7); g.fill();
  if (gold) { g.fillStyle = `rgba(255,230,120,${0.3 + 0.2 * Math.sin(t * 4)})`; g.beginPath(); g.arc(x, y - 14, 24, 0, 7); g.fill(); }
}
function drawKey(g, x, y, t = 0) { // an old brass chaabi with a looped bow
  g.save(); g.translate(x, y - 22); g.rotate(Math.sin(t * 2) * 0.15);
  g.beginPath(); g.arc(-10, 0, 8, 0, 7); g.moveTo(-6, 0); g.arc(-10, 0, 4, 0, 7); g.fillStyle = '#e8b23a'; g.fill('evenodd'); ink(g, 2);
  g.beginPath(); g.rect(-2, -2.5, 22, 5); fillInk(g, '#e8b23a', 1.8); g.beginPath(); g.rect(14, 2, 4, 6); g.rect(8, 2, 3, 5); fillInk(g, '#e8b23a', 1.6);
  g.restore();
  g.fillStyle = `rgba(255,220,120,${0.25 + 0.15 * Math.sin(t * 4)})`; g.beginPath(); g.arc(x, y - 22, 22, 0, 7); g.fill();
}
function drawDiyaNiche(g, x, y, t, lit) { // a checkpoint: a lamp on a little stone stand
  g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 6, y - 26); g.lineTo(x + 6, y - 26); g.lineTo(x + 10, y); g.closePath(); fillInk(g, '#9a7a52', 2);
  g.beginPath(); g.moveTo(x - 12, y - 30); g.quadraticCurveTo(x, y - 20, x + 12, y - 30); g.lineTo(x + 15, y - 33); g.lineTo(x - 12, y - 32); g.closePath(); fillInk(g, '#c8683a', 1.8);
  if (lit) { const f = Math.sin(t * 13) * 1.4; g.beginPath(); g.moveTo(x + 9, y - 33); g.quadraticCurveTo(x + 4 + f, y - 42, x + 11 + f, y - 52); g.quadraticCurveTo(x + 17, y - 42, x + 12, y - 33); g.closePath(); g.fillStyle = '#ffb02a'; g.fill(); g.fillStyle = '#fff2b0'; g.beginPath(); g.ellipse(x + 11, y - 38, 2, 3.4, 0, 0, 7); g.fill(); }
}
function drawFlame(g, x, y, t, s = 1) { const f = Math.sin(t * 11) * 2 * s, f2 = Math.sin(t * 17 + 1) * 1.5 * s; g.beginPath(); g.moveTo(x - 6 * s, y); g.quadraticCurveTo(x - 7 * s + f, y - 12 * s, x + f2, y - 24 * s); g.quadraticCurveTo(x + 8 * s + f, y - 10 * s, x + 6 * s, y); g.closePath(); g.fillStyle = '#ff9a2a'; g.fill(); g.beginPath(); g.ellipse(x + f2 * 0.3, y - 7 * s, 3 * s, 6 * s, 0, 0, 7); g.fillStyle = '#fff0a0'; g.fill(); }
function drawTorch(g, x, y, t) { // a mashaal in an iron bracket
  g.strokeStyle = INKC; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, y + 26); g.lineTo(x, y + 18); g.lineTo(x, y + 4); g.stroke();
  g.beginPath(); g.moveTo(x - 5, y + 6); g.lineTo(x + 5, y + 6); g.lineTo(x + 3, y - 2); g.lineTo(x - 3, y - 2); g.closePath(); fillInk(g, '#5a3a20', 1.6);
  drawFlame(g, x, y - 1, t, 1.1);
}

// ---- The stone of the well ------------------------------------------------------------------------------------------
const STONE = '#c9a46a', STONE_D = '#8a6a44';
function backStamp(v) { // the far wall, carved: blocks, a lamp niche, an arched window, stair relief, a pillar
  return stamp('back:' + v, CW, RH, g => {
    g.fillStyle = STONE; g.fillRect(0, 0, CW, RH);
    g.strokeStyle = 'rgba(90,60,30,.45)'; g.lineWidth = 1.4;
    for (let y = 0; y <= RH; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); const o = (y / 32) % 2 ? 0 : 32; g.beginPath(); g.moveTo(o, y); g.lineTo(o, y + 32); g.stroke(); }
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? 'rgba(120,80,40,.18)' : 'rgba(255,240,200,.18)'; g.beginPath(); g.ellipse(hrand(v * 19 + i) * CW, hrand(v * 23 + i) * RH, 6 + hrand(i + v) * 8, 3 + hrand(i * 3 + v) * 4, 0, 0, 7); g.fill(); }
    if (v === 1) { g.beginPath(); g.moveTo(16, 96); g.lineTo(16, 56); g.quadraticCurveTo(32, 34, 48, 56); g.lineTo(48, 96); g.closePath(); fillInk(g, '#5a4028', 2); g.beginPath(); g.ellipse(32, 92, 9, 3, 0, 0, 7); fillInk(g, '#a85a3a', 1.4); }
    if (v === 2) { g.beginPath(); g.moveTo(10, 110); g.lineTo(10, 46); g.quadraticCurveTo(12, 26, 32, 16); g.quadraticCurveTo(52, 26, 54, 46); g.lineTo(54, 110); g.closePath(); fillInk(g, '#3a2a1e', 2); g.strokeStyle = 'rgba(200,160,110,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(12, 56 + i * 14); g.lineTo(52, 56 + i * 14); g.stroke(); } }
    if (v === 3) { g.fillStyle = shade(STONE, -0.12); for (let i = 0; i < 6; i++) { g.fillRect(i * 11, RH - (i + 1) * 20, CW - i * 11, 6); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 1.2; g.strokeRect(i * 11, RH - (i + 1) * 20, CW - i * 11, 6); } }
    if (v === 4) { g.beginPath(); g.rect(22, 0, 20, RH); fillInk(g, shade(STONE, 0.08), 1.6); g.beginPath(); g.moveTo(14, 14); g.lineTo(50, 14); g.lineTo(42, 26); g.lineTo(22, 26); g.closePath(); fillInk(g, shade(STONE, -0.05), 1.4); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(32, 46 + i * 20, 4, 0, 7); ink(g, 1); } }
  }, 0.8);
}
function wallStamp(v) { // the near walls: big dressed blocks, darker, inked
  return stamp('wall:' + v, CW, RH, g => {
    g.fillStyle = STONE_D; g.fillRect(0, 0, CW, RH);
    g.strokeStyle = INKC; g.lineWidth = 2;
    for (let y = 0; y < RH; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); const o = ((y / 42) | 0) % 2 ? 20 : 44; g.beginPath(); g.moveTo(o, y); g.lineTo(o, y + 42); g.stroke(); }
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,230,180,.12)'; g.beginPath(); g.ellipse(hrand(v * 7 + i) * CW, hrand(v * 11 + i) * RH, 10, 4, 0.3, 0, 7); g.fill(); }
  }, 0.9);
}
function slabStamp(kind, v) { // a floor slab with a carved band; cracked when loose, slotted under spears
  return stamp('slab:' + kind + v, CW, 22, g => {
    g.beginPath(); g.rect(0, 0, CW, 20); g.fillStyle = shade(STONE, 0.06); g.fill();
    g.fillStyle = shade(STONE, 0.22); g.fillRect(0, 0, CW, 5);
    g.strokeStyle = INKC; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(CW, 1); g.moveTo(0, 19); g.lineTo(CW, 19); g.stroke();
    g.strokeStyle = 'rgba(110,70,30,.6)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(4 + i * 16, 12); g.lineTo(10 + i * 16, 8); g.lineTo(16 + i * 16, 12); g.lineTo(10 + i * 16, 16); g.closePath(); g.stroke(); }
    if (kind === 'L') { g.strokeStyle = INKC; g.lineWidth = 1.6; g.beginPath(); g.moveTo(18, 1); g.lineTo(26, 9); g.lineTo(22, 19); g.moveTo(26, 9); g.lineTo(40, 6); g.lineTo(48, 19); g.stroke(); }
    if (kind === 'x') { g.fillStyle = INKC; for (let i = 0; i < 3; i++) g.fillRect(12 + i * 18, 1, 6, 4); }
  }, 0.8);
}
function drawSpears(g, x, y, up) { // three iron bhala heads rising out of the floor slots
  if (up <= 0) return;
  for (let i = 0; i < 3; i++) {
    const sx = x - 17 + i * 18 + 3, h = 46 * up;
    limb(g, [sx, y, sx, y - h + 10], 2.2, '#6a5a4a');
    g.beginPath(); g.moveTo(sx - 4, y - h + 12); g.lineTo(sx, y - h); g.lineTo(sx + 4, y - h + 12); g.closePath(); fillInk(g, '#cfd6e0', 1.4);
  }
}
function drawBlade(g, x, top, a) { // a pendulum blade on an iron rod, swinging from the ceiling
  g.save(); g.translate(x, top); g.rotate(-a);
  g.beginPath(); g.arc(0, 0, 5, 0, 7); fillInk(g, '#5a4a3a', 1.6);
  limb(g, [0, 0, 0, 84], 3, '#4a4a52');
  g.beginPath(); g.moveTo(-26, 82); g.quadraticCurveTo(0, 112, 26, 82); g.quadraticCurveTo(0, 96, -26, 82); g.closePath(); fillInk(g, '#d8dee6', 1.8);
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-20, 88); g.quadraticCurveTo(0, 106, 20, 88); g.stroke();
  g.restore();
}
function drawGate(g, x, y, lift) { // an iron jaali gate that slides up into the stone
  const h = 112, top = y - h - lift * (h - 10);
  g.save(); g.beginPath(); g.rect(x - 14, y - RH + 18, 28, RH - 18); g.clip();
  g.strokeStyle = INKC; g.lineWidth = 4; g.beginPath(); for (let i = -1; i <= 1; i++) { g.moveTo(x + i * 9, top); g.lineTo(x + i * 9, top + h); } g.stroke();
  g.strokeStyle = '#5a5a66'; g.lineWidth = 2.4; g.stroke();
  g.strokeStyle = '#5a5a66'; g.lineWidth = 2; for (let j = 0; j < 7; j++) { g.beginPath(); g.moveTo(x - 10, top + 8 + j * 16); g.lineTo(x + 10, top + 16 + j * 16); g.moveTo(x + 10, top + 8 + j * 16); g.lineTo(x - 10, top + 16 + j * 16); g.stroke(); }
  for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x - 9, top + h - 2); g.lineTo(x - 9, top + h + 6 - j); ink(g, 2); }
  g.restore();
}
function drawLever(g, x, y, on) {
  g.beginPath(); g.rect(x - 12, y - 10, 24, 10); fillInk(g, '#6a5a4a', 2);
  g.save(); g.translate(x, y - 8); g.rotate(on > 0 ? 0.7 : -0.7); limb(g, [0, 0, 0, -34], 4, '#8a5a2a'); g.beginPath(); g.arc(0, -36, 5.5, 0, 7); fillInk(g, '#c0392b', 1.6); g.restore();
}
function drawSpout(g, x, y, dir) { // a makara head carved in the wall, a dart slot in its mouth
  g.save(); g.translate(x, y); g.scale(dir, 1);
  g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(18, -22, 22, -8); g.lineTo(26, -6); g.lineTo(22, 0); g.quadraticCurveTo(18, 12, 0, 14); g.closePath(); fillInk(g, '#a8844e', 2);
  g.beginPath(); g.moveTo(4, -14); g.quadraticCurveTo(-6, -26, 2, -30); ink(g, 2);
  g.fillStyle = INKC; g.beginPath(); g.arc(12, -10, 2.2, 0, 7); g.fill(); g.fillRect(16, -3, 10, 4);
  g.restore();
}
function drawExit(g, x, y, t, open) { // the stair out: an arch full of daylight
  const gr = g.createLinearGradient(0, y - 120, 0, y); gr.addColorStop(0, '#fff4d0'); gr.addColorStop(1, open ? '#ffd890' : '#8a7a6a');
  g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x - 26, y - 76); g.quadraticCurveTo(x - 24, y - 108, x, y - 118); g.quadraticCurveTo(x + 24, y - 108, x + 26, y - 76); g.lineTo(x + 26, y); g.closePath(); g.fillStyle = gr; g.fill(); ink(g, 3);
  g.strokeStyle = 'rgba(120,90,50,.6)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x - 24 + i * 3, y - 8 - i * 14); g.lineTo(x + 24 - i * 3, y - 8 - i * 14); g.stroke(); }
  if (!open) { g.beginPath(); g.arc(x, y - 52, 8, 0, 7); fillInk(g, '#5a4a3a', 2); g.fillStyle = INKC; g.fillRect(x - 2, y - 54, 4, 10); }
}
