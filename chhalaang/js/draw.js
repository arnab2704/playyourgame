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

// ---- Title ---------------------------------------------------------------------------------------------------
function drawTitle(t) {
  ctx.fillStyle = skyGrad(ctx, 'gold', 0, H); ctx.fillRect(0, 0, W, H);
  const far = farLayer('gold'), mid = midLayer('village', 'gold'), k = Math.max(W / 1600, H / 720) * 0.9, gy = H * 0.72;
  ctx.drawImage(far.c, -((t * 6) % (far.w * k)), gy - 330 * k, far.w * k, far.h * k); ctx.drawImage(far.c, far.w * k - ((t * 6) % (far.w * k)), gy - 330 * k, far.w * k, far.h * k);
  ctx.drawImage(mid.c, -((t * 14) % (mid.w * k)), gy - mid.h * k, mid.w * k, mid.h * k); ctx.drawImage(mid.c, mid.w * k - ((t * 14) % (mid.w * k)), gy - mid.h * k, mid.w * k, mid.h * k);
  const ts = tileStamp('village', 'top', 1), fs = tileStamp('village', 'fill', 2), tk = 1.2 * T;
  for (let x = -((t * 120) % tk); x < W; x += tk) { ctx.drawImage(ts.c, x, gy, tk, tk); for (let y = gy + tk; y < H; y += tk) ctx.drawImage(fs.c, x, y, tk, tk); }
  // Chhotu leaps with his kite, a monkey chasing below
  const jx = W * 0.7, jy = gy - 40 - Math.abs(Math.sin(t * 1.8)) * 50;
  ctx.save(); ctx.translate(jx, jy); ctx.scale(1.8, 1.8); drawKite(ctx, -40, -100, 1.2, Math.sin(t * 3) * 0.15); ctx.strokeStyle = 'rgba(40,20,10,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(6, -60); ctx.quadraticCurveTo(-20, -60, -40, -82); ctx.stroke(); drawChhotu(ctx, { t, pose: 'glide', face: 1 }); ctx.restore();
  ctx.save(); ctx.translate(W * 0.42, gy); ctx.scale(1.8, 1.8); drawMonkey(ctx, t, 1, 'walk'); ctx.restore();
  ctx.drawImage(washLayer('title', Math.round(W), Math.round(H), ['#f6b84a', '#e8336a', '#6aa84f'], 5, 0.11), 0, 0, W, H);
  const portrait = H > W, ty = portrait ? H * 0.16 : H * 0.2;
  txt('Chhalaang', W / 2, ty, portrait ? 84 : 96, GOLD, 'center', '800', SERIF, 'rgba(60,20,10,.7)');
  txt("Chhotu's big leap across the village", W / 2, ty + (portrait ? 62 : 70), 22, CREAM, 'center', '700', SANS, 'rgba(60,20,10,.6)');
  button('play', W / 2 - 120, portrait ? H * 0.82 : H * 0.8, 240, 64, 'Play', true, { size: 28 });
  const tip = touchMode ? 'Arrows run · Jump leaps · bop creatures on the head' : 'Arrows / A D run · Space jump · Shift runs faster · X shoots · P pause · M mute';
  txt(tip, W / 2, (portrait ? H * 0.82 : H * 0.8) + 92, 16, CREAM, 'center', '600', SANS, 'rgba(40,20,10,.65)');
}

// ---- The map of places ---------------------------------------------------------------------------------------------
function mapNodes() {
  const portrait = H > W, n = LEVELS.length;
  return LEVELS.map((L, i) => portrait ? { x: W / 2 + Math.sin(i * 1.3) * W * 0.28, y: 170 + i * (H - 330) / (n - 1) } : { x: 110 + i * (W - 220) / (n - 1), y: H * 0.5 + Math.sin(i * 1.4) * 120 });
}
function drawMap(t, sel) {
  ctx.fillStyle = '#e8d2a8'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(washLayer('map', Math.round(W), Math.round(H), ['#c8925a', '#6aa84f', '#3a7a9a', '#fff6e0'], 9, 0.22), 0, 0, W, H);
  const N = mapNodes(), sv = SAVE.load(), un = SAVE.unlocked();
  ctx.setLineDash([10, 10]); ctx.strokeStyle = 'rgba(90,50,30,.6)'; ctx.lineWidth = 4; ctx.beginPath(); N.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]);
  txt('Where will Chhotu leap today?', W / 2, 56, 34, GOLD, 'center', '800', SERIF, 'rgba(60,20,10,.7)');
  N.forEach((p, i) => {
    const L = LEVELS[i], open = i <= un, r = 38;
    ui.push({ id: 'lv' + i, x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 });
    ctx.beginPath(); ctx.arc(p.x, p.y, r + (i === sel ? 6 + Math.sin(t * 4) * 2 : 0), 0, 7); ctx.fillStyle = i === sel ? 'rgba(255,214,107,.5)' : 'rgba(0,0,0,0)'; ctx.fill();
    const s = tileStamp(L.theme, 'top', 1);
    ctx.save(); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.clip(); ctx.fillStyle = skyGrad(ctx, L.sky, p.y - r, r * 2); ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2); ctx.drawImage(s.c, p.x - r, p.y + 4, r * 2, r); ctx.restore();
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.strokeStyle = INKC; ctx.lineWidth = 3; ctx.stroke();
    if (!open) { ctx.fillStyle = 'rgba(40,20,20,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); txt('locked', p.x, p.y, 13, DIM); }
    else txt(String(i + 1), p.x, p.y - 8, 26, '#fff', 'center', '800', SERIF);
    for (let k = 0; k < 3; k++) starShape(p.x - 18 + k * 18, p.y + r + 14, 8, (sv.stars[i] || 0) > k);
    txt(L.name, p.x, p.y - r - 16, 15, '#3a2010', 'center', '800', SANS, 'rgba(255,246,224,.8)');
  });
  const L = LEVELS[sel], open = sel <= un, portrait = H > W;
  glass(W / 2 - 220, H - 112, 440, 96, 18);
  txt(`${sel + 1}. ${L.name}`, W / 2, H - 92, 22, GOLD, 'center', '800', SERIF); txt(L.sub, W / 2, H - 68, 15, DIM, 'center', '600');
  button('go', W / 2 - 80, H - 54, 160, 34, open ? 'Leap in' : 'Locked', open, { size: 17, disabled: !open });
  button('back', 16, 16, 90, 40, 'Back', false, { size: 16 });
  if (!portrait) txt('Arrows pick a place, Enter plays', W - 20, H - 20, 14, '#5a3a1a', 'right', '700', SANS, 'rgba(255,246,224,.7)');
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
