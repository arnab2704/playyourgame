// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is racing a tuktuk fun because of the tuktuk itself (tipping, hills, squeezing), and does busy traffic make each region feel different?
// Date: 2026-12-14
// paint.js: Tuktuk Dash's hand-painted look. Watercolour skies, layered hills and mist, painted scenery
// (drawn once into small cached images and reused), the painted tuktuk and road users, and light
// atmosphere (motes, leaves, birds, fireflies, dust, overtake splashes). Visual only: it never touches
// the game's seeded rng, its rules or its collision sizes. Its own randomness is a separate seeded
// generator, so the same track always looks the same.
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

  // ---- region looks: the palette each region is painted in ----
  const LOOK = {
    hills: { sky: ['#86a6cf', '#c4c3dc', '#f2d2b0', '#fbe4bf'], sun: [0.7, 0.52, 34], sunCol: '#fff1c9', glow: '#ffcf8f', cloud: '#f8e4d8', far: '#a5b0d1', snow: '#fcf1e6', mid: '#7f9db4', near: '#6e9d55', nearDk: '#4a7a40', fog: '#f4e8dc', light: '#ffd9a0', motes: ['mote', 'leaf', 'bird'] },
    village: { sky: ['#8cc3e6', '#bfe0ef', '#f6e5bd', '#fbeccb'], sun: [0.22, 0.32, 26], sunCol: '#fffbe6', glow: '#ffe7a8', cloud: '#fffaf1', far: '#a9c3c4', mid: '#a6c15c', near: '#8db159', nearDk: '#4f7a3f', fog: '#f6efd6', light: '#ffe3a8', motes: ['dust', 'leaf', 'bird'] },
    town: { sky: ['#7fb0d8', '#b5d2e5', '#f3d6b2', '#f7e2c4'], sun: [0.84, 0.55, 28], sunCol: '#fff3d6', glow: '#ffd7a0', cloud: '#fff4ea', far: '#9db3b2', mid: '#d9c3a2', near: '#7fa05a', nearDk: '#557a3e', fog: '#f1e4cb', light: '#ffd8a0', motes: ['dust', 'bird'] },
    city: { sky: ['#3f5277', '#66709a', '#bf8c92', '#f0b07a'], sun: [0.6, 0.68, 40], sunCol: '#ffd49a', glow: '#ff9f6a', cloud: '#5c6a8f', far: '#6b7a9f', mid: '#4f5a7c', near: '#3e4763', nearDk: '#2c3350', fog: '#b9a9b8', light: '#ffc27a', motes: ['firefly'] },
  };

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
    if (PAPER && PAPER.width === W) return PAPER;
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
  function buildBack(rid) {
    const L = LOOK[rid], r = mul(hash(rid) + 3), LW = 1280, LH = 300, out = {};
    // sky: a watercolour wash, a sun with a soft glow, and painted clouds
    { const S = mk(480, 340), g = S.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 340);
      L.sky.forEach((c, i) => gr.addColorStop(i / (L.sky.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, 480, 340);
      for (let i = 0; i < 14; i++) { const x = r() * 480, y = r() * 300, rr = 30 + r() * 70; const b = g.createRadialGradient(x, y, 0, x, y, rr); b.addColorStop(0, rgba(r() < 0.5 ? L.sky[1] : L.sky[2], 0.18)); b.addColorStop(1, rgba(L.sky[1], 0)); g.fillStyle = b; g.fillRect(0, 0, 480, 340); }
      const [sx, sy, sr] = L.sun, X = sx * 480, Y = sy * 340, gl = g.createRadialGradient(X, Y, 0, X, Y, sr * 5);
      gl.addColorStop(0, rgba(L.glow, 0.75)); gl.addColorStop(0.3, rgba(L.glow, 0.3)); gl.addColorStop(1, rgba(L.glow, 0)); g.fillStyle = gl; g.fillRect(0, 0, 480, 340);
      g.fillStyle = L.sunCol; g.globalAlpha = 0.9; g.beginPath(); g.arc(X, Y, sr * 0.55, 0, 7); g.fill(); g.globalAlpha = 1;
      grainOn(g, 480, 340, 0.35); out.sky = S; }
    // clouds: a slow drifting layer
    { const C = mk(LW, 170), g = C.getContext('2d');
      for (let i = 0; i < (rid === 'city' ? 9 : 6); i++) {
        const cx = 80 + i * (LW / (rid === 'city' ? 9 : 6)) + r() * 60, cy = 40 + r() * 80, n = 4 + Math.floor(r() * 4);
        for (let k = 0; k < n; k++) ell(g, cx + (k - n / 2) * 26 + r() * 10, cy - Math.sin(k / (n - 1) * Math.PI) * 18 + r() * 6, 30 + r() * 20, 14 + r() * 8, L.cloud, r, { a: rid === 'city' ? 0.75 : 0.55, edge: false, j: 3 });
        g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(rid === 'city' ? '#2e3858' : L.glow, rid === 'city' ? 0.35 : 0.25); g.fillRect(cx - 140, cy + 2, 280, 30); g.restore();
      }
      grainOn(g, LW, 170, 0.25); out.clouds = C; }
    const layer = fn => { const cv = mk(LW, LH), g = cv.getContext('2d'); fn(g, LW, LH); grainOn(g, LW, LH, 0.4); return cv; };
    if (rid === 'hills') {
      out.far = layer((g, w, h) => { // snow peaks, lit peach on the sun's side; the snow only on the tall ones
        const list = []; for (let i = 0; i < 7; i++) list.push([i * w / 7 + r() * 90, 100 + r() * 110, 130 + r() * 90]);
        const pts = peaks(w, h - 60, list, r); band(g, w, h, pts, L.far, r);
        g.save(); g.beginPath(); g.moveTo(0, h); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(w, h); g.closePath(); g.clip();
        const snowY = x => h - 60 - 105 + Math.sin(x / 23) * 7 + Math.sin(x / 61) * 9;
        g.fillStyle = L.snow; g.globalAlpha = 0.95; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 8) g.lineTo(x, snowY(x)); g.lineTo(w, 0); g.closePath(); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = rgba('#7a86aa', 0.35); g.lineWidth = 1.2; for (const [px, ph] of list) { if (ph < 110) continue; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(px + k * 6, h - 60 - ph + 14); g.quadraticCurveTo(px + k * 16, h - 60 - ph * 0.6, px + k * 26, h - 70); g.stroke(); } } // gullies
        lightSide(g, w, h, L.glow, L.sun[0], 0.4); g.restore(); mistFoot(g, w, h, L.fog, h - 90);
      });
      out.mid = layer((g, w, h) => { band(g, w, h, ridge(w, h - 70, 30, [[3, 1], [7, 0.4], [13, 0.15]], r), L.mid, r); for (let i = 0; i < 70; i++) { const x = r() * w; pineSil(g, x, h - 40 - r() * 30, 0.8 + r() * 0.5, dk(L.mid, 0.25), r); } mistFoot(g, w, h, L.fog, h - 70); });
      out.near = layer((g, w, h) => { // tea hills with the rows of bushes following the slope
        const pts = ridge(w, h - 40, 26, [[2, 1], [5, 0.5], [11, 0.15]], r); band(g, w, h, pts, L.near, r);
        g.save(); g.beginPath(); g.moveTo(0, h); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(w, h); g.clip();
        g.strokeStyle = rgba('#3d6a35', 0.55); g.lineWidth = 3; g.setLineDash([5, 3]);
        for (let k = 1; k < 12; k++) { g.beginPath(); pts.forEach((p, i) => { const y = p[1] + k * 9 + Math.sin(p[0] / 40 + k) * 1.5; i ? g.lineTo(p[0], y) : g.moveTo(p[0], y); }); g.stroke(); }
        g.setLineDash([]); lightSide(g, w, h, L.light, L.sun[0], 0.3); g.restore();
        for (let i = 0; i < 26; i++) { const x = r() * w, p = pts[Math.min(pts.length - 1, Math.round(x / 6))]; pineSil(g, x, p[1] + 4, 1.2 + r() * 0.6, '#3f6b4f', r); }
        for (let i = 0; i < 6; i++) { const x = r() * w, p = pts[Math.min(pts.length - 1, Math.round(x / 6))]; tinyHouse(g, x, p[1] + 10, 1.4, '#f4ede2', r() < 0.5 ? '#b84a3a' : '#4a6a8a', r); }
      });
    } else if (rid === 'village') {
      out.far = layer((g, w, h) => { band(g, w, h, ridge(w, h - 80, 26, [[3, 1], [7, 0.3]], r), L.far, r); mistFoot(g, w, h, L.fog, h - 90); });
      out.mid = layer((g, w, h) => { // fields in strips, mustard and green, with banyan trees and a temple
        const pts = ridge(w, h - 50, 10, [[2, 1], [5, 0.4]], r); band(g, w, h, pts, L.mid, r);
        for (let i = 0; i < 40; i++) { const x = r() * w, y = h - 44 + r() * 40; box(g, x, y, 40 + r() * 80, 4 + r() * 5, r() < 0.5 ? '#e8c64a' : '#bcd36a', r, { edge: false, a: 0.8 }); }
        for (let i = 0; i < 16; i++) { const x = r() * w, y = h - 46 + r() * 8, s = 0.8 + r() * 0.7; box(g, x - 1.5 * s, y - 10 * s, 3 * s, 10 * s, '#5a4030', r, { edge: false }); for (let k = 0; k < 4; k++) ell(g, x + (k - 1.5) * 7 * s, y - 14 * s - (k % 2) * 4 * s, 9 * s, 6 * s, L.nearDk, r, { j: 1 }); }
        for (let i = 0; i < 3; i++) { const x = r() * w, y = h - 44; box(g, x - 4, y - 16, 8, 16, '#f6efe2', r); shape(g, [[x - 5, y - 16], [x, y - 32], [x + 5, y - 16]], '#f6efe2', r); g.fillStyle = '#e8862a'; g.fillRect(x, y - 38, 6, 4); }
        lightSide(g, w, h, L.light, L.sun[0], 0.2); mistFoot(g, w, h, L.fog, h - 50);
      });
      out.near = layer((g, w, h) => { const pts = ridge(w, h - 22, 6, [[3, 1]], r); band(g, w, h, pts, L.near, r); for (let i = 0; i < 18; i++) { const x = r() * w; tinyHouse(g, x, h - 18 + r() * 6, 1.6, r() < 0.5 ? '#c98a5a' : '#e6cfa8', r() < 0.5 ? '#d8b46a' : '#9a4a2a', r); } for (let i = 0; i < 30; i++) ell(g, r() * w, h - 26 - r() * 6, 10 + r() * 8, 7 + r() * 4, L.nearDk, r, { j: 1.2 }); });
    } else if (rid === 'town') {
      out.far = layer((g, w, h) => { band(g, w, h, ridge(w, h - 90, 30, [[2, 1], [6, 0.3]], r), L.far, r); mistFoot(g, w, h, L.fog, h - 90); });
      out.mid = layer((g, w, h) => { // rooftops, water tanks, a temple spire and a dome
        const cols = ['#e9c49a', '#f2dfb0', '#cfe0d8', '#efc0b8', '#e8dcc8', '#c9d7e8', '#f0d0a0'];
        for (let x = 0; x < w;) { const bw = 30 + r() * 50, bh = 26 + r() * 50; box(g, x, h - bh, bw, bh, cols[Math.floor(r() * cols.length)], r, { j: 1 }); for (let k = 0; k < 3; k++) if (r() < 0.7) box(g, x + 5 + k * bw / 3, h - bh + 8 + r() * 6, 5, 7, 'rgba(70,70,90,0.6)', r, { edge: false });
          if (r() < 0.3) { box(g, x + bw * 0.5, h - bh - 9, 10, 9, '#2c2c34', r, { j: 0.4 }); } x += bw + r() * 4; }
        { const x = w * 0.3, y = h - 40; shape(g, [[x - 14, y], [x - 12, y - 30], [x, y - 62], [x + 12, y - 30], [x + 14, y]], '#f2e6d0', r); g.fillStyle = '#e8862a'; g.fillRect(x, y - 72, 9, 5); }
        { const x = w * 0.72, y = h - 46; ell(g, x, y - 12, 16, 16, '#e9e4d8', r); box(g, x - 18, y - 4, 36, 10, '#e9e4d8', r); }
        lightSide(g, w, h, L.light, L.sun[0], 0.25); mistFoot(g, w, h, L.fog, h - 60);
      });
      out.near = layer((g, w, h) => { const pts = ridge(w, h - 20, 5, [[4, 1]], r); band(g, w, h, pts, L.near, r); for (let i = 0; i < 26; i++) { const x = r() * w; for (let k = 0; k < 3; k++) ell(g, x + (k - 1) * 9, h - 30 - (k % 2) * 6, 10, 9, k % 2 ? L.nearDk : L.near, r, { j: 1 }); } });
    } else {
      out.far = layer((g, w, h) => { // towers in the monsoon haze, their windows already lit
        for (let x = 0; x < w;) { const bw = 24 + r() * 40, bh = 70 + r() * 150; box(g, x, h - bh, bw, bh, mix(L.far, '#8a96b8', r() * 0.4), r, { j: 0.8, lw: 0.6 });
          for (let y = h - bh + 6; y < h - 6; y += 8) for (let xx = x + 4; xx < x + bw - 4; xx += 7) if (r() < 0.28) { g.fillStyle = rgba('#ffd27a', 0.45 + r() * 0.4); g.fillRect(xx, y, 3, 4); }
          x += bw + 2 + r() * 10; }
        mistFoot(g, w, h, L.fog, h - 120);
      });
      out.mid = layer((g, w, h) => { // a long flyover on pillars, and nearer blocks with warm windows
        for (let x = 0; x < w;) { const bw = 36 + r() * 50, bh = 40 + r() * 90; box(g, x, h - bh, bw, bh, mix(L.mid, '#6a6f90', r() * 0.5), r, { j: 0.8 });
          for (let y = h - bh + 6; y < h - 6; y += 10) for (let xx = x + 5; xx < x + bw - 5; xx += 9) if (r() < 0.4) { g.fillStyle = rgba('#ffcf80', 0.55 + r() * 0.4); g.fillRect(xx, y, 4, 5); }
          x += bw + r() * 6; }
        box(g, 0, h - 66, w, 9, '#8d93ab', r, { j: 0.6 }); for (let x = 20; x < w; x += 90) box(g, x, h - 57, 8, 57, '#7a8098', r, { j: 0.4 });
        for (let x = 10; x < w; x += 22) { g.fillStyle = rgba('#ffd48a', 0.8); g.beginPath(); g.arc(x, h - 70, 1.6, 0, 7); g.fill(); }
        mistFoot(g, w, h, L.fog, h - 50);
      });
      out.near = layer((g, w, h) => { const pts = ridge(w, h - 16, 4, [[5, 1]], r); band(g, w, h, pts, L.near, r); for (let i = 0; i < 40; i++) { const x = r() * w; g.fillStyle = rgba(['#ffcf7a', '#ff9a6a', '#fff0b0'][i % 3], 0.8); g.beginPath(); g.arc(x, h - 14 - r() * 6, 1.8, 0, 7); g.fill(); } });
    }
    // mist bands that glide across the valleys
    { const F = mk(1024, 70), g = F.getContext('2d');
      for (let i = 0; i < 18; i++) { const x = r() * 1024, y = 25 + r() * 25, rx = 60 + r() * 120; for (const dx of [0, -1024, 1024]) { const b = g.createRadialGradient(x + dx, y, 0, x + dx, y, rx); b.addColorStop(0, rgba(L.fog, 0.55)); b.addColorStop(1, rgba(L.fog, 0)); g.fillStyle = b; g.save(); g.translate(x + dx, y); g.scale(1, 0.22); g.translate(-(x + dx), -y); g.fillRect(x + dx - rx, y - rx, rx * 2, rx * 2); g.restore(); } }
      out.fog = F; }
    return out;
  }
  const back = rid => BACK[rid] || (BACK[rid] = buildBack(rid));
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
  def('tree', { sway: 1, key: k3, draw(g, s, rid, r) {
    const L = LOOK[rid], leaf = rid === 'city' ? ['#4f7a3f', '#e0583a'] : rid === 'village' ? ['#4f7a3f', '#6f9a48'] : ['#4f8040', '#7aa552'];
    shape(g, [[-6, 0], [-4, -50], [4, -50], [7, 0]], '#6a4a32', r);
    if (rid === 'village') for (const x of [-30, 30]) shape(g, [[x - 1, 0], [x * 0.6, -46], [x * 0.6 + 2, -46], [x + 1.5, 0]], '#7a5a3e', r, { lw: 0.5 }); // banyan's hanging roots
    const blobs = [[-24, -70, 28], [24, -72, 28], [0, -94, 30], [-10, -80, 26], [14, -86, 24]];
    blobs.forEach(([x, y, rr], i) => ell(g, x, y, rr, rr * 0.82, i % 2 ? dk(leaf[0], 0.1) : leaf[0], r, { j: 3 }));
    if (rid === 'city') for (let k = 0; k < 14; k++) { const a0 = r() * 6.28, d0 = Math.sqrt(r()), cx = Math.cos(a0) * 34 * d0, cy = -86 + Math.sin(a0) * 26 * d0; for (let i = 0; i < 12; i++) { g.fillStyle = rgba(r() < 0.75 ? '#e8552e' : '#f4a03a', 0.88); g.beginPath(); g.arc(cx + (r() - 0.5) * 16, cy + (r() - 0.5) * 11, 1.3 + r() * 1.1, 0, 7); g.fill(); } } // gulmohar: a canopy of flame-orange blossom
    for (let i = 0; i < 3; i++) ell(g, -16 + r() * 22, -104 + r() * 20, 6 + r() * 4, 4, rgba(L.light, 0.22), r, { edge: false, j: 1 });
  } });
  def('pine', { sway: 1, key: k3, draw(g, s, rid, r) {
    shape(g, [[-4, 0], [-3, -32], [3, -32], [4, 0]], '#5a3a26', r);
    for (let i = 0; i < 4; i++) { const wd = 44 - i * 9, y0 = -22 - i * 40, y1 = -96 - i * 40; shape(g, [[-wd, y0], [-wd * 0.4, y0 - 6], [0, y1], [wd * 0.45, y0 - 5], [wd, y0]], i % 2 ? '#2f5a40' : '#24503a', r, { j: 2 }); shape(g, [[0, y1], [wd * 0.45, y0 - 5], [wd, y0], [wd * 0.2, y0 - 3]], rgba('#ffd9a0', 0.28), r, { edge: false }); }
    shape(g, [[-9, -176], [0, -200], [9, -176]], '#f6f0e6', r, { lw: 0.5 });
  } });
  def('rock', { key: k3, draw(g, s, rid, r) { shape(g, [[-50, 0], [-38, -48], [-8, -68], [28, -50], [50, 0]], '#8a8580', r, { j: 2 }); shape(g, [[-8, -68], [28, -50], [40, -20], [10, -30]], rgba('#ffd9a0', 0.3), r, { edge: false }); shape(g, [[-40, -6], [-20, -20], [10, -14], [44, -4], [44, 0], [-46, 0]], '#7a9a5a', r, { a: 0.7 }); shape(g, [[-22, -62], [-8, -68], [14, -58]], '#f6f2ea', r); } });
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
  def('pole', { pad: 14, key: () => '', draw(g, s, rid, r) { shape(g, [[-5, 0], [-4, -550], [4, -550], [5, 0]], rid === 'hills' ? '#7a5a3e' : '#8a8a86', r, { j: 1.5 }); box(g, -46, -524, 92, 7, '#6a6a66', r); for (const x of [-40, -14, 14, 40]) box(g, x - 2, -532, 4, 8, '#e8e2d4', r, { edge: false }); box(g, 6, -470, 18, 26, '#6a7078', r); g.strokeStyle = rgba(INK, 0.45); g.lineWidth = 1.2; for (const x of [-40, 40]) { g.beginPath(); g.moveTo(x, -528); g.quadraticCurveTo(x * 1.25, -505, x * 1.5, -515); g.stroke(); } } });
  def('lamp', { pad: 50, key: () => '', draw(g, s, rid, r) { box(g, -5, -450, 10, 450, '#5a5e6a', r, { j: 1 }); box(g, -5, -450, 62, 9, '#5a5e6a', r); const gl = g.createRadialGradient(50, -436, 0, 50, -436, 46); gl.addColorStop(0, 'rgba(255,214,140,0.9)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gl; g.fillRect(4, -482, 92, 92); box(g, 40, -444, 22, 9, '#fff0c0', r, { edge: false }); } });
  function tower(g, s, rid, r, floors) {
    const h = floors === 8 ? 260 : 180, col = s.color || '#9a8f86', L = LOOK.city;
    box(g, -50, -h, 100, h, mix(col, L.mid, 0.35), r, { j: 1.5 }); box(g, 30, -h, 20, h, rgba('#1a1a30', 0.22), r, { edge: false });
    const rows = floors * 2, fh = h / (rows + 1);
    for (let f = 0; f < rows; f++) for (let i = 0; i < 5; i++) { const lit = r() < 0.45; box(g, -42 + i * 16, -h + fh * (f + 0.6), 11, fh * 0.55, lit ? rgba('#ffcf7a', 0.85) : 'rgba(40,46,70,0.6)', r, { edge: false, j: 0.5 }); if (lit && r() < 0.3) box(g, -42 + i * 16, -h + fh * (f + 0.6) + fh * 0.4, 11, 2, '#6a7090', r, { edge: false }); }
    box(g, -30, -h - 14, 14, 14, '#2c2c34', r); box(g, 12, -h - 8, 24, 8, '#7a7f94', r); // water tank, rooftop room
    for (let i = 0; i < 3; i++) box(g, 36, -h + 30 + i * 50, 10, 8, '#c8ccd4', r, { lw: 0.4 }); // AC units
  }
  def('tower', { res: 620, key: s => (s.color || '') + (s.k || 0) % 2, draw: (g, s, rid, r) => tower(g, s, rid, r, 8) });
  def('tower2', { res: 520, key: s => (s.color || '') + (s.k || 0) % 2, draw: (g, s, rid, r) => tower(g, s, rid, r, 6) });
  def('billboard', { key: s => (s.text || '') + (s.color || ''), draw(g, s, rid, r) { box(g, -32, -60, 6, 60, '#4a4a50', r); box(g, 26, -60, 6, 60, '#4a4a50', r); box(g, -50, -92, 100, 42, s.color || '#ffcf33', r, { lw: 1.4 }); label(g, s.text || 'CHAI EXPRESS', 0, -77, 9, '#7a1810', 900); label(g, ({ 'CHAI EXPRESS': 'Cutting ₹10', 'MANGO FIZZ': 'Thanda thanda!', 'SPEEDY TYRES': 'Grip every turn', 'BHARAT BISCUITS': 'Since 1962', 'TIFFIN TIME': 'Ghar ka khana', 'CRICKET CUP': 'Watch live' })[s.text] || 'Cutting ₹10', 0, -62, 6, INK, 700); for (const x of [-30, 0, 30]) { const gl = g.createRadialGradient(x, -94, 0, x, -94, 14); gl.addColorStop(0, 'rgba(255,220,150,0.6)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gl; g.fillRect(x - 14, -108, 28, 28); } } });
  def('start', { res: 700, key: () => '', draw(g, s, rid, r) { box(g, -50, -42, 3, 42, '#b8402e', r); box(g, 47, -42, 3, 42, '#b8402e', r); box(g, -50, -43, 100, 11, '#f6efe0', r, { lw: 0.6 }); label(g, 'START · FINISH', 0, -37.5, 6, '#b8402e', 900); for (let x = -46; x < 46; x += 6) { g.fillStyle = ['#e8402a', '#f2c20d', '#2b8a5a', '#2f62b0'][(x / 6 & 3)]; g.beginPath(); g.moveTo(x, -32); g.lineTo(x + 6, -32); g.lineTo(x + 3, -27); g.fill(); } } });
  // decor: painted in only to dress the roadside; it never collides with anything
  def('tea', { key: k3, draw(g, s, rid, r) { for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) ell(g, -44 + i * 17.6 + row * 4, -6 - row * 10, 11, 8, row % 2 ? '#74a85a' : '#86b866', r, { j: 1.5 }); for (let i = 0; i < 20; i++) { g.fillStyle = rgba('#d8f0a0', 0.7); g.beginPath(); g.arc(-44 + r() * 88, -30 + r() * 26, 1.2, 0, 7); g.fill(); } } });
  def('flags', { sway: 2.2, key: k3, draw(g, s, rid, r) { box(g, -48, -110, 3, 110, '#6a4a32', r); box(g, 45, -96, 3, 96, '#6a4a32', r); g.strokeStyle = rgba(INK, 0.6); g.lineWidth = 0.6; g.beginPath(); g.moveTo(-46, -108); g.quadraticCurveTo(0, -78, 46, -94); g.stroke(); const C = ['#3a6ac8', '#f6f2ea', '#d8402e', '#3a9a5a', '#f2c20d']; for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, x = -46 + 92 * t, y = (1 - t) * (1 - t) * -108 + 2 * (1 - t) * t * -78 + t * t * -94; box(g, x - 2.6, y, 5.2, 8, C[i % 5], r, { lw: 0.3, j: 0.4 }); } } });
  def('dhaba', { key: k3, draw(g, s, rid, r) { box(g, -44, -50, 88, 50, '#e9dcc4', r); shape(g, [[-52, -48], [52, -54], [52, -48], [-52, -42]], '#8a8f98', r); box(g, -34, -34, 26, 34, '#4a3a30', r); box(g, -2, -40, 36, 16, '#c8402e', r); label(g, 'DHABA', 16, -32, 7, '#ffe9a0', 900); box(g, -40, -10, 30, 4, '#6a4a32', r); box(g, 4, -12, 34, 12, '#6a4a32', r, { a: 0.9 }); for (let i = 0; i < 3; i++) box(g, 10 + i * 9, -18, 5, 6, '#f4efe4', r, { lw: 0.4 }); box(g, 30, -66, 3, 14, '#5a5a62', r, { lw: 0.4 }); for (let i = 0; i < 3; i++) ell(g, 32 + i * 2, -72 - i * 7, 2.2 + i, 2.6 + i, rgba('#ffffff', 0.32 - i * 0.08), r, { edge: false, j: 0.6 }); } }); // a stovepipe with thin wisps of chai-stove steam
  def('stall', { key: s => rid0 + k3(s), draw(g, s, rid, r) { const umb = ['#e8402a', '#2f62b0', '#f2a20d'][s.k % 3]; box(g, -40, -40, 80, 24, '#8a5a34', r); for (const x of [-34, 30]) box(g, x, -16, 4, 16, '#5a3a24', r); for (let i = 0; i < 9; i++) ell(g, -32 + i * 8, -44, 5, 4, ['#f2c20d', '#e8402a', '#7ab04a', '#ff8a3a'][i % 4], r, { lw: 0.4 }); box(g, -2, -96, 3, 56, '#4a3a30', r); shape(g, [[-46, -84], [0, -104], [46, -84], [30, -82], [16, -86], [0, -82], [-16, -86], [-30, -82]], umb, r); if (rid === 'city') { for (let i = 0; i < 7; i++) { const gl = g.createRadialGradient(-36 + i * 12, -82, 0, -36 + i * 12, -82, 9); gl.addColorStop(0, 'rgba(255,226,150,0.85)'); gl.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = gl; g.fillRect(-46 + i * 12, -92, 20, 20); } } } });
  let rid0 = '';
  def('cattle', { key: k3, draw(g, s, rid, r) { const col = ['#f1ece2', '#c9b8a2', '#8a6a4a'][s.k % 3]; ell(g, -4, -22, 34, 15, col, r); ell(g, 30, -30, 10, 9, col, r); shape(g, [[26, -38], [22, -48], [30, -40]], '#6b5a48', r); shape(g, [[34, -38], [38, -48], [34, -40]], '#6b5a48', r); for (const x of [-26, -14, 6, 16]) box(g, x, -12, 5, 12, dk(col, 0.15), r, { lw: 0.4 }); ell(g, -6, -30, 10, 4, rgba('#e8402a', 0.7), r, { edge: false }); } });
  def('sign', { key: s => String((s.k || 0) % 4), draw(g, s, rid, r) { const T = [['NIMBU PANI', '#2a7a52'], ['CHAI ₹10', '#c8402e'], ['PAAN', '#6a3a8a'], ['TYRE PUNCTURE', '#2f62b0']][(s.k || 0) % 4]; box(g, -36, -60, 4, 60, '#6a4a32', r); box(g, 32, -60, 4, 60, '#6a4a32', r); box(g, -46, -88, 92, 32, '#f6ecd6', r, { lw: 1.2 }); label(g, T[0], 0, -72, 11, T[1], 900); } });
  def('shrine', { key: () => '', draw(g, s, rid, r) { box(g, -26, -20, 52, 20, '#e9dcc4', r); box(g, -18, -56, 36, 36, '#f4ebd8', r); shape(g, [[-22, -56], [0, -80], [22, -56]], '#e8862a', r); box(g, -6, -46, 12, 16, '#c8402e', r); box(g, 0, -100, 2, 22, '#6a4a32', r); shape(g, [[2, -100], [16, -95], [2, -90]], '#f28a1a', r); } });
  def('flyover', { key: () => '', draw(g, s, rid, r) { for (const x of [-30, 30]) { box(g, x - 4, -24, 8, 24, '#8d93ab', r, { j: 0.6 }); box(g, x - 4, -24, 3, 24, rgba('#ffffff', 0.15), r, { edge: false }); } box(g, -50, -30, 100, 7, '#9aa0b8', r, { j: 0.6 }); box(g, -50, -24, 100, 1.6, '#5a6078', r, { edge: false }); for (let x = -48; x < 50; x += 6) { g.fillStyle = rgba('#ffd48a', 0.85); g.beginPath(); g.arc(x, -31, 0.8, 0, 7); g.fill(); } label(g, 'FLYOVER', 0, -26.5, 3, '#e8e2d4', 900); } });
  def('mlights', { sway: 0.6, key: () => rid0, draw(g, s, rid, r) { for (const x of [-47, 47]) box(g, x - 1, -50, 2, 50, '#5a4a40', r, { j: 0.3 }); g.strokeStyle = rgba(INK, 0.55); g.lineWidth = 0.4; g.beginPath(); g.moveTo(-47, -48); g.quadraticCurveTo(0, -36, 47, -48); g.stroke(); for (let i = 1; i < 30; i++) { const t = i / 30, x = -47 + 94 * t, y = (1 - t) * (1 - t) * -48 + 2 * (1 - t) * t * -36 + t * t * -48; if (rid === 'city') { const gl = g.createRadialGradient(x, y + 1, 0, x, y + 1, 3); gl.addColorStop(0, rgba(['#ffe08a', '#ff8a6a', '#9adfff'][i % 3], 0.95)); gl.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gl; g.fillRect(x - 3, y - 2, 6, 6); } else { g.fillStyle = ['#e8402a', '#f2c20d', '#2b8a5a', '#2f62b0', '#e86aa0'][i % 5]; g.beginPath(); g.moveTo(x - 1.2, y); g.lineTo(x + 1.2, y); g.lineTo(x, y + 2.6); g.fill(); } } } });

  // sizes, in world units and height/width, of the scenery added here (the game's own scenery keeps its sizes)
  const DECOR_SIZE = { tea: [1600, 0.32], flags: [2200, 1.2], dhaba: [1500, 0.75], stall: [900, 1.08], cattle: [700, 0.55], sign: [700, 0.95], shrine: [600, 1.05], flyover: [12000, 0.32], mlights: [5600, 0.52] };
  // what each region adds by the road: [type, chance per spot, nearest offset, extra offset]
  const DECOR = {
    hills: [['tea', 0.36, 1.5, 1.4], ['flags', 0.12, 1.3, 0.3], ['dhaba', 0.05, 1.45, 0.2], ['pole', 0.06, 1.25, 0.1]],
    village: [['tree', 0.18, 1.7, 1.2], ['stall', 0.06, 1.3, 0.15], ['cattle', 0.1, 1.5, 0.8], ['shrine', 0.04, 1.3, 0.2], ['haystack', 0.1, 1.9, 1]],
    town: [['stall', 0.1, 1.28, 0.1], ['sign', 0.08, 1.22, 0.1], ['shrine', 0.03, 1.3, 0.1]],
    city: [['stall', 0.1, 1.25, 0.1], ['lamp', 0.12, 1.15, 0.05]],
  };
  // over-the-road pieces, every so many segments: [type, every]
  const ACROSS = { city: [['flyover', 140], ['mlights', 55]], town: [['mlights', 70]], village: [], hills: [['flags', 0]] };
  function decorate(segments, rid) { // adds painted roadside dressing to the track (visual only, own seeded random)
    const r = mul(hash(rid) + 77), list = DECOR[rid] || [];
    segments.forEach(seg => { seg.pool = 0; });
    for (let i = 10; i < segments.length - 4; i += 3) for (const side of [-1, 1]) {
      for (const [type, ch, o0, o1] of list) if (r() < ch) { segments[i].sprites.push({ type, decor: true, offset: side * (o0 + r() * o1), k: Math.floor(r() * 100), color: undefined }); break; }
    }
    for (const [type, every] of ACROSS[rid] || []) if (every) for (let i = 30 + Math.floor(r() * 20); i < segments.length - 10; i += every + Math.floor(r() * 20)) segments[i].sprites.push({ type, decor: true, offset: 0, k: 0 });
    // sunlight pools and soft shadows on the road
    for (let i = 12; i < segments.length; i += 9 + Math.floor(r() * 14)) { const n = 2 + Math.floor(r() * 3), v = r() < (rid === 'city' ? 0.75 : 0.5) ? 1 : -1, x = (r() - 0.5) * 0.9; for (let k = 0; k < n && i + k < segments.length; k++) { segments[i + k].pool = v; segments[i + k].poolX = x; } }
  }

  // cache: each look is painted once, at a size that stays soft but clear close to the camera
  const cache = new Map();
  function stamp(type, s, rid) {
    const d = SC[type]; rid0 = rid;
    const key = type + '|' + rid + '|' + d.key(s); let e = cache.get(key);
    if (e) return e;
    const top = 100 * d.ar + d.pad * 2, widthU = 100 + d.pad * 2, k = Math.min(d.res ? 6 : 3, (d.res || 300) / Math.max(top, widthU));
    const cv = mk(widthU * k, (top + 6) * k), g = cv.getContext('2d'), r = mul(hash(key));
    g.scale(k, k); g.translate(widthU / 2, top); d.draw(g, s, rid, r);
    grainOn(g, cv.width, cv.height, 0.5);
    e = { cv, k, ox: widthU / 2, oy: top }; cache.set(key, e);
    return e;
  }
  // paints every look a track uses before the race starts, so nothing is painted mid-race
  function warm(segments, rid) { for (const seg of segments) for (const sp of seg.sprites) if (SC[sp.type] && SC[sp.type].ar) stamp(sp.type, sp, rid); }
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
  const parts = [], fx = []; let pr = mul(5), pKind = null;
  function particlesReset(rid, n) {
    parts.length = 0; fx.length = 0; if (RM) return; pr = mul(hash(rid) + 9); const kinds = LOOK[rid].motes;
    for (let i = 0; i < n; i++) { const kind = kinds[i % kinds.length]; if (kind === 'bird' && i > kinds.length * 2) continue; parts.push(spawn(kind, true)); }
  }
  function spawn(kind, anywhere) {
    const p = { kind, x: pr() * 960, y: kind === 'bird' ? 40 + pr() * 110 : 50 + pr() * 230, vx: (pr() - 0.5) * 14, vy: (pr() - 0.5) * 6, s: kind === 'bird' ? 5 + pr() * 4 : 1 + pr() * 2.4, ph: pr() * 6.28, life: 1 };
    if (kind === 'leaf') { p.vy = 10 + pr() * 12; p.vx = 16 + pr() * 20; }
    if (kind === 'bird') { p.vx = 16 + pr() * 16; if (!anywhere) p.x = -20; }
    if (!anywhere && kind !== 'bird') p.x = pr() < 0.5 ? -10 : 970;
    return p;
  }
  function particlesStep(dt, steer, sp) {
    for (const p of parts) {
      p.ph += dt; p.x += (p.vx - steer * sp * 40) * dt; p.y += (p.vy + (p.kind === 'leaf' ? Math.sin(p.ph * 2) * 10 : 0)) * dt;
      if (p.kind === 'firefly' || p.kind === 'mote' || p.kind === 'dust') { p.vx += (pr() - 0.5) * 8 * dt; p.vy += (pr() - 0.5) * 6 * dt; p.vx *= 0.995; p.vy *= 0.99; }
      if (p.x < -30 || p.x > 990 || p.y > 300 || p.y < 20) Object.assign(p, spawn(p.kind, p.kind !== 'bird' && p.kind !== 'leaf'), p.kind === 'leaf' ? { y: 30 + pr() * 40, x: pr() * 960 } : {});
    }
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t > f.life) fx.splice(i, 1); }
  }
  function particlesDraw(g, rid) {
    const L = LOOK[rid];
    for (const p of parts) {
      if (p.kind === 'bird') { const f = Math.sin(p.ph * 9) * p.s * 0.6; g.strokeStyle = rid === 'city' ? 'rgba(220,210,230,0.5)' : 'rgba(60,46,56,0.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x - p.s, p.y - f); g.quadraticCurveTo(p.x - p.s * 0.4, p.y - f * 0.2, p.x, p.y); g.quadraticCurveTo(p.x + p.s * 0.4, p.y - f * 0.2, p.x + p.s, p.y - f); g.stroke(); continue; }
      if (p.kind === 'firefly') { const a = 0.35 + 0.35 * Math.sin(p.ph * 3); g.fillStyle = `rgba(255,214,120,${a * 0.35})`; g.beginPath(); g.arc(p.x, p.y, p.s * 3, 0, 7); g.fill(); g.fillStyle = `rgba(255,236,170,${a})`; g.beginPath(); g.arc(p.x, p.y, p.s * 0.8, 0, 7); g.fill(); continue; }
      if (p.kind === 'leaf') { g.save(); g.translate(p.x, p.y); g.rotate(p.ph * 2); g.fillStyle = rid === 'hills' ? 'rgba(110,150,80,0.7)' : 'rgba(200,150,60,0.7)'; g.beginPath(); g.ellipse(0, 0, p.s * 1.6, p.s * 0.7, 0, 0, 7); g.fill(); g.restore(); continue; }
      g.fillStyle = rgba(p.kind === 'dust' ? '#ffe2a8' : L.fog, 0.35 + 0.15 * Math.sin(p.ph)); g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill();
    }
  }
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

  return { RM, setLite(v) { LITE = !!v; }, fxDraw, warm, LOOK, back, backdrop, thumb, paper, scenery, decorate, DECOR_SIZE, SC, tuktuk, bus, truck, car, jeep, scooter, cycle, bike, rickshaw, cart, tractor, cow, goat, ped, particlesReset, particlesStep, particlesDraw, dust, overtake, rgba, mix };
})();
