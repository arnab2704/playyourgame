// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is careful ledge-climbing, trap-dodging and parry-timed sword duels, climbing up out of a stepwell fort, tense and fun for a twenty-minute session?
// Date: 2026-12-15
// The painted finish shared with Tuktuk Dash, Jyoti Daud and Chhupan Chhupai: watercolour blooms with
// a darker pigment rim, paper grain with fibres, light from the sun's side, a warm vignette and
// drifting motes, plus the glass menu pieces. Looks only: it reads hrand() and its own vr(),
// never the gameplay rng().
'use strict';

const INKC = '#2b1810';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LITE = (() => { const q = new URLSearchParams(location.search).get('lite'); if (q === '1') return true; if (q === '0') return false;
  return (matchMedia('(pointer: coarse)').matches && (navigator.hardwareConcurrency || 4) <= 4) || (navigator.deviceMemory || 8) <= 2; })();
function hrand(n) { let t = (n | 0) * 0x9E3779B1 + 0x7F4A7C15; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shade(hex, k) { // k < 0 darker, > 0 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return '#' + [r, g, b].map(v => (v | 0).toString(16).padStart(2, '0')).join('');
}
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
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
const GRAIN = (() => { // paper: warm speckle, fibres and soft blotches, baked once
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
let FRAME = null;
function framePaper(w, h) { // the frame's paper: grain with fibres plus a soft warm vignette
  if (FRAME && FRAME.width === w && FRAME.height === h) return FRAME;
  FRAME = mkCanvas(w, h); const g = FRAME.getContext('2d');
  g.globalAlpha = 0.55; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  const v = g.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.45, w / 2, h * 0.5, Math.max(w, h) * 0.75); v.addColorStop(0, 'rgba(60,30,20,0)'); v.addColorStop(1, 'rgba(60,30,20,0.3)');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  return FRAME;
}
const LAYERS = {};
function washLayer(key, w, h, cols, salt, a = 0.18) { // a whole-screen wash, cached by key
  const c = LAYERS[key]; if (c && c.width === w && c.height === h) return c;
  const n = mkCanvas(w, h), g = n.getContext('2d'); washBlooms(g, w, h, 22, cols, salt, a, 0.22); LAYERS[key] = n; return n;
}

// ---- Stamps: a shape painted once into its own canvas, washed, then reused --------------------------
const STAMPS = new Map();
const SR = LITE ? 1.25 : 2;
function stamp(key, w, h, fn, wash = 1) { // drawn with (0,0) at the canvas's top left, in world units
  let s = STAMPS.get(key); if (s) return s;
  const c = mkCanvas(w * SR, h * SR), g = c.getContext('2d'); g.scale(SR, SR); g.lineJoin = 'round'; g.lineCap = 'round';
  fn(g, w, h); if (wash) washOver(g, c.width, c.height, wash); s = { c, w, h }; STAMPS.set(key, s); return s;
}
// a figure painted alone into a scratch canvas, then washed inside its own outline
const PCV = [];
function painted(g, slot, k, x, y, bw, bh, draw) { // (x, y) is the figure's feet; bw x bh is its box in world units
  if (LITE || !(k > 0)) { g.save(); g.translate(x, y); draw(g); g.restore(); return; }
  const c = PCV[slot] || (PCV[slot] = mkCanvas(1, 1)), cw = Math.ceil(bw * k), ch = Math.ceil(bh * k);
  if (c.width < cw || c.height < ch) { c.width = Math.max(c.width, cw); c.height = Math.max(c.height, ch); }
  const pg = c.getContext('2d'); pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, cw + 2, ch + 2);
  pg.setTransform(k, 0, 0, k, bw / 2 * k, (bh - 4) * k); pg.lineJoin = 'round'; pg.lineCap = 'round';
  draw(pg); washOver(pg, cw, ch, 0.75);
  g.drawImage(c, 0, 0, cw, ch, x - bw / 2, y - bh + 4, cw / k, ch / k);
}

// ---- Motes: leaves, petals, dust, birds, sparks and fireflies drifting over the screen --------------
const motes = [];
function motesReset(kinds, n) {
  motes.length = 0; if (RM) return;
  n = LITE ? Math.min(8, n) : n;
  for (let i = 0; i < n; i++) { const kind = kinds[i % kinds.length]; if (kind === 'bird' && i > 6) continue; motes.push(moteNew(kind, true)); }
}
function moteNew(kind, anywhere) {
  const m = { kind, x: vr(), y: vr(), vx: (vr() - 0.5) * 0.012, vy: (vr() - 0.5) * 0.006, s: 1 + vr() * 1.6, ph: vr() * 6.28 };
  if (kind === 'leaf' || kind === 'petal') { m.vy = 0.012 + vr() * 0.012; m.vx = 0.014 + vr() * 0.016; }
  if (kind === 'spark') { m.vy = -0.02 - vr() * 0.02; m.vx = (vr() - 0.5) * 0.01; if (!anywhere) m.y = 1.02; }
  if (kind === 'drip') { m.vy = 0.05 + vr() * 0.04; m.vx = 0; m.s = 1 + vr(); }
  if (kind === 'bird') { m.vx = 0.025 + vr() * 0.02; m.vy = 0; m.y = 0.06 + vr() * 0.3; m.s = 6 + vr() * 4; if (!anywhere) m.x = -0.05; }
  if (!anywhere && kind !== 'bird' && kind !== 'spark') { if (kind === 'leaf' || kind === 'petal' || kind === 'drip') { m.x = vr(); m.y = -0.03; } else m.x = vr() < 0.5 ? -0.02 : 1.02; }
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
    if (m.kind === 'spark') { const a = 0.5 + 0.3 * Math.sin(m.ph * 7); g.fillStyle = `rgba(255,190,90,${a})`; g.beginPath(); g.arc(x, y, s * 0.9, 0, 7); g.fill(); continue; }
    if (m.kind === 'drip') { g.strokeStyle = 'rgba(190,220,230,0.45)'; g.lineWidth = s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + s * 5); g.stroke(); continue; }
    if (m.kind === 'leaf' || m.kind === 'petal') { g.save(); g.translate(x, y); g.rotate(m.ph * 2); g.fillStyle = m.kind === 'petal' ? 'rgba(242,122,160,0.75)' : 'rgba(110,150,70,0.7)'; g.beginPath(); g.ellipse(0, 0, s * 2.6, s * 1.1, 0, 0, 7); g.fill(); g.restore(); continue; }
    g.fillStyle = m.kind === 'dust' ? `rgba(255,226,168,${0.3 + 0.15 * Math.sin(m.ph)})` : `rgba(255,248,220,${0.3 + 0.15 * Math.sin(m.ph)})`; g.beginPath(); g.arc(x, y, s * 1.4, 0, 7); g.fill();
  }
}

// ---- Glass menus ---------------------------------------------------------------------------------------
const GOLD = '#ffd66b', CREAM = '#f6ecd6', DIM = '#d9ccb4', SERIF = 'Georgia, "Times New Roman", serif', SANS = 'system-ui, "Segoe UI", sans-serif';
let ui = [];
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function txt(s, x, y, size, c, align = 'center', weight = '700', font = SANS, halo = 'rgba(20,10,8,.55)') {
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2, size * 0.16); ctx.strokeStyle = halo; ctx.strokeText(s, x, y); ctx.fillStyle = c; ctx.fillText(s, x, y);
}
function glass(x, y, w, h, r, a = 0.72) {
  rrect(x, y, w, h, r); ctx.fillStyle = `rgba(28,16,26,${a})`; ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,248,230,.14)'); g.addColorStop(0.45, 'rgba(255,248,230,0)'); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(246,236,214,.3)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function button(id, x, y, w, h, label, primary, o = {}) {
  ui.push({ id, x, y, w, h });
  rrect(x, y, w, h, Math.min(18, h / 2));
  if (o.disabled) { ctx.fillStyle = 'rgba(28,16,26,.5)'; ctx.fill(); }
  else if (primary) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe38f'); g.addColorStop(1, '#f6b84a'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 2; ctx.stroke(); }
  else glass(x, y, w, h, Math.min(18, h / 2), o.a || 0.66);
  const tc = o.disabled ? 'rgba(246,236,214,.4)' : primary ? '#2a1c1a' : CREAM;
  ctx.font = `800 ${o.size || 22}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = tc;
  if (o.sub) { ctx.fillText(label, x + w / 2, y + h / 2 - 9); ctx.font = `600 13px ${SANS}`; ctx.fillStyle = primary ? '#5a3a1a' : DIM; ctx.fillText(o.sub, x + w / 2, y + h / 2 + 13); }
  else ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}
function starShape(x, y, r, filled) {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath();
  ctx.fillStyle = filled ? '#ffd23a' : 'rgba(255,255,255,.14)'; ctx.fill(); ctx.strokeStyle = filled ? '#8a5a10' : 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function paperOverlay(dark) { // the frame's paper and warm vignette; low detail leaves it out
  if (LITE || !(tune.paper_grain > 0)) return;
  ctx.globalAlpha = Math.min(1, tune.paper_grain * 2) * (dark ? 0.45 : 1); ctx.drawImage(framePaper(Math.round(W), Math.round(H)), 0, 0, W, H); ctx.globalAlpha = 1;
}
function makeSave(key, n) {
  return {
    load() { try { const s = JSON.parse(localStorage.getItem(key)); if (s && Array.isArray(s.stars)) return s; } catch (e) { /* none yet */ } return { stars: [] }; },
    save(s) { try { localStorage.setItem(key, JSON.stringify(s)); } catch (e) { /* private mode */ } },
    unlocked() { const s = this.load(); let i = 0; while (i < n() && s.stars[i] > 0) i++; return Math.min(n() - 1, i); },
  };
}
