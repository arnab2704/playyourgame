// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does the food you carry change how you ride enough to make choosing and delivering each order a fresh decision?
// Date: 2026-12-16
// Builds a city: a street grid with mains, streets and gallis, merged blocks, lots, kitchens, homes and road trouble.
window.makeWorld = function (city, shift, rng) {
  'use strict';
  const WIDE = { main: 124, street: 80, galli: 44, rail: 64 }, PAVE = { main: 18, street: 14, galli: 3, rail: 10 }, EDGE = 155;
  const pick = a => a[Math.floor(rng() * a.length)], rnd = (a, b) => a + rng() * (b - a), mix = a => { for (let k = a.length - 1; k > 0; k--) { const r = Math.floor(rng() * (k + 1)); [a[k], a[r]] = [a[r], a[k]]; } return a; };
  const [cx, cy] = city.cells, kx = [], ky = [], xs = [], ys = [];
  for (let i = 0; i <= cx; i++) kx.push(i === city.rail ? 'rail' : city.mainX.includes(i) ? 'main' : city.galX.includes(i) ? 'galli' : 'street');
  for (let j = 0; j <= cy; j++) ky.push(city.mainY.includes(j) ? 'main' : city.galY.includes(j) ? 'galli' : 'street');
  let p = EDGE; for (let i = 0; i <= cx; i++) { const w = WIDE[kx[i]]; xs.push(p + w / 2); p += w + (i < cx ? rnd(195, 285) : 0); } const WW = p + EDGE;
  p = EDGE; for (let j = 0; j <= cy; j++) { const w = WIDE[ky[j]]; ys.push(p + w / 2); p += w + (j < cy ? rnd(178, 228) : 0); } const WH = p + EDGE;
  const wx = kx.map(k => WIDE[k]), wy = ky.map(k => WIDE[k]), N = (i, j) => j * (cx + 1) + i;
  const nodes = []; for (let j = 0; j <= cy; j++) for (let i = 0; i <= cx; i++) nodes.push({ id: N(i, j), i, j, x: xs[i], y: ys[j], hw: wx[i] / 2, hh: wy[j] / 2, out: [] });
  const edges = [], hE = {}, vE = {};
  const addEdge = (a, b, axis, kind) => { const e = { id: edges.length, a, b, axis, kind, w: WIDE[kind], len: axis === 'h' ? nodes[b].x - nodes[a].x : nodes[b].y - nodes[a].y, on: kind !== 'rail', haz: null }; edges.push(e); return e; };
  for (let j = 0; j <= cy; j++) for (let i = 0; i < cx; i++) hE[i + ',' + j] = addEdge(N(i, j), N(i + 1, j), 'h', ky[j]);
  for (let j = 0; j < cy; j++) for (let i = 0; i <= cx; i++) vE[i + ',' + j] = addEdge(N(i, j), N(i, j + 1), 'v', kx[i]);
  const reach = ok => { const seen = new Set([0]), st = [0]; while (st.length) { const n = st.pop(); for (const e of edges) if (ok(e)) { const o = e.a === n ? e.b : e.b === n ? e.a : -1; if (o >= 0 && !seen.has(o)) { seen.add(o); st.push(o); } } } return seen.size; };
  const deg = n => edges.filter(e => e.on && (e.a === n || e.b === n)).length, wideRoad = e => e.on && e.kind !== 'galli';
  // some streets stop short, so two blocks become one
  const merged = {}, id = (i, j) => i + ',' + j, tries = [];
  for (let i = 0; i < cx; i++) for (let j = 1; j < cy; j++) tries.push(['h', i, j]);
  for (let j = 0; j < cy; j++) for (let i = 1; i < cx; i++) tries.push(['v', i, j]);
  let cuts = Math.round(cx * cy * 0.28);
  for (const [ax, i, j] of mix(tries)) {
    if (!cuts) break; const e = ax === 'h' ? hE[id(i, j)] : vE[id(i, j)];
    if (e.kind === 'main' || e.kind === 'rail' || (ax === 'h' && (i === city.rail || i + 1 === city.rail))) continue;
    const A = ax === 'h' ? id(i, j - 1) : id(i - 1, j), B = id(i, j); if (merged[A] || merged[B]) continue;
    const all = reach(q => q.on), wide = reach(wideRoad); e.on = false;
    if (deg(e.a) < 2 || deg(e.b) < 2 || reach(q => q.on) < all || (e.kind !== 'galli' && reach(wideRoad) < wide)) { e.on = true; continue; }
    merged[A] = { ax }; merged[B] = { skip: 1 }; cuts--;
  }
  for (const e of edges) if (e.on) { nodes[e.a].out.push({ e, to: e.b }); nodes[e.b].out.push({ e, to: e.a }); }
  // blocks
  const blocks = [];
  for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
    const m = merged[id(i, j)]; if (m && m.skip) continue; const i1 = m && m.ax === 'v' ? i + 2 : i + 1, j1 = m && m.ax === 'h' ? j + 2 : j + 1;
    blocks.push({ x0: xs[i] + wx[i] / 2, y0: ys[j] + wy[j] / 2, x1: xs[i1] - wx[i1] / 2, y1: ys[j1] - wy[j1] / 2, kind: 'build', j1, pad: [PAVE[kx[i]], PAVE[ky[j]], PAVE[kx[i1]], PAVE[ky[j1]]], big: !!m });
  }
  const X0 = xs[0] - wx[0] / 2, X1 = xs[cx] + wx[cx] / 2, Y0 = ys[0] - wy[0] / 2, Y1 = ys[cy] + wy[cy] / 2, sea = city.water;
  blocks.push({ x0: 0, y0: 0, x1: WW, y1: Y0, kind: 'build', j1: 0, pad: [0, 0, 0, 14], band: 1 }, { x0: 0, y0: Y1, x1: WW, y1: WH, kind: sea === 'bottom' ? 'water' : 'build', pad: [0, 14, 0, 0], band: 1 },
    { x0: 0, y0: Y0, x1: X0, y1: Y1, kind: sea === 'left' ? 'water' : 'build', pad: [0, 0, 14, 0], band: 1 }, { x0: X1, y0: Y0, x1: WW, y1: Y1, kind: 'build', pad: [14, 0, 0, 0], band: 1 });
  const inner = blocks.filter(b => !b.band), mid = b => Math.hypot((b.x0 + b.x1) / 2 - WW / 2, (b.y0 + b.y1) / 2 - WH / 2);
  const land = inner.filter(b => b.x1 - b.x0 > 225 && b.y1 - b.y0 > 150).sort((a, b) => mid(a) + (a.y1 - a.y0 > 260 ? 2000 : 0) - mid(b) - (b.y1 - b.y0 > 260 ? 2000 : 0))[0] || inner[0]; land.kind = 'landmark';
  for (let k = 0, n = city.id === 'bengaluru' ? 3 : 1; k < n; k++) { const b = pick(inner.filter(q => q.kind === 'build')); if (b) b.kind = 'park'; }
  let uid = 1; const lots = [], trees = [];
  for (const b of blocks) {
    b.id = uid++; const s = b.s = { x0: b.x0 + b.pad[0], y0: b.y0 + b.pad[1], x1: b.x1 - b.pad[2], y1: b.y1 - b.pad[3] }; b.lots = [];
    if (b.kind === 'park') { const n = Math.round((s.x1 - s.x0) * (s.y1 - s.y0) / 3000); for (let k = 0; k < n; k++) trees.push({ x: rnd(s.x0 + 16, s.x1 - 16), y: rnd(s.y0 + 30, s.y1 - 8), k: Math.floor(rng() * 4), s: rnd(0.8, 1.25) }); continue; }
    if (b.kind === 'landmark') { for (const sx of [s.x0 + 14, s.x1 - 14]) for (let y = s.y0 + 34; y < s.y1; y += 46) trees.push({ x: sx, y, k: 1, s: 0.75 }); continue; }
    if (b.kind === 'water') continue;
    const H = s.y1 - s.y0, rows = Math.max(1, Math.round(H / 92)), rh = H / rows;
    for (let r = 0; r < rows; r++) {
      let x = s.x0 + 1; while (x < s.x1 - 20) {
        let w = rnd(62, 118); if (s.x1 - (x + w) < 46) w = s.x1 - x - 1; const top = s.y0 + r * rh + (r ? -rnd(0, 18) : rnd(1, 8)), bot = s.y0 + (r + 1) * rh - 1;
        if (!b.band && w < 84 && rng() < 0.14) { trees.push({ x: x + w / 2, y: bot - 10, k: Math.floor(rng() * 4), s: 1 }); b.lots.push({ yard: 1, x, y: top + 10, w, h: bot - top - 10, id: uid++ }); }
        else b.lots.push({ x, y: top, w: w - 2, h: bot - top, f: Math.min(bot - top - 24, rnd(42, 62)), id: uid++, front: r === rows - 1, wall: Math.floor(rng() * city.walls.length), roof: Math.floor(rng() * city.roofs.length) });
        x += w;
      }
    }
    lots.push(...b.lots);
  }
  for (const b of inner) if (b.pad[3] >= 14) for (let x = b.x0 + rnd(30, 90); x < b.x1 - 25; x += rnd(110, 210)) trees.push({ x, y: b.y1 - 2, k: Math.floor(rng() * 4), s: rnd(0.55, 0.75), curb: 1 });
  // kitchens and homes stand where a facade looks onto a road
  const cand = [], far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const b of blocks) if (b.j1 != null && b.kind === 'build') for (const l of b.lots) if (l.front && l.w > 50) {
    const x = l.x + l.w / 2; for (let i = 0; i < cx; i++) { const e = hE[id(i, b.j1)]; if (e.on && x > xs[i] + wx[i] / 2 + 34 && x < xs[i + 1] - wx[i + 1] / 2 - 34) cand.push({ x, y: ys[b.j1] - e.w / 2 + 13, door: b.s.y1, e, lot: l }); }
  }
  mix(cand);
  const take = (n, gap, from, ok) => { const got = []; for (let d = gap; got.length < n && d > 60; d *= 0.8) for (const q of cand) { if (got.length >= n) break; if (q.used || !ok(q)) continue; if (got.every(o => far(o, q) > d) && from.every(o => far(o, q) > Math.min(d, 150))) { q.used = 1; got.push(q); } } return got; };
  const shops = take(5, 520, [], q => q.e.kind !== 'galli'), homes = take(11, 330, shops, () => true), spots = [...shops, ...homes];
  shops.forEach((s, k) => { s.k = k; s.lot.shop = k + 1; }); homes.forEach((h, k) => { h.k = k; h.lot.home = k + 1; });
  const kept = trees.filter(t => !t.curb || spots.every(q => Math.abs(q.x - t.x) > 30 || Math.abs(q.y - t.y) > 60));
  // signals and police posts
  const signals = [], posts = [], busy = nodes.filter(n => n.out.length >= 3 && (kx[n.i] === 'main' || ky[n.j] === 'main') && kx[n.i] !== 'rail' && kx[n.i] !== 'galli' && ky[n.j] !== 'galli');
  for (const n of mix(busy.slice())) if (signals.length < 7 && signals.every(q => far(q, n) > 330)) { n.sig = { off: rng() * 12 }; signals.push(n); }
  for (let d = 700; posts.length < shift.police && d > 100; d *= 0.8) for (const n of signals) if (posts.length < shift.police && !n.post && posts.every(q => far(q, n) > d)) { n.post = 1; posts.push(n); }
  // road trouble
  const hz = shift.haz, holes = [], breakers = [], patches = [], solids = blocks.map(b => b.s), zones = [], stalls = [], cows = [], live = edges.filter(e => e.on), spotOn = new Set(spots.map(q => q.e.id));
  const along = (e, t, off) => { const a = nodes[e.a], b = nodes[e.b]; return e.axis === 'h' ? { x: a.x + (b.x - a.x) * t, y: a.y + off } : { x: a.x + off, y: a.y + (b.y - a.y) * t }; };
  const span = e => { const a = nodes[e.a], b = nodes[e.b]; return e.axis === 'h' ? [a.x + a.hw + 6, b.x - b.hw - 6] : [a.y + a.hh + 6, b.y - b.hh - 6]; };
  const carOk = e => e.on && e.kind !== 'galli' && e.haz !== 'dig' && e.haz !== 'market' && e.haz !== 'jam';
  const spare = e => { const was = reach(carOk), h = e.haz; e.haz = 'dig'; const now = reach(carOk); e.haz = h; return now >= was && [e.a, e.b].every(n => nodes[n].out.filter(o => o.e !== e && carOk(o.e)).length >= 2); };
  const nearRail = e => city.rail != null && (nodes[e.a].i === city.rail || nodes[e.b].i === city.rail);
  const place = (kind, n, ok, each) => {
    for (const e of mix(live.slice())) {
      if (n <= 0) break; if (e.haz || !ok(e)) continue; e.haz = kind; const [s0, s1] = span(e), a = nodes[e.a];
      const z = e.axis === 'h' ? { x0: s0, x1: s1, y0: a.y - e.w / 2, y1: a.y + e.w / 2 } : { y0: s0, y1: s1, x0: a.x - e.w / 2, x1: a.x + e.w / 2 };
      zones.push(Object.assign(z, { kind, e })); if (each) each(e, z); n--;
    }
  };
  place('dig', hz.dig || 0, e => e.kind === 'street' && !spotOn.has(e.id) && !nearRail(e) && spare(e), (e, z) => {
    const c = along(e, 0.5, 0), L = 46, s = e.axis === 'h' ? { x0: c.x - L, x1: c.x + L, y0: z.y0 - 2, y1: z.y1 + 2 } : { x0: z.x0 - 2, x1: z.x1 + 2, y0: c.y - L, y1: c.y + L }; s.pit = e.axis; solids.push(s); e.pit = s;
  });
  place('market', hz.market || 0, e => e.kind === 'street' && !nearRail(e) && spare(e), (e, z) => {
    const h = e.axis === 'h', A = h ? z.x0 : z.y0, B = h ? z.x1 : z.y1;
    for (let q = A + 22; q < B - 22; q += rnd(38, 52)) for (const sd of [-1, 1]) {
      if (rng() < 0.25) continue; const c = h ? { x: q, y: nodes[e.a].y + sd * 34 } : { x: nodes[e.a].x + sd * 34, y: q }; if (spots.some(o => far(o, c) < 46)) continue;
      stalls.push({ x: c.x, y: c.y, k: Math.floor(rng() * 5) }); solids.push({ x0: c.x - 13, x1: c.x + 13, y0: c.y - 9, y1: c.y + 8, soft: 1 });
    }
  });
  place('jam', hz.jam || 0, e => e.kind !== 'galli' && !nearRail(e) && !spotOn.has(e.id) && spare(e));
  place('flood', hz.flood || 0, e => e.kind !== 'galli');
  for (let k = 0, t = 0; k < (hz.breaker || 0) && t < 200; t++) { const e = pick(live); if (e.kind !== 'street' || e.haz || e.brk || nearRail(e)) continue; e.brk = 1; const q = along(e, rnd(0.35, 0.65), 0); breakers.push({ x: q.x, y: q.y, axis: e.axis, w: e.w }); k++; }
  const clear = (q, d) => [...holes, ...patches, ...cows].every(o => far(o, q) > d) && shops.every(o => far(o, q) > 50);
  const scatter = (n, d, make) => { for (let k = 0, t = 0; k < n && t < 400; t++) { const e = pick(live); if (e.haz && e.haz !== 'flood') continue; const q = along(e, rnd(0.2, 0.8), rnd(-0.34, 0.34) * e.w); if ((nearRail(e) && Math.abs(q.x - xs[city.rail]) < 70) || !clear(q, d)) continue; make(q, e); k++; } };
  scatter(hz.hole || 0, 60, q => holes.push({ x: q.x, y: q.y, r: rnd(8, 13), k: Math.floor(rng() * 99) }));
  scatter(hz.sand || 0, 110, q => patches.push({ x: q.x, y: q.y, rx: rnd(40, 62), ry: rnd(22, 32), kind: 'sand', k: Math.floor(rng() * 99) }));
  scatter(hz.ice || 0, 90, q => patches.push({ x: q.x, y: q.y, rx: rnd(30, 52), ry: rnd(18, 30), kind: 'ice', k: Math.floor(rng() * 99) }));
  scatter(hz.cow || 0, 80, q => cows.push({ x: q.x, y: q.y, k: Math.floor(rng() * 3), sit: rng() < 0.5, face: rng() < 0.5 ? 1 : -1 }));
  // the shortest way along the roads between two places {e, x, y}; cost(e) makes a road dearer
  function route(from, to, cost) {
    const D = new Array(nodes.length).fill(Infinity), P = new Array(nodes.length).fill(-1), done = new Set(), k = cost || (() => 1), fe = from.e, te = to.e;
    const off = (q, n) => Math.abs(q.x - nodes[n].x) + Math.abs(q.y - nodes[n].y);
    if (fe === te && k(fe) < 50) return { pts: [from, to], len: Math.abs(from.x - to.x) + Math.abs(from.y - to.y) };
    D[fe.a] = off(from, fe.a) * k(fe, from); D[fe.b] = off(from, fe.b) * k(fe, from);
    for (;;) { let u = -1, b = Infinity; for (let i = 0; i < D.length; i++) if (!done.has(i) && D[i] < b) { b = D[i]; u = i; } if (u < 0) break; done.add(u); for (const o of nodes[u].out) { const d = b + o.e.len * k(o.e); if (d < D[o.to]) { D[o.to] = d; P[o.to] = u; } } }
    let n = D[te.a] + off(to, te.a) * k(te) < D[te.b] + off(to, te.b) * k(te) ? te.a : te.b; const rev = [to]; let len = off(to, n);
    while (n >= 0) { rev.push(nodes[n]); len += P[n] >= 0 ? off(nodes[n], P[n]) : off(from, n); n = P[n]; } rev.push(from); return { pts: rev.reverse(), len };
  }
  function snap(x, y) { // the road nearest to a point
    let best = null, bd = Infinity; for (const e of live) { const a = nodes[e.a], b = nodes[e.b], q = e.axis === 'h' ? { x: Math.max(a.x, Math.min(b.x, x)), y: a.y } : { x: a.x, y: Math.max(a.y, Math.min(b.y, y)) }, d = Math.hypot(q.x - x, q.y - y) - e.w * 0.2; if (d < bd) { bd = d; best = { e, x: q.x, y: q.y }; } } return best;
  }
  return { city, shift, W: WW, H: WH, xs, ys, wx, wy, kx, ky, nodes, edges, live, blocks, land, lots, trees: kept, shops, homes, signals, posts, holes, breakers, patches, solids, zones, stalls, cows, route, snap, carOk, along, rail: city.rail != null ? xs[city.rail] : null, water: sea, bounds: [X0, Y0, X1, Y1] };
};
