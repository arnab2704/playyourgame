// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is running and leaping through an Indian village, bopping monkeys and gliding on a kite, fun across eight short levels?
// Date: 2026-12-15
// The eight places and the course builder. A course is laid down piece by piece from the seeded
// rng(), so a level is the same each time it is played with the same seed.
'use strict';

const T = 48, ROWS = 15; // a tile, and the rows in every course (720 units)
const LEVELS = [
  { name: 'Village Lane', sub: 'where the big leap begins', theme: 'village', sky: 'day', foes: ['monkey'], pieces: ['flat', 'gap', 'step', 'plank', 'handi', 'crates', 'flat'] },
  { name: 'Mustard Fields', sub: 'yellow all the way', theme: 'field', sky: 'day', foes: ['monkey', 'goat', 'crow'], pieces: ['flat', 'gap', 'step', 'plank', 'handi', 'thorns', 'crates'] },
  { name: 'Market Rooftops', sub: 'high above the stalls', theme: 'roof', sky: 'gold', foes: ['monkey', 'crow'], pieces: ['gap', 'gap', 'step', 'plank', 'handi', 'pillars', 'crates'] },
  { name: 'River Steps', sub: 'by the holy Ganga', theme: 'ghat', sky: 'day', foes: ['crab', 'crow'], pieces: ['flat', 'gap', 'mover', 'step', 'plank', 'handi', 'mover'] },
  { name: 'Mango Orchard', sub: 'branches full of fruit', theme: 'orchard', sky: 'gold', foes: ['monkey', 'crow', 'goat'], pieces: ['flat', 'palm', 'gap', 'plank', 'handi', 'palm', 'step', 'thorns'] },
  { name: 'Hill Path', sub: 'up the hills at sunset', theme: 'hill', sky: 'dusk', foes: ['goat', 'crow'], pieces: ['step', 'gap', 'pillars', 'thorns', 'plank', 'handi', 'mover'] },
  { name: 'Night Fair', sub: 'lights, wheels and music', theme: 'mela', sky: 'night', foes: ['monkey', 'goat', 'crow', 'crab'], pieces: ['flat', 'mover', 'gap', 'plank', 'handi', 'crates', 'thorns', 'pillars'] },
  { name: 'Old Fort', sub: 'the last climb', theme: 'fort', sky: 'dusk', foes: ['monkey', 'goat', 'crow', 'crab'], pieces: ['gap', 'pillars', 'thorns', 'mover', 'step', 'plank', 'handi', 'palm'] },
];

// Solid tiles: '#' ground, 'C' crate. One-way: '=' plank. Hazard: '^' thorns. '~' water (decor in a pit).
const isSolid = ch => ch === '#' || ch === 'C';

function buildLevel(i) {
  const L = LEVELS[i], d = i;
  seed = (CONFIG.seed * 1000 + i * 7919) | 0; // each level has its own course
  const n = Math.round(tune.pieces_base + tune.pieces_per_level * d);
  const cols = 60 + n * 32, grid = [];
  for (let r = 0; r < ROWS; r++) grid.push(new Array(cols).fill(' '));
  const ents = [], set = (c, r, ch) => { if (c >= 0 && c < cols && r >= 0 && r < ROWS) grid[r][c] = ch; };
  const ground = (c, gy) => { for (let r = gy; r < ROWS; r++) set(c, r, '#'); };
  const ent = (kind, c, r, o = {}) => ents.push(Object.assign({ kind, x: c * T + T / 2, y: r * T }, o));
  const laddoo = (c, r) => ent('laddoo', c, r, { y: r * T + T / 2 });
  const arc = (c0, w, top) => { for (let k = 0; k < w; k++) laddoo(c0 + k, top - Math.round(Math.sin((k + 0.5) / w * Math.PI) * 1.5)); };
  const gapMax = Math.min(5, Math.floor(tune.gap_base + tune.gap_growth * d));
  const foeChance = Math.min(0.85, tune.enemy_base + tune.enemy_growth * d);
  const foe = (c, gy) => { const k = L.foes[(rng() * L.foes.length) | 0]; if (k === 'crow') ent('crow', c, gy - 4 - ((rng() * 2) | 0)); else ent(k, c, gy); };
  const water = L.theme === 'ghat';
  let x = 0, gy = 12, lastGap = false;

  // the start: a calm stretch
  for (; x < 14; x++) ground(x, gy);
  ent('start', 3, gy);
  arc(8, 4, gy - 2);
  const mid = Math.floor(n / 2);
  for (let p = 0; p < n; p++) {
    if (p === mid) { for (let k = 0; k < 6; k++) ground(x + k, gy); ent('diya', x + 3, gy); x += 6; lastGap = false; continue; }
    let kind = L.pieces[(rng() * L.pieces.length) | 0];
    if (p < 2 && d < 2 && (kind === 'gap' || kind === 'pillars')) kind = 'flat'; // the first pieces teach the run
    if (lastGap && (kind === 'gap' || kind === 'pillars' || kind === 'mover')) kind = 'flat';
    lastGap = false;
    if (kind === 'flat') {
      const w = 8 + ((rng() * 5) | 0);
      for (let k = 0; k < w; k++) ground(x + k, gy);
      if (rng() < 0.7) arc(x + 2, 4, gy - 2);
      if (rng() < foeChance) foe(x + w - 2, gy);
      if (rng() < 0.35) ent('bush', x + 1 + ((rng() * (w - 2)) | 0), gy, { deco: true });
      x += w;
    } else if (kind === 'gap') {
      for (let k = 0; k < 2; k++) ground(x + k, gy); x += 2;
      const w = 2 + ((rng() * (gapMax - 1)) | 0);
      if (water) for (let k = 0; k < w; k++) { set(x + k, 13, '~'); set(x + k, 14, '~'); }
      arc(x, w, gy - 3);
      x += w;
      const ny = Math.max(8, Math.min(12, gy + (rng() < 0.5 ? 0 : rng() < 0.5 ? -1 : 1)));
      gy = ny; for (let k = 0; k < 3; k++) ground(x + k, gy); x += 3; lastGap = true;
    } else if (kind === 'step') {
      const up = gy > 8 && (gy === 12 || rng() < 0.55), h = up ? 1 + ((rng() * Math.min(3, gy - 8)) | 0) : 1 + ((rng() * Math.min(2, 12 - gy)) | 0);
      for (let k = 0; k < 3; k++) ground(x + k, gy); x += 3;
      gy = up ? gy - h : Math.min(12, gy + h);
      const w = 6 + ((rng() * 4) | 0);
      for (let k = 0; k < w; k++) ground(x + k, gy);
      if (rng() < foeChance) foe(x + w - 2, gy);
      laddoo(x + 1, gy - 1); laddoo(x + 2, gy - 1);
      x += w;
    } else if (kind === 'plank') {
      const w = 9 + ((rng() * 4) | 0);
      for (let k = 0; k < w; k++) ground(x + k, gy);
      const pl = 3 + ((rng() * 2) | 0), px = x + 2, py = gy - 3 - ((rng() * 2) | 0);
      for (let k = 0; k < pl; k++) { set(px + k, py, '='); laddoo(px + k, py - 1); }
      if (rng() < 0.5 && py - 3 > 2) { const p2 = px + pl + 1; for (let k = 0; k < 3; k++) { set(p2 + k, py - 3, '='); } laddoo(p2 + 1, py - 4); }
      if (rng() < foeChance + 0.15) foe(x + w - 3, gy);
      x += w;
    } else if (kind === 'handi') {
      const w = 8 + ((rng() * 3) | 0);
      for (let k = 0; k < w; k++) ground(x + k, gy);
      const roll = rng(), what = roll < 0.25 ? 'kite' : roll < 0.45 ? 'gulel' : roll < 0.58 ? 'jalebi' : 'laddoos';
      ent('handi', x + 3, gy - 4, { holds: what });
      if (rng() < 0.6) ent('handi', x + 6, gy - 5, { holds: 'laddoos' });
      if (rng() < foeChance) foe(x + w - 1, gy);
      x += w;
    } else if (kind === 'crates') {
      const w = 10;
      for (let k = 0; k < w; k++) ground(x + k, gy);
      const h = 2 + ((rng() * 2) | 0);
      for (let k = 0; k < h; k++) for (let j = k; j < h * 2 - k - 1 && j < 7; j++) set(x + 2 + j, gy - 1 - k, 'C');
      laddoo(x + 2 + h - 1, gy - h - 1);
      if (rng() < foeChance) foe(x + w - 1, gy);
      x += w;
    } else if (kind === 'thorns') {
      const w = 9 + ((rng() * 3) | 0), tw = 2 + Math.min(4, (rng() * (2 + d / 2)) | 0);
      for (let k = 0; k < w; k++) ground(x + k, gy);
      for (let k = 0; k < tw; k++) set(x + 3 + k, gy - 1, '^');
      if (tw > 3) for (let k = 0; k < tw - 1; k++) set(x + 3 + k + 1, gy - 4, '=');
      arc(x + 3, tw, gy - 3);
      x += w;
    } else if (kind === 'pillars') {
      for (let k = 0; k < 2; k++) ground(x + k, gy); x += 2;
      const m = 3 + ((rng() * 2) | 0);
      for (let q = 0; q < m; q++) {
        x += 2 + ((rng() * Math.min(2, gapMax - 1)) | 0);
        if (water) { set(x - 1, 13, '~'); set(x - 1, 14, '~'); set(x - 2, 13, '~'); set(x - 2, 14, '~'); }
        gy = Math.max(7, Math.min(12, gy + ((rng() * 3) | 0) - 1));
        const pw = 1 + ((rng() * 2) | 0); for (let k = 0; k < pw; k++) ground(x + k, gy); laddoo(x, gy - 2); x += pw;
      }
      x += 2; if (water) { set(x - 1, 13, '~'); set(x - 1, 14, '~'); set(x - 2, 13, '~'); set(x - 2, 14, '~'); }
      for (let k = 0; k < 3; k++) ground(x + k, gy); x += 3; lastGap = true;
    } else if (kind === 'mover') {
      for (let k = 0; k < 2; k++) ground(x + k, gy); x += 2;
      const w = 7 + ((rng() * 3) | 0);
      if (water) for (let k = 0; k < w; k++) { set(x + k, 13, '~'); set(x + k, 14, '~'); }
      ent('mover', x + 1, gy, { span: (w - 3) * T, style: water ? 'boat' : L.theme === 'mela' ? 'swing' : 'charpai' });
      arc(x + 2, w - 4, gy - 3);
      x += w; for (let k = 0; k < 3; k++) ground(x + k, gy); x += 3; lastGap = true;
    } else if (kind === 'palm') {
      const w = 10;
      for (let k = 0; k < w; k++) ground(x + k, gy);
      ent('palm', x + 3, gy, { deco: true }); ent('fruit', x + 3, gy - 6, { treeX: x + 3 });
      if (d >= 5) { ent('palm', x + 7, gy, { deco: true }); ent('fruit', x + 7, gy - 6, { treeX: x + 7 }); }
      arc(x + 4, 3, gy - 2);
      x += w;
    }
  }
  // the end: the temple gate and its bell
  for (let k = 0; k < 16; k++) ground(x + k, gy);
  ent('gate', x + 8, gy);
  x += 16;
  for (let c = x; c < cols; c++) ground(c, gy);
  return { L, i, grid, cols: Math.min(cols, x + 12), ents, endX: (x - 8) * T };
}
