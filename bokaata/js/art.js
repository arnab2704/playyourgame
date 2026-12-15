// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is a rooftop kite fight (pech), pulling and letting out string to cut rivals' kites, fun round after round without end?
// Date: 2026-12-15
// Everything drawn: patangs, the boy and his friend with the firki, pigeons, skies, cities and rooftops.
// Looks only: reads hrand() and vr(), never the gameplay rng().
'use strict';

function ink(g, w) { g.strokeStyle = INKC; g.lineWidth = w; g.stroke(); }
function fillInk(g, c, w = 2) { g.fillStyle = c; g.fill(); ink(g, w); }
function ell(g, x, y, rx, ry, c, w = 2, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); fillInk(g, c, w); }
function limb(g, pts, w, c) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = INKC; g.lineWidth = w + 3; g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }

// ---- Patangs: a diamond of paper on a bamboo spine and a bent bow, each with its own pattern ------------
const KSTYLES = [ // [base, second, pattern]
  ['#e8336a', '#ffd23a', 'split'], ['#2f7ad0', '#f6ecd6', 'moon'], ['#ffd23a', '#e8601a', 'band'],
  ['#6aa84f', '#f6ecd6', 'eye'], ['#8a3ab0', '#ffd23a', 'split'], ['#f6ecd6', '#e8336a', 'moon'],
  ['#e8601a', '#2f3a8a', 'band'], ['#1aa0a0', '#ffd23a', 'eye'], ['#d02a2a', '#f6ecd6', 'check'], ['#f6a21a', '#2f7ad0', 'check'],
];
const KW = 26, KT = 30, KB = 30; // half width, top and bottom of the diamond
function kitePath(g) { g.beginPath(); g.moveTo(0, -KT); g.lineTo(KW, -2); g.lineTo(0, KB); g.lineTo(-KW, -2); g.closePath(); }
function paintKite(g, w, h, st) { // drawn into a stamp with the kite's centre at (w/2, h/2)
  const [a, b, pat] = KSTYLES[st % KSTYLES.length];
  g.translate(w / 2, h / 2);
  kitePath(g); g.fillStyle = a; g.fill();
  g.save(); kitePath(g); g.clip(); g.fillStyle = b;
  if (pat === 'split') { g.beginPath(); g.moveTo(0, -KT); g.lineTo(KW, -2); g.lineTo(0, KB); g.closePath(); g.fill(); }
  else if (pat === 'moon') { g.beginPath(); g.arc(0, 2, 11, 0, 7); g.fill(); g.strokeStyle = INKC; g.lineWidth = 1; g.stroke(); }
  else if (pat === 'band') { g.fillRect(-KW, -8, KW * 2, 12); g.fillStyle = shade(a, -0.25); g.fillRect(-KW, 10, KW * 2, 4); }
  else if (pat === 'eye') { g.beginPath(); g.moveTo(-KW, -2); g.lineTo(-6, -12); g.lineTo(-6, 8); g.closePath(); g.fill(); g.beginPath(); g.moveTo(KW, -2); g.lineTo(6, -12); g.lineTo(6, 8); g.closePath(); g.fill(); }
  else if (pat === 'check') { for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) if ((i + j) & 1) g.fillRect(i * 10, j * 10, 10, 10); }
  g.restore();
  // the spine and the bow (kaanp)
  g.strokeStyle = 'rgba(90,60,30,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -KT + 1); g.lineTo(0, KB - 1); g.stroke();
  g.beginPath(); g.moveTo(-KW + 1, -2); g.quadraticCurveTo(0, -22, KW - 1, -2); g.stroke();
  kitePath(g); ink(g, 1.8);
  // the little tail triangle (puchhal)
  g.beginPath(); g.moveTo(0, KB - 3); g.lineTo(-7, KB + 9); g.lineTo(7, KB + 9); g.closePath(); fillInk(g, b, 1.2);
}
function kiteStamp(st) { return stamp('kite:' + (st % KSTYLES.length), 64, 84, (g, w, h) => paintKite(g, w, h, st), 0.7); }
// a kite in the sky: nose is the angle from straight up; t flutters the ribbons
function drawKite(g, x, y, nose, st, t, s = 1, lantern = false) {
  const k = kiteStamp(st), [a, b] = KSTYLES[st % KSTYLES.length];
  g.save(); g.translate(x, y); g.rotate(nose); g.scale(s, s);
  // two ribbons trailing from the tail
  for (const side of [-1, 1]) {
    g.beginPath(); g.moveTo(side * 3, KB + 8);
    for (let i = 1; i <= 4; i++) g.lineTo(side * (3 + i * 2) + Math.sin(t * 9 + i + side) * 4, KB + 8 + i * 7);
    g.strokeStyle = side < 0 ? a : b; g.lineWidth = 2.4; g.stroke();
  }
  g.drawImage(k.c, -k.w / 2, -k.h / 2, k.w, k.h);
  g.restore();
  if (lantern) { // a tukkal: a paper lantern hung below the kite at night
    const lx = x - Math.sin(nose) * 46 * s, ly = y + Math.cos(nose) * 46 * s + 6;
    const gl = g.createRadialGradient(lx, ly, 2, lx, ly, 26); gl.addColorStop(0, 'rgba(255,200,110,.55)'); gl.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = gl; g.fillRect(lx - 26, ly - 26, 52, 52);
    g.beginPath(); g.ellipse(lx, ly, 5, 7, 0, 0, 7); g.fillStyle = '#ffd890'; g.fill(); g.strokeStyle = 'rgba(80,30,10,.7)'; g.lineWidth = 1; g.stroke();
  }
}

// ---- The flyers ---------------------------------------------------------------------------------------
// Pappu holds the string; his sister Munni holds the firki (spool). Feet at (0,0).
function drawPappu(g, t, pull, hx, hy) { // (hx, hy): where his hands hold the string, relative to his feet
  const sway = Math.sin(t * 2) * 1.5, lean = pull ? -4 : 0;
  limb(g, [[-6, -40], [-9 + lean * 0.3, -20], [-8, 0]], 6, '#f6ecd6');
  limb(g, [[5, -40], [8 + lean * 0.3, -20], [10, 0]], 6, '#f6ecd6');
  g.beginPath(); g.moveTo(-13 + lean, -70); g.lineTo(13 + lean, -70); g.lineTo(16, -36); g.lineTo(-15, -36); g.closePath(); fillInk(g, '#e8a020', 2);
  g.beginPath(); g.moveTo(-14, -42); g.lineTo(15, -42); g.strokeStyle = '#b06a10'; g.lineWidth = 3; g.stroke();
  limb(g, [[-8 + lean, -66], [hx * 0.5 - 6, hy * 0.5 - 30], [hx - 3, hy]], 5, '#a8683a');
  limb(g, [[9 + lean, -66], [hx * 0.6 + 6, hy * 0.6 - 22], [hx + 2, hy + 2]], 5, '#a8683a');
  ell(g, lean + sway * 0.3, -82, 11, 12, '#a8683a', 2);
  g.beginPath(); g.ellipse(lean + sway * 0.3, -90, 12, 6, 0, Math.PI, 0); fillInk(g, '#2b1810', 1.5);
  g.fillStyle = INKC; g.beginPath(); g.arc(lean + 5, -83, 1.5, 0, 7); g.fill();
}
function drawMunni(g, t, spin) { // sitting on the parapet with the firki between her hands
  limb(g, [[-4, -26], [6, -14], [4, 0]], 5, '#f6ecd6'); limb(g, [[4, -26], [14, -14], [12, 0]], 5, '#f6ecd6');
  g.beginPath(); g.moveTo(-10, -56); g.lineTo(10, -56); g.lineTo(14, -22); g.lineTo(-12, -22); g.closePath(); fillInk(g, '#2f9a8a', 2);
  limb(g, [[-7, -50], [-2, -38], [10, -36]], 4.5, '#b07848'); limb(g, [[7, -50], [18, -44], [22, -38]], 4.5, '#b07848');
  // the firki: a spool of string on two sticks, turning
  g.save(); g.translate(16, -36); g.rotate(spin);
  g.beginPath(); g.rect(-9, -7, 18, 14); fillInk(g, '#e8336a', 1.4);
  g.strokeStyle = 'rgba(255,240,240,.7)'; g.lineWidth = 1; for (let i = -6; i <= 6; i += 3) { g.beginPath(); g.moveTo(i, -7); g.lineTo(i + 2, 7); g.stroke(); }
  g.restore();
  g.strokeStyle = '#8a5a2a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(16, -48); g.lineTo(16, -22); g.stroke();
  ell(g, 0, -66, 10, 11, '#b07848', 2);
  g.beginPath(); g.ellipse(0, -70, 11, 9, 0, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(-10, -58); fillInk(g, '#2b1810', 1.4);
  g.beginPath(); g.arc(-9, -60, 3.5, 0, 7); fillInk(g, '#2b1810', 1);
  g.fillStyle = INKC; g.beginPath(); g.arc(4, -67, 1.4, 0, 7); g.fill();
}
function drawRivalFlyer(g, t, c) { // a small figure on a far roof, arms up to the string
  g.fillStyle = c; g.beginPath(); g.rect(-5, -24, 10, 16); g.fill(); g.beginPath(); g.arc(0, -29, 5, 0, 7); g.fill();
  g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(-3, -9); g.lineTo(-4, 0); g.moveTo(3, -9); g.lineTo(4, 0); g.moveTo(-4, -22); g.lineTo(2, -34 + Math.sin(t * 3) * 2); g.moveTo(4, -22); g.lineTo(6, -34); g.stroke();
}
function drawPigeon(g, t, face) { // a grey kabootar, wings beating
  const f = Math.sin(t * 16);
  g.save(); g.scale(face, 1);
  g.beginPath(); g.moveTo(-14, 0); g.lineTo(-20, -3); g.lineTo(-20, 4); g.closePath(); fillInk(g, '#7a7f8a', 1.2);
  ell(g, 0, 0, 13, 7, '#9aa0aa', 1.4);
  g.beginPath(); g.moveTo(-4, -2); g.quadraticCurveTo(0, -14 * f - 4, 8, -18 * f); g.lineTo(6, -2); g.closePath(); fillInk(g, '#b8bcc4', 1.2);
  ell(g, 11, -4, 5, 5, '#8a909a', 1.2); g.fillStyle = '#3a7a6a'; g.beginPath(); g.arc(9, 0, 2.5, 0, 7); g.fill();
  g.beginPath(); g.moveTo(15, -4); g.lineTo(19, -3); g.lineTo(15, -2); g.fillStyle = '#c86a4a'; g.fill();
  g.fillStyle = INKC; g.beginPath(); g.arc(12, -5, 1, 0, 7); g.fill();
  g.restore();
}

// ---- Skies, cities and rooftops ------------------------------------------------------------------------------
const TODS = { // time of day: sky top, middle, horizon; haze; light on the roofs
  subah:   { sky: ['#9cc8e8', '#f6d6b0', '#f8c89a'], haze: '#f6d6c0', lit: 0, sun: [0.18, 0.34], name: 'Subah' },
  dopahar: { sky: ['#5aa8e0', '#a8d6f0', '#e6f2f2'], haze: '#d6ecf2', lit: 0.05, sun: [0.7, 0.14], name: 'Dopahar' },
  sunehri: { sky: ['#f0a860', '#f8cc88', '#f8e0b0'], haze: '#f8d6a8', lit: 0, sun: [0.78, 0.3], name: 'Sunehri shaam' },
  sandhya: { sky: ['#4a3a7a', '#c86a7a', '#f6a060'], haze: '#d88a80', lit: -0.2, sun: [0.86, 0.5], name: 'Sandhya' },
  raat:    { sky: ['#0c1430', '#1e2a58', '#3a3a6a'], haze: '#2a2a50', lit: -0.55, sun: [0.56, 0.14], name: 'Raat', night: true },
};
const TOD_ORDER = ['subah', 'dopahar', 'sunehri', 'sandhya', 'raat'];
function skyGrad(g, tod, h) { const c = TODS[tod].sky, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.55, c[1]); gr.addColorStop(1, c[2]); return gr; }
function dimC(hex, tod) { const l = TODS[tod].lit; return l ? shade(hex, l) : hex; }

// the far city: a skyline tinted into the haze, per place
function farCity(place, tod, w, h) {
  return stamp(`far:${place}:${tod}:${w}`, w, h, g => {
    const hz = TODS[tod].haze, c = shade(hz, TODS[tod].night ? 0.1 : -0.22), base = h;
    g.fillStyle = c; let x = 0, i = 0;
    while (x < w) {
      const bw = 40 + hrand(i * 7 + place.length) * 70, bh = 30 + hrand(i * 7 + 2) * 60; g.fillRect(x, base - bh, bw + 1, bh);
      const kind = hrand(i * 7 + 5);
      if (place === 'ghat' && kind > 0.6) { g.beginPath(); g.moveTo(x + bw * 0.2, base - bh); g.quadraticCurveTo(x + bw * 0.5, base - bh - 70, x + bw * 0.8, base - bh); g.fill(); g.fillRect(x + bw / 2 - 1, base - bh - 80, 2, 12); }
      else if ((place === 'haveli' || place === 'qila') && kind > 0.55) { g.beginPath(); g.arc(x + bw / 2, base - bh, bw * 0.28, Math.PI, 0); g.fill(); g.fillRect(x + bw / 2 - 1, base - bh - bw * 0.28 - 8, 2, 8); }
      else if (kind > 0.8) { g.fillRect(x + bw * 0.3, base - bh - 22, 10, 22); g.fillRect(x + bw * 0.3 - 3, base - bh - 26, 16, 5); }
      x += bw; i++;
    }
    if (place === 'qila') { g.fillStyle = shade(c, -0.08); g.beginPath(); g.moveTo(w * 0.55, base - 40); g.lineTo(w * 0.62, base - 120); g.lineTo(w * 0.9, base - 128); g.lineTo(w * 0.98, base - 40); g.closePath(); g.fill(); for (let j = 0; j < 14; j++) g.fillRect(w * 0.62 + j * w * 0.02, base - 138, w * 0.012, 12); }
    if (TODS[tod].night) { for (let j = 0; j < 60; j++) { g.fillStyle = `rgba(255,${200 + hrand(j) * 40},120,${0.5 + hrand(j + 3) * 0.4})`; g.fillRect(hrand(j * 3 + 1) * w, base - hrand(j * 3 + 2) * 70, 3, 3); } }
    g.globalCompositeOperation = 'source-atop'; washBlooms(g, w, h, 8, [hz, shade(hz, -0.3)], 13, 0.16, 0.3); g.globalCompositeOperation = 'source-over';
  }, 0);
}
// the near rooftops: flat roofs with parapets, water tanks, stair huts, clotheslines; the left roof is yours
const PLACE_COLS = { pol: ['#e8c89a', '#d8a878', '#c8a0c0', '#9ac0c8'], haveli: ['#e8b070', '#f0c890', '#d89060', '#e8d0a8'], ghat: ['#f0e0c0', '#e8c8a8', '#c8d8c8', '#f0c8a0'], qila: ['#d8a878', '#c89868', '#e0b888', '#b88860'], bazaar: ['#f0a8a0', '#a8d0e8', '#f0d080', '#b8e0a8'] };
function nearRoofs(place, tod, w, h, roofY) {
  return stamp(`near:${place}:${tod}:${w}x${h}`, w, h, g => {
    const cols = PLACE_COLS[place] || PLACE_COLS.pol;
    let x = -20, i = 0;
    while (x < w + 20) {
      const mine = i === 0, bw = mine ? Math.max(200, w * 0.26) : 110 + hrand(i * 11 + 1) * 140, top = mine ? roofY : roofY + 10 + hrand(i * 11 + 2) * 50 - (i % 3 === 1 ? 30 : 0);
      const c = dimC(cols[i % cols.length], tod);
      g.beginPath(); g.rect(x, top, bw, h - top + 4); fillInk(g, c, 2);
      g.beginPath(); g.rect(x - 4, top - 12, bw + 8, 12); fillInk(g, shade(c, 0.12), 1.8); // the parapet
      for (let j = 0; j < Math.floor(bw / 26); j++) { g.beginPath(); g.rect(x + 8 + j * 26, top - 9, 14, 6); g.fillStyle = shade(c, -0.15); g.fill(); }
      // windows and jharokhas down the face
      for (let r = 0; r < 4; r++) for (let j = 0; j < Math.floor((bw - 20) / 44); j++) {
        const wx = x + 18 + j * 44, wy = top + 26 + r * 58; if (wy > h) continue;
        g.beginPath(); g.moveTo(wx, wy + 30); g.lineTo(wx, wy + 10); g.quadraticCurveTo(wx + 10, wy - 2, wx + 20, wy + 10); g.lineTo(wx + 20, wy + 30); g.closePath();
        const lit = TODS[tod].night && hrand(i * 31 + r * 7 + j) > 0.45; fillInk(g, lit ? '#ffc870' : dimC('#4a3a4a', tod), 1.4);
      }
      if (!mine) {
        const k = hrand(i * 11 + 5);
        if (k > 0.55) { const tx = x + bw * (0.2 + hrand(i) * 0.5); g.beginPath(); g.rect(tx, top - 40, 34, 28); fillInk(g, dimC('#3a3a3a', tod), 1.6); g.beginPath(); g.rect(tx + 4, top - 12, 4, 12); g.rect(tx + 26, top - 12, 4, 12); g.fillStyle = INKC; g.fill(); }
        else if (k > 0.3) { const tx = x + bw * 0.55; g.beginPath(); g.rect(tx, top - 46, 46, 46); fillInk(g, shade(c, -0.08), 1.6); g.beginPath(); g.rect(tx + 14, top - 30, 16, 30); fillInk(g, dimC('#5a3a2a', tod), 1.2); }
        if (hrand(i * 11 + 7) > 0.5) { // a clothesline with a sari and kurtas
          const y0 = top - 30, x0 = x + 10, x1 = x + bw - 10; g.strokeStyle = 'rgba(40,30,20,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 8, x1, y0); g.stroke();
          for (let j = 0; j < 3; j++) { const cx = x0 + (j + 1) * (x1 - x0) / 4; g.beginPath(); g.rect(cx - 8, y0 + 4, 16, 18 + j * 4); fillInk(g, dimC(['#e8336a', '#ffd23a', '#2f7ad0'][(i + j) % 3], tod), 1); }
        }
      } else { // your roof: a water pot and a cot
        g.beginPath(); g.ellipse(x + bw - 40, top - 14, 12, 14, 0, 0, 7); fillInk(g, dimC('#b0603a', tod), 1.6);
      }
      x += bw + (mine ? 6 : 4); i++;
    }
    g.globalCompositeOperation = 'source-atop'; washBlooms(g, w, h, 10, ['#e8a04a', '#5a2a3a', '#fff0c8'], 29, 0.12, 0.25);
    g.globalAlpha = 0.28; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }, 0);
}
function paintCloud(g, w, h) {
  const puffs = [[0.2, 0.68, 0.24], [0.36, 0.5, 0.36], [0.56, 0.42, 0.4], [0.74, 0.58, 0.3], [0.86, 0.72, 0.18], [0.5, 0.72, 0.24]];
  const path = () => { g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x * w + r * h, y * h); g.arc(x * w, y * h, r * h, 0, 7); } };
  path(); g.strokeStyle = rgba(INKC, 0.3); g.lineWidth = 3; g.stroke(); path(); g.fillStyle = '#fff6e8'; g.fill();
  g.save(); path(); g.clip(); const b = g.createLinearGradient(0, h * 0.45, 0, h); b.addColorStop(0, 'rgba(240,180,140,0)'); b.addColorStop(1, 'rgba(220,150,130,.45)'); g.fillStyle = b; g.fillRect(0, 0, w, h); g.restore();
}
