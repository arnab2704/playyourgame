// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is seeking hiders who can race you to base, and hiding then sneaking to base for dhappa, fun for a ten-minute session?
// Date: 2026-12-14
// The HUD, the glass menus, the title, the map of places, results and the touch controls.
'use strict';

const GOLD = '#ffd66b', CREAM = '#f6ecd6', DIM = '#d9ccb4', LIME = '#c8e86a', SERIF = 'Georgia, "Times New Roman", serif', SANS = 'system-ui, "Segoe UI", sans-serif';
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
  else glass(x, y, w, h, Math.min(18, h / 2), 0.66);
  const tc = o.disabled ? 'rgba(246,236,214,.4)' : primary ? '#2a1c1a' : CREAM;
  ctx.font = `800 ${o.size || 22}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = tc;
  if (o.sub) { ctx.fillText(label, x + w / 2, y + h / 2 - 9); ctx.font = `600 13px ${SANS}`; ctx.fillStyle = primary ? '#5a3a1a' : DIM; ctx.fillText(o.sub, x + w / 2, y + h / 2 + 13); }
  else ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}
function starShape(x, y, r, filled) {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath();
  ctx.fillStyle = filled ? '#ffd23a' : 'rgba(255,255,255,.14)'; ctx.fill(); ctx.strokeStyle = filled ? '#8a5a10' : 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function paperOverlay() { // the frame's paper and warm vignette (paint.js); low detail leaves it out
  if (LITE || !(tune.paper_grain > 0)) return;
  const night = scene !== 'title' && scene !== 'map' && state && state.L && state.L.night; // grain over the dark reads as static: lighter at night
  ctx.globalAlpha = Math.min(1, tune.paper_grain * 2) * (night ? 0.45 : 1); ctx.drawImage(framePaper(Math.round(W), Math.round(H)), 0, 0, W, H); ctx.globalAlpha = 1;
}
function vignette(a = 0.35) { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(20,8,10,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

// ---- Progress, kept on this device -----------------------------------------------------------------
const SAVE_KEY = 'chhupanchhupai.v1';
function loadProgress() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && Array.isArray(s.stars)) return s; } catch (e) { /* none yet */ } return { stars: [] }; }
function saveProgress(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } }
function unlocked() { const s = loadProgress(); let n = 0; while (n < LEVELS.length && s.stars[n] > 0) n++; return Math.min(LEVELS.length - 1, n); }

// ---- The HUD in play -----------------------------------------------------------------------------
function drawHUD(S) {
  const portrait = H > W, pad = 14;
  // the counting veil (seek): Krishna's eyes are closed
  if (S.mode === 'seek' && S.phase === 'count') {
    ctx.fillStyle = `rgba(20,10,20,${S.lv.i ? 0.88 : 0.72})`; ctx.fillRect(0, 0, W, H);
    const n2 = Math.max(1, Math.ceil(S.countT / tune.count_time * 10)), words = ['', 'Ek', 'Do', 'Teen', 'Chaar', 'Paanch', 'Chhe', 'Saat', 'Aath', 'Nau', 'Das'];
    txt(words[11 - n2] || 'Das', W / 2, H / 2 - 20, 64, GOLD, 'center', '800', SERIF);
    txt(S.lv.i ? 'Krishna counts with his eyes shut...' : 'Krishna counts with his eyes shut... the sakhis scurry off!', W / 2, H / 2 + 36, 18, DIM, 'center', '600');
  }
  // the place and the task
  const tw = portrait ? W - pad * 2 : Math.min(420, W * 0.36);
  glass(pad, pad, tw, 64, 16);
  txt(`${S.lv.i + 1}. ${S.L.name}`, pad + 16, pad + 22, 20, GOLD, 'left', '800', SERIF);
  const task = S.mode === 'seek' ? `Seek: find ${S.L.need} of ${S.sakhis.length} before ${S.L.night ? 'moonset' : 'sunset'}` : 'Hide as Radha, then reach the base: Dhappa!';
  txt(task, pad + 16, pad + 46, 14, DIM, 'left', '600');
  // the sun (seek) or what Krishna is doing (hide)
  let y2 = portrait ? pad + 74 : pad;
  const sw = portrait ? W - pad * 2 : 250, sx = portrait ? pad : W - pad - sw - 64;
  glass(sx, y2, sw, 64, 16);
  if (S.mode === 'seek') {
    const f = S.timeAll ? Math.max(0, S.timeLeft) / S.timeAll : 1, ax = sx + 22, aw = sw - 44, ay = y2 + 50;
    ctx.strokeStyle = 'rgba(246,236,214,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(ax + aw / 2, y2 - 6, ax + aw, ay); ctx.stroke();
    const u = 1 - f, bx = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * (ax + aw / 2) + u * u * (ax + aw), by = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * (y2 - 6) + u * u * ay;
    const sc = S.L.night ? '#f4f0d0' : f < 0.25 ? '#ff7a4a' : '#ffc23a';
    ctx.fillStyle = sc; ctx.beginPath(); ctx.arc(bx, by, 9, 0, 7); ctx.fill();
    if (!S.L.night) { ctx.strokeStyle = sc; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i * 0.785; ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * 12, by + Math.sin(a) * 12); ctx.lineTo(bx + Math.cos(a) * 16, by + Math.sin(a) * 16); ctx.stroke(); } }
    else { ctx.fillStyle = 'rgba(28,16,26,.9)'; ctx.beginPath(); ctx.arc(bx + 4, by - 3, 7.5, 0, 7); ctx.fill(); }
    const secs = Math.max(0, Math.ceil(S.timeLeft)); txt(`${(secs / 60) | 0}:${String(secs % 60).padStart(2, '0')}`, sx + sw / 2, y2 + 20, 18, f < 0.2 ? '#ff9a7a' : CREAM, 'center', '800');
  } else {
    const K = S.k, st = S.phase === 'count' ? `Krishna counts: ${Math.max(0, Math.ceil(S.countT))}` : K.st === 'seen' ? 'Krishna saw something!' : K.st === 'noise' ? 'Krishna heard you...' : K.st === 'guard' ? 'Krishna guards the base' : K.st === 'peek' ? 'Krishna checks a hiding place' : K.st === 'look' ? 'Krishna looks around' : 'Krishna is searching';
    txt(st, sx + sw / 2, y2 + 22, 16, S.phase === 'count' ? GOLD : K.st === 'seen' ? '#ff9a7a' : CREAM, 'center', '800');
    txt(S.p.hidden ? 'Hidden: Space comes out' : 'In the open', sx + sw / 2, y2 + 46, 13, S.p.hidden ? LIME : DIM, 'center', '600');
  }
  // pause button
  const pbx = W - pad - 52, pby = portrait ? H - pad - 52 - (touchMode ? 0 : 0) : pad + 6;
  if (!portrait || true) { button('pause', portrait ? W - pad - 52 : pbx, portrait ? pad + 148 : pby, 52, 52, 'II', false, { size: 18 }); }
  // the sakhis: who is still hidden, found, or home with Dhappa
  const n = S.sakhis.length, cw = 54, rowW = n * cw + 16, rx = portrait ? (W - rowW) / 2 : pad, ry = portrait ? pad + 148 : pad + 74;
  glass(rx, ry, rowW, 70, 16);
  S.sakhis.forEach((sk, k) => {
    const cx = rx + 8 + k * cw + cw / 2, cy = ry + 56;
    const hidden = sk.st === 'hidden' || sk.st === 'dash' || sk.st === 'move' || sk.st === 'go';
    ctx.save(); ctx.beginPath(); ctx.rect(cx - cw / 2 + 2, ry + 4, cw - 4, 62); ctx.clip();
    ctx.globalAlpha = hidden && S.mode === 'seek' ? 0.45 : 1;
    drawPerson(ctx, sk.id, cx, cy + 26, S.t, { scale: 0.92, noShadow: true, pose: 'stand' });
    ctx.restore(); ctx.globalAlpha = 1;
    if (sk.st === 'sit' || sk.st === 'home') { ctx.strokeStyle = LIME; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + 8, cy - 2); ctx.lineTo(cx + 13, cy + 4); ctx.lineTo(cx + 22, cy - 8); ctx.stroke(); }
    else if (sk.st === 'sitSafe' || sk.st === 'homeSafe') txt('D!', cx + 14, cy - 2, 14, '#ff9ab0', 'center', '900');
    else if (sk.st === 'dash') txt('!', cx + 16, cy - 4, 20, '#ff7a6a', 'center', '900');
    else if (S.mode === 'seek') txt('?', cx + 16, cy - 4, 18, GOLD, 'center', '900');
  });
  // the message pill
  if (S.msgT > 0 && S.msg) {
    ctx.font = `700 17px ${SANS}`; const mw = Math.min(W - 30, ctx.measureText(S.msg).width + 40), my = portrait ? H * 0.62 : H - (touchMode ? 170 : 70);
    ctx.globalAlpha = Math.min(1, S.msgT * 2); glass((W - mw) / 2, my - 22, mw, 44, 22, 0.8); txt(S.msg, W / 2, my, 17, CREAM, 'center', '700'); ctx.globalAlpha = 1;
  }
  // a pointer to the base when it is off screen
  const v = camView(S), bs = toScreen(v, S.lv.base.x, S.lv.base.y);
  if (bs.x < 0 || bs.y < 0 || bs.x > W || bs.y > H) {
    const a = Math.atan2(bs.y - H / 2, bs.x - W / 2), ex = W / 2 + Math.cos(a) * (W / 2 - 40), ey = H / 2 + Math.sin(a) * (H / 2 - 40);
    const cx = Math.max(40, Math.min(W - 40, ex)), cy = Math.max(170, Math.min(H - 40, ey));
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = GOLD; ctx.strokeStyle = INKC; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -11); ctx.lineTo(-4, 0); ctx.lineTo(-8, 11); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    txt('base', cx, cy + 22, 12, GOLD, 'center', '800');
  }
  drawTouch(S);
  if (S.phase === 'end') { ctx.fillStyle = `rgba(20,10,20,${Math.min(0.4, (1.6 - S.endT) * 0.4)})`; ctx.fillRect(0, 0, W, H); }
}

// ---- Touch: a drag stick on the left, buttons on the right -----------------------------------------
const stick = { on: false, id: null, ox: 0, oy: 0, x: 0, y: 0, dx: 0, dy: 0 };
let touchMode = new URLSearchParams(location.search).get('touch') === '1';
const vhit = new Set();
function drawTouch(S) {
  if (!touchMode || S.phase === 'end') return;
  const r = 62, bx = W - 100, by = H - 100;
  if (S.mode === 'seek') {
    button('act', bx - 50, by - 50, 100, 100, 'Dhoondo', true, { sub: 'search', size: 20 });
    button('flute', bx - 160, by - 20, 92, 72, `Murli ${S.flutes}`, false, { sub: 'flute', size: 17, disabled: S.flutes <= 0 });
  } else button('act', bx - 50, by - 50, 100, 100, S.p.hidden ? 'Niklo' : 'Chhupo', true, { sub: S.p.hidden ? 'come out' : 'hide', size: 20 });
  if (stick.on) {
    ctx.strokeStyle = 'rgba(246,236,214,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(stick.ox, stick.oy, r, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,214,107,.6)'; ctx.beginPath(); ctx.arc(stick.ox + stick.dx * r, stick.oy + stick.dy * r, 24, 0, 7); ctx.fill();
  } else txt('drag to move · push far to run', 24, H - 26, 13, 'rgba(246,236,214,.7)', 'left', '600');
}

// ---- Title ------------------------------------------------------------------------------------------
function drawTitle(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6b36b'); g.addColorStop(0.5, '#f8d79a'); g.addColorStop(0.52, '#8fb85a'); g.addColorStop(1, '#5d8a36');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(washLayer('title', Math.round(W), Math.round(H), ['#fff2d0', '#c8703a', '#3f7a3a', '#e8a060'], 303, 0.11), 0, 0, W, H);
  const k = Math.min(W, H) / 720, gy = H * 0.52;
  ctx.fillStyle = 'rgba(255,240,200,.8)'; ctx.beginPath(); ctx.arc(W * 0.78, H * 0.2, 46 * k, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(W / 2, gy + 190 * k); ctx.scale(k * 1.5, k * 1.5);
  putStamp(ctx, stamp('kadamba:0', PROPS.kadamba.w, PROPS.kadamba.h, (g2) => PROPS.kadamba.paint(g2, 0)), -150, -60);
  putStamp(ctx, stamp('bush:1', PROPS.bush.w, PROPS.bush.h, (g2) => PROPS.bush.paint(g2, 1)), 120, -10, RM ? 0 : Math.sin(t * 5) * 0.03);
  drawPerson(ctx, 'krishna', -60, -40, t, { pose: 'flute', face: 1 });
  drawPerson(ctx, 'radha', 92, -16, t, { pose: 'giggle', face: -1, scale: 0.95 });
  drawCow(ctx, -190, 10, 0, 1, 0);
  ctx.restore();
  if (!RM) for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i * 0.25) % 1; ctx.globalAlpha = 1 - ph; noteGlyph(ctx, W / 2 - 20 * k + ph * 90 * k + Math.sin(ph * 9) * 8, gy + 90 * k - ph * 120 * k, 1.6 * k, '#b5562a'); ctx.globalAlpha = 1; }
  vignette(0.3); paperOverlay();
  txt('Chhupan Chhupai', W / 2, H * 0.14, Math.min(76, W * 0.1), '#fff4d6', 'center', '800', SERIF);
  txt('Hide and seek in Vrindavan with Krishna, Radha and the sakhis', W / 2, H * 0.14 + Math.min(64, W * 0.085), Math.min(19, W * 0.03), '#4a200a', 'center', '700', SANS, 'rgba(255,240,210,.8)');
  const bw = Math.min(300, W - 60);
  button('play', (W - bw) / 2, H - 150, bw, 64, 'Khelo (Play)', true, { size: 24 });
  txt(touchMode ? 'Drag to move · Dhoondo searches · Chhupo hides' : 'Arrows/WASD move · Shift runs · Space searches or hides · F flute · P pause · M mute', W / 2, H - 56, Math.min(15, W * 0.024), '#fff4d6', 'center', '600');
}

// ---- The map of places: a hand-painted map of Vrindavan, painted once per screen size ----------------------
function mapNodes() {
  const portrait = H > W, n = LEVELS.length, out = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    if (portrait) out.push({ x: W / 2 + Math.sin(u * 7) * W * 0.28, y: 160 + u * (H - 400) });
    else out.push({ x: 110 + u * (W - 220), y: H * 0.5 + Math.sin(u * 7) * H * 0.2 });
  }
  return out;
}
const MAP_LIGHT = { day: ['#9cc8e8', '#e8f0d0'], gold: ['#f0b070', '#f8e0a8'], dusk: ['#8a5a8a', '#f0a070'], night: ['#1a2448', '#3a3a6a'], moon: ['#2a3a6a', '#7a7aa8'] };
let VMAP = null;
function segD(px, py, a, b) { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l)); return Math.hypot(px - a.x - u * dx, py - a.y - u * dy); }
function paintVMap(w, h) {
  const sr = LITE ? 1 : Math.min(2, fit.r || 1.5), c = mkCanvas(w * sr, h * sr), g = c.getContext('2d'); g.scale(sr, sr); g.lineJoin = 'round'; g.lineCap = 'round';
  const N = mapNodes(), portrait = h > w;
  const river = N.map(p => ({ x: p.x + (portrait ? -60 : 0), y: p.y + (portrait ? 0 : 60) }));
  const free = (x, y, pad) => {
    if (y < 82 || x < 8 || x > w - 8 || y > h - 8) return false;
    if (Math.abs(x - w / 2) < Math.min(360, w - 40) / 2 + 10 && y > h - 160) return false;
    if (x < 120 && y > h - 80) return false;
    for (const p of N) if (Math.hypot(x - p.x, y - p.y + 6) < 70 + pad) return false;
    for (let i = 1; i < N.length; i++) { if (segD(x, y, N[i - 1], N[i]) < 18 + pad) return false; if (segD(x, y, river[i - 1], river[i]) < 30 + pad) return false; }
    return true;
  };
  // the paper and the grass of Braj
  g.fillStyle = '#efdcae'; g.fillRect(0, 0, w, h);
  washBlooms(g, w, h, 12, ['#a8c870', '#d8c080', '#8fb85a', '#f0d8a0'], 417, 0.12, 0.3);
  for (let i = 0; i < 260; i++) { const x = hrand(i * 3 + 9) * w, y = hrand(i * 3 + 10) * h; g.strokeStyle = rgba('#6a9a3a', 0.25 + hrand(i) * 0.2); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y - 5); g.moveTo(x + 2, y); g.lineTo(x + 3, y - 5); g.stroke(); }
  // Govardhan, the hill, behind its place: grassy slopes, rocks and trees
  const G = N[5], gx = G.x + (portrait ? (G.x < w / 2 ? 120 : -120) : 0), gy = G.y - (portrait ? 10 : 66);
  if (gy > 120) {
    const hp = () => { g.beginPath(); g.moveTo(gx - 130, gy + 20); g.bezierCurveTo(gx - 100, gy - 50, gx - 50, gy - 78, gx, gy - 80); g.bezierCurveTo(gx + 50, gy - 82, gx + 100, gy - 46, gx + 130, gy + 20); g.closePath(); };
    hp(); const hg = g.createLinearGradient(0, gy - 80, 0, gy + 20); hg.addColorStop(0, '#9ab860'); hg.addColorStop(1, '#6a8a3a'); g.fillStyle = hg; g.fill(); g.strokeStyle = INKC; g.lineWidth = 2.2; g.stroke();
    g.save(); hp(); g.clip(); g.fillStyle = 'rgba(150,120,70,.35)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(gx - 80 + i * 40, gy - 10 - Math.sin(i / 4 * Math.PI) * 40, 26, 10, 0.2, 0, 7); g.fill(); } g.restore();
    g.beginPath(); g.moveTo(gx - 80, gy - 30); g.quadraticCurveTo(gx - 30, gy - 70, gx + 30, gy - 62); g.strokeStyle = 'rgba(255,250,210,.4)'; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 4; i++) { g.save(); g.translate(gx - 70 + i * 46, gy - 2 - Math.sin(i / 3 * Math.PI) * 40); g.scale(0.16, 0.16); putStamp(g, stamp('rock:' + (i % 3), PROPS.rock.w, PROPS.rock.h, g2 => PROPS.rock.paint(g2, i % 3)), 0, 0); g.restore(); }
    for (const [dx, dy] of [[-40, -58], [10, -70], [56, -50]]) { g.save(); g.translate(gx + dx, gy + dy); g.scale(0.17, 0.17); putStamp(g, stamp('kadamba:0', PROPS.kadamba.w, PROPS.kadamba.h, g2 => PROPS.kadamba.paint(g2, 0)), 0, 0); g.restore(); }
  }
  // the Yamuna: ink banks, blue water, sand on its edges, ripples
  const rpath = () => { g.beginPath(); g.moveTo(river[0].x, river[0].y); for (let i = 1; i < river.length; i++) { const a = river[i - 1], b = river[i]; g.quadraticCurveTo(a.x + (b.x - a.x) * 0.5 + (portrait ? 30 : 0), a.y + (b.y - a.y) * 0.5 + (portrait ? 0 : 30) * (i % 2 ? 1 : -1), b.x, b.y); } };
  rpath(); g.strokeStyle = '#e6cf98'; g.lineWidth = 64; g.stroke();
  rpath(); g.strokeStyle = rgba(INKC, 0.55); g.lineWidth = 50; g.stroke();
  rpath(); g.strokeStyle = '#3a6f9a'; g.lineWidth = 46; g.stroke();
  rpath(); g.strokeStyle = '#5a8fb8'; g.lineWidth = 26; g.stroke();
  rpath(); g.strokeStyle = 'rgba(220,240,255,.55)'; g.lineWidth = 3; g.setLineDash([16, 26]); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 16; i++) { const k = Math.floor(hrand(i * 7 + 2) * (river.length - 1)), u = hrand(i * 7 + 3), a = river[k], b = river[k + 1], x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u; lotus(g, x + (hrand(i) - 0.5) * 20, y + (hrand(i + 1) - 0.5) * 16, 0.9, i % 2 ? '#f27aa0' : '#f6c13a'); }
  // the road between the places: a dirt path of footprints
  const road = () => { g.beginPath(); N.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); };
  road(); g.strokeStyle = rgba(INKC, 0.45); g.lineWidth = 15; g.stroke(); road(); g.strokeStyle = '#dcb67a'; g.lineWidth = 11; g.stroke();
  road(); g.strokeStyle = '#b5562a'; g.lineWidth = 4; g.setLineDash([2, 14]); g.stroke(); g.setLineDash([]);
  // groves, cows, huts and haystacks, each painted as in play, drawn small
  const put = (key, P, v, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); putStamp(g, stamp(key, P.w, P.h, g2 => P.paint(g2, v)), 0, 0); g.restore(); };
  const near = (i, x, y) => Math.hypot(x - N[i].x, y - N[i].y);
  const items = [];
  for (let i = 0; i < 900 && items.length < (portrait ? 46 : 60); i++) {
    const x = hrand(i * 5 + 701) * w, y = hrand(i * 5 + 702) * h; if (!free(x, y, 14)) continue;
    if (items.some(o => Math.hypot(o.x - x, o.y - y) < 34)) continue;
    let kind = 'kadamba';
    if (near(3, x, y) < 190 && hrand(i) < 0.7) kind = hrand(i + 1) < 0.6 ? 'house' : 'haystack';
    else if (near(2, x, y) < 170 && hrand(i) < 0.6) kind = hrand(i + 1) < 0.5 ? 'cow' : 'haystack';
    else if (near(4, x, y) < 170 && hrand(i) < 0.6) kind = hrand(i + 1) < 0.5 ? 'mango' : 'bush';
    else if (near(7, x, y) < 160 && hrand(i) < 0.5) kind = 'chhatri';
    else { const r = hrand(i + 2); kind = r < 0.5 ? 'kadamba' : r < 0.7 ? 'mango' : r < 0.85 ? 'bush' : r < 0.93 ? 'cow' : 'rock'; }
    items.push({ x, y, kind, v: Math.floor(hrand(i + 3) * 3) });
  }
  items.sort((a, b) => a.y - b.y);
  for (const o of items) {
    if (o.kind === 'cow') { g.save(); g.translate(o.x, o.y); g.scale(0.34, 0.34); drawCow(g, 0, 0, 0, hrand(o.x) < 0.5 ? 1 : -1, o.v); g.restore(); continue; }
    const P = PROPS[o.kind], s = o.kind === 'house' ? 0.22 : o.kind === 'chhatri' ? 0.26 : o.kind === 'kadamba' || o.kind === 'mango' ? 0.2 : 0.3;
    put(o.kind + ':' + (o.kind === 'house' || o.kind === 'chhatri' || o.kind === 'cart' || o.kind === 'boat' ? 0 : o.v), P, o.v, o.x, o.y, s);
  }
  // a compass rose, then the burnt paper edge and grain
  const cx = portrait ? w - 52 : w - 60, cy = portrait ? 112 : 112;
  g.beginPath(); g.arc(cx, cy, 28, 0, 7); g.fillStyle = 'rgba(255,246,224,.65)'; g.fill(); g.strokeStyle = INKC; g.lineWidth = 1.4; g.stroke();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 - Math.PI / 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24); g.lineTo(cx + Math.cos(a + 0.5) * 7, cy + Math.sin(a + 0.5) * 7); g.lineTo(cx + Math.cos(a - 0.5) * 7, cy + Math.sin(a - 0.5) * 7); g.closePath(); g.fillStyle = i === 0 ? '#d8264f' : '#c8a050'; g.fill(); g.stroke(); }
  g.fillStyle = INKC; g.font = `800 12px ${SERIF}`; g.textAlign = 'center'; g.fillText('N', cx, cy - 31);
  const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.max(w, h) * 0.72); v.addColorStop(0, 'rgba(120,70,30,0)'); v.addColorStop(1, 'rgba(110,60,24,.42)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,50,20,.5)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 12) g.lineTo(x, 4 + hrand(x) * 3); for (let y = 0; y <= h; y += 12) g.lineTo(w - 4 - hrand(y + 9) * 3, y); for (let x = w; x >= 0; x -= 12) g.lineTo(x, h - 4 - hrand(x + 5) * 3); for (let y = h; y >= 0; y -= 12) g.lineTo(4 + hrand(y + 7) * 3, y); g.closePath(); g.stroke();
  g.globalAlpha = 0.3; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1;
  return { c, w, h };
}
function drawMap(t, sel) {
  const Wr = Math.round(W), Hr = Math.round(H);
  if (!VMAP || VMAP.w !== Wr || VMAP.h !== Hr) VMAP = paintVMap(Wr, Hr);
  ctx.drawImage(VMAP.c, 0, 0, W, H);
  if (state.mapMotes !== true) { motesReset('day', true); state.mapMotes = true; }
  const prog = loadProgress(), open = unlocked(), nodes = mapNodes();
  nodes.forEach((p, i) => {
    const L = LEVELS[i], locked = i > open, r = 34, sky = MAP_LIGHT[L.light] || MAP_LIGHT.day;
    ui.push({ id: 'lv' + i, x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 + 40 });
    if (i === sel) { const gl = ctx.createRadialGradient(p.x, p.y, r * 0.8, p.x, p.y, r * 1.9 + Math.sin(t * 4) * 4); gl.addColorStop(0, 'rgba(255,214,107,.75)'); gl.addColorStop(1, 'rgba(255,214,107,0)'); ctx.fillStyle = gl; ctx.fillRect(p.x - r * 2.2, p.y - r * 2.2, r * 4.4, r * 4.4); }
    // a miniature of the place: its light, its grass, and who plays it
    ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.clip();
    const sg = ctx.createLinearGradient(0, p.y - r, 0, p.y + r); sg.addColorStop(0, sky[0]); sg.addColorStop(0.62, sky[1]); sg.addColorStop(0.63, L.light === 'night' || L.light === 'moon' ? '#3a5a3a' : '#8fb85a'); sg.addColorStop(1, L.light === 'night' || L.light === 'moon' ? '#2a4a2a' : '#5d8a36'); ctx.fillStyle = sg; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    if (L.water) { ctx.fillStyle = '#3a6f9a'; ctx.fillRect(p.x - r, p.y + r * 0.45, r * 2, r); }
    if (!locked) drawPerson(ctx, L.mode === 'seek' ? 'krishna' : 'radha', p.x, p.y + 62, t, { scale: 0.95, noShadow: true });
    if (locked) { ctx.fillStyle = 'rgba(40,20,20,.55)'; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 3, 0, 7); ctx.strokeStyle = INKC; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = i === sel ? GOLD : L.mode === 'seek' ? '#c8a050' : '#e08aa0'; ctx.lineWidth = 5; ctx.stroke();
    if (locked) { ctx.strokeStyle = CREAM; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y - 6, 9, Math.PI, 0); ctx.stroke(); ctx.fillStyle = CREAM; ctx.fillRect(p.x - 12, p.y - 6, 24, 18); }
    const name = `${i + 1}. ${L.name}`; ctx.font = `800 14px ${SERIF}`; const lw = ctx.measureText(name).width + 18;
    rrect(p.x - lw / 2, p.y + r + 8, lw, 22, 8); ctx.fillStyle = locked ? 'rgba(230,220,200,.85)' : 'rgba(255,246,224,.92)'; ctx.fill(); ctx.strokeStyle = rgba(INKC, 0.5); ctx.lineWidth = 1.2; ctx.stroke();
    txt(name, p.x, p.y + r + 19, 14, locked ? '#6a5a4a' : '#3a1a0a', 'center', '800', SERIF, 'rgba(0,0,0,0)');
    for (let s = 0; s < 3; s++) starShape(p.x - 22 + s * 22, p.y - r - 14, 8, (prog.stars[i] || 0) > s);
  });
  // Krishna waits by the chosen place, playing his flute
  const sp = nodes[sel], kx = sp.x + (sp.x > W - 120 ? -64 : 64), ky = sp.y + 34, ks = 0.9;
  ctx.save(); ctx.translate(kx, ky); ctx.scale(ks, ks); paintedPerson(ctx, 9, 'krishna', 0, 0, t, { pose: 'flute', face: kx > sp.x ? -1 : 1 }, ks * (fit.r || 1)); ctx.restore();
  if (!RM) for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - ph; noteGlyph(ctx, kx + ph * 30, ky - 100 - ph * 40, 1.1, '#b5562a'); ctx.globalAlpha = 1; }
  motesDraw(ctx, W, H);
  paperOverlay();
  glass(14, 14, Math.min(W - 28, 520), 56, 16);
  txt('Vrindavan: pick a place', 32, 42, 22, GOLD, 'left', '800', SERIF);
  const L = LEVELS[sel], bw = Math.min(360, W - 40);
  glass((W - bw) / 2, H - 150, bw, 132, 18, 0.8);
  txt(`${sel + 1}. ${L.name}`, W / 2, H - 126, 20, GOLD, 'center', '800', SERIF);
  txt(L.mode === 'seek' ? `Seek as Krishna · ${L.sub}` : `Hide as Radha · ${L.sub}`, W / 2, H - 100, 14, DIM, 'center', '600');
  button('go', (W - 200) / 2, H - 82, 200, 52, sel > open ? 'Locked' : 'Chalo (Go)', sel <= open, { disabled: sel > open });
  button('back', 14, H - 66, 90, 48, 'Back', false, { size: 18 });
}

// ---- Results: a parchment card in a carved wooden frame, with a peacock feather -----------------------------
function morPankh(g, x, y, s, rot, t) { // a peacock feather: a quill, green barbs, and the eye
  g.save(); g.translate(x, y); g.rotate(rot + Math.sin(t * 1.6) * 0.04); g.scale(s, s);
  g.strokeStyle = '#3a6a2a'; g.lineWidth = 1.2;
  for (let i = 0; i < 26; i++) { const u = i / 25, yy = 60 - u * 92, l = 6 + Math.sin(u * Math.PI) * 18; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, yy); g.quadraticCurveTo(sd * l * 0.6, yy - 4, sd * l, yy - 10); g.strokeStyle = i % 3 ? '#4f8a3a' : '#7ab04a'; g.stroke(); } }
  g.strokeStyle = '#c8b890'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 74); g.quadraticCurveTo(2, 20, 0, -40); g.stroke();
  for (const [rx, ry, c] of [[17, 22, '#4f8a3a'], [13, 17, '#d8b030'], [10, 13, '#1a8a8a'], [7, 9, '#2a5ab0'], [4, 5.5, '#142040']]) { g.beginPath(); g.ellipse(0, -40, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); }
  g.beginPath(); g.ellipse(0, -40, 17, 22, 0, 0, 7); g.strokeStyle = INKC; g.lineWidth = 1.3; g.stroke();
  g.restore();
}
let CARD = null;
function paintCard(w, h) { // the wooden frame and parchment, painted once
  const sr = LITE ? 1 : Math.min(2, fit.r || 1.5), c = mkCanvas(w * sr, h * sr), g = c.getContext('2d'); g.scale(sr, sr); g.lineJoin = 'round';
  const fr = 16;
  rrectG(g, 2, 2, w - 4, h - 4, 22); const wd = g.createLinearGradient(0, 0, w, h); wd.addColorStop(0, '#9a5a2a'); wd.addColorStop(1, '#5a2a14'); g.fillStyle = wd; g.fill(); g.strokeStyle = INKC; g.lineWidth = 3; g.stroke();
  g.save(); rrectG(g, 2, 2, w - 4, h - 4, 22); g.clip(); g.strokeStyle = 'rgba(40,16,6,.35)'; g.lineWidth = 1; for (let i = 0; i < 40; i++) { const y = hrand(i * 3) * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 3); g.stroke(); } g.restore();
  for (let i = 0; i < 4; i++) { const cx = i % 2 ? w - fr / 2 - 2 : fr / 2 + 2, cy = i < 2 ? fr / 2 + 2 : h - fr / 2 - 2; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fillStyle = '#d8a848'; g.fill(); g.strokeStyle = INKC; g.lineWidth = 1; g.stroke(); }
  rrectG(g, fr, fr, w - fr * 2, h - fr * 2, 14); const pa = g.createRadialGradient(w / 2, h * 0.42, 20, w / 2, h / 2, h * 0.75); pa.addColorStop(0, '#fcf0d0'); pa.addColorStop(1, '#e6c890'); g.fillStyle = pa; g.fill(); g.strokeStyle = INKC; g.lineWidth = 2; g.stroke();
  g.save(); rrectG(g, fr, fr, w - fr * 2, h - fr * 2, 14); g.clip(); washBlooms(g, w, h, 7, ['#e8b060', '#c89060', '#fff6e0', '#8fb85a'], 83, 0.14, 0.3); g.globalAlpha = 0.35; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.restore();
  // a border of small painted lotus buds inside the field
  for (let i = 0; i < 14; i++) { const x = fr + 22 + i * (w - fr * 2 - 44) / 13; lotus(g, x, h - fr - 10, 0.55, i % 2 ? '#f27aa0' : '#f6c13a'); }
  g.strokeStyle = 'rgba(122,42,16,.4)'; g.lineWidth = 1.2; g.setLineDash([2, 6]); rrectG(g, fr + 8, fr + 8, w - fr * 2 - 16, h - fr * 2 - 16, 10); g.stroke(); g.setLineDash([]);
  return { c, w, h };
}
function rrectG(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawResults(S) {
  const R = S.result, a = R.anim || 0, portrait = H > W, L = LEVELS[S.lv.i], seek = L.mode === 'seek';
  ctx.fillStyle = R.win ? 'rgba(20,10,20,.45)' : 'rgba(20,10,30,.6)'; ctx.fillRect(0, 0, W, H);
  const bw = Math.min(480, W - 32), bh = 360, cx = portrait ? W / 2 : W / 2 + 70, x = cx - bw / 2, y = (H - bh) / 2 + (portrait ? 40 : 10);
  if (R.win) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, y + 60); ctx.rotate(a * 0.05);
    const reach = Math.max(W, H) * 0.8, f = Math.min(1, a * 1.5);
    for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); const gr = ctx.createLinearGradient(0, 0, reach, 0); gr.addColorStop(0, `rgba(255,200,110,${0.1 * f})`); gr.addColorStop(1, 'rgba(255,180,90,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(reach, -reach * 0.09); ctx.lineTo(reach, reach * 0.09); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < 26; i++) {
      const px = hrand(i * 3 + 7) * W + Math.sin(a * 1.3 + i) * 18, py = ((a * (40 + hrand(i * 3 + 8) * 50) + hrand(i * 3 + 9) * (H + 40)) % (H + 40)) - 20;
      ctx.save(); ctx.translate(px, py); ctx.rotate(a * 2 + i); ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 2.8, 0, 0, 7); ctx.fillStyle = i % 3 === 0 ? '#f27aa0' : i % 3 === 1 ? '#f6a21a' : '#fff0f4'; ctx.globalAlpha = 0.85; ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  const rise = Math.max(0, 1 - a * 3);
  if (!CARD || CARD.w !== Math.round(bw)) CARD = paintCard(Math.round(bw), bh);
  ctx.save(); ctx.translate(0, rise * rise * 40); ctx.globalAlpha = 1 - rise;
  ctx.fillStyle = 'rgba(10,4,8,.35)'; ctx.beginPath(); ctx.ellipse(cx, y + bh + 4, bw * 0.45, 10, 0, 0, 7); ctx.fill();
  ctx.drawImage(CARD.c, x, y, bw, bh);
  morPankh(ctx, x + bw - 2, y + 4, 0.95, 0.62, a);
  const INKR = '#5a1e0c', halo = 'rgba(255,244,220,.7)';
  ctx.font = `800 30px ${SERIF}`; const fs = Math.min(30, 30 * (bw - 150) / Math.max(1, ctx.measureText(R.title).width));
  txt(R.title, cx, y + 58, fs, R.win ? '#9a2a10' : '#4a2a6a', 'center', '800', SERIF, halo);
  txt(`${S.lv.i + 1}. ${L.name} · ${seek ? 'seeking as Krishna' : 'hiding as Radha'}`, cx, y + 92, 14, INKR, 'center', '700', SANS, halo);
  for (let k = 0; k < 3; k++) {
    const got = R.stars > k, u = Math.max(0, Math.min(1, (a - 0.45 - k * 0.28) / 0.3)), sc = got ? (u > 0 ? 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2) : 0) : 1, sx = cx - 58 + k * 58, sy = y + 140;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(Math.max(0.01, sc), Math.max(0.01, sc));
    if (got) { const gl = ctx.createRadialGradient(0, 0, 4, 0, 0, 36); gl.addColorStop(0, 'rgba(255,220,120,.55)'); gl.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = gl; ctx.fillRect(-36, -36, 72, 72); starShape(0, 0, 22, true); }
    else { ctx.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 10 : 22; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fillStyle = 'rgba(122,70,30,.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(122,42,16,.5)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
    if (got && u > 0 && u < 1) for (let s = 0; s < 8; s++) { const an = s * Math.PI / 4, d = 22 + u * 26; ctx.fillStyle = `rgba(255,210,90,${1 - u})`; ctx.beginPath(); ctx.arc(sx + Math.cos(an) * d, sy + Math.sin(an) * d, 2.4, 0, 7); ctx.fill(); }
  }
  ctx.font = `600 15px ${SANS}`; const ls = Math.min(15, 15 * (bw - 70) / Math.max(1, ctx.measureText(R.line).width));
  txt(R.line, cx, y + 186, ls, INKR, 'center', '700', SANS, halo);
  const next = R.win && S.lv.i < LEVELS.length - 1;
  if (R.win && S.lv.i === LEVELS.length - 1) txt('You have played all of Vrindavan!', cx, y + 210, 15, '#2a6a1a', 'center', '800', SANS, halo);
  const b2 = (bw - 76) / 2, by = y + bh - 98;
  button(next ? 'next' : 'retry', x + 30, by, b2, 54, next ? 'Aage (Next)' : 'Phir se (Retry)', true, { size: 18 });
  button('map', x + 46 + b2, by, b2, 54, 'Map', false, { size: 18 });
  if (next) button('retry', x + 30, by - 46, bw - 60, 36, 'Play again for more stars', false, { size: 14 });
  ctx.restore();
  // who you played, painted beside the card: happy on a win, giggling ruefully on a loss
  const who = seek ? 'krishna' : 'radha', ps = portrait ? 1.6 : 1.9, px = portrait ? cx : x - 84, py = portrait ? y - 10 : y + bh - 8;
  if (!portrait || y > 170) {
    ctx.save(); ctx.translate(px, py); ctx.scale(ps, ps);
    paintedPerson(ctx, 10, who, 0, 0, a, { pose: R.win ? (seek ? 'flute' : 'giggle') : 'stand', face: 1 }, ps * (fit.r || 1)); ctx.restore();
    if (R.win && seek && !RM) for (let i = 0; i < 3; i++) { const ph = (a * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - ph; noteGlyph(ctx, px + 30 * ps / 1.5 + ph * 40, py - 100 * ps / 1.5 - ph * 50, 1.4, '#ffd27a'); ctx.globalAlpha = 1; }
  }
}
function drawPaused() {
  ctx.fillStyle = 'rgba(20,10,20,.55)'; ctx.fillRect(0, 0, W, H);
  const bw = Math.min(340, W - 40); glass((W - bw) / 2, H / 2 - 130, bw, 260, 22, 0.85);
  txt('Ruko (Paused)', W / 2, H / 2 - 92, 28, GOLD, 'center', '800', SERIF);
  button('resume', (W - 240) / 2, H / 2 - 56, 240, 52, 'Chalo (Resume)', true);
  button('retry', (W - 240) / 2, H / 2 + 6, 240, 46, 'Restart place', false, { size: 18 });
  button('map', (W - 240) / 2, H / 2 + 62, 240, 46, 'Map', false, { size: 18 });
}
function drawFigures(t) { // every person, each with her own outline, and the hiding places
  ctx.fillStyle = '#93b95a'; ctx.fillRect(0, 0, W, H);
  const ids = ['krishna', 'radha', ...SAKHI_IDS], cols = Math.min(ids.length, Math.floor(W / 120)), s = Math.min(1.9, W / (cols * 62));
  ids.forEach((id, i) => { const c = i % cols, r = Math.floor(i / cols), x = (c + 0.5) * (W / cols), y = 190 * (r + 1) + 20;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); drawPerson(ctx, id, 0, 0, t, { pose: 'stand' }); ctx.restore();
    txt(PEOPLE[id].name, x, y + 18, 15, '#fff4d6', 'center', '800'); });
  const kinds = ['bush', 'haystack', 'reeds', 'boat', 'matkas', 'cart', 'rock', 'chhatri'], cw = W / kinds.length;
  kinds.forEach((k, i) => { const P = PROPS[k], st = stamp(k + ':0', P.w, P.h, (g) => P.paint(g, 0)); const sc = Math.min(0.9, cw / P.w * 0.9); ctx.save(); ctx.translate(cw * (i + 0.5), H - 60); ctx.scale(sc, sc); putStamp(ctx, st, 0, 0); ctx.restore(); txt(k, cw * (i + 0.5), H - 30, 13, '#fff4d6', 'center', '700'); });
  ctx.save(); ctx.translate(W / 2 - 90, H - 230); ctx.scale(1.6, 1.6); drawPeacock(ctx, 0, 0, t, 1, 1); ctx.restore(); txt('peacock (decoy)', W / 2 - 90, H - 205, 13, '#fff4d6');
  ctx.save(); ctx.translate(W / 2 + 90, H - 230); ctx.scale(1.6, 1.6); drawParrot(ctx, 0, 0, 1); ctx.restore(); txt('parrot (decoy)', W / 2 + 90, H - 205, 13, '#fff4d6');
  ctx.save(); ctx.translate(W / 2 + 260, H - 230); drawCow(ctx, 0, 0, 0, 1, 0); ctx.restore(); txt('cow', W / 2 + 260, H - 205, 13, '#fff4d6');
  ctx.save(); ctx.translate(W / 2 - 260, H - 230); ctx.scale(0.62, 0.62); drawCow(ctx, 0, 0, 0, 1, 2); ctx.restore(); txt('calf (decoy)', W / 2 - 260, H - 205, 13, '#fff4d6');
}
