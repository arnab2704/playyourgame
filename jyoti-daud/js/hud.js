// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does carrying a fragile lamp flame through a lane runner, where the flame is both your life and your light, make each run tense enough to chase across eight mythic lands?
// Date: 2026-12-14
// hud.js: 2D drawing helpers, the in-run HUD and every screen: title, map, boons, shringar, pause, results.
'use strict';

const GOLD = '#ffd66b', INK = '#f6ecd6', DIM = '#d9ccb4', LIME = '#c8e86a'; // cream text, gold and lime highlights
function text(s, x, y, size, c, align = 'center', weight = '600', font = FONT) {
  ctx.fillStyle = c; ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function shadowText(s, x, y, size, c, align = 'center', weight = '800', font = FONT) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 2; text(s, x, y, size, c, align, weight, font); ctx.restore();
}
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
// painted glass: a dark translucent card, a soft light along its top, a thin cream edge
function glass(x, y, w, h, r, a = 0.74) {
  rrect(x, y, w, h, r); ctx.fillStyle = `rgba(22,16,32,${a})`; ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,248,230,.13)'); g.addColorStop(0.42, 'rgba(255,248,230,0)'); ctx.fillStyle = g; ctx.fill();
}
function panel(x, y, w, h, edge = 'rgba(246,236,214,.3)') { glass(x, y, w, h, 18, 0.8); ctx.strokeStyle = edge; ctx.lineWidth = 1.5; ctx.stroke(); }
// paper grain over the picture, under the HUD (low detail leaves it out)
let paperPat = null;
function paperOverlay() {
  if (LITE || !(tune.paint_grain > 0)) return;
  paperPat = paperPat || ctx.createPattern(PAPER, 'repeat');
  ctx.globalAlpha = tune.paint_grain; ctx.fillStyle = paperPat; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
}
function button(id, x, y, w, h, label, primary, o = {}) {
  ui.push({ id, x, y, w, h });
  const on = o.selected;
  rrect(x, y, w, h, Math.min(16, h / 2));
  if (o.disabled) { ctx.fillStyle = 'rgba(22,16,32,.5)'; ctx.fill(); }
  else if (primary) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe38f'); g.addColorStop(1, '#f6b84a'); ctx.fillStyle = g; ctx.fill(); }
  else { glass(x, y, w, h, Math.min(16, h / 2), on ? 0.82 : 0.66); if (on) { ctx.fillStyle = 'rgba(255,214,107,.14)'; ctx.fill(); } }
  rrect(x, y, w, h, Math.min(16, h / 2));
  ctx.strokeStyle = primary ? '#fff0c0' : on ? GOLD : 'rgba(246,236,214,.3)'; ctx.lineWidth = on ? 3 : 1.5; ctx.stroke();
  const tc = o.disabled ? 'rgba(246,236,214,.4)' : primary ? '#2a1c1a' : INK;
  if (o.sub) { text(label, x + w / 2, y + h / 2 - 9, o.size || 20, tc, 'center', '800'); text(o.sub, x + w / 2, y + h / 2 + 14, 13, primary ? '#5a3a1a' : DIM, 'center', '600'); }
  else text(label, x + w / 2, y + h / 2 + 1, o.size || 20, tc, 'center', '800');
}
function star(x, y, r, filled, col = '#ffd23a') {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath();
  ctx.fillStyle = filled ? col : 'rgba(255,255,255,.12)'; ctx.fill(); ctx.strokeStyle = filled ? '#8a5a10' : 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function lock(x, y, s) { ctx.strokeStyle = DIM; ctx.lineWidth = s * 0.16; ctx.beginPath(); ctx.arc(x, y - s * 0.25, s * 0.32, Math.PI, 0); ctx.stroke(); rrect(x - s * 0.45, y - s * 0.25, s * 0.9, s * 0.7, 3); ctx.fillStyle = DIM; ctx.fill(); }
// a 2D diya with its flame: the flame meter and the gate button
function diyaIcon(x, y, s, k, col = '#c9973a') {
  const fh = s * (0.45 + k * 0.9);
  if (k > 0) {
    const g = ctx.createRadialGradient(x, y - fh * 0.5, 1, x, y - fh * 0.5, s * (0.8 + k));
    g.addColorStop(0, `rgba(255,190,90,${0.35 + k * 0.35})`); g.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - s * 2, y - s * 2.5, s * 4, s * 4);
    ctx.beginPath(); ctx.moveTo(x, y - fh - s * 0.1); ctx.quadraticCurveTo(x + s * 0.32, y - fh * 0.4, x, y - s * 0.05); ctx.quadraticCurveTo(x - s * 0.32, y - fh * 0.4, x, y - fh - s * 0.1); ctx.fillStyle = '#ff9a2a'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y - fh * 0.7); ctx.quadraticCurveTo(x + s * 0.16, y - fh * 0.3, x, y - s * 0.08); ctx.quadraticCurveTo(x - s * 0.16, y - fh * 0.3, x, y - fh * 0.7); ctx.fillStyle = '#fff2b0'; ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(x - s * 0.75, y); ctx.quadraticCurveTo(x, y + s * 0.75, x + s * 0.75, y); ctx.quadraticCurveTo(x + s * 0.95, y - s * 0.12, x + s * 0.7, y - s * 0.05); ctx.lineTo(x - s * 0.75, y); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function gheeIcon(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * 0.75, y, x, y + s * 0.6); ctx.quadraticCurveTo(x - s * 0.75, y, x, y - s); ctx.fillStyle = '#ffc83a'; ctx.fill(); ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 1.2; ctx.stroke(); }
function arrow(x, y, s, dir, col) { ctx.save(); ctx.translate(x, y); ctx.rotate({ up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[dir]); ctx.beginPath(); ctx.moveTo(-s, -s * 0.22); ctx.lineTo(s * 0.2, -s * 0.22); ctx.lineTo(s * 0.2, -s * 0.6); ctx.lineTo(s, 0); ctx.lineTo(s * 0.2, s * 0.6); ctx.lineTo(s * 0.2, s * 0.22); ctx.lineTo(-s, s * 0.22); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
// each land's emblem, drawn for the map
function emblem(i, x, y, r) {
  const L = LANDS[i]; ctx.save(); ctx.translate(x, y); ctx.fillStyle = L.accent; ctx.strokeStyle = L.accent; ctx.lineWidth = 2.5;
  const s = r * 0.55;
  if (i === 0) { ctx.beginPath(); ctx.moveTo(-s * 0.6, s * 0.6); ctx.quadraticCurveTo(-s * 0.5, -s * 0.3, 0, -s); ctx.quadraticCurveTo(s * 0.5, -s * 0.3, s * 0.6, s * 0.6); ctx.fill(); ctx.fillRect(-s * 0.9, s * 0.55, s * 1.8, s * 0.2); }
  else if (i === 1) { ctx.fillRect(-s * 0.1, 0, s * 0.2, s * 0.8); ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.6, 0, 7); ctx.fill(); }
  else if (i === 2) { ctx.beginPath(); ctx.moveTo(-s, s * 0.7); ctx.lineTo(-s * 0.3, -s * 0.6); ctx.lineTo(0, -s * 0.1); ctx.lineTo(s * 0.4, -s * 0.8); ctx.lineTo(s, s * 0.7); ctx.fill(); }
  else if (i === 3) { ctx.fillRect(-s * 0.6, -s * 0.1, s * 1.2, s * 0.8); ctx.beginPath(); ctx.arc(0, -s * 0.1, s * 0.6, Math.PI, 0); ctx.fill(); ctx.fillRect(-s * 0.06, -s, s * 0.12, s * 0.4); }
  else if (i === 4) { ctx.beginPath(); ctx.arc(0, 0, s * 0.75, 0, 7); ctx.stroke(); for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * 0.785) * s * 0.75, Math.sin(k * 0.785) * s * 0.75); ctx.stroke(); } }
  else if (i === 5) { for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-s, -s * 0.3 + k * s * 0.5); ctx.quadraticCurveTo(-s * 0.5, -s * 0.7 + k * s * 0.5, 0, -s * 0.3 + k * s * 0.5); ctx.quadraticCurveTo(s * 0.5, s * 0.1 + k * s * 0.5, s, -s * 0.3 + k * s * 0.5); ctx.stroke(); } }
  else if (i === 6) { ctx.beginPath(); ctx.moveTo(-s, s * 0.7); ctx.lineTo(0, -s * 0.9); ctx.lineTo(s, s * 0.7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-s * 0.32, -s * 0.38); ctx.lineTo(0, -s * 0.9); ctx.lineTo(s * 0.32, -s * 0.38); ctx.fill(); }
  else { for (let k = 0; k < 8; k++) { ctx.save(); ctx.rotate(k * Math.PI / 4); ctx.beginPath(); ctx.ellipse(0, -s * 0.5, s * 0.2, s * 0.48, 0, 0, 7); ctx.fill(); ctx.restore(); } ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, 7); ctx.fill(); }
  ctx.restore();
}
function veil(a) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(14,10,24,${a})`); g.addColorStop(0.5, `rgba(14,10,24,${a * 0.4})`); g.addColorStop(1, `rgba(14,10,24,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
const backKey = () => pressed('Escape') || pressed('Backspace');

// ---- The screens ----------------------------------------------------------------------------
const screens = {
  figures: { update() {}, draw() {} },

  title: {
    update() {
      if (pressed('Enter') || pressed('Space') || clicked('play')) { sfx.click(); startRun('level', nextLevel()); }
      else if (clicked('map')) { sfx.click(); selLand = levelLand(nextLevel()); scene = 'map'; }
      else if (pressed('Tab')) { selLand = levelLand(nextLevel()); scene = 'map'; }
    },
    draw() {
      veil(0.55);
      const cx = W / 2, ty = PORTRAIT ? H * 0.2 : 150;
      ctx.save(); ctx.shadowColor = 'rgba(255,150,50,.8)'; ctx.shadowBlur = 30; text('Jyoti Daud', cx, ty, PORTRAIT ? 76 : 96, GOLD, 'center', '700', SERIF); ctx.restore();
      text('Carry the last flame from Kashi to Shambhala', cx, ty + 64, PORTRAIT ? 19 : 26, INK, 'center', '600', SERIF);
      text('A storm of darkness is right behind you', cx, ty + 96, PORTRAIT ? 15 : 18, DIM, 'center', '500');
      const n = nextLevel(), sp = levelSpec(n), bw = PORTRAIT ? 380 : 300, by = PORTRAIT ? H * 0.62 : 470;
      button('play', cx - bw / 2, by, bw, 70, 'Play', true, { sub: `${LANDS[sp.land].name} · level ${sp.stage + 1} of 3`, size: 26 });
      button('map', cx - bw / 2, by + 86, bw, 54, 'Journey map');
      const lines = COARSE ? ['Swipe left or right to change lane, up to jump, down to slide', 'Tap LIGHT near a gate to light it'] : ['Arrows or WASD: lanes, jump (Up / Space), slide (Down)', 'E: light a lamp gate · P: pause · M: mute · Enter: play'];
      lines.forEach((l, i) => text(l, cx, (PORTRAIT ? H - 110 : H - 58) + i * 24, PORTRAIT ? 14 : 17, DIM, 'center', '600'));
      text(`${totalStars()} of ${LEVELS * 3} stars`, W - 24, 34, 18, GOLD, 'right', '700');
    },
  },

  map: {
    update() {
      if (backKey() || clicked('back')) { scene = 'title'; return; }
      const maxLand = LANDS.findIndex((_, i) => !unlocked(i * 3)); const top = maxLand < 0 ? 7 : maxLand - 1;
      if (pressed('ArrowRight') || pressed('KeyD')) selLand = Math.min(top, selLand + 1);
      if (pressed('ArrowLeft') || pressed('KeyA')) selLand = Math.max(0, selLand - 1);
      for (let i = 0; i < 8; i++) if (clicked('land' + i) && unlocked(i * 3)) { selLand = i; sfx.click(); }
      for (let j = 0; j < 3; j++) if (clicked('lvl' + j) && unlocked(selLand * 3 + j)) { selLevel = selLand * 3 + j; lastPick = 'level'; sfx.click(); scene = 'prep'; }
      if (pressed('Enter')) { let j = 0; while (j < 2 && (save.stars[selLand * 3 + j] || 0) > 0 && unlocked(selLand * 3 + j + 1)) j++; selLevel = selLand * 3 + j; lastPick = 'level'; scene = 'prep'; }
      if (clicked('endless') && endlessOpen()) { lastPick = 'endless'; scene = 'prep'; }
      if (clicked('daily') && endlessOpen()) { lastPick = 'daily'; scene = 'prep'; }
      if (clicked('shringar')) { scene = 'shringar'; }
    },
    draw() {
      veil(0.7);
      text('The journey', W / 2, 40, 34, GOLD, 'center', '700', SERIF);
      text('Kashi to Shambhala', W / 2, 74, 17, DIM, 'center', '600');
      text(`${totalStars()} stars`, W - 24, 40, 19, GOLD, 'right', '800');
      const cols = PORTRAIT ? 2 : 4, rad = PORTRAIT ? 48 : 42;
      const pts = LANDS.map((_, i) => {
        const r = Math.floor(i / cols), c0 = i % cols, c = r % 2 ? cols - 1 - c0 : c0;
        return PORTRAIT ? { x: W * (0.27 + c * 0.46), y: 150 + r * 150 } : { x: W * 0.5 + (c - 1.5) * Math.min(270, W * 0.2), y: 140 + r * 150 };
      });
      ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,210,122,.45)'; ctx.lineWidth = 4; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]);
      pts.forEach((p, i) => {
        const open = unlocked(i * 3), sel = i === selLand;
        ui.push({ id: 'land' + i, x: p.x - rad, y: p.y - rad, w: rad * 2, h: rad * 2 });
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 7); ctx.fillStyle = open ? 'rgba(24,18,34,.86)' : 'rgba(18,14,24,.7)'; ctx.fill(); ctx.fillStyle = 'rgba(255,248,230,.08)'; ctx.beginPath(); ctx.arc(p.x, p.y - rad * 0.2, rad * 0.78, Math.PI * 1.1, Math.PI * 1.9); ctx.fill(); ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 7);
        ctx.lineWidth = sel ? 5 : 2.5; ctx.strokeStyle = sel ? GOLD : open ? LANDS[i].accent : 'rgba(255,255,255,.2)'; ctx.stroke();
        if (open) emblem(i, p.x, p.y - 4, rad); else lock(p.x, p.y, rad * 0.5);
        text(LANDS[i].name, p.x, p.y + rad + 16, PORTRAIT ? 17 : 16, open ? INK : 'rgba(255,244,224,.45)', 'center', '800');
        for (let j = 0; j < 3; j++) star(p.x - 18 + j * 18, p.y + rad + 36, 7, (save.stars[i * 3 + j] || 0) > 0 ? 1 : 0);
      });
      // the chosen land's three levels
      const L = LANDS[selLand], py = PORTRAIT ? 150 + 4 * 150 - 20 : 446, pw = Math.min(W - 40, 760), px = (W - pw) / 2;
      panel(px, py, pw, PORTRAIT ? 200 : 152);
      text(`${L.name}: ${L.sub}`, px + pw / 2, py + 26, 20, L.accent, 'center', '800');
      const bw = (pw - 80) / 3;
      for (let j = 0; j < 3; j++) {
        const i = selLand * 3 + j, open = unlocked(i), st = save.stars[i] || 0, bx = px + 20 + j * (bw + 20), by = py + 50;
        button('lvl' + j, bx, by, bw, PORTRAIT ? 120 : 74, open ? `Level ${j + 1}` : 'Locked', open && !st, { disabled: !open, sub: open ? `${Math.round(levelSpec(i).length)} m` : 'finish the one before', size: 22 });
        if (open) for (let k = 0; k < 3; k++) star(bx + bw / 2 - 22 + k * 22, by + (PORTRAIT ? 135 : 87), 7, k < st);
      }
      const ry = PORTRAIT ? Math.max(py + 292, H - 110) : H - 98, rbw = PORTRAIT ? (W - 50) / 2 - 7 : Math.min(200, (W - 80) / 4 - 12);
      const row = [['endless', endlessOpen() ? 'Endless' : 'Endless', endlessOpen() ? `best ${save.best} m` : 'clear Kashi first'], ['daily', 'Daily journey', endlessOpen() ? (save.daily.date === String(dailyKey()) ? `today ${save.daily.best}` : 'new today') : 'clear Kashi first'], ['shringar', 'Dress up', 'outfits and lamps'], ['back', 'Back', '']];
      const per = PORTRAIT ? 2 : 4, rx = W / 2 - (per * (rbw + 14) - 14) / 2;
      row.forEach(([id, l, s], k) => button(id, rx + (k % per) * (rbw + 14), ry + Math.floor(k / per) * 72 - (PORTRAIT ? 72 : 0), rbw, 62, l, false, { sub: s || undefined, disabled: (id === 'endless' || id === 'daily') && !endlessOpen(), size: 19 }));
    },
  },

  prep: {
    update() {
      if (backKey() || clicked('back')) { scene = 'map'; return; }
      for (let i = 0; i < BOONS.length; i++) if (clicked('boon' + i) && boonOK(i)) { save.boon = i; persist(); sfx.click(); }
      if (pressed('ArrowRight')) { let b = save.boon + 1; while (b < BOONS.length && !boonOK(b)) b++; if (b < BOONS.length) save.boon = b; }
      if (pressed('ArrowLeft')) { let b = save.boon - 1; while (b > 0 && !boonOK(b)) b--; save.boon = Math.max(0, b); }
      if (pressed('Enter') || clicked('go')) { persist(); lastPick === 'level' ? startRun('level', selLevel) : startRun(lastPick); }
    },
    draw() {
      veil(0.72);
      const what = lastPick === 'level' ? `${LANDS[levelLand(selLevel)].name} · level ${selLevel % 3 + 1}` : lastPick === 'daily' ? 'The daily journey' : 'Endless journey';
      text(what, W / 2, 60, 30, GOLD, 'center', '700', SERIF);
      text('Choose a boon for this run', W / 2, 100, 19, INK, 'center', '600');
      const cols = PORTRAIT ? 2 : 4, cw = PORTRAIT ? (W - 60) / 2 : Math.min(240, (W - 100) / 4), ch = PORTRAIT ? 170 : 160;
      const x0 = W / 2 - (cols * (cw + 20) - 20) / 2;
      BOONS.forEach((b, i) => {
        const c = i % cols, r = Math.floor(i / cols), x = x0 + c * (cw + 20), y = 140 + r * (ch + 20), ok = boonOK(i), sel = save.boon === i;
        ui.push({ id: 'boon' + i, x, y, w: cw, h: ch });
        panel(x, y, cw, ch, sel ? GOLD : 'rgba(255,230,190,.25)');
        if (sel) { ctx.lineWidth = 4; ctx.strokeStyle = GOLD; rrect(x, y, cw, ch, 18); ctx.stroke(); }
        text(b.name, x + cw / 2, y + 40, 22, ok ? INK : 'rgba(255,244,224,.45)', 'center', '800');
        wrapText(b.text, x + cw / 2, y + 78, cw - 30, 16, ok ? DIM : 'rgba(216,200,176,.5)');
        if (!ok) { lock(x + cw / 2 - 30, y + ch - 30, 18); text(`${b.need} stars`, x + cw / 2 + 8, y + ch - 30, 15, DIM, 'left', '700'); }
        else if (sel) text('Chosen', x + cw / 2, y + ch - 28, 16, LIME, 'center', '800');
      });
      const by = 140 + Math.ceil(BOONS.length / cols) * (ch + 20) + 20;
      button('go', W / 2 - 160, by, 320, 66, 'Start', true, { size: 26 });
      button('back', W / 2 - 160, by + 80, 320, 50, 'Back');
    },
  },

  shringar: {
    update() {
      if (backKey() || clicked('back')) { scene = 'map'; return; }
      OUTFITS.forEach((o, i) => { if (clicked('out' + i) && totalStars() >= o.need) { save.outfit = i; persist(); runner.userData.dress(); sfx.click(); } });
      LAMPS.forEach((o, i) => { if (clicked('lamp' + i) && totalStars() >= o.need) { save.lamp = i; persist(); runner.userData.dress(); sfx.click(); } });
    },
    draw() {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,4,14,.75)'); g.addColorStop(0.45, 'rgba(8,4,14,0)'); g.addColorStop(0.6, 'rgba(8,4,14,.55)'); g.addColorStop(1, 'rgba(8,4,14,.9)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      text('Dress up', W / 2, 46, 34, GOLD, 'center', '700', SERIF);
      text('Dress the messenger and choose the lamp. More unlock as you earn stars.', W / 2, 82, 16, DIM, 'center', '600');
      const y1 = PORTRAIT ? H * 0.6 : H - 300, sw = Math.min(150, (W - 60) / 5 - 10);
      text('Outfit', W / 2, y1 - 22, 18, INK, 'center', '800');
      OUTFITS.forEach((o, i) => { const x = W / 2 - (OUTFITS.length * (sw + 10) - 10) / 2 + i * (sw + 10), ok = totalStars() >= o.need; swatch('out' + i, x, y1, sw, 86, o.name, [o.kurta, o.scarf, o.dhoti], ok, save.outfit === i, o.need); });
      const y2 = y1 + 128;
      text('Lamp', W / 2, y2 - 22, 18, INK, 'center', '800');
      LAMPS.forEach((o, i) => { const x = W / 2 - (LAMPS.length * (sw + 10) - 10) / 2 + i * (sw + 10), ok = totalStars() >= o.need; swatch('lamp' + i, x, y2, sw, 86, o.name, [o.col], ok, save.lamp === i, o.need, true); });
      button('back', W / 2 - 130, y2 + 100, 260, 52, 'Done');
    },
  },

  play: {
    update(dt) {
      if (pressed('KeyP') || pressed('Escape') || clicked('pause')) { if (run.out <= 0 && run.finishT <= 0) { scene = 'pause'; return; } }
      updateRun(dt);
    },
    draw() { drawHUD(); },
  },

  pause: {
    update() {
      if (pressed('KeyP') || pressed('Escape') || clicked('resume') || pressed('Enter')) scene = 'play';
      else if (pressed('KeyR') || clicked('restart')) retry();
      else if (clicked('tomap')) { showcase(run.mode === 'level' ? run.spec.land : 0); scene = 'map'; }
    },
    draw() {
      drawHUD(true); veil(0.6);
      text('Paused', W / 2, H / 2 - 130, 44, GOLD, 'center', '700', SERIF);
      button('resume', W / 2 - 150, H / 2 - 70, 300, 64, 'Resume', true, { size: 24 });
      button('restart', W / 2 - 150, H / 2 + 8, 300, 54, 'Restart level');
      button('tomap', W / 2 - 150, H / 2 + 76, 300, 54, 'Journey map');
    },
  },

  results: {
    update() {
      const r = run.result, hasNext = r.mode === 'level' && run.spec.index < LEVELS - 1;
      if (pressed('Enter') || clicked('next')) { if (hasNext) startRun('level', run.spec.index + 1); else retry(); }
      else if (pressed('KeyR') || clicked('again')) retry();
      else if (backKey() || clicked('tomap')) { showcase(run.mode === 'level' ? run.spec.land : 0); selLand = run.mode === 'level' ? levelLand(Math.min(LEVELS - 1, run.spec.index + 1)) : selLand; scene = 'map'; }
    },
    draw() {
      veil(0.55);
      const r = run.result, final = r.mode === 'level' && run.spec.final, hasNext = r.mode === 'level' && run.spec.index < LEVELS - 1;
      const pw = Math.min(W - 40, 620), px = (W - pw) / 2, py = PORTRAIT ? H * 0.2 : 60, ph = 560;
      panel(px, py, pw, ph);
      const head = final ? 'Shambhala is lit!' : r.mode === 'daily' ? 'Daily journey complete' : `${LANDS[run.spec.land].name} ${run.spec.stage + 1} complete`;
      ctx.save(); ctx.shadowColor = 'rgba(255,150,50,.7)'; ctx.shadowBlur = 18; text(head, W / 2, py + 52, 36, GOLD, 'center', '700', SERIF); ctx.restore();
      if (final) text('The great lamp burns. The journey is complete.', W / 2, py + 92, 18, INK, 'center', '600', SERIF);
      if (r.mode === 'level') for (let k = 0; k < 3; k++) star(W / 2 - 70 + k * 70, py + 150, 28, k < r.stars);
      const rows = [['Score', r.score.toLocaleString()], ['Flame left', Math.round(r.flame * 100) + '%'], ['Ghee gathered', r.ghee], ['Lamp gates lit', `${r.gatesLit} of ${r.gatesSeen}`]];
      rows.forEach(([a, b], i) => { const y = py + 220 + i * 40; text(a, px + 60, y, 20, DIM, 'left', '600'); text(String(b), px + pw - 60, y, 22, INK, 'right', '800'); });
      const tip = r.mode !== 'level' ? (r.best ? 'A new best for today!' : `Today's best: ${save.daily.best}`) : r.stars < 2 ? `Finish with ${Math.round(tune.star2_flame * 100)}% flame for a second star` : r.stars < 3 ? 'Light every lamp gate for the third star' : 'Three stars!';
      text(tip, W / 2, py + 390, 17, LIME, 'center', '700');
      const bw = (pw - 80) / 3, by = py + 430;
      if (hasNext) { button('next', px + 20, by, bw, 62, 'Next', true, { size: 22 }); button('again', px + 40 + bw, by, bw, 62, 'Again'); }
      else button('again', px + 20, by, bw * 2 + 20, 62, 'Run again', true, { size: 22 });
      button('tomap', px + 60 + bw * 2, by, bw, 62, 'Map');
      text(hasNext ? 'Enter: next level · R: again' : 'Enter or R: run again', W / 2, by + 90, 15, DIM, 'center', '600');
    },
  },

  over: {
    update() {
      if (pressed('Enter') || pressed('KeyR') || clicked('retry')) retry();
      else if (backKey() || clicked('tomap')) { showcase(run.mode === 'level' ? run.spec.land : 0); scene = 'map'; }
    },
    draw() {
      ctx.fillStyle = 'rgba(4,2,8,.8)'; ctx.fillRect(0, 0, W, H);
      const r = run.result, pw = Math.min(W - 40, 560), px = (W - pw) / 2, py = PORTRAIT ? H * 0.25 : 90;
      panel(px, py, pw, 480, 'rgba(255,120,60,.5)');
      diyaIcon(W / 2, py + 92, 34, 0, '#6a4a2a');
      ctx.strokeStyle = 'rgba(200,190,210,.45)'; ctx.lineWidth = 3; ctx.beginPath(); const sx = W / 2 + 4, t0 = visT; ctx.moveTo(sx, py + 84); for (let i = 1; i < 12; i++) ctx.lineTo(sx + Math.sin(i * 0.9 + t0 * 2) * 7, py + 84 - i * 5); ctx.stroke();
      text('The flame went out', W / 2, py + 140, 36, '#ffb08a', 'center', '700', SERIF);
      text('The darkness swallowed the light. Gather ghee and light the gates.', W / 2, py + 180, PORTRAIT ? 13 : 16, DIM, 'center', '600');
      const rows = r.mode === 'level' ? [['You ran', `${r.dist} of ${Math.round(run.length)} m`], ['Score', r.score.toLocaleString()], ['Ghee gathered', r.ghee]]
        : [['You ran', `${r.dist} m`], ['Score', r.score.toLocaleString()], [r.mode === 'endless' ? 'Best run' : "Today's best", r.mode === 'endless' ? `${save.best} m${r.best ? '  (new!)' : ''}` : save.daily.best]];
      rows.forEach(([a, b], i) => { const y = py + 232 + i * 38; text(a, px + 60, y, 19, DIM, 'left', '600'); text(String(b), px + pw - 60, y, 21, INK, 'right', '800'); });
      button('retry', px + 30, py + 370, (pw - 80) * 0.6, 62, 'Try again', true, { size: 22 });
      button('tomap', px + 50 + (pw - 80) * 0.6, py + 370, (pw - 80) * 0.4, 62, 'Map');
    },
  },
};
function tr(s) { return window.PYG ? window.PYG.t(s) : s; } // the site's language layer, when there is one
function wrapText(s, x, y, maxW, size, col) {
  ctx.font = `600 ${size}px ${FONT}`; const words = tr(s).split(' '); let line = '', yy = y;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { text(line, x, yy, size, col); line = w; yy += size + 6; } else line = t; }
  if (line) text(line, x, yy, size, col);
}
function swatch(id, x, y, w, h, name, cols, ok, sel, need, lampLook) {
  ui.push({ id, x, y, w, h });
  glass(x, y, w, h, 14, 0.8); if (sel) { ctx.fillStyle = 'rgba(255,214,107,.14)'; ctx.fill(); }
  ctx.lineWidth = sel ? 3 : 1.5; ctx.strokeStyle = sel ? GOLD : 'rgba(246,236,214,.3)'; ctx.stroke();
  if (lampLook) diyaIcon(x + w / 2, y + 40, 16, ok ? 0.7 : 0, cols[0]);
  else cols.forEach((c, i) => { ctx.beginPath(); ctx.arc(x + w / 2 - 22 + i * 22, y + 32, 11, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.stroke(); });
  text(name, x + w / 2, y + 64, w < 110 ? 11 : 14, ok ? INK : 'rgba(255,244,224,.45)', 'center', '700');
  if (!ok) { ctx.fillStyle = 'rgba(8,4,14,.55)'; rrect(x, y, w, h, 14); ctx.fill(); lock(x + w / 2 - 22, y + 34, 16); text(`${need}`, x + w / 2 - 2, y + 34, 15, GOLD, 'left', '800'); star(x + w / 2 + 22, y + 34, 8, 1); }
}

// ---- The HUD during a run ---------------------------------------------------------------------
function drawHUD(paused) {
  const k = run.flame, t = visT;
  // darkness closes in as the flame weakens: Andhkaar's edge
  const inner = Math.max(W, H) * (0.12 + k * 0.42), outer = Math.max(W, H) * (0.55 + k * 0.4);
  const g = ctx.createRadialGradient(W / 2, H * 0.58, inner, W / 2, H * 0.58, outer);
  g.addColorStop(0, 'rgba(4,1,8,0)'); g.addColorStop(1, `rgba(4,1,8,${0.55 + (1 - k) * 0.4})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (k < 0.45) { // ember eyes at the edge of sight
    const a = (0.45 - k) / 0.45 * (0.6 + Math.sin(t * 3) * 0.2);
    [[W * 0.1, H * 0.22], [W * 0.9, H * 0.2]].forEach(([x, y], i) => { ctx.fillStyle = `rgba(255,80,20,${a})`; ctx.beginPath(); ctx.ellipse(x - 14, y, 9, 4, 0.2 * (i ? -1 : 1), 0, 7); ctx.ellipse(x + 14, y, 9, 4, -0.2 * (i ? -1 : 1), 0, 7); ctx.fill(); });
  }
  if (run.out > 0) { ctx.fillStyle = `rgba(2,0,4,${Math.min(0.92, run.out / 1.6)})`; ctx.fillRect(0, 0, W, H); }
  if (run.intro > 0) {
    const a = Math.min(1, run.intro * 2, (1.8 - run.intro) * 3);
    shadowText('The darkness rises!', W / 2, H * 0.3, PORTRAIT ? 54 : 60, `rgba(255,150,90,${a})`, 'center', '700', SERIF);
    shadowText(run.intro < 0.8 ? 'Run!' : 'Keep the flame alight', W / 2, H * 0.3 + 64, 30, `rgba(255,244,224,${a})`, 'center', '700', SERIF);
    return;
  }
  // top left: where you are
  const pad = 22;
  const where = run.mode === 'level' ? `${LANDS[run.spec.land].name} · ${run.spec.stage + 1}/3` : run.mode === 'daily' ? `Daily · ${LANDS[landAt(run.d)].name}` : `Endless · ${LANDS[landAt(run.d)].name}`;
  shadowText(where, pad, 30, 20, INK, 'left', '800');
  const bw = PORTRAIT ? W - 200 : Math.min(300, W * 0.24);
  if (run.length < 1e8) {
    glass(pad, 50, bw, 10, 5, 0.6); ctx.strokeStyle = 'rgba(246,236,214,.3)'; ctx.lineWidth = 1; ctx.stroke();
    rrect(pad, 50, Math.max(10, bw * clamp(run.d / run.length, 0, 1)), 10, 5); ctx.fillStyle = LANDS[run.spec.land].accent; ctx.fill();
    diyaIcon(pad + bw * clamp(run.d / run.length, 0, 1), 56, 7, 0.6);
  } else shadowText(`${Math.floor(run.d)} m · best ${save.best} m`, pad, 58, 16, DIM, 'left', '700');
  // the flame meter, centre top
  const fx = W / 2, fy = PORTRAIT ? 104 : 52, fw = PORTRAIT ? 280 : 260;
  glass(fx - fw / 2 + 30, fy - 8, fw - 30, 16, 8, 0.7);
  const fg = ctx.createLinearGradient(fx - fw / 2 + 30, 0, fx + fw / 2, 0); fg.addColorStop(0, '#ff5a1a'); fg.addColorStop(0.5, '#ffa030'); fg.addColorStop(1, '#fff0a0');
  rrect(fx - fw / 2 + 30, fy - 8, Math.max(16, (fw - 30) * k), 16, 8); ctx.fillStyle = k < 0.25 ? (Math.floor(t * 6) % 2 ? '#ff3a1a' : '#ff8a3a') : fg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,190,.5)'; ctx.lineWidth = 1.5; rrect(fx - fw / 2 + 30, fy - 8, fw - 30, 16, 8); ctx.stroke();
  diyaIcon(fx - fw / 2 + 10, fy + 6, 16, k, (LAMPS[save.lamp] || LAMPS[0]).col);
  if (run.shield > 0) { ctx.strokeStyle = `rgba(255,220,120,${0.6 + Math.sin(t * 10) * 0.3})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(fx - fw / 2 + 10, fy - 4, 22, 0, 7); ctx.stroke(); shadowText(`Shield ${run.shield.toFixed(1)}s`, fx, fy + 26, 15, GOLD, 'center', '800'); }
  else if (run.wind > 0) shadowText(run.slideT > 0 ? 'Shielding the flame' : 'Gust! Slide to shield', fx, fy + 26, 15, '#ffe2c0', 'center', '800');
  // top right: score, ghee, pause
  const rx = W - pad;
  button('pause', rx - 56, 12, 56, 56, '', false);
  ctx.fillStyle = INK; ctx.fillRect(rx - 36, 28, 6, 24); ctx.fillRect(rx - 24, 28, 6, 24);
  shadowText(Math.floor(run.score).toLocaleString(), rx - 72, 30, 24, INK, 'right', '800');
  gheeIcon(rx - 140, 58, 8); shadowText(String(run.ghee), rx - 72, 58, 17, '#ffd27a', 'right', '800');
  // the message of the moment
  if (run.msgT > 0 && run.msg) {
    const a = Math.min(1, run.msgT * 2), y = PORTRAIT ? 160 : 118;
    const ms = PORTRAIT ? 17 : 22; ctx.globalAlpha = a; ctx.font = `700 ${ms}px ${FONT}`; const w = Math.min(W - 20, ctx.measureText(run.msg).width + 40);
    glass(W / 2 - w / 2, y - 22, w, 44, 22, 0.78); ctx.strokeStyle = 'rgba(246,236,214,.32)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(run.msg, W / 2, y, ms, INK, 'center', '700'); ctx.globalAlpha = 1;
  }
  // the gate button
  if (!paused && gateReady()) {
    const r = PORTRAIT ? 78 : 64, bx = W - r - 34, by = H - r - (PORTRAIT ? 90 : 40), pulse = 1 + Math.sin(t * 8) * 0.05;
    ui.push({ id: 'diya', x: bx - r, y: by - r, w: r * 2, h: r * 2 });
    ctx.beginPath(); ctx.arc(bx, by, r * pulse, 0, 7); const bg = ctx.createRadialGradient(bx, by, 4, bx, by, r); bg.addColorStop(0, 'rgba(255,200,90,.95)'); bg.addColorStop(1, 'rgba(220,110,30,.92)'); ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 3; ctx.stroke();
    diyaIcon(bx, by + 4, r * 0.32, 0.8, '#7a3a18');
    text('LIGHT', bx, by + r * 0.55, PORTRAIT ? 20 : 17, '#2a1206', 'center', '900');
    if (!COARSE) shadowText('press E', bx, by - r - 14, 15, GOLD, 'center', '800');
  }
  // first-run swipe hints
  if (run.mode === 'level' && run.spec.index === 0 && run.d < 200 && COARSE) {
    const a = 0.35 + Math.sin(t * 4) * 0.15, y = H - (PORTRAIT ? 170 : 90);
    arrow(W / 2 - 90, y, 22, 'left', `rgba(255,244,224,${a})`); arrow(W / 2 + 90, y, 22, 'right', `rgba(255,244,224,${a})`);
    arrow(W / 2, y - 50, 22, 'up', `rgba(255,244,224,${a})`); arrow(W / 2, y + 50, 22, 'down', `rgba(255,244,224,${a})`);
  }
  if (run.finishT > 0) {
    const a = Math.min(1, run.finishT * 1.5);
    shadowText(run.spec.final && run.mode === 'level' ? 'The great lamp!' : 'You made it!', W / 2, H * 0.32, 54, `rgba(255,210,122,${a})`, 'center', '700', SERIF);
  }
}
