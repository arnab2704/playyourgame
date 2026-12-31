// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-31
// A gamepad, turned into the same keys the keyboard sends; and menus that can be walked with arrows or the D-pad.
'use strict';

const PADKEYS = { 0: 'Space', 1: 'ShiftLeft', 2: 'KeyJ', 3: 'KeyE', 5: 'KeyF', 6: 'KeyK', 7: 'KeyJ', 8: 'Tab', 9: 'Escape', 11: 'KeyQ', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'KeyC', 15: 'KeyC' };
const PADCHORD = { 0: 'Digit1', 1: 'Digit4', 2: 'Digit2', 3: 'Digit3', 5: 'KeyR' }; // with LB held
const PADMENU = { 0: 'Enter', 1: 'Escape', 8: 'Tab', 9: 'Escape', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' };
const PADNAMES = { W: 'Left stick', A: '', S: '', D: '', 'Left click': 'X', 'Right click': 'LT', Space: 'A', Shift: 'B', C: 'D-pad', 1: 'LB A', 2: 'LB X', 3: 'LB Y', 4: 'LB B', F: 'RB', R: 'LB RB', E: 'Y', Tab: 'View', Q: 'R3', Esc: 'Menu', M: '', Arrows: 'D-pad', Enter: 'A', J: 'X', K: 'LT' };
const pad = {
  x: 0, y: 0, on: false, was: {}, held: {},
  /** Reads the first gamepad once a frame: sticks move and look, buttons become keys. */
  poll(dt) {
    const list = navigator.getGamepads ? navigator.getGamepads() : []; let g = null; for (const p of list) if (p && p.connected && p.mapping === 'standard') { g = p; break; }
    if (!g) { if (this.on) { this.drop(); this.name(false); if (scene === 'play') go('pause'); } return; }
    const dead = v => Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84, lx = dead(g.axes[0] || 0), ly = dead(g.axes[1] || 0), rx = dead(g.axes[2] || 0), ry = dead(g.axes[3] || 0), used = lx || ly || rx || ry || g.buttons.some(b => b.pressed); if (used && !this.on) this.name(true); if (!this.on) return;
    const play = scene === 'play'; this.x = play ? lx : 0; this.y = play ? -ly : 0; if (play) { look.x += rx * Math.abs(rx) * 1150 * dt; look.y += ry * Math.abs(ry) * 760 * dt; }
    g.buttons.forEach((b, i) => {
      const d = b.pressed || b.value > 0.4; if (d === !!this.was[i]) return; this.was[i] = d; if (d) startAudio(); if (i === 4) return;
      if (!d) { const c = this.held[i]; if (c) { delete this.held[i]; if (!Object.values(this.held).includes(c)) down.delete(c); } return; }
      const c = play ? this.was[4] && PADCHORD[i] || PADKEYS[i] : PADMENU[i]; if (!c) return; hit.add(c); if (play && !c.startsWith('Arrow')) { down.add(c); this.held[i] = c; }
    });
  },
  /** Lets go of every key, but remembers which buttons are still pressed, so none counts twice. */
  drop() { for (const c of Object.values(this.held)) down.delete(c); this.held = {}; this.x = this.y = 0; },
  name(on) { this.on = on; this.label(document); },
  /** Writes the pad's own button names on every key shown inside `root`. */
  label(root) { root.querySelectorAll('kbd').forEach(k => { const t = k.dataset.k || (k.dataset.k = k.textContent), n = this.on && t in PADNAMES ? PADNAMES[t] : touch.on && t in touch.NAMES ? touch.NAMES[t] : t; k.textContent = n; k.style.display = n ? '' : 'none'; }); },
  /** A shake in the hands, where the pad can give one. */
  rumble(k, ms) { if (!this.on || !tune.cam_shake) return; for (const p of navigator.getGamepads()) if (p && p.vibrationActuator && p.vibrationActuator.playEffect) { const q = p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: k, weakMagnitude: k * 0.6 }); if (q && q.catch) q.catch(() => {}); } },
};
const menu = {
  i: -1,
  items() { const e = document.getElementById(scene); return e ? [...e.querySelectorAll('button, input')].filter(b => b.offsetParent && !b.disabled) : []; },
  off() { this.i = -1; document.querySelectorAll('.sel').forEach(b => { if (b.matches('.btn, input')) b.classList.remove('sel'); }); },
  /** Arrows choose, Enter presses, left and right move a slider. Uses up the keys it acts on. */
  step() {
    if (!['title', 'pause', 'over', 'results'].includes(scene)) return; const L = this.items(), dy = (pressed('ArrowDown') ? 1 : 0) - (pressed('ArrowUp') ? 1 : 0), dx = (pressed('ArrowRight') ? 1 : 0) - (pressed('ArrowLeft') ? 1 : 0); if (!L.length) return; const e = L[this.i];
    if (dx && e && e.type === 'range') { e.value = +e.value + dx * e.step * (e.max - e.min > 1.5 ? 4 : 2); e.dispatchEvent(new Event('input')); sfx.play('lock'); }
    else if (dx || dy) { const n = this.i < 0 ? 0 : (this.i + (dy || dx) + L.length) % L.length; this.off(); this.i = n; L[n].classList.add('sel'); sfx.play('lock'); }
    if (e && e.type !== 'range' && (pressed('Enter') || pressed('Space'))) { hit.delete('Enter'); hit.delete('Space'); e.click(); }
  },
};
addEventListener('pointermove', () => { if (menu.i >= 0 && scene !== 'play') menu.off(); });
{ const hurt = ui.hurt, draw = ui.draw; let last = '';
  ui.draw = function (g, dt) { draw.call(this, g, dt); const t = $('tip'); if ((pad.on || touch.on) && t.innerHTML !== last) { pad.label(t); last = t.innerHTML; } };
  ui.hurt = function (h) { hurt.call(this, h); pad.rumble(h ? 0.9 : 0.5, h ? 240 : 130); }; }
