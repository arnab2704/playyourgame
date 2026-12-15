// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is careful ledge-climbing, trap-dodging and parry-timed sword duels, climbing up out of a stepwell fort, tense and fun for a twenty-minute session?
// Date: 2026-12-15
// Drawing: the well in torchlight, the HUD and touch buttons, the title, the map of storeys, pause,
// results and the figures sheet.
'use strict';

const SAVE = makeSave('baoli.v1', () => LEVELS.length);
let touchMode = new URLSearchParams(location.search).get('touch') === '1' || matchMedia('(pointer: coarse)').matches;

function view() { const k = Math.min(H / (5.4 * RH), W / (14 * CW)); return { k, w: W / k, h: H / k }; }
const GPOSE = { idle: 'idle', duel: 'duel', wind: 'wind', recover: 'strike', block: 'block', hurt: 'hurt', stagger: 'stagger', fall: 'fall', dead: 'dead' };
function veeraPose(p) {
  switch (p.st) {
    case 'stand': return p.sword > 0.5 ? 'duel' : 'idle';
    case 'run': return 'run'; case 'step': return 'step'; case 'crouch': return 'crouch'; case 'land': return 'land';
    case 'duel': return 'duel'; case 'strike': return p.t2 > tune.strike_recover ? 'wind' : 'strike'; case 'parry': return 'parry';
    case 'hurt': return 'hurt'; case 'pull': return 'pull'; case 'jump': return 'jump'; case 'jumpUp': return 'up'; case 'fall': return 'fall';
    case 'hang': case 'climbDown': return 'hang'; case 'climb': return 'climb'; case 'rope': return 'rope'; case 'dead': return 'dead';
  }
  return 'idle';
}

let LC = null; // the light canvas
function drawWorld(S) {
  const v = view(), k = v.k, cx = S.cam.x, cy = S.cam.y, sh = S.shake > 0 && !RM ? (hrand(S.t * 600 | 0) - 0.5) * 10 * S.shake : 0;
  ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(sh, 0); ctx.scale(k, k); ctx.translate(-cx, -cy);
  const c0 = Math.max(0, Math.floor(cx / CW) - 1), c1 = Math.min(S.cols - 1, Math.ceil((cx + v.w) / CW)), r0 = Math.max(0, Math.floor(cy / RH) - 1), r1 = Math.min(S.rows - 1, Math.ceil((cy + v.h) / RH));
  // the far wall and the near stone
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const ch = S.map[r][c], x = c * CW, y = r * RH;
    if (isWallCh(ch)) { ctx.drawImage(wallStamp((hrand(c * 7 + r * 3) * 3) | 0).c, x, y, CW + 0.5, RH + 0.5); continue; }
    if (ch === '~') { ctx.fillStyle = '#1e4a5a'; ctx.fillRect(x, y, CW + 0.5, RH); ctx.fillStyle = 'rgba(140,200,220,.5)'; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(x + 16 + i * 32, y + 14 + Math.sin(S.t * 2 + c + i) * 3, 12, 2.4, 0, 0, 7); ctx.fill(); } continue; }
    const hv = hrand(c * 13 + r * 29 + S.lv.i), bv = hv < 0.62 ? 0 : hv < 0.72 ? 1 : hv < 0.82 ? 2 : hv < 0.92 ? 3 : 4;
    ctx.drawImage(backStamp(bv).c, x, y, CW + 0.5, RH + 0.5);
  }
  // daylight falling in from the mouth of the well
  const day = ctx.createLinearGradient(0, 0, 0, RH * 3); day.addColorStop(0, 'rgba(255,236,190,.35)'); day.addColorStop(1, 'rgba(255,236,190,0)'); ctx.fillStyle = day; ctx.fillRect(cx, 0, v.w, RH * 3);
  for (const tch of S.torches) drawTorch(ctx, tch.x, tch.y, S.t + tch.ph);
  // ropes
  for (let c = c0; c <= c1; c++) { let top = -1, bot = -1; for (let r = 0; r < S.rows; r++) if (S.map[r][c] === 'r') { if (top < 0) top = r; bot = r; } if (top < 0) continue; const x = c * CW + CW / 2, y0 = top * RH + 10, y1 = (bot + 1) * RH + 6, sw = S.p.st === 'rope' && S.p.rope && S.p.rope.c === c ? 0 : Math.sin(S.t * 1.3 + c) * 3; ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + sw, (y0 + y1) / 2, x + sw * 2, y1); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#b08a52'; ctx.lineWidth = 3.6; ctx.stroke(); ctx.strokeStyle = 'rgba(90,60,30,.7)'; ctx.lineWidth = 1.4; for (let y = y0; y < y1; y += 10) { const f = (y - y0) / (y1 - y0); ctx.beginPath(); ctx.moveTo(x - 2 + sw * 2 * f, y); ctx.lineTo(x + 2 + sw * 2 * f, y + 5); ctx.stroke(); } ctx.beginPath(); ctx.rect(x - 14, y0 - 12, 28, 8); fillInk(ctx, '#5a4a3a', 1.6); }
  // floors, traps and fittings
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const ch = S.map[r][c], x = c * CW, fy = (r + 1) * RH; if (isWallCh(ch) || ch === '~') continue;
    if (SLAB.includes(ch)) {
      const L = S.loose[c + ',' + r], jit = L && !L.done ? Math.sin(S.t * 70) * 1.6 : 0;
      ctx.drawImage(slabStamp(ch === 'L' ? 'L' : ch === 'x' ? 'x' : '-', (c + r) % 2).c, x + jit, fy + Math.abs(jit), CW + 0.5, 22);
      if (!SLAB.includes(cell(c - 1, r)) && !isWallCh(cell(c - 1, r))) { ctx.strokeStyle = INKC; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 1, fy); ctx.lineTo(x + 1, fy + 20); ctx.stroke(); }
      if (!SLAB.includes(cell(c + 1, r)) && !isWallCh(cell(c + 1, r))) { ctx.strokeStyle = INKC; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + CW - 1, fy); ctx.lineTo(x + CW - 1, fy + 20); ctx.stroke(); }
    }
    if (ch === 'x') { const ph = ((S.t + c * 0.37 + r * 0.21) % tune.spear_cycle) / tune.spear_cycle, upF = tune.spear_up / tune.spear_cycle; const up = ph < upF ? Math.min(1, ph / 0.05, (upF - ph) / 0.06) : ph > 0.92 ? (ph - 0.92) / 0.08 * 0.15 : 0; drawSpears(ctx, x + CW / 2, fy, up); }
    if (ch === 'S') drawBlade(ctx, x + CW / 2, r * RH + 18, bladeAngle(S, c, r));
  }
  for (const s of S.spouts) drawSpout(ctx, s.dir > 0 ? (s.c + 1) * CW : s.c * CW, (s.r + 1) * RH - 74, s.dir);
  for (const g of S.gates) drawGate(ctx, g.c * CW + CW / 2, (g.r + 1) * RH, g.lift);
  for (const l of S.levers) drawLever(ctx, l.x, l.y, l.on);
  if (S.exit) drawExit(ctx, S.exit.x, S.exit.y, S.t, !S.needsKey || S.hasKey);
  for (const it of S.items) if (it.alive) { if (it.kind === 'diya') drawDiyaNiche(ctx, it.x + 14, it.y, S.t, it.lit); else if (it.kind === 'key') drawKey(ctx, it.x, it.y, S.t); else drawLota(ctx, it.x, it.y - 2, it.kind === 'golden', S.t); }
  for (const d of S.debris) ctx.drawImage(slabStamp('L', 0).c, d.x - CW / 2, d.y - 20, CW, 22);
  for (const d of S.darts) { ctx.strokeStyle = INKC; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(d.x - Math.sign(d.vx) * 18, d.y); ctx.lineTo(d.x, d.y); ctx.stroke(); ctx.fillStyle = '#cfd6e0'; ctx.beginPath(); ctx.moveTo(d.x, d.y - 3); ctx.lineTo(d.x + Math.sign(d.vx) * 7, d.y); ctx.lineTo(d.x, d.y + 3); ctx.fill(); }
  // the guards, then Veera
  const px = k * fit.r;
  S.guards.forEach((g, i) => {
    if (g.st === 'gone') return;
    const pose = GPOSE[g.st] || 'idle', t = g.st === 'wind' ? g.ph : g.ph;
    ctx.save(); if (g.st === 'dead') ctx.globalAlpha = Math.max(0, Math.min(1, 1 + (g.t + 1.5)));
    painted(ctx, 2 + (i % 6), px, g.x, g.y, 160, 150, gg => { gg.scale(g.face, 1); drawFighter(gg, g.kind, pose, t, 0, 1); });
    ctx.restore();
    if (g.st === 'wind') { const a = 1 - Math.max(0, g.t) / tune[g.kind + '_windup']; ctx.fillStyle = `rgba(255,240,180,${0.4 + a * 0.6})`; const gx = g.x - g.face * 8, gy = g.y - 104; ctx.beginPath(); for (let j = 0; j < 8; j++) { const aa = j / 8 * 6.28, rr = j % 2 ? 3 : 9 + a * 5; ctx.lineTo(gx + Math.cos(aa) * rr, gy + Math.sin(aa) * rr); } ctx.fill(); }
    if (g.st !== 'dead' && g.st !== 'idle' && g.st !== 'fall') { const max = tune[g.kind + '_hp']; for (let j = 0; j < max; j++) { ctx.fillStyle = j < g.hp ? '#e8364a' : 'rgba(40,20,20,.5)'; ctx.fillRect(g.x - max * 5 + j * 10, g.y - 132 * LOOK[g.kind].s, 8, 4); } }
  });
  const p = S.p;
  if (!(p.inv > 0 && S.phase === 'play' && Math.floor(p.inv * 14) % 2 === 0)) {
    const pose = veeraPose(p), k2 = p.st === 'climb' ? 1 - Math.max(0, p.t2) / tune.climb_time : 0, t = p.st === 'run' ? p.anim * 12 : p.st === 'step' ? p.anim * 6 : p.anim;
    painted(ctx, 0, px, p.x, p.y, 160, 150, gg => { gg.scale(p.face, 1); drawFighter(gg, 'veera', pose, t, k2, ['hang', 'climb', 'climbDown', 'rope', 'jumpUp'].includes(p.st) ? 0 : Math.max(p.sword, 0.75)); });
  }
  for (const q of S.parts) { ctx.globalAlpha = 1 - q.t / q.life; ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, q.kind === 'puff' ? q.r * (1 + q.t * 2) : q.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.restore();
  // torchlight: the deep of the well is dark away from flame and day
  if (tune.darkness > 0) {
    const sw = Math.ceil(W / 2), shh = Math.ceil(H / 2);
    if (!LC || LC.width !== sw || LC.height !== shh) LC = mkCanvas(sw, shh);
    const g = LC.getContext('2d'), s = 0.5 * k, depth = Math.min(1, Math.max(0, (cy + v.h / 2) / (S.rows * RH)));
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, sw, shh);
    g.fillStyle = `rgba(14,8,24,${tune.darkness * (0.45 + 0.55 * depth)})`; g.fillRect(0, 0, sw, shh);
    g.globalCompositeOperation = 'destination-out';
    const hole = (wx, wy, r, a) => { const x = (wx - cx) * s, y = (wy - cy) * s, rr = r * s; if (x < -rr || y < -rr || x > sw + rr || y > shh + rr) return; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.55, `rgba(0,0,0,${a * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); };
    hole(p.x, p.y - 60, 300, 0.85);
    for (const tch of S.torches) hole(tch.x, tch.y - 10, 230 + Math.sin(S.t * 9 + tch.ph) * 8, 0.9);
    if (S.exit) hole(S.exit.x, S.exit.y - 60, 320, 1);
    for (const it of S.items) if (it.alive && (it.kind !== 'diya' || it.lit)) hole(it.x, it.y - 20, it.kind === 'diya' ? 160 : 90, 0.7);
    const top = (0 - cy) * s; const lg = g.createLinearGradient(0, top, 0, top + RH * 2.4 * s); lg.addColorStop(0, 'rgba(0,0,0,1)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(0, top, sw, RH * 2.4 * s);
    ctx.drawImage(LC, 0, 0, W, H);
    // the warm glow of each flame
    ctx.globalCompositeOperation = 'lighter';
    for (const tch of S.torches) { const x = (tch.x - cx) * k, y = (tch.y - 10 - cy) * k; if (x < -200 || x > W + 200 || y < -200 || y > H + 200) continue; const gr = ctx.createRadialGradient(x, y, 0, x, y, 120 * k); gr.addColorStop(0, 'rgba(255,150,60,.22)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 120 * k, y - 120 * k, 240 * k, 240 * k); }
    ctx.globalCompositeOperation = 'source-over';
  }
  // floating words over everything
  ctx.save(); ctx.scale(k, k); ctx.translate(-cx, -cy);
  for (const q of S.pops) { ctx.globalAlpha = Math.min(1, 2.2 - q.t * 1.6); txt(q.s, q.x, q.y, 17 / Math.max(0.7, k), q.c, 'center', '800'); }
  ctx.globalAlpha = 1; ctx.restore();
  motesDraw(ctx, W, H);
}

// ---- HUD ------------------------------------------------------------------------------------------------
const TIPS = [
  [6, 'Arrows run · Up jumps · hold Shift for a careful step that stops at an edge'],
  [5, 'Under an opening, press Up to jump and catch the ledge, then Up again to climb'],
  [4, 'Run and press Up for a running jump; hold Up while falling to catch an edge'],
  [3, touchMode ? 'Strike hits · Parry just before his blow lands, then strike back while he reels' : 'X strikes · Z parries just before his blow lands, then strike back while he reels'],
  [2, 'Cracked slabs drop soon after you step on them: keep moving · Down at an edge climbs down'],
  [1, 'The stair out of the tank! Walk into the light'],
];
function drawHUD(S) {
  const pad = 14, portrait = H > W, p = S.p, w = portrait ? W - pad * 2 - 70 : 400;
  glass(pad, pad, w, 68, 16);
  txt(`${S.lv.i + 1}. ${S.L.name}`, pad + 16, pad + 20, 19, GOLD, 'left', '800', SERIF);
  for (let i = 0; i < p.maxhp; i++) { const x = pad + 24 + i * 22, y = pad + 56; ctx.beginPath(); ctx.ellipse(x, y, 8, 3, 0, 0, 7); ctx.fillStyle = '#a85a3a'; ctx.fill(); if (i < p.hp) drawFlame(ctx, x, y - 2, S.t + i, 0.75); else { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(x, y - 8, 3, 0, 7); ctx.fill(); } }
  const tx = pad + 34 + p.maxhp * 22;
  txt(`${Math.floor(S.t / 60)}:${String(Math.floor(S.t % 60)).padStart(2, '0')}`, tx, pad + 50, 16, CREAM, 'left', '700');
  if (S.needsKey) { ctx.globalAlpha = S.hasKey ? 1 : 0.35; drawKey(ctx, tx + 78, pad + 70, 0); ctx.globalAlpha = 1; }
  button('pause', W - pad - 56, pad, 56, 50, 'II', false, { size: 20 });
  // level 1 teaches by doing
  let tip = null;
  if (S.lv.i === 0 && S.phase === 'play') { const r = rowOf(p.y); const T2 = TIPS.find(([row]) => row === r); if (T2) tip = T2[1]; }
  if (S.lv.i === 2 && S.phase === 'play' && S.levers.some(l => Math.abs(l.x - p.x) < 120 && Math.abs(l.y - p.y) < 4)) tip = touchMode ? 'Tap Strike at the lever to open a gate, then race to it' : 'Press X at the lever to open a gate, then race to it';
  if (S.lv.i === 1 && S.phase === 'play' && rowOf(p.y) === 7) tip = 'Spears rise and fall: cross when they sink. Up beside a rope grabs it';
  if (S.lv.i === 3 && S.phase === 'play' && S.guards.some(g => g.kind === 'pahalwan' && g.st !== 'dead' && Math.abs(g.y - p.y) < 4)) tip = 'The pahalwan\'s gada cannot be parried: step back from it, then strike';
  if (tip) { ctx.font = `700 16px ${SANS}`; const tw = Math.min(W - 30, ctx.measureText(tip).width + 36), ty = pad + (portrait ? 86 : 80); glass(W / 2 - tw / 2, ty, tw, 36, 14, 0.62); txt(tip, W / 2, ty + 18, tw < ctx.measureText(tip).width + 30 ? 13 : 16, CREAM); }
  if (S.msg) { ctx.globalAlpha = Math.min(1, S.msg.t * 2); ctx.font = `800 24px ${SERIF}`; const tw = ctx.measureText(S.msg.s).width + 50; glass(W / 2 - tw / 2, H * 0.4 - 28, tw, 56, 18, 0.7); txt(S.msg.s, W / 2, H * 0.4, 24, GOLD, 'center', '800', SERIF); ctx.globalAlpha = 1; }
  if (touchMode) drawTouch(S);
}
function drawTouch(S) {
  const b = Math.min(88, W * 0.12), y = H - b - 18;
  const hold = (id, x, yy, w, h, glyph, label) => { button(id, x, yy, w, h, label || '', false, { a: 0.4, size: 15 }); ui[ui.length - 1].hold = true; if (glyph !== undefined) arrowGlyph(x + w / 2, yy + h / 2, glyph, vhold.has(id)); };
  hold('left', 16, y, b, b, -1); hold('right', 26 + b, y, b, b, 1); hold('down', 36 + b * 2, y + b * 0.3, b * 0.7, b * 0.7, 2);
  hold('walk', 16, y - b * 0.6 - 10, b * 1.2, b * 0.6, undefined, vhold.has('walk') ? 'careful' : 'walk');
  hold('up', W - b - 16, y - b - 10, b, b, 0);
  button('strike', W - b - 16, y, b, b, 'Strike', false, { a: 0.4, size: 15 });
  button('parry', W - b * 2 - 26, y + b * 0.15, b * 0.9, b * 0.85, 'Parry', false, { a: 0.4, size: 15 });
}
function arrowGlyph(x, y, dir, on) { // drawn: -1 left, 1 right, 0 up, 2 down
  ctx.save(); ctx.translate(x, y); if (dir === 0) ctx.rotate(-Math.PI / 2); else if (dir === 2) ctx.rotate(Math.PI / 2); else if (dir < 0) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.moveTo(-10, -15); ctx.lineTo(13, 0); ctx.lineTo(-10, 15); ctx.closePath(); ctx.fillStyle = on ? GOLD : CREAM; ctx.fill(); ctx.restore();
}

// ---- Title: looking down into a stepwell's zigzag stairs, painted once into a stamp ------------------------------------
let motesFor = '';
const WELL_N = 9, WELL_TOP = 0.2, WELL_BOT = 0.93;
function wellLevel(i, w, h) { // terrace i: its top y, height and width at the top
  const f = i / WELL_N, y = h * WELL_TOP + h * (WELL_BOT - WELL_TOP) * (1 - Math.pow(1 - f, 1.25));
  const y2 = h * WELL_TOP + h * (WELL_BOT - WELL_TOP) * (1 - Math.pow(1 - (i + 1) / WELL_N, 1.25));
  return { f, y, hh: y2 - y, tw: w * (1.04 - f * 0.86), bw: w * (1.04 - (i + 1) / WELL_N * 0.86) };
}
function chhatri(g, x, y, s, c) { // a small domed pavilion on the rim
  g.beginPath(); g.rect(x - 14 * s, y - 4 * s, 28 * s, 4 * s); fillInk(g, shade(c, -0.1), 1.6);
  for (const dx of [-11, 0, 11]) { g.beginPath(); g.rect(x + dx * s - 1.6 * s, y - 22 * s, 3.2 * s, 18 * s); fillInk(g, c, 1.2); }
  g.beginPath(); g.rect(x - 16 * s, y - 26 * s, 32 * s, 4 * s); fillInk(g, shade(c, 0.08), 1.6);
  g.beginPath(); g.moveTo(x - 12 * s, y - 26 * s); g.quadraticCurveTo(x - 12 * s, y - 42 * s, x, y - 46 * s); g.quadraticCurveTo(x + 12 * s, y - 42 * s, x + 12 * s, y - 26 * s); g.closePath(); fillInk(g, shade(c, 0.12), 1.6);
  g.beginPath(); g.moveTo(x, y - 46 * s); g.lineTo(x, y - 52 * s); ink(g, 1.4);
}
function paintWell(g, w, h) {
  const sky = g.createLinearGradient(0, 0, 0, h * WELL_TOP); sky.addColorStop(0, '#f3b27a'); sky.addColorStop(0.6, '#f8d49a'); sky.addColorStop(1, '#f2dcae');
  g.fillStyle = sky; g.fillRect(0, 0, w, h * WELL_TOP + 2);
  // the fort beyond the rim, faint in the haze
  g.fillStyle = 'rgba(150,96,80,.35)'; g.beginPath(); g.moveTo(0, h * 0.15);
  for (let x = 0; x <= w; x += 36) { const b = hrand(x * 0.37 + 5) > 0.55 ? 22 : 8; g.lineTo(x, h * 0.15 - b - hrand(x + 1) * 10); g.lineTo(x + 36, h * 0.15 - b - hrand(x + 1) * 10); }
  g.lineTo(w, h * 0.2); g.lineTo(0, h * 0.2); g.closePath(); g.fill();
  // the well's back, darkening as it falls
  const deep = g.createLinearGradient(0, h * WELL_TOP, 0, h); deep.addColorStop(0, '#b78a58'); deep.addColorStop(1, '#2a1a14');
  g.fillStyle = deep; g.fillRect(0, h * WELL_TOP, w, h);
  const cx = w / 2;
  for (let i = 0; i < WELL_N; i++) {
    const L = wellLevel(i, w, h), dk = -L.f * 0.8 + 0.04, x0 = cx - L.tw / 2, x1 = cx + L.tw / 2, b0 = cx - L.bw / 2, b1 = cx + L.bw / 2, y = L.y, yb = y + L.hh;
    // the terrace: a ledge of light on top, then the riser wall stepping in
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.lineTo(b1, yb); g.lineTo(b0, yb); g.closePath(); fillInk(g, shade(STONE, dk - 0.05), 1.6);
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.lineTo(x1 - L.hh * 0.25, y + L.hh * 0.16); g.lineTo(x0 + L.hh * 0.25, y + L.hh * 0.16); g.closePath(); fillInk(g, shade(STONE, dk + 0.14), 1.2);
    // the zigzag stairs: stepped pyramids, lit on the left, in shadow on the right
    const n = Math.max(3, Math.floor(L.bw / 70)), sw = L.bw / n, base = yb, top = y + L.hh * 0.22, steps = 4;
    for (let j = 0; j < n; j++) {
      const sx = b0 + (j + 0.5) * sw, half = sw * 0.46, sh = (base - top) / steps;
      for (const side of [-1, 1]) {
        g.beginPath(); g.moveTo(sx, base);
        for (let s = 0; s < steps; s++) { const xa = sx + side * half * (1 - s / steps), ya = base - s * sh; g.lineTo(xa, ya); g.lineTo(xa, ya - sh); g.lineTo(sx + side * half * (1 - (s + 1) / steps), ya - sh); }
        g.lineTo(sx, top); g.closePath(); fillInk(g, shade(STONE, dk + (side < 0 ? 0.08 : -0.2)), 1.1);
      }
      // a dark arched niche between the stairs, on the even storeys
      if (i % 2 === 0 && j < n - 1 && L.hh > 26) {
        const nx = sx + sw / 2, nw = Math.min(sw * 0.16, 18), ny = base - L.hh * 0.12, nt = top + L.hh * 0.18;
        g.beginPath(); g.moveTo(nx - nw, ny); g.lineTo(nx - nw, nt + nw); g.quadraticCurveTo(nx - nw, nt, nx, nt - nw * 0.4); g.quadraticCurveTo(nx + nw, nt, nx + nw, nt + nw); g.lineTo(nx + nw, ny); g.closePath(); fillInk(g, shade('#3a2418', dk * 0.5), 1);
      }
    }
    // stone courses along the riser
    g.strokeStyle = rgba(INKC, 0.18); g.lineWidth = 0.8;
    for (let c = 1; c < 3; c++) { const yy = y + L.hh * (0.2 + c * 0.26); g.beginPath(); g.moveTo(x0 + (b0 - x0) * c * 0.33, yy); g.lineTo(x1 - (x1 - b1) * c * 0.33, yy); g.stroke(); }
  }
  // the water at the bottom
  const wy = h * WELL_BOT, ww = w * (1.04 - 0.86) / 2;
  const wat = g.createLinearGradient(0, wy, 0, h); wat.addColorStop(0, '#2f6a72'); wat.addColorStop(1, '#10282e');
  g.beginPath(); g.rect(cx - ww, wy, ww * 2, h - wy); g.fillStyle = wat; g.fill(); ink(g, 1.4);
  // the rim and its pavilions
  g.beginPath(); g.rect(-4, h * WELL_TOP - 8, w + 8, 10); fillInk(g, shade(STONE, 0.18), 1.8);
  const ps = Math.min(w, h) / 720 * 1.3;
  for (const fx of [0.08, 0.3, 0.7, 0.92]) chhatri(g, w * fx, h * WELL_TOP - 8, ps * (fx === 0.3 || fx === 0.7 ? 0.8 : 1), '#d8b07a');
  // depth: the far terraces sink into shade; the washes bloom only on the paint
  g.globalCompositeOperation = 'source-atop';
  const dg = g.createLinearGradient(0, h * 0.4, 0, h); dg.addColorStop(0, 'rgba(30,14,16,0)'); dg.addColorStop(1, 'rgba(24,10,14,.55)'); g.fillStyle = dg; g.fillRect(0, 0, w, h);
  washBlooms(g, w, h, 16, ['#e8a04a', '#5a2a40', '#f6c88a', '#2f5a5a'], 41, 0.14, 0.24);
  g.globalAlpha = 0.3; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
function drawStepwell(t, x0, y0, w, h) {
  const g = ctx, Wr = Math.round(w), Hr = Math.round(h);
  const s = stamp('well:' + Wr + 'x' + Hr, Wr, Hr, paintWell, 0); g.drawImage(s.c, x0, y0, w, h);
  if (motesFor !== 'well') { motesReset(['dust', 'mote', 'spark', 'bird'], 16); motesFor = 'well'; }
  const cx = x0 + w / 2;
  // a shaft of daylight falling into the well
  g.save(); g.globalCompositeOperation = 'lighter';
  const sx = cx - w * 0.18 + Math.sin(t * 0.2) * w * 0.01, sh = g.createLinearGradient(0, y0 + h * 0.1, 0, y0 + h);
  sh.addColorStop(0, 'rgba(255,220,150,.16)'); sh.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sh;
  g.beginPath(); g.moveTo(sx - w * 0.1, y0 + h * 0.1); g.lineTo(sx + w * 0.08, y0 + h * 0.1); g.lineTo(sx + w * 0.26, y0 + h); g.lineTo(sx + w * 0.02, y0 + h); g.closePath(); g.fill();
  // torches on the terraces, each with a warm glow
  for (const [fx, lv] of [[0.2, 2], [0.8, 2], [0.32, 5], [0.68, 5]]) {
    const L = wellLevel(lv, w, h), tx = cx + (fx - 0.5) * L.tw, ty = y0 + L.y + L.hh * 0.45, r = 60 + Math.sin(t * 7 + fx * 9) * 5;
    const gl = g.createRadialGradient(tx, ty, 0, tx, ty, r); gl.addColorStop(0, 'rgba(255,170,70,.35)'); gl.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gl; g.fillRect(tx - r, ty - r, r * 2, r * 2);
  }
  g.restore();
  for (const [fx, lv] of [[0.2, 2], [0.8, 2], [0.32, 5], [0.68, 5]]) { const L = wellLevel(lv, w, h); drawTorch(g, cx + (fx - 0.5) * L.tw, y0 + L.y + L.hh * 0.45, t + fx * 3); }
  // the water's ripples
  const wy = y0 + h * WELL_BOT, ww = w * 0.09;
  g.strokeStyle = 'rgba(170,220,225,.5)'; g.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; g.globalAlpha = 1 - ph; g.beginPath(); g.ellipse(cx + Math.sin(i * 2.1) * ww * 0.3, wy + (h - (wy - y0)) * 0.45, ww * (0.2 + ph * 0.7), 2 + ph * 4, 0, 0, 7); g.stroke(); }
  g.globalAlpha = 1;
  motesDraw(g, W, H);
}
function drawTitle(t) {
  drawStepwell(t, 0, 0, W, H);
  ctx.drawImage(washLayer('title', Math.round(W), Math.round(H), ['#3a2418', '#f6c88a', '#5a2a40'], 5, 0.07), 0, 0, W, H);
  paperOverlay(false);
  const portrait = H > W, ty = portrait ? H * 0.13 : H * 0.17;
  glass(W / 2 - 260, ty - 66, 520, 150, 24, 0.5);
  txt('Baoli', W / 2, ty, portrait ? 88 : 100, GOLD, 'center', '800', SERIF, 'rgba(40,10,10,.8)');
  txt('Climb out of the stepwell fort', W / 2, ty + 62, 22, CREAM, 'center', '700', SANS, 'rgba(40,10,10,.7)');
  // Veera on a terrace, talwar drawn, a sipahi coming; both painted as in play
  const gy = portrait ? H * 0.62 : H * 0.72, sc = portrait ? 2.2 : 2;
  for (const [x, f, who, pose, tt, slot] of [[W * 0.38, 1, 'veera', 'duel', t, 0], [W * 0.62, -1, 'sipahi', Math.sin(t) > 0.6 ? 'wind' : 'duel', t * 1.1, 1]]) {
    ctx.save(); ctx.fillStyle = 'rgba(20,10,10,.3)'; ctx.beginPath(); ctx.ellipse(x, gy + 2, 34 * sc, 6 * sc, 0, 0, 7); ctx.fill();
    ctx.translate(x, gy); ctx.scale(sc, sc);
    painted(ctx, slot, sc * fit.r, 0, 0, 160, 150, gg => { gg.scale(f, 1); drawFighter(gg, who, pose, tt, 0, 1); });
    ctx.restore();
  }
  button('play', W / 2 - 120, portrait ? H * 0.78 : H * 0.8, 240, 64, 'Play', true, { size: 28 });
  const tip = touchMode ? 'Arrows run and climb · Up jumps and grabs · Strike and Parry to duel' : 'Arrows run · Up jumps and climbs · Shift careful step · X strike · Z parry · P pause · M mute';
  ctx.font = `600 15px ${SANS}`; const tw = ctx.measureText(tip).width + 30; glass(W / 2 - tw / 2, (portrait ? H * 0.78 : H * 0.8) + 76, tw, 32, 12, 0.6);
  txt(tip, W / 2, (portrait ? H * 0.78 : H * 0.8) + 92, 15, CREAM, 'center', '600');
}

// ---- The map: the storeys of the well, the first at the bottom ---------------------------------------------------------
function drawMap(t, sel) {
  drawStepwell(t * 0.3, 0, 0, W, H);
  ctx.fillStyle = 'rgba(20,10,16,.45)'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(washLayer('map', Math.round(W), Math.round(H), ['#3a2418', '#f6c88a', '#5a2a40'], 9, 0.07), 0, 0, W, H); paperOverlay(true);
  txt('The baoli, storey by storey', W / 2, 50, 32, GOLD, 'center', '800', SERIF, 'rgba(40,10,10,.8)');
  const sv = SAVE.load(), un = SAVE.unlocked(), n = LEVELS.length, bw = Math.min(520, W - 60), bh = Math.min(70, (H - 260) / n - 10), x = W / 2 - bw / 2;
  LEVELS.forEach((L, i) => {
    const y = H - 150 - (i + 1) * (bh + 10), open = i <= un;
    ui.push({ id: 'lv' + i, x, y, w: bw, h: bh });
    glass(x, y, bw, bh, 14, i === sel ? 0.85 : 0.6);
    if (i === sel) { rrect(x, y, bw, bh, 14); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke(); }
    txt(`${i + 1}. ${L.name}`, x + 20, y + bh / 2 - 9, 19, open ? GOLD : 'rgba(246,236,214,.4)', 'left', '800', SERIF);
    txt(open ? L.sub : 'locked: finish the storey below', x + 20, y + bh / 2 + 13, 13, DIM, 'left', '600');
    for (let s = 0; s < 3; s++) starShape(x + bw - 80 + s * 26, y + bh / 2, 10, (sv.stars[i] || 0) > s);
  });
  const L = LEVELS[sel], open = sel <= un;
  button('go', W / 2 - 100, H - 128, 200, 50, open ? 'Climb' : 'Locked', open, { size: 20, disabled: !open });
  button('back', 16, 16, 90, 40, 'Back', false, { size: 16 });
  txt(`par ${Math.floor(L.par / 60)}:${String(L.par % 60).padStart(2, '0')} · stars: climb out, no deaths, under par`, W / 2, H - 56, 14, CREAM, 'center', '600');
}
function drawPaused() {
  ctx.fillStyle = 'rgba(20,10,20,.5)'; ctx.fillRect(0, 0, W, H);
  glass(W / 2 - 170, H / 2 - 150, 340, 300, 22);
  txt('Paused', W / 2, H / 2 - 108, 38, GOLD, 'center', '800', SERIF);
  button('resume', W / 2 - 120, H / 2 - 60, 240, 54, 'Resume', true);
  button('retry', W / 2 - 120, H / 2 + 6, 240, 48, 'Restart storey', false, { size: 18 });
  button('map', W / 2 - 120, H / 2 + 66, 240, 48, 'Map', false, { size: 18 });
}
function archPath(g, x, y, w, h, sh) { // a cusped jharokha arch: straight sides, an ogee top rising to a point
  g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + sh);
  g.bezierCurveTo(x, y + sh * 0.35, x + w * 0.34, y + sh * 0.42, x + w * 0.5, y);
  g.bezierCurveTo(x + w * 0.66, y + sh * 0.42, x + w, y + sh * 0.35, x + w, y + sh); g.lineTo(x + w, y + h); g.closePath();
}
function paintPlaque(g, w, h) { // sandstone frame, carved dots, a parchment field inside
  const sh = 130, f = 18;
  archPath(g, 2, 20, w - 4, h - 22, sh); const st = g.createLinearGradient(0, 0, w, h); st.addColorStop(0, shade(STONE, 0.12)); st.addColorStop(1, shade(STONE, -0.2)); g.fillStyle = st; g.fill(); ink(g, 3);
  g.save(); archPath(g, 2, 20, w - 4, h - 22, sh); g.clip(); washBlooms(g, w, h, 6, ['#e8a04a', '#7a4a2a', '#fff0c8'], 61, 0.18, 0.35); g.globalAlpha = 0.35; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.restore();
  // the finial on the point
  g.beginPath(); g.ellipse(w / 2, 14, 7, 10, 0, 0, 7); fillInk(g, shade(STONE, 0.15), 1.8); g.beginPath(); g.moveTo(w / 2, 4); g.lineTo(w / 2, -2); ink(g, 1.6);
  // carved beads along the frame
  for (let i = 0; i < 28; i++) { const yy = 20 + sh + i * (h - sh - 40) / 27; for (const xx of [f / 2 + 2, w - f / 2 - 2]) { g.beginPath(); g.arc(xx, yy, 2.4, 0, 7); g.fillStyle = shade(STONE, -0.32); g.fill(); } }
  // the parchment field
  archPath(g, 2 + f, 20 + f + 6, w - 4 - f * 2, h - 22 - f * 2 - 6, sh - 12); const pa = g.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.5, h * 0.7); pa.addColorStop(0, '#fbecc8'); pa.addColorStop(1, '#e2c48e'); g.fillStyle = pa; g.fill(); ink(g, 2);
  g.save(); archPath(g, 2 + f, 20 + f + 6, w - 4 - f * 2, h - 22 - f * 2 - 6, sh - 12); g.clip();
  washBlooms(g, w, h, 7, ['#e8b060', '#c89060', '#fff6e0'], 73, 0.16, 0.3); g.globalAlpha = 0.4; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  g.restore();
  // an inked border of small lotus-buds just inside the field
  g.strokeStyle = 'rgba(122,42,16,.45)'; g.lineWidth = 1.2; archPath(g, 2 + f + 8, 20 + f + 16, w - 4 - f * 2 - 16, h - 22 - f * 2 - 24, sh - 22); g.setLineDash([2, 6]); g.stroke(); g.setLineDash([]);
}
function drawResults(S) {
  const R = S.result, last = S.lv.i >= LEVELS.length - 1, a = R.anim || 0, portrait = H > W;
  ctx.fillStyle = 'rgba(20,10,20,.55)'; ctx.fillRect(0, 0, W, H);
  const cw = Math.min(440, W - 28), ch = 470, cx = portrait ? W / 2 : W / 2 + 60, cy = portrait ? H * 0.56 : H / 2 + 6, x0 = cx - cw / 2, y0 = cy - ch / 2;
  // warm rays fanning from behind the arch, slowly turning
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, y0 + 110); ctx.rotate(a * 0.05);
  const reach = Math.max(W, H) * 0.8, fade = Math.min(1, a * 1.5);
  for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); const gr = ctx.createLinearGradient(0, 0, reach, 0); gr.addColorStop(0, `rgba(255,190,90,${0.13 * fade})`); gr.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(reach, -reach * 0.09); ctx.lineTo(reach, reach * 0.09); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // marigold petals drifting down
  for (let i = 0; i < 26; i++) {
    const px = hrand(i * 3 + 7) * W + Math.sin(a * 1.3 + i) * 18, py = ((a * (40 + hrand(i * 3 + 8) * 50) + hrand(i * 3 + 9) * (H + 40)) % (H + 40)) - 20, rot = a * 2 + i;
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, 7); ctx.fillStyle = i % 3 ? '#f6a21a' : '#e8601a'; ctx.globalAlpha = 0.85; ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
  // the arch itself, rising into place
  const rise = Math.max(0, 1 - a * 3), pl = stamp('plaque', 440, 470, paintPlaque, 0);
  ctx.save(); ctx.translate(0, rise * rise * 40); ctx.globalAlpha = 1 - rise;
  ctx.fillStyle = 'rgba(10,4,8,.4)'; ctx.beginPath(); ctx.ellipse(cx, y0 + ch + 2, cw * 0.46, 10, 0, 0, 7); ctx.fill();
  ctx.drawImage(pl.c, x0, y0, cw, ch);
  const INKR = '#5a1e0c', halo = 'rgba(255,244,220,.7)';
  txt(last ? 'Free of the baoli!' : 'Veera climbs on!', cx, y0 + 140, portrait ? 30 : 36, '#8a2a10', 'center', '800', SERIF, halo);
  txt(last ? 'The Senapati is beaten, the stair open.' : `${S.L.name} is behind her`, cx, y0 + 176, 16, INKR, 'center', '700', SANS, halo);
  // the stars pop in one by one
  for (let k = 0; k < 3; k++) {
    const t0 = 0.45 + k * 0.28, u = Math.max(0, Math.min(1, (a - t0) / 0.3)), got = R.stars > k, sc = got ? 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2) : 1, sx = cx - 64 + k * 64, sy = y0 + 236;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(got ? Math.max(0.01, sc) : 1, got ? Math.max(0.01, sc) : 1);
    if (got && u > 0) { const gl = ctx.createRadialGradient(0, 0, 4, 0, 0, 40); gl.addColorStop(0, 'rgba(255,220,120,.6)'); gl.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = gl; ctx.fillRect(-40, -40, 80, 80); }
    if (got && u > 0) { starShape(0, 0, 25, true); ctx.beginPath(); ctx.ellipse(-7, -8, 4, 2, -0.6, 0, 7); ctx.fillStyle = 'rgba(255,255,240,.8)'; ctx.fill(); }
    else { ctx.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 11 : 25; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fillStyle = 'rgba(122,70,30,.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(122,42,16,.5)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
    if (got && u > 0 && u < 1) for (let s = 0; s < 8; s++) { const an = s * Math.PI / 4, d = 24 + u * 26; ctx.fillStyle = `rgba(255,210,90,${1 - u})`; ctx.beginPath(); ctx.arc(sx + Math.cos(an) * d, sy + Math.sin(an) * d, 2.5, 0, 7); ctx.fill(); }
  }
  const mm = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
  txt(`time ${mm(R.time)}  (par ${mm(S.L.par)})   ·   deaths ${R.deaths}`, cx, y0 + 290, 16, INKR, 'center', '800', SANS, halo);
  txt('stars: climb out · no deaths · under par', cx, y0 + 314, 13, 'rgba(90,30,12,.75)', 'center', '600', SANS, 'rgba(0,0,0,0)');
  const bx = cx - 130, by = y0 + 334;
  if (!last) button('next', bx, by, 260, 52, 'Next storey', true); else button('retry', bx, by, 260, 52, 'Play again', true);
  button(last ? 'map' : 'retry', bx, by + 60, 125, 42, last ? 'Map' : 'Again', false, { size: 17 });
  button(last ? 'back' : 'map', bx + 135, by + 60, 125, 42, last ? 'Title' : 'Map', false, { size: 17 });
  ctx.restore();
  // Veera beside the arch, talwar raised
  const vx = portrait ? cx : x0 - 70, vy = portrait ? y0 + 6 : y0 + ch - 6, vs = portrait ? 1.3 : 1.8;
  if (!portrait || y0 > 150) {
    ctx.fillStyle = 'rgba(10,4,8,.35)'; ctx.beginPath(); ctx.ellipse(vx, vy + 2, 28 * vs, 5 * vs, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(vx, vy); ctx.scale(vs, vs); painted(ctx, 0, vs * fit.r, 0, 0, 160, 150, g => drawFighter(g, 'veera', a < 0.5 ? 'up' : 'wind', a, 0, 1)); ctx.restore();
  }
}

// ---- Figures: every figure with its name ----------------------------------------------------------------------------
function drawFigures(t) {
  ctx.fillStyle = '#e8d2a8'; ctx.fillRect(0, 0, W, H);
  const f = (who, pose, k = 0) => g => drawFighter(g, who, pose, t, k, 1);
  const items = [
    ['Veera', f('veera', 'idle')], ['Veera running', g => drawFighter(g, 'veera', 'run', t * 12, 0, 0.8)], ['Veera hanging', f('veera', 'hang')], ['Veera on guard', f('veera', 'duel')], ['Veera strikes', f('veera', 'strike')], ['Veera parries', f('veera', 'parry')],
    ['sipahi (guard)', f('sipahi', 'duel')], ['sipahi winds up', f('sipahi', 'wind')], ['chor (katar)', f('chor', 'duel')], ['pahalwan (gada)', f('pahalwan', 'duel')], ['Senapati (shield)', f('senapati', 'duel')], ['Senapati strikes', f('senapati', 'strike')],
    ['floor spears', g => { g.drawImage(slabStamp('x', 0).c, -32, 0, 64, 22); drawSpears(g, 0, 0, 1); }], ['pendulum blade', g => drawBlade(g, 0, -118, Math.sin(t * 2) * 0.8)], ['jaali gate', g => drawGate(g, 0, 0, 0)], ['lever', g => drawLever(g, 0, 0, 0)], ['makara dart spout', g => { g.drawImage(wallStamp(0).c, -64, -100, 40, 80); drawSpout(g, -24, -60, 1); }], ['cracked slab', g => g.drawImage(slabStamp('L', 0).c, -32, -12, 64, 22)],
    ['lota (+1 flame)', g => drawLota(g, 0, 0, false, t)], ['golden lota', g => drawLota(g, 0, 0, true, t)], ['chaabi (key)', g => drawKey(g, 0, 0, t)], ['diya checkpoint', g => drawDiyaNiche(g, 0, 0, t, true)], ['mashaal torch', g => drawTorch(g, 0, -40, t)], ['the stair out', g => drawExit(g, 0, 0, t, true)],
  ];
  const cols = W > H ? 6 : 3, cw = W / cols, rows = Math.ceil(items.length / cols), rh = (H - 50) / rows;
  txt('Baoli: every figure', W / 2, 24, 22, '#3a2010', 'center', '800', SERIF, 'rgba(255,246,224,.8)');
  items.forEach(([name, fn], i) => {
    const x = (i % cols + 0.5) * cw, y = 50 + Math.floor(i / cols) * rh + rh * 0.8, sc = Math.min(1.1, rh / 150);
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); fn(ctx); ctx.restore();
    txt(name, x, y + 14, 13, '#3a2010', 'center', '700', SANS, 'rgba(255,246,224,.8)');
  });
}
