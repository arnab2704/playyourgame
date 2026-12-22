// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does turning canal stones until water reaches every field, in levels that never run out and grow a little harder each time, hold a player for one more level?
// Date: 2026-12-22
// levels.js: makes level n from its number. Each level is grown as a tree of channels from its
// well (or a forest, one tree per well), so it always has a solution; then the stones are turned
// out of place. Openings are bits: N 1, E 2, S 4, W 8. A stone turned clockwise moves N to E.
(() => {
'use strict';
const DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, this side's bit, the neighbour's facing bit
const rot = (m, k) => { k = ((k % 4) + 4) % 4; for (let i = 0; i < k; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
const bits = m => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
const prng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const REGIONS = [
  { name: 'Punjab', crop: 'wheat', twist: null, line: 'Wheat fields round the old well' },
  { name: 'Haryana', crop: 'mustard', twist: 'boulders', line: 'Boulders, neem trees and haystacks break up the field' },
  { name: 'Bengal', crop: 'paddy', twist: 'fixed', line: 'Stones with iron pins are fixed in place, and already right' },
  { name: 'Assam', crop: 'tea', twist: 'wells', line: 'Two wells: their waters must never meet' },
  { name: 'Gujarat', crop: 'cotton', twist: 'tied', line: 'Stones tied with rope turn together' },
];
const TWISTS = ['boulders', 'fixed', 'wells', 'tied'];

function make(n, T, seed) {
  for (let attempt = 0; attempt < 40; attempt++) { const L = tryMake(n, T, seed, attempt); if (L) return L; }
  return tryMake(n, { ...T, boulder_share: 0, tied_pairs: 0 }, seed, 99);
}
function tryMake(n, T, seed, attempt) {
  const r = prng((Math.imul(n, 2654435761) ^ Math.imul(seed, 40503) ^ Math.imul(attempt + 1, 97)) | 0);
  const pick = a => a[Math.floor(r() * a.length)];
  const reg = Math.floor((n - 1) / T.region_levels), region = REGIONS[reg % REGIONS.length], cycle = reg >= REGIONS.length;
  const t = Math.sqrt(Math.min(1, (n - 1) / T.grow_levels)); // grows fast at first, then slowly
  const cols = 3 + Math.round((T.max_cols - 3) * t), rows = 3 + Math.round((T.max_rows - 3) * t), cells = cols * rows;
  // which twists are on: the region's own, and once the regions cycle, others mixed in
  const tw = new Set(); if (region.twist) tw.add(region.twist);
  if (cycle) for (const x of TWISTS) if (r() < 0.45) tw.add(x);
  if (cells < 16) tw.delete('wells');
  const teach = n <= T.teach_levels;
  const nWells = tw.has('wells') ? (cycle && cells >= 48 && r() < 0.35 ? 3 : 2) : 1;
  const grid = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) grid.push({ x, y, kind: 'tile', sol: 0, k: 0, fixed: false, tie: -1, well: -1, field: false, deco: Math.floor(r() * 1000) });
  const at = (x, y) => (x < 0 || y < 0 || x >= cols || y >= rows) ? null : grid[y * cols + x];
  // boulders: never next to each other in a row, never on a well
  if (tw.has('boulders')) {
    const want = Math.round(cells * T.boulder_share * (cycle ? 1.1 : 1));
    for (let i = 0, tries = 0; i < want && tries < 500; tries++) { const c = pick(grid); if (c.kind === 'rock') continue; const nb = DIRS.map(d => at(c.x + d[0], c.y + d[1])).filter(q => q && q.kind === 'rock').length; if (nb > 1) continue; c.kind = 'rock'; i++; }
  }
  // wells, spread apart
  const wells = [];
  for (let tries = 0; wells.length < nWells && tries < 400; tries++) {
    const c = pick(grid); if (c.kind !== 'tile') continue;
    if (wells.some(w => Math.abs(w.x - c.x) + Math.abs(w.y - c.y) < Math.max(3, Math.floor((cols + rows) / 3)))) continue;
    if (nWells === 1 && cells > 9 && (c.x === 0 || c.y === 0 || c.x === cols - 1 || c.y === rows - 1) && r() < 0.7) continue;
    c.well = wells.length; wells.push(c);
  }
  if (wells.length < nWells) return null;
  // grow the trees together: the "growing tree" way, mixing newest-first (long runs) and random (junctions)
  const bias = cycle ? T.tee_bias_late : T.tee_bias;
  const owner = new Map(); const live = [];
  for (const w of wells) { owner.set(w, w.well); live.push(w); }
  while (live.length) {
    const i = r() < bias ? Math.floor(r() * live.length) : live.length - 1, c = live[i];
    const open = DIRS.map((d, di) => [at(c.x + d[0], c.y + d[1]), di]).filter(([q]) => q && q.kind === 'tile' && !owner.has(q));
    if (!open.length) { live.splice(i, 1); continue; }
    // a well gives out at most three channels, so the start reads clearly
    if (c.well >= 0 && bits(c.sol) >= 3) { live.splice(i, 1); continue; }
    const [q, di] = pick(open); c.sol |= DIRS[di][2]; q.sol |= DIRS[di][3]; owner.set(q, owner.get(c)); live.push(q);
  }
  for (const c of grid) if (c.kind === 'tile' && !owner.has(c)) c.kind = 'rock'; // a pocket no channel can reach becomes a boulder
  const tiles = grid.filter(c => c.kind === 'tile');
  if (tiles.length < Math.max(4, cells * 0.55)) return null;
  for (const c of tiles) { c.field = c.well < 0 && bits(c.sol) === 1; c.root = owner.get(c); }
  if (tiles.filter(c => c.field).length < 2) return null;
  // fixed stones: already right, with iron pins
  const free = c => c.kind === 'tile' && c.well < 0 && !c.fixed && c.tie < 0 && bits(c.sol) < 4;
  if (tw.has('fixed') && !teach) {
    const want = Math.round(tiles.length * (cycle ? T.fixed_late : T.fixed_share));
    for (let i = 0, tries = 0; i < want && tries < 300; tries++) { const c = pick(tiles); if (!free(c) || c.field) continue; c.fixed = true; i++; }
  }
  // tied pairs: two neighbouring stones that turn as one
  let pairs = 0;
  if (tw.has('tied') && !teach) {
    const want = T.tied_pairs + (cycle ? 1 : 0);
    for (let tries = 0; pairs < want && tries < 300; tries++) {
      const c = pick(tiles); if (!free(c)) continue; const d = pick(DIRS), q = at(c.x + d[0], c.y + d[1]);
      if (!q || !free(q) || rot(c.sol, 1) === c.sol || rot(q.sol, 1) === q.sol) continue;
      c.tie = pairs; q.tie = pairs; pairs++;
    }
  }
  // turn the stones out of place
  const turnable = tiles.filter(c => c.well < 0 && !c.fixed && bits(c.sol) < 4);
  if (teach) {
    const want = T.teach_scramble + (n - 1);
    const order = turnable.slice(); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let done = 0; for (const c of order) { if (done >= want) break; const ks = [1, 2, 3].filter(k => rot(c.sol, k) !== c.sol); if (!ks.length) continue; c.k = pick(ks); done++; }
  } else {
    const share = Math.min(1, T.scramble_start + (1 - T.scramble_start) * (n - 1 - T.teach_levels) / T.scramble_levels);
    for (const c of turnable) if (c.tie < 0 && r() < share) c.k = Math.floor(r() * 4);
    for (let p = 0; p < pairs; p++) { const k = 1 + Math.floor(r() * 3); for (const c of tiles) if (c.tie === p) c.k = k; }
  }
  const L = { n, cols, rows, grid, region, regionIndex: reg, cycle, twists: [...tw], wells: wells.length, firstOfRegion: (n - 1) % T.region_levels === 0 };
  if (solvedNow(L)) { const c = turnable.find(c => rot(c.sol, 1) !== c.sol && c.tie < 0); if (!c) return null; c.k = 1; }
  L.par = par(L);
  if (L.par < 1) return null;
  return L;
}
const cur = c => rot(c.sol, c.k);
function par(L) {
  let total = 0; const seen = new Set();
  for (const c of L.grid) {
    if (c.kind !== 'tile' || c.well >= 0 || c.fixed) continue;
    if (c.tie >= 0) {
      if (seen.has(c.tie)) continue; seen.add(c.tie);
      const mates = L.grid.filter(q => q.tie === c.tie);
      for (let r = 0; r < 4; r++) if (mates.every(q => rot(cur(q), r) === q.sol)) { total += r; break; }
      continue;
    }
    for (let r = 0; r < 4; r++) if (rot(cur(c), r) === c.sol) { total += r; break; }
  }
  return total;
}
// the water: which cells each well reaches, where it spills, and whether the level is done
function flow(L) {
  const { cols, rows, grid } = L, at = (x, y) => (x < 0 || y < 0 || x >= cols || y >= rows) ? null : grid[y * cols + x];
  const reach = new Array(grid.length).fill(-1), dist = new Array(grid.length).fill(0), from = new Array(grid.length).fill(-1);
  const spills = []; let meet = false;
  const queue = [];
  grid.forEach((c, i) => { if (c.kind === 'tile' && c.well >= 0) { reach[i] = c.well; queue.push(i); } });
  for (let h = 0; h < queue.length; h++) {
    const i = queue[h], c = grid[i], m = cur(c);
    DIRS.forEach((d, di) => {
      if (!(m & d[2])) return;
      const q = at(c.x + d[0], c.y + d[1]);
      if (!q || q.kind !== 'tile' || !(cur(q) & d[3])) { spills.push([i, di]); return; }
      const j = q.y * cols + q.x;
      if (reach[j] < 0) { reach[j] = reach[i]; dist[j] = dist[i] + 1; from[j] = i; queue.push(j); }
      else if (reach[j] !== reach[i]) meet = true;
    });
  }
  const tiles = grid.filter(c => c.kind === 'tile').length;
  const wet = reach.filter(v => v >= 0).length;
  return { reach, dist, from, spills, meet, done: wet === tiles && !spills.length && !meet, wet, tiles };
}
const solvedNow = L => flow(L).done;

window.LEVELS = { make, flow, rot, cur, bits, DIRS, REGIONS, par };
})();
