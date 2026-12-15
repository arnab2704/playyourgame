// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is seeking hiders who can race you to base, and hiding then sneaking to base for dhappa, fun for a ten-minute session?
// Date: 2026-12-15
// The painted finish shared with Tuktuk Dash and Jyoti Daud: watercolour blooms with a darker pigment
// rim, paper grain with fibres, light from the sun's side, a warm vignette and drifting motes.
// Looks only: it reads its own seeded random (vr), never the gameplay rng().
'use strict';

const vr = (() => { let s = 0x2f6e2b1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

// soft pigment blooms that wrap at the edges, so a tile still tiles; the rim is darker, as a wash dries
function washBlooms(g, w, h, n, cols, salt, a = 0.2, size = 0.2) {
  for (let i = 0; i < n; i++) {
    const x = hrand(salt + i * 13) * w, y = hrand(salt + i * 17) * h, r = (size * 0.4 + hrand(salt + i * 19) * size) * Math.max(w, h), c = cols[i % cols.length];
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      const X = x + dx, Y = y + dy; if (X + r < 0 || X - r > w || Y + r < 0 || Y - r > h) continue;
      const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(0.65, rgba(c, a * 0.45)); gr.addColorStop(0.92, rgba(c, a * 0.7)); gr.addColorStop(1, rgba(c, 0));
      g.fillStyle = gr; g.fillRect(X - r, Y - r, r * 2, r * 2);
    }
  }
}
// paper: warm speckle, fibres and soft blotches, baked once
const GRAIN = (() => {
  const S = 256, cv = mkCanvas(S, S), g = cv.getContext('2d'), id = g.createImageData(S, S), d = id.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, lo = Math.sin(x / S * Math.PI * 4 + 1.3) * Math.sin(y / S * Math.PI * 6 + 0.4) + Math.sin((x + y) / S * Math.PI * 2) * 0.6;
    const v = (hrand(y * S + x + 77) - 0.5) * 2 + lo * 0.35;
    d[i] = v > 0 ? 255 : 70; d[i + 1] = v > 0 ? 246 : 52; d[i + 2] = v > 0 ? 226 : 40; d[i + 3] = Math.min(255, Math.abs(v) * 46);
  }
  g.putImageData(id, 0, 0);
  g.strokeStyle = 'rgba(90,70,50,0.16)'; g.lineWidth = 0.6;
  for (let i = 0; i < 60; i++) { const x = hrand(i * 3 + 1) * S, y = hrand(i * 5 + 2) * S, a = hrand(i * 7 + 3) * 6.28, l = 6 + hrand(i * 11 + 4) * 14; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  return cv;
})();
// the wash every painted shape carries: light and dark pigment pooling in soft blooms
const WASHTILE = (() => { const c = mkCanvas(192, 192), g = c.getContext('2d'); washBlooms(g, 192, 192, 16, ['#3a2418', '#fff6e0', '#5a2a40', '#3a2418'], 911, 0.2, 0.22); return c; })();

// Paint over what is already in a canvas, inside its own shapes only: blooms, grain, and light from the upper left.
function washOver(g, w, h, a = 1) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = 0.7 * a; g.fillStyle = g.createPattern(WASHTILE, 'repeat'); g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.42 * a; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h);
  const lg = g.createLinearGradient(0, 0, w * 0.7, h); lg.addColorStop(0, `rgba(255,236,190,${0.12 * a})`); lg.addColorStop(0.5, 'rgba(255,236,190,0)'); lg.addColorStop(1, `rgba(40,20,50,${0.18 * a})`);
  g.globalAlpha = 1; g.fillStyle = lg; g.fillRect(0, 0, w, h);
  g.restore();
}
// A painted stroke: a darker pigment edge, then two soft passes with a wobble.
function washStroke(g, draw, col, wd, salt) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = shade(col, -0.32); g.globalAlpha = 0.55; g.lineWidth = wd + 7; draw(0); g.stroke();
  g.strokeStyle = col;
  for (let p = 0; p < 2; p++) { g.globalAlpha = p ? 0.7 : 0.88; g.lineWidth = wd - p * 5; draw((hrand(salt + p) - 0.5) * 6); g.stroke(); }
  g.restore();
}
// The frame's paper: grain with fibres plus a soft warm vignette, one image laid over every frame.
let FRAME = null;
function framePaper(w, h) {
  if (FRAME && FRAME.width === w && FRAME.height === h) return FRAME;
  FRAME = mkCanvas(w, h); const g = FRAME.getContext('2d');
  g.globalAlpha = 0.55; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  const v = g.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.45, w / 2, h * 0.5, Math.max(w, h) * 0.75); v.addColorStop(0, 'rgba(60,30,20,0)'); v.addColorStop(1, 'rgba(60,30,20,0.3)');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  return FRAME;
}
// A whole-screen wash, cached by key: blooms over a menu's background.
const LAYERS = {};
function washLayer(key, w, h, cols, salt, a = 0.18) {
  const c = LAYERS[key]; if (c && c.width === w && c.height === h) return c;
  const n = mkCanvas(w, h), g = n.getContext('2d'); washBlooms(g, w, h, 22, cols, salt, a, 0.22); LAYERS[key] = n; return n;
}

// ---- People, painted: each figure drawn alone, then washed inside its own outline ----------------
const PCV = [];
function paintedPerson(g, slot, id, x, y, t, o, k) { // k: device pixels per world unit
  if (LITE || !(k > 0)) { drawPerson(g, id, x, y, t, o); return; }
  const c = PCV[slot] || (PCV[slot] = mkCanvas(1, 1)), cw = Math.ceil(110 * k), ch = Math.ceil(150 * k);
  if (c.width < cw || c.height < ch) { c.width = Math.max(c.width, cw); c.height = Math.max(c.height, ch); }
  const pg = c.getContext('2d'); pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, cw + 2, ch + 2);
  pg.setTransform(k, 0, 0, k, 0, 0); pg.lineJoin = 'round'; pg.lineCap = 'round';
  drawPerson(pg, id, 55, 128, t, o);
  washOver(pg, cw, ch, 0.8);
  g.drawImage(c, 0, 0, cw, ch, x - 55, y - 128, cw / k, ch / k);
}

// ---- Motes: leaves, petals, dust, birds and fireflies drifting over the screen -----------------------
const motes = [];
const MOTES = { day: ['leaf', 'leaf', 'bird', 'mote'], gold: ['dust', 'dust', 'bird', 'leaf'], dusk: ['dust', 'bird', 'leaf', 'mote'], night: ['firefly'], moon: ['firefly', 'petal'] };
function motesReset(light, garden) {
  motes.length = 0; if (RM) return;
  const kinds = garden ? ['petal', 'petal', 'leaf', 'bird'] : MOTES[light] || MOTES.day, n = LITE ? 8 : 18;
  for (let i = 0; i < n; i++) { const kind = kinds[i % kinds.length]; if (kind === 'bird' && i > 6) continue; motes.push(moteNew(kind, true)); }
}
function moteNew(kind, anywhere) {
  const m = { kind, x: vr() * 1, y: vr() * 1, vx: (vr() - 0.5) * 0.012, vy: (vr() - 0.5) * 0.006, s: 1 + vr() * 1.6, ph: vr() * 6.28 };
  if (kind === 'leaf' || kind === 'petal') { m.vy = 0.012 + vr() * 0.012; m.vx = 0.014 + vr() * 0.016; }
  if (kind === 'bird') { m.vx = 0.025 + vr() * 0.02; m.vy = 0; m.y = 0.06 + vr() * 0.3; m.s = 6 + vr() * 4; if (!anywhere) m.x = -0.05; }
  if (!anywhere && kind !== 'bird') { if (kind === 'leaf' || kind === 'petal') { m.x = vr(); m.y = -0.03; } else m.x = vr() < 0.5 ? -0.02 : 1.02; }
  return m;
}
function motesStep(dt) {
  for (const m of motes) {
    m.ph += dt; m.x += m.vx * dt; m.y += (m.vy + ((m.kind === 'leaf' || m.kind === 'petal') ? Math.sin(m.ph * 2) * 0.008 : 0)) * dt;
    if (m.kind === 'firefly' || m.kind === 'mote' || m.kind === 'dust') { m.vx += (vr() - 0.5) * 0.008 * dt; m.vy += (vr() - 0.5) * 0.006 * dt; m.vx *= 0.995; m.vy *= 0.99; }
    if (m.x < -0.08 || m.x > 1.08 || m.y > 1.05 || m.y < -0.06) Object.assign(m, moteNew(m.kind, m.kind === 'firefly' || m.kind === 'mote' || m.kind === 'dust'));
  }
}
function motesDraw(g, w, h) {
  for (const m of motes) {
    const x = m.x * w, y = m.y * h, s = m.s * Math.min(w, h) / 720;
    if (m.kind === 'bird') { const f = Math.sin(m.ph * 9) * s * 0.6; g.strokeStyle = 'rgba(60,46,56,0.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - s, y - f); g.quadraticCurveTo(x - s * 0.4, y - f * 0.2, x, y); g.quadraticCurveTo(x + s * 0.4, y - f * 0.2, x + s, y - f); g.stroke(); continue; }
    if (m.kind === 'firefly') { const a = 0.35 + 0.35 * Math.sin(m.ph * 3); g.fillStyle = `rgba(230,255,140,${a * 0.3})`; g.beginPath(); g.arc(x, y, s * 4, 0, 7); g.fill(); g.fillStyle = `rgba(240,255,180,${a})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); continue; }
    if (m.kind === 'leaf' || m.kind === 'petal') { g.save(); g.translate(x, y); g.rotate(m.ph * 2); g.fillStyle = m.kind === 'petal' ? 'rgba(242,122,160,0.75)' : 'rgba(110,150,70,0.7)'; g.beginPath(); g.ellipse(0, 0, s * 2.6, s * 1.1, 0, 0, 7); g.fill(); g.restore(); continue; }
    g.fillStyle = m.kind === 'dust' ? `rgba(255,226,168,${0.3 + 0.15 * Math.sin(m.ph)})` : `rgba(255,248,220,${0.3 + 0.15 * Math.sin(m.ph)})`; g.beginPath(); g.arc(x, y, s * 1.4, 0, 7); g.fill();
  }
}
