// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is running and leaping through an Indian village, bopping monkeys and gliding on a kite, fun across eight short levels?
// Date: 2026-12-15
// Drawing: the scrolling world in parallax, the HUD and touch buttons, the title, the map of
// places, pause, results and the figures sheet.
'use strict';

const SAVE = makeSave('chhalaang.v1', () => LEVELS.length);
let touchMode = new URLSearchParams(location.search).get('touch') === '1' || matchMedia('(pointer: coarse)').matches;

// The view: the 15-row course always fits the height; upright screens show sky above and room for thumbs below.
function view() {
  const k = Math.min(H / (ROWS * T), W / (13 * T)), extra = H - ROWS * T * k, below = Math.min(extra, 250);
  return { k, w: W / k, h: H / k, oy: extra - below };
}

function drawWorld(S) {
  const v = view(), k = v.k, L = S.L, cx = S.cam.x, sh = S.shake > 0 && !RM ? (hrand(S.t * 600 | 0) - 0.5) * 10 * S.shake : 0;
  ctx.fillStyle = skyGrad(ctx, L.sky, 0, H); ctx.fillRect(0, 0, W, H);
  // the sun or the moon, with stars at night
  if (L.sky === 'night') { ctx.fillStyle = 'rgba(255,255,240,.8)'; for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.3 + 0.5 * hrand(i * 7); ctx.fillRect(hrand(i) * W, hrand(i * 3) * H * 0.5, 2, 2); } ctx.globalAlpha = 1; ctx.fillStyle = '#f6ecd0'; ctx.beginPath(); ctx.arc(W * 0.78, v.oy + 110 * k, 34 * k, 0, 7); ctx.fill(); }
  else { const sy = L.sky === 'dusk' ? 330 : L.sky === 'gold' ? 200 : 120, sc = L.sky === 'dusk' ? '#ffb070' : '#fff2c0'; const gr = ctx.createRadialGradient(W * 0.8, v.oy + sy * k, 0, W * 0.8, v.oy + sy * k, 140 * k); gr.addColorStop(0, sc); gr.addColorStop(0.3, rgba(L.sky === 'dusk' ? '#ffb070' : '#fff2c0', 0.5)); gr.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.fillStyle = sc; ctx.beginPath(); ctx.arc(W * 0.8, v.oy + sy * k, 40 * k, 0, 7); ctx.fill(); }
  ctx.save(); ctx.translate(sh, v.oy); ctx.scale(k, k);
  // parallax backdrops
  const far = farLayer(L.sky), mid = midLayer(L.theme, L.sky);
  const haze = SKY[L.sky][2];
  for (const [lay, par, sc, base, hz] of [[far, 0.12, 1, 610, 0.3], [mid, 0.35, 0.78, 600, 0.22]]) {
    const lw = lay.w * sc, lh = lay.h * sc, y = base - lh;
    let x0 = -((cx * par) % lw); if (x0 > 0) x0 -= lw;
    for (let x = x0; x < v.w; x += lw) ctx.drawImage(lay.c, x, y, lw, lh);
    const hg = ctx.createLinearGradient(0, y, 0, base); hg.addColorStop(0, rgba(haze, 0)); hg.addColorStop(0.45, rgba(haze, hz)); hg.addColorStop(1, rgba(haze, hz)); ctx.fillStyle = hg; ctx.fillRect(0, y, v.w, lh + 300); // air between the layers
  }
  const pit = ctx.createLinearGradient(0, 590, 0, 760); pit.addColorStop(0, rgba(THEME[L.theme].dark, 0.85)); pit.addColorStop(1, '#1a0e0a'); // a dark ravine under the course
  ctx.fillStyle = pit; ctx.fillRect(0, 590, v.w, v.h);
  ctx.translate(-Math.round(cx * k) / k, 0);
  drawTiles(S, v, cx);
  // things in the world, back to front
  const vis = e => e.x > cx - 400 && e.x < cx + v.w + 400;
  for (const e of S.ents) if (vis(e) && (e.kind === 'palm')) drawPalm(ctx, e.x, e.y);
  for (const e of S.ents) if (vis(e)) {
    if (e.kind === 'bush') drawBush(ctx, e.x, e.y, (e.x / T) | 0);
    else if (e.kind === 'diya') drawDiya(ctx, e.x, e.y, S.t, e.lit);
    else if (e.kind === 'gate') drawGate(ctx, e.x, e.y, S.phase === 'win' ? S.phaseT : S.t, S.phase === 'win');
    else if (e.kind === 'handi') drawHandi(ctx, e.x, e.y, S.t + e.x, e.holds);
    else if (e.kind === 'laddoo') drawLaddoo(ctx, e.x, e.y + Math.sin(S.t * 3 + e.x) * 2);
    else if (e.kind === 'fruit') { const sx = e.st === 'shake' ? Math.sin(S.t * 60) * 2 : 0; drawCoconut(ctx, e.x + sx, e.y + 18); }
  }
  for (const m of S.movers) if (m.px > cx - 300 && m.px < cx + v.w + 100) drawMover(ctx, m, S.t);
  for (const e of S.ents) if (vis(e)) {
    if (e.kind === 'drop') { const y = e.y - 12; if (e.what === 'laddoo') drawLaddoo(ctx, e.x, y); else if (e.what === 'kite') drawKite(ctx, e.x, y - 6, 0.8, Math.sin(S.t * 4) * 0.2); else if (e.what === 'gulel') { drawGulel(ctx, e.x, y + 4, 1.4); } else drawJalebi(ctx, e.x, y, 1.2); }
    else if (e.kind === 'pebble') { ctx.beginPath(); ctx.arc(e.x, e.y, 5, 0, 7); fillInk(ctx, '#9a9080', 1.6); }
    else if (BODY[e.kind]) drawCreature(S, e, k);
  }
  drawPlayer(S, k);
  for (const q of S.parts) { const a = 1 - q.t / q.life; ctx.globalAlpha = a; ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, q.kind === 'puff' ? q.r * (1 + q.t * 2) : q.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const q of S.pops) { ctx.globalAlpha = Math.min(1, 2 - q.t * 1.8); txt(q.s, q.x, q.y, 18, q.c, 'center', '800', SANS); }
  ctx.globalAlpha = 1;
  ctx.restore();
  // night: the fair's darkness, lighter around Chhotu
  if (L.sky === 'night' || L.sky === 'dusk') {
    const px = (S.p.x - cx) * k, py = v.oy + (S.p.y - 40) * k, gr = ctx.createRadialGradient(px, py, 60 * k, px, py, 520 * k);
    gr.addColorStop(0, 'rgba(10,8,30,0)'); gr.addColorStop(1, L.sky === 'night' ? 'rgba(10,8,30,.5)' : 'rgba(40,10,40,.22)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  }
  motesDraw(ctx, W, H);
}

function drawTiles(S, v, cx) {
  const L = S.L, c0 = Math.max(0, Math.floor(cx / T) - 1), c1 = Math.min(S.cols - 1, Math.ceil((cx + v.w) / T) + 1), rmax = Math.ceil((v.h - v.oy / v.k) / T);
  for (let c = c0; c <= c1; c++) {
    for (let r = 0; r < Math.max(ROWS, rmax); r++) {
      const ch = r < ROWS ? S.grid[r][c] : S.grid[ROWS - 1][c] === '#' ? '#' : ' ', x = c * T, y = r * T, vv = (hrand(c * 31 + r * 7) * 3) | 0;
      if (ch === '#') { const top = r === 0 || (r < ROWS ? S.grid[r - 1][c] !== '#' : false); const s = tileStamp(L.theme, top ? 'top' : 'fill', L.theme === 'roof' ? ((c / 5) | 0) % 4 * 3 + vv % 3 : vv); ctx.drawImage(s.c, x, y, T + 0.5, T + 0.5); if (top && L.theme !== 'roof' && L.theme !== 'fort' && L.theme !== 'ghat' && L.theme !== 'mela') { ctx.strokeStyle = THEME[L.theme].top; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const gx = x + 8 + i * 15; ctx.beginPath(); ctx.moveTo(gx, y + 1); ctx.lineTo(gx - 3, y - 7); ctx.moveTo(gx, y + 1); ctx.lineTo(gx + 3, y - 6); ctx.stroke(); } } }
      else if (ch === 'C') { const s = tileStamp(L.theme, 'crate', 0); ctx.drawImage(s.c, x, y, T, T); }
      else if (ch === '=') { const s = tileStamp(L.theme, 'plank', 0); ctx.drawImage(s.c, x, y, T + 0.5, T); }
      else if (ch === '^') { const s = tileStamp(L.theme, 'thorn', 0); ctx.drawImage(s.c, x, y, T, T); }
      else if (ch === '~') { const top = r === 0 || S.grid[r - 1][c] !== '~'; ctx.fillStyle = '#2e6e8e'; ctx.fillRect(x, y + (top ? 10 : 0), T + 0.5, T + (top ? -10 : 0)); if (top) { ctx.fillStyle = '#7ab8d0'; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(x + 12 + i * 24, y + 12 + Math.sin(S.t * 3 + c + i) * 2, 10, 2, 0, 0, 7); ctx.fill(); } } }
    }
  }
}

function drawCreature(S, e, k) {
  const snap = e.kind === 'crab' && (e.ph % tune.crab_cycle) / tune.crab_cycle < tune.crab_snap;
  const draw = g => {
    if (e.st === 'out') { g.rotate(e.rot || 0); g.scale(1, -1); g.translate(0, 20); }
    if (e.kind === 'monkey') drawMonkey(g, e.ph, e.face, e.st);
    else if (e.kind === 'crow') drawCrow(g, e.ph, e.face);
    else if (e.kind === 'goat') { if (e.dazed && e.st === 'rest') g.rotate(Math.sin(S.t * 20) * 0.05); drawGoat(g, e.ph, e.face, e.st); }
    else if (e.kind === 'crab') drawCrab(g, e.ph, e.face, snap);
  };
  if (e.st === 'flat') { ctx.save(); ctx.translate(e.x, e.y); ctx.scale(1.2, 0.35); draw(ctx); ctx.restore(); return; }
  painted(ctx, 1 + (S.ents.indexOf(e) % 6), k * fit.r, e.x, e.y + (e.st === 'out' ? -20 : 0), 80, 80, draw);
  if (e.kind === 'goat' && e.st === 'warn') txt('!', e.x, e.y - 62, 26, '#ffd23a', 'center', '900');
}
function drawPlayer(S, k) {
  const p = S.p;
  if (p.inv > 0 && S.phase === 'play' && Math.floor(p.inv * 12) % 2 === 0) return; // flicker while safe
  const pose = S.phase === 'dead' ? 'dead' : S.phase === 'win' ? (S.phaseT > 1.2 ? 'jump' : 'run') : p.inv > tune.hurt_time - 0.35 ? 'hurt' : p.glide ? 'glide' : !p.on ? (p.vy < 0 ? 'jump' : 'fall') : Math.abs(p.vx) > 20 ? 'run' : 'idle';
  if (p.power === 'kite' && S.phase !== 'dead') { // the kite flies behind on its string, big while gliding
    const gx = p.glide ? p.x + p.face * 8 : p.x - p.face * 40, gy = p.glide ? p.y - 120 : p.y - 92 + Math.sin(S.t * 3) * 6;
    ctx.strokeStyle = 'rgba(40,20,10,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x + p.face * 8, p.y - 62); ctx.quadraticCurveTo((p.x + gx) / 2 - p.face * 10, gy + 30, gx, gy + 18); ctx.stroke();
    drawKite(ctx, gx, gy, p.glide ? 1.6 : 0.8, Math.sin(S.t * 5) * 0.15);
  }
  painted(ctx, 0, k * fit.r, p.x, p.y, 90, 110, g => drawChhotu(g, { t: p.anim, pose, face: p.face, speed: Math.abs(p.vx), power: p.power, squash: p.squash, shoot: p.shootT > tune.pebble_gap - 0.12 }));
}

// ---- The HUD and touch buttons -------------------------------------------------------------------------------------------
function drawHUD(S) {
  const pad = 14, portrait = H > W;
  glass(pad, pad, portrait ? W - pad * 2 - 70 : 380, 66, 16);
  txt(`${S.lv.i + 1}. ${S.L.name}`, pad + 16, pad + 20, 19, GOLD, 'left', '800', SERIF);
  for (let i = 0; i < tune.hearts; i++) drawHeart(ctx, pad + 26 + i * 26, pad + 46, 9, i < S.p.hearts);
  const lx = pad + 34 + tune.hearts * 26;
  drawLaddoo(ctx, lx, pad + 46, 0.8); txt(`${S.laddoos}/${S.total}`, lx + 14, pad + 47, 16, CREAM, 'left', '800');
  txt(`lives ${S.lives}`, lx + 86, pad + 47, 15, DIM, 'left', '700');
  if (S.p.power) { const px = (portrait ? W - pad * 2 - 70 : 380) + pad - 34; if (S.p.power === 'kite') drawKite(ctx, px, pad + 30, 0.7); else drawGulel(ctx, px, pad + 36, 1.6); }
  button('pause', W - pad - 56, pad, 56, 50, 'II', false, { size: 20 });
  // the first level teaches by doing
  if (S.lv.i === 0 && S.phase === 'play') {
    const p = S.p, tip = p.x < 9 * T ? (touchMode ? 'Hold the arrows to run, tap Jump to leap' : 'Arrows to run, Space to jump (Shift runs faster)') : p.x < 30 * T ? 'Jump onto the monkeys to bop them!' : '';
    const handi = S.ents.find(e => e.kind === 'handi' && Math.abs(e.x - p.x) < 260);
    const t2 = handi ? 'Jump up into the dahi handi to break it!' : tip;
    if (t2) { ctx.font = `700 17px ${SANS}`; const w = ctx.measureText(t2).width + 36; glass(W / 2 - w / 2, pad + (portrait ? 84 : 76), w, 38, 14, 0.6); txt(t2, W / 2, pad + (portrait ? 103 : 95), 17, CREAM); }
  }
  if (touchMode) drawTouch();
}
function drawTouch() {
  const b = Math.min(96, W * 0.13), y = H - b - 20;
  for (const [id, x] of [['left', 20], ['right', 30 + b]]) { button(id, x, y, b, b, '', false, { a: 0.4 }); ui[ui.length - 1].hold = true; arrowGlyph(x + b / 2, y + b / 2, id === 'left' ? -1 : 1, vhold.has(id)); }
  button('down', 40 + b * 2, y + b * 0.35, b * 0.6, b * 0.65, '', false, { a: 0.3 }); ui[ui.length - 1].hold = true; arrowGlyph(40 + b * 2.3, y + b * 0.68, 0, vhold.has('down'));
  button('jump', W - b - 20, y, b, b, 'Jump', false, { a: 0.4, size: 18 }); ui[ui.length - 1].hold = true;
  if (state.p.power === 'gulel') { button('act', W - b * 2 - 30, y + b * 0.2, b * 0.8, b * 0.8, 'Shoot', false, { a: 0.4, size: 15 }); }
}
function arrowGlyph(x, y, dir, on) { // drawn, not a font symbol
  ctx.save(); ctx.translate(x, y); if (dir === 0) ctx.rotate(Math.PI / 2); else if (dir < 0) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.moveTo(-10, -16); ctx.lineTo(14, 0); ctx.lineTo(-10, 16); ctx.closePath(); ctx.fillStyle = on ? GOLD : CREAM; ctx.fill(); ctx.restore();
}

// ---- Title: Chhotu leaping across a painted village lane -------------------------------------------------------------
let motesFor = '';
function paintCloud(g, w, h) { // a soft cumulus: puffs inked as one outline, warm shade along the belly
  const puffs = [[0.2, 0.68, 0.24], [0.36, 0.5, 0.36], [0.56, 0.42, 0.4], [0.74, 0.58, 0.3], [0.86, 0.72, 0.18], [0.5, 0.72, 0.24]];
  const path = () => { g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x * w + r * h, y * h); g.arc(x * w, y * h, r * h, 0, 7); } };
  path(); g.strokeStyle = rgba(INKC, 0.4); g.lineWidth = 3.2; g.stroke();
  path(); g.fillStyle = '#fff4e0'; g.fill();
  g.save(); path(); g.clip(); const b = g.createLinearGradient(0, h * 0.45, 0, h); b.addColorStop(0, 'rgba(240,170,120,0)'); b.addColorStop(1, 'rgba(232,150,110,.55)'); g.fillStyle = b; g.fillRect(0, 0, w, h); g.restore();
}
function paintBank(g, w, h) { // the lane's bank, tileable left to right: grass, a dirt lane, then earth
  const e = g.createLinearGradient(0, 0, 0, h); e.addColorStop(0, '#b0743e'); e.addColorStop(1, '#6a3e22'); g.fillStyle = e; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d9a866'; g.fillRect(0, 22, w, 34); g.fillStyle = 'rgba(120,70,30,.25)'; for (let i = 0; i < 6; i++) g.fillRect(0, 26 + i * 5 + hrand(i) * 2, w, 1);
  g.strokeStyle = rgba(INKC, 0.5); g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 56); g.lineTo(w, 56); g.stroke();
  g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 16) g.lineTo(x, 22 + Math.sin(x / w * Math.PI * 8) * 3); g.lineTo(w, 0); g.closePath(); g.fillStyle = '#6aa84f'; g.fill();
  g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, 22 + Math.sin(x / w * Math.PI * 8) * 3); ink(g, 1.6);
  for (let i = 0; i < 40; i++) { // tufts and marigolds along the verge
    const x = 10 + hrand(i * 7 + 1) * (w - 20), y = 8 + hrand(i * 7 + 2) * 12;
    g.strokeStyle = shade('#4f8a3a', hrand(i) * 0.2 - 0.1); g.lineWidth = 1.6; g.beginPath(); for (const d of [-4, 0, 4]) { g.moveTo(x, y + 6); g.lineTo(x + d, y - 4); } g.stroke();
    if (i % 5 === 0) { g.beginPath(); g.arc(x, y - 4, 3.2, 0, 7); fillInk(g, i % 10 ? '#f6a21a' : '#e8336a', 1); }
  }
  for (let s = 0; s < 3; s++) { const y0 = 90 + s * (h - 90) / 3 + hrand(s + 70) * 20; g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= w; x += 32) g.lineTo(x, y0 + Math.sin(x / w * Math.PI * 4 + s) * 6); g.strokeStyle = 'rgba(60,30,14,.35)'; g.lineWidth = 2; g.stroke(); }
  for (let i = 0; i < 9; i++) { const x = 30 + hrand(i * 11 + 200) * (w - 60), y = 90 + hrand(i * 11 + 201) * (h - 110), r = 9 + hrand(i * 11 + 202) * 12; g.beginPath(); g.ellipse(x, y, r * 1.4, r, hrand(i) - 0.5, 0, 7); fillInk(g, shade('#9a7a5a', hrand(i + 9) * 0.2 - 0.1), 1.4); g.beginPath(); g.ellipse(x - r * 0.4, y - r * 0.35, r * 0.5, r * 0.22, -0.3, 0, 7); g.fillStyle = 'rgba(255,240,210,.35)'; g.fill(); }
  for (let i = 0; i < 5; i++) { const x = 40 + hrand(i * 13 + 300) * (w - 80); g.beginPath(); g.moveTo(x, 58); g.quadraticCurveTo(x + 14, 80, x + 4 + hrand(i) * 20, 96 + hrand(i + 1) * 30); g.strokeStyle = 'rgba(70,40,20,.5)'; g.lineWidth = 1.4; g.stroke(); }
  for (let i = 0; i < 70; i++) { const x = 6 + hrand(i * 5 + 40) * (w - 12), y = 64 + hrand(i * 5 + 41) * (h - 70), r = 1.5 + hrand(i * 5 + 42) * 3.5; g.beginPath(); g.ellipse(x, y, r * 1.3, r, 0, 0, 7); g.fillStyle = shade('#8a5a32', hrand(i) * 0.4 - 0.2); g.fill(); }
  for (let i = 0; i < 14; i++) { const x = 8 + hrand(i * 3 + 90) * (w - 16), y = 30 + hrand(i * 3 + 91) * 22; g.beginPath(); g.ellipse(x, y, 4, 2.5, 0, 0, 7); fillInk(g, '#c49460', 0.8); }
  g.globalCompositeOperation = 'source-atop'; washBlooms(g, w, h, 8, ['#e8a04a', '#5a2a1a', '#fff0c8'], 23, 0.1, 0.3);
  g.globalAlpha = 0.3; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function drawTitle(t) {
  ctx.fillStyle = skyGrad(ctx, 'gold', 0, H); ctx.fillRect(0, 0, W, H);
  if (motesFor !== 'title') { motesReset(['petal', 'leaf', 'bird', 'petal', 'mote'], 18); motesFor = 'title'; }
  const k = Math.max(W / 1600, H / 720) * 0.9, gy = H * 0.72, portrait = H > W;
  // the sun low in the sky, slow rays turning, then clouds drifting across
  const sx = W * (portrait ? 0.74 : 0.2), sy = H * (portrait ? 0.38 : 0.34), sr = 54 * Math.min(k, 1) * (portrait ? 0.7 : 1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(sx, sy); ctx.rotate(t * 0.03);
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); const gr = ctx.createLinearGradient(0, 0, sr * 6, 0); gr.addColorStop(0, 'rgba(255,230,160,.18)'); gr.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sr * 6, -sr * 0.5); ctx.lineTo(sr * 6, sr * 0.5); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  const glow = ctx.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 3); glow.addColorStop(0, 'rgba(255,236,170,.55)'); glow.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = glow; ctx.fillRect(sx - sr * 3, sy - sr * 3, sr * 6, sr * 6);
  const disc = ctx.createRadialGradient(sx - sr * 0.3, sy - sr * 0.3, sr * 0.1, sx, sy, sr); disc.addColorStop(0, '#fff6c8'); disc.addColorStop(0.7, '#ffcf5a'); disc.addColorStop(1, '#f6a530');
  ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fillStyle = disc; ctx.fill(); ctx.strokeStyle = rgba(INKC, 0.45); ctx.lineWidth = 2; ctx.stroke();
  const cl = stamp('tcloud', 260, 110, paintCloud, 0);
  for (const [i, y, s, v] of [[0, 0.1, 1, 9], [1, 0.26, 0.7, 6], [2, 0.16, 0.85, 7.5]]) { const cw = cl.w * s * k * 1.2, span = W + cw * 2, x = ((i * 0.37 * span + t * v * k) % span) - cw; ctx.globalAlpha = 0.9; ctx.drawImage(cl.c, x, H * y, cw, cl.h * s * k * 1.2); }
  ctx.globalAlpha = 1;
  const far = farLayer('gold'), mid = midLayer('village', 'gold');
  ctx.drawImage(far.c, -((t * 6) % (far.w * k)), gy - 330 * k, far.w * k, far.h * k); ctx.drawImage(far.c, far.w * k - ((t * 6) % (far.w * k)), gy - 330 * k, far.w * k, far.h * k);
  ctx.drawImage(mid.c, -((t * 14) % (mid.w * k)), gy - mid.h * k, mid.w * k, mid.h * k); ctx.drawImage(mid.c, mid.w * k - ((t * 14) % (mid.w * k)), gy - mid.h * k, mid.w * k, mid.h * k);
  // the lane, scrolling under the runners
  const bh = Math.ceil(H - gy + 20), bank = stamp('tbank:' + bh, 640, bh, paintBank, 0), bw = 640, off = (t * 120) % bw;
  for (let x = -off; x < W; x += bw) ctx.drawImage(bank.c, Math.floor(x), gy - 6, bw + 1, bh);
  // Chhotu leaps with his kite, a monkey chasing below; both painted as in play
  const jx = W * (portrait ? 0.66 : 0.7), hop = Math.abs(Math.sin(t * 1.8)), jy = gy - 40 - hop * 50, sc = 1.8, mx = W * (portrait ? 0.3 : 0.42);
  for (const [x, r] of [[jx, 26 * (1 - hop * 0.45)], [mx, 30]]) { ctx.fillStyle = 'rgba(60,30,10,.25)'; ctx.beginPath(); ctx.ellipse(x, gy + 8, r * sc, 5 * sc, 0, 0, 7); ctx.fill(); }
  ctx.save(); ctx.translate(mx, gy + 4); ctx.scale(sc, sc); painted(ctx, 1, sc * fit.r, 0, 0, 110, 90, g => drawMonkey(g, t, 1, 'walk')); ctx.restore();
  ctx.save(); ctx.translate(jx, jy); ctx.scale(sc, sc);
  painted(ctx, 0, sc * fit.r, 0, 0, 230, 250, g => { drawKite(g, -40, -100, 1.2, Math.sin(t * 3) * 0.15); g.strokeStyle = 'rgba(40,20,10,.7)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(6, -60); g.quadraticCurveTo(-20, -60, -40, -82); g.stroke(); drawChhotu(g, { t, pose: 'glide', face: 1 }); });
  ctx.restore();
  motesDraw(ctx, W, H);
  ctx.drawImage(washLayer('title', Math.round(W), Math.round(H), ['#f6b84a', '#e8336a', '#6aa84f'], 5, 0.05), 0, 0, W, H);
  paperOverlay(false);
  const ty = portrait ? H * 0.16 : H * 0.2, gwid = Math.min(W - 40, portrait ? 480 : 620);
  glass(W / 2 - gwid / 2, ty - 74, gwid, portrait ? 160 : 170, 24, 0.42);
  txt('Chhalaang', W / 2, ty, portrait ? 84 : 96, GOLD, 'center', '800', SERIF, 'rgba(60,20,10,.7)');
  txt("Chhotu's big leap across the village", W / 2, ty + (portrait ? 62 : 70), 22, CREAM, 'center', '700', SANS, 'rgba(60,20,10,.6)');
  const by = portrait ? H * 0.82 : H * 0.8;
  button('play', W / 2 - 120, by, 240, 64, 'Play', true, { size: 28 });
  const tip = touchMode ? 'Arrows run · Jump leaps · bop creatures on the head' : 'Arrows / A D run · Space jump · Shift runs faster · X shoots · P pause · M mute';
  ctx.font = `600 16px ${SANS}`; const tw = Math.min(W - 20, ctx.measureText(tip).width + 30); glass(W / 2 - tw / 2, by + 75, tw, 34, 12, 0.6);
  txt(tip, W / 2, by + 92, 16, CREAM, 'center', '600', SANS, 'rgba(40,20,10,.65)');
}
function mapNodes() {
  const portrait = H > W, n = LEVELS.length;
  return LEVELS.map((L, i) => portrait ? { x: W / 2 + Math.sin(i * 1.3) * W * 0.28, y: 170 + i * (H - 330) / (n - 1) } : { x: 110 + i * (W - 220) / (n - 1), y: H * 0.5 + Math.sin(i * 1.4) * 120 });
}
// ---- The map: a hand-painted map of Chhotu's countryside, painted once per screen size ----------------------------
function segDist(px, py, a, b) { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l)); return Math.hypot(px - a.x - u * dx, py - a.y - u * dy); }
function paintMap(g, w, h) {
  const N = mapNodes(), portrait = h > w;
  const free = (x, y, pad) => { // keep the painting clear of the stops, the road, the heading and the panel
    if (y < 96 || x < 8 || x > w - 8 || y > h - 8) return false;
    if (Math.abs(x - w / 2) < 236 && y > h - 128) return false;
    for (const p of N) if (Math.hypot(x - p.x, y - p.y) < 74 + pad) return false;
    for (let i = 1; i < N.length; i++) if (segDist(x, y, N[i - 1], N[i]) < 22 + pad) return false;
    return true;
  };
  g.fillStyle = '#f0dcb0'; g.fillRect(0, 0, w, h);
  washBlooms(g, w, h, 10, ['#9cc46a', '#e8c24a', '#d8a868', '#7ab0b8'], 17, 0.09, 0.3);
  // fields: mustard and green patches with furrows
  for (let i = 0, made = 0; i < 160 && made < (portrait ? 12 : 16); i++) {
    const x = hrand(i * 7 + 3) * w, y = hrand(i * 7 + 4) * h, fw = 60 + hrand(i * 7 + 5) * 70, fh = 34 + hrand(i * 7 + 6) * 30, rot = (hrand(i * 7 + 7) - 0.5) * 0.5;
    if (!free(x, y, Math.max(fw, fh) * 0.55)) continue; made++;
    const c = ['#e8c24a', '#9cc46a', '#b8cf6a', '#d9b26a'][made % 4];
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.rect(-fw / 2, -fh / 2, fw, fh); g.fillStyle = rgba(c, 0.7); g.fill(); g.strokeStyle = rgba(INKC, 0.35); g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = rgba(shade(c, -0.3), 0.5); g.lineWidth = 1; for (let f = -fh / 2 + 6; f < fh / 2; f += 6) { g.beginPath(); g.moveTo(-fw / 2 + 3, f); g.lineTo(fw / 2 - 3, f); g.stroke(); }
    g.restore();
  }
  // the river, winding past Ganga Ghat
  const G = N[3], rv = portrait ? [[-20, G.y - 150], [G.x - 90, G.y - 60], [G.x + 90, G.y + 40], [w + 20, G.y + 140]] : [[G.x + 70, -20], [G.x + 110, G.y - 80], [G.x - 10, G.y + 140], [G.x + 30, h + 20]];
  const river = () => { g.beginPath(); g.moveTo(rv[0][0], rv[0][1]); g.bezierCurveTo(rv[1][0], rv[1][1], rv[2][0], rv[2][1], rv[3][0], rv[3][1]); };
  river(); g.strokeStyle = rgba(INKC, 0.6); g.lineWidth = 30; g.stroke(); river(); g.strokeStyle = '#7fb2c4'; g.lineWidth = 26; g.stroke(); river(); g.strokeStyle = 'rgba(230,248,250,.45)'; g.lineWidth = 6; g.setLineDash([18, 22]); g.stroke(); g.setLineDash([]);
  // hills behind Pahadi Raasta
  const P = N[5];
  for (const [dx, s, c] of [[-70, 0.8, '#b08a7a'], [40, 1, '#9a7a72'], [-10, 1.2, '#a8867a']]) {
    const bx = P.x + dx, by = P.y - 58, hw = 52 * s, hh = 54 * s; if (by - hh < 92) continue;
    g.beginPath(); g.moveTo(bx - hw, by); g.quadraticCurveTo(bx - hw * 0.3, by - hh * 1.1, bx, by - hh); g.quadraticCurveTo(bx + hw * 0.4, by - hh * 1.05, bx + hw, by); g.closePath(); fillInk(g, c, 1.6);
    g.beginPath(); g.moveTo(bx - hw * 0.25, by - hh * 0.85); g.lineTo(bx, by - hh); g.lineTo(bx + hw * 0.2, by - hh * 0.88); g.strokeStyle = 'rgba(255,246,230,.7)'; g.lineWidth = 3; g.stroke();
  }
  // the road between the stops: a dirt track with footprints
  const road = () => { g.beginPath(); N.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); };
  g.lineJoin = 'round'; road(); g.strokeStyle = rgba(INKC, 0.55); g.lineWidth = 17; g.stroke(); road(); g.strokeStyle = '#dcb47a'; g.lineWidth = 13; g.stroke();
  road(); g.strokeStyle = 'rgba(110,70,40,.55)'; g.lineWidth = 3; g.setLineDash([4, 12]); g.stroke(); g.setLineDash([]);
  // trees and huts dotted over the land
  for (let i = 0, made = 0; i < 400 && made < (portrait ? 34 : 46); i++) {
    const x = hrand(i * 5 + 501) * w, y = hrand(i * 5 + 502) * h; if (!free(x, y, 12)) continue; made++;
    if (made % 6 === 0) { g.beginPath(); g.rect(x - 9, y - 10, 18, 12); fillInk(g, '#e8d6b8', 1.2); g.beginPath(); g.moveTo(x - 12, y - 9); g.lineTo(x, y - 20); g.lineTo(x + 12, y - 9); g.closePath(); fillInk(g, '#c8a050', 1.2); continue; }
    g.fillStyle = 'rgba(60,40,20,.2)'; g.beginPath(); g.ellipse(x + 3, y + 2, 9, 3, 0, 0, 7); g.fill();
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y - 8); g.stroke();
    const r = 8 + hrand(i) * 4; g.beginPath(); g.arc(x - r * 0.4, y - 10, r * 0.75, 0, 7); g.arc(x + r * 0.4, y - 11, r * 0.75, 0, 7); g.arc(x, y - 15, r * 0.8, 0, 7); fillInk(g, shade('#6aa84f', hrand(i + 3) * 0.24 - 0.12), 1.1);
  }
  // a compass rose in a free corner
  const cx = portrait ? w - 56 : 64, cy = portrait ? 132 : h - 70;
  g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.fillStyle = 'rgba(255,246,224,.6)'; g.fill(); ink(g, 1.4);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 - Math.PI / 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26); g.lineTo(cx + Math.cos(a + 0.5) * 7, cy + Math.sin(a + 0.5) * 7); g.lineTo(cx + Math.cos(a - 0.5) * 7, cy + Math.sin(a - 0.5) * 7); g.closePath(); fillInk(g, i === 0 ? '#c84a2a' : '#c8a050', 1); }
  g.fillStyle = INKC; g.font = `800 12px ${SERIF}`; g.textAlign = 'center'; g.fillText('N', cx, cy - 33);
  // burnt paper edge and grain
  const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.max(w, h) * 0.72); v.addColorStop(0, 'rgba(120,70,30,0)'); v.addColorStop(1, 'rgba(110,60,24,.45)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,50,20,.5)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 12) g.lineTo(x, 4 + hrand(x) * 3); for (let y = 0; y <= h; y += 12) g.lineTo(w - 4 - hrand(y + 9) * 3, y); for (let x = w; x >= 0; x -= 12) g.lineTo(x, h - 4 - hrand(x + 5) * 3); for (let y = h; y >= 0; y -= 12) g.lineTo(4 + hrand(y + 7) * 3, y); g.closePath(); g.stroke();
  g.globalAlpha = 0.3; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
}
function drawMap(t, sel) {
  const Wr = Math.round(W), Hr = Math.round(H), portrait = H > W;
  ctx.drawImage(stamp('cmap:' + Wr + 'x' + Hr, Wr, Hr, paintMap, 0).c, 0, 0, W, H);
  if (motesFor !== 'map') { motesReset(['petal', 'bird', 'leaf', 'bird'], 12); motesFor = 'map'; }
  const N = mapNodes(), sv = SAVE.load(), un = SAVE.unlocked();
  const hx = portrait ? 116 : W / 2 - 250, hw = portrait ? W - 132 : 500;
  glass(hx, 22, hw, portrait ? 44 : 62, 16, 0.45);
  txt('Where will Chhotu leap today?', hx + hw / 2, portrait ? 44 : 56, portrait ? Math.min(20, hw / 15) : 32, GOLD, 'center', '800', SERIF, 'rgba(60,20,10,.7)');
  N.forEach((p, i) => {
    const L = LEVELS[i], open = i <= un, r = 38;
    ui.push({ id: 'lv' + i, x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 });
    if (i === sel) { const gl = ctx.createRadialGradient(p.x, p.y, r * 0.8, p.x, p.y, r * 1.8 + Math.sin(t * 4) * 4); gl.addColorStop(0, 'rgba(255,214,107,.7)'); gl.addColorStop(1, 'rgba(255,214,107,0)'); ctx.fillStyle = gl; ctx.fillRect(p.x - r * 2, p.y - r * 2, r * 4, r * 4); }
    // a miniature of the place: its sky, its backdrop, its ground
    const mid = midLayer(L.theme, L.sky), s = tileStamp(L.theme, 'top', 1), dw = r * 2.6, dh = dw * mid.h / 520;
    ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.clip(); ctx.fillStyle = skyGrad(ctx, L.sky, p.y - r, r * 2); ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    ctx.drawImage(mid.c, (hrand(i * 3) * (mid.w - 520)) * mid.c.width / mid.w, 0, 520 * mid.c.width / mid.w, mid.c.height, p.x - dw / 2, p.y + r * 0.42 - dh, dw, dh);
    ctx.drawImage(s.c, p.x - r, p.y + r * 0.38, r * 2, r); ctx.restore();
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 3, 0, 7); ctx.strokeStyle = INKC; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = i === sel ? GOLD : '#c8a050'; ctx.lineWidth = 5; ctx.stroke();
    if (!open) { ctx.fillStyle = 'rgba(40,20,20,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); txt('locked', p.x, p.y, 13, DIM); }
    else txt(String(i + 1), p.x, p.y - 10, 26, '#fff', 'center', '800', SERIF, 'rgba(40,20,10,.8)');
    for (let k = 0; k < 3; k++) starShape(p.x - 18 + k * 18, p.y + r + 16, 8, (sv.stars[i] || 0) > k);
    ctx.font = `800 14px ${SANS}`; const lw = ctx.measureText(L.name).width + 18; rrect(p.x - lw / 2, p.y - r - 32, lw, 22, 8); ctx.fillStyle = 'rgba(255,246,224,.9)'; ctx.fill(); ctx.strokeStyle = rgba(INKC, 0.5); ctx.lineWidth = 1.2; ctx.stroke();
    txt(L.name, p.x, p.y - r - 21, 14, '#3a2010', 'center', '800', SANS);
  });
  // Chhotu waits by the chosen stop, bouncing on his toes
  const sp = N[sel], hop = Math.abs(Math.sin(t * 4)) * 6, cs = 0.62;
  ctx.fillStyle = 'rgba(60,30,10,.25)'; ctx.beginPath(); ctx.ellipse(sp.x + 60, sp.y + 34, 14, 4, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(sp.x + 60, sp.y + 32 - hop); ctx.scale(cs, cs); painted(ctx, 0, cs * fit.r, 0, 0, 90, 110, g => drawChhotu(g, { t, pose: hop > 3 ? 'jump' : 'idle', face: -1 })); ctx.restore();
  motesDraw(ctx, W, H);
  paperOverlay(false);
  const L = LEVELS[sel], open = sel <= un;
  glass(W / 2 - 220, H - 112, 440, 96, 18);
  txt(`${sel + 1}. ${L.name}`, W / 2, H - 92, 22, GOLD, 'center', '800', SERIF); txt(L.sub, W / 2, H - 68, 15, DIM, 'center', '600');
  button('go', W / 2 - 80, H - 54, 160, 34, open ? 'Leap in' : 'Locked', open, { size: 17, disabled: !open });
  button('back', 16, 16, 90, 40, 'Back', false, { size: 16 });
  if (!portrait) { ctx.font = `700 14px ${SANS}`; const tw = ctx.measureText('Arrows pick a place, Enter plays').width + 24; glass(W - 16 - tw, H - 44, tw, 30, 10, 0.55); txt('Arrows pick a place, Enter plays', W - 28, H - 29, 14, CREAM, 'right', '700'); }
}

function drawPaused() {
  ctx.fillStyle = 'rgba(20,10,20,.5)'; ctx.fillRect(0, 0, W, H);
  glass(W / 2 - 170, H / 2 - 150, 340, 300, 22);
  txt('Paused', W / 2, H / 2 - 108, 38, GOLD, 'center', '800', SERIF);
  button('resume', W / 2 - 120, H / 2 - 60, 240, 54, 'Resume', true);
  button('retry', W / 2 - 120, H / 2 + 6, 240, 48, 'Restart level', false, { size: 18 });
  button('map', W / 2 - 120, H / 2 + 66, 240, 48, 'Map', false, { size: 18 });
}
function drawResults(S) {
  const R = S.result;
  ctx.fillStyle = 'rgba(20,10,20,.45)'; ctx.fillRect(0, 0, W, H);
  glass(W / 2 - 220, H / 2 - 190, 440, 380, 24);
  txt(R.win ? 'Shabaash!' : 'Phir se!', W / 2, H / 2 - 142, 44, GOLD, 'center', '800', SERIF);
  txt(R.win ? `Chhotu rang the bell at ${S.L.name}` : 'Out of lives: try the place again', W / 2, H / 2 - 98, 17, CREAM, 'center', '600');
  if (R.win) for (let k = 0; k < 3; k++) starShape(W / 2 - 56 + k * 56, H / 2 - 44, 22, R.stars > k);
  txt(`Laddoos ${R.laddoos} of ${R.total}   ·   time ${Math.floor(R.time / 60)}:${String(Math.floor(R.time % 60)).padStart(2, '0')}`, W / 2, H / 2 + 8, 17, CREAM, 'center', '700');
  if (R.win) txt(`stars: finish · ${Math.round(tune.star_laddoos * 100)}% laddoos · no lives lost`, W / 2, H / 2 + 36, 13, DIM, 'center', '600');
  const last = S.lv.i >= LEVELS.length - 1;
  if (R.win && !last) button('next', W / 2 - 130, H / 2 + 62, 260, 54, 'Next place', true);
  else button('retry', W / 2 - 130, H / 2 + 62, 260, 54, R.win ? 'Play again' : 'Try again', true);
  button(R.win && !last ? 'retry' : 'map', W / 2 - 130, H / 2 + 124, 125, 44, R.win && !last ? 'Again' : 'Map', false, { size: 17 });
  button(R.win && !last ? 'map' : 'back', W / 2 + 5, H / 2 + 124, 125, 44, R.win && !last ? 'Map' : 'Title', false, { size: 17 });
  if (R.win && last) txt('Every place leapt! Chhotu is the village champion.', W / 2, H / 2 - 4 - 40 + 140 + 70 + 18, 15, GOLD, 'center', '700');
}

// ---- The figures sheet: every figure with its name ---------------------------------------------------------------------
function drawFigures(t) {
  ctx.fillStyle = '#e8d2a8'; ctx.fillRect(0, 0, W, H);
  const items = [
    ['Chhotu', g => drawChhotu(g, { t, pose: 'idle', face: 1 })], ['Chhotu running', g => drawChhotu(g, { t, pose: 'run', face: 1, speed: 300 })],
    ['gliding (patang)', g => { drawKite(g, -22, -92, 0.8); drawChhotu(g, { t, pose: 'glide', face: 1 }); }], ['with the gulel', g => drawChhotu(g, { t, pose: 'idle', face: 1, power: 'gulel', shoot: true })],
    ['bandar (monkey)', g => drawMonkey(g, t, -1, 'walk')], ['kauwa (crow)', g => drawCrow(g, t, -1)], ['bakri (goat)', g => drawGoat(g, t, -1, 'walk')], ['bakri charging', g => drawGoat(g, t, -1, 'charge')],
    ['kekda (crab)', g => drawCrab(g, t, 1, false)], ['kekda snapping', g => drawCrab(g, t, 1, true)], ['falling coconut', g => drawCoconut(g, 0, -14)], ['dahi handi', g => drawHandi(g, 0, -60, t, 'kite', 30)],
    ['laddoo', g => drawLaddoo(g, 0, -14, 1.4)], ['jalebi (+1 heart)', g => drawJalebi(g, 0, -16, 1.5)], ['patang (kite)', g => drawKite(g, 0, -30, 1.2)], ['gulel', g => drawGulel(g, 0, -10, 2)],
    ['diya checkpoint', g => drawDiya(g, 0, 0, t, true)], ['temple bell gate', g => { g.scale(0.32, 0.32); drawGate(g, 0, 0, t, false); }],
  ];
  const cols = W > H ? 6 : 3, cw = W / cols, rows = Math.ceil(items.length / cols), rh = (H - 60) / rows;
  txt('Chhalaang: every figure', W / 2, 30, 24, '#3a2010', 'center', '800', SERIF, 'rgba(255,246,224,.8)');
  items.forEach(([name, fn], i) => {
    const x = (i % cols + 0.5) * cw, y = 60 + Math.floor(i / cols) * rh + rh * 0.78, sc = Math.min(1.5, rh / 110);
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); fn(ctx); ctx.restore();
    txt(name, x, y + 16, 14, '#3a2010', 'center', '700', SANS, 'rgba(255,246,224,.8)');
  });
}
