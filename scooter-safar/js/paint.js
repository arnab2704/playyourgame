// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do seasons that change the road's grip, and gap-squeezing that earns a boost, make each Indian place feel like a different ride?
// Date: 2026-12-15
// paint.js: the hand-painted look, grown from Tuktuk Dash's painter. Horizons for twelve places in five
// seasons, roadside scenery painted once into small images, the scooters, and the weather. Visual only:
// it never touches the game's seeded rng, its rules or its collision sizes.
'use strict';
window.PAINT = (() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let LITE = false; // low detail: no gradients on vehicles, no close-up scenery images
  const tune = k => (window.CONFIG[k] && window.CONFIG[k].value !== undefined ? window.CONFIG[k].value : 0);
  const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h)); return cv; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const rgb = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dk = (c, t = 0.3) => mix(c, '#1c1220', t), lt = (c, t = 0.3) => mix(c, '#fff8ea', t);
  const rgba = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
  const INK = '#2a1c1a', FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  // ---- painting helpers (cached drawing only: cost does not matter here) ----
  function shape(g, pts, col, r, o = {}) { // a wash: two soft passes with a wobble, then a darker pigment edge
    const a = o.a ?? 1, j = o.j ?? 0.7;
    g.fillStyle = col;
    for (let p = 0; p < 2; p++) {
      g.globalAlpha = a * (p ? 0.7 : 0.85); g.beginPath();
      for (let i = 0; i < pts.length; i++) { const x = pts[i][0] + (r() - 0.5) * j, y = pts[i][1] + (r() - 0.5) * j; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.closePath(); g.fill();
    }
    if (o.edge !== false) { g.globalAlpha = a * (o.ea ?? 0.4); g.strokeStyle = o.ec || dk(col, 0.45); g.lineWidth = o.lw ?? 0.8; g.stroke(); }
    g.globalAlpha = 1;
  }
  const rectPts = (x, y, w, h) => [[x, y], [x + w / 2, y], [x + w, y], [x + w, y + h / 2], [x + w, y + h], [x + w / 2, y + h], [x, y + h], [x, y + h / 2]];
  const ellPts = (cx, cy, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const box = (g, x, y, w, h, col, r, o) => shape(g, rectPts(x, y, w, h), col, r, o);
  const ell = (g, cx, cy, rx, ry, col, r, o) => shape(g, ellPts(cx, cy, rx, ry), col, r, o);
  function label(g, t, x, y, size, col, weight = 800) { g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }

  // paper: warm speckle, fibres and soft blotches, baked once and laid over the frame
  const GRAIN = (() => {
    const S = 256, cv = mk(S, S), g = cv.getContext('2d'), r = mul(11), id = g.createImageData(S, S), d = id.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4, lo = Math.sin(x / S * Math.PI * 4 + 1.3) * Math.sin(y / S * Math.PI * 6 + 0.4) + Math.sin((x + y) / S * Math.PI * 2) * 0.6;
      const v = (r() - 0.5) * 2 + lo * 0.35;
      d[i] = v > 0 ? 255 : 70; d[i + 1] = v > 0 ? 246 : 52; d[i + 2] = v > 0 ? 226 : 40; d[i + 3] = Math.min(255, Math.abs(v) * 46);
    }
    g.putImageData(id, 0, 0);
    g.strokeStyle = 'rgba(90,70,50,0.16)'; g.lineWidth = 0.6;
    for (let i = 0; i < 60; i++) { const x = r() * S, y = r() * S, a = r() * 6.28, l = 6 + r() * 14; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return cv;
  })();
  const grainOn = (g, w, h, a) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.restore(); };
  // the frame's paper: grain plus a soft warm vignette, one image drawn over every frame
  let PAPER = null;
  function paper(W, H) {
    if (PAPER && PAPER.width === W && PAPER.height === H) return PAPER;
    PAPER = mk(W, H); const g = PAPER.getContext('2d');
    g.globalAlpha = 0.55; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    const v = g.createRadialGradient(W / 2, H * 0.48, H * 0.45, W / 2, H * 0.5, H * 1.05); v.addColorStop(0, 'rgba(60,30,20,0)'); v.addColorStop(1, 'rgba(60,30,20,0.32)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    return PAPER;
  }

  // ---- skies and hills, one set per region, built when first needed ----
  const BACK = {};
  // a ridge line that tiles across the layer's width: integer wave counts keep both ends equal
  function ridge(w, base, amp, waves, r, sharp = 0) {
    const ph = waves.map(() => r() * 6.28), pts = [];
    for (let x = 0; x <= w; x += 6) {
      let h = 0; waves.forEach(([n, a], i) => { const s = Math.sin(x / w * Math.PI * 2 * n + ph[i]); h += a * (sharp ? 1 - Math.pow(Math.abs(s), 0.7) * 2 + 1 : s); });
      pts.push([x, base - amp * h]);
    }
    return pts;
  }
  // a mountain range: broad peaks with soft shoulders; wraps so the layer tiles
  function peaks(w, base, list, r) {
    const pts = [];
    for (let x = 0; x <= w; x += 5) {
      let y = 0; for (const [px, ph, pw] of list) for (const dx of [x - px, x - px - w, x - px + w]) { const d = Math.abs(dx) / pw; if (d < 1) y = Math.max(y, ph * Math.pow(1 - d, 1.25) * (1 + 0.08 * Math.sin(dx * 0.09))); }
      pts.push([x, base - y - Math.sin(x / w * Math.PI * 8) * 3]);
    }
    return pts;
  }
  function band(g, w, h, pts, col, r, o = {}) { shape(g, [[0, h], ...pts, [w, h]], col, r, { j: 1.4, lw: 1.6, ea: 0.45, ...o }); }
  function mistFoot(g, w, h, col, from) { // the bottom of a layer fades into mist: distance
    g.save(); g.globalCompositeOperation = 'source-atop'; const m = g.createLinearGradient(0, from, 0, h); m.addColorStop(0, rgba(col, 0)); m.addColorStop(1, rgba(col, 0.85)); g.fillStyle = m; g.fillRect(0, 0, w, h); g.restore();
  }
  function lightSide(g, w, h, col, sunX, a = 0.22) { // warm light falls from the sun's side
    g.save(); g.globalCompositeOperation = 'source-atop'; const m = g.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 8; i++) { const x = i / 8, d = Math.abs(((x - sunX + 1.5) % 1) - 0.5) * 2; m.addColorStop(x, rgba(col, a * (1 - d))); }
    g.fillStyle = m; g.fillRect(0, 0, w, h); g.restore();
  }
  function tinyHouse(g, x, y, s, wall, roof, r) { box(g, x - 4 * s, y - 6 * s, 8 * s, 6 * s, wall, r, { lw: 0.5 }); shape(g, [[x - 5 * s, y - 6 * s], [x, y - 10 * s], [x + 5 * s, y - 6 * s]], roof, r, { lw: 0.5 }); }
  function pineSil(g, x, y, s, col, r) { shape(g, [[x - 4 * s, y], [x, y - 14 * s], [x + 4 * s, y]], col, r, { j: 0.4, lw: 0.5 }); }
  // ---- looks: a place in a season, e.g. 'jaipur:garmi' ----
  const LOOK = {};
  function look(rid) {
    if (LOOK[rid]) return LOOK[rid];
    const [pid, sid] = rid.split(':'), p = PLACES[PID[pid]], S = seasonAt(p, sid), tint = c => mix(c, S.tint[0], S.tint[1]), sk = S.sky.map((c, i) => mix(c, p.skyMix[0], p.skyMix[1] * (i === 0 ? 0.8 : 1)));
    const wet = sid === 'barsaat', ground = tint(p.ground);
    return LOOK[rid] = { p, S, sky: sk, sun: wet ? [0.6, 0.3, 14] : sid === 'garmi' ? [0.68, 0.24, 30] : [p.sea === 1 ? 0.72 : 0.3, 0.46, 30], sunCol: S.sunCol, glow: S.glow, cloud: p.lit ? mix(S.cloud, sk[1], 0.45) : S.cloud, fog: p.lit ? mix(S.fog, sk[2], 0.4) : S.fog, light: S.glow,
      leaf: S.leaf, leafDk: dk(S.leaf[0], 0.3), bloom: S.bloom, snow: !!S.snow, lit: !!p.lit || S.foggy, tint, ground, groundDk: dk(ground, 0.05),
      water: p.water ? p.water.map(c => mix(c, wet ? '#5a6a74' : sid === 'sard' && p.lake ? '#c8dce8' : S.sky[0], wet ? 0.35 : 0.15)) : null, mid: tint(p.back[1][1].col || p.ground) };
  }
  // ---- horizon layers: each paints one strip that tiles; o comes from the place ----
  const at = (pts, x) => pts[Math.min(pts.length - 1, Math.max(0, Math.round(x / 6)))][1];
  function clipTo(g, pts, w, h, fn) { g.save(); g.beginPath(); g.moveTo(0, h); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(w, h); g.closePath(); g.clip(); fn(); g.restore(); }
  function palmSil(g, x, y, s, col, r) {
    const lean = (r() - 0.5) * 10 * s; g.strokeStyle = dk(col, 0.35); g.lineWidth = 1.8 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * 0.2, y - 12 * s, x + lean, y - 24 * s); g.stroke();
    for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.02 + i / 6 * 0.96), L2 = 11 * s; g.strokeStyle = i % 2 ? col : dk(col, 0.15); g.lineWidth = 2.2 * s; g.beginPath(); g.moveTo(x + lean, y - 24 * s); g.quadraticCurveTo(x + lean + Math.cos(a) * L2 * 0.7, y - 24 * s + Math.sin(a) * L2 * 0.7 - 3 * s, x + lean + Math.cos(a) * L2 * 1.2, y - 24 * s + Math.sin(a) * L2 * 0.4 + 5 * s); g.stroke(); }
  }
  const snowTop = (g, pts, w, deep) => { g.strokeStyle = 'rgba(250,252,255,0.9)'; g.lineWidth = deep; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1] + deep / 2) : g.moveTo(p[0], p[1] + deep / 2)); g.stroke(); };
  const windows = (g, x, y, bw, bh, r, p, col = '#ffd27a') => { for (let yy = y + 6; yy < y + bh - 5; yy += 9) for (let xx = x + 4; xx < x + bw - 5; xx += 8) if (r() < p) { g.fillStyle = rgba(col, 0.5 + r() * 0.4); g.fillRect(xx, yy, 3.5, 4.5); } };
  const LAYERS = {
    peaks(g, w, h, r, L, o) { // a high range; the snow line drops in winter
      const list = [], n = 7, up = o.big ? 45 : 10; for (let i = 0; i < n; i++) list.push([i * w / n + r() * 90, up + 90 + r() * 80, 130 + r() * 80]);
      const pts = peaks(w, h - 60, list, r), col = mix(o.col, L.sky[0], 0.2); band(g, w, h, pts, col, r);
      clipTo(g, pts, w, h, () => {
        const line = h - 60 - (L.snow ? 40 : 92), sy = x => line + Math.sin(x / 23) * 9 + Math.sin(x / 9) * 4 + Math.sin(x / 61) * 11; g.fillStyle = L.p.lit ? '#e8dce8' : '#fbf4ee'; g.globalAlpha = 0.94; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 6) g.lineTo(x, sy(x)); g.lineTo(w, 0); g.closePath(); g.fill(); g.globalAlpha = 1;
        for (const [px, ph, pw] of list) { const top = h - 60 - ph; g.fillStyle = rgba('#6a7aa8', 0.28); g.beginPath(); g.moveTo(px, top - 4); for (let k = 1; k <= 6; k++) g.lineTo(px + pw * k / 7 * 0.5 + (k % 2 ? -10 : 6), top + ph * k / 7); g.lineTo(px + pw * 0.95, h - 60); g.lineTo(px + pw, top + ph * 0.6); g.closePath(); g.fill(); } // the shaded faces
        lightSide(g, w, h, L.glow, L.sun[0], 0.35);
      }); mistFoot(g, w, h, L.fog, h - 110);
    },
    hills(g, w, h, r, L, o) { band(g, w, h, ridge(w, h - 80, o.low ? 12 : 26, [[3, 1], [7, 0.3]], r), L.tint(o.col), r); mistFoot(g, w, h, L.fog, h - 95); },
    forest(g, w, h, r, L, o) { // slopes thick with conifers
      const pts = ridge(w, h - (o.near ? 44 : 78), o.near ? 16 : 30, [[3, 1], [7, 0.4], [13, 0.15]], r), col = L.tint(o.col); band(g, w, h, pts, col, r);
      for (let k = 0; k < 3; k++) for (let i = 0; i < 60; i++) { const x = r() * w, y = at(pts, x) + k * 14 + r() * 8, s = (o.near ? 1.5 : 0.9) + r() * 0.6; pineSil(g, x, y, s, dk(mix(o.col, '#2f5a40', 0.35), 0.1 + r() * 0.2), r); if (L.snow) shape(g, [[x - 2.4 * s, y - 7 * s], [x, y - 14 * s], [x + 2.4 * s, y - 7 * s]], '#f6f8fc', r, { edge: false, j: 0.3 }); }
      if (L.snow) snowTop(g, pts, w, 3); clipTo(g, pts, w, h, () => lightSide(g, w, h, L.light, L.sun[0], 0.22)); if (!o.near) mistFoot(g, w, h, L.fog, h - 75);
    },
    tea(g, w, h, r, L, o) {
      const pts = ridge(w, h - 44, 24, [[2, 1], [5, 0.5], [11, 0.15]], r), col = L.tint(o.col); band(g, w, h, pts, col, r);
      clipTo(g, pts, w, h, () => { g.strokeStyle = rgba(L.snow ? '#8fa89a' : '#3d6a35', 0.55); g.lineWidth = 3; g.setLineDash([5, 3]); for (let k = 1; k < 12; k++) { g.beginPath(); pts.forEach((p, i) => { const y = p[1] + k * 9 + Math.sin(p[0] / 40 + k) * 1.5; i ? g.lineTo(p[0], y) : g.moveTo(p[0], y); }); g.stroke(); } g.setLineDash([]); lightSide(g, w, h, L.light, L.sun[0], 0.28); });
      for (let i = 0; i < 30; i++) { const x = r() * w; pineSil(g, x, at(pts, x) + 4, 1.1 + r() * 0.7, '#3f6b4f', r); } for (let i = 0; i < 12; i++) { const x = r() * w; tinyHouse(g, x, at(pts, x) + 10 + r() * 8, 1.5, '#f4ede2', ['#b84a3a', '#4a6a8a', '#3a7a5a'][i % 3], r); }
    },
    chinars(g, w, h, r, L, o) {
      const pts = ridge(w, h - 44, 9, [[2, 1], [5, 0.4]], r); band(g, w, h, pts, L.tint(o.col), r); const A = L.S.id === 'sharad' ? ['#c8462a', '#e0742c', '#eaa83a', '#b83a2a'] : L.leaf;
      for (let i = 0; i < 70; i++) { const x = r() * w, y = at(pts, x) + r() * 10, s = 0.8 + r() * 0.8; box(g, x - 1.2, y - 8 * s, 2.4, 8 * s, '#5a4030', r, { edge: false }); if (L.snow) { g.strokeStyle = '#8a7a74'; g.lineWidth = 1; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y - 8 * s); g.lineTo(x + k * 4 * s, y - 20 * s); g.stroke(); } } else for (let k = 0; k < 4; k++) ell(g, x + (k - 1.5) * 5 * s, y - 13 * s - (k % 2) * 5 * s, 7 * s, 5.5 * s, A[(i + k) % A.length], r, { j: 1 }); }
      for (let i = 0; i < 8; i++) { const x = r() * w; tinyHouse(g, x, at(pts, x) + 12, 1.7, '#d8c0a0', '#6a5a54', r); }
    },
    bare(g, w, h, r, L, o) { // high desert: bare folded slopes, a gompa stacked on a spur
      const pts = ridge(w, h - (o.near ? 40 : 84), o.near ? 14 : 36, [[2, 1], [5, 0.5], [11, 0.25]], r), col = L.snow ? mix(o.col, '#eef2f8', 0.6) : o.col; band(g, w, h, pts, col, r);
      clipTo(g, pts, w, h, () => { for (let i = 0; i < 70; i++) { const x = r() * w, y = at(pts, x); g.strokeStyle = rgba(i % 2 ? '#7a5244' : '#f0d8b0', 0.3); g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10 - r() * 20, y + 30, x + 30 - r() * 60, y + 90); g.stroke(); } lightSide(g, w, h, L.light, L.sun[0], 0.3); });
      if (L.snow) snowTop(g, pts, w, 7); if (!o.near) mistFoot(g, w, h, L.fog, h - 60); if (o.mark) for (const f of [0.2, 0.68]) MARKS[o.mark](g, w * f, at(pts, w * f) + 6, 1, r, L);
    },
    fields(g, w, h, r, L, o) {
      const pts = ridge(w, h - 58, 8, [[2, 1], [5, 0.4]], r); band(g, w, h, pts, L.tint(o.col), r); const y2 = L.S.id === 'basant' || L.S.id === 'sard' ? '#f0cf38' : L.S.id === 'garmi' ? '#e2c06a' : '#b8d060';
      for (let i = 0; i < 60; i++) { const x = r() * w, y = h - 52 + r() * 44; box(g, x, y, 40 + r() * 90, 4 + r() * 5, r() < 0.65 ? y2 : '#a8c860', r, { edge: false, a: 0.85 }); }
      for (let i = 0; i < 22; i++) { const x = r() * w, y = at(pts, x) + 4, s = 0.9 + r() * 0.7; box(g, x - 1.5 * s, y - 10 * s, 3 * s, 10 * s, '#5a4030', r, { edge: false }); for (let k = 0; k < 4; k++) ell(g, x + (k - 1.5) * 7 * s, y - 14 * s - (k % 2) * 4 * s, 9 * s, 6 * s, L.leaf[k % 2], r, { j: 1 }); }
      if (o.mark) MARKS[o.mark](g, w * 0.4, h - 54, 1.1, r, L); mistFoot(g, w, h, L.fog, h - 50);
    },
    village(g, w, h, r, L, o) { const pts = ridge(w, h - 32, 6, [[3, 1]], r); band(g, w, h, pts, L.tint(o.col), r); for (let i = 0; i < 16; i++) tinyHouse(g, r() * w, h - 28 + r() * 6, 1.9, ['#f4e8d4', '#e8c89a', '#e9d8c0'][i % 3], ['#b0523a', '#a0482f', '#c8744a'][i % 3], r); for (let i = 0; i < 40; i++) ell(g, r() * w, h - 34 - r() * 8, 9 + r() * 9, 7 + r() * 5, L.leaf[i % 2], r, { j: 1.2 }); if (o.church) for (const f of [0.3, 0.8]) MARKS.church(g, w * f, h - 34, 1, r, L); },
    bushes(g, w, h, r, L, o) { const pts = ridge(w, h - (o.tall ? 50 : 34), 6, [[4, 1]], r); band(g, w, h, pts, L.tint(o.col), r); for (let i = 0; i < 70; i++) { const x = r() * w, s = o.tall ? 1.5 : 1; ell(g, x, at(pts, x) - 2 * s, 11 * s + r() * 6, 9 * s + r() * 4, L.leaf[i % 2], r, { j: 1.2 }); } if (o.mark) for (const f of [0.28, 0.78]) MARKS[o.mark](g, w * f, h - 48, 1, r, L); if (o.tall) mistFoot(g, w, h, L.fog, h - 70); },
    roofs(g, w, h, r, L, o) { // rooftops, water tanks, and the place's own landmark
      const base = o.mark ? 62 : 26; for (let x = 0; x < w;) { const bw = 30 + r() * 46, bh = base + r() * 42; box(g, x, h - bh, bw, bh, mix(o.cols[Math.floor(r() * o.cols.length)], L.sky[2], 0.12), r, { j: 1 }); for (let k = 0; k < 3; k++) if (r() < 0.75) { const wx = x + 5 + k * bw / 3; g.fillStyle = o.lit && r() < 0.7 ? rgba('#ffd07a', 0.9) : 'rgba(70,60,80,0.55)'; g.beginPath(); g.moveTo(wx, h - bh + 18); g.lineTo(wx, h - bh + 11); g.arc(wx + 2.5, h - bh + 11, 2.5, Math.PI, 0); g.lineTo(wx + 5, h - bh + 18); g.fill(); } if (r() < 0.25) box(g, x + bw * 0.5, h - bh - 8, 10, 8, '#3a3438', r, { j: 0.4 }); x += bw + r() * 4; }
      if (o.mark) for (const f of [0.26, 0.76]) MARKS[o.mark](g, w * f, h - 62, 1.15, r, L); lightSide(g, w, h, L.light, L.sun[0], 0.22); mistFoot(g, w, h, L.fog, h - 70);
    },
    fortridge(g, w, h, r, L, o) { // a long fort wall riding the ridge
      const pts = ridge(w, h - 100, 30, [[2, 1], [5, 0.35]], r), col = mix(o.col, L.sky[1], 0.25); band(g, w, h, pts, col, r);
      for (let x = 0; x < w; x += 12) { const y = at(pts, x); box(g, x, y - 9, 12, 13, mix('#e0b088', L.sky[1], 0.2), r, { lw: 0.4, j: 0.4 }); box(g, x + 1, y - 12, 4, 4, mix('#e0b088', L.sky[1], 0.2), r, { edge: false }); if (x % 168 === 0) { box(g, x - 5, y - 24, 18, 28, mix('#d8a078', L.sky[1], 0.15), r); ell(g, x + 4, y - 25, 9, 7, mix('#e8bc98', L.sky[1], 0.2), r); } } mistFoot(g, w, h, L.fog, h - 110);
    },
    skyline(g, w, h, r, L, o) { for (let x = 0; x < w;) { const bw = 22 + r() * 36, bh = o.low ? 46 + r() * 60 : 80 + r() * 130, bx = box(g, x, h - bh, bw, bh, mix(o.col, L.sky[1], r() * 0.35), r, { j: 0.8, lw: 0.6 }); windows(g, x, h - bh, bw, bh, r, 0.32); if (r() < 0.3) box(g, x + bw / 2 - 1, h - bh - 16, 2, 16, '#6a7088', r, { edge: false }); x += bw + 2 + r() * 9; } mistFoot(g, w, h, L.fog, h - (o.low ? 70 : 130)); },
    lights(g, w, h, r, L, o) { band(g, w, h, ridge(w, h - 30, 5, [[5, 1]], r), o.col, r); for (let i = 0; i < 34; i++) ell(g, r() * w, h - 34 - r() * 6, 11, 8, mix(L.leaf[0], o.col, 0.55), r, { j: 1 }); for (let i = 0; i < 60; i++) { const x = r() * w, y = h - 30 - r() * 14; g.fillStyle = rgba(['#ffcf7a', '#ff9a6a', '#fff0b0'][i % 3], 0.85); g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); g.fillStyle = rgba('#ffcf7a', 0.16); g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } },
    sea(g, w, h, r, L, o) { const y0 = h - 112, W2 = L.water || ['#4a9ab0', '#5aaac0'], gr = g.createLinearGradient(0, y0, 0, h); gr.addColorStop(0, mix(W2[0], L.sky[3], 0.42)); gr.addColorStop(0.5, W2[0]); g.fillStyle = gr; g.fillRect(0, y0, w, h); g.fillStyle = 'rgba(255,255,250,0.45)'; g.fillRect(0, y0, w, 1.4); for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,255,250,${0.15 + r() * 0.3})`; g.fillRect(r() * w, y0 + 3 + r() * 60, 8 + r() * 22, 1.3); } const sx = L.sun[0] * w; for (let i = 0; i < 40; i++) { g.fillStyle = rgba(L.glow, 0.4); g.fillRect(sx - 20 + r() * 40, y0 + 2 + r() * 50, 6 + r() * 14, 1.5); } for (let i = 0; i < (o.boats || 0); i++) { const x = (i + 0.3 + r() * 0.5) * w / o.boats, y = y0 + 6 + r() * 14; shape(g, [[x - 12, y - 3], [x + 13, y - 4], [x + 8, y + 2], [x - 8, y + 2]], '#5a3a34', r, { lw: 0.6 }); shape(g, [[x, y - 4], [x, y - 24], [x + 11, y - 6]], i % 2 ? '#f4ece0' : '#e8a04a', r, { lw: 0.5 }); } },
    palms(g, w, h, r, L, o) { // headlands with palms, open water between them
      for (const [a, b] of o.thick ? [[0, 1]] : [[0.02, 0.3], [0.46, 0.66], [0.82, 0.98]]) { const pts = [[a * w, h]]; for (let x = a * w; x <= b * w; x += 12) pts.push([x, h - 34 - Math.sin((x / w - a) / (b - a) * Math.PI) * 18 - (o.thick ? 4 : 0)]); pts.push([b * w, h]); shape(g, pts, L.tint(o.col), r, { j: 1 }); const n = Math.round((b - a) * (o.thick ? 110 : 80)); for (let i = 0; i < n; i++) { const u = r(), x = (a + (b - a) * u) * w; palmSil(g, x, h - 36 - Math.sin(u * Math.PI) * 16, 0.8 + r() * 0.7, mix(L.leaf[i % 2], '#2f6a44', 0.3), r); } }
    },
    cliffs(g, w, h, r, L, o) { for (const [a, b, top] of [[0.0, 0.4, 70], [0.55, 0.92, 54]]) { const pts = [[a * w, h]]; for (let x = a * w; x <= b * w; x += 10) { const u = (x / w - a) / (b - a); pts.push([x, h - 40 - top * Math.min(1, Math.sin(u * Math.PI) * 2.2) + r() * 3]); } pts.push([b * w, h]); shape(g, pts, mix(o.col, L.sky[1], 0.15), r, { j: 1.5 }); for (let i = 2; i < pts.length - 1; i++) { ell(g, pts[i][0], pts[i][1], 9, 5, mix(o.top, L.sky[1], 0.1), r, { edge: false }); if (r() < 0.45) palmSil(g, pts[i][0], pts[i][1], 0.7 + r() * 0.4, o.top, r); g.strokeStyle = rgba('#7a3a28', 0.3); g.lineWidth = 2; g.beginPath(); g.moveTo(pts[i][0], pts[i][1] + 8); g.lineTo(pts[i][0] + r() * 6, h); g.stroke(); } } mistFoot(g, w, h, L.fog, h - 60); },
    dunes(g, w, h, r, L, o) { for (const [a, b] of o.low ? [[0, 1]] : [[0.05, 0.4], [0.6, 0.9]]) { const pts = [[a * w, h]]; for (let x = a * w; x <= b * w; x += 12) { const u = (x / w - a) / (b - a); pts.push([x, h - 34 - (o.low ? 3 + Math.sin(u * 6.28 * 4) * 3 : Math.sin(u * Math.PI) * 18)]); } pts.push([b * w, h]); shape(g, pts, L.tint(o.col), r, { j: 1 }); } for (let i = 0; i < 30; i++) { const x = r() * w; if (!o.low) continue; g.strokeStyle = rgba('#8a9a58', 0.7); g.lineWidth = 1.4; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x, h - 34); g.lineTo(x + (k - 2) * 3, h - 43 - r() * 4); g.stroke(); } } if (o.mark) MARKS[o.mark](g, w * 0.22, h - 50, 1, r, L); if (o.mark) MARKS[o.mark](g, w * 0.75, h - 48, 0.8, r, L); },
  };
  // landmark silhouettes, kept soft and small: the place on the horizon
  const MARKS = {
    hawamahal(g, x, y, s, r, L) { const c1 = '#e8907a'; for (let i = -3; i <= 3; i++) { const hh = (64 - Math.abs(i) * 11) * s, X = x + i * 11 * s; box(g, X - 5.5 * s, y - hh, 11 * s, hh, i % 2 ? c1 : '#dc7e6a', r, { lw: 0.6, j: 0.5 }); ell(g, X, y - hh, 5.5 * s, 4.5 * s, '#f4c4a8', r, { lw: 0.5 }); for (let k = 0; k < hh / (11 * s) - 1; k++) { g.fillStyle = 'rgba(110,40,40,0.55)'; g.fillRect(X - 2 * s, y - hh + (6 + k * 11) * s, 4 * s, 6 * s); } } },
    domes(g, x, y, s, r, L) { const c = mix('#f4ede0', L.sky[2], 0.15); box(g, x - 30 * s, y - 22 * s, 60 * s, 24 * s, c, r); for (const [d, q] of [[0, 1.5], [-22, 0.7], [22, 0.7]]) { shape(g, [[x + (d - 10 * q) * s, y - 22 * s], [x + (d - 11 * q) * s, y - (22 + 9 * q) * s], [x + (d - 5 * q) * s, y - (22 + 17 * q) * s], [x + d * s, y - (22 + 24 * q) * s], [x + (d + 5 * q) * s, y - (22 + 17 * q) * s], [x + (d + 11 * q) * s, y - (22 + 9 * q) * s], [x + (d + 10 * q) * s, y - 22 * s]], q > 1 ? mix('#f2d48a', L.sky[2], 0.15) : c, r); } g.fillStyle = 'rgba(80,60,70,0.4)'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(x + i * 11 * s, y - 10 * s, 3 * s, Math.PI, 0); g.rect(x + i * 11 * s - 3 * s, y - 10 * s, 6 * s, 11 * s); g.fill(); } for (const d of [-34, 34]) { box(g, x + d * s - 2 * s, y - 52 * s, 4 * s, 54 * s, c, r, { lw: 0.5 }); ell(g, x + d * s, y - 54 * s, 3.5 * s, 4 * s, c, r, { lw: 0.5 }); } },
    arch(g, x, y, s, r, L) { const c = mix('#d8b088', L.sky[2], 0.2); box(g, x - 22 * s, y - 60 * s, 15 * s, 64 * s, c, r); box(g, x + 7 * s, y - 60 * s, 15 * s, 64 * s, c, r); shape(g, [[x - 8 * s, y - 60 * s], [x + 8 * s, y - 60 * s], [x + 8 * s, y - 34 * s], [x + 5 * s, y - 41 * s], [x, y - 44 * s], [x - 5 * s, y - 41 * s], [x - 8 * s, y - 34 * s]], c, r); box(g, x - 25 * s, y - 68 * s, 50 * s, 9 * s, c, r); box(g, x - 16 * s, y - 74 * s, 32 * s, 7 * s, c, r); ell(g, x, y - 75 * s, 7 * s, 3 * s, c, r); },
    bridge(g, x, y, s, r, L) { const c = mix('#7a7a94', L.sky[2], 0.15), ln = (a, b, d, e, lw) => { g.strokeStyle = c; g.lineWidth = lw * s; g.beginPath(); g.moveTo(x + a * s, y + b * s); g.lineTo(x + d * s, y + e * s); g.stroke(); }; ln(-120, 0, 120, 0, 5); for (const m of [-1, 1]) { ln(m * 62, 2, m * 62, -84, 6); ln(m * 62, -84, m * 120, -14, 3.5); ln(m * 62, -84, m * 22, -36, 3.5); for (let i = 1; i < 6; i++) { ln(m * (62 + i * 10), -84 + i * 12, m * (62 + i * 10), 0, 1.4); ln(m * (62 + i * 10), -84 + i * 12, m * (62 + (i - 1) * 10), 0, 1.1); ln(m * (62 - i * 8), -84 + i * 10, m * (62 - i * 8), 0, 1.4); } } ln(-22, -36, 22, -36, 3.5); for (let i = -11; i < 12; i++) { g.fillStyle = '#ffd88a'; g.beginPath(); g.arc(x + i * 10 * s, y - 4 * s, 1.5 * s, 0, 7); g.fill(); } },
    church(g, x, y, s, r, L) { const c = '#fbf7ee'; box(g, x - 16 * s, y - 26 * s, 32 * s, 30 * s, c, r); shape(g, [[x - 18 * s, y - 26 * s], [x, y - 42 * s], [x + 18 * s, y - 26 * s]], c, r); for (const d of [-18, 18]) { box(g, x + d * s - 5 * s, y - 38 * s, 10 * s, 42 * s, c, r); shape(g, [[x + d * s - 6 * s, y - 38 * s], [x + d * s, y - 50 * s], [x + d * s + 6 * s, y - 38 * s]], '#b0523a', r); } g.fillStyle = '#4a7a9a'; g.fillRect(x - 4 * s, y - 12 * s, 8 * s, 16 * s); g.beginPath(); g.arc(x, y - 24 * s, 3.5 * s, 0, 7); g.fill(); g.fillStyle = '#6a5a54'; g.fillRect(x - 0.8 * s, y - 52 * s, 1.6 * s, 11 * s); g.fillRect(x - 3.5 * s, y - 49 * s, 7 * s, 1.5 * s); },
    ruins(g, x, y, s, r, L) { const c = '#b89a80'; shape(g, [[x - 34 * s, y + 4 * s], [x - 34 * s, y - 20 * s], [x - 26 * s, y - 30 * s], [x - 20 * s, y - 24 * s], [x - 12 * s, y - 34 * s], [x, y - 48 * s], [x + 10 * s, y - 36 * s], [x + 16 * s, y - 22 * s], [x + 26 * s, y - 26 * s], [x + 34 * s, y + 4 * s]], c, r, { j: 1.5 }); g.fillStyle = mix(L.sky[3], '#8a7a70', 0.15); for (const d of [-22, 0, 21]) { g.beginPath(); g.arc(x + d * s, y - 12 * s, 4.5 * s, Math.PI, 0); g.rect(x + (d - 4.5) * s, y - 12 * s, 9 * s, 16 * s); g.fill(); } },
    gompa(g, x, y, s, r, L) { for (const [dx, dy, w2, h2] of [[-34, 0, 30, 18], [-8, 0, 40, 24], [26, 0, 24, 16], [-24, -18, 34, 18], [8, -22, 30, 18], [-8, -36, 26, 18]]) { box(g, x + dx * s, y + (dy - h2) * s, w2 * s, h2 * s, '#f6efe4', r, { lw: 0.7 }); box(g, x + dx * s, y + (dy - h2) * s, w2 * s, 4 * s, '#8a3a34', r, { edge: false }); g.fillStyle = '#4a3436'; for (let i = 4; i < w2 - 4; i += 7) g.fillRect(x + (dx + i) * s, y + (dy - h2 + 7) * s, 3 * s, 5 * s); } g.fillStyle = '#e8b83a'; g.fillRect(x + 3 * s, y - 64 * s, 4 * s, 10 * s); },
  };
  function buildBack(rid) {
    const L = look(rid), r = mul(hash(rid) + 3), LW = 1280, LH = 300, out = {}, wet = L.S.weather === 'rain';
    { const S = mk(480, 340), g = S.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 340);
      L.sky.forEach((c, i) => gr.addColorStop(i / (L.sky.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, 480, 340);
      for (let i = 0; i < 18; i++) { const x = r() * 480, y = r() * 300, rr = 30 + r() * 70; const b = g.createRadialGradient(x, y, 0, x, y, rr); b.addColorStop(0, rgba(r() < 0.5 ? L.sky[1] : L.sky[2], wet ? 0.3 : 0.18)); b.addColorStop(1, rgba(L.sky[1], 0)); g.fillStyle = b; g.fillRect(0, 0, 480, 340); }
      const [sx, sy, sr] = L.sun, X = sx * 480, Y = sy * 340, gl = g.createRadialGradient(X, Y, 0, X, Y, sr * 5);
      gl.addColorStop(0, rgba(L.glow, wet ? 0.35 : 0.75)); gl.addColorStop(0.3, rgba(L.glow, wet ? 0.12 : 0.3)); gl.addColorStop(1, rgba(L.glow, 0)); g.fillStyle = gl; g.fillRect(0, 0, 480, 340);
      if (!wet) { g.fillStyle = L.sunCol; g.globalAlpha = L.S.foggy ? 0.5 : 0.9; g.beginPath(); g.arc(X, Y, sr * 0.55, 0, 7); g.fill(); g.globalAlpha = 1; }
      grainOn(g, 480, 340, 0.35); out.sky = S; }
    { const C = mk(LW, 170), g = C.getContext('2d'), N = wet ? 14 : L.p.dry || L.S.id === 'garmi' ? 4 : 7;
      for (let i = 0; i < N; i++) { const cx = 80 + i * (LW / N) + r() * 60, cy = 40 + r() * 80, n = 4 + Math.floor(r() * 4), big = wet ? 1.5 : 1;
        for (let k = 0; k < n; k++) ell(g, cx + (k - n / 2) * 26 * big + r() * 10, cy - Math.sin(k / (n - 1) * Math.PI) * 18 + r() * 6, (30 + r() * 20) * big, (14 + r() * 8) * big, L.cloud, r, { a: wet ? 0.6 : 0.55, edge: false, j: 3 });
        g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(wet ? '#2e3848' : L.glow, 0.25); g.fillRect(cx - 160, cy + 2, 320, 30); g.restore(); }
      grainOn(g, LW, 170, 0.25); out.clouds = C; }
    ['far', 'mid', 'near'].forEach((k, i) => { const cv = mk(LW, LH), g = cv.getContext('2d'), [type, o] = L.p.back[i]; LAYERS[type](g, LW, LH, r, L, o); if (L.snow && k !== 'far') { /* layers add their own snow */ } grainOn(g, LW, LH, 0.4); out[k] = cv; });
    { const F = mk(1024, 70), g = F.getContext('2d');
      for (let i = 0; i < 18; i++) { const x = r() * 1024, y = 25 + r() * 25, rx = 60 + r() * 120; for (const dx of [0, -1024, 1024]) { const b = g.createRadialGradient(x + dx, y, 0, x + dx, y, rx); b.addColorStop(0, rgba(L.fog, 0.55)); b.addColorStop(1, rgba(L.fog, 0)); g.fillStyle = b; g.save(); g.translate(x + dx, y); g.scale(1, 0.22); g.translate(-(x + dx), -y); g.fillRect(x + dx - rx, y - rx, rx * 2, rx * 2); g.restore(); } }
      out.fog = F; }
    return out;
  }
  const back = rid => { if (!BACK[rid]) { const ks = Object.keys(BACK); if (ks.length > 2) delete BACK[ks[0]]; BACK[rid] = buildBack(rid); } return BACK[rid]; }; // three kept at most: these are big images
  function strip(g, img, off, y, h, W) { const sw = img.width * h / img.height, x = -(((off % 1) + 1) % 1) * sw; for (let k = 0; x + k * sw < W; k++) g.drawImage(img, x + k * sw, y, sw, h); }
  // the backdrop behind the road: sky, clouds, three hill layers and two mist bands
  function backdrop(g, rid, W, H, hy, offs, t, lite) {
    const B = back(rid), drift = RM ? 0 : t * tune('fog_drift');
    g.drawImage(B.sky, 0, 0, B.sky.width, B.sky.height, -10, -10, W + 20, Math.max(hy + 70, H * 0.62));
    strip(g, B.clouds, offs[0] * 0.6 + drift / 2600, hy - 270, 170, W);
    strip(g, B.far, offs[0], hy - 240, 300, W);
    if (!lite) { g.globalAlpha = 0.6; strip(g, B.fog, offs[0] * 1.5 + drift / 1024, hy - 78, 60, W); g.globalAlpha = 1; }
    strip(g, B.mid, offs[1], hy - 280, 300, W);
    g.globalAlpha = 0.55; strip(g, B.fog, offs[1] * 1.3 - drift / 1400 + 0.37, hy - 58, 56, W); g.globalAlpha = 1;
    strip(g, B.near, offs[2], hy - 290, 300, W);
  }
  function thumb(g, rid, x, y, w, h) { const B = back(rid); g.drawImage(B.sky, x, y, w, h); g.drawImage(B.far, 0, 0, 640, 300, x, y + h * 0.18, w, h * 0.7); g.drawImage(B.mid, 200, 0, 640, 300, x, y + h * 0.28, w, h * 0.7); g.drawImage(B.near, 400, 0, 640, 300, x, y + h * 0.36, w, h * 0.7); }

  // ---- painted scenery: drawn once per look into a small image, then stamped ----
  // each draw(g, s, rid, r) paints in units: x from -50 to 50 across the sprite's width, y up from 0 at its foot
  const SC = {};
  const def = (type, o) => { SC[type] = Object.assign({ pad: 8, key: s => '' }, o); };
  const k3 = s => (s.k || 0) % 3;
  // ---- Scooter Safar's own roadside ----
  def('tree', { sway: 1, key: k3, draw(g, s, rid, r) { const L = look(rid); shape(g, [[-6, 0], [-4, -50], [4, -50], [7, 0]], '#6a4a32', r); const blobs = [[-24, -70, 28], [24, -72, 28], [0, -94, 30], [-10, -80, 26], [14, -86, 24]]; if (L.snow) { g.strokeStyle = '#7a6458'; g.lineWidth = 3; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(k * 7, -74, k * 13, -98 + Math.abs(k) * 8); g.stroke(); } return; } blobs.forEach(([x, y, rr], i) => ell(g, x, y, rr, rr * 0.82, i % 2 ? L.leaf[1] : L.leaf[0], r, { j: 3 })); if (L.bloom && s.k % 3 < 2) blossom(g, r, L.bloom, 34, 26, -86); for (let i = 0; i < 3; i++) ell(g, -16 + r() * 22, -104 + r() * 20, 6 + r() * 4, 4, rgba(L.light, 0.25), r, { edge: false, j: 1 }); } });
  function blossom(g, r, col, rx, ry, cy0, n = 15) { for (let k = 0; k < n; k++) { const a = r() * 6.28, d = Math.sqrt(r()), cx = Math.cos(a) * rx * d, cy = cy0 + Math.sin(a) * ry * d; for (let i = 0; i < 12; i++) { g.fillStyle = rgba(r() < 0.75 ? col : lt(col, 0.4), 0.88); g.beginPath(); g.arc(cx + (r() - 0.5) * 16, cy + (r() - 0.5) * 11, 1.3 + r() * 1.1, 0, 7); g.fill(); } } }
  def('bloomtree', { sway: 1, key: k3, draw(g, s, rid, r) { const c = ['#e0457a', '#d6309a', '#f28a4a'][s.k % 3]; for (const x of [-10, 0, 9]) shape(g, [[x - 2, 0], [x * 1.6 - 2, -50], [x * 1.6 + 2, -50], [x + 2, 0]], '#7a5a42', r, { lw: 0.5 }); for (const [x, y, q] of [[-20, -60, 24], [20, -62, 24], [0, -80, 26]]) ell(g, x, y, q, q * 0.75, look(rid).leaf[0], r, { j: 2 }); blossom(g, r, c, 36, 24, -72, 22); } });
  def('rhodo', { sway: 1, key: k3, draw(g, s, rid, r) { const L = look(rid); shape(g, [[-5, 0], [-3, -50], [4, -50], [6, 0]], '#6a4a3a', r); for (const [x, y, q] of [[-22, -62, 24], [22, -64, 24], [0, -86, 27]]) ell(g, x, y, q, q * 0.8, '#3f7048', r, { j: 2 }); if (L.S.id === 'basant') blossom(g, r, s.k % 2 ? '#e0345a' : '#f07aa8', 38, 28, -74, 24); } });
  def('palm', { sway: 1.4, pad: 26, key: k3, draw(g, s, rid, r) { const b = [10, -14, 6][s.k % 3], tx = b * 1.6, T = -178; g.strokeStyle = '#8a6a4a'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(b * 0.2, -90, tx, T); g.stroke(); g.strokeStyle = rgba('#4a3424', 0.5); g.lineWidth = 1; for (let i = 1; i < 18; i++) { const t = i / 18, x = 2 * (1 - t) * t * b * 0.2 + t * t * tx, y = 2 * (1 - t) * t * -90 + t * t * T; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y - 1.5); g.stroke(); }
    for (let i = 0; i < 11; i++) { const a = -Math.PI * 1.12 + i / 10 * Math.PI * 1.24, R = 54, ex = tx + Math.cos(a) * R, ey = T + Math.sin(a) * R * 0.6 + 26, mx = tx + Math.cos(a) * R * 0.6, my = T + Math.sin(a) * R - 8, c = ['#4f8a44', '#3f7a3c', '#6a9c4c'][i % 3]; for (let k = 2; k < 16; k++) { const t = k / 15, x = (1 - t) * (1 - t) * tx + 2 * (1 - t) * t * mx + t * t * ex, y = (1 - t) * (1 - t) * T + 2 * (1 - t) * t * my + t * t * ey; g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 4 - 3, y + 13 * (1.1 - t * 0.5)); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 4 + 3, y + 11 * (1.1 - t * 0.5)); g.stroke(); } g.strokeStyle = dk(c, 0.2); g.lineWidth = 1.6; g.beginPath(); g.moveTo(tx, T); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); } for (const [x, y] of [[-6, 6], [4, 8], [0, 3]]) ell(g, tx + x, T + y, 5, 5.5, '#a8823a', r, { lw: 0.6 }); } });
  def('banana', { sway: 1.2, key: k3, draw(g, s, rid, r) { for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + i / 6 * 0.76), x = Math.cos(a) * 42, y = -40 + Math.sin(a) * 52; shape(g, [[-2, -20], [x * 0.5 - 8, y * 0.6 - 22], [x, y], [x * 0.5 + 8, y * 0.6 - 10], [2, -20]], i % 2 ? '#6fae4a' : '#559a44', r, { j: 1.5 }); } shape(g, [[-6, 0], [-4, -38], [4, -38], [6, 0]], '#8aa05a', r); } });
  def('chinar', { sway: 0.8, key: k3, draw(g, s, rid, r) { const L = look(rid), A = L.S.id === 'sharad' ? ['#c8402a', '#e0702a', '#f0a83a', '#a8322a'] : [L.leaf[0], L.leaf[1], dk(L.leaf[0], 0.15)]; shape(g, [[-9, 0], [-6, -40], [-22, -70], [-16, -72], [0, -48], [18, -74], [23, -70], [8, -40], [10, 0]], '#8a6c54', r); if (L.snow) { g.strokeStyle = '#8a7468'; g.lineWidth = 2.4; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(k * 3, -60); g.lineTo(k * 11, -110 + Math.abs(k) * 7); g.stroke(); } return; } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, q = i % 2; ell(g, Math.cos(a) * (q ? 32 : 18), -84 + Math.sin(a) * (q ? 24 : 12), 18, 14, A[i % A.length], r, { j: 3.5 }); } for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 46; g.fillStyle = rgba(A[i % A.length], 0.9); const x = Math.cos(a) * d, y = -84 + Math.sin(a) * d * 0.75; g.beginPath(); for (let k = 0; k < 5; k++) { const b = k / 5 * 6.28; g.lineTo(x + Math.cos(b) * 3, y + Math.sin(b) * 3); g.lineTo(x + Math.cos(b + 0.6) * 1.3, y + Math.sin(b + 0.6) * 1.3); } g.fill(); } if (L.S.id === 'sharad') for (let i = 0; i < 16; i++) ell(g, (r() - 0.5) * 80, -2 - r() * 3, 3, 1.4, A[i % 4], r, { edge: false }); } });
  def('poplar', { sway: 1, key: k3, draw(g, s, rid, r) { const L = look(rid), c = L.S.id === 'sharad' ? ['#eab83a', '#f4d060'] : L.leaf; shape(g, [[-5, 0], [-3, -60], [3, -60], [5, 0]], '#b8a890', r); if (L.snow) { g.strokeStyle = '#a89888'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const m = i % 2 ? 1 : -1; g.beginPath(); g.moveTo(0, -50 - i * 26); g.lineTo(m * 16, -90 - i * 26); g.stroke(); } g.beginPath(); g.moveTo(0, -50); g.lineTo(0, -380); g.stroke(); return; } for (let i = 0; i < 11; i++) ell(g, (r() - 0.5) * 12, -60 - i * 31, 30 - Math.abs(i - 4) * 2.6, 27, c[i % 2], r, { j: 3 }); } });
  def('kash', { sway: 2, key: k3, draw(g, s, rid, r) { for (let i = 0; i < 26; i++) { const x = -40 + r() * 80, hh = 50 + r() * 42, b = (r() - 0.35) * 16; g.strokeStyle = i % 2 ? '#8aa058' : '#a8b068'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x, -hh * 0.6, x + b, -hh); g.stroke(); for (let k = 0; k < 4; k++) ell(g, x + b + k * 1.4, -hh - k * 4, 2.6, 4.6, '#fbf6ee', r, { edge: false, a: 0.9, j: 0.6 }); } } });
  function arches(g, r, x0, x1, y, n, w, h, col) { for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * 0.6); g.quadraticCurveTo(x - w / 2, y - h * 0.9, x, y - h); g.quadraticCurveTo(x + w / 2, y - h * 0.9, x + w / 2, y - h * 0.6); g.lineTo(x + w / 2, y); g.fill(); } }
  function haveli(g, s, rid, r, fl) { const c = ['#e8947e', '#dc8470', '#eea890'][s.k % 3], H = fl * 38 + 12, wh = '#fbeee0'; box(g, -50, -H, 100, H, c, r, { j: 1 }); for (let f = 0; f < fl; f++) { const y = -f * 38; arches(g, r, -46, 46, y - 5, f ? 5 : 3, f ? 11 : 20, f ? 22 : 30, f ? 'rgba(86,40,44,0.7)' : 'rgba(70,40,40,0.75)'); g.strokeStyle = wh; g.lineWidth = 1.3; for (let i = 0; i < (f ? 5 : 3); i++) { const n = f ? 5 : 3, x = -46 + (i + 0.5) * 92 / n, w = f ? 7.5 : 12, h = f ? 25 : 33; g.beginPath(); g.moveTo(x - w, y - 5); g.lineTo(x - w, y - h * 0.65); g.quadraticCurveTo(x, y - h * 1.3, x + w, y - h * 0.65); g.lineTo(x + w, y - 5); g.stroke(); } box(g, -50, y - 39, 100, 3, wh, r, { edge: false }); } for (const x of [-38, 0, 38]) { box(g, x - 8, -H - 10, 16, 10, c, r, { lw: 0.6 }); ell(g, x, -H - 11, 9, 8, wh, r); box(g, x - 0.7, -H - 24, 1.4, 6, '#b0603a', r, { edge: false }); } if (s.k % 2) { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#f2a20d' : '#e8402a'; g.beginPath(); g.arc(-40 + i * 10, -38 + Math.sin(i / 8 * Math.PI) * 5, 2, 0, 7); g.fill(); } } }
  def('haveli', { res: 480, key: k3, draw: (g, s, rid, r) => haveli(g, s, rid, r, 3) }); def('haveli2', { key: k3, draw: (g, s, rid, r) => haveli(g, s, rid, r, 2) });
  def('gateway', { res: 700, key: () => '', draw(g, s, rid, r) { const c = '#e08a74', wh = '#fbeee0'; for (const m of [-1, 1]) { box(g, m * 42 - 8, -46, 16, 46, c, r); box(g, m * 42 - 5, -30, 10, 14, wh, r, { lw: 0.4 }); arches(g, r, m * 42 - 4, m * 42 + 4, -17, 1, 6, 11, '#8a4a48'); ell(g, m * 42, -48, 8, 6, wh, r); } shape(g, [[-36, -46], [36, -46], [36, -30], [30, -33], [18, -36], [0, -37.5], [-18, -36], [-30, -33], [-36, -30]], c, r); box(g, -36, -48, 72, 2.5, wh, r, { edge: false }); label(g, 'PADHARO', 0, -41.5, 5, wh, 900); for (const x of [-20, 0, 20]) ell(g, x, -49, 5, 4, wh, r, { lw: 0.5 }); } });
  def('matka', { key: k3, draw(g, s, rid, r) { for (const [x, y, q] of [[-26, -14, 15], [4, -14, 15], [32, -13, 13], [-11, -38, 13], [18, -37, 12]]) { ell(g, x, y, q, q * 0.9, '#b8603a', r); ell(g, x, y - q * 0.85, q * 0.5, 2.4, '#8a4028', r, { lw: 0.5 }); g.strokeStyle = '#f4e4c8'; g.lineWidth = 1; g.beginPath(); for (let i = -3; i < 3; i++) { g.moveTo(x + i * 4, y); g.lineTo(x + i * 4 + 2, y - 3); g.lineTo(x + i * 4 + 4, y); } g.stroke(); } } });
  def('shack', { key: k3, draw(g, s, rid, r) { for (const x of [-44, -14, 14, 42]) box(g, x - 1.5, -48, 3, 48, '#7a5a3a', r, { lw: 0.5 }); box(g, -44, -20, 88, 20, ['#3aa0a8', '#e87a4a', '#f2c24a'][s.k % 3], r); box(g, -46, -23, 92, 4, '#8a6a44', r); shape(g, [[-54, -46], [-30, -72], [30, -72], [54, -46], [46, -42], [-46, -42]], '#c8a35c', r, { j: 2 }); g.strokeStyle = rgba('#8a6a34', 0.5); g.lineWidth = 0.8; for (let i = -48; i < 50; i += 5) { g.beginPath(); g.moveTo(i, -44); g.lineTo(i * 0.6, -70); g.stroke(); } box(g, -22, -64, 44, 12, '#fbf0d8', r); label(g, ['SUSEGAD', 'SEA BREEZE', 'COCO CAFE'][s.k % 3], 0, -58, 6.5, '#b0482f', 900); for (let i = 0; i < 4; i++) ell(g, -30 + i * 20, -27, 3, 4, ['#7ab04a', '#f2a20d', '#e8402a', '#7ab04a'][i], r, { lw: 0.4 }); } });
  def('villa', { key: k3, draw(g, s, rid, r) { const c = ['#f2c84a', '#6ab0c0', '#e8907a'][s.k % 3]; box(g, -44, -44, 88, 44, c, r); shape(g, [[-52, -42], [-30, -68], [30, -68], [52, -42]], '#b0523a', r); g.strokeStyle = rgba('#6a2a1a', 0.4); g.lineWidth = 0.8; for (let x = -46; x < 48; x += 5) { g.beginPath(); g.moveTo(x, -43); g.lineTo(x * 0.62, -67); g.stroke(); } arches(g, r, -42, 42, 0, 3, 18, 32, 'rgba(60,44,52,0.6)'); g.strokeStyle = '#fffaf0'; g.lineWidth = 2; for (const x of [-28, 0, 28]) { g.beginPath(); g.moveTo(x - 10, 0); g.lineTo(x - 10, -20); g.quadraticCurveTo(x, -40, x + 10, -20); g.lineTo(x + 10, 0); g.stroke(); } for (let i = 0; i < 12; i++) ell(g, -48 + i * 4, -3 - r() * 8, 4, 4, i % 3 ? '#5a9a4a' : '#e0457a', r, { edge: false }); } });
  def('umbrella', { sway: 0.5, key: k3, draw(g, s, rid, r) { const c = ['#e8402a', '#2f8fb0', '#f2a20d'][s.k % 3]; box(g, -1.5, -92, 3, 92, '#8a6a4a', r, { lw: 0.5 }); for (let i = 0; i < 6; i++) { const a = -48 + i * 16; shape(g, [[0, -98], [a, -66], [a + 8, -62], [a + 16, -66]], i % 2 ? '#fbf4e4' : c, r, { lw: 0.5 }); } shape(g, [[-40, -6], [10, -10], [26, -30], [30, -28], [16, -4], [-40, 0]], c, r); } });
  def('boat', { key: k3, draw(g, s, rid, r) { const c = ['#2f7fa0', '#d8502f', '#2a8a5a'][s.k % 3]; shape(g, [[-50, -22], [-38, -16], [38, -16], [52, -28], [36, 0], [-34, 0]], c, r); g.strokeStyle = '#fbf0d8'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-44, -16); g.lineTo(44, -17); g.stroke(); box(g, -4, -72, 3, 56, '#6a4a32', r, { lw: 0.5 }); shape(g, [[0, -70], [0, -24], [30, -26]], '#f6ecd8', r); label(g, 'JAL RANI', -14, -8, 6, '#fbf0d8', 800); } });
  def('shikara', { key: k3, draw(g, s, rid, r) { shape(g, [[-54, -16], [-34, -8], [34, -8], [54, -16], [34, 0], [-34, 0]], '#9a6a3c', r); for (const x of [-18, 18]) box(g, x - 1, -34, 2, 26, '#c8402e', r, { edge: false }); shape(g, [[-24, -34], [-18, -42], [18, -42], [24, -34]], ['#e8b83a', '#d8402e', '#3a8a6a'][s.k % 3], r); for (let i = 0; i < 5; i++) ell(g, -14 + i * 7, -11, 4, 3, ['#e8402a', '#f2c20d', '#e86aa0'][i % 3], r, { edge: false }); } });
  def('houseboat', { key: k3, draw(g, s, rid, r) { shape(g, [[-52, -14], [52, -14], [42, 0], [-42, 0]], '#7a4c2c', r); box(g, -42, -40, 84, 27, '#b07c48', r); for (let i = 0; i < 6; i++) { box(g, -38 + i * 13, -34, 8, 14, rgba('#ffe0a0', 0.85), r, { lw: 0.5 }); } box(g, -46, -44, 92, 5, '#8a5a34', r); g.strokeStyle = '#5a3a24'; g.lineWidth = 1; for (let i = -42; i < 44; i += 4) { g.beginPath(); g.moveTo(i, -44); g.lineTo(i, -50); g.stroke(); } box(g, -20, -56, 40, 8, '#f6ead0', r, { lw: 0.5 }); label(g, 'GULNAAR', 0, -52, 5.5, '#8a3a2a', 900); } });
  def('seawall', { key: k3, draw(g, s, rid, r) { for (let i = 0; i < 7; i++) { const x = -44 + i * 15, y = -8 - (i % 2) * 12; shape(g, [[x - 11, y + 9], [x - 4, y + 1], [x - 5, y - 11], [x + 4, y - 11], [x + 4, y], [x + 12, y + 8], [x + 5, y + 12], [x, y + 5], [x - 6, y + 13]], i % 2 ? '#a8a49c' : '#8f8c88', r, { j: 1 }); } for (let i = 0; i < 10; i++) ell(g, -46 + i * 10, -1, 7, 3, 'rgba(250,252,250,0.8)', r, { edge: false }); } });
  def('deco', { res: 520, key: k3, draw(g, s, rid, r) { const L = look(rid), c = mix(['#f0d8b0', '#b8d0cc', '#e8b8a0'][s.k % 3], L.sky[1], 0.2); box(g, -50, -116, 100, 116, c, r); box(g, -14, -134, 28, 134, lt(c, 0.25), r); for (let f = 0; f < 5; f++) { const y = -22 - f * 22; for (const x of [-46, 16]) { g.fillStyle = r() < 0.55 ? rgba('#ffd07a', 0.9) : 'rgba(54,60,84,0.7)'; rr(g, x, y - 12, 30, 10, 5); g.fill(); box(g, x - 2, y - 1, 34, 3, '#fbf2e0', r, { edge: false }); } box(g, -3, y - 14, 6, 14, rgba('#ffd07a', 0.8), r, { edge: false }); } box(g, -46, -10, 92, 10, '#6a5a5a', r); box(g, -34, -16, 68, 7, '#b8402e', r); label(g, ['IRANI CAFE', 'SAGAR VILLA', 'NATRAJ COURT'][s.k % 3], 0, -12.3, 5.2, '#ffe9a0', 900); } });
  def('oldhouse', { res: 480, key: k3, draw(g, s, rid, r) { const c = ['#c8704a', '#d8a048', '#a85a50'][s.k % 3]; box(g, -50, -96, 100, 96, c, r, { j: 1.2 }); for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) { const x = -42 + i * 23, y = -50 - f * 40; box(g, x, y, 14, 24, r() < 0.6 ? rgba('#ffd888', 0.95) : '#4a3a40', r, { lw: 0.5 }); for (const m of [-5, 14]) box(g, x + m, y, 5, 24, '#2f7a5a', r, { lw: 0.4 }); } for (const y of [-24, -64]) { box(g, -52, y, 104, 4, '#4a3a38', r, { edge: false }); g.strokeStyle = '#3a2c2c'; g.lineWidth = 0.9; for (let x = -50; x < 51; x += 4) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 8); g.stroke(); } } box(g, -52, -100, 104, 6, '#e8d8bc', r); box(g, -40, -20, 80, 20, '#3a3238', r); for (let i = 0; i < 4; i++) box(g, -38 + i * 20, -17, 16, 17, rgba('#ffc870', 0.5), r, { lw: 0.4 }); } });
  def('pandal', { res: 520, key: k3, draw(g, s, rid, r) { const c = ['#c8303a', '#d8802a', '#7a3a8a'][s.k % 3]; box(g, -48, -58, 96, 58, c, r); for (let i = 0; i < 8; i++) shape(g, [[-48 + i * 12, -58], [-42 + i * 12, -58], [-42 + i * 12, 0], [-48 + i * 12, 0]], i % 2 ? '#f6e4c0' : c, r, { lw: 0.3 }); shape(g, [[-52, -56], [-30, -76], [-18, -74], [0, -104], [18, -74], [30, -76], [52, -56]], '#f2c24a', r); shape(g, [[-18, 0], [-18, -34], [0, -50], [18, -34], [18, 0]], '#5a2030', r); const gl = g.createRadialGradient(0, -20, 0, 0, -20, 22); gl.addColorStop(0, 'rgba(255,220,140,0.95)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gl; g.fillRect(-18, -42, 36, 42); for (let i = 0; i < 34; i++) { const x = -50 + i * 3; g.fillStyle = ['#fff0b0', '#ff9a7a', '#a0e8ff'][i % 3]; g.beginPath(); g.arc(x, -57 + Math.sin(i * 0.9) * 2.5, 1.3, 0, 7); g.fill(); } label(g, 'SHARAD UTSAV', 0, -65, 5.4, '#8a2030', 900); } });
  def('keralahouse', { key: k3, draw(g, s, rid, r) { box(g, -40, -34, 80, 34, '#f6eede', r); for (const x of [-34, -12, 12, 34]) box(g, x - 2, -34, 4, 34, '#7a4a30', r, { lw: 0.5 }); shape(g, [[-56, -30], [-34, -58], [-20, -58], [0, -78], [20, -58], [34, -58], [56, -30]], '#a84c34', r); g.strokeStyle = rgba('#5a2418', 0.45); g.lineWidth = 0.8; for (let x = -50; x < 52; x += 5) { g.beginPath(); g.moveTo(x, -32); g.lineTo(x * 0.6, -56); g.stroke(); } shape(g, [[-12, -62], [0, -74], [12, -62]], '#e8c890', r, { lw: 0.5 }); box(g, -7, -26, 14, 26, '#6a3a24', r); box(g, -46, -5, 92, 5, '#b05a44', r, { edge: false }); } });
  def('bungalow', { key: k3, draw(g, s, rid, r) { box(g, -50, -42, 100, 42, '#f4efe4', r); box(g, -50, -48, 100, 6, '#fffaf0', r); arches(g, r, -44, 44, 0, 5, 13, 32, 'rgba(74,80,84,0.6)'); for (let i = 0; i < 6; i++) box(g, -47 + i * 18, -42, 4, 42, '#fffaf0', r, { lw: 0.4 }); for (let i = 0; i < 12; i++) ell(g, -48 + i * 9, -3, 6, 6, look(rid).leaf[i % 2], r, { lw: 0.4 }); } });
  def('sandwall', { key: k3, draw(g, s, rid, r) { box(g, -50, -44, 100, 44, '#c8785a', r); for (let x = -50; x < 50; x += 12) shape(g, [[x, -44], [x, -54], [x + 4, -58], [x + 8, -54], [x + 8, -44]], '#d08a68', r, { lw: 0.5 }); arches(g, r, -46, 46, -4, 4, 14, 30, 'rgba(110,50,44,0.5)'); box(g, -50, -38, 100, 2, '#f0dcc0', r, { edge: false }); } });
  def('tubewell', { key: k3, draw(g, s, rid, r) { box(g, 4, -50, 40, 50, '#d88a5a', r); box(g, 16, -32, 14, 32, '#4a6a8a', r); box(g, 0, -54, 48, 5, '#b8a890', r); box(g, -44, -16, 46, 16, '#b8b0a4', r); box(g, -40, -14, 38, 6, '#5fb0c8', r, { edge: false }); g.strokeStyle = '#6a7078'; g.lineWidth = 5; g.beginPath(); g.moveTo(8, -36); g.lineTo(-18, -36); g.stroke(); shape(g, [[-21, -36], [-14, -36], [-12, -14], [-26, -14]], 'rgba(200,236,246,0.85)', r, { edge: false }); } });
  def('ruin', { key: k3, draw(g, s, rid, r) { const c = '#c4a488'; shape(g, [[-48, 0], [-46, -46], [-34, -58], [-26, -44], [-10, -52], [2, -84], [14, -78], [18, -50], [34, -40], [46, -22], [48, 0]], c, r, { j: 2.5 }); arches(g, r, -44, 40, 0, 3, 16, 34, 'rgba(250,236,200,0.9)'); for (let i = 0; i < 22; i++) box(g, -42 + r() * 80, -6 - r() * 34, 7, 3.4, rgba('#8a6a54', 0.4), r, { edge: false }); } });
  def('thatch', { key: k3, draw(g, s, rid, r) { box(g, -36, -26, 72, 26, '#d8b88a', r); shape(g, [[-54, -22], [-16, -66], [16, -66], [54, -22], [44, -18], [-44, -18]], '#b8965c', r, { j: 2 }); g.strokeStyle = rgba('#6a4e28', 0.5); g.lineWidth = 0.8; for (let i = -46; i < 48; i += 5) { g.beginPath(); g.moveTo(i, -20); g.lineTo(i * 0.35, -64); g.stroke(); } box(g, -8, -22, 16, 22, '#4a3424', r); g.strokeStyle = rgba('#3a7a8a', 0.6); g.lineWidth = 0.7; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(38, -24 + i * 4); g.lineTo(56, -14 + i * 2.5); g.stroke(); } } });
  def('signboard', { key: () => '', draw(g, s, rid, r) { const p = look(rid).p; box(g, -30, -62, 5, 62, '#8a8a86', r); box(g, 25, -62, 5, 62, '#8a8a86', r); box(g, -50, -94, 100, 38, '#2a7a4a', r, { lw: 1.4 }); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.strokeRect(-47, -91, 94, 32); label(g, p.name.toUpperCase(), 0, -80, Math.min(14, 130 / p.name.length), '#fff', 900); label(g, 'KM 0 · SAFAR ROAD', 0, -66, 7, '#f6e8a0', 700); } });
  def('hillhouse', { key: k3, draw(g, s, rid, r) { const c = ['#f0e0c0', '#8ab0b8', '#e0a088'][s.k % 3], f = ['#3a7a5a', '#a84434', '#3a5a8a'][(s.k + 1) % 3]; box(g, -42, -22, 84, 22, '#9a948c', r); g.strokeStyle = rgba('#5a5450', 0.4); g.lineWidth = 0.8; for (let i = 0; i < 12; i++) g.strokeRect(-42 + (i % 6) * 14, -22 + Math.floor(i / 6) * 11, 14, 11); box(g, -42, -58, 84, 36, c, r); for (let i = 0; i < 3; i++) { box(g, -32 + i * 26, -50, 14, 18, rgba('#ffe0a0', 0.8), r, { lw: 1, ec: f }); } box(g, -46, -26, 92, 4, f, r, { edge: false }); shape(g, [[-54, -54], [0, -92], [54, -54], [46, -52], [0, -82], [-46, -52]], f, r); shape(g, [[-44, -54], [0, -84], [44, -54]], lt(c, 0.2), r); box(g, 20, -96, 8, 22, '#8a6a5a', r); } });
  def('stonewall', { key: k3, draw(g, s, rid, r) { for (let y = 0; y < 3; y++) for (let i = 0; i < 8; i++) ell(g, -45 + i * 13 + (y % 2) * 5, -5 - y * 9, 8, 5.4, ['#a89c8c', '#8f8880', '#b8a894'][(i + y) % 3], r, { j: 1.4 }); } });
  def('chorten', { key: k3, draw(g, s, rid, r) { const w = '#faf5ea'; box(g, -38, -18, 76, 18, w, r); box(g, -30, -32, 60, 14, w, r); box(g, -30, -24, 60, 3, '#c8402e', r, { edge: false }); shape(g, [[-22, -32], [-28, -56], [-14, -74], [14, -74], [28, -56], [22, -32]], w, r); box(g, -10, -86, 20, 12, w, r); shape(g, [[-7, -86], [0, -122], [7, -86]], '#e8a83a', r); ell(g, 0, -126, 5, 5, '#f2c84a', r); box(g, -5, -58, 10, 14, '#a83a34', r); } });
  def('tent', { key: k3, draw(g, s, rid, r) { const c = ['#f4ead0', '#e8c060', '#d8e0d8'][s.k % 3]; shape(g, [[-48, 0], [-34, -34], [0, -62], [34, -34], [48, 0]], c, r); shape(g, [[-10, 0], [0, -44], [10, 0]], '#5a3a34', r); g.strokeStyle = '#3a6ac8'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-36, -30); g.lineTo(0, -56); g.lineTo(36, -30); g.stroke(); } });
  def('pine', { sway: 1, key: k3, draw(g, s, rid, r) {
    shape(g, [[-4, 0], [-3, -32], [3, -32], [4, 0]], '#5a3a26', r);
    for (let i = 0; i < 4; i++) { const wd = 44 - i * 9, y0 = -22 - i * 40, y1 = -96 - i * 40; shape(g, [[-wd, y0], [-wd * 0.4, y0 - 6], [0, y1], [wd * 0.45, y0 - 5], [wd, y0]], i % 2 ? '#2f5a40' : '#24503a', r, { j: 2 }); shape(g, [[0, y1], [wd * 0.45, y0 - 5], [wd, y0], [wd * 0.2, y0 - 3]], rgba('#ffd9a0', 0.28), r, { edge: false }); }
    shape(g, [[-9, -176], [0, -200], [9, -176]], '#2f5a40', r, { lw: 0.5 });
  } });
  def('rock', { key: k3, draw(g, s, rid, r) { shape(g, [[-50, 0], [-38, -48], [-8, -68], [28, -50], [50, 0]], look(rid).p.dry ? '#b08a70' : '#8a8580', r, { j: 2 }); shape(g, [[-8, -68], [28, -50], [40, -20], [10, -30]], rgba('#ffd9a0', 0.3), r, { edge: false }); if (!look(rid).p.dry && !look(rid).snow) shape(g, [[-40, -6], [-20, -20], [10, -14], [44, -4], [44, 0], [-46, 0]], '#7a9a5a', r, { a: 0.7 }); } });
  def('milestone', { key: s => s.text || '', draw(g, s, rid, r) { shape(g, [[-40, 0], [-40, -100], [-30, -130], [0, -142], [30, -130], [40, -100], [40, 0]], '#f4efe4', r); shape(g, [[-40, -100], [-30, -130], [0, -142], [30, -130], [40, -100]], '#e9b830', r); label(g, (s.text || 'PASS 12').split(' ')[0], 0, -78, 15, INK); label(g, (s.text || 'PASS 12').split(' ')[1] || '', 0, -58, 18, INK); label(g, 'km', 0, -38, 12, INK); } });
  def('guard', { key: () => '', draw(g, s, rid, r) { box(g, -42, -90, 84, 90, '#efe6d2', r); for (const y of [-70, -40]) box(g, -42, y, 84, 16, '#e9b830', r, { lw: 0.5 }); box(g, -42, -10, 84, 10, '#8a7a6a', r, { edge: false, a: 0.6 }); } });
  def('hut', { key: k3, draw(g, s, rid, r) {
    box(g, -42, -46, 84, 46, ['#c98a5a', '#b87a4c', '#d29868'][s.k % 3], r); box(g, -42, -8, 84, 8, '#f3ead8', r, { edge: false, a: 0.9 });
    shape(g, [[-52, -42], [0, -80], [52, -42], [46, -38], [-46, -38]], '#d8b46a', r, { j: 2 }); g.strokeStyle = rgba('#9a7a3a', 0.5); g.lineWidth = 0.8; for (let i = -40; i < 44; i += 6) { g.beginPath(); g.moveTo(i, -40); g.lineTo(i * 0.25, -76); g.stroke(); }
    box(g, -8, -32, 16, 32, '#4a2e1e', r); for (let i = 0; i < 5; i++) { g.fillStyle = ['#e8402a', '#f2c20d', '#fff', '#2b8a5a', '#e86aa0'][i]; g.beginPath(); g.arc(-28 + i * 14, -3, 2, 0, 7); g.fill(); } // rangoli at the step
  } });
  def('hut2', { key: k3, draw(g, s, rid, r) { box(g, -42, -44, 84, 44, '#efe5d2', r); shape(g, [[-50, -42], [-32, -70], [32, -70], [50, -42]], '#a8543a', r); g.strokeStyle = rgba('#6a2a1a', 0.45); g.lineWidth = 0.8; for (let x = -44; x < 46; x += 5) { g.beginPath(); g.moveTo(x, -43); g.lineTo(x * 0.66, -69); g.stroke(); } box(g, -28, -30, 14, 30, ['#2a7fa0', '#3a9a6a', '#c8622a'][s.k % 3], r); box(g, 10, -34, 16, 12, '#3a7fa0', r); box(g, -42, -6, 84, 6, '#d8c8a8', r, { edge: false }); } });
  def('haystack', { key: k3, draw(g, s, rid, r) { shape(g, [[-46, 0], [-42, -50], [-24, -82], [0, -92], [24, -82], [42, -50], [46, 0]], '#dcb450', r, { j: 2 }); g.strokeStyle = rgba('#a8822a', 0.5); g.lineWidth = 1; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-40 + i * 10, -4); g.quadraticCurveTo(-30 + i * 8, -60, -4 + i * 2, -88); g.stroke(); } shape(g, [[-2, -88], [-2, -104], [2, -104], [2, -88]], '#6a4a2a', r); } });
  def('mustard', { key: k3, draw(g, s, rid, r) { box(g, -50, -12, 100, 12, '#9cbf4a', r, { j: 1.5 }); for (let i = 0; i < 46; i++) { g.fillStyle = rgba(r() < 0.8 ? '#f2d43a' : '#fff0a0', 0.9); g.beginPath(); g.arc(-48 + r() * 96, -10 + r() * 7, 1.3 + r(), 0, 7); g.fill(); } } });
  const SIGNS = [['FRESH SWEETS', '#c8402e', '#ffe9a0'], ['MOBILE REPAIR', '#2a4d8a', '#fff6e6'], ['CHAI CORNER', '#2a7a52', '#fff6e6'], ['TAILOR', '#6a3a8a', '#ffe9a0'], ['MEDICAL', '#1a8080', '#fff6e6'], ['HARDWARE', '#c8702a', '#2a1c1a'], ['GENERAL STORE', '#2f62b0', '#fff6e6'], ['XEROX · STD', '#b8402e', '#fff6e6']];
  function shop(g, s, rid, r, floors) {
    const h = floors === 2 ? 100 : 75, sg = SIGNS[((s.k || 0) % 4) * 2 + (floors === 2 ? 0 : 1)], col = s.color || '#e9a96a', aw = ['#2b8a5a', '#c8402e', '#2f62b0', '#d6782a'][((s.k || 0) + (floors === 2 ? 1 : 0)) % 4];
    box(g, -50, -h, 100, h, col, r, { j: 1 });
    if (floors === 2) { for (let i = 0; i < 3; i++) { box(g, -40 + i * 30, -h + 10, 18, 22, 'rgba(60,60,84,0.55)', r, { lw: 0.5 }); box(g, -42 + i * 30, -h + 32, 22, 3, '#7a6a5a', r, { edge: false }); } box(g, -50, -h + 38, 100, 3, '#8a7a6a', r, { edge: false }); }
    box(g, -46, -54, 92, 16, sg[1], r); label(g, sg[0], 0, -46, 8.5, sg[2], 900);
    box(g, -40, -36, 80, 36, '#4a4248', r); g.strokeStyle = rgba('#8a8288', 0.7); g.lineWidth = 0.8; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-40, -34 + i * 5); g.lineTo(40, -34 + i * 5); g.stroke(); }
    shape(g, [[-50, -38], [50, -38], [46, -28], [-46, -28]], aw, r); for (let x = -46; x < 46; x += 8) { g.fillStyle = aw; g.beginPath(); g.arc(x + 4, -28, 4, 0, Math.PI); g.fill(); } // scalloped cloth awning
    for (let i = 0; i < 4; i++) ell(g, -34 + i * 22, -6, 7, 5, ['#e8402a', '#f2c20d', '#7ab04a', '#e86aa0'][(i + s.k) % 4], r, { lw: 0.4 }); // goods out front
  }
  def('shop', { key: s => (s.k || 0) % 4 + (s.color || ''), draw: (g, s, rid, r) => shop(g, s, rid, r, 2) });
  def('shop2', { key: s => (s.k || 0) % 4 + (s.color || ''), draw: (g, s, rid, r) => shop(g, s, rid, r, 1) });
  def('pole', { pad: 14, key: () => '', draw(g, s, rid, r) { shape(g, [[-5, 0], [-4, -550], [4, -550], [5, 0]], look(rid).p.climate === 'hills' ? '#7a5a3e' : '#8a8a86', r, { j: 1.5 }); box(g, -46, -524, 92, 7, '#6a6a66', r); for (const x of [-40, -14, 14, 40]) box(g, x - 2, -532, 4, 8, '#e8e2d4', r, { edge: false }); box(g, 6, -470, 18, 26, '#6a7078', r); g.strokeStyle = rgba(INK, 0.45); g.lineWidth = 1.2; for (const x of [-40, 40]) { g.beginPath(); g.moveTo(x, -528); g.quadraticCurveTo(x * 1.25, -505, x * 1.5, -515); g.stroke(); } } });
  def('lamp', { pad: 50, key: () => '', draw(g, s, rid, r) { box(g, -5, -450, 10, 450, '#5a5e6a', r, { j: 1 }); box(g, -5, -450, 62, 9, '#5a5e6a', r); const gl = g.createRadialGradient(50, -436, 0, 50, -436, 46); gl.addColorStop(0, 'rgba(255,214,140,0.9)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gl; g.fillRect(4, -482, 92, 92); box(g, 40, -444, 22, 9, '#fff0c0', r, { edge: false }); } });
  function tower(g, s, rid, r, floors) {
    const h = floors === 8 ? 260 : 180, col = s.color || '#9a8f86', L = look(rid);
    box(g, -50, -h, 100, h, mix(col, L.mid, 0.35), r, { j: 1.5 }); box(g, 30, -h, 20, h, rgba('#1a1a30', 0.22), r, { edge: false });
    const rows = floors * 2, fh = h / (rows + 1);
    for (let f = 0; f < rows; f++) for (let i = 0; i < 5; i++) { const lit = r() < 0.45; box(g, -42 + i * 16, -h + fh * (f + 0.6), 11, fh * 0.55, lit ? rgba('#ffcf7a', 0.85) : 'rgba(40,46,70,0.6)', r, { edge: false, j: 0.5 }); if (lit && r() < 0.3) box(g, -42 + i * 16, -h + fh * (f + 0.6) + fh * 0.4, 11, 2, '#6a7090', r, { edge: false }); }
    box(g, -30, -h - 14, 14, 14, '#2c2c34', r); box(g, 12, -h - 8, 24, 8, '#7a7f94', r); // water tank, rooftop room
    for (let i = 0; i < 3; i++) box(g, 36, -h + 30 + i * 50, 10, 8, '#c8ccd4', r, { lw: 0.4 }); // AC units
  }
  def('tower', { res: 620, key: s => (s.color || '') + (s.k || 0) % 2, draw: (g, s, rid, r) => tower(g, s, rid, r, 8) });
  def('tower2', { res: 520, key: s => (s.color || '') + (s.k || 0) % 2, draw: (g, s, rid, r) => tower(g, s, rid, r, 6) });
  def('billboard', { key: s => (s.text || '') + (s.color || ''), draw(g, s, rid, r) { box(g, -32, -60, 6, 60, '#4a4a50', r); box(g, 26, -60, 6, 60, '#4a4a50', r); box(g, -50, -92, 100, 42, s.color || '#ffcf33', r, { lw: 1.4 }); label(g, s.text || 'CHAI EXPRESS', 0, -77, 9, '#7a1810', 900); label(g, ({ 'CHAI EXPRESS': 'Cutting ₹10', 'MANGO FIZZ': 'Thanda thanda!', 'SPEEDY TYRES': 'Grip every turn', 'BHARAT BISCUITS': 'Since 1962', 'TIFFIN TIME': 'Tastes like home', 'CRICKET CUP': 'Watch live' })[s.text] || 'Cutting ₹10', 0, -62, 6, INK, 700); for (const x of [-30, 0, 30]) { const gl = g.createRadialGradient(x, -94, 0, x, -94, 14); gl.addColorStop(0, 'rgba(255,220,150,0.6)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gl; g.fillRect(x - 14, -108, 28, 28); } } });
  def('start', { res: 700, key: () => '', draw(g, s, rid, r) { box(g, -50, -42, 3, 42, '#b8402e', r); box(g, 47, -42, 3, 42, '#b8402e', r); box(g, -50, -43, 100, 11, '#f6efe0', r, { lw: 0.6 }); label(g, 'SAFAR · ' + look(rid).p.name.toUpperCase(), 0, -37.5, 6, '#b8402e', 900); for (let x = -46; x < 46; x += 6) { g.fillStyle = ['#e8402a', '#f2c20d', '#2b8a5a', '#2f62b0'][(x / 6 & 3)]; g.beginPath(); g.moveTo(x, -32); g.lineTo(x + 6, -32); g.lineTo(x + 3, -27); g.fill(); } } });
  // decor: painted in only to dress the roadside; it never collides with anything
  def('tea', { key: k3, draw(g, s, rid, r) { for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) ell(g, -44 + i * 17.6 + row * 4, -6 - row * 10, 11, 8, row % 2 ? '#74a85a' : '#86b866', r, { j: 1.5 }); for (let i = 0; i < 20; i++) { g.fillStyle = rgba('#d8f0a0', 0.7); g.beginPath(); g.arc(-44 + r() * 88, -30 + r() * 26, 1.2, 0, 7); g.fill(); } } });
  def('flags', { sway: 2.2, key: k3, draw(g, s, rid, r) { box(g, -48, -110, 3, 110, '#6a4a32', r); box(g, 45, -96, 3, 96, '#6a4a32', r); g.strokeStyle = rgba(INK, 0.6); g.lineWidth = 0.6; g.beginPath(); g.moveTo(-46, -108); g.quadraticCurveTo(0, -78, 46, -94); g.stroke(); const C = ['#3a6ac8', '#f6f2ea', '#d8402e', '#3a9a5a', '#f2c20d']; for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, x = -46 + 92 * t, y = (1 - t) * (1 - t) * -108 + 2 * (1 - t) * t * -78 + t * t * -94; box(g, x - 2.6, y, 5.2, 8, C[i % 5], r, { lw: 0.3, j: 0.4 }); } } });
  def('dhaba', { key: k3, draw(g, s, rid, r) { box(g, -44, -50, 88, 50, '#e9dcc4', r); shape(g, [[-52, -48], [52, -54], [52, -48], [-52, -42]], '#8a8f98', r); box(g, -34, -34, 26, 34, '#4a3a30', r); box(g, -2, -40, 36, 16, '#c8402e', r); label(g, 'DHABA', 16, -32, 7, '#ffe9a0', 900); box(g, -40, -10, 30, 4, '#6a4a32', r); box(g, 4, -12, 34, 12, '#6a4a32', r, { a: 0.9 }); for (let i = 0; i < 3; i++) box(g, 10 + i * 9, -18, 5, 6, '#f4efe4', r, { lw: 0.4 }); box(g, 30, -66, 3, 14, '#5a5a62', r, { lw: 0.4 }); for (let i = 0; i < 3; i++) ell(g, 32 + i * 2, -72 - i * 7, 2.2 + i, 2.6 + i, rgba('#ffffff', 0.32 - i * 0.08), r, { edge: false, j: 0.6 }); } }); // a stovepipe with thin wisps of chai-stove steam
  def('stall', { key: s => rid0 + k3(s), draw(g, s, rid, r) { const umb = ['#e8402a', '#2f62b0', '#f2a20d'][s.k % 3]; box(g, -40, -40, 80, 24, '#8a5a34', r); for (const x of [-34, 30]) box(g, x, -16, 4, 16, '#5a3a24', r); for (let i = 0; i < 9; i++) ell(g, -32 + i * 8, -44, 5, 4, ['#f2c20d', '#e8402a', '#7ab04a', '#ff8a3a'][i % 4], r, { lw: 0.4 }); box(g, -2, -96, 3, 56, '#4a3a30', r); shape(g, [[-46, -84], [0, -104], [46, -84], [30, -82], [16, -86], [0, -82], [-16, -86], [-30, -82]], umb, r); if (look(rid).lit) { for (let i = 0; i < 7; i++) { const gl = g.createRadialGradient(-36 + i * 12, -82, 0, -36 + i * 12, -82, 9); gl.addColorStop(0, 'rgba(255,226,150,0.85)'); gl.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = gl; g.fillRect(-46 + i * 12, -92, 20, 20); } } } });
  let rid0 = '';
  def('cattle', { key: k3, draw(g, s, rid, r) { const col = ['#f1ece2', '#c9b8a2', '#8a6a4a'][s.k % 3]; ell(g, -4, -22, 34, 15, col, r); ell(g, 30, -30, 10, 9, col, r); shape(g, [[26, -38], [22, -48], [30, -40]], '#6b5a48', r); shape(g, [[34, -38], [38, -48], [34, -40]], '#6b5a48', r); for (const x of [-26, -14, 6, 16]) box(g, x, -12, 5, 12, dk(col, 0.15), r, { lw: 0.4 }); ell(g, -6, -30, 10, 4, rgba('#e8402a', 0.7), r, { edge: false }); } });
  def('sign', { key: s => String((s.k || 0) % 4), draw(g, s, rid, r) { const T = [['NIMBU PANI', '#2a7a52'], ['CHAI ₹10', '#c8402e'], ['PAAN', '#6a3a8a'], ['TYRE PUNCTURE', '#2f62b0']][(s.k || 0) % 4]; box(g, -36, -60, 4, 60, '#6a4a32', r); box(g, 32, -60, 4, 60, '#6a4a32', r); box(g, -46, -88, 92, 32, '#f6ecd6', r, { lw: 1.2 }); label(g, T[0], 0, -72, 11, T[1], 900); } });
  def('shrine', { key: () => '', draw(g, s, rid, r) { box(g, -26, -20, 52, 20, '#e9dcc4', r); box(g, -18, -56, 36, 36, '#f4ebd8', r); shape(g, [[-22, -56], [0, -80], [22, -56]], '#e8862a', r); box(g, -6, -46, 12, 16, '#c8402e', r); box(g, 0, -100, 2, 22, '#6a4a32', r); shape(g, [[2, -100], [16, -95], [2, -90]], '#f28a1a', r); } });
  def('flyover', { key: () => '', draw(g, s, rid, r) { for (const x of [-30, 30]) { box(g, x - 4, -24, 8, 24, '#8d93ab', r, { j: 0.6 }); box(g, x - 4, -24, 3, 24, rgba('#ffffff', 0.15), r, { edge: false }); } box(g, -50, -30, 100, 7, '#9aa0b8', r, { j: 0.6 }); box(g, -50, -24, 100, 1.6, '#5a6078', r, { edge: false }); for (let x = -48; x < 50; x += 6) { g.fillStyle = rgba('#ffd48a', 0.85); g.beginPath(); g.arc(x, -31, 0.8, 0, 7); g.fill(); } label(g, 'FLYOVER', 0, -26.5, 3, '#e8e2d4', 900); } });
  def('mlights', { sway: 0.6, key: () => rid0, draw(g, s, rid, r) { for (const x of [-47, 47]) box(g, x - 1, -50, 2, 50, '#5a4a40', r, { j: 0.3 }); g.strokeStyle = rgba(INK, 0.55); g.lineWidth = 0.4; g.beginPath(); g.moveTo(-47, -48); g.quadraticCurveTo(0, -36, 47, -48); g.stroke(); for (let i = 1; i < 30; i++) { const t = i / 30, x = -47 + 94 * t, y = (1 - t) * (1 - t) * -48 + 2 * (1 - t) * t * -36 + t * t * -48; if (look(rid).lit) { const gl = g.createRadialGradient(x, y + 1, 0, x, y + 1, 3); gl.addColorStop(0, rgba(['#ffe08a', '#ff8a6a', '#9adfff'][i % 3], 0.95)); gl.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gl; g.fillRect(x - 3, y - 2, 6, 6); } else { g.fillStyle = ['#e8402a', '#f2c20d', '#2b8a5a', '#2f62b0', '#e86aa0'][i % 5]; g.beginPath(); g.moveTo(x - 1.2, y); g.lineTo(x + 1.2, y); g.lineTo(x, y + 2.6); g.fill(); } } } });

  // police: a post with striped barricades, the officer with a speed gun, and the board that warns you first
  def('naka', { key: () => '', draw(g, s, rid, r) { box(g, -8, -50, 54, 50, '#f2ead8', r, { lw: 1 }); box(g, -8, -18, 54, 18, '#2f4a8a', r); box(g, 2, -42, 26, 18, '#3a4454', r); box(g, 34, -42, 8, 42, '#8a6a4a', r); shape(g, [[-14, -50], [-4, -62], [42, -62], [52, -50]], '#c8402e', r, { lw: 1 }); box(g, -4, -59, 46, 8, '#2f4a8a', r, { edge: false }); label(g, 'POLICE', 19, -54.6, 7, '#fff6e0', 900);
    for (const x of [-48]) { box(g, x, -26, 3, 26, '#5a5458', r, { lw: 0.5 }); box(g, x + 35, -26, 3, 26, '#5a5458', r, { lw: 0.5 }); for (const y of [-27, -14]) { box(g, x - 2, y, 42, 9, '#f2c230', r, { lw: 0.8 }); g.fillStyle = '#2e2a30'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + 1 + i * 10, y + 8.6); g.lineTo(x + 6 + i * 10, y + 0.4); g.lineTo(x + 10 + i * 10, y + 0.4); g.lineTo(x + 5 + i * 10, y + 8.6); g.fill(); } } } } });
  def('officer', { key: () => '', res: 420, draw(g, s, rid, r) { const k = '#b89a62', kd = '#97794a', sk = '#9a6440'; g.fillStyle = 'rgba(46,28,24,0.26)'; g.beginPath(); g.ellipse(0, -2, 30, 6, 0, 0, 7); g.fill(); box(g, -17, -92, 14, 90, kd, r); box(g, 3, -92, 14, 90, kd, r); box(g, -20, -9, 17, 9, '#2e2422', r); box(g, 3, -9, 17, 9, '#2e2422', r); shape(g, [[-25, -90], [-28, -150], [-20, -164], [20, -164], [28, -150], [25, -90]], k, r, { lw: 1.4 }); box(g, -26, -100, 52, 8, '#5a3a26', r); box(g, -4, -101, 9, 10, '#e8c24a', r); box(g, -19, -142, 12, 11, kd, r, { lw: 0.6 }); box(g, 7, -142, 12, 11, kd, r, { lw: 0.6 });
    shape(g, [[-26, -158], [-40, -128], [-34, -100], [-26, -102], [-30, -128], [-19, -146]], k, r); ell(g, -30, -98, 6, 6, sk, r); shape(g, [[26, -158], [42, -142], [30, -162], [40, -176], [30, -178], [17, -158]], k, r); ell(g, 34, -178, 6, 6, sk, r); box(g, 22, -198, 26, 16, '#3a3a42', r, { lw: 1.2 }); ell(g, 35, -190, 6, 6, '#9ad0e8', r); // speed gun
    box(g, -6, -172, 12, 12, sk, r, { edge: false }); ell(g, 0, -184, 17, 19, sk, r, { lw: 1.2 }); shape(g, [[-9, -178], [0, -182], [9, -178], [0, -175]], '#2a1c1a', r, { edge: false }); for (const x of [-6, 6]) { g.fillStyle = '#2a1c1a'; g.beginPath(); g.arc(x, -187, 2, 0, 7); g.fill(); } shape(g, [[-24, -196], [-20, -212], [0, -217], [20, -212], [24, -196]], '#f6f2e6', r, { lw: 1.2 }); box(g, -19, -200, 38, 6, '#2f4a8a', r); } });
  def('copsign', { key: s => String(s.text), draw(g, s, rid, r) { box(g, -4, -90, 8, 90, '#8a8a86', r); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(0, -112, 33, 0, 7); g.fill(); g.strokeStyle = '#d42a2a'; g.lineWidth = 9; g.stroke(); label(g, String(s.text), 0, -111, 32, '#2a1c1a', 900); box(g, -46, -76, 92, 22, '#2f4a8a', r, { lw: 1 }); label(g, 'POLICE CHECK', 0, -64.5, 12, '#fff6e0', 900); } });

  // sizes, in world units and height/width, of everything that stands by the road
  const SIZES = { tree: [1300, 1.15], bloomtree: [1100, 1.1], rhodo: [1200, 1.15], palm: [760, 2.1], banana: [800, 1.0], chinar: [1900, 1.3], poplar: [420, 4.1], kash: [900, 1.1], pine: [900, 2.0], rock: [1400, 0.7],
    haveli: [1800, 1.45], haveli2: [1600, 1.1], gateway: [5600, 0.6], matka: [500, 0.6], shack: [1500, 0.75], villa: [1500, 0.75], umbrella: [700, 1.05], boat: [1200, 0.8], shikara: [1000, 0.48], houseboat: [2400, 0.62], seawall: [1300, 0.38],
    tower: [2600, 2.8], tower2: [2000, 1.95], deco: [2000, 1.4], billboard: [1800, 1.1], lamp: [300, 4.6], shop: [1800, 1.0], shop2: [1600, 0.75], pole: [200, 5.5], oldhouse: [1800, 1.05], pandal: [1900, 1.1], keralahouse: [1600, 0.82], bungalow: [2100, 0.52], sandwall: [2000, 0.62],
    hut2: [1300, 0.72], haystack: [700, 1.05], mustard: [2400, 0.14], tubewell: [1000, 0.58], ruin: [1700, 0.88], thatch: [1200, 0.7], signboard: [900, 1.0], hillhouse: [1500, 1.0], stonewall: [1400, 0.32], chorten: [900, 1.35], tent: [1100, 0.66], milestone: [260, 1.6], guard: [200, 0.95],
    tea: [1600, 0.4], flags: [2200, 1.2], dhaba: [1500, 0.95], stall: [900, 1.08], cattle: [700, 0.55], sign: [700, 0.95], shrine: [600, 1.05], naka: [1500, 0.64], officer: [420, 2.2], copsign: [560, 1.5], flyover: [12000, 0.34], mlights: [5600, 0.52], start: [5200, 0.45] };
  for (const k in SIZES) if (SC[k]) SC[k].ar = SIZES[k][1];
  function decorate(segments, rid) { // roadside dressing (visual only, its own seeded random)
    const L = look(rid), p = L.p, r = mul(hash(rid.split(':')[0]) + 77);
    segments.forEach(seg => { seg.pool = 0; });
    const onSea = side => p.sea === 2 || p.sea === side;
    for (let i = 10; i < segments.length - 4; i += 3) for (const side of [-1, 1]) for (const [type, ch, o0, o1] of onSea(side) ? p.seaDecor || [] : p.decor) if (r() < ch) { segments[i].sprites.push({ type, decor: true, offset: side * (o0 + r() * o1), k: Math.floor(r() * 100) }); break; }
    for (const [type, every] of p.across) for (let i = 30 + Math.floor(r() * 20); i < segments.length - 10; i += every + Math.floor(r() * 20)) segments[i].sprites.push({ type, decor: true, offset: 0, k: 0 });
    if (L.S.weather !== 'rain' && !L.S.foggy) for (let i = 12; i < segments.length; i += 9 + Math.floor(r() * 14)) { const n = 2 + Math.floor(r() * 3), v = r() < 0.5 ? 1 : -1, x = (r() - 0.5) * 0.9; for (let k = 0; k < n && i + k < segments.length; k++) { segments[i + k].pool = v; segments[i + k].poolX = x; } }
  }
  // cache: each look is painted once, at a size that stays soft but clear close to the camera
  const cache = new Map();
  function snowCap(cv, g, k) { const s = mk(cv.width, cv.height), q = s.getContext('2d'), d = Math.max(2, 4.2 * k); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f8fbff'; q.fillRect(0, 0, s.width, s.height); q.globalCompositeOperation = 'destination-out'; q.drawImage(cv, 0, d); q.drawImage(cv, 0, d * 0.6); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.95; g.drawImage(s, 0, 0); g.restore(); }
  function stamp(type, s, rid) {
    const d = SC[type]; rid0 = rid;
    const key = type + '|' + rid + '|' + d.key(s); let e = cache.get(key);
    if (e) return e;
    const top = 100 * d.ar + d.pad * 2, widthU = 100 + d.pad * 2, k = Math.min(d.res ? 6 : 3, (d.res || 300) / Math.max(top, widthU));
    const cv = mk(widthU * k, (top + 6) * k), g = cv.getContext('2d'), r = mul(hash(key));
    g.scale(k, k); g.translate(widthU / 2, top); d.draw(g, s, rid, r);
    if (look(rid).snow) snowCap(cv, g, k);
    grainOn(g, cv.width, cv.height, 0.5);
    e = { cv, k, ox: widthU / 2, oy: top }; cache.set(key, e);
    return e;
  }
  // paints every look a track uses before the race starts, so nothing is painted mid-race
  function warm(segments, rid) { if (cache.size > 160) cache.clear(); for (const seg of segments) for (const sp of seg.sprites) if (SC[sp.type] && SC[sp.type].ar) stamp(sp.type, sp, rid); }
  // draws scenery of a type with its foot at (x, y) and its width w in pixels
  function scenery(g, type, x, y, w, s, rid, t, lite) {
    const d = SC[type], ppu = w / 100, e = stamp(type, s, rid), sc = ppu / e.k;
    const sway = d.sway && !RM && !lite && w > 12 ? Math.sin(t * (1.1 + d.sway * 0.6) + (s.k || 0)) * 0.018 * d.sway * tune('paint_sway') : 0;
    if (sway) { g.save(); g.translate(x, y); g.transform(1, 0, sway, 1, 0, 0); g.drawImage(e.cv, -e.ox * ppu, -e.oy * ppu, e.cv.width * sc, e.cv.height * sc); g.restore(); }
    else g.drawImage(e.cv, x - e.ox * ppu, y - e.oy * ppu, e.cv.width * sc, e.cv.height * sc);
  }

  // ---- the painted vehicles and people: drawn live (few on screen), from behind, foot at (x, y) ----
  const P = (g, x, y, w, h) => g.fillRect(x, y, w, h);
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const ink = (g, u, a = 0.45) => { if (u < 0.3) return; g.strokeStyle = rgba(INK, a); g.lineWidth = Math.max(0.6, u * 1.1); g.stroke(); };
  const shadow = (g, u, rx, ry = 6) => { g.fillStyle = 'rgba(46,28,24,0.26)'; g.beginPath(); g.ellipse(0, -1.5 * u, rx * u, ry * u, 0, 0, 7); g.fill(); };
  function wheel(g, x, y, r, spin = 0) { // edge-on tyre with a lit rim and tread marks that roll
    g.fillStyle = '#1c1618'; g.beginPath(); g.ellipse(x, y, r * 0.55, r, 0, 0, 7); g.fill();
    if (r < 3) return; g.fillStyle = 'rgba(255,240,220,0.16)'; g.beginPath(); g.ellipse(x - r * 0.18, y - r * 0.1, r * 0.18, r * 0.75, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 3; i++) { const p = ((spin + i / 3) % 1) * 2 - 1; g.fillRect(x - r * 0.4, y + p * r * 0.85, r * 0.8, r * 0.1); }
  }
  function text(g, t, x, y, size, col, weight = 800) { if (size < 4.5) return; g.font = `${weight} ${Math.round(size)}px ${FONT}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }
  function body(g, u, x, y, w, h, r, col, light = 0.22) { // a rounded painted panel: lit top, shaded foot, ink line
    rr(g, x, y, w, h, r); g.fillStyle = col; g.fill();
    if (w > 6 && !LITE) { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, rgba('#fff8e6', light)); gr.addColorStop(0.5, 'rgba(255,248,230,0)'); gr.addColorStop(1, 'rgba(40,20,20,0.22)'); g.fillStyle = gr; g.fill(); }
    ink(g, u);
  }
  const FLORAL = { '#f4c20d': ['#1d6b3a', '#f6f0e6', '#e0457a'], '#2b6cc4': ['#f6f0e6', '#f2c20d', '#e8402a'], '#d6309a': ['#1a1a1a', '#f6f0e6', '#f2c20d'], '#e8622a': ['#1d6b3a', '#f6f0e6', '#f2c20d'], '#f2d000': ['#1a1a1a', '#f6f0e6', '#e8402a'] };
  function tuktuk(g, x, yb, w, s, t) {
    const u = w / 100, col = s.color || '#f4c20d', top = s.top || '#1d6b3a', det = w > 30, fl = FLORAL[col] || [top, '#f6f0e6', '#e8402a'];
    g.save(); g.translate(x, yb);
    if (s.tilt) g.rotate(s.tilt);
    if (s.squash && Math.abs(s.squash - 1) > 0.002) g.scale(1 + (1 - s.squash) * 0.7, s.squash);
    shadow(g, u, 54, 6.5);
    wheel(g, -40 * u, -10 * u, 10 * u, s.spin || 0); wheel(g, 40 * u, -10 * u, 10 * u, (s.spin || 0) + 0.4);
    g.translate(0, s.bob || 0); // the body rides on its springs
    body(g, u, -47 * u, -48 * u, 94 * u, 38 * u, 9 * u, col);
    if (det) { // floral trim band along the waist
      rr(g, -46 * u, -47 * u, 92 * u, 6 * u, 3 * u); g.fillStyle = fl[0]; g.fill();
      for (let i = 0; i < 7; i++) { const fx = -38 * u + i * 12.7 * u, fy = -44 * u; g.fillStyle = fl[1]; for (let p = 0; p < 5; p++) { const a = p / 5 * 6.28 + 0.3; g.beginPath(); g.arc(fx + Math.cos(a) * 1.6 * u, fy + Math.sin(a) * 1.6 * u, 1.15 * u, 0, 7); g.fill(); } g.fillStyle = fl[2]; g.beginPath(); g.arc(fx, fy, 0.9 * u, 0, 7); g.fill(); }
      g.strokeStyle = rgba(fl[1], 0.55); g.lineWidth = Math.max(0.5, 0.7 * u); g.beginPath(); for (let i = 0; i < 8; i++) { const vx = -42 * u + i * 12 * u; g.moveTo(vx, -38 * u); g.quadraticCurveTo(vx + 3 * u, -35 * u, vx + 6 * u, -38 * u); } g.stroke(); // painted vine
    }
    rr(g, -47 * u, -16 * u, 94 * u, 5.5 * u, 2.5 * u); g.fillStyle = '#2e2628'; g.fill();
    for (const sx of [-1, 1]) { // tail lights with a soft glow
      if (det) { const gl = g.createRadialGradient(sx * 39.5 * u, -34 * u, 0, sx * 39.5 * u, -34 * u, 10 * u); gl.addColorStop(0, 'rgba(255,90,60,0.38)'); gl.addColorStop(1, 'rgba(255,90,60,0)'); g.fillStyle = gl; g.fillRect(sx * 39.5 * u - 10 * u, -44 * u, 20 * u, 20 * u); }
      rr(g, sx * 39.5 * u - 4.5 * u, -38.5 * u, 9 * u, 8 * u, 2.5 * u); g.fillStyle = '#d42a2a'; g.fill(); g.fillStyle = 'rgba(255,220,200,0.6)'; P(g, sx * 39.5 * u - 2.5 * u, -37 * u, 3 * u, 1.6 * u);
    }
    rr(g, -15 * u, -30.5 * u, 30 * u, 12 * u, 2 * u); g.fillStyle = '#fbf1d2'; g.fill(); ink(g, u, 0.6); text(g, s.plate || 'TD 01', 0, -24.3 * u, 6.4 * u, '#2a1c1a', 900); // painted number plate
    if (det) { g.fillStyle = '#1e1a1c'; g.beginPath(); g.arc(26 * u, -33 * u, 6.5 * u, 0, 7); g.fill(); g.fillStyle = '#8a8488'; g.beginPath(); g.arc(26 * u, -33 * u, 2.6 * u, 0, 7); g.fill(); } // spare wheel
    // canopy: a rounded hood with a cream piping and a soft sheen
    g.beginPath(); g.moveTo(-50 * u, -87 * u); g.quadraticCurveTo(0, -114 * u, 50 * u, -87 * u); g.quadraticCurveTo(49 * u, -66 * u, 46 * u, -48 * u); g.lineTo(-46 * u, -48 * u); g.quadraticCurveTo(-49 * u, -66 * u, -50 * u, -87 * u); g.closePath();
    g.fillStyle = top; g.fill(); if (det) { const gr = g.createLinearGradient(-50 * u, 0, 50 * u, 0); gr.addColorStop(0, 'rgba(255,248,230,0.22)'); gr.addColorStop(0.45, 'rgba(255,248,230,0.05)'); gr.addColorStop(1, 'rgba(20,10,20,0.2)'); g.fillStyle = gr; g.fill(); } ink(g, u);
    if (det) { g.strokeStyle = rgba('#f6ecd6', 0.75); g.lineWidth = 1.8 * u; g.beginPath(); g.moveTo(-47 * u, -84 * u); g.quadraticCurveTo(0, -108 * u, 47 * u, -84 * u); g.stroke(); }
    rr(g, -34 * u, -82 * u, 68 * u, 28 * u, 7 * u); g.fillStyle = 'rgba(28,22,34,0.72)'; g.fill();
    g.fillStyle = '#3a2a24'; g.beginPath(); g.arc(0, -64 * u, 7.5 * u, 0, 7); g.fill(); g.fillStyle = '#2a2026'; g.beginPath(); g.arc(0, -56 * u, 12 * u, Math.PI, 0); g.fill(); // driver
    if (det) { g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(-30 * u, -80 * u); g.lineTo(-20 * u, -80 * u); g.lineTo(-30 * u, -58 * u); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,248,230,0.25)'; g.beginPath(); g.ellipse(-22 * u, -98 * u, 14 * u, 3 * u, -0.25, 0, 7); g.fill(); }
    g.restore();
  }
  function bus(g, x, y, w, s) { const u = w / 100; g.save(); g.translate(x, y); shadow(g, u, 54); body(g, u, -50 * u, -102 * u, 100 * u, 94 * u, 8 * u, s.color || '#c8402e'); rr(g, -42 * u, -92 * u, 84 * u, 30 * u, 4 * u); g.fillStyle = '#2a3040'; g.fill(); g.fillStyle = 'rgba(255,240,210,0.18)'; P(g, -40 * u, -90 * u, 30 * u, 4 * u); g.fillStyle = '#f3e7c8'; P(g, -50 * u, -56 * u, 100 * u, 6 * u); g.fillStyle = '#2b8a5a'; P(g, -50 * u, -48 * u, 100 * u, 3 * u); if (w > 30) { rr(g, -34 * u, -112 * u, 68 * u, 10 * u, 3 * u); g.fillStyle = '#8a6a4a'; g.fill(); ink(g, u); g.fillStyle = ['#e8402a', '#2f62b0', '#f2c20d'][Math.floor((s.k || 0)) % 3]; P(g, -24 * u, -116 * u, 18 * u, 6 * u); P(g, 6 * u, -115 * u, 14 * u, 5 * u); } for (const sx of [-1, 1]) { rr(g, sx * 41 * u - 5 * u, -32 * u, 10 * u, 10 * u, 2 * u); g.fillStyle = '#d42a2a'; g.fill(); } rr(g, -14 * u, -25 * u, 28 * u, 8 * u, 2 * u); g.fillStyle = '#fbf1d2'; g.fill(); wheel(g, -36 * u, -6 * u, 9 * u); wheel(g, 36 * u, -6 * u, 9 * u); text(g, s.route || '45 STATION', 0, -70 * u, 7 * u, '#ffd86a'); g.restore(); }
  function truck(g, x, y, w, s) { const u = w / 100; g.save(); g.translate(x, y); shadow(g, u, 54); body(g, u, -50 * u, -112 * u, 100 * u, 92 * u, 5 * u, '#e8862a'); g.fillStyle = '#1e8a5a'; P(g, -50 * u, -112 * u, 100 * u, 14 * u); g.fillStyle = '#d6309a'; P(g, -50 * u, -98 * u, 100 * u, 5 * u); if (w > 26) { for (let i = 0; i < 5; i++) { g.fillStyle = ['#ffe14d', '#f6f0e6', '#2f62b0', '#ffe14d', '#f6f0e6'][i]; g.beginPath(); g.arc(-36 * u + i * 18 * u, -84 * u, 4.5 * u, 0, 7); g.fill(); g.fillStyle = '#e8402a'; g.beginPath(); g.arc(-36 * u + i * 18 * u, -84 * u, 1.6 * u, 0, 7); g.fill(); } } text(g, 'HORN OK', 0, -64 * u, 12 * u, '#7a1010', 900); text(g, 'PLEASE', 0, -48 * u, 10 * u, '#1a3d8a', 900); g.fillStyle = '#3a3034'; P(g, -50 * u, -22 * u, 100 * u, 8 * u); for (const sx of [-1, 1]) { g.fillStyle = '#d42a2a'; P(g, sx * 44 * u - 4 * u, -30 * u, 8 * u, 8 * u); } if (w > 26) { g.fillStyle = '#1a1416'; for (const sx of [-1, 1]) P(g, sx * 30 * u - 6 * u, -14 * u, 12 * u, 6 * u); } wheel(g, -38 * u, -7 * u, 9 * u); wheel(g, 38 * u, -7 * u, 9 * u); g.restore(); }
  function car(g, x, y, w, col, roof) { const u = w / 100; g.save(); g.translate(x, y); shadow(g, u, 52); body(g, u, -48 * u, -50 * u, 96 * u, 42 * u, 9 * u, col); body(g, u, -36 * u, -70 * u, 72 * u, 26 * u, 9 * u, roof || col); rr(g, -32 * u, -66 * u, 64 * u, 18 * u, 5 * u); g.fillStyle = '#2a3040'; g.fill(); g.fillStyle = 'rgba(255,240,210,0.2)'; P(g, -30 * u, -64 * u, 20 * u, 3 * u); for (const sx of [-1, 1]) { rr(g, sx * 40 * u - 6 * u, -41 * u, 12 * u, 7 * u, 2 * u); g.fillStyle = '#d42a2a'; g.fill(); } rr(g, -10 * u, -31 * u, 20 * u, 6 * u, 1.5 * u); g.fillStyle = '#fbf1d2'; g.fill(); g.fillStyle = '#2a2224'; P(g, -48 * u, -16 * u, 96 * u, 6 * u); wheel(g, -36 * u, -7 * u, 7 * u); wheel(g, 36 * u, -7 * u, 7 * u); g.restore(); }
  function jeep(g, x, y, w) { const u = w / 100; g.save(); g.translate(x, y); shadow(g, u, 52); body(g, u, -48 * u, -72 * u, 96 * u, 62 * u, 5 * u, '#46653a'); body(g, u, -44 * u, -82 * u, 88 * u, 16 * u, 4 * u, '#d8ceb0'); rr(g, -36 * u, -62 * u, 72 * u, 20 * u, 3 * u); g.fillStyle = '#2a3040'; g.fill(); g.fillStyle = '#1a1618'; g.beginPath(); g.arc(0, -30 * u, 12 * u, 0, 7); g.fill(); g.fillStyle = '#5a5458'; g.beginPath(); g.arc(0, -30 * u, 5 * u, 0, 7); g.fill(); for (const sx of [-1, 1]) { g.fillStyle = '#d42a2a'; P(g, sx * 42.5 * u - 3.5 * u, -36 * u, 7 * u, 10 * u); } wheel(g, -40 * u, -8 * u, 9 * u); wheel(g, 40 * u, -8 * u, 9 * u); g.restore(); }
  function scooter(g, x, y, w, s, t) { const u = w / 100; g.save(); g.translate(x, y); shadow(g, u, 26, 5); wheel(g, 0, -14 * u, 14 * u, (s.z || 0) / 200); body(g, u, -30 * u, -70 * u, 60 * u, 50 * u, 12 * u, s.color || '#2b6cc4'); g.fillStyle = '#d42a2a'; P(g, -12 * u, -46 * u, 24 * u, 8 * u); const sway = RM ? 0 : Math.sin(t * 2 + (s.k || 0)) * 1.2 * u; body(g, u, -32 * u + sway, -150 * u, 64 * u, 82 * u, 18 * u, s.shirt || '#f2f2f2', 0.18); g.fillStyle = s.helmet || '#333'; g.beginPath(); g.arc(sway, -166 * u, 22 * u, 0, 7); g.fill(); ink(g, u); g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.arc(sway - 7 * u, -174 * u, 6 * u, 0, 7); g.fill(); g.restore(); }
  // a bicycle from behind: the rider pedals, and carries milk cans, a school bag or a basket
  function cycle(g, x, y, w, s, t) {
    const u = w / 100, ph = (s.z || 0) / 90 + (s.k || 0), up = Math.sin(ph) * 14 * u, lean = Math.sin(ph) * 0.05, load = s.load || (Math.floor((s.k || 0) * 10) % 3 === 0 ? 'basket' : null);
    g.save(); g.translate(x, y); g.rotate(lean); shadow(g, u, 26, 5);
    wheel(g, 0, -30 * u, 30 * u, (s.z || 0) / 160); g.fillStyle = '#a8aeb6'; P(g, -3 * u, -58 * u, 6 * u, 30 * u); g.fillStyle = '#d42a2a'; P(g, -6 * u, -64 * u, 12 * u, 6 * u);
    if (load === 'can') for (const sx of [-27, 27]) { rr(g, sx * u - 11 * u, -100 * u, 22 * u, 36 * u, 7 * u); g.fillStyle = '#cfd3da'; g.fill(); ink(g, u); g.fillStyle = 'rgba(255,255,255,0.4)'; P(g, sx * u - 7 * u, -96 * u, 4 * u, 26 * u); }
    if (load === 'basket') { rr(g, -22 * u, -88 * u, 44 * u, 22 * u, 4 * u); g.fillStyle = '#b88a4a'; g.fill(); ink(g, u); g.strokeStyle = rgba('#7a5a2a', 0.7); g.lineWidth = Math.max(0.5, u); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-22 * u + i * 11 * u, -88 * u); g.lineTo(-22 * u + i * 11 * u, -66 * u); g.stroke(); } g.fillStyle = '#7ab04a'; g.beginPath(); g.arc(-8 * u, -90 * u, 6 * u, 0, 7); g.arc(8 * u, -91 * u, 5 * u, 0, 7); g.fill(); }
    g.fillStyle = s.leg || '#3b3b5a'; P(g, -20 * u, -96 * u - up, 14 * u, 50 * u + up); P(g, 6 * u, -96 * u + up, 14 * u, 50 * u - up);
    g.fillStyle = '#2a2224'; P(g, -24 * u, -48 * u - up, 18 * u, 8 * u); P(g, 6 * u, -48 * u + up, 18 * u, 8 * u);
    body(g, u, -28 * u, -170 * u, 56 * u, 80 * u, 16 * u, s.shirt || '#f2f2f2', 0.16);
    if (load === 'bag') body(g, u, -22 * u, -164 * u, 44 * u, 48 * u, 9 * u, s.color || '#2b6cc4', 0.2);
    g.fillStyle = '#8a5a3a'; P(g, -40 * u, -158 * u, 12 * u, 40 * u); P(g, 28 * u, -158 * u, 12 * u, 40 * u);
    g.beginPath(); g.arc(0, -188 * u, 20 * u, 0, 7); g.fill(); g.fillStyle = s.cap || '#1a1a1a'; g.beginPath(); g.arc(0, -194 * u, 20 * u, Math.PI, 0); g.fill();
    g.restore();
  }
  // a motorcycle from behind: leans into its line; the rider's scarf or the pillion's dupatta flutters
  function bike(g, x, y, w, s, t) {
    const u = w / 100, fl = RM ? 0 : Math.sin(t * 9 + (s.k || 0) * 3);
    g.save(); g.translate(x, y); g.rotate(s.lean || 0); shadow(g, u, 34);
    wheel(g, 0, -22 * u, 22 * u, (s.z || 0) / 150); g.fillStyle = '#a8aeb6'; P(g, 18 * u, -40 * u, 16 * u, 7 * u);
    body(g, u, -26 * u, -70 * u, 52 * u, 30 * u, 9 * u, s.color || '#c8322a');
    g.fillStyle = '#d42a2a'; P(g, -12 * u, -66 * u, 24 * u, 8 * u); g.fillStyle = '#ffb000'; P(g, -28 * u, -64 * u, 8 * u, 6 * u); P(g, 20 * u, -64 * u, 8 * u, 6 * u);
    rr(g, -14 * u, -54 * u, 28 * u, 11 * u, 2 * u); g.fillStyle = '#fbf1d2'; g.fill(); text(g, s.plate || 'MH 04', 0, -48.5 * u, 6 * u, '#2a1c1a', 900);
    const rider = (dy, shirt, helmet, wide) => {
      g.fillStyle = '#2a2a3a'; P(g, -30 * u * wide, -90 * u + dy, 18 * u, 26 * u); P(g, 12 * u * wide, -90 * u + dy, 18 * u, 26 * u);
      body(g, u, -30 * u * wide, -166 * u + dy, 60 * u * wide, 82 * u, 18 * u, shirt, 0.16);
      if (helmet) { g.fillStyle = helmet; g.beginPath(); g.arc(0, -184 * u + dy, 24 * u, 0, 7); g.fill(); ink(g, u); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(-8 * u, -192 * u + dy, 7 * u, 0, 7); g.fill(); }
      else { g.fillStyle = '#8a5a3a'; g.beginPath(); g.arc(0, -184 * u + dy, 21 * u, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(0, -190 * u + dy, 21 * u, Math.PI, 0); g.fill(); }
    };
    rider(-14 * u, s.shirt || '#2b6cc4', s.helmet || '#222', 1);
    if (!s.pillion && s.dupatta) { g.fillStyle = s.dupatta; g.beginPath(); g.moveTo(-14 * u, -166 * u); g.quadraticCurveTo(-34 * u, (-150 + fl * 6) * u, (-52 + fl * 4) * u, (-140 + fl * 8) * u); g.lineTo((-48 + fl * 3) * u, (-130 + fl * 8) * u); g.quadraticCurveTo(-30 * u, -140 * u, -10 * u, -156 * u); g.fill(); } // scarf
    if (s.pillion) { rider(10 * u, s.pillion, null, 1.05); if (s.dupatta) { g.fillStyle = s.dupatta; P(g, -32 * u, -150 * u, 64 * u, 14 * u); g.beginPath(); g.moveTo(26 * u, -150 * u); g.quadraticCurveTo((40 + fl * 4) * u, -130 * u, (36 + fl * 8) * u, -100 * u); g.lineTo((28 + fl * 6) * u, -100 * u); g.quadraticCurveTo(30 * u, -130 * u, 22 * u, -146 * u); g.fill(); } }
    g.restore();
  }
  // the patrol bike: the motorcycle in white, a rider in khaki, two lamps that take turns
  function copbike(g, x, y, w, s, t) {
    const u = w / 100; bike(g, x, y, w, s, t); g.save(); g.translate(x, y); g.rotate(s.lean || 0); g.fillStyle = '#2f4a8a'; P(g, -26 * u, -50 * u, 10 * u, 8 * u); P(g, 16 * u, -50 * u, 10 * u, 8 * u); g.fillStyle = '#8a7046'; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * 10 * u, -104 * u); g.lineTo(m * 31 * u, -104 * u); g.lineTo(m * 35 * u, -62 * u); g.lineTo(m * 22 * u, -62 * u); g.fill(); } rr(g, -25 * u, -82 * u, 50 * u, 15 * u, 6 * u); g.fillStyle = '#2e2422'; g.fill(); for (const m of [-1, 1]) { body(g, u, m * 36 * u - 10 * u, -66 * u, 20 * u, 30 * u, 4 * u, '#f4f4f0', 0.2); g.fillStyle = '#2f4a8a'; P(g, m * 36 * u - 10 * u, -54 * u, 20 * u, 7 * u); }
    g.fillStyle = '#2f4a8a'; P(g, -22 * u, -204 * u, 44 * u, 5 * u); text(g, 'POLICE', 0, -138 * u, 12 * u, '#2f3a5a', 900); const on = Math.sin(t * 10 + (s.k || 0) * 2) > 0; for (const [m, a, b] of [[-1, '#ff4a3a', on], [1, '#4a86ff', !on]]) { g.strokeStyle = '#5a5458'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(m * 28 * u, -62 * u); g.lineTo(m * 44 * u, -112 * u); g.stroke(); if (b) { g.fillStyle = rgba(a, 0.3); g.beginPath(); g.arc(m * 44 * u, -118 * u, 17 * u, 0, 7); g.fill(); } g.fillStyle = b ? a : dk(a, 0.45); g.beginPath(); g.arc(m * 44 * u, -118 * u, 8 * u, 0, 7); g.fill(); ink(g, u); }
    g.restore();
  }
  const ROOFS = ['#c8402e', '#2f62b0', '#2a7a52', '#d6782a', '#7a3a8a'];
  function rickshaw(g, x, y, w, s, t) { // cycle rickshaw: a painted canvas hood, the puller pedalling in front
    const u = w / 100, roof = ROOFS[Math.floor((s.k || 0) * 7) % ROOFS.length], ph = (s.z || 0) / 90 + (s.k || 0), up = Math.sin(ph) * 6 * u;
    g.save(); g.translate(x, y); shadow(g, u, 50);
    wheel(g, -40 * u, -18 * u, 18 * u, (s.z || 0) / 160); wheel(g, 40 * u, -18 * u, 18 * u, (s.z || 0) / 160 + 0.3);
    g.fillStyle = '#f0c8a0'; P(g, -6 * u, -150 * u - up, 12 * u, 20 * u); g.fillStyle = '#e8e2d4'; g.beginPath(); g.arc(0, -156 * u - up, 9 * u, Math.PI, 0); g.fill(); // the puller's head beyond the hood
    body(g, u, -40 * u, -60 * u, 80 * u, 30 * u, 5 * u, '#3a5ec4');
    if (w > 26) { g.strokeStyle = rgba('#f2c20d', 0.8); g.lineWidth = Math.max(0.6, 1.2 * u); g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(-32 * u + i * 16 * u, -46 * u); g.arc(-32 * u + i * 16 * u, -46 * u, 4 * u, 0, 7); } g.stroke(); }
    g.beginPath(); g.moveTo(-46 * u, -110 * u); g.quadraticCurveTo(0, -128 * u, 46 * u, -110 * u); g.lineTo(40 * u, -60 * u); g.lineTo(-40 * u, -60 * u); g.closePath(); g.fillStyle = roof; g.fill(); ink(g, u);
    g.strokeStyle = rgba('#1a1010', 0.3); g.lineWidth = Math.max(0.5, u); for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(k * 80 * u, -122 * u + Math.abs(k) * 10 * u); g.lineTo(k * 70 * u, -62 * u); g.stroke(); }
    g.fillStyle = '#f2e7c8'; P(g, -30 * u, -100 * u, 60 * u, 6 * u);
    g.restore();
  }
  function cart(g, x, y, w) { const u = w / 100; g.save(); g.translate(x, y); shadow(g, u, 50); g.fillStyle = '#e8dcc0'; g.beginPath(); g.ellipse(0, -70 * u, 46 * u, 30 * u, 0, Math.PI, 0); g.fill(); ink(g, u); g.fillStyle = '#e8dcc0'; P(g, -46 * u, -70 * u, 92 * u, 20 * u); g.fillStyle = '#7a5a3a'; P(g, -48 * u, -52 * u, 96 * u, 8 * u); g.strokeStyle = '#5a3a1f'; g.lineWidth = 4 * u; for (const sx of [-42, 42]) { g.beginPath(); g.arc(sx * u, -26 * u, 24 * u, 0, 7); g.stroke(); g.beginPath(); g.moveTo(sx * u, -50 * u); g.lineTo(sx * u, -2 * u); g.stroke(); } g.fillStyle = '#efe9dc'; g.beginPath(); g.arc(-30 * u, -108 * u, 9 * u, 0, 7); g.arc(30 * u, -108 * u, 9 * u, 0, 7); g.fill(); g.restore(); }
  function tractor(g, x, y, w) { const u = w / 100; g.save(); g.translate(x, y); shadow(g, u, 54); body(g, u, -22 * u, -90 * u, 44 * u, 50 * u, 5 * u, '#c8402e'); g.fillStyle = '#2a3040'; P(g, -16 * u, -84 * u, 32 * u, 18 * u); g.fillStyle = '#3a3034'; P(g, -6 * u, -112 * u, 6 * u, 22 * u); wheel(g, -36 * u, -30 * u, 30 * u); wheel(g, 36 * u, -30 * u, 30 * u); g.fillStyle = '#d8b04a'; g.beginPath(); g.arc(-36 * u, -30 * u, 8 * u, 0, 7); g.arc(36 * u, -30 * u, 8 * u, 0, 7); g.fill(); g.restore(); }
  function cow(g, x, y, w, s, t) { const u = w / 100, f = s.face || 1, br = RM ? 0 : Math.sin(t * 1.6 + (s.z || 0)) * 0.8 * u; g.save(); g.translate(x, y); shadow(g, u, 44, 5); g.scale(f, 1); g.fillStyle = '#d8d0c0'; for (const lx of [-34, -22, 14, 24]) P(g, lx * u, -22 * u, 6 * u, 22 * u); rr(g, -40 * u, -48 * u - br, 70 * u, 30 * u + br, 13 * u); g.fillStyle = '#f3eee4'; g.fill(); ink(g, u); rr(g, 26 * u, -58 * u, 20 * u, 18 * u, 7 * u); g.fill(); ink(g, u); g.fillStyle = '#6b5a48'; g.beginPath(); g.moveTo(30 * u, -58 * u); g.lineTo(26 * u, -68 * u); g.lineTo(34 * u, -60 * u); g.moveTo(42 * u, -58 * u); g.lineTo(46 * u, -68 * u); g.lineTo(38 * u, -60 * u); g.fill(); g.fillStyle = '#c05a4a'; P(g, -8 * u, -54 * u, 14 * u, 8 * u); g.fillStyle = '#e8b02a'; P(g, -8 * u, -47 * u, 14 * u, 2 * u); g.fillStyle = '#222'; P(g, 36 * u, -52 * u, 3 * u, 3 * u); g.restore(); }
  function goat(g, x, y, w, s, t) { const u = w / 100, f = s.face || 1, nod = RM ? 0 : Math.sin(t * 3 + (s.z || 0)) * 2 * u; g.save(); g.translate(x, y); shadow(g, u, 34, 5); g.scale(f, 1); g.fillStyle = s.color || '#3a2e28'; rr(g, -36 * u, -56 * u, 60 * u, 28 * u, 11 * u); g.fill(); ink(g, u, 0.3); for (const lx of [-30, -18, 8, 16]) P(g, lx * u, -30 * u, 6 * u, 30 * u); rr(g, 18 * u, -74 * u + nod, 22 * u, 20 * u, 7 * u); g.fill(); g.strokeStyle = '#bbaa99'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(24 * u, -74 * u + nod); g.quadraticCurveTo(18 * u, -88 * u + nod, 10 * u, -84 * u + nod); g.stroke(); g.restore(); }
  // ---- the scooter: seen from behind, rider dressed for the season; each rider carries their own load ----
  // s: color, top (second paint), shirt, helmet, load (tiffin | guitar | parcel | pillion | flowers | bag), lean, hop, season, spin
  const DRESS = { barsaat: { coat: '#f2c83a', hood: 1 }, sard: { muffler: 1 }, garmi: { light: 1 }, sharad: { scarf: 1 }, basant: { scarf: 1 } };
  // the helmet, centred at (0, -170u); s.hat picks a painted pattern from the shop
  const HATS = {
    tarbooz(g, u) { g.strokeStyle = '#1f6a34'; g.lineWidth = 4 * u; for (const k of [-15, -6, 6, 15]) { g.beginPath(); g.moveTo(k * 0.3 * u, -191 * u); g.quadraticCurveTo(k * 1.5 * u, -172 * u, k * u, -148 * u); g.stroke(); } },
    zebra(g, u) { g.fillStyle = '#26222a'; for (let i = 0; i < 4; i++) for (const m of [-1, 1]) { const y = (-188 + i * 9) * u; g.beginPath(); g.moveTo(m * 23 * u, y); g.quadraticCurveTo(m * 10 * u, y + 1 * u, m * 2 * u, y + 7 * u); g.quadraticCurveTo(m * 12 * u, y + 6 * u, m * 23 * u, y + 5 * u); g.fill(); } },
    taare(g, u) { g.fillStyle = '#ffe08a'; for (const [x, y, q] of [[0, -172, 8], [-13, -180, 4], [13, -181, 4], [-13, -163, 3.4], [14, -164, 3.4], [2, -186, 2.6]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? q * 0.45 : q; g.lineTo((x + Math.cos(a) * d) * u, (y + Math.sin(a) * d) * u); } g.fill(); } },
    phool(g, u) { for (const [x, y] of [[0, -174], [-14, -167], [14, -168], [-9, -185], [10, -185]]) { g.fillStyle = '#fff6ea'; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; g.beginPath(); g.arc((x + Math.cos(a) * 3.6) * u, (y + Math.sin(a) * 3.6) * u, 2.7 * u, 0, 7); g.fill(); } g.fillStyle = '#f2b01e'; g.beginPath(); g.arc(x * u, y * u, 2.3 * u, 0, 7); g.fill(); } },
    aag(g, u) { for (const [c, k] of [['#e8462a', 1], ['#ffb42e', 0.62]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-23 * u, -150 * u); for (let i = 0; i < 5; i++) { const x = -21 + i * 10.5; g.quadraticCurveTo((x - 1) * u, (-150 - 22 * k) * u, (x + 3) * u, (-150 - (i % 2 ? 26 : 35) * k) * u); g.quadraticCurveTo((x + 8) * u, (-150 - 16 * k) * u, (x + 8) * u, (-150 - 9 * k) * u); } g.lineTo(23 * u, -150 * u); g.fill(); } },
    rangoli(g, u) { for (const [d, q, n, c] of [[15, 2.6, 12, '#ffe08a'], [9, 3.2, 8, '#ff7aa8'], [0, 4, 1, '#fff6ea']]) { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * 6.283; g.beginPath(); g.arc(Math.cos(a) * d * u, (-172 + Math.sin(a) * d) * u, q * u, 0, 7); g.fill(); } } },
    taj(g, u) { g.fillStyle = 'rgba(255,250,220,0.55)'; g.beginPath(); g.ellipse(-8 * u, -178 * u, 7 * u, 10 * u, 0.5, 0, 7); g.fill(); g.strokeStyle = '#8a5a14'; g.lineWidth = 1.6 * u; for (const y of [-166, -160]) { g.beginPath(); g.moveTo(-22 * u, y * u); g.quadraticCurveTo(0, (y + 5) * u, 22 * u, y * u); g.stroke(); } for (const [x, c] of [[-12, '#e03a5a'], [0, '#2f8a5a'], [12, '#2f62c0']]) { g.fillStyle = c; g.beginPath(); g.arc(x * u, (-161 + (x ? 0 : 1.5)) * u, 3 * u, 0, 7); g.fill(); } },
  };
  function helmet(g, u, s, two) {
    g.fillStyle = s.helmet || '#d8452f'; g.beginPath(); g.ellipse(0, -170 * u, 21 * u, 20 * u, 0, 0, 7); g.fill();
    if (HATS[s.hat]) { g.save(); g.clip(); HATS[s.hat](g, u); g.restore(); g.beginPath(); g.ellipse(0, -170 * u, 21 * u, 20 * u, 0, 0, 7); ink(g, u); }
    else { ink(g, u); g.fillStyle = s.stripe || two; g.beginPath(); g.moveTo(-5 * u, -190 * u); g.lineTo(5 * u, -190 * u); g.lineTo(5 * u, -151 * u); g.lineTo(-5 * u, -151 * u); g.fill(); }
    g.fillStyle = '#2a2224'; P(g, -18 * u, -157 * u, 36 * u, 4 * u); g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(-10 * u, -179 * u, 5 * u, 4 * u, -0.6, 0, 7); g.fill();
  }
  function scooty(g, x, yb, w, s, t) {
    const u = w / 100, col = s.color || '#2fa39a', two = s.top || '#f6ecd6', det = w > 26, D = DRESS[s.season] || {}, fl = RM ? 0 : Math.sin(t * 10 + (s.k || 0) * 2), hop = (s.hop || 0) * 60 * u;
    g.save(); g.translate(x, yb);
    g.fillStyle = 'rgba(46,28,24,0.28)'; g.beginPath(); g.ellipse(0, -1.5 * u, (34 - (s.hop || 0) * 12) * u, 5.5 * u, 0, 0, 7); g.fill();
    g.translate(0, -hop); if (s.lean) g.rotate(s.lean); g.translate(0, s.bob || 0);
    wheel(g, 0, -15 * u, 15 * u, s.spin || 0);
    // body: a rounded tail with two side panels and a chrome rail
    g.beginPath(); g.moveTo(-31 * u, -30 * u); g.quadraticCurveTo(-35 * u, -62 * u, -22 * u, -74 * u); g.lineTo(22 * u, -74 * u); g.quadraticCurveTo(35 * u, -62 * u, 31 * u, -30 * u); g.quadraticCurveTo(0, -18 * u, -31 * u, -30 * u); g.closePath(); g.fillStyle = col; g.fill();
    if (det && !LITE) { const gr = g.createLinearGradient(-32 * u, 0, 32 * u, 0); gr.addColorStop(0, 'rgba(255,250,235,0.4)'); gr.addColorStop(0.4, 'rgba(255,250,235,0)'); gr.addColorStop(1, 'rgba(30,14,30,0.28)'); g.fillStyle = gr; g.fill(); } ink(g, u);
    g.fillStyle = two; g.beginPath(); g.moveTo(-13 * u, -72 * u); g.lineTo(13 * u, -72 * u); g.quadraticCurveTo(16 * u, -44 * u, 11 * u, -25 * u); g.lineTo(-11 * u, -25 * u); g.quadraticCurveTo(-16 * u, -44 * u, -13 * u, -72 * u); g.fill(); ink(g, u, 0.3);
    if (det) { const gl = g.createRadialGradient(0, -58 * u, 0, 0, -58 * u, 18 * u); gl.addColorStop(0, s.brake ? 'rgba(255,70,50,0.75)' : 'rgba(255,90,60,0.35)'); gl.addColorStop(1, 'rgba(255,90,60,0)'); g.fillStyle = gl; g.fillRect(-18 * u, -76 * u, 36 * u, 36 * u); }
    rr(g, -9 * u, -63 * u, 18 * u, 9 * u, 4 * u); g.fillStyle = s.brake ? '#ff4a34' : '#d42a2a'; g.fill(); g.fillStyle = 'rgba(255,230,210,0.6)'; P(g, -6 * u, -61.5 * u, 6 * u, 2 * u);
    for (const m of [-1, 1]) { g.fillStyle = '#ffb43a'; g.beginPath(); g.ellipse(m * 23 * u, -60 * u, 4 * u, 3 * u, 0, 0, 7); g.fill(); g.strokeStyle = '#d8d4cc'; g.lineWidth = Math.max(0.7, 2 * u); g.beginPath(); g.moveTo(m * 30 * u, -38 * u); g.quadraticCurveTo(m * 38 * u, -34 * u, m * 33 * u, -25 * u); g.stroke(); }
    rr(g, -13 * u, -45 * u, 26 * u, 11 * u, 2 * u); g.fillStyle = '#fbf1d2'; g.fill(); ink(g, u, 0.6); text(g, s.plate || 'SS 12', 0, -39.2 * u, 6.2 * u, '#2a1c1a', 900);
    g.fillStyle = '#8a8488'; rr(g, 20 * u, -20 * u, 15 * u, 7 * u, 3 * u); g.fill(); // exhaust
    // mirrors and bars, seen past the rider
    g.strokeStyle = '#4a4448'; g.lineWidth = Math.max(0.8, 2.4 * u); for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * 20 * u, -100 * u); g.lineTo(m * 44 * u, -106 * u); g.lineTo(m * 47 * u, -124 * u); g.stroke(); g.fillStyle = '#5a5458'; g.beginPath(); g.ellipse(m * 48 * u, -128 * u, 7 * u, 6 * u, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(200,226,240,0.8)'; g.beginPath(); g.ellipse(m * 48 * u, -128 * u, 5 * u, 4 * u, 0, 0, 7); g.fill(); }
    // legs on the footboard, seat
    g.fillStyle = s.leg || '#3b3b5a'; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * 14 * u, -82 * u); g.quadraticCurveTo(m * 37 * u, -82 * u, m * 35 * u, -60 * u); g.lineTo(m * 34 * u, -42 * u); g.lineTo(m * 26 * u, -42 * u); g.lineTo(m * 24 * u, -66 * u); g.closePath(); g.fill(); }
    rr(g, -23 * u, -82 * u, 46 * u, 11 * u, 5 * u); g.fillStyle = '#3a2624'; g.fill();
    // rider
    const shirt = D.coat && !s.rivalCoat ? D.coat : s.rivalCoat && D.coat ? s.rivalCoat : s.shirt || '#f2f2f2', skin = s.skin || '#9a6440', arm = D.light ? skin : shirt;
    for (const m of [-1, 1]) { g.strokeStyle = arm; g.lineWidth = 10 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(m * 24 * u, -138 * u); g.quadraticCurveTo(m * 41 * u, -124 * u, m * 39 * u, -107 * u); g.stroke(); g.fillStyle = skin; g.beginPath(); g.arc(m * 39 * u, -106 * u, 5.5 * u, 0, 7); g.fill(); }
    g.lineCap = 'butt';
    g.beginPath(); g.moveTo(-25 * u, -80 * u); g.quadraticCurveTo(-33 * u, -120 * u, -27 * u, -142 * u); g.quadraticCurveTo(0, -156 * u, 27 * u, -142 * u); g.quadraticCurveTo(33 * u, -120 * u, 25 * u, -80 * u); g.quadraticCurveTo(0, -74 * u, -25 * u, -80 * u); g.closePath(); g.fillStyle = shirt; g.fill();
    if (det && !LITE) { const gr = g.createLinearGradient(0, -150 * u, 0, -78 * u); gr.addColorStop(0, 'rgba(255,250,235,0.22)'); gr.addColorStop(0.5, 'rgba(255,250,235,0)'); gr.addColorStop(1, 'rgba(40,20,30,0.25)'); g.fillStyle = gr; g.fill(); } ink(g, u);
    if (D.coat) { g.strokeStyle = 'rgba(90,60,20,0.35)'; g.lineWidth = Math.max(0.6, 1.4 * u); g.beginPath(); g.moveTo(0, -146 * u); g.lineTo(0, -80 * u); g.moveTo(-22 * u, -112 * u); g.quadraticCurveTo(0, -104 * u, 22 * u, -112 * u); g.stroke(); }
    LOADS[s.load] && LOADS[s.load](g, u, s, fl, det, skin);
    // helmet, with a stripe and a shine
    g.fillStyle = skin; P(g, -8 * u, -156 * u, 16 * u, 10 * u);
    helmet(g, u, s, two);
    if (D.muffler || D.scarf) { const c = s.scarf || '#e0457a', L1 = D.muffler ? 1 : 1.35; g.fillStyle = c; rr(g, -19 * u, -155 * u, 38 * u, 9 * u, 4 * u); g.fill(); g.beginPath(); g.moveTo(8 * u, -152 * u); g.quadraticCurveTo((30 + fl * 3) * u * L1, (-150 + fl * 4) * u, (46 + fl * 4) * u * L1, (-138 + fl * 9) * u); g.lineTo((44 + fl * 4) * u * L1, (-128 + fl * 9) * u); g.quadraticCurveTo(26 * u * L1, (-138 + fl * 4) * u, 8 * u, -144 * u); g.fill(); ink(g, u, 0.25); }
    g.restore();
  }
  const LOADS = {
    bag(g, u, s, fl, det) { body(g, u, -20 * u, -140 * u, 40 * u, 48 * u, 9 * u, s.bag || '#b8602e', 0.2); if (det) { rr(g, -14 * u, -116 * u, 28 * u, 18 * u, 4 * u); g.strokeStyle = 'rgba(60,30,20,0.5)'; g.lineWidth = 1.4 * u; g.stroke(); g.fillStyle = '#f6d27a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? 2.6 : 6) * u; g.lineTo(Math.cos(a) * q, -127 * u + Math.sin(a) * q); } g.fill(); } },
    tiffin(g, u, s, fl, det) { for (const m of [-1, 1]) for (let i = 0; i < 4; i++) body(g, u, m * 40 * u - 11 * u, (-62 - i * 13) * u, 22 * u, 12 * u, 3 * u, i % 2 ? '#cfd3da' : '#e6e8ec', 0.3); g.strokeStyle = '#6a6a70'; g.lineWidth = 2 * u; for (const m of [-1, 1]) { g.beginPath(); g.arc(m * 40 * u, -102 * u, 7 * u, Math.PI, 0); g.stroke(); } },
    guitar(g, u, s, fl, det) { g.save(); g.translate(0, -112 * u); g.rotate(-0.5); body(g, u, -4 * u, -78 * u, 8 * u, 60 * u, 2 * u, '#5a3a26', 0.1); body(g, u, -8 * u, -88 * u, 16 * u, 14 * u, 3 * u, '#3a2418', 0.1); g.fillStyle = '#c87a34'; g.beginPath(); g.ellipse(0, -10 * u, 17 * u, 15 * u, 0, 0, 7); g.ellipse(0, 14 * u, 22 * u, 19 * u, 0, 0, 7); g.fill(); ink(g, u); g.fillStyle = '#3a2018'; g.beginPath(); g.arc(0, 2 * u, 6 * u, 0, 7); g.fill(); g.restore(); },
    parcel(g, u, s, fl, det) { body(g, u, -34 * u, -128 * u, 68 * u, 50 * u, 3 * u, '#c89a62', 0.2); g.fillStyle = '#b0482f'; P(g, -4 * u, -128 * u, 8 * u, 50 * u); P(g, -34 * u, -107 * u, 68 * u, 6 * u); body(g, u, -24 * u, -152 * u, 48 * u, 24 * u, 3 * u, '#b88a54', 0.2); g.fillStyle = '#3a7a9a'; P(g, -4 * u, -152 * u, 8 * u, 24 * u); },
    flowers(g, u, s, fl, det) { for (const m of [-1, 1]) { body(g, u, m * 40 * u - 15 * u, -74 * u, 30 * u, 30 * u, 5 * u, '#a8783c', 0.15); for (let i = 0; i < 9; i++) { g.fillStyle = ['#f2a20d', '#e8402a', '#f6e0a0', '#e86aa0'][i % 4]; g.beginPath(); g.arc(m * 40 * u + ((i % 5) - 2) * 6.5 * u, (-78 - Math.floor(i / 5) * 8) * u, 5 * u, 0, 7); g.fill(); } } },
    pillion(g, u, s, fl, det, skin) { body(g, u, -24 * u, -136 * u, 48 * u, 58 * u, 16 * u, '#e86aa0', 0.16); g.fillStyle = '#f2c20d'; g.beginPath(); g.moveTo(-20 * u, -134 * u); g.lineTo(-6 * u, -136 * u); g.quadraticCurveTo(14 * u, -110 * u, (36 + fl * 5) * u, (-92 + fl * 8) * u); g.lineTo((30 + fl * 5) * u, (-82 + fl * 8) * u); g.quadraticCurveTo(0, -100 * u, -20 * u, -134 * u); g.fill(); g.fillStyle = skin; g.beginPath(); g.arc(0, -148 * u, 14 * u, 0, 7); g.fill(); g.fillStyle = '#1e1618'; g.beginPath(); g.arc(0, -151 * u, 15 * u, 0, 7); g.fill(); P(g, -4 * u, -142 * u, 8 * u, 40 * u); g.fillStyle = '#e8402a'; g.beginPath(); g.arc(0, -102 * u, 4 * u, 0, 7); g.fill(); },
  };
  // a camel with a saddle cloth, and a shaggy yak: neither cares about your horn
  function camel(g, x, y, w, s, t) { const u = w / 100, f = s.face || 1, n = RM ? 0 : Math.sin(t * 1.5 + (s.z || 0)) * 1.5 * u, c = '#d0a068'; g.save(); g.translate(x, y); shadow(g, u, 40, 4); g.scale(f, 1); g.fillStyle = dk(c, 0.12); for (const lx of [-30, -20, 10, 19]) { g.beginPath(); g.moveTo(lx * u - 3 * u, -52 * u); g.lineTo(lx * u + 4 * u, -52 * u); g.lineTo(lx * u + 2 * u, 0); g.lineTo(lx * u - 3 * u, 0); g.fill(); }
    g.fillStyle = c; g.beginPath(); g.moveTo(-40 * u, -52 * u); g.quadraticCurveTo(-40 * u, -78 * u, -18 * u, -76 * u); g.quadraticCurveTo(-6 * u, -104 * u, 8 * u, -76 * u); g.quadraticCurveTo(26 * u, -74 * u, 30 * u, -64 * u); g.quadraticCurveTo(42 * u, -70 * u, 38 * u, -102 * u + n); g.lineTo(46 * u, -104 * u + n); g.quadraticCurveTo(52 * u, -58 * u, 24 * u, -46 * u); g.quadraticCurveTo(-8 * u, -38 * u, -40 * u, -52 * u); g.closePath(); g.fill(); ink(g, u);
    g.beginPath(); g.ellipse(48 * u, -106 * u + n, 12 * u, 6.5 * u, 0.15, 0, 7); g.fillStyle = c; g.fill(); ink(g, u); g.fillStyle = '#2a1c1a'; g.beginPath(); g.arc(48 * u, -108 * u + n, 1.4 * u, 0, 7); g.fill(); g.fillStyle = dk(c, 0.2); g.beginPath(); g.ellipse(39 * u, -112 * u + n, 2.4 * u, 4 * u, -0.3, 0, 7); g.fill();
    g.fillStyle = '#c8303a'; g.beginPath(); g.moveTo(-22 * u, -78 * u); g.quadraticCurveTo(-6 * u, -108 * u, 12 * u, -78 * u); g.lineTo(14 * u, -52 * u); g.lineTo(-24 * u, -52 * u); g.closePath(); g.fill(); ink(g, u, 0.3); g.fillStyle = '#f2c20d'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo((-23 + i * 6.2) * u, -56 * u); g.lineTo((-17 + i * 6.2) * u, -56 * u); g.lineTo((-20 + i * 6.2) * u, -62 * u); g.fill(); g.fillRect((-21 + i * 6.2) * u, -52 * u, 1.6 * u, 6 * u); } g.restore(); }
  function yak(g, x, y, w, s, t) { const u = w / 100, f = s.face || 1, n = RM ? 0 : Math.sin(t * 1.3 + (s.z || 0)) * 1.2 * u, c = s.k % 2 ? '#4a3830' : '#2e2628'; g.save(); g.translate(x, y); shadow(g, u, 44, 5); g.scale(f, 1); g.fillStyle = dk(c, 0.2); for (const lx of [-28, -16, 10, 20]) P(g, lx * u, -18 * u, 7 * u, 18 * u);
    g.fillStyle = c; g.beginPath(); g.moveTo(-42 * u, -44 * u); g.quadraticCurveTo(-34 * u, -66 * u, -8 * u, -62 * u); g.quadraticCurveTo(10 * u, -78 * u, 26 * u, -60 * u); g.lineTo(34 * u, -40 * u); for (let i = 0; i < 11; i++) g.lineTo((32 - i * 7) * u, (i % 2 ? -18 : -8) * u); g.closePath(); g.fill(); ink(g, u, 0.35);
    g.beginPath(); g.ellipse(36 * u, -48 * u + n, 12 * u, 13 * u, 0.2, 0, 7); g.fill(); g.fillStyle = '#cfc4b8'; g.beginPath(); g.ellipse(42 * u, -40 * u + n, 6.5 * u, 5 * u, 0.2, 0, 7); g.fill(); g.strokeStyle = '#e8dcc4'; g.lineWidth = 3.4 * u; for (const m of [-1, 1]) { g.beginPath(); g.moveTo((34 + m * 7) * u, -58 * u + n); g.quadraticCurveTo((34 + m * 19) * u, -62 * u + n, (34 + m * 15) * u, -76 * u + n); g.stroke(); } g.fillStyle = '#f6e8d0'; g.beginPath(); g.arc(38 * u, -50 * u + n, 1.6 * u, 0, 7); g.fill();
    g.strokeStyle = c; g.lineWidth = 7 * u; g.beginPath(); g.moveTo(-40 * u, -46 * u); g.quadraticCurveTo(-52 * u, -34 * u, -46 * u, -14 * u); g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = ['#3a6ac8', '#f6f2ea', '#d8402e', '#f2c20d'][i]; P(g, (-14 + i * 8) * u, -64 * u, 6 * u, 9 * u); } g.restore(); }
  // drinks on the road: a clay cup of chai, a coconut, a glass; each bobs and glows
  function drink(g, x, y, w, s, t) { const u = w / 100, b = RM ? 0 : Math.sin(t * 4 + (s.k || 0)) * 8 * u; g.save(); g.translate(x, y); shadow(g, u, 26, 6); g.translate(0, -34 * u + b); const gl = g.createRadialGradient(0, -24 * u, 0, 0, -24 * u, 62 * u); gl.addColorStop(0, 'rgba(255,236,160,0.75)'); gl.addColorStop(1, 'rgba(255,226,130,0)'); g.fillStyle = gl; g.fillRect(-62 * u, -86 * u, 124 * u, 124 * u); const k = s.kind;
    if (k === 'nariyal') { g.fillStyle = '#6fae4a'; g.beginPath(); g.ellipse(0, -18 * u, 32 * u, 34 * u, 0, 0, 7); g.fill(); ink(g, u * 2, 0.5); g.fillStyle = '#fbf6e6'; g.beginPath(); g.ellipse(0, -46 * u, 18 * u, 7 * u, 0, 0, 7); g.fill(); g.strokeStyle = '#e8402a'; g.lineWidth = 5 * u; g.beginPath(); g.moveTo(3 * u, -46 * u); g.lineTo(16 * u, -82 * u); g.stroke(); }
    else { const c = { chai: '#b8683a', kahwa: '#e8dcc4', nimbu: '#d8f0c8', lassi: '#c8803e' }[k] || '#b8683a', f = { chai: '#c88a4e', kahwa: '#d8a02a', nimbu: '#e8e878', lassi: '#fdf6e6' }[k] || '#c88a4e'; g.fillStyle = c; g.beginPath(); g.moveTo(-28 * u, -52 * u); g.lineTo(28 * u, -52 * u); g.lineTo(19 * u, 14 * u); g.lineTo(-19 * u, 14 * u); g.closePath(); g.fill(); ink(g, u * 2, 0.5); g.fillStyle = f; g.beginPath(); g.ellipse(0, -52 * u, 28 * u, 8 * u, 0, 0, 7); g.fill(); ink(g, u * 2, 0.4); if (k === 'nimbu') { g.fillStyle = '#9acb3a'; g.beginPath(); g.arc(24 * u, -56 * u, 13 * u, 0, 7); g.fill(); } else if (k !== 'lassi') { g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 4 * u; for (const m of [-9, 9]) { g.beginPath(); g.moveTo(m * u, -66 * u); g.quadraticCurveTo((m + 8) * u, -78 * u, m * u, -92 * u); g.stroke(); } } } g.restore(); }
  // a pedestrian: legs swing while walking, a slow breathing sway while standing
  function ped(g, x, y, w, s, t) {
    const u = w / 100, walking = !!s.crossing && !RM, ph = t * 6 * (s.walk || 0.4) * 2 + (s.z || 0), sw = walking ? Math.sin(ph) * 16 * u : 0, breathe = RM ? 0 : Math.sin(t * 1.4 + (s.z || 0)) * 2 * u, bob = walking ? Math.abs(Math.cos(ph)) * 5 * u : 0;
    g.save(); g.translate(x, y - bob); shadow(g, u, 30, 6);
    g.fillStyle = s.leg || '#3b3b5a'; P(g, -18 * u + sw * 0.4, -120 * u, 14 * u, 120 * u - sw * 0.2); P(g, 4 * u - sw * 0.4, -120 * u, 14 * u, 120 * u + sw * 0.2);
    body(g, u, -34 * u, -230 * u - breathe, 68 * u, 118 * u + breathe, 16 * u, s.shirt || '#d8452f', 0.16);
    g.fillStyle = '#8a5a3a'; P(g, -44 * u, -214 * u + sw * 0.3, 11 * u, 80 * u); P(g, 33 * u, -214 * u - sw * 0.3, 11 * u, 80 * u);
    if (s.dupatta) { g.fillStyle = s.dupatta; g.beginPath(); g.moveTo(-36 * u, -226 * u); g.lineTo(36 * u, -226 * u); g.lineTo(36 * u, -206 * u); g.quadraticCurveTo(10 * u, -190 * u, -30 * u, -150 * u); g.lineTo(-38 * u, -158 * u); g.closePath(); g.fill(); }
    g.fillStyle = '#8a5a3a'; g.beginPath(); g.arc(0, -256 * u - breathe, 24 * u, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(0, -264 * u - breathe, 24 * u, Math.PI, 0); g.fill();
    g.restore();
  }

  // ---- atmosphere: a small pool of screen-space particles, and short effects ----
  const parts = [], fx = [], drops = []; let pr = mul(5), PW = 960, PH = 540, season = null;
  function particlesReset(rid, n, W, H, nd) {
    PW = W; PH = H; season = look(rid).S; drops.length = 0; if (!RM && (season.weather === 'rain' || season.weather === 'snow')) for (let i = 0; i < nd; i++) drops.push({ x: pr() * W, y: pr() * H, z: 0.4 + pr() * 0.9, ph: pr() * 6.28 });
    parts.length = 0; fx.length = 0; if (RM) return; pr = mul(hash(rid) + 9); const kinds = { petal: ['petal', 'petal', 'bird', 'mote'], dust: ['dust', 'dust', 'bird'], rain: ['bird'], leaf: ['leaf', 'leaf', 'bird'], mote: ['mote', 'bird'], snow: ['mote'] }[season.weather]; if (look(rid).p.lit) kinds.push('firefly');
    for (let i = 0; i < n; i++) { const kind = kinds[i % kinds.length]; if (kind === 'bird' && i > kinds.length * 2) continue; parts.push(spawn(kind, true)); }
  }
  function spawn(kind, anywhere) {
    const p = { kind, x: pr() * PW, y: kind === 'bird' ? 40 + pr() * 110 : 50 + pr() * 230, vx: (pr() - 0.5) * 14, vy: (pr() - 0.5) * 6, s: kind === 'bird' ? 5 + pr() * 4 : 1 + pr() * 2.4, ph: pr() * 6.28, life: 1 };
    if (kind === 'leaf' || kind === 'petal') { p.vy = 10 + pr() * 12; p.vx = 16 + pr() * 20; }
    if (kind === 'bird') { p.vx = 16 + pr() * 16; if (!anywhere) p.x = -20; }
    if (!anywhere && kind !== 'bird') p.x = pr() < 0.5 ? -10 : PW + 10;
    return p;
  }
  function particlesStep(dt, steer, sp) {
    for (const p of parts) {
      p.ph += dt; p.x += (p.vx - steer * sp * 40) * dt; p.y += (p.vy + (p.kind === 'leaf' || p.kind === 'petal' ? Math.sin(p.ph * 2) * 10 : 0)) * dt;
      if (p.kind === 'firefly' || p.kind === 'mote' || p.kind === 'dust') { p.vx += (pr() - 0.5) * 8 * dt; p.vy += (pr() - 0.5) * 6 * dt; p.vx *= 0.995; p.vy *= 0.99; }
      if (p.x < -30 || p.x > PW + 30 || p.y > PH * 0.62 || p.y < 20) Object.assign(p, spawn(p.kind, p.kind !== 'bird' && p.kind !== 'leaf' && p.kind !== 'petal'), p.kind === 'leaf' || p.kind === 'petal' ? { y: 30 + pr() * 40, x: pr() * PW } : {});
    }
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t > f.life) fx.splice(i, 1); }
  }
  function particlesDraw(g, rid) {
    const L = look(rid);
    for (const p of parts) {
      if (p.kind === 'bird') { const f = Math.sin(p.ph * 9) * p.s * 0.6; g.strokeStyle = L.lit ? 'rgba(220,210,230,0.5)' : 'rgba(60,46,56,0.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x - p.s, p.y - f); g.quadraticCurveTo(p.x - p.s * 0.4, p.y - f * 0.2, p.x, p.y); g.quadraticCurveTo(p.x + p.s * 0.4, p.y - f * 0.2, p.x + p.s, p.y - f); g.stroke(); continue; }
      if (p.kind === 'firefly') { const a = 0.35 + 0.35 * Math.sin(p.ph * 3); g.fillStyle = `rgba(255,214,120,${a * 0.35})`; g.beginPath(); g.arc(p.x, p.y, p.s * 3, 0, 7); g.fill(); g.fillStyle = `rgba(255,236,170,${a})`; g.beginPath(); g.arc(p.x, p.y, p.s * 0.8, 0, 7); g.fill(); continue; }
      if (p.kind === 'leaf' || p.kind === 'petal') { g.save(); g.translate(p.x, p.y); g.rotate(p.ph * 2); g.fillStyle = rgba(p.kind === 'petal' ? (p.s > 2 ? '#f4a0c0' : '#fbe06a') : (p.s > 2 ? '#d8622a' : '#e8b03a'), 0.8); if (p.kind === 'leaf') g.scale(1.5, 1.5); g.beginPath(); g.ellipse(0, 0, p.s * 1.6, p.s * 0.7, 0, 0, 7); g.fill(); g.restore(); continue; }
      g.fillStyle = rgba(p.kind === 'dust' ? '#ffe2a8' : L.fog, 0.35 + 0.15 * Math.sin(p.ph)); g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill();
    }
  }
  // rain streaks and snowflakes fall across the whole frame, faster as you ride into them
  function weatherDraw(g, dt, sp, steer) {
    if (!drops.length) return; const rain = season.weather === 'rain';
    if (rain) { g.strokeStyle = 'rgba(220,232,240,0.42)'; g.lineWidth = 1.3; g.beginPath(); }
    else g.fillStyle = 'rgba(255,255,255,0.88)';
    for (const p of drops) {
      const ox = (p.x - PW / 2) / PW; // things stream outward past the rider
      if (rain) { p.y += (760 + sp * 300) * p.z * dt; p.x += (70 + ox * sp * 420 - steer * sp * 90) * p.z * dt; g.moveTo(p.x, p.y); g.lineTo(p.x - (3 + ox * sp * 16) * p.z, p.y - 20 * p.z); }
      else { p.ph += dt; p.y += (60 + sp * 130) * p.z * dt; p.x += (Math.sin(p.ph * 1.7) * 22 + ox * sp * 520 - steer * sp * 110) * p.z * dt; g.beginPath(); g.arc(p.x, p.y, 1 + p.z * 1.9, 0, 7); g.fill(); }
      if (p.y > PH + 10 || p.x < -20 || p.x > PW + 20) { p.y = pr() < 0.75 ? -10 : pr() * PH * 0.5; p.x = pr() * PW; }
    }
    if (rain) g.stroke();
  }
  function spray(x, y, col) { if (RM) return; for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.1 + pr() * 0.8); fx.push({ kind: 'drop', x, y, vx: Math.cos(a) * (70 + pr() * 90), vy: Math.sin(a) * 70, r: 2 + pr() * 3, col, t: 0, life: 0.4 + pr() * 0.25 }); } }
  function fxDraw(g) {
    for (const f of fx) {
      const k = f.t / f.life;
      if (f.kind === 'dust') { g.fillStyle = rgba(f.col, 0.32 * (1 - k)); g.beginPath(); g.arc(f.x, f.y, f.r * (0.5 + k * 1.4), 0, 7); g.fill(); }
      else if (f.kind === 'splash') { g.strokeStyle = rgba(f.col, 0.55 * (1 - k)); g.lineWidth = 3 * (1 - k) + 0.5; g.beginPath(); g.ellipse(f.x, f.y, f.r * (0.3 + k), f.r * (0.3 + k) * 0.45, 0, 0, 7); g.stroke(); }
      else if (f.kind === 'spark') { const a = 1 - k, r = f.r * (1 - k * 0.5); g.fillStyle = rgba(f.col, a); g.beginPath(); g.moveTo(f.x, f.y - r); g.lineTo(f.x + r * 0.25, f.y - r * 0.25); g.lineTo(f.x + r, f.y); g.lineTo(f.x + r * 0.25, f.y + r * 0.25); g.lineTo(f.x, f.y + r); g.lineTo(f.x - r * 0.25, f.y + r * 0.25); g.lineTo(f.x - r, f.y); g.lineTo(f.x - r * 0.25, f.y - r * 0.25); g.fill(); }
      else if (f.kind === 'drop') { g.fillStyle = rgba(f.col, 0.6 * (1 - k)); g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
    }
  }
  function dust(x, y, col, n = 1, spread = 10) { if (RM) return; for (let i = 0; i < n; i++) if (fx.length < 60) fx.push({ kind: 'dust', x: x + (pr() - 0.5) * spread, y, vx: (pr() - 0.5) * 30, vy: 20 + pr() * 30, r: 4 + pr() * 5, col, t: 0, life: 0.5 + pr() * 0.4 }); }
  function overtake(x, y) { // a brief watercolour splash with a few sparkles
    if (RM) return;
    fx.push({ kind: 'splash', x, y, vx: 0, vy: 0, r: 60, col: '#ffe6a8', t: 0, life: 0.6 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + pr(); fx.push({ kind: 'drop', x, y: y - 10, vx: Math.cos(a) * 80, vy: Math.sin(a) * 40 - 20, r: 2 + pr() * 2, col: ['#f2c20d', '#86c25a', '#ff9a6a'][i % 3], t: 0, life: 0.55 }); }
    for (let i = 0; i < 4; i++) fx.push({ kind: 'spark', x: x + (pr() - 0.5) * 70, y: y - 30 - pr() * 40, vx: 0, vy: -20, r: 5 + pr() * 4, col: '#fff3c4', t: 0, life: 0.7 });
  }

  return { RM, setLite(v) { LITE = !!v; }, fxDraw, weatherDraw, spray, warm, look, back, backdrop, thumb, paper, scenery, decorate, SIZES, SC, tuktuk, helmet, scooty, camel, yak, drink, bus, truck, car, jeep, scooter, cycle, bike, copbike, rickshaw, cart, tractor, cow, goat, ped, particlesReset, particlesStep, particlesDraw, dust, overtake, rgba, mix };
})();
