// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is a rooftop kite fight (pech), pulling and letting out string to cut rivals' kites, fun round after round without end?
// Date: 2026-12-15
// Drawing: the sky and the city, strings and kites, the pech meter, the HUD, touch buttons and the menus.
'use strict';
let motesFor = '';
const TIPS = [
  'Hold Space (or Pull) to khencho: the kite darts where its nose points',
  'Left and Right turn the nose. Let go to give dheel: the string pays out',
  'Cross a rival\'s string to start a pech. Keep your string moving one way',
  'The kite above cuts harder. Cut one and touch it as it falls to loot it',
];

// ---- The backdrop: sky, sun or moon, clouds, the far city and the near roofs -----------------------------------
function drawSky(R, t) {
  const T = TODS[R.tod], lay = layout();
  ctx.fillStyle = skyGrad(ctx, R.tod, lay.roofY); ctx.fillRect(0, 0, W, H);
  const sx = W * T.sun[0], sy = lay.roofY * T.sun[1];
  if (T.night) {
    for (let i = 0; i < 90; i++) { const a = 0.35 + 0.35 * Math.sin(t * 1.5 + i); ctx.fillStyle = `rgba(255,250,230,${a})`; ctx.fillRect(hrand(i * 3) * W, hrand(i * 3 + 1) * lay.roofY * 0.7, 2, 2); }
    const gl = ctx.createRadialGradient(sx, sy, 10, sx, sy, 110); gl.addColorStop(0, 'rgba(240,240,220,.35)'); gl.addColorStop(1, 'rgba(240,240,220,0)'); ctx.fillStyle = gl; ctx.fillRect(sx - 110, sy - 110, 220, 220);
    ctx.beginPath(); ctx.arc(sx, sy, 30, 0, 7); ctx.fillStyle = '#f4f0d8'; ctx.fill(); ctx.strokeStyle = rgba(INKC, 0.4); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(sx + 11, sy - 6, 26, 0, 7); ctx.fillStyle = TODS.raat.sky[0]; ctx.fill();
  } else {
    const r = R.tod === 'dopahar' ? 34 : 46, gl = ctx.createRadialGradient(sx, sy, r * 0.6, sx, sy, r * 3.2); gl.addColorStop(0, 'rgba(255,240,190,.6)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = gl; ctx.fillRect(sx - r * 3.2, sy - r * 3.2, r * 6.4, r * 6.4);
    const disc = ctx.createRadialGradient(sx - r * 0.3, sy - r * 0.3, 2, sx, sy, r); disc.addColorStop(0, '#fff8d0'); disc.addColorStop(1, R.tod === 'sandhya' ? '#f08050' : '#ffc850');
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fillStyle = disc; ctx.fill(); ctx.strokeStyle = rgba(INKC, 0.35); ctx.lineWidth = 1.5; ctx.stroke();
    const cl = stamp('cloud', 240, 100, paintCloud, 0);
    for (const [i, y, s, v] of [[0, 0.12, 1, 8], [1, 0.3, 0.7, 5], [2, 0.2, 0.85, 6.5]]) { const cw = cl.w * s, span = W + cw * 2, x = ((i * 0.41 * span + t * v) % span) - cw; ctx.globalAlpha = T.lit < 0 ? 0.6 : 0.9; ctx.drawImage(cl.c, x, lay.roofY * y, cw, cl.h * s); }
    ctx.globalAlpha = 1;
  }
}
function drawCity(R) {
  const lay = layout(), fh = 200, far = farCity(R.place.id, R.tod, Math.round(W), fh);
  ctx.drawImage(far.c, 0, lay.roofY - fh + 30, W, fh);
  const hz = ctx.createLinearGradient(0, lay.roofY - 140, 0, lay.roofY + 30); hz.addColorStop(0, rgba(TODS[R.tod].haze, 0)); hz.addColorStop(1, rgba(TODS[R.tod].haze, 0.55)); ctx.fillStyle = hz; ctx.fillRect(0, lay.roofY - 140, W, 170);
  const near = nearRoofs(R.place.id, R.tod, Math.round(W), Math.round(H - lay.roofY + 60), 60);
  ctx.drawImage(near.c, 0, lay.roofY - 60, W, H - lay.roofY + 60);
}

// ---- Strings ----------------------------------------------------------------------------------------------
function drawString(pts, c, w, glow) {
  ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
  if (glow) { ctx.strokeStyle = 'rgba(255,240,200,.35)'; ctx.lineWidth = w + 2.5; ctx.stroke(); }
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
}

// ---- The world --------------------------------------------------------------------------------------------
function drawWorld(S, still) { // still: the results card is up, so your flyers stand beside it instead
  const R = S.R, t = S.t, lay = S.lay, night = !!TODS[R.tod].night;
  drawSky(R, t); drawCity(R);
  if (motesFor !== 'play') { motesFor = 'play'; }
  // rival flyers on their roofs, and their strings
  for (const e of S.rivals) {
    if (e.anchor.on) { ctx.save(); ctx.translate(e.anchor.x, e.anchor.y + 20); ctx.scale(1.2, 1.2); drawRivalFlyer(ctx, t + e.id, night ? shade(e.anchor.c, -0.3) : e.anchor.c); ctx.restore(); }
    drawString(linePts(e.anchor.x, e.anchor.y, e.x, e.y, e.L), night ? 'rgba(230,220,255,.55)' : 'rgba(40,30,50,.6)', 1.3);
  }
  // your string
  const p = S.p;
  if (p.state === 'fly' && !still) drawString(linePts(S.anchor.x, S.anchor.y, p.x, p.y, p.L), night ? '#ff8ab0' : '#d0205a', 1.7, true);
  // falling cut kites with a loose end of string
  for (const k of S.loose) {
    ctx.globalAlpha = k.landed ? Math.max(0, 1 - (k.t - 3) / 2) : 1;
    ctx.strokeStyle = 'rgba(60,40,40,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(k.x, k.y + 20); ctx.quadraticCurveTo(k.x - 30 + Math.sin(k.t * 2) * 20, k.y + 70, k.x - 50, k.y + 120); ctx.stroke();
    drawKite(ctx, k.x, k.y, k.nose, k.st, k.t, 0.9);
    if (k.loot && !k.landed) { ctx.strokeStyle = `rgba(184,240,160,${0.4 + 0.3 * Math.sin(t * 8)})`; ctx.lineWidth = 2; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(k.x, k.y, tune.loot_radius, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    ctx.globalAlpha = 1;
  }
  // rival kites
  for (const e of S.rivals) drawKite(ctx, e.x, e.y, e.nose, e.st, t + e.id, 0.95, night);
  // your kite, glowing a little so it is easy to find
  if (p.state === 'fly' && !still) {
    const gl = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 54); gl.addColorStop(0, 'rgba(255,240,180,.35)'); gl.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = gl; ctx.fillRect(p.x - 54, p.y - 54, 108, 108);
    ctx.globalAlpha = p.grace > 0 ? 0.55 + 0.45 * Math.sin(t * 20) : 1; drawKite(ctx, p.x, p.y, p.nose, 0, t, 1.05, night); ctx.globalAlpha = 1;
  }
  // pigeons
  for (const b of S.pigeons) { ctx.save(); ctx.translate(b.x, b.y); drawPigeon(ctx, b.ph, Math.sign(b.vx)); ctx.restore(); }
  // Pappu and Munni on your roof
  if (!still) {
  const hx = S.anchor.x - lay.ax + 18, pull = p.state === 'fly' && p.mode === 'pull';
  ctx.fillStyle = 'rgba(30,15,10,.25)'; ctx.beginPath(); ctx.ellipse(lay.ax - 4, lay.roofY + 2, 56, 7, 0, 0, 7); ctx.fill();
  painted(ctx, 6, fit.r * 1.15, lay.ax - 48, lay.roofY + 2, 60, 80, g => { g.scale(1.15 / 1.15, 1); drawMunni(g, t, p.state === 'fly' ? -p.L * 0.05 : 0); });
  ctx.save(); ctx.translate(lay.ax - 14, lay.roofY + 2); ctx.scale(1.15, 1.15);
  painted(ctx, 7, fit.r * 1.15, 0, 0, 80, 110, g => drawPappu(g, t, pull, hx * 0.9 + 4, -72 - (pull ? 6 : 0)));
  ctx.restore();
  }
  // a pennant on your roof shows the wind
  const w = windAt(S, lay.roofY * 0.5), px = lay.ax + 70, py = lay.roofY - 4;
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 70); ctx.stroke();
  const fl = Math.min(1, w / 120), fw = 22 + fl * 22;
  ctx.beginPath(); ctx.moveTo(px, py - 70); ctx.quadraticCurveTo(px + fw * 0.5, py - 66 + Math.sin(t * 8) * 4 * (1.2 - fl), px + fw, py - 62 + (1 - fl) * 10); ctx.lineTo(px, py - 54); ctx.closePath(); fillInk(ctx, '#ff7a2a', 1.4);
  // the pech: sparks, and a meter where the strings cross
  for (const f of S.fx) { ctx.globalAlpha = 1 - f.t / f.life; ctx.fillStyle = f.c; if (f.paper) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.t * 9); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); } else { ctx.beginPath(); ctx.arc(f.x, f.y, 2, 0, 7); ctx.fill(); } }
  ctx.globalAlpha = 1;
  for (const e of S.rivals) if (e.pech) drawPechMeter(e, t);
  for (const s of S.shouts) { const a = Math.min(1, (1.6 - s.t) * 2), sz = s.s === 'Vo.. Kaatta!' ? 40 : 24; ctx.globalAlpha = a; txt(s.s, s.x, s.y - s.t * 30, sz * (s.t < 0.15 ? 0.6 + s.t / 0.15 * 0.4 : 1), s.c, 'center', '800', SERIF, 'rgba(40,10,10,.8)'); ctx.globalAlpha = 1; }
  motesDraw(ctx, W, H);
}
function drawPechMeter(e, t) {
  const x = Math.max(80, Math.min(W - 80, e.px)), y = Math.max(70, e.py - 44), bw = 130, bh = 14, v = Math.max(-1, Math.min(1, e.cut));
  rrect(x - bw / 2 - 4, y - bh / 2 - 4, bw + 8, bh + 8, 9); ctx.fillStyle = 'rgba(28,16,26,.72)'; ctx.fill();
  rrect(x - bw / 2, y - bh / 2, bw, bh, 7); ctx.fillStyle = '#5a3a8a'; ctx.fill();
  ctx.save(); rrect(x - bw / 2, y - bh / 2, bw, bh, 7); ctx.clip(); ctx.fillStyle = '#e8336a'; ctx.fillRect(x - bw / 2, y - bh / 2, bw / 2 + v * bw / 2, bh); ctx.restore();
  ctx.fillStyle = '#fff6d0'; ctx.fillRect(x + v * bw / 2 - 2, y - bh / 2 - 3, 4, bh + 6);
  drawKite(ctx, x - bw / 2 - 16, y, 0, 0, t, 0.4); drawKite(ctx, x + bw / 2 + 16, y, 0, e.st, t, 0.4);
  const winning = (e.mine || 0) >= (e.theirs || 0);
  txt('PECH', x, y - 20, 14, winning ? GOLD : '#ffb0a0', 'center', '800', SANS);
}

// ---- HUD --------------------------------------------------------------------------------------------------
function kiteIcon(x, y, on, s = 0.42) { ctx.globalAlpha = on ? 1 : 0.28; drawKite(ctx, x, y, 0, 0, 0, s); ctx.globalAlpha = 1; }
function drawHUD(S) {
  const R = S.R, portrait = H > W, bw = portrait ? 330 : 380, behind = S.p.state === 'fly' && S.p.x < bw + 40 && S.p.y < 150;
  ctx.globalAlpha = behind ? 0.35 : 1;
  glass(14, 14, bw, 84, 16, 0.6);
  txt(`${R.n}. ${R.name}`, 30, 36, 20, GOLD, 'left', '800', SERIF);
  txt(R.sub, 30, 58, 13, DIM, 'left', '600');
  for (let i = 0; i < tune.kites; i++) kiteIcon(38 + i * 26, 80, i < S.kites);
  txt(`cut ${S.cuts}/${R.target}`, 40 + tune.kites * 26 + 10, 80, 16, CREAM, 'left', '800');
  txt(`loot ${S.loot}`, bw - 10, 80, 15, '#b8f0a0', 'right', '800');
  // the firki: how much string is out
  const p = S.p, fx = 14, fy = 106, fw = bw, frac = p.state === 'fly' ? p.L / tune.line_max : 0;
  glass(fx, fy, fw, 22, 11, 0.5); rrect(fx + 6, fy + 6, (fw - 12) * frac, 10, 5); ctx.fillStyle = frac > 0.92 ? '#ff8a6a' : '#e8336a'; ctx.fill();
  txt(p.state === 'fly' ? (p.mode === 'pull' ? 'khencho' : 'dheel') : '', fx + fw - 12, fy + 11, 12, CREAM, 'right', '800');
  ctx.globalAlpha = 1;
  button('pause', W - 66, 14, 52, 46, '', false, { a: 0.55 }); ctx.fillStyle = CREAM; ctx.fillRect(W - 47, 27, 5, 20); ctx.fillRect(W - 38, 27, 5, 20);
  if (S.tip >= 0 && S.phase === 'play') { const s = TIPS[S.tip]; ctx.font = `700 16px ${SANS}`; const tw = Math.min(W - 40, ctx.measureText(s).width + 32), ty = portrait ? 150 : 34; glass(W / 2 - tw / 2 + (portrait ? 0 : 60), ty, tw, 34, 14, 0.62); txt(s, W / 2 + (portrait ? 0 : 60), ty + 17, portrait ? 13 : 16, CREAM, 'center', '700'); }
  if (touchMode) drawTouch(S);
}
function turnGlyph(x, y, dir, on) { // a curved arrow, drawn
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.strokeStyle = on ? GOLD : CREAM; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 6, 16, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  const ax = Math.cos(Math.PI * 1.85) * 16, ay = 6 + Math.sin(Math.PI * 1.85) * 16; ctx.beginPath(); ctx.moveTo(ax + 7, ay - 2); ctx.lineTo(ax - 2, ay - 9); ctx.lineTo(ax - 3, ay + 5); ctx.closePath(); ctx.fillStyle = on ? GOLD : CREAM; ctx.fill(); ctx.restore();
}
function drawTouch(S) {
  const r = 46, y = H - 70, inp = inputs();
  for (const [id, x, dir] of [['left', 70, -1], ['right', 178, 1]]) {
    ui.push({ id, x: x - r - 6, y: y - r - 6, w: r * 2 + 12, h: r * 2 + 12, hold: true });
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = 'rgba(28,16,26,.5)'; ctx.fill(); ctx.strokeStyle = 'rgba(246,236,214,.35)'; ctx.lineWidth = 2; ctx.stroke();
    turnGlyph(x, y, dir, inp[id]);
  }
  const px = W - 100, pr = 66; ui.push({ id: 'pull', x: px - pr - 10, y: y - pr - 10 - 20, w: pr * 2 + 20, h: pr * 2 + 20, hold: true });
  ctx.beginPath(); ctx.arc(px, y - 20, pr, 0, 7); ctx.fillStyle = inp.pull ? 'rgba(232,51,106,.7)' : 'rgba(28,16,26,.55)'; ctx.fill(); ctx.strokeStyle = 'rgba(246,236,214,.4)'; ctx.lineWidth = 2; ctx.stroke();
  txt('Khencho', px, y - 28, 20, CREAM, 'center', '800'); txt('hold to pull', px, y - 6, 12, DIM, 'center', '600');
}

// ---- Title -----------------------------------------------------------------------------------------------
function drawTitle(t) {
  const R = roundInfo(2), lay = layout(), portrait = H > W;
  drawSky(R, t); drawCity(R);
  if (motesFor !== 'title') { motesReset(['petal', 'bird', 'mote', 'bird'], 14); motesFor = 'title'; }
  // a sky full of kites, two of them locked in a pech
  const kx = W * (portrait ? 0.55 : 0.6), ky = lay.roofY * (portrait ? 0.48 : 0.42);
  for (let i = 0; i < 9; i++) { const x = hrand(i * 5 + 3) * W, y = 60 + hrand(i * 5 + 4) * lay.roofY * 0.55 + Math.sin(t + i) * 10; if (Math.hypot(x - kx, y - ky) < 160) continue; const s = 0.4 + hrand(i) * 0.4; ctx.globalAlpha = 0.75; drawString([[x, y], [x + 60 + i * 20, lay.roofY + 20]], 'rgba(40,30,50,.35)', 1); drawKite(ctx, x, y, Math.sin(t * 1.3 + i) * 0.4, i + 1, t + i, s); ctx.globalAlpha = 1; }
  const a = [kx - 46 + Math.sin(t * 1.1) * 8, ky - 30 + Math.sin(t * 1.7) * 8], b = [kx + 50 + Math.sin(t * 1.3) * 8, ky + 10 + Math.cos(t * 1.4) * 8];
  const lx = layout().ax - 4, ly = lay.roofY - 80;
  drawString(linePts(lx, ly, a[0], a[1], Math.hypot(a[0] - lx, a[1] - ly) + 40), '#d0205a', 1.8, true);
  drawString(linePts(W * 0.92, lay.roofY - 20, b[0], b[1], Math.hypot(b[0] - W * 0.92, b[1] - lay.roofY) + 30), 'rgba(40,30,50,.7)', 1.5);
  drawKite(ctx, a[0], a[1], -0.3 + Math.sin(t * 2) * 0.2, 0, t, 1.5); drawKite(ctx, b[0], b[1], 0.4 + Math.sin(t * 2.2) * 0.2, 3, t + 1, 1.4);
  for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1; ctx.fillStyle = `rgba(255,230,140,${1 - ph})`; ctx.beginPath(); ctx.arc(kx + 6 + Math.cos(i * 2.1) * ph * 26, ky + 50 + Math.sin(i * 2.1) * ph * 20, 2.4, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(30,15,10,.25)'; ctx.beginPath(); ctx.ellipse(lay.ax - 4, lay.roofY + 2, 56, 7, 0, 0, 7); ctx.fill();
  painted(ctx, 6, fit.r, lay.ax - 48, lay.roofY + 2, 60, 80, g => drawMunni(g, t, t * 3));
  ctx.save(); ctx.translate(lay.ax - 14, lay.roofY + 2); ctx.scale(1.15, 1.15); painted(ctx, 7, fit.r * 1.15, 0, 0, 80, 110, g => drawPappu(g, t, Math.sin(t * 2) > 0, 22, -76)); ctx.restore();
  motesDraw(ctx, W, H);
  ctx.drawImage(washLayer('title', Math.round(W), Math.round(H), ['#f6b84a', '#e8336a', '#2f7ad0'], 5, 0.05), 0, 0, W, H);
  paperOverlay(false);
  const ty = portrait ? H * 0.13 : H * 0.17, gw = Math.min(W - 40, portrait ? 480 : 600);
  glass(W / 2 - gw / 2, ty - 70, gw, portrait ? 156 : 164, 24, 0.42);
  txt('Vo.. Kaatta!', W / 2, ty, portrait ? 84 : 96, GOLD, 'center', '800', SERIF, 'rgba(60,20,10,.7)');
  txt('Kite fights on the rooftops, round after round', W / 2, ty + (portrait ? 60 : 66), portrait ? 18 : 22, CREAM, 'center', '700', SANS, 'rgba(60,20,10,.6)');
  const by = portrait ? H * 0.62 : H * 0.6;
  button('play', W / 2 - 120, by, 240, 64, 'Udao!', true, { size: 28, sub: 'fly' });
  const tip = touchMode ? 'Turn buttons steer the nose · hold Khencho to pull · let go for dheel' : 'Left / Right turn the nose · hold Space to pull · let go for dheel · P pause · M mute';
  ctx.font = `600 15px ${SANS}`; const tw = Math.min(W - 20, ctx.measureText(tip).width + 30); glass(W / 2 - tw / 2, by + 76, tw, 32, 12, 0.6);
  txt(tip, W / 2, by + 92, portrait ? 13 : 15, CREAM, 'center', '600');
}

// ---- The round board: pick a round; there is always another -----------------------------------------------
// ---- Map: a painted card in kite bamboo, with a peek at the round's sky and a string of round kites ---------
let KMAP = null;
const KWIN = {};
function roundWindow(R, w, h, sr) { // the round's place and time of day, painted small
  const key = `${R.place.id}|${R.tod}|${w}|${h}|${sr}`; if (KWIN[key]) return KWIN[key];
  const c = mkCanvas(w * sr, h * sr), g = c.getContext('2d'), T = TODS[R.tod]; g.scale(sr, sr);
  g.fillStyle = skyGrad(g, R.tod, h); g.fillRect(0, 0, w, h);
  const sx = w * T.sun[0], sy = h * 0.32;
  if (T.night) {
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,250,230,${0.4 + hrand(i) * 0.4})`; g.fillRect(hrand(i * 3) * w, hrand(i * 3 + 1) * h * 0.6, 1.5, 1.5); }
    g.beginPath(); g.arc(sx, sy, 11, 0, 7); g.fillStyle = '#f4f0d8'; g.fill(); g.beginPath(); g.arc(sx + 4, sy - 2, 9.5, 0, 7); g.fillStyle = T.sky[0]; g.fill();
  } else {
    const gl = g.createRadialGradient(sx, sy, 6, sx, sy, 40); gl.addColorStop(0, 'rgba(255,240,190,.7)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gl; g.fillRect(sx - 40, sy - 40, 80, 80);
    g.beginPath(); g.arc(sx, sy, 11, 0, 7); g.fillStyle = R.tod === 'sandhya' ? '#f08050' : '#ffd060'; g.fill();
  }
  const far = farCity(R.place.id, R.tod, Math.round(w * 2), 200); g.drawImage(far.c, 0, h - 62, w, 62);
  washBlooms(g, w, h, 4, ['#f6d27a', '#e8336a'], 5, 0.08, 0.3);
  g.globalAlpha = 0.35; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  return (KWIN[key] = c);
}
function drawMap(t, sel) {
  const R = roundInfo(sel), lay = layout(), portrait = H > W, sv = SAVE.load(), un = SAVE.unlocked();
  drawSky(R, t * 0.5); drawCity(R);
  if (motesFor !== 'map') { motesReset(['bird', 'mote', 'petal'], 10); motesFor = 'map'; }
  motesDraw(ctx, W, H); paperOverlay(false);
  ctx.fillStyle = 'rgba(20,10,16,.22)'; ctx.fillRect(0, 0, W, H);
  txt('Which round today?', W / 2, 50, portrait ? 26 : 32, GOLD, 'center', '800', SERIF, 'rgba(60,20,10,.7)');
  const cw = Math.min(W - 40, 540), ch = 420;
  let x0, y0, figs = null; const fs = portrait ? 1.3 : 1.5;
  if (portrait) {
    x0 = W / 2 - cw / 2; y0 = Math.max(250, Math.min(H - ch - 70, H / 2 - ch / 2 + 120));
    if (y0 >= 280) figs = { x: W / 2, y: y0 - 8 };
  } else if (W >= cw + 330) {
    const gx = (W - (cw + 230)) / 2; x0 = gx + 230; y0 = Math.max(80, H / 2 - ch / 2 + 20);
    figs = { x: gx + 100, y: y0 + ch - 10 };
  } else { x0 = W / 2 - cw / 2; y0 = Math.max(80, H / 2 - ch / 2 + 20); }
  const cx = x0 + cw / 2, INKR = '#5a1e0c', halo = 'rgba(255,244,220,.7)';
  if (figs) drawResultFigures(figs.x, figs.y, fs, t, true, true);
  const sr = Math.min(2, fit.r || 1), key = `${cw}|${ch}|${sr}`;
  if (!KMAP || KMAP.key !== key) KMAP = { key, ...paintCard(cw, ch, true, sr) };
  ctx.drawImage(KMAP.c, x0 - KMAP.pad, y0 - KMAP.pad, cw + KMAP.pad * 2, ch + KMAP.pad * 2);
  txt(`Round ${R.n}`, cx, y0 + 52, 38, '#b0204a', 'center', '800', SERIF, halo);
  txt(`${R.name}  ·  ${R.sub}`, cx, y0 + 84, 16, INKR, 'center', '700', SANS, halo);
  // a window onto the round's sky, with its stars on a paper tag
  const wx = x0 + 30, wy = y0 + 100, ww = cw - 60, wh = 88;
  ctx.save(); rrect(wx, wy, ww, wh, 10); ctx.clip(); ctx.drawImage(roundWindow(R, ww, wh, sr), wx, wy, ww, wh);
  for (let i = 0; i < 3; i++) { const kx = wx + ww * (0.18 + i * 0.3) + Math.sin(t * 0.8 + i) * 8, ky = wy + 26 + Math.sin(t * 1.1 + i * 2) * 5; drawKite(ctx, kx, ky, Math.sin(t + i) * 0.3, (sel + i) % KSTYLES.length, t + i, 0.42); }
  ctx.restore(); rrect(wx, wy, ww, wh, 10); ctx.strokeStyle = INKC; ctx.lineWidth = 2; ctx.stroke();
  const tw = 104, tx = wx + ww - tw - 8, ty = wy + wh - 30; rrect(tx, ty, tw, 24, 8); ctx.fillStyle = 'rgba(252,239,207,.92)'; ctx.fill(); ctx.strokeStyle = rgba(INKC, 0.6); ctx.lineWidth = 1.2; ctx.stroke();
  for (let k = 0; k < 3; k++) starShape(tx + 22 + k * 30, ty + 12, 9, (sv.stars[sel] || 0) > k);
  // a string of round kites, the chosen one swinging in the middle
  const nk = cw < 460 ? 1 : 2, by = y0 + 212, bx0 = x0 + 84, bx1 = x0 + cw - 100, sp = (bx1 - bx0) / (nk * 2), sag = 18;
  const sy = x => by + sag * (1 - Math.pow((x - (bx0 + bx1) / 2) / ((bx1 - bx0) / 2), 2));
  ctx.strokeStyle = '#d0205a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(bx0 - 20, by - 4); ctx.quadraticCurveTo((bx0 + bx1) / 2, by + sag * 2, bx1 + 20, by - 4); ctx.stroke();
  for (let j = -nk; j <= nk; j++) {
    const i = sel + j; if (i < 0) continue;
    const x = bx0 + (j + nk) * sp, y = sy(x), me = j === 0, locked = i > un, s = me ? 0.82 : 0.56;
    ctx.save(); ctx.globalAlpha = locked ? 0.35 : me ? 1 : 0.85;
    ctx.strokeStyle = 'rgba(90,30,12,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 8); ctx.stroke();
    drawKite(ctx, x, y + 8 + 30 * s, me ? Math.sin(t * 1.6) * 0.18 : Math.sin(t + i) * 0.08, i % KSTYLES.length, t + i, s);
    ctx.restore();
    const got = sv.stars[i] || 0, nx = x + 26 * s + 13, ny = y + 8 + 30 * s, nr = me ? 12 : 10; // the round number on a paper tag
    ctx.globalAlpha = locked ? 0.5 : 1; ctx.beginPath(); ctx.arc(nx, ny, nr, 0, 7); ctx.fillStyle = me ? '#b0204a' : '#fcefcf'; ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 1.4; ctx.stroke();
    txt(`${i + 1}`, nx, ny + 1, me ? 14 : 12, me ? '#fff4dc' : INKR, 'center', '800', SANS, 'rgba(0,0,0,0)'); ctx.globalAlpha = 1;
    if (!locked && got > 0) for (let k = 0; k < got; k++) { ctx.fillStyle = '#e0a020'; ctx.beginPath(); ctx.arc(nx - (got - 1) * 4 + k * 8, ny + nr + 6, 2.6, 0, 7); ctx.fill(); }
  }
  // arrows to step through the rounds, painted on the paper
  for (const [id, x, dir, ok] of [['rprev', x0 + 30, -1, sel > 0], ['rnext', x0 + cw - 30, 1, sel < un]]) {
    const yy = by + 34; ui.push({ id, x: x - 26, y: yy - 26, w: 52, h: 52 }); ctx.globalAlpha = ok ? 1 : 0.3;
    ctx.beginPath(); ctx.arc(x, yy, 19, 0, 7); ctx.fillStyle = 'rgba(232,51,106,.85)'; ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + dir * 8, yy); ctx.lineTo(x - dir * 5, yy - 9); ctx.lineTo(x - dir * 5, yy + 9); ctx.closePath(); ctx.fillStyle = '#fff4dc'; ctx.fill(); ctx.globalAlpha = 1;
  }
  txt(`cut ${R.target} kites  ·  up to ${R.rivals} rival${R.rivals > 1 ? 's' : ''} at once  ·  wind ${Math.round(R.wind)}${R.pigeons ? '  ·  pigeons' : ''}`, cx, y0 + 312, portrait ? 13 : 14, INKR, 'center', '700', SANS, halo);
  txt(`best: round ${sv.best || 0}   ·   rounds won: ${sv.stars.filter(s => s > 0).length}`, cx, y0 + 332, 13, 'rgba(90,30,12,.75)', 'center', '600', SANS, 'rgba(0,0,0,0)');
  const open = sel <= un;
  button('go', cx - 120, y0 + 348, 240, 54, open ? 'Udao!' : 'Locked', open, { size: 26, disabled: !open });
  if (un > 0 && sel !== un) button('latest', cx - 120, y0 + ch + 14, 240, 44, `Go to round ${un + 1}`, false, { size: 17 });
  button('back', 16, 16, 90, 40, 'Back', false, { size: 16 });
  if (!portrait) { const s = 'Left / Right pick a round, Enter flies'; ctx.font = `700 14px ${SANS}`; const tw2 = ctx.measureText(s).width + 24; glass(W - 16 - tw2, H - 44, tw2, 30, 10, 0.55); txt(s, W - 28, H - 29, 14, CREAM, 'right', '700'); }
}

// ---- Pause and results --------------------------------------------------------------------------------------
function drawPaused() {
  ctx.fillStyle = 'rgba(20,10,20,.5)'; ctx.fillRect(0, 0, W, H);
  glass(W / 2 - 170, H / 2 - 150, 340, 300, 22);
  txt('Paused', W / 2, H / 2 - 108, 38, GOLD, 'center', '800', SERIF);
  button('resume', W / 2 - 120, H / 2 - 60, 240, 54, 'Resume', true);
  button('retry', W / 2 - 120, H / 2 + 6, 240, 48, 'Restart round', false, { size: 18 });
  button('map', W / 2 - 120, H / 2 + 66, 240, 48, 'Rounds', false, { size: 18 });
}
// ---- Results: a painted card framed in kite bamboo, with Pappu and Munni on their roof beside it ----------
let KCARD = null;
function bambooStick(g, x1, y1, x2, y2, salt) { // a split-bamboo kite stick with knotted nodes
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  g.lineCap = 'round';
  g.strokeStyle = INKC; g.lineWidth = 11; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  g.strokeStyle = '#b98a48'; g.lineWidth = 8; g.stroke();
  g.strokeStyle = 'rgba(240,206,140,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x1 - uy * 1.5, y1 + ux * 1.5); g.lineTo(x2 - uy * 1.5, y2 + ux * 1.5); g.stroke();
  for (let d = 40 + hrand(salt) * 30; d < L - 20; d += 70 + hrand(salt + d) * 40) { // the nodes
    const nx = x1 + ux * d, ny = y1 + uy * d;
    g.strokeStyle = '#7a5226'; g.lineWidth = 3; g.beginPath(); g.moveTo(nx - uy * 5, ny + ux * 5); g.lineTo(nx + uy * 5, ny - ux * 5); g.stroke();
  }
}
function paintCard(cw, ch, win, sr) {
  const pad = 16, c = mkCanvas((cw + pad * 2) * sr, (ch + pad * 2) * sr), g = c.getContext('2d');
  g.scale(sr, sr); g.translate(pad, pad); g.lineJoin = 'round';
  // the paper of a kite: warm on a win, dusk-grey on a loss
  g.save(); rrectG(g, 0, 0, cw, ch, 14); g.clip();
  const pg = g.createLinearGradient(0, 0, 0, ch); pg.addColorStop(0, win ? '#fcefcf' : '#ece0d4'); pg.addColorStop(1, win ? '#efcf98' : '#cdb8ae');
  g.fillStyle = pg; g.fillRect(0, 0, cw, ch);
  washBlooms(g, cw, ch, 9, win ? ['#f3a63a', '#e8336a', '#f6d27a'] : ['#8a6aa8', '#c89a8a', '#6a7aa0'], win ? 71 : 83, 0.12, 0.28);
  // a faint kite in the middle of the paper, the way thin paper shows its sticks
  g.globalAlpha = 0.09; g.strokeStyle = '#5a1e0c'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(cw / 2, 26); g.lineTo(cw - 60, ch * 0.45); g.lineTo(cw / 2, ch - 26); g.lineTo(60, ch * 0.45); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(cw / 2, 26); g.lineTo(cw / 2, ch - 26); g.stroke();
  g.beginPath(); g.moveTo(60, ch * 0.45); g.quadraticCurveTo(cw / 2, ch * 0.2, cw - 60, ch * 0.45); g.stroke();
  g.globalAlpha = 0.4; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, cw, ch);
  // edges darken where the wash dried
  const eg = g.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.72);
  eg.addColorStop(0, 'rgba(120,60,20,0)'); eg.addColorStop(1, win ? 'rgba(150,70,20,.28)' : 'rgba(60,30,70,.3)');
  g.globalAlpha = 1; g.fillStyle = eg; g.fillRect(0, 0, cw, ch);
  g.restore();
  rrectG(g, 0, 0, cw, ch, 14); g.strokeStyle = INKC; g.lineWidth = 2.5; g.stroke();
  // bamboo sticks along the edges, crossing at the corners
  const o = 3;
  bambooStick(g, -10, o, cw + 10, o, 11); bambooStick(g, -10, ch - o, cw + 10, ch - o, 23);
  bambooStick(g, o, -10, o, ch + 10, 37); bambooStick(g, cw - o, -10, cw - o, ch + 10, 41);
  // red manja lashed round each corner
  for (const [x, y] of [[o, o], [cw - o, o], [o, ch - o], [cw - o, ch - o]]) {
    for (let i = -2; i <= 2; i++) {
      g.strokeStyle = i % 2 ? '#e8336a' : '#b0204a'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x - 8 + i * 2.5, y - 8 - i * 2.5); g.lineTo(x + 8 + i * 2.5, y + 8 - i * 2.5); g.stroke();
      g.beginPath(); g.moveTo(x + 8 + i * 2.5, y - 8 + i * 2.5); g.lineTo(x - 8 + i * 2.5, y + 8 + i * 2.5); g.stroke();
    }
    g.fillStyle = '#b0204a'; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill();
  }
  return { c, pad };
}
function rrectG(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawResults(S) {
  const R = S.result, a = R.anim || 0, win = R.win, portrait = H > W, S2 = S.R;
  ctx.fillStyle = win ? 'rgba(30,12,20,.42)' : 'rgba(16,10,36,.62)'; ctx.fillRect(0, 0, W, H);
  const cw = Math.min(460, W - 28), ch = 400;
  // where the card and the figures go: figures on the left in landscape, above the card in portrait
  let x0, y0, figs = null, fs = portrait ? 1.3 : 1.5;
  if (portrait) {
    x0 = W / 2 - cw / 2; y0 = Math.min(H - ch - 24, Math.max(300, H / 2 - ch / 2 + 120));
    if (y0 > 250) figs = { x: W / 2, y: y0 - 8 };
  } else if (W >= cw + 330) {
    const gx = (W - (cw + 230)) / 2; x0 = gx + 230; y0 = H / 2 - ch / 2 + 16;
    figs = { x: gx + 100, y: y0 + ch - 10 };
  } else { x0 = W / 2 - cw / 2; y0 = H / 2 - ch / 2 + 16; }
  const cx = x0 + cw / 2;
  if (win && !RM) { // warm rays turning slowly behind the card
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, y0 + 150); ctx.rotate(a * 0.15);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6); const rg = ctx.createLinearGradient(0, 0, 0, -Math.max(W, H));
      rg.addColorStop(0, 'rgba(255,196,96,.12)'); rg.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -Math.max(W, H)); ctx.lineTo(70, -Math.max(W, H)); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    for (let i = 0; i < 6; i++) { // the kites you cut, tumbling down
      const x = hrand(i * 7) * W, y = ((a * (40 + i * 6) + hrand(i * 7 + 1) * H) % (H + 80)) - 40;
      ctx.globalAlpha = 0.75; drawKite(ctx, x, y, Math.sin(a * 2 + i) * 0.9, i + 1, a + i, 0.6); ctx.globalAlpha = 1;
    }
  }
  if (figs) drawResultFigures(figs.x, figs.y, fs, a, win);
  // the card rises in
  const rise = Math.max(0, 1 - a * 3); ctx.save(); ctx.translate(0, rise * rise * 40); ctx.globalAlpha = 1 - rise;
  const sr = Math.min(2, fit.r || 1), key = `${cw}|${ch}|${win}|${sr}`;
  if (!KCARD || KCARD.key !== key) KCARD = { key, ...paintCard(cw, ch, win, sr) };
  ctx.drawImage(KCARD.c, x0 - KCARD.pad, y0 - KCARD.pad, cw + KCARD.pad * 2, ch + KCARD.pad * 2);
  const INKR = '#5a1e0c', halo = 'rgba(255,244,220,.7)';
  txt(win ? 'Vo.. Kaatta!' : 'Patang kat gayi', cx, y0 + 66, portrait ? 34 : 40, win ? '#b0204a' : '#4a2a6a', 'center', '800', SERIF, halo);
  txt(win ? `Round ${S2.n} won: ${S2.name}` : `Your kites were cut in round ${S2.n}`, cx, y0 + 104, 16, INKR, 'center', '700', SANS, halo);
  for (let k = 0; k < 3; k++) {
    const got = R.stars > k, u = Math.max(0, Math.min(1, (a - 0.45 - k * 0.28) / 0.3)), sc = got ? (u > 0 ? 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2) : 0) : 1, sx = cx - 64 + k * 64, sy = y0 + 158;
    ctx.save(); ctx.translate(sx, sy);
    if (got && u > 0) { // glow, then sparkles turning round it
      const gl = ctx.createRadialGradient(0, 0, 4, 0, 0, 44); gl.addColorStop(0, `rgba(255,214,110,${0.55 * u})`); gl.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fill();
      if (!RM) for (let i = 0; i < 4; i++) {
        const an = a * 1.4 + i * Math.PI / 2 + k, rr = 32 + Math.sin(a * 3 + i) * 4, px = Math.cos(an) * rr, py = Math.sin(an) * rr, z = 3 + Math.sin(a * 5 + i * 2) * 1.5;
        ctx.strokeStyle = `rgba(255,236,170,${0.85 * u})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px - z, py); ctx.lineTo(px + z, py); ctx.moveTo(px, py - z); ctx.lineTo(px, py + z); ctx.stroke();
      }
    }
    ctx.scale(Math.max(0.01, sc), Math.max(0.01, sc));
    if (got) starShape(0, 0, 24, true); else { ctx.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 10 : 24; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fillStyle = 'rgba(122,70,30,.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(122,42,16,.5)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
  }
  txt(`cut ${R.cuts}   ·   loot ${R.loot}   ·   kites lost ${R.lost}`, cx, y0 + 210, 16, INKR, 'center', '800', SANS, halo);
  txt('stars: win the round · lose no kite · loot one', cx, y0 + 234, 13, 'rgba(90,30,12,.75)', 'center', '600', SANS, 'rgba(0,0,0,0)');
  const bx = cx - 130, by = y0 + 258;
  if (win) button('next', bx, by, 260, 54, `Round ${S2.n + 1}`, true, { size: 22 }); else button('retry', bx, by, 260, 54, 'Try again', true);
  button(win ? 'retry' : 'map', bx, by + 64, 125, 44, win ? 'Again' : 'Rounds', false, { size: 17 });
  button(win ? 'map' : 'back', bx + 135, by + 64, 125, 44, win ? 'Rounds' : 'Title', false, { size: 17 });
  ctx.restore();
  if (win && !RM) for (let i = 0; i < 26; i++) { // marigold petals drifting down over everything
    const sp = 34 + hrand(i * 5 + 2) * 40, x = hrand(i * 5) * W + Math.sin(a * 1.3 + i) * 18, y = ((a * sp + hrand(i * 5 + 1) * (H + 40)) % (H + 40)) - 20;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * (1 + hrand(i) * 2) + i); ctx.globalAlpha = 0.9;
    ctx.fillStyle = i % 3 ? '#f39a1e' : '#ffc23a'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(150,60,10,.5)'; ctx.lineWidth = 0.8; ctx.stroke(); ctx.restore();
  }
}
function drawResultFigures(fx, fy, fs, a, win, calm) { // calm: just flying, for the map // Pappu and Munni on a bit of parapet, with the kite (or what is left of it)
  const pxx = fx + 18 * fs, hx = calm ? 22 : win ? 8 : 16, hy = calm ? -76 : win ? -114 : -58;
  const handX = pxx + hx * fs, handY = fy + hy * fs;
  // the kite: flying high on a win; on a loss drifting away with its string broken
  if (win) {
    const kx = fx + 60 * fs + Math.sin(a * 0.9) * 10, ky = Math.max(60, fy - 190 * fs + Math.sin(a * 1.3) * 6);
    ctx.strokeStyle = 'rgba(250,240,230,.9)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(handX, handY); ctx.quadraticCurveTo((handX + kx) / 2 + 14, (handY + ky) / 2 + 12, kx, ky + 14); ctx.stroke();
    drawKite(ctx, kx, ky, Math.sin(a * 2) * 0.25, 0, a, 1.1);
  } else {
    const d = Math.min(a, 8), kx = fx + 50 * fs - d * 12, ky = Math.max(40, fy - 170 * fs - d * 14);
    ctx.save(); ctx.globalAlpha = Math.max(0.25, 1 - d * 0.1);
    ctx.strokeStyle = 'rgba(240,230,230,.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(kx, ky + 14);
    for (let i = 1; i <= 8; i++) ctx.lineTo(kx - i * 3 + Math.sin(a * 3 + i) * 4, ky + 14 + i * 9);
    ctx.stroke(); drawKite(ctx, kx, ky, 0.6 + Math.sin(a * 1.6) * 0.5, 0, a, 0.9); ctx.restore();
    ctx.strokeStyle = 'rgba(240,230,230,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(handX, handY); // the cut end, hanging limp
    ctx.quadraticCurveTo(handX + 16, handY + 10, handX + 12 + Math.sin(a * 2) * 3, handY + 34); ctx.stroke();
  }
  // a bit of parapet to stand on
  const pw = 120 * fs, ph = 14 * fs; ctx.save(); ctx.beginPath(); ctx.rect(fx - pw / 2, fy, pw, ph);
  ctx.fillStyle = win ? '#d8a878' : '#9a8a9a'; ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 2; ctx.stroke();
  ctx.globalAlpha = 0.35; ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(fx - 30 * fs, fy + 2); ctx.scale(fs, fs); painted(ctx, 9, fit.r * fs, 0, 0, 60, 80, g => drawMunni(g, a, calm ? a * 1.5 : win ? a * 4 : 0)); ctx.restore();
  ctx.save(); ctx.translate(pxx, fy + 2); ctx.scale(fs, fs);
  if (win && !calm) ctx.translate(0, -Math.abs(Math.sin(a * 4)) * 4); // a little hop
  painted(ctx, 8, fit.r * fs, 0, 0, 80, 140, g => drawPappu(g, a, !win, hx, hy)); ctx.restore();
}

// ---- Figures: every figure with its name, for the outline check -------------------------------------------
function drawFigures(t) {
  ctx.fillStyle = '#f0e0c0'; ctx.fillRect(0, 0, W, H); ui = [];
  txt('Vo.. Kaatta: figures', W / 2, 40, 28, '#3a2010', 'center', '800', SERIF, 'rgba(255,246,224,.8)');
  for (let i = 0; i < KSTYLES.length; i++) { const x = 90 + (i % 5) * 150, y = 150 + Math.floor(i / 5) * 160; drawKite(ctx, x, y, 0, i, t, 1.2); txt(`patang ${i + 1}`, x, y + 78, 13, '#3a2010', 'center', '700', SANS, 'rgba(255,246,224,.8)'); }
  const fx = 880;
  ctx.save(); ctx.translate(fx, 300); ctx.scale(1.4, 1.4); drawPappu(ctx, t, false, 22, -76); ctx.restore(); txt('Pappu', fx, 330, 14, '#3a2010', 'center', '700', SANS, 'rgba(255,246,224,.8)');
  ctx.save(); ctx.translate(fx + 140, 300); ctx.scale(1.4, 1.4); drawMunni(ctx, t, t); ctx.restore(); txt('Munni and the firki', fx + 150, 330, 14, '#3a2010', 'center', '700', SANS, 'rgba(255,246,224,.8)');
  ctx.save(); ctx.translate(fx, 460); ctx.scale(1.8, 1.8); drawPigeon(ctx, t, 1); ctx.restore(); txt('kabootar', fx, 500, 14, '#3a2010', 'center', '700', SANS, 'rgba(255,246,224,.8)');
  ctx.save(); ctx.translate(fx + 140, 480); ctx.scale(1.6, 1.6); drawRivalFlyer(ctx, t, '#5a3a8a'); ctx.restore(); txt('rival flyer', fx + 140, 500, 14, '#3a2010', 'center', '700', SANS, 'rgba(255,246,224,.8)');
  drawKite(ctx, fx + 70, 620, 0.3, 4, t, 1, true); txt('tukkal at night', fx + 70, 700, 14, '#3a2010', 'center', '700', SANS, 'rgba(255,246,224,.8)');
}
