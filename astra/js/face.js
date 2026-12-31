// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-31
// What Rama's face does: effort as he strikes, a narrowed eye along the arrow, pain, breath, a smile, words on his lips, and eyes that look at things.
'use strict';
(() => {
  // the shape of the mouth for each letter: jaw, spread, round
  const LIPS = { a: [0.85, 0.1, 0], e: [0.42, 0.45, 0], i: [0.28, 0.55, 0], o: [0.5, 0, 0.8], u: [0.2, 0, 1], w: [0.12, 0, 0.9], m: [0, 0, 0], b: [0, 0, 0], p: [0, 0, 0], f: [0.08, 0.1, 0], v: [0.08, 0.1, 0], r: [0.25, 0, 0.35], ' ': [0.12, 0, 0], '.': [0, 0, 0], ',': [0, 0, 0], '?': [0, 0, 0] }, OTHER = [0.26, 0.15, 0], MANTRA = 'om namo narayana ';
  const q = new THREE.Quaternion(), d = new V3(), e0 = new V3();
  /** Letters per second, so the lips end with the subtitle. */
  const lips = (line, t, len) => LIPS[line[Math.floor(t / len * line.length)].toLowerCase()] || OTHER;
  function look(h, fig, me, dt) { // where the eyes point, in the head's own frame
    const G = h.gz || (h.gz = { t: 0, x: 0, y: 0, ox: 0, oy: 0 }), head = fig.bones[B.head]; let foe = null, best = 14;
    if (me && me.g) { foe = me.lockOn || (me.st !== 'move' && me.aimed && !me.aimed.dead ? me.aimed : null); if (!foe) for (const e of me.g.foes) { if (e.dead) continue; const r = dist2(e.pos, me.pos); if (r < best) { best = r; foe = e; } } }
    if ((G.t -= dt) <= 0) { G.t = foe ? 0.25 + fxr() * 0.7 : 0.5 + fxr() * 2.2; const k = foe ? 0.04 : 0.17; G.ox = (fxr() - 0.5) * 2 * k; G.oy = (fxr() - 0.6) * k; if (!foe && fxr() < 0.3) h.blink = Math.min(h.blink, 0.02); }
    let x = G.ox, y = G.oy;
    if (foe && !(me && me.st === 'aim')) { head.getWorldQuaternion(q).invert(); head.getWorldPosition(e0); d.set(foe.pos.x, foe.pos.y + (foe.y || 0) + 1.6, foe.pos.z).sub(e0).applyQuaternion(q); if (d.z > 0.2) { x += clamp(Math.atan2(d.x, d.z), -0.42, 0.42); y += clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.26, 0.2); } }
    const k = damp(38, dt); G.x += (x - G.x) * k; G.y += (y - G.y) * k; h.m.gaze.set(G.x, -G.y); return G.y; // eyes jump, they do not glide
  }
  const plain = HEADS.live;
  /** Rama's face; every other face keeps the simple one. */
  HEADS.live = (fig, dt, anger, jaw) => {
    const h = fig.heads && fig.heads[0]; if (!h || !h.m.mood) return plain(fig, dt, anger, jaw);
    const me = fig.feel, g = me && me.g, F = h.f || (h.f = { won: 0, hot: false, br: 0 }), st = me ? me.st : 'move', t = me ? me.t : 0; let a = 0, j = 0, smile = 0.08, pain = 0, focus = 0, round = 0, shut = 0, rate = 13;
    const hp = g ? me.hp / tune.player_hp : 1, run = me && me.sprint && me.grounded ? 1 : 0; F.br += dt * (run ? 9 : 5.2);
    if (g) { if (F.hot && !g.hot) F.won = 4.5; F.hot = g.hot; F.won -= dt; if (g.hot) { a = 0.28; focus = 0.12; smile = 0; } else if (F.won > 0) smile = 0.5; }
    if (st === 'attack' && me.mv) { const m = me.mv, hit = smooth(m.hit - 0.16, m.hit, t) * (1 - smooth(m.hit + 0.08, m.hit + 0.34, t)); a = 0.5 + hit * (m.heavy ? 0.5 : 0.35); j = hit * (m.heavy ? 0.62 : 0.3); focus = 0.2; smile = 0; rate = 26; }
    else if (st === 'aim') { focus = 0.45 + 0.5 * clamp(me.draw || 0, 0, 1); a = 0.2; smile = 0; }
    else if (st === 'cast' || st === 'ult') { const L = LIPS[MANTRA[Math.floor(t * 11) % MANTRA.length]] || OTHER; a = 0.45; focus = 0.3; j = L[0] * 0.55; round = L[2] * 0.6; smile = 0; rate = 20; }
    else if (st === 'hurt') { pain = 1 - smooth(0.3, 0.7, t) * 0.5; j = 0.3 * pain; a = 0.1; focus = 0; smile = 0; rate = 30; }
    else if (st === 'dodge') { a = 0.35; focus = 0.25; smile = 0; }
    else if (st === 'dead') { pain = 0.6 * (1 - smooth(0.8, 2.2, t)); j = 0.18; a = smile = focus = 0; shut = smooth(0.5, 1.3, t); }
    if (st !== 'dead') { if (run) j = Math.max(j, 0.13 + 0.07 * Math.sin(F.br)); if (hp < 0.35) { pain = Math.max(pain, 0.32); j = Math.max(j, 0.14 + 0.08 * Math.sin(F.br)); } }
    const s = g && g.speak; if (s) { s.age += dt; if (s.age >= s.len) g.speak = null; else if (s.who === 'Rama' && st !== 'hurt' && st !== 'dead') { const L = lips(s.line, s.age, s.len); j = L[0] * 0.62; round = L[2] * 0.7; smile = Math.max(smile * 0.5, L[1] * 0.45); rate = 24; } }
    const down = look(h, fig, me, dt); h.blink -= dt; if (h.blink < -0.17) h.blink = (st === 'aim' ? 3.5 : 1.8) + fxr() * 3.4; const E = h.m.ex, M = h.m.mood, k = damp(rate, dt), b = h.blink < 0 ? Math.sin(clamp(-h.blink / 0.17, 0, 1) * Math.PI) : 0;
    M.x += (smile - M.x) * k; M.y += (pain - M.y) * k; M.z += (focus - M.z) * k; M.w += (round - M.w) * k; E.y += (j - E.y) * k; E.z += (a - E.z) * k; const slit = 1 - 0.42 * M.z - 0.6 * M.y; E.x = Math.max(b, shut) * slit + clamp(-down * 0.9, -0.1, 0.22) * (1 - b) * slit; // lids follow the eyes down
  };
})();
