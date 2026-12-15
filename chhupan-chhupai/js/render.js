// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is seeking hiders who can race you to base, and hiding then sneaking to base for dhappa, fun for a ten-minute session?
// Date: 2026-12-14
// Drawing a place: the painted ground, props and people sorted by depth, Krishna's gaze, effects and light.
'use strict';

function zoom() { const lv = state && state.lv; const z = Math.min(W, H) / tune.view_size; return lv ? Math.max(z, W / lv.w, H / lv.h) : z; }
function camView(S) {
  const z = zoom(), vw = W / z, vh = H / z, lv = S.lv;
  let x = S.cam.x, y = S.cam.y;
  x = vw >= lv.w ? lv.w / 2 : Math.max(vw / 2, Math.min(lv.w - vw / 2, x));
  y = vh >= lv.h ? lv.h / 2 : Math.max(vh / 2, Math.min(lv.h - vh / 2, y));
  return { x, y, z, vw, vh, x0: x - vw / 2, y0: y - vh / 2 };
}
function toScreen(v, x, y) { return { x: (x - v.x0) * v.z, y: (y - v.y0) * v.z }; }

function drawWorld(S) {
  const v = camView(S), lv = S.lv, t = S.t, p = S.p;
  PK = v.z * (fit.r || 1); slot = 0;
  ctx.save(); ctx.scale(v.z, v.z); ctx.translate(-v.x0, -v.y0);
  ctx.drawImage(S.ground, 0, 0, lv.w, lv.h);
  if (!lv.L.night && !LITE) { // slow cloud shadows drifting over the painted ground
    const tt = RM ? 0 : t;
    for (let k = 0; k < 4; k++) { const span = lv.w + 900, x = ((hrand(k + 40) * span + tt * (9 + k * 3)) % span) - 450, y = hrand(k + 60) * lv.h, rx = 300 + hrand(k + 70) * 260;
      const gr = ctx.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, 'rgba(40,50,70,.09)'); gr.addColorStop(0.8, 'rgba(40,50,70,.05)'); gr.addColorStop(1, 'rgba(40,50,70,0)');
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.55); ctx.translate(-x, -y); ctx.fillStyle = gr; ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2); ctx.restore(); }
  }
  if (lv.L.water) { // moving glints on the Yamuna
    ctx.strokeStyle = 'rgba(220,235,255,.35)'; ctx.lineWidth = 2;
    for (let k = 0; k < 24; k++) { const x = (hrand(k) * lv.w + (RM ? 0 : t * (10 + hrand(k + 9) * 16))) % lv.w, y = lv.waterTop + 40 + hrand(k + 3) * (lv.h - lv.waterTop - 60);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y - 4, x + 24, y); ctx.stroke(); }
  }
  // footprints fade as the search goes on
  if (S.mode === 'seek' && S.prints.length && tune.footprint_life > 0) {
    const a = Math.max(0, 1 - (S.phase === 'count' ? 0 : S.t - tune.count_time) / tune.footprint_life) * 0.75;
    if (a > 0.01) for (const f of S.prints) if (f.x > v.x0 - 20 && f.x < v.x0 + v.vw + 20 && f.y > v.y0 - 20 && f.y < v.y0 + v.vh + 20) footprint(ctx, f.x, f.y, f.a, a, f.left);
  }
  // the base glows when it matters
  const b = lv.base, pulse = RM ? 0.5 : 0.5 + Math.sin(t * 3) * 0.5;
  ctx.strokeStyle = `rgba(255,214,107,${0.35 + pulse * 0.35})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.ellipse(b.x, b.y, tune.base_radius + 10, (tune.base_radius + 10) * 0.55, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  // Krishna's gaze on the ground (hide levels)
  if (S.mode === 'hide' && S.k && S.phase !== 'count') drawGaze(S);
  for (const f of S.fx) if (f.k === 'ring') { const k = f.t / f.life; ctx.strokeStyle = rgba(f.col.length === 7 ? f.col : '#e8b23a', (1 - k) * 0.9); ctx.lineWidth = 3 * (1 - k) + 1; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (0.3 + k), f.r * (0.3 + k) * 0.6, 0, 0, 7); ctx.stroke(); }
  // everything that stands up, sorted by where it touches the ground
  const list = [];
  for (const th of lv.things) if (th.x > v.x0 - 160 && th.x < v.x0 + v.vw + 160 && th.y > v.y0 - 40 && th.y < v.y0 + v.vh + 280) list.push({ y: th.y, th });
  for (const c of lv.cows) list.push({ y: c.y, cow: c });
  for (const sk of S.sakhis) if (sk.st !== 'hidden') list.push({ y: sk.y, sk });
  if (!p.hidden) list.push({ y: p.y, me: 1 });
  if (S.k) list.push({ y: S.k.y, kr: 1 });
  list.sort((a, c) => a.y - c.y);
  for (const o of list) {
    if (o.th) drawThing(S, o.th);
    else if (o.cow) drawCow(ctx, o.cow.x, o.cow.y, o.cow.walk && !RM ? t : 0, o.cow.face, o.cow.v);
    else if (o.sk) drawSakhi(S, o.sk);
    else if (o.me) drawPlayer(S);
    else if (o.kr) drawKrishnaAI(S);
  }
  // effects above
  for (const f of S.fx) {
    const k = f.t / f.life;
    if (f.k === 'leaf') { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.r); ctx.globalAlpha = 1 - k; ctx.fillStyle = f.col; ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.2, 0, 0, 7); ctx.fill(); ctx.restore(); }
    else if (f.k === 'note' && f.t > 0) { ctx.globalAlpha = Math.min(1, (1 - k) * 1.5); noteGlyph(ctx, f.x, f.y, 1.3, f.col); ctx.globalAlpha = 1; }
    else if (f.k === 'pop') { ctx.globalAlpha = Math.min(1, (1 - k) * 2.5); ctx.font = '800 22px Georgia, serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(43,24,16,.85)'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y); ctx.globalAlpha = 1; }
  }
  // hide levels: the meter over Krishna's head
  if (S.mode === 'hide' && S.k && S.susp > 0.02) drawSuspicion(S.k.x, S.k.y - 100, S.susp);
  ctx.restore();
  drawLight(S, v);
  motesDraw(ctx, W, H);
}
let PK = 1, slot = 0; // device pixels per world unit, and the next painted-figure canvas

function drawThing(S, th) {
  const P = PROPS[th.kind]; if (!P) return;
  const st = stamp(th.kind + ':' + (th.v % 3), P.w, P.h, (g) => P.paint(g, th.v % 3));
  const sh = th.shake ? Math.sin(S.t * 40) * th.shake * 0.06 : 0;
  let alpha = 1;
  if ((th.kind === 'kadamba' || th.kind === 'mango' || th.kind === 'house') && !S.p.hidden) { // see through a canopy or roof when someone is behind it
    const p = S.p, k = S.k;
    const behind = (b) => b && b.y < th.y - 4 && b.y > th.y - P.h * 0.85 && Math.abs(b.x - th.x) < P.w * 0.42;
    if (behind(p) || behind(k)) alpha = 0.5;
  }
  putStamp(ctx, st, th.x, th.y, sh, alpha);
  // a hidden sakhi's dress peeks out when Krishna is close
  if (S.mode === 'seek' && th.who && th.who.st === 'hidden') {
    const d = Math.hypot(S.p.x - th.x, S.p.y - th.y), a = Math.max(0, 1 - d / 170);
    if (a > 0) { const P2 = PEOPLE[th.who.id], side = th.v % 2 ? 1 : -1; ctx.globalAlpha = a; ctx.fillStyle = P2.dress;
      ctx.beginPath(); ctx.moveTo(th.x + side * P.w * 0.3, th.y - 2); ctx.quadraticCurveTo(th.x + side * (P.w * 0.38 + 6), th.y - 14, th.x + side * P.w * 0.32, th.y - 26); ctx.lineTo(th.x + side * P.w * 0.26, th.y - 4); ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = INKC; ctx.stroke(); ctx.globalAlpha = 1; }
  }
  // fireflies gather round hiders at night; Indulekha's diya glows through the leaves
  if (S.L.night && th.who && th.who.st === 'hidden' && S.mode === 'seek') {
    for (let k = 0; k < 3; k++) { const a = S.t * (1 + k * 0.3) + k * 2, x = th.x + Math.cos(a) * 34, y = th.y - 40 + Math.sin(a * 1.3) * 18; ctx.fillStyle = 'rgba(230,255,140,.9)'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }
  }
  if (th.decoy && th.decoyOut) { // the decoy animal shows itself, then wanders off
    const k = Math.min(1, th.decoyT / 0.4), fade = th.decoyT > 2.5 ? Math.max(0, 1 - (th.decoyT - 2.5)) : 1;
    ctx.globalAlpha = fade;
    if (th.decoy === 'peacock') drawPeacock(ctx, th.x + 30 + th.decoyT * 30, th.y + 12, S.t, 1, Math.max(0, Math.min(1, th.decoyT - 0.2)) * (th.decoyT < 2 ? 1 : 0));
    else if (th.decoy === 'calf') { ctx.save(); ctx.translate(th.x + 20 + th.decoyT * 34, th.y + 14); ctx.scale(0.62, 0.62); drawCow(ctx, 0, 0, RM ? 0 : S.t, 1, 2); ctx.restore(); }
    else drawParrot(ctx, th.x + th.decoyT * 60, th.y - 60 * k - th.decoyT * 40, 1);
    ctx.globalAlpha = 1;
  }
}
function drawSakhi(S, sk) {
  const moving = sk.st === 'dash' || sk.st === 'move' || sk.st === 'home' || sk.st === 'homeSafe' || sk.st === 'go';
  const pose = sk.popT > 0 ? 'giggle' : moving ? (sk.st === 'home' || sk.st === 'homeSafe' ? 'walk' : 'run') : (sk.st === 'sit' || sk.st === 'sitSafe') ? 'sit' : 'stand';
  paintedPerson(ctx, slot++, sk.id, sk.x, sk.y, S.t, { pose, face: sk.face, phase: sk.ph }, PK);
  if (sk.st === 'sitSafe' || sk.st === 'homeSafe') { ctx.font = '800 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb0b0'; ctx.strokeStyle = INKC; ctx.lineWidth = 3; ctx.strokeText('Dhappa', sk.x, sk.y + 26); ctx.fillText('Dhappa', sk.x, sk.y + 26); }
  if (sk.st === 'dash' && S.mode === 'seek') { ctx.strokeStyle = 'rgba(255,120,120,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sk.x, sk.y - 90, 7, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sk.x, sk.y - 100); ctx.lineTo(sk.x, sk.y - 112); ctx.stroke(); }
}
function drawPlayer(S) {
  const p = S.p;
  let pose = p.moving ? (p.run ? 'run' : 'walk') : 'stand';
  if (S.mode === 'seek') { if (S.phase === 'count') pose = 'cover'; else if (p.act > 0) pose = 'peek'; else if (p.flute > 0) pose = 'flute'; }
  if (S.phase === 'end' && S.result && S.result.win) pose = 'giggle';
  paintedPerson(ctx, slot++, p.id, p.x, p.y, S.t, { pose, face: p.face, phase: p.ph }, PK);
  // a soft marker so the player is easy to find
  ctx.strokeStyle = 'rgba(255,240,200,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, p.y, 20, 8, 0, 0, 7); ctx.stroke();
}
function drawKrishnaAI(S) {
  const K = S.k, moving = K.st === 'go' || K.st === 'noise' || K.st === 'seen' || K.st === 'guard';
  let pose = S.phase === 'count' ? 'cover' : moving ? (K.st === 'seen' ? 'run' : 'walk') : K.st === 'peek' ? 'peek' : 'stand';
  if (S.phase === 'end' && S.result && !S.result.win) pose = 'giggle';
  paintedPerson(ctx, slot++, 'krishna', K.x, K.y, S.t, { pose, face: K.face || 1, phase: K.ph }, PK);
}
function drawGaze(S) {
  const K = S.k, lv = S.lv, L = S.L;
  const range = tune.k_sight * (L.sight || 1) * (L.night ? 1 - L.night * 0.35 : 1), half = tune.k_cone * (L.cone || 1) / 2 / 57.3, n = LITE ? 12 : 22;
  ctx.save(); ctx.beginPath(); ctx.moveTo(K.x, K.y - 6);
  for (let i = 0; i <= n; i++) { // each ray stops at a tree or a house
    const a = K.ang - half + (half * 2 * i) / n; let r = range;
    for (let d = 20; d < range; d += 18) { const x = K.x + Math.cos(a) * d, y = K.y - 6 + Math.sin(a) * d; if (!sightClear(lv, K.x, K.y - 6, x, y)) { r = d; break; } }
    ctx.lineTo(K.x + Math.cos(a) * r, K.y - 6 + Math.sin(a) * r);
  }
  ctx.closePath();
  const gr = ctx.createRadialGradient(K.x, K.y, 10, K.x, K.y, range); const hot = S.susp > 0.4;
  gr.addColorStop(0, hot ? 'rgba(255,120,80,.42)' : 'rgba(255,214,107,.38)'); gr.addColorStop(1, hot ? 'rgba(255,120,80,.08)' : 'rgba(255,214,107,.06)');
  ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = hot ? 'rgba(200,60,40,.7)' : 'rgba(150,100,20,.55)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
function drawSuspicion(x, y, v) { // an almond eye that fills with saffron, red when nearly full
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(0, -18, 20, 0); ctx.quadraticCurveTo(0, 18, -20, 0); ctx.closePath();
  ctx.fillStyle = 'rgba(255,248,230,.95)'; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = v > 0.75 ? '#e0302a' : '#f39a1e'; ctx.fillRect(-20, 12 - 24 * Math.min(1, v), 40, 24); ctx.restore();
  ctx.lineWidth = 2.4; ctx.strokeStyle = INKC; ctx.stroke();
  ctx.fillStyle = INKC; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 7); ctx.fill();
  ctx.restore();
}
// Light: the sun sinks through a seek level; night places are dark but for lamps, fireflies and Krishna's own glow.
let lightC = null;
function drawLight(S, v) {
  const L = S.L;
  let warm = 0, tint = '255,170,90';
  const f = S.mode === 'seek' && S.timeAll ? 1 - Math.max(0, S.timeLeft) / S.timeAll : 0.3;
  if (L.light === 'day') warm = Math.max(0, f - 0.45) * 0.32;
  if (L.light === 'gold') warm = 0.08 + f * 0.2;
  if (L.light === 'dusk') { warm = 0.14 + f * 0.24; tint = f > 0.6 ? '230,110,120' : '255,140,90'; }
  if (warm > 0) { ctx.fillStyle = `rgba(${tint},${warm})`; ctx.fillRect(0, 0, W, H); }
  if (!L.night) { // light falls from the sun's side: warm upper left, a cool shade lower right
    const lg = ctx.createLinearGradient(0, 0, W, H); lg.addColorStop(0, 'rgba(255,226,170,.14)'); lg.addColorStop(0.5, 'rgba(255,226,170,0)'); lg.addColorStop(1, 'rgba(50,30,80,.1)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H); return;
  }
  if (!lightC) lightC = document.createElement('canvas');
  const sc = LITE ? 0.35 : 0.5; const cw = Math.ceil(W * sc), ch = Math.ceil(H * sc);
  if (lightC.width !== cw || lightC.height !== ch) { lightC.width = cw; lightC.height = ch; }
  const g = lightC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, cw, ch); g.fillStyle = L.light === 'moon' ? `rgba(16,22,58,${L.night})` : `rgba(8,10,34,${L.night + 0.12})`; g.fillRect(0, 0, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a = 1) => { const s = toScreen(v, x, y), rr = r * v.z * sc; const gr = g.createRadialGradient(s.x * sc, s.y * sc, 0, s.x * sc, s.y * sc, rr); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(s.x * sc, s.y * sc, rr, 0, 7); g.fill(); };
  hole(S.p.x, S.p.y - 30, 300); if (S.k) hole(S.k.x, S.k.y - 30, 200, 0.9);
  for (const l of S.lv.lamps) hole(l.x, l.y - 70, 190, 0.95);
  hole(S.lv.base.x, S.lv.base.y, 220, 0.8);
  for (const sk of S.sakhis) { if (sk.st !== 'hidden') hole(sk.x, sk.y - 30, 110, 0.7); else if (S.mode === 'seek') hole(sk.spot.x, sk.spot.y - 40, sk.id === 'indu' ? 130 : 70, sk.id === 'indu' ? 0.75 : 0.45); }
  for (const f of S.fx) if (f.k === 'ring' || f.k === 'note') hole(f.x, f.y, 50, 0.5);
  ctx.drawImage(lightC, 0, 0, W, H);
  // warm glow on the lamps' flames
  ctx.globalCompositeOperation = 'lighter';
  for (const l of S.lv.lamps) { const s = toScreen(v, l.x, l.y - 72); const r = 40 * v.z; const gr = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r); gr.addColorStop(0, 'rgba(255,200,90,.35)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = gr; ctx.fillRect(s.x - r, s.y - r, r * 2, r * 2); }
  ctx.globalCompositeOperation = 'source-over';
}
