// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is seeking hiders who can race you to base, and hiding then sneaking to base for dhappa, fun for a ten-minute session?
// Date: 2026-12-14
// The eight places, how each is laid out (from the seeded rng), walking, paths and line of sight.
'use strict';

// mode: seek (Krishna is the player) or hide (Radha is). sun: seconds to sunset (seek).
// sneak: a hider's chance to run for the base each thought. guard: Krishna's chance to go back and guard.
const LEVELS = [
  { name: 'Kadamba Grove', sub: 'under the round yellow flowers', mode: 'seek', w: 1700, h: 1300, sakhis: 3, need: 3, sun: 110, sneak: 0, decoys: 0, prints: 1,
    light: 'day', ground: '#93b95a', props: { bush: 6, haystack: 2 }, trees: { kadamba: 4, mango: 2 }, cows: 2, extra: { tulsi: 1 } },
  { name: 'Yamuna Riverbank', sub: 'steps down to the water', mode: 'seek', w: 1900, h: 1450, sakhis: 4, need: 3, sun: 125, sneak: 0.09, decoys: 0, prints: 0.7, water: true,
    light: 'day', ground: '#a3b86a', props: { reeds: 5, boat: 3, bush: 4 }, trees: { kadamba: 3, mango: 1 }, cows: 1, extra: {} },
  { name: 'The Cowsheds', sub: 'hay, calves and shade', mode: 'hide', w: 1700, h: 1300, sakhis: 3, kspeed: 1, sight: 1, guard: 0.15, sneak: 0.1,
    light: 'day', ground: '#b2b268', props: { haystack: 5, bush: 4, cart: 2 }, trees: { mango: 3, kadamba: 1 }, houses: 2, cows: 6, extra: { tulsi: 1 } },
  { name: "Gokul's Lanes", sub: 'the village', mode: 'seek', w: 2100, h: 1550, sakhis: 5, need: 4, sun: 140, sneak: 0.14, decoys: 2, prints: 0.5,
    light: 'gold', ground: '#c2a774', props: { matkas: 5, cart: 2, bush: 4, haystack: 2 }, trees: { mango: 2, kadamba: 1 }, houses: 6, cows: 2, extra: { tulsi: 2 } },
  { name: 'Barsana Garden', sub: "Radha's garden", mode: 'hide', w: 1900, h: 1450, sakhis: 4, kspeed: 1.12, sight: 1.1, cone: 1.1, guard: 0.3, sneak: 0.14,
    light: 'gold', ground: '#8fbf62', props: { bush: 9, chhatri: 2 }, trees: { kadamba: 2, mango: 3 }, cows: 0, extra: { jhula: 1, tulsi: 2 } },
  { name: 'Govardhan', sub: 'the hill', mode: 'seek', w: 2300, h: 1700, sakhis: 6, need: 5, sun: 165, sneak: 0.17, decoys: 3, prints: 0.4,
    light: 'dusk', ground: '#a8a466', props: { rock: 7, bush: 5, haystack: 1 }, trees: { kadamba: 2, mango: 2 }, cows: 5, extra: {} },
  { name: 'Nidhuvan at Night', sub: 'the night grove', mode: 'seek', w: 2000, h: 1500, sakhis: 5, need: 4, sun: 150, sneak: 0.15, decoys: 3, prints: 0.4, night: 0.8,
    light: 'night', ground: '#6f8f52', props: { bush: 10, chhatri: 1 }, trees: { kadamba: 4 }, cows: 0, extra: { lamp: 7, tulsi: 2 } },
  { name: 'The Dance Circle', sub: 'the moonlit circle', mode: 'hide', w: 2100, h: 1600, sakhis: 5, kspeed: 1.25, sight: 1.2, cone: 1.25, guard: 0.5, sneak: 0.18, night: 0.5,
    light: 'moon', ground: '#7f9a5c', props: { bush: 6, chhatri: 3, rock: 2 }, trees: { kadamba: 3 }, cows: 0, extra: { lamp: 6 } },
];

// ---- Building one place ---------------------------------------------------------------------
const CELL = 30;
function buildLevel(i) {
  const L = LEVELS[i];
  const W_ = L.w, H_ = L.h;
  const waterTop = L.water ? H_ - 250 : H_;
  const base = { x: Math.round(W_ * 0.5), y: Math.round(L.water ? H_ * 0.42 : H_ * 0.5) };
  const things = [], spots = [], solids = [], cows = [];
  // the base kadamba: its trunk is behind the base circle
  const baseTree = { kind: 'kadamba', x: base.x, y: base.y - 54, v: 99 }; things.push(baseTree); solids.push({ c: 1, x: baseTree.x, y: baseTree.y, r: 22 });
  if (L.water) solids.push({ c: 0, x0: 0, y0: waterTop, x1: W_, y1: H_ });
  const taken = [{ x: base.x, y: base.y, r: 170 }];
  const free = (x, y, r) => taken.every(o => Math.hypot(o.x - x, o.y - y) > o.r + r);
  const place = (r, tries, test) => {
    for (let k = 0; k < tries; k++) {
      const x = 110 + rng() * (W_ - 220), y = 150 + rng() * (waterTop - 230);
      if (free(x, y, r) && (!test || test(x, y))) { taken.push({ x, y, r }); return { x, y }; }
    }
    return null;
  };
  let pond = null;
  if (!L.houses && !L.water) { // a lotus pond in the grove places
    const p = place(150, 60, (x, y) => y < H_ * 0.45); if (p) { pond = p; solids.push({ c: 0, x0: p.x - 110, y0: p.y - 42, x1: p.x + 110, y1: p.y + 42 }); }
  }
  for (let h = 0; h < (L.houses || 0); h++) {
    const p = place(150, 80); if (!p) continue;
    things.push({ kind: 'house', x: p.x, y: p.y, v: h }); solids.push({ c: 0, x0: p.x - 98, y0: p.y - 62, x1: p.x + 98, y1: p.y + 2 });
  }
  for (const [kind, n] of Object.entries(L.trees || {})) for (let k = 0; k < n; k++) {
    const p = place(90, 60); if (!p) continue;
    things.push({ kind, x: p.x, y: p.y, v: k * 7 + kind.length }); solids.push({ c: 1, x: p.x, y: p.y, r: PROPS[kind].r || 20 });
  }
  let sv = 0;
  for (const [kind, n] of Object.entries(L.props)) for (let k = 0; k < n; k++) {
    let p;
    if (L.water && (kind === 'reeds' || kind === 'boat')) p = place(70, 80, (x, y) => y > waterTop - 150);
    else p = place(75, 80, (x, y) => Math.hypot(x - base.x, y - base.y) > 260);
    if (!p) continue;
    const s = { kind, x: p.x, y: p.y, v: sv++, who: null, decoy: null, shake: 0, hintT: 0 };
    spots.push(s); things.push(s);
  }
  for (const [kind, n] of Object.entries(L.extra || {})) for (let k = 0; k < n; k++) {
    const p = place(45, 50); if (!p) continue;
    things.push({ kind, x: p.x, y: p.y, v: k }); if (PROPS[kind].solid) solids.push({ c: 1, x: p.x, y: p.y, r: PROPS[kind].r || 16 });
  }
  for (let k = 0; k < (L.cows || 0); k++) { const p = place(60, 40); if (p) cows.push({ x: p.x, y: p.y, hx: p.x, hy: p.y, face: rng() < 0.5 ? -1 : 1, v: k, t: rng() * 4, tx: p.x, ty: p.y }); }
  // decoys: animals in empty hiding places that rustle with no payal
  const empties = spots.slice(); for (let k = 0; k < (L.decoys || 0) && empties.length; k++) {
    const j = Math.floor(rng() * empties.length), s = empties.splice(j, 1)[0]; s.decoy = ['peacock', 'parrot', 'calf'][k % 3];
  }
  const lv = { i, L, w: W_, h: H_, base, waterTop, things, spots, solids, cows, pond, lamps: things.filter(t => t.kind === 'lamp') };
  lv.grid = makeGrid(lv);
  return lv;
}

// ---- Solids, walking and the grid ----------------------------------------------------------------
function inSolid(lv, x, y, pad) {
  if (x < 30 || y < 60 || x > lv.w - 30 || y > lv.h - 20) return true;
  for (const s of lv.solids) {
    if (s.c) { if (Math.hypot(x - s.x, y - s.y) < s.r + pad) return true; }
    else if (x > s.x0 - pad && x < s.x1 + pad && y > s.y0 - pad && y < s.y1 + pad) return true;
  }
  return false;
}
function makeGrid(lv) {
  const gw = Math.ceil(lv.w / CELL), gh = Math.ceil(lv.h / CELL), g = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) g[y * gw + x] = inSolid(lv, x * CELL + CELL / 2, y * CELL + CELL / 2, 12) ? 1 : 0;
  return { gw, gh, g };
}
// Move a body by (dx, dy), then push it out of whatever it overlaps, so it slides round trees and walls.
function moveBody(lv, b, dx, dy, pad = 11) {
  const ox = b.x, oy = b.y; b.x += dx; b.y += dy;
  for (let pass = 0; pass < 2; pass++) for (const s of lv.solids) {
    if (s.c) { let ddx = b.x - s.x; const ddy = b.y - s.y; if (Math.abs(ddx) < 4) ddx = ddx < 0 ? -4 : 4; /* head-on: slide off to a side */ const d = Math.hypot(ddx, ddy), m = s.r + pad; if (d < m) { if (d < 0.01) { b.x = s.x + m; } else { b.x = s.x + ddx / d * m; b.y = s.y + ddy / d * m; } } }
    else if (b.x > s.x0 - pad && b.x < s.x1 + pad && b.y > s.y0 - pad && b.y < s.y1 + pad) {
      const l = b.x - (s.x0 - pad), r = s.x1 + pad - b.x, t = b.y - (s.y0 - pad), bo = s.y1 + pad - b.y, k = Math.min(l, r, t, bo);
      if (k === l) b.x = s.x0 - pad; else if (k === r) b.x = s.x1 + pad; else if (k === t) b.y = s.y0 - pad; else b.y = s.y1 + pad;
    }
  }
  b.x = Math.max(30 + pad, Math.min(lv.w - 30 - pad, b.x)); b.y = Math.max(60 + pad, Math.min(lv.h - 20 - pad, b.y));
  if (inSolid(lv, b.x, b.y, pad - 1)) { b.x = ox; b.y = oy; }
}
// A* over the walking grid, eight ways; returns world points, straightened where the line is clear.
function findPath(lv, ax, ay, bx, by) {
  const { gw, gh, g } = lv.grid, cl = (v, m) => Math.max(0, Math.min(m - 1, v));
  let s = cl(Math.floor(ay / CELL), gh) * gw + cl(Math.floor(ax / CELL), gw), e = cl(Math.floor(by / CELL), gh) * gw + cl(Math.floor(bx / CELL), gw);
  const open = (i) => !g[i];
  const near = (i) => { if (open(i)) return i; for (let r = 1; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = i % gw + dx, y = ((i / gw) | 0) + dy; if (x >= 0 && y >= 0 && x < gw && y < gh && open(y * gw + x)) return y * gw + x; } return i; };
  s = near(s); e = near(e);
  const N = gw * gh, gs = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const heap = [], push = (i, f) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = k * 2 + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  const ex = e % gw, ey = (e / gw) | 0, h = (i) => Math.hypot(i % gw - ex, ((i / gw) | 0) - ey);
  gs[s] = 0; push(s, h(s));
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let guard = 0;
  while (heap.length && guard++ < 20000) {
    const [, i] = pop(); if (done[i]) continue; done[i] = 1; if (i === e) break;
    const x = i % gw, y = (i / gw) | 0;
    for (const [dx, dy, c] of D) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
      const j = ny * gw + nx; if (!open(j)) continue;
      if (dx && dy && (!open(y * gw + nx) || !open(ny * gw + x))) continue;
      const ng = gs[i] + c; if (ng < gs[j]) { gs[j] = ng; from[j] = i; push(j, ng + h(j)); }
    }
  }
  const pts = []; let k = e; if (from[e] < 0 && e !== s) return [{ x: bx, y: by }];
  while (k >= 0 && k !== s) { pts.push({ x: (k % gw) * CELL + CELL / 2, y: ((k / gw) | 0) * CELL + CELL / 2 }); k = from[k]; }
  pts.reverse(); pts.push({ x: bx, y: by });
  const out = []; let cx = ax, cy = ay, idx = 0; // string-pull
  while (idx < pts.length) { let far = idx; for (let j = pts.length - 1; j > idx; j--) if (clearWalk(lv, cx, cy, pts[j].x, pts[j].y)) { far = j; break; } out.push(pts[far]); cx = pts[far].x; cy = pts[far].y; idx = far + 1; }
  return out;
}
function clearWalk(lv, ax, ay, bx, by) { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 12); for (let i = 1; i <= n; i++) { const t = i / n; if (inSolid(lv, ax + (bx - ax) * t, ay + (by - ay) * t, 10)) return false; } return true; }
// Line of sight: only solids block it (trees, houses); water does not.
function sightClear(lv, ax, ay, bx, by) {
  for (const s of lv.solids) {
    if (s.c) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((s.x - ax) * dx + (s.y - ay) * dy) / l2)); if (Math.hypot(ax + dx * t - s.x, ay + dy * t - s.y) < s.r) return false; }
    else if (s.y0 < lv.waterTop - 1 || !lv.L.water) { // houses
      const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 14); for (let i = 1; i < n; i++) { const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; if (x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1) return false; }
    }
  }
  return true;
}
function angDiff(a, b) { let d = (a - b) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return Math.abs(d); }

// ---- The ground, painted once per place -------------------------------------------------------------
function paintGround(lv) {
  const GS = LITE ? 0.45 : 0.7, c = document.createElement('canvas');
  c.width = Math.ceil(lv.w * GS); c.height = Math.ceil(lv.h * GS);
  const g = c.getContext('2d'); g.scale(GS, GS); g.lineCap = 'round';
  const L = lv.L, base = L.ground; let n = 0; const r = () => hrand(lv.i * 10007 + n++);
  g.fillStyle = base; g.fillRect(0, 0, lv.w, lv.h);
  // watercolour washes: blooms of the ground's own colour, lighter and darker, each with a pigment rim
  washBlooms(g, lv.w, lv.h, LITE ? 30 : 60, [shade(base, -0.28), shade(base, 0.3), '#fff2b0', shade(base, -0.15)].map(hexOf), lv.i * 131 + 7, 0.2, 0.12);
  // earth paths from the base out to the hiding places
  const path = (x0, y0, x1, y1, wd) => { const mx = (x0 + x1) / 2 + (r() - 0.5) * 200, my = (y0 + y1) / 2 + (r() - 0.5) * 200;
    washStroke(g, (o) => { g.beginPath(); g.moveTo(x0 + o, y0); g.quadraticCurveTo(mx + o * 3, my - o * 2, x1, y1 + o); }, '#d6b882', wd + 4, x0 + y1); };
  const town = !!L.houses;
  lv.spots.forEach((s, k) => { if (k % (town ? 1 : 2) === 0) path(lv.base.x, lv.base.y, s.x, s.y + 10, town ? 54 : 30); });
  // grass tufts and little flowers
  const tufts = Math.round(lv.w * lv.h / (LITE ? 5200 : 2600));
  for (let k = 0; k < tufts; k++) {
    const x = r() * lv.w, y = r() * lv.h; g.strokeStyle = r() < 0.5 ? '#5d8a36' : '#77a443'; g.lineWidth = 1.6;
    g.beginPath(); for (let j = -2; j <= 2; j++) { g.moveTo(x + j * 2, y); g.lineTo(x + j * 3.6, y - 7 - r() * 5); } g.stroke();
  }
  for (let k = 0; k < tufts / 6; k++) { const x = r() * lv.w, y = r() * lv.h; flower(g, x, y, 3 + r() * 1.5, ['#ffffff', '#f6c13a', '#f27aa0', '#e0302a'][k % 4]); }
  // a lotus pond in the grove places
  if (lv.pond) {
    const px = lv.pond.x, py = lv.pond.y;
    g.fillStyle = '#3a6f9a'; g.beginPath(); g.ellipse(px, py, 120, 50, 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#6b5a3a'; g.stroke();
    for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = r() * 90; g.fillStyle = '#3f8a3a'; g.beginPath(); g.ellipse(px + Math.cos(a) * d, py + Math.sin(a) * d * 0.4, 10, 5, 0, 0.3, 6.1); g.fill(); if (k % 2) lotus(g, px + Math.cos(a) * d, py + Math.sin(a) * d * 0.4 - 2, 0.9); }
  }
  // the Yamuna
  if (L.water) {
    const y0 = lv.waterTop;
    g.fillStyle = '#d8c08a'; g.fillRect(0, y0 - 30, lv.w, 40);
    const gr = g.createLinearGradient(0, y0, 0, lv.h); gr.addColorStop(0, '#2b4f8f'); gr.addColorStop(1, '#1b2f66'); g.fillStyle = gr; g.fillRect(0, y0, lv.w, lv.h - y0);
    g.save(); g.beginPath(); g.rect(0, y0, lv.w, lv.h - y0); g.clip(); g.translate(0, y0); washBlooms(g, lv.w, lv.h - y0, 18, ['#6f9ad0', '#142456', '#9fc0e8'], 517, 0.25, 0.14); g.restore();
    g.strokeStyle = '#2b1810'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= lv.w; x += 40) g.lineTo(x, y0 + Math.sin(x * 0.02) * 4); g.stroke();
    g.strokeStyle = 'rgba(190,220,255,.5)'; g.lineWidth = 2;
    for (let k = 0; k < 60; k++) { const x = r() * lv.w, y = y0 + 30 + r() * (lv.h - y0 - 40); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.quadraticCurveTo(x + 42, y + 6, x + 56, y); g.stroke(); }
    for (let k = 0; k < 6; k++) { const x = r() * lv.w, y = y0 + 40 + r() * 140; g.fillStyle = '#3f8a3a'; g.beginPath(); g.ellipse(x, y, 14, 6, 0, 0.3, 6.1); g.fill(); lotus(g, x + 4, y - 2, 1); }
    // ghat steps
    const gx = lv.base.x - 120; for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#e2cfa6' : '#d4bd8e'; g.fillRect(gx - k * 6, y0 - 30 + k * 12, 240 + k * 12, 12); g.strokeStyle = INKC; g.lineWidth = 1.2; g.strokeRect(gx - k * 6, y0 - 30 + k * 12, 240 + k * 12, 12); }
  }
  // village courtyards: rangoli at doors
  if (town) for (const t of lv.things) if (t.kind === 'house') rangoli(g, t.x, t.y + 30, 22, t.v);
  // the base: a swept circle with a rangoli ring
  const b = lv.base;
  g.fillStyle = '#e8d3a2'; g.beginPath(); g.ellipse(b.x, b.y, 96, 52, 0, 0, 7); g.fill();
  rangoli(g, b.x, b.y, 40, 7, 0.55);
  // grain over the whole cloth, so the paint sits on paper
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.5; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, c.width, c.height); g.restore();
  // painted border, like a pichwai cloth's
  g.strokeStyle = '#7a2a1a'; g.lineWidth = 18; g.strokeRect(9, 9, lv.w - 18, lv.h - 18);
  g.strokeStyle = GOLDC; g.lineWidth = 4; g.strokeRect(22, 22, lv.w - 44, lv.h - 44);
  for (let x = 40; x < lv.w - 30; x += 60) { lotus(g, x, 18, 0.8, '#f6c13a'); lotus(g, x, lv.h - 6, 0.8, '#f6c13a'); }
  return c;
}
function hexOf(c) { if (c[0] === '#') return c; const m = c.match(/\d+/g).map(Number); return '#' + m.slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); }
function rangoli(g, x, y, r, v, sy = 0.55) {
  g.save(); g.translate(x, y); g.scale(1, sy);
  const cols = ['#e0302a', '#f6c13a', '#ffffff', '#2f9e4b', '#7b3fb0'];
  for (let ring = 0; ring < 3; ring++) {
    const rr = r * (1 - ring * 0.28), n = 8 + ring * 0;
    g.fillStyle = cols[(v + ring) % cols.length];
    for (let k = 0; k < n; k++) { const a = k / n * 6.2832 + ring * 0.2; g.beginPath(); g.ellipse(Math.cos(a) * rr * 0.62, Math.sin(a) * rr * 0.62, rr * 0.36, rr * 0.16, a, 0, 7); g.fill(); }
  }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r * 0.16, 0, 7); g.fill();
  g.restore();
}
