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

// ---- The map of places ----------------------------------------------------------------------------------
function mapNodes() {
  const portrait = H > W, n = LEVELS.length, out = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    if (portrait) out.push({ x: W / 2 + Math.sin(u * 7) * W * 0.28, y: 190 + u * (H - 340) });
    else out.push({ x: 110 + u * (W - 220), y: H * 0.5 + Math.sin(u * 7) * H * 0.2 });
  }
  return out;
}
function drawMap(t, sel) {
  ctx.fillStyle = '#e9d6a8'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(washLayer('map', Math.round(W), Math.round(H), ['#fff6e0', '#b5822a', '#c8a070', '#8fb85a'], 404, 0.22), 0, 0, W, H);
  const prog = loadProgress(), open = unlocked(), nodes = mapNodes();
  // the Yamuna winding behind the places
  ctx.strokeStyle = '#3a6f9a'; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.beginPath();
  nodes.forEach((p, i) => { const ox = H > W ? -60 : 0, oy = H > W ? 0 : 60; i ? ctx.lineTo(p.x + ox, p.y + oy) : ctx.moveTo(p.x + ox, p.y + oy); }); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,225,255,.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#b5562a'; ctx.lineWidth = 6; ctx.setLineDash([2, 14]); ctx.beginPath(); nodes.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < 18; i++) lotus(ctx, hrand(i) * W, hrand(i + 50) * H, 1.4, i % 2 ? '#f27aa0' : '#f6c13a');
  nodes.forEach((p, i) => {
    const L = LEVELS[i], locked = i > open, r = 34;
    ui.push({ id: 'lv' + i, x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 + 40 });
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 6, 0, 7); ctx.fillStyle = i === sel ? GOLD : '#7a2a1a'; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fillStyle = locked ? '#8a7a6a' : L.mode === 'seek' ? '#3f6fc4' : '#d8264f'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INKC; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, r - 3, 0, 7); ctx.clip(); if (!locked) drawPerson(ctx, L.mode === 'seek' ? 'krishna' : 'radha', p.x, p.y + 62, t, { scale: 0.95, noShadow: true }); ctx.restore();
    if (locked) { ctx.strokeStyle = CREAM; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y - 6, 9, Math.PI, 0); ctx.stroke(); ctx.fillStyle = CREAM; ctx.fillRect(p.x - 12, p.y - 6, 24, 18); }
    txt(`${i + 1}. ${L.name}`, p.x, p.y + r + 18, 15, locked ? '#6a5a4a' : '#3a1a0a', 'center', '800', SERIF, 'rgba(255,246,222,.9)');
    for (let s = 0; s < 3; s++) starShape(p.x - 22 + s * 22, p.y - r - 14, 8, (prog.stars[i] || 0) > s);
  });
  vignette(0.25); paperOverlay();
  glass(14, 14, Math.min(W - 28, 520), 56, 16);
  txt('Vrindavan: pick a place', 32, 42, 22, GOLD, 'left', '800', SERIF);
  const L = LEVELS[sel], bw = Math.min(360, W - 40);
  glass((W - bw) / 2, H - 150, bw, 132, 18, 0.8);
  txt(`${sel + 1}. ${L.name}`, W / 2, H - 126, 20, GOLD, 'center', '800', SERIF);
  txt(L.mode === 'seek' ? `Seek as Krishna · ${L.sub}` : `Hide as Radha · ${L.sub}`, W / 2, H - 100, 14, DIM, 'center', '600');
  button('go', (W - 200) / 2, H - 82, 200, 52, sel > open ? 'Locked' : 'Chalo (Go)', sel <= open, { disabled: sel > open });
  button('back', 14, H - 66, 90, 48, 'Back', false, { size: 18 });
}

// ---- Results ------------------------------------------------------------------------------------------
function drawResults(S) {
  const R = S.result, bw = Math.min(460, W - 40), bh = 300, x = (W - bw) / 2, y = (H - bh) / 2;
  ctx.fillStyle = 'rgba(20,10,20,.5)'; ctx.fillRect(0, 0, W, H);
  glass(x, y, bw, bh, 22, 0.84);
  txt(R.title, W / 2, y + 44, Math.min(26, bw * 0.06), R.win ? GOLD : '#ffb0a0', 'center', '800', SERIF);
  for (let s = 0; s < 3; s++) starShape(W / 2 - 50 + s * 50, y + 100, 20, R.stars > s);
  txt(R.line, W / 2, y + 150, 15, CREAM, 'center', '600');
  const next = R.win && S.lv.i < LEVELS.length - 1;
  if (R.win && S.lv.i === LEVELS.length - 1) txt('You have played all of Vrindavan!', W / 2, y + 180, 15, LIME, 'center', '700');
  const b2 = (bw - 60) / 2;
  button(next ? 'next' : 'retry', x + 20, y + bh - 84, b2, 58, next ? 'Aage (Next)' : 'Phir se (Retry)', true, { size: 19 });
  button('map', x + 40 + b2, y + bh - 84, b2, 58, 'Map', false, { size: 19 });
  if (next) button('retry', x + 20, y + bh - 132, bw - 40, 38, 'Play again for more stars', false, { size: 15 });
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
