// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is seeking hiders who can race you to base, and hiding then sneaking to base for dhappa, fun for a ten-minute session?
// Date: 2026-12-14
// The painted look: a pichwai temple cloth (flat rich colour, dark ink outline, gold accents).
// Every figure and prop is drawn here in code. Looks use hrand(), never the gameplay rng().
'use strict';

const INKC = '#2b1810';
const GOLDC = '#e8b23a';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LITE = (() => { const q = new URLSearchParams(location.search).get('lite'); if (q === '1') return true; if (q === '0') return false;
  return (matchMedia('(pointer: coarse)').matches && (navigator.hardwareConcurrency || 4) <= 4) || (navigator.deviceMemory || 8) <= 2; })();

function hrand(n) { let t = (n | 0) * 0x9E3779B1 + 0x7F4A7C15; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shade(hex, k) { // k < 0 darker, > 0 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

// ---- Stamp cache: each prop painted once into its own canvas -------------------------------
const STAMPS = new Map();
const SR = LITE ? 1.4 : 2.2; // stamp pixels per world unit
function stamp(key, w, h, fn) { // anchor: bottom centre, 6 units above the canvas foot
  let s = STAMPS.get(key); if (s) return s;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * SR); c.height = Math.ceil(h * SR);
  const g = c.getContext('2d'); g.scale(SR, SR); g.translate(w / 2, h - 6); g.lineJoin = 'round'; g.lineCap = 'round';
  fn(g, w, h); s = { c, w, h }; STAMPS.set(key, s); return s;
}
function putStamp(g, s, x, y, skew = 0, alpha = 1) {
  g.save(); g.translate(x, y); if (skew) g.transform(1, 0, skew, 1, 0, 0); if (alpha < 1) g.globalAlpha = alpha;
  g.drawImage(s.c, -s.w / 2, -(s.h - 6), s.w, s.h); g.restore();
}

// ---- Painting helpers -----------------------------------------------------------------------
function lobes(g, list, fill, line = 2.4) { // overlapping round leaf masses with one outer ink line
  g.lineWidth = line * 2; g.strokeStyle = INKC;
  for (const [x, y, r] of list) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
  for (const [x, y, r, c] of list) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c || fill; g.fill(); }
}
function leafDabs(g, list, col, seed, n) { // little painted leaves on a canopy
  g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const [x, y, r] = list[(hrand(seed + i) * list.length) | 0];
    const a = hrand(seed + i * 7) * 6.28, d = hrand(seed + i * 13) * r * 0.85;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, rot = hrand(seed + i * 3) * 3;
    g.save(); g.translate(px, py); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, 4.2, 1.8, 0, 0, 7); g.fill(); g.restore();
  }
}
function shadowAt(g, x, y, rx, ry, a = 0.22) { g.fillStyle = `rgba(30,20,10,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
function inked(g, w = 2) { g.lineWidth = w; g.strokeStyle = INKC; g.stroke(); }
function flower(g, x, y, r, petal, heart = '#ffd34d') {
  g.fillStyle = petal; for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.32, a, 0, 7); g.fill(); }
  g.fillStyle = heart; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill();
}
function lotus(g, x, y, s, col = '#f27aa0') {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const [a, l] of [[-1.1, 9], [1.1, 9], [-0.5, 11], [0.5, 11], [0, 12]]) {
    g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4.5, -l * 0.55, 0, -l); g.quadraticCurveTo(4.5, -l * 0.55, 0, 0);
    g.fillStyle = a === 0 ? shade(col, 0.25) : col; g.fill(); g.lineWidth = 0.9; g.strokeStyle = shade(col, -0.45); g.stroke(); g.restore();
  }
  g.restore();
}
function kadambaBall(g, x, y, r) { // the kadamba's round saffron blossom, with its fuzz of styles
  g.fillStyle = '#f39a1e'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = '#ffd86a'; g.lineWidth = 0.9;
  for (let i = 0; i < 9; i++) { const a = i * 0.698; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); g.lineTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25); g.stroke(); }
  g.lineWidth = 1; g.strokeStyle = '#9a4a0c'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
}
function peacockEye(g, x, y, s) {
  g.fillStyle = '#1c8a6e'; g.beginPath(); g.ellipse(x, y, 5 * s, 7.5 * s, 0, 0, 7); g.fill();
  g.fillStyle = '#e8c23a'; g.beginPath(); g.ellipse(x, y + s, 3.4 * s, 4.6 * s, 0, 0, 7); g.fill();
  g.fillStyle = '#1f4fa8'; g.beginPath(); g.ellipse(x, y + 1.6 * s, 2 * s, 2.6 * s, 0, 0, 7); g.fill();
}

// ---- Props (hiding places and scenery) --------------------------------------------------------
// Each kind: size, how it paints, whether it is solid (blocks walking and sight) and its hiding name.
const PROPS = {
  bush: { w: 110, h: 86, solid: 0, hide: 'bush', paint(g, v) {
    shadowAt(g, 0, 0, 44, 11);
    const L = [[-26, -22, 20], [0, -34, 25], [24, -22, 20], [-12, -14, 18], [14, -12, 18]];
    lobes(g, L, ['#3f8a3a', '#3a7d36', '#4a9440'][v % 3]);
    g.fillStyle = 'rgba(20,50,20,.28)'; g.beginPath(); g.ellipse(0, -8, 38, 9, 0, 0, 7); g.fill();
    leafDabs(g, L, '#6fb34e', 11 + v, 26); leafDabs(g, L, '#2f6a2c', 37 + v, 14);
    const fc = ['#f27aa0', '#ffffff', '#f6c13a'][v % 3];
    for (let i = 0; i < 6; i++) { const [x, y, r] = L[i % 5]; flower(g, x + (hrand(v * 9 + i) - 0.5) * r, y + (hrand(v * 5 + i) - 0.5) * r, 3.6, fc); }
  } },
  haystack: { w: 104, h: 96, solid: 0, hide: 'haystack', paint(g, v) {
    shadowAt(g, 0, 0, 44, 11);
    g.beginPath(); g.moveTo(-42, 0); g.quadraticCurveTo(-46, -46, -8, -78); g.quadraticCurveTo(0, -86, 8, -78); g.quadraticCurveTo(46, -46, 42, 0); g.closePath();
    g.fillStyle = '#e0b04a'; g.fill(); inked(g, 2.4);
    g.strokeStyle = '#b5822a'; g.lineWidth = 1.3;
    for (let i = 0; i < 26; i++) { const x = (hrand(v * 31 + i) - 0.5) * 70, y = -6 - hrand(v * 17 + i) * 64; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hrand(i) - 0.5) * 10, y + 12); g.stroke(); }
    g.strokeStyle = '#f6d27a'; for (let i = 0; i < 12; i++) { const x = (hrand(v * 7 + i) - 0.5) * 60, y = -12 - hrand(v * 3 + i) * 56; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 9); g.stroke(); }
    g.strokeStyle = '#7a4a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-36, -30); g.quadraticCurveTo(0, -22, 36, -30); g.stroke();
  } },
  reeds: { w: 96, h: 120, solid: 0, hide: 'reeds', paint(g, v) {
    shadowAt(g, 0, 0, 36, 9);
    for (let i = 0; i < 18; i++) {
      const x = (hrand(v * 13 + i) - 0.5) * 66, hgt = 60 + hrand(v * 7 + i) * 46, bend = (hrand(v + i * 3) - 0.5) * 22;
      g.beginPath(); g.moveTo(x - 2, 0); g.quadraticCurveTo(x + bend * 0.4, -hgt * 0.6, x + bend, -hgt); g.quadraticCurveTo(x + bend * 0.4 + 2, -hgt * 0.6, x + 3, 0);
      g.fillStyle = i % 3 ? '#5f9a3e' : '#7db24a'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#2a4a1a'; g.stroke();
      if (i % 4 === 0) { g.fillStyle = '#6b3a1a'; g.beginPath(); g.ellipse(x + bend * 0.9, -hgt * 0.92, 3, 8, bend * 0.02, 0, 7); g.fill(); }
    }
  } },
  boat: { w: 150, h: 70, solid: 0, hide: 'boat', paint(g) {
    shadowAt(g, 0, 0, 64, 10);
    g.beginPath(); g.moveTo(-68, -26); g.quadraticCurveTo(-60, 2, -20, 2); g.lineTo(24, 2); g.quadraticCurveTo(62, 2, 70, -28); g.quadraticCurveTo(0, -18, -68, -26);
    g.fillStyle = '#8a5530'; g.fill(); inked(g, 2.4);
    g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(-60, -20); g.quadraticCurveTo(0, -12, 62, -22); g.lineTo(62, -16); g.quadraticCurveTo(0, -6, -58, -14); g.fill();
    g.strokeStyle = '#5a3418'; g.lineWidth = 1.2; for (let x = -44; x <= 44; x += 22) { g.beginPath(); g.moveTo(x, -16); g.lineTo(x, 0); g.stroke(); }
    g.strokeStyle = '#6b4020'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -18); g.lineTo(40, -50); g.stroke(); // oar
    g.fillStyle = '#6b4020'; g.beginPath(); g.ellipse(44, -53, 5, 9, 1, 0, 7); g.fill();
  } },
  matkas: { w: 92, h: 88, solid: 0, hide: 'pots', paint(g, v) {
    shadowAt(g, 0, 0, 38, 9);
    const pot = (x, y, r, c) => {
      g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, 7); g.fillStyle = c; g.fill(); inked(g, 2);
      g.fillStyle = shade(c, -0.25); g.beginPath(); g.ellipse(x, y - r * 0.85, r * 0.42, r * 0.16, 0, 0, 7); g.fill(); inked(g, 1.4);
      g.strokeStyle = '#f4e2c0'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, r * 0.7, 0.3, 2.8); g.stroke();
      g.fillStyle = '#f4e2c0'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - r * 0.5 + i * r * 0.25, y - r * 0.1, 1.4, 0, 7); g.fill(); }
    };
    pot(-20, -18, 18, '#b5562a'); pot(20, -18, 18, '#a44a24'); pot(0, -48, 17, v % 2 ? '#c0622e' : '#9a4422');
  } },
  cart: { w: 150, h: 100, solid: 0, hide: 'cart', paint(g) {
    shadowAt(g, 0, 0, 62, 11);
    g.fillStyle = '#9a6234'; g.beginPath(); g.moveTo(-56, -44); g.lineTo(46, -44); g.lineTo(52, -30); g.lineTo(-50, -30); g.closePath(); g.fill(); inked(g, 2);
    g.strokeStyle = '#6b3a18'; g.lineWidth = 4; g.beginPath(); g.moveTo(46, -38); g.lineTo(76, -20); g.stroke(); // yoke pole
    g.fillStyle = '#f0c860'; g.beginPath(); g.moveTo(-50, -44); g.quadraticCurveTo(-4, -78, 42, -44); g.fill(); inked(g, 2); // straw load
    g.strokeStyle = '#c4902e'; g.lineWidth = 1.2; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(-40 + i * 8, -46); g.lineTo(-38 + i * 8, -58 - (i % 3) * 4); g.stroke(); }
    for (const x of [-30, 26]) { // big spoked wheels
      g.beginPath(); g.arc(x, -22, 22, 0, 7); g.fillStyle = '#7a4a22'; g.fill(); inked(g, 2.2);
      g.beginPath(); g.arc(x, -22, 16, 0, 7); g.fillStyle = '#c9a46a'; g.fill();
      g.strokeStyle = '#5a3418'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(x, -22); g.lineTo(x + Math.cos(a) * 16, -22 + Math.sin(a) * 16); g.stroke(); }
      g.fillStyle = '#3a2210'; g.beginPath(); g.arc(x, -22, 3.5, 0, 7); g.fill();
    }
  } },
  rock: { w: 140, h: 100, solid: 0, hide: 'rocks', paint(g, v) {
    shadowAt(g, 0, 0, 58, 11);
    const r = (pts, c) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); inked(g, 2.4); };
    r([[-60, 0], [-58, -38], [-34, -66], [-4, -70], [12, -48], [14, 0]], '#9c8466');
    r([[0, 0], [6, -40], [30, -58], [56, -44], [62, 0]], v % 2 ? '#8a7258' : '#a58a6a');
    g.strokeStyle = 'rgba(60,40,20,.4)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(-40, -50); g.lineTo(-30, -24); g.moveTo(30, -46); g.lineTo(38, -20); g.stroke();
    g.fillStyle = '#5d8f3e'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(-50 + i * 24, -2, 7, 3, 0, 0, 7); g.fill(); }
  } },
  chhatri: { w: 130, h: 170, solid: 0, hide: 'chhatri', paint(g) {
    shadowAt(g, 0, 0, 56, 12);
    g.fillStyle = '#e7d3ac'; g.fillRect(-56, -12, 112, 12); g.strokeStyle = INKC; g.lineWidth = 2; g.strokeRect(-56, -12, 112, 12);
    for (const x of [-44, 44]) { g.fillStyle = '#f1e4c6'; g.fillRect(x - 6, -100, 12, 88); g.strokeRect(x - 6, -100, 12, 88); g.fillStyle = '#c0392b'; g.fillRect(x - 6, -60, 12, 5); }
    g.beginPath(); g.moveTo(-62, -100); g.lineTo(62, -100); g.quadraticCurveTo(46, -150, 0, -158); g.quadraticCurveTo(-46, -150, -62, -100);
    g.fillStyle = '#e8c27a'; g.fill(); inked(g, 2.2);
    g.fillStyle = GOLDC; g.beginPath(); g.moveTo(-4, -158); g.lineTo(0, -168); g.lineTo(4, -158); g.fill();
    g.strokeStyle = '#c0392b'; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, -104); g.lineTo(60, -104); g.stroke();
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#f27aa0' : '#f6c13a'; g.beginPath(); g.arc(-48 + i * 16, -96, 3.4, 0, 7); g.fill(); } // marigold toran
  } },
  kadamba: { w: 230, h: 260, solid: 1, r: 20, hide: 'tree', paint(g, v) {
    shadowAt(g, 0, 0, 70, 16, 0.2);
    g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-10, -60, -18, -120); g.lineTo(18, -120); g.quadraticCurveTo(10, -60, 16, 0); g.closePath();
    g.fillStyle = '#7a4e2c'; g.fill(); inked(g, 2.4);
    g.strokeStyle = '#5a361c'; g.lineWidth = 1.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-8 + i * 4, -10); g.quadraticCurveTo(-6 + i * 4, -60, -10 + i * 5, -110); g.stroke(); }
    const L = [[-62, -146, 44], [0, -176, 56], [62, -146, 44], [-30, -122, 40], [34, -120, 40], [0, -136, 46]];
    lobes(g, L, '#2f7a3a'); leafDabs(g, L, '#4f9a48', 91 + v, 70); leafDabs(g, L, '#1f5a2a', 51 + v, 30);
    for (let i = 0; i < 22; i++) { const [x, y, r] = L[i % L.length]; kadambaBall(g, x + (hrand(v * 41 + i) - 0.5) * r * 1.4, y + (hrand(v * 23 + i) - 0.5) * r * 1.3, 5.2); }
  } },
  mango: { w: 210, h: 230, solid: 1, r: 18, paint(g, v) {
    shadowAt(g, 0, 0, 64, 15, 0.2);
    g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-6, -50, -14, -100); g.lineTo(14, -100); g.quadraticCurveTo(6, -50, 12, 0); g.closePath(); g.fillStyle = '#6b4426'; g.fill(); inked(g, 2.4);
    const L = [[-50, -130, 46], [10, -160, 52], [58, -126, 42], [0, -118, 44]];
    lobes(g, L, '#3c7a2e'); leafDabs(g, L, '#5fa040', 13 + v, 60);
    for (let i = 0; i < 9; i++) { const [x, y, r] = L[i % 4]; const px = x + (hrand(v + i * 9) - 0.5) * r, py = y + (hrand(v * 3 + i) - 0.5) * r;
      g.fillStyle = '#f2b51e'; g.beginPath(); g.ellipse(px, py, 4.4, 6, 0.4, 0, 7); g.fill(); g.lineWidth = 0.8; g.strokeStyle = '#8a5a10'; g.stroke(); }
  } },
  house: { w: 230, h: 190, solid: 1, rw: 98, rh: 40, paint(g, v) {
    shadowAt(g, 0, 0, 104, 14, 0.25);
    const wall = ['#e9c98e', '#d9a873', '#ecd2a2'][v % 3];
    g.fillStyle = wall; g.fillRect(-92, -96, 184, 96); g.lineWidth = 2.4; g.strokeStyle = INKC; g.strokeRect(-92, -96, 184, 96);
    g.fillStyle = '#b5562a'; g.fillRect(-92, -14, 184, 14); // red-earth plinth band
    g.fillStyle = '#5a3418'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-18, -54); g.quadraticCurveTo(0, -70, 18, -54); g.lineTo(18, 0); g.fill(); inked(g, 2);
    g.fillStyle = '#f6efe0'; for (const x of [-62, 46]) { g.fillRect(x, -70, 18, 20); g.strokeRect(x, -70, 18, 20); }
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; // white mandana dots and lines
    g.beginPath(); g.moveTo(-90, -24); g.lineTo(90, -24); g.stroke();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(-86 + i * 10, -30, 1.6, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(-112, -92); g.lineTo(0, -168); g.lineTo(112, -92); g.quadraticCurveTo(0, -84, -112, -92); // thatch
    g.fillStyle = '#c99a4a'; g.fill(); inked(g, 2.4);
    g.strokeStyle = '#9a6c2a'; g.lineWidth = 1.3; for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(i * 10, -90); g.lineTo(i * 4, -150 + Math.abs(i) * 3.5); g.stroke(); }
    g.fillStyle = '#f39a1e'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-28 + i * 7, -62 + Math.sin(i) * 1.5, 2.6, 0, 7); g.fill(); } // marigold toran
  } },
  tulsi: { w: 60, h: 86, solid: 1, r: 18, paint(g) {
    shadowAt(g, 0, 0, 22, 6);
    g.fillStyle = '#e7d3ac'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-14, -34); g.lineTo(14, -34); g.lineTo(18, 0); g.closePath(); g.fill(); inked(g, 2);
    g.fillStyle = '#c0392b'; g.fillRect(-15, -26, 30, 4);
    const L = [[-8, -46, 10], [6, -52, 11], [0, -62, 9]]; lobes(g, L, '#3f8a3a', 1.6); leafDabs(g, L, '#6fb34e', 5, 16);
    g.fillStyle = '#8a3aa0'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-6 + i * 4, -66 - (i % 2) * 4, 1.6, 4, 0, 0, 7); g.fill(); }
  } },
  jhula: { w: 120, h: 150, solid: 0, paint(g) {
    for (const x of [-48, 48]) { g.fillStyle = '#7a4e2c'; g.fillRect(x - 4, -140, 8, 140); g.strokeStyle = INKC; g.lineWidth = 2; g.strokeRect(x - 4, -140, 8, 140); }
    g.fillStyle = '#7a4e2c'; g.fillRect(-56, -146, 112, 8); g.strokeRect(-56, -146, 112, 8);
    g.strokeStyle = '#d8b36a'; g.lineWidth = 2; for (const x of [-26, 26]) { g.beginPath(); g.moveTo(x, -138); g.lineTo(x, -44); g.stroke(); }
    g.fillStyle = '#c0392b'; g.fillRect(-32, -46, 64, 8); g.strokeStyle = INKC; g.strokeRect(-32, -46, 64, 8);
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#f27aa0' : '#f6c13a'; g.beginPath(); g.arc(-26, -130 + i * 9, 2.6, 0, 7); g.arc(26, -130 + i * 9, 2.6, 0, 7); g.fill(); }
  } },
  lamp: { w: 40, h: 80, solid: 0, paint(g) {
    shadowAt(g, 0, 0, 12, 4);
    g.fillStyle = '#b5862a'; g.fillRect(-3, -60, 6, 60); g.strokeStyle = INKC; g.lineWidth = 1.4; g.strokeRect(-3, -60, 6, 60);
    g.beginPath(); g.ellipse(0, -62, 12, 4, 0, 0, 7); g.fillStyle = '#d9a040'; g.fill(); inked(g, 1.4);
    g.beginPath(); g.moveTo(0, -78); g.quadraticCurveTo(5, -68, 0, -64); g.quadraticCurveTo(-5, -68, 0, -78); g.fillStyle = '#ffd34d'; g.fill();
  } },
};

// Animals: a cow (scenery that wanders) and the decoys that rustle without a payal.
function drawCow(g, x, y, t, face, v) {
  g.save(); g.translate(x, y); g.scale(face, 1);
  shadowAt(g, 0, 0, 40, 9);
  const step = Math.sin(t * 6) * 2;
  g.strokeStyle = INKC; g.lineWidth = 2;
  for (const [lx, o] of [[-24, step], [-14, -step], [16, step], [26, -step]]) { g.fillStyle = '#efe6d6'; g.fillRect(lx - 3, -26, 6, 24 + o * 0.2); g.strokeRect(lx - 3, -26, 6, 24 + o * 0.2); g.fillStyle = '#3a2a20'; g.fillRect(lx - 3, -4, 6, 4); }
  g.beginPath(); g.ellipse(0, -36, 36, 17, 0, 0, 7); g.fillStyle = '#f6efe2'; g.fill(); inked(g, 2.2);
  g.fillStyle = ['#8a5a3a', '#3a2a20', '#c47a3a'][v % 3]; g.beginPath(); g.ellipse(-8, -40, 9, 7, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(14, -34, 6, 5, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(26, -48); g.quadraticCurveTo(34, -58, 30, -46); g.fillStyle = '#f6efe2'; g.fill(); inked(g, 1.6); // hump
  g.beginPath(); g.ellipse(42, -44, 10, 13, -0.3, 0, 7); g.fillStyle = '#f6efe2'; g.fill(); inked(g, 2);
  g.strokeStyle = '#c0392b'; g.lineWidth = 3; g.beginPath(); g.moveTo(37, -56); g.quadraticCurveTo(30, -70, 36, -74); g.moveTo(47, -56); g.quadraticCurveTo(54, -70, 48, -74); g.stroke(); // painted horns
  g.fillStyle = INKC; g.beginPath(); g.arc(45, -46, 1.8, 0, 7); g.fill();
  g.fillStyle = GOLDC; g.beginPath(); g.arc(36, -34, 3, 0, 7); g.fill(); // bell
  g.strokeStyle = INKC; g.lineWidth = 2; g.beginPath(); g.moveTo(-36, -38); g.quadraticCurveTo(-44, -24 + Math.sin(t * 3) * 3, -40, -14); g.stroke();
  g.restore();
}
function drawPeacock(g, x, y, t, face, fan) {
  g.save(); g.translate(x, y); g.scale(face, 1);
  shadowAt(g, 0, 0, 16, 5);
  if (fan > 0) { // the tail opened in a fan
    g.save(); g.translate(-6, -18); g.globalAlpha = fan;
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.27; g.save(); g.rotate(a + 1.57); g.fillStyle = '#2a7a4a'; g.beginPath(); g.ellipse(0, -26, 7, 26, 0, 0, 7); g.fill(); peacockEye(g, 0, -44, 0.9); g.restore(); }
    g.restore();
  } else {
    g.fillStyle = '#2a7a4a'; g.beginPath(); g.moveTo(-6, -14); g.quadraticCurveTo(-40, -8, -52, -2); g.quadraticCurveTo(-30, -2, -4, -6); g.fill(); inked(g, 1.4);
    peacockEye(g, -40, -6, 0.6);
  }
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -8); g.lineTo(-4, 0); g.moveTo(4, -8); g.lineTo(5, 0); g.stroke();
  g.beginPath(); g.ellipse(0, -16, 9, 8, 0, 0, 7); g.fillStyle = '#1f4fa8'; g.fill(); inked(g, 1.6);
  g.beginPath(); g.moveTo(4, -20); g.quadraticCurveTo(10, -34, 8, -38); g.lineTo(12, -38); g.quadraticCurveTo(12, -30, 8, -18); g.fillStyle = '#1f4fa8'; g.fill(); inked(g, 1.4);
  g.fillStyle = '#e8c23a'; g.beginPath(); g.moveTo(12, -38); g.lineTo(17, -36); g.lineTo(12, -35); g.fill();
  g.strokeStyle = '#1f4fa8'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(9, -39); g.lineTo(6 + i * 3, -46); g.stroke(); }
  g.restore();
}
function drawParrot(g, x, y, face) {
  g.save(); g.translate(x, y); g.scale(face, 1);
  g.beginPath(); g.ellipse(0, -8, 6, 9, 0.3, 0, 7); g.fillStyle = '#3fae3a'; g.fill(); inked(g, 1.4);
  g.beginPath(); g.moveTo(-3, 0); g.lineTo(-10, 12); g.lineTo(-1, 2); g.fillStyle = '#2f8a2a'; g.fill();
  g.beginPath(); g.arc(4, -16, 5, 0, 7); g.fillStyle = '#3fae3a'; g.fill(); inked(g, 1.2);
  g.fillStyle = '#e0302a'; g.beginPath(); g.moveTo(8, -17); g.quadraticCurveTo(13, -15, 9, -11); g.fill();
  g.fillStyle = INKC; g.beginPath(); g.arc(5, -17, 1, 0, 7); g.fill();
  g.restore();
}

// ---- People ---------------------------------------------------------------------------------
// One build per person: skin, clothes, hair and the thing each carries, so every silhouette differs.
const PEOPLE = {
  krishna:  { name: 'Krishna', skin: '#3f6fc4', dress: '#f2b51e', top: '#f2b51e', drape: '#e2683a', hair: '#1a1020', kind: 'boy' },
  radha:    { name: 'Radha', skin: '#f3c9a0', dress: '#d8264f', top: '#b81c40', drape: '#ff8fb1', hair: '#2a1410', kind: 'radha' },
  lalita:   { name: 'Lalita', skin: '#e9b98e', dress: '#ff7a1a', top: '#1f8f8a', drape: '#1f8f8a', hair: '#24140c', kind: 'bun', item: 'lotus' },
  vishakha: { name: 'Vishakha', skin: '#d9a57a', dress: '#2f9e4b', top: '#f4d34a', drape: '#f4d34a', hair: '#1e120a', kind: 'plaits', item: 'parrot' },
  chitra:   { name: 'Chitra', skin: '#f0c49c', dress: '#7b3fb0', top: '#f7a8c9', drape: '#f7a8c9', hair: '#2a160c', kind: 'short', item: 'matka', scale: 0.9 },
  champaka: { name: 'Champakalata', skin: '#e7b48a', dress: '#f6c518', top: '#e8457a', drape: '#e8457a', hair: '#22120a', kind: 'flowers', item: 'garland' },
  ranga:    { name: 'Rangadevi', skin: '#d79f72', dress: '#b3122e', top: '#ffb347', drape: '#ffb347', hair: '#1a0e08', kind: 'wide', item: 'dholak' },
  sudevi:   { name: 'Sudevi', skin: '#f2c7a5', dress: '#4aa3df', top: '#fff0c2', drape: '#fff0c2', hair: '#2a160c', kind: 'loose', item: 'pankha' },
  tunga:    { name: 'Tungavidya', skin: '#e3ae84', dress: '#f4eee0', top: '#d4a017', drape: '#d4a017', hair: '#1e120a', kind: 'tall', item: 'veena', scale: 1.06 },
  indu:     { name: 'Indulekha', skin: '#e8b690', dress: '#33358f', top: '#9fd3ff', drape: '#9fd3ff', hair: '#1a0e08', kind: 'moon', item: 'diya' },
};
const SAKHI_IDS = ['lalita', 'vishakha', 'chitra', 'champaka', 'ranga', 'sudevi', 'tunga', 'indu'];

// pose: stand | walk | run | cover (hands over eyes) | giggle | flute | sit | peek
function drawPerson(g, id, x, y, t, o = {}) {
  const P = PEOPLE[id], face = o.face || 1, pose = o.pose || 'stand', sc = (P.scale || 1) * (o.scale || 1);
  const moving = pose === 'walk' || pose === 'run', ph = o.phase || 0;
  const bob = moving ? Math.abs(Math.sin(ph)) * (pose === 'run' ? 3 : 1.6) : (pose === 'giggle' ? Math.abs(Math.sin(t * 14)) * 2.5 : Math.sin(t * 2) * 0.5);
  g.save(); g.translate(x, y); g.scale(sc * face, sc);
  if (o.alpha != null) g.globalAlpha = o.alpha;
  if (!o.noShadow) shadowAt(g, 0, 0, 15, 5, 0.28);
  if (pose === 'sit') { g.translate(0, 12); }
  g.translate(0, -bob);
  const boy = P.kind === 'boy';
  // feet
  const sw = moving ? Math.sin(ph) * (pose === 'run' ? 7 : 4.5) : 0;
  g.fillStyle = boy ? P.skin : shade(P.skin, -0.1); g.strokeStyle = INKC; g.lineWidth = 1.4;
  if (pose !== 'sit') for (const [fx, o2] of [[-5, sw], [5, -sw]]) { g.beginPath(); g.ellipse(fx + o2 * 0.6, -2 + Math.min(0, o2) * 0.3, 4.4, 2.6, 0, 0, 7); g.fill(); g.stroke(); }
  if (boy) { // blue legs under a short yellow dhoti
    g.fillStyle = P.skin; g.fillRect(-7 + sw * 0.3, -16, 5, 14); g.fillRect(2 - sw * 0.3, -16, 5, 14);
    g.beginPath(); g.moveTo(-11, -30); g.lineTo(11, -30); g.lineTo(12, -14); g.quadraticCurveTo(0, -10, -12, -14); g.closePath(); g.fillStyle = P.dress; g.fill(); inked(g, 1.8);
    g.strokeStyle = '#c0392b'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, -15); g.quadraticCurveTo(0, -11, 12, -15); g.stroke();
    g.fillStyle = '#e2683a'; g.beginPath(); g.moveTo(-2, -30); g.lineTo(2, -30); g.lineTo(4, -12); g.lineTo(-4, -12); g.fill(); // sash end
  } else { // a flared lehenga with a gold border
    const flare = P.kind === 'wide' ? 20 : P.kind === 'short' ? 14 : 16, sway = moving ? Math.sin(ph) * 2 : Math.sin(t * 1.7) * 0.6;
    g.beginPath(); g.moveTo(-8, -30); g.lineTo(8, -30); g.quadraticCurveTo(flare - 2, -12, flare + sway, -3); g.quadraticCurveTo(0, 1, -flare + sway, -3); g.quadraticCurveTo(-flare + 2, -12, -8, -30);
    g.fillStyle = P.dress; g.fill(); inked(g, 1.8);
    g.fillStyle = GOLDC; g.beginPath(); g.moveTo(-flare + sway, -3); g.quadraticCurveTo(0, 1, flare + sway, -3); g.lineTo(flare - 1 + sway, -7); g.quadraticCurveTo(0, -3, -flare + 1 + sway, -7); g.fill();
    g.fillStyle = shade(P.dress, -0.25); for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * 5 + sway * 0.5, -14, 1.3, 0, 7); g.fill(); }
  }
  // torso
  g.beginPath(); g.moveTo(-8, -31); g.lineTo(-9, -44); g.quadraticCurveTo(0, -48, 9, -44); g.lineTo(8, -31); g.closePath();
  g.fillStyle = boy ? P.skin : P.top; g.fill(); inked(g, 1.6);
  if (boy) { // vaijayanti garland
    for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.3; g.fillStyle = ['#f6c13a', '#e0302a', '#ffffff'][i % 3]; g.beginPath(); g.arc(Math.cos(a) * 9, -46 + Math.sin(a) * 12, 1.7, 0, 7); g.fill(); }
  } else { // odhni drape across the body
    g.beginPath(); g.moveTo(-9, -44); g.quadraticCurveTo(2, -38, 9, -30); g.lineTo(5, -30); g.quadraticCurveTo(-2, -36, -9, -39); g.closePath(); g.fillStyle = P.drape; g.fill(); inked(g, 1.2);
  }
  // arms by pose
  const arm = (sx, sy, ex, ey, hx, hy) => {
    g.strokeStyle = INKC; g.lineWidth = 5.4; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke();
    g.strokeStyle = P.skin; g.lineWidth = 3.4; g.stroke();
    g.fillStyle = GOLDC; g.beginPath(); g.arc((ex + hx) / 2, (ey + hy) / 2, 1.7, 0, 7); g.fill(); // bangle
  };
  const swing = moving ? Math.sin(ph) * 6 : 0;
  if (pose === 'cover') { arm(-8, -42, -10, -50, -4, -56); arm(8, -42, 10, -50, 4, -56); }
  else if (pose === 'flute') { arm(-8, -42, -14, -48, -8, -54); arm(8, -42, 16, -48, 20, -54); }
  else if (pose === 'giggle') { arm(-8, -42, -12, -48, -3, -51); arm(8, -42, 14, -36, 12, -30); }
  else if (pose === 'peek') { arm(-8, -42, -16, -46, -22, -40); arm(8, -42, 16, -46, 22, -40); }
  else if (pose === 'sit') { arm(-8, -42, -12, -34, -6, -28); arm(8, -42, 12, -34, 6, -28); }
  else { arm(-8, -42, -12, -36, -11 + swing, -29); arm(8, -42, 12, -36, 11 - swing, -29); }
  // head
  const hy = -58;
  if (P.kind === 'plaits') { g.strokeStyle = P.hair; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9, hy + 2); g.quadraticCurveTo(s * 12, hy + 16, s * 10, hy + 26); g.stroke(); g.fillStyle = '#e0302a'; g.beginPath(); g.arc(s * 10, hy + 27, 2.2, 0, 7); g.fill(); } }
  if (P.kind === 'radha' || P.kind === 'tall') { g.strokeStyle = P.hair; g.lineWidth = 5; g.beginPath(); g.moveTo(-9, hy + 2); g.quadraticCurveTo(-14, hy + 20, -10 + Math.sin(t * 2) * 1.5, hy + 36); g.stroke(); g.fillStyle = GOLDC; g.beginPath(); g.arc(-10 + Math.sin(t * 2) * 1.5, hy + 37, 2.4, 0, 7); g.fill(); }
  if (P.kind === 'loose') { g.beginPath(); g.moveTo(-11, hy - 4); g.quadraticCurveTo(-16, hy + 12, -12, hy + 20); g.lineTo(12, hy + 20); g.quadraticCurveTo(16, hy + 12, 11, hy - 4); g.fillStyle = P.hair; g.fill(); }
  if (boy) { g.beginPath(); g.moveTo(-12, hy - 2); g.quadraticCurveTo(-15, hy + 12, -9, hy + 14); g.lineTo(9, hy + 14); g.quadraticCurveTo(15, hy + 12, 12, hy - 2); g.fillStyle = P.hair; g.fill(); }
  g.beginPath(); g.ellipse(0, hy, 10.5, 11.5, 0, 0, 7); g.fillStyle = P.skin; g.fill(); inked(g, 1.8);
  // hair cap
  g.beginPath(); g.moveTo(-11, hy + 1); g.quadraticCurveTo(-12, hy - 13, 0, hy - 13); g.quadraticCurveTo(12, hy - 13, 11, hy + 1); g.quadraticCurveTo(4, hy - 7, -11, hy + 1); g.fillStyle = P.hair; g.fill();
  if (P.kind === 'bun') { g.beginPath(); g.arc(0, hy - 15, 6.5, 0, 7); g.fillStyle = P.hair; g.fill(); inked(g, 1.2); for (let i = 0; i < 6; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(Math.cos(i) * 7, hy - 15 + Math.sin(i) * 7, 1.6, 0, 7); g.fill(); } }
  if (P.kind === 'flowers') for (let i = 0; i < 5; i++) flower(g, -9 + i * 4.5, hy - 11 - Math.sin(i * 0.8) * 2, 3, i % 2 ? '#ffffff' : '#f6c13a', '#e0302a');
  if (P.kind === 'moon') { g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(0, hy - 8, 3.4, 0, 7); g.fill(); g.fillStyle = P.skin; g.beginPath(); g.arc(1.4, hy - 8.8, 2.8, 0, 7); g.fill(); }
  // face, turned a little to the way they face
  const fx = 2.2;
  if (pose === 'cover') { /* hands hide the eyes */ } else {
    g.fillStyle = INKC; g.beginPath(); g.ellipse(-3.6 + fx, hy + 1, 1.5, pose === 'giggle' ? 0.7 : 1.9, 0, 0, 7); g.ellipse(3.6 + fx, hy + 1, 1.5, pose === 'giggle' ? 0.7 : 1.9, 0, 0, 7); g.fill();
    g.strokeStyle = INKC; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-6 + fx, hy - 2.4); g.quadraticCurveTo(-3.6 + fx, hy - 3.6, -1.4 + fx, hy - 2.6); g.moveTo(1.4 + fx, hy - 2.6); g.quadraticCurveTo(3.6 + fx, hy - 3.6, 6 + fx, hy - 2.4); g.stroke();
  }
  g.strokeStyle = '#8a2a20'; g.lineWidth = 1.2; g.beginPath(); g.arc(fx, hy + 5, pose === 'giggle' ? 3 : 2.2, 0.3, 2.8); g.stroke();
  g.fillStyle = boy ? '#f6efe0' : '#c0102a'; g.beginPath(); g.arc(fx, hy - 4.6, 1.2, 0, 7); g.fill(); // tilak or bindi
  if (boy) { g.strokeStyle = '#f6efe0'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx - 1, hy - 6); g.lineTo(fx - 1.5, hy - 10); g.moveTo(fx + 1, hy - 6); g.lineTo(fx + 1.5, hy - 10); g.stroke(); }
  else { g.fillStyle = GOLDC; g.beginPath(); g.arc(-10.2, hy + 3, 1.5, 0, 7); g.arc(10.2, hy + 3, 1.5, 0, 7); g.fill(); } // jhumkas
  // headwear and what each carries
  if (boy) { // the gold mukut with a peacock feather
    g.beginPath(); g.moveTo(-9, hy - 9); g.lineTo(-7, hy - 18); g.lineTo(-2, hy - 14); g.lineTo(0, hy - 21); g.lineTo(2, hy - 14); g.lineTo(7, hy - 18); g.lineTo(9, hy - 9); g.closePath(); g.fillStyle = GOLDC; g.fill(); inked(g, 1.2);
    g.fillStyle = '#e0302a'; g.beginPath(); g.arc(0, hy - 12, 1.6, 0, 7); g.fill();
    g.save(); g.translate(5, hy - 18); g.rotate(0.35 + Math.sin(t * 2.2) * 0.05); g.strokeStyle = '#2a5a3a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -16); g.stroke(); peacockEye(g, 0, -20, 0.75); g.restore();
    if (pose === 'flute') { g.strokeStyle = '#7a4a22'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, hy + 6); g.lineTo(28, hy + 1); g.stroke(); g.strokeStyle = '#e0302a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(14, hy + 4); g.lineTo(16, hy + 3.6); g.stroke(); }
    else { g.strokeStyle = '#7a4a22'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -26); g.lineTo(6, -40); g.stroke(); g.strokeStyle = '#e0302a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-6, -29.6); g.lineTo(-4.5, -31); g.stroke(); }
  } else if (P.kind === 'radha') { // a veil over the head, and a nath
    g.beginPath(); g.moveTo(-13, hy + 4); g.quadraticCurveTo(-14, hy - 17, 0, hy - 16); g.quadraticCurveTo(14, hy - 17, 13, hy + 4); g.quadraticCurveTo(15, hy + 18, 10, hy + 22); g.lineTo(8, hy + 8); g.quadraticCurveTo(10, hy - 10, 0, hy - 11); g.quadraticCurveTo(-10, hy - 10, -9, hy + 6); g.closePath();
    g.fillStyle = rgba('#ff8fb1', 0.92); g.fill(); inked(g, 1.2);
    g.fillStyle = GOLDC; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(-11 + i * 3.1, hy - 13 + Math.abs(i - 3.5) * 0.9, 0.9, 0, 7); g.fill(); }
    g.strokeStyle = GOLDC; g.lineWidth = 1; g.beginPath(); g.arc(fx + 2.8, hy + 3.4, 2.2, 0, 5); g.stroke();
  }
  const it = P.item;
  if (it === 'lotus' && pose !== 'cover') lotus(g, 13, -30, 0.8);
  if (it === 'parrot') drawParrot(g, 11, -44, 1);
  if (it === 'matka') { g.beginPath(); g.ellipse(0, hy - 18, 9, 7.5, 0, 0, 7); g.fillStyle = '#b5562a'; g.fill(); inked(g, 1.4); g.fillStyle = '#8a3a1a'; g.beginPath(); g.ellipse(0, hy - 24.5, 4, 1.6, 0, 0, 7); g.fill(); g.strokeStyle = '#f4e2c0'; g.lineWidth = 1; g.beginPath(); g.arc(0, hy - 18, 6, 0.4, 2.7); g.stroke(); }
  if (it === 'garland' && pose !== 'cover') { for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.34; g.fillStyle = i % 2 ? '#f6c13a' : '#f39a1e'; g.beginPath(); g.arc(Math.cos(a) * 12, -30 + Math.sin(a) * 6, 2.2, 0, 7); g.fill(); } }
  if (it === 'dholak') { g.save(); g.translate(13, -24); g.rotate(-0.3); g.fillStyle = '#c0392b'; g.fillRect(-7, -5, 14, 10); g.strokeStyle = INKC; g.lineWidth = 1.2; g.strokeRect(-7, -5, 14, 10); g.fillStyle = '#f4e2c0'; g.beginPath(); g.ellipse(-7, 0, 2, 5, 0, 0, 7); g.ellipse(7, 0, 2, 5, 0, 0, 7); g.fill(); g.strokeStyle = GOLDC; g.beginPath(); g.moveTo(-5, -4); g.lineTo(5, 4); g.moveTo(5, -4); g.lineTo(-5, 4); g.stroke(); g.restore(); }
  if (it === 'pankha') { g.save(); g.translate(14, -48); g.rotate(0.3 + Math.sin(t * 5) * (pose === 'stand' ? 0.15 : 0.05)); g.strokeStyle = '#7a4a22'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 14); g.lineTo(0, 0); g.stroke(); g.beginPath(); g.arc(0, -4, 8, 0, 7); g.fillStyle = '#f2b51e'; g.fill(); inked(g, 1.2); g.strokeStyle = '#c0392b'; g.beginPath(); g.arc(0, -4, 5, 0, 7); g.stroke(); g.restore(); }
  if (it === 'veena') { g.save(); g.translate(-12, -26); g.rotate(-0.55); g.strokeStyle = '#7a4a22'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -38); g.stroke(); g.beginPath(); g.arc(0, 2, 6, 0, 7); g.arc(0, -40, 4.5, 0, 7); g.fillStyle = '#c47a3a'; g.fill(); inked(g, 1); g.restore(); }
  if (it === 'diya') { g.save(); g.translate(13, -30); g.beginPath(); g.ellipse(0, 0, 6, 3, 0, 0, Math.PI); g.fillStyle = '#b5562a'; g.fill(); inked(g, 1); const fl = 1 + Math.sin(t * 13) * 0.12; g.beginPath(); g.moveTo(2, -10 * fl); g.quadraticCurveTo(5, -3, 2, -1); g.quadraticCurveTo(-1, -3, 2, -10 * fl); g.fillStyle = '#ffd34d'; g.fill(); g.restore(); }
  g.restore();
}

// ---- Effects ----------------------------------------------------------------------------------
function noteGlyph(g, x, y, s, col) { // a drawn musical note
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1.6;
  g.beginPath(); g.ellipse(0, 0, 3.6, 2.6, -0.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(3.2, -1); g.lineTo(3.2, -13); g.quadraticCurveTo(7, -11, 8, -7); g.stroke(); g.restore();
}
function footprint(g, x, y, a, alpha, left) {
  g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.globalAlpha = alpha; g.fillStyle = '#7a5a3a';
  const o = left ? -3 : 3; g.beginPath(); g.ellipse(o, 0, 2.4, 4, 0, 0, 7); g.fill(); g.beginPath(); g.arc(o, -5.6, 1.6, 0, 7); g.fill(); g.restore();
}

// ---- Paper grain, painted once ---------------------------------------------------------------
const PAPER = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const im = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = hrand(i * 7 + 3), w = hrand(i * 13 + 5); const lum = v > 0.5 ? 255 : 40; im.data[i * 4] = lum; im.data[i * 4 + 1] = lum * 0.95; im.data[i * 4 + 2] = lum * 0.85; im.data[i * 4 + 3] = w * 26; }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 14; i++) { const x = hrand(i * 3) * 256, y = hrand(i * 5) * 256, r = 20 + hrand(i * 7) * 50; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${i % 2 ? '255,240,210' : '60,30,20'},.08)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  return c;
})();
