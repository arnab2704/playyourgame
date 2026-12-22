// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a chess journey against eight opponents who play at your level, on a carved Indian board with threats shown, keep a new player coming back for the next game?
// Date: 2026-12-22
// engine.js: the rules of chess and the computer's search. No drawing here.
// The board is 0x88: square = rank * 16 + file, rank 0 is White's back rank (a1 = 0, h8 = 119).
// A piece is colour * 8 + type: types 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king; White 0, Black 8.
// A move is one integer: from | to << 7 | promotion type << 14 | flags << 17 (1 en passant, 2 castle, 4 double step).
(() => {
'use strict';
const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
const VAL = [0, 100, 320, 330, 500, 900, 0];
const MATE = 100000, INF = 1e9;
const style = { flank: 0 }; // set from config.js by the game: a person keeps the edge pawns home in the opening
const KN = [33, 31, 18, 14, -33, -31, -18, -14], KG = [1, -1, 16, -16, 15, 17, -15, -17];
const DIAG = [15, 17, -15, -17], ORTH = [1, -1, 16, -16];
const mv = (f, t, pr = 0, fl = 0) => f | (t << 7) | (pr << 14) | (fl << 17);
const mF = m => m & 127, mT = m => (m >> 7) & 127, mPr = m => (m >> 14) & 7, mFl = m => (m >> 17) & 7;
const ok = s => !(s & 0x88);

// piece-square tables, written from White's side with rank 8 on the first row
const SRC = {
  1: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  2: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  3: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  4: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  5: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  6: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
  7: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50],
};
const PST = [[], []]; // PST[colour][table][square]
for (let col = 0; col < 2; col++) for (let k = 1; k <= 7; k++) {
  const t = new Int16Array(128);
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) t[r * 16 + f] = SRC[k][(col ? r : 7 - r) * 8 + f];
  PST[col][k] = t;
}

// Zobrist keys from a fixed private generator, so repeats are found the same way every run
let zs = 0x1234567;
const zr = () => { zs = (zs + 0x6D2B79F5) | 0; let t = Math.imul(zs ^ (zs >>> 15), zs | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) | 0; };
const Z1 = [], Z2 = [];
for (let p = 0; p < 15; p++) { Z1[p] = new Int32Array(128); Z2[p] = new Int32Array(128); for (let s = 0; s < 128; s++) { Z1[p][s] = zr(); Z2[p][s] = zr(); } }
const ZS1 = zr(), ZS2 = zr(), ZC1 = [], ZC2 = [], ZE1 = [], ZE2 = [];
for (let i = 0; i < 16; i++) { ZC1[i] = zr(); ZC2[i] = zr(); }
for (let i = 0; i < 8; i++) { ZE1[i] = zr(); ZE2[i] = zr(); }
const CRM = new Int8Array(128).fill(15);
CRM[4] = 15 & ~3; CRM[0] = 15 & ~2; CRM[7] = 15 & ~1; CRM[116] = 15 & ~12; CRM[112] = 15 & ~8; CRM[119] = 15 & ~4;

class Pos {
  constructor() { this.b = new Int8Array(128); this.side = 0; this.cr = 15; this.ep = -1; this.half = 0; this.full = 1; this.ks = [4, 116]; this.h1 = 0; this.h2 = 0; this.undo = []; this.hist1 = []; this.hist2 = []; }
  static start() {
    const p = new Pos(), back = [R, N, B, Q, K, B, N, R];
    for (let f = 0; f < 8; f++) { p.b[f] = back[f]; p.b[16 + f] = P; p.b[96 + f] = 8 | P; p.b[112 + f] = 8 | back[f]; }
    p.rehash(); return p;
  }
  rehash() {
    let a = 0, c = 0;
    for (let s = 0; s < 128; s++) if (ok(s) && this.b[s]) { a ^= Z1[this.b[s]][s]; c ^= Z2[this.b[s]][s]; }
    if (this.side) { a ^= ZS1; c ^= ZS2; }
    a ^= ZC1[this.cr]; c ^= ZC2[this.cr];
    if (this.ep >= 0) { a ^= ZE1[this.ep & 7]; c ^= ZE2[this.ep & 7]; }
    this.h1 = a; this.h2 = c;
  }
  attacked(s, by) { // is square s attacked by colour `by`?
    const b = this.b, o = by << 3;
    if (by === 0) { if (ok(s - 15) && b[s - 15] === P) return true; if (ok(s - 17) && b[s - 17] === P) return true; }
    else { if (ok(s + 15) && b[s + 15] === (8 | P)) return true; if (ok(s + 17) && b[s + 17] === (8 | P)) return true; }
    for (const d of KN) { const t = s + d; if (ok(t) && b[t] === (o | N)) return true; }
    for (const d of KG) { const t = s + d; if (ok(t) && b[t] === (o | K)) return true; }
    for (const d of DIAG) { let t = s + d; while (ok(t)) { const p = b[t]; if (p) { if (p === (o | B) || p === (o | Q)) return true; break; } t += d; } }
    for (const d of ORTH) { let t = s + d; while (ok(t)) { const p = b[t]; if (p) { if (p === (o | R) || p === (o | Q)) return true; break; } t += d; } }
    return false;
  }
  inCheck(col = this.side) { return this.attacked(this.ks[col], col ^ 1); }
  gen(out, capsOnly = false) { // pseudo-legal moves into out; returns out
    const b = this.b, us = this.side, them = us ^ 1;
    for (let s = 0; s < 128; s++) {
      if (!ok(s)) { s += 7; continue; }
      const p = b[s]; if (!p || (p >> 3) !== us) continue;
      const t = p & 7;
      if (t === P) {
        const d = us ? -16 : 16, start = us ? 6 : 1, last = us ? 0 : 7, one = s + d;
        if (ok(one) && !b[one]) {
          if ((one >> 4) === last) { for (const pr of [Q, R, B, N]) out.push(mv(s, one, pr)); }
          else if (!capsOnly) { out.push(mv(s, one)); const two = one + d; if ((s >> 4) === start && !b[two]) out.push(mv(s, two, 0, 4)); }
        }
        for (const e of [d - 1, d + 1]) {
          const x = s + e; if (!ok(x)) continue;
          if (b[x] && (b[x] >> 3) === them) { if ((x >> 4) === last) { for (const pr of [Q, R, B, N]) out.push(mv(s, x, pr)); } else out.push(mv(s, x)); }
          else if (x === this.ep) out.push(mv(s, x, 0, 1));
        }
      } else if (t === N || t === K) {
        for (const d of (t === N ? KN : KG)) { const x = s + d; if (!ok(x)) continue; const q = b[x]; if (q ? (q >> 3) === them : !capsOnly) out.push(mv(s, x)); }
        if (t === K && !capsOnly) this.castles(s, out);
      } else {
        const dirs = t === B ? DIAG : t === R ? ORTH : KG;
        for (const d of dirs) { let x = s + d; while (ok(x)) { const q = b[x]; if (q) { if ((q >> 3) === them) out.push(mv(s, x)); break; } if (!capsOnly) out.push(mv(s, x)); x += d; } }
      }
    }
    return out;
  }
  castles(s, out) {
    const b = this.b, us = this.side, base = us ? 112 : 0;
    if (s !== base + 4 || this.attacked(s, us ^ 1)) return;
    if (this.cr & (us ? 4 : 1) && !b[base + 5] && !b[base + 6] && b[base + 7] === ((us << 3) | R) && !this.attacked(base + 5, us ^ 1) && !this.attacked(base + 6, us ^ 1)) out.push(mv(s, base + 6, 0, 2));
    if (this.cr & (us ? 8 : 2) && !b[base + 3] && !b[base + 2] && !b[base + 1] && b[base] === ((us << 3) | R) && !this.attacked(base + 3, us ^ 1) && !this.attacked(base + 2, us ^ 1)) out.push(mv(s, base + 2, 0, 2));
  }
  make(m) {
    const b = this.b, f = mF(m), t = mT(m), pr = mPr(m), fl = mFl(m), us = this.side;
    const p = b[f]; let capSq = t; if (fl & 1) capSq = t + (us ? 16 : -16);
    const cap = b[capSq];
    this.undo.push([m, cap, capSq, this.cr, this.ep, this.half, this.h1, this.h2]);
    this.hist1.push(this.h1); this.hist2.push(this.h2);
    let a = this.h1, c = this.h2;
    a ^= Z1[p][f]; c ^= Z2[p][f];
    if (cap) { a ^= Z1[cap][capSq]; c ^= Z2[cap][capSq]; b[capSq] = 0; }
    b[f] = 0; const np = pr ? ((us << 3) | pr) : p; b[t] = np; a ^= Z1[np][t]; c ^= Z2[np][t];
    if (fl & 2) { const r0 = t > f ? f + 3 : f - 4, r1 = t > f ? f + 1 : f - 1, rk = b[r0]; a ^= Z1[rk][r0] ^ Z1[rk][r1]; c ^= Z2[rk][r0] ^ Z2[rk][r1]; b[r0] = 0; b[r1] = rk; }
    if ((p & 7) === K) this.ks[us] = t;
    a ^= ZC1[this.cr]; c ^= ZC2[this.cr]; this.cr &= CRM[f] & CRM[t]; a ^= ZC1[this.cr]; c ^= ZC2[this.cr];
    if (this.ep >= 0) { a ^= ZE1[this.ep & 7]; c ^= ZE2[this.ep & 7]; }
    this.ep = (fl & 4) ? (f + t) >> 1 : -1;
    if (this.ep >= 0) { a ^= ZE1[this.ep & 7]; c ^= ZE2[this.ep & 7]; }
    this.half = (cap || (p & 7) === P) ? 0 : this.half + 1;
    if (us) this.full++;
    this.side ^= 1; a ^= ZS1; c ^= ZS2; this.h1 = a; this.h2 = c;
  }
  unmake() {
    const [m, cap, capSq, cr, ep, half, h1, h2] = this.undo.pop(); this.hist1.pop(); this.hist2.pop();
    const b = this.b, f = mF(m), t = mT(m), pr = mPr(m), fl = mFl(m);
    this.side ^= 1; const us = this.side; if (us) this.full--;
    const p = pr ? ((us << 3) | P) : b[t];
    b[f] = p; b[t] = 0; if (cap) b[capSq] = cap;
    if (fl & 2) { const r0 = t > f ? f + 3 : f - 4, r1 = t > f ? f + 1 : f - 1; b[r0] = b[r1]; b[r1] = 0; }
    if ((p & 7) === K) this.ks[us] = f;
    this.cr = cr; this.ep = ep; this.half = half; this.h1 = h1; this.h2 = h2;
  }
  legal() { const out = [], all = this.gen([]); for (const m of all) { this.make(m); if (!this.inCheck(this.side ^ 1)) out.push(m); this.unmake(); } return out; }
  reps() { let n = 0; const h = this.hist1, g = this.hist2; for (let i = h.length - 2, k = 0; i >= 0 && k < this.half; i -= 2, k += 2) if (h[i] === this.h1 && g[i] === this.h2) n++; return n; }
  thin() { // too little material for anyone to mate
    const minor = [[], []]; let other = 0;
    for (let s = 0; s < 128; s++) { if (!ok(s)) { s += 7; continue; } const p = this.b[s]; if (!p) continue; const t = p & 7; if (t === K) continue; if (t === N || t === B) minor[p >> 3].push(t === B ? ((s >> 4) + (s & 7)) & 1 : -1); else other++; }
    if (other) return false;
    const a = minor[0], c = minor[1];
    if (a.length + c.length <= 1) return true;
    if (a.length === 1 && c.length === 1 && a[0] >= 0 && c[0] >= 0 && a[0] === c[0]) return true; // bishops on the same colour
    return false;
  }
  // the game's state after a move: null while it goes on
  result() {
    const moves = this.legal();
    if (!moves.length) return this.inCheck() ? { kind: 'mate', winner: this.side ^ 1 } : { kind: 'stalemate', winner: -1 };
    if (this.half >= 100) return { kind: 'fifty', winner: -1 };
    if (this.reps() >= 2) return { kind: 'repetition', winner: -1 };
    if (this.thin()) return { kind: 'material', winner: -1 };
    return null;
  }
  eval() { // from the side to move's view, in centipawns
    const b = this.b; let s = 0, npm = 0, bishops = [0, 0];
    for (let q = 0; q < 128; q++) { if (!ok(q)) { q += 7; continue; } const p = b[q]; if (!p) continue; const t = p & 7; if (t !== P && t !== K) npm += VAL[t]; }
    const end = npm <= 1300;
    for (let q = 0; q < 128; q++) {
      if (!ok(q)) { q += 7; continue; } const p = b[q]; if (!p) continue;
      const t = p & 7, col = p >> 3, v = VAL[t] + PST[col][t === K && end ? 7 : t][q];
      if (t === B) bishops[col]++;
      let w = v;
      if (t === P && npm >= 5200 && style.flank) { const f = q & 7, home = col ? 6 : 1; if ((f <= 1 || f >= 6) && (q >> 4) !== home) w -= style.flank; }
      s += col ? -w : w;
    }
    if (bishops[0] >= 2) s += 30; if (bishops[1] >= 2) s -= 30;
    return this.side ? -s : s;
  }
  san(m, legal) { // standard notation, before the move is made
    const b = this.b, f = mF(m), t = mT(m), pr = mPr(m), fl = mFl(m), p = b[f], ty = p & 7;
    const sq = s => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
    let out;
    if (fl & 2) out = t > f ? 'O-O' : 'O-O-O';
    else {
      const cap = b[t] || (fl & 1);
      if (ty === P) out = (cap ? 'abcdefgh'[f & 7] + 'x' : '') + sq(t) + (pr ? '=' + ' PNBRQK'[pr] : '');
      else {
        let dis = '';
        const same = legal.filter(o => o !== m && mT(o) === t && b[mF(o)] === p);
        if (same.length) { const fileClash = same.some(o => (mF(o) & 7) === (f & 7)), rankClash = same.some(o => (mF(o) >> 4) === (f >> 4)); dis = !fileClash ? 'abcdefgh'[f & 7] : !rankClash ? String((f >> 4) + 1) : sq(f); }
        out = ' PNBRQK'[ty] + dis + (cap ? 'x' : '') + sq(t);
      }
    }
    this.make(m); const r = this.legal(), chk = this.inCheck(); this.unmake();
    return out + (chk ? (r.length ? '+' : '#') : '');
  }
  hanging(col) { // squares of colour col's pieces that can be taken for profit: attacked and undefended, or attacked by a cheaper piece
    const out = [], b = this.b;
    for (let s = 0; s < 128; s++) {
      if (!ok(s)) { s += 7; continue; } const p = b[s]; if (!p || (p >> 3) !== col || (p & 7) === K) continue;
      if (!this.attacked(s, col ^ 1)) continue;
      const cheapest = this.cheapestAttacker(s, col ^ 1);
      const defended = this.defended(s, col);
      if (!defended || cheapest < VAL[p & 7]) out.push(s);
    }
    return out;
  }
  defended(s, col) { const keep = this.b[s]; this.b[s] = ((col ^ 1) << 3) | P; const d = this.attacked(s, col); this.b[s] = keep; return d; }
  cheapestAttacker(s, by) {
    let best = INF; const saveSide = this.side; this.side = by;
    const list = this.gen([], true); this.side = saveSide;
    for (const m of list) if (mT(m) === s) { const v = VAL[this.b[mF(m)] & 7] || 1000; if (v < best) best = v; }
    return best;
  }
}

// ---------------- the search ----------------
let nodes = 0, limit = 0, stop = false, useQ = true;
const killers = [];
function orderScore(pos, m, ply) {
  const b = pos.b, cap = b[mT(m)], pr = mPr(m);
  let s = 0;
  if (cap) s = 10000 + VAL[cap & 7] * 10 - VAL[b[mF(m)] & 7];
  else if (mFl(m) & 1) s = 10000 + 990;
  if (pr) s += 8000 + VAL[pr];
  const k = killers[ply]; if (k && (k[0] === m || k[1] === m)) s += 5000;
  return s;
}
function sortMoves(pos, list, ply) { const sc = list.map(m => orderScore(pos, m, ply)); const idx = list.map((_, i) => i).sort((a, c) => sc[c] - sc[a]); return idx.map(i => list[i]); }
function quiesce(pos, a, c, ply) {
  nodes++; if (nodes > limit) { stop = true; return 0; }
  const stand = pos.eval(); if (stand >= c) return stand; if (stand > a) a = stand;
  if (ply > 40) return stand;
  const list = sortMoves(pos, pos.gen([], true), ply);
  for (const m of list) {
    pos.make(m); if (pos.inCheck(pos.side ^ 1)) { pos.unmake(); continue; }
    const s = -quiesce(pos, -c, -a, ply + 1); pos.unmake();
    if (stop) return 0;
    if (s >= c) return s; if (s > a) a = s;
  }
  return a;
}
function negamax(pos, depth, a, c, ply) {
  nodes++; if (nodes > limit) { stop = true; return 0; }
  if (pos.half >= 100 || pos.reps() >= 1) return 0;
  const chk = pos.inCheck();
  if (chk && ply < 12) depth++;
  if (depth <= 0) return useQ ? quiesce(pos, a, c, ply) : pos.eval();
  const list = sortMoves(pos, pos.gen([]), ply);
  let any = false, best = -INF;
  for (const m of list) {
    pos.make(m); if (pos.inCheck(pos.side ^ 1)) { pos.unmake(); continue; }
    any = true; const s = -negamax(pos, depth - 1, -c, -a, ply + 1); pos.unmake();
    if (stop) return 0;
    if (s > best) best = s;
    if (s > a) a = s;
    if (a >= c) { if (!pos.b[mT(m)]) { const k = killers[ply] || (killers[ply] = [0, 0]); if (k[0] !== m) { k[1] = k[0]; k[0] = m; } } break; }
  }
  if (!any) return chk ? -MATE + ply : 0;
  return best;
}
// choose a move: opt = { depth, nodes, quiesce, temp (centipawns of noise), blunder (chance of a loose move), margin }
function think(pos, opt, rnd) {
  nodes = 0; limit = opt.nodes; stop = false; useQ = opt.quiesce; killers.length = 0;
  let root = sortMoves(pos, pos.legal(), 0);
  if (!root.length) return null;
  if (root.length === 1) return { move: root[0], score: 0, depth: 0, nodes: 0 };
  let scored = null, reached = 0;
  const margin = Math.max(60, (opt.temp || 0) * 4);
  for (let d = 1; d <= opt.depth; d++) {
    const res = []; let bestS = -INF;
    for (const m of root) {
      pos.make(m);
      const lo = bestS === -INF ? -INF : bestS - margin;
      const s = -negamax(pos, d - 1, -INF, -lo, 1);
      pos.unmake();
      if (stop) break;
      res.push([m, s]); if (s > bestS) bestS = s;
    }
    if (stop && d > 1) break;
    if (stop) { if (res.length) scored = res; break; }
    scored = res; reached = d;
    root = res.slice().sort((x, y) => y[1] - x[1]).map(x => x[0]);
  }
  scored.sort((x, y) => y[1] - x[1]);
  const best = scored[0][1];
  let pick = scored[0];
  if (best < MATE - 1000) { // never throw away a mate it has seen
    if (opt.blunder > 0 && rnd() < opt.blunder) {
      const pool = scored.filter(x => x[1] > best - 700); pick = pool[Math.floor(rnd() * pool.length)] || pick;
    } else if (opt.temp > 0) {
      const w = scored.map(x => Math.exp((x[1] - best) / opt.temp)); const sum = w.reduce((u, v) => u + v, 0);
      let r = rnd() * sum; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) { pick = scored[i]; break; } }
    } else {
      const ties = scored.filter(x => x[1] === best); pick = ties[Math.floor(rnd() * ties.length)];
    }
  }
  return { move: pick[0], score: pick[1], best, depth: reached, nodes };
}

window.CHESS = { Pos, think, setStyle: o => Object.assign(style, o), mv, mF, mT, mPr, mFl, VAL, P, N, B, R, Q, K, ok };
})();
