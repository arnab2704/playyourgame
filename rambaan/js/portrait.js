// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-31
// The camera comes round to Rama's face when he rests in a safe place, or speaks standing still. Any key, click or look sends it back.
'use strict';
(() => {
  const P = Game.prototype, was = P.camStep, p = new V3(), t = new V3(), F = { still: 0, k: 0, a: 0, t: 0, x: 0, z: 0 };
  /** True while nothing asks for the normal view. */
  const quiet = g => { const h = g.hero; return tune.portrait_wait > 0 && tune.power_cam > 0 && g.state.status === 'travel' && !g.hot && !g.cine && !g.foes.some(e => !e.dead && dist2(e.pos, h.pos) < 24) && h.st === 'move' && h.grounded && !h.wet && !h.lockOn && !down.size && look.idle > 0.25 && h.pos.x === h.prev.x && h.pos.z === h.prev.z; };
  P.camStep = function (dt) {
    was.call(this, dt); const h = this.hero, c = this.cam; if (dt > 0.5) { F.still = F.k = 0; F.went = F.on = false; } else if (Math.hypot(h.vel.x, h.vel.z) > 1) F.went = true; F.still = F.went && dt < 0.5 && quiet(this) ? F.still + dt : 0; // never before he has first walked
   
    const on = F.still > (this.speak && this.speak.who === 'Rama' ? 0.7 : tune.portrait_wait) || (F.k > 0.02 && F.still > 0 && F.on); if (on && !F.on) { F.t = 0; const d = angDiff(h.yaw, c.yaw + Math.PI); F.a = d < 0 ? -0.5 : 0.5; } F.on = on; if (F.hud !== on) document.getElementById('hud').classList.toggle('rest', F.hud = on); // the side the camera is already nearer to
    F.k = on ? Math.min(1, F.k + dt / 2.4) : Math.max(0, F.k - dt / 0.4); if (F.k <= 0) return; F.t += dt;
    const e = smooth(0, 1, F.k), a = h.yaw + F.a * (1 - Math.min(1, F.t / 40) * 0.7), r = 1.5 + Math.sin(F.t * 0.12) * 0.12; p.set(h.pos.x + Math.sin(a) * r, h.pos.y + 1.68, h.pos.z + Math.cos(a) * r); p.y = Math.max(p.y, groundY(p.x, p.z) + 0.35); t.set(h.pos.x + Math.cos(a) * 0.2 * Math.sign(F.a), h.pos.y + 1.7, h.pos.z - Math.sin(a) * 0.2 * Math.sign(F.a));
    // round him, not through him: the way in follows an arc
    const b0 = Math.atan2(c.P.x - h.pos.x, c.P.z - h.pos.z), r0 = Math.hypot(c.P.x - h.pos.x, c.P.z - h.pos.z), b = b0 + angDiff(b0, a) * e, R = lerp(r0, r, e); c.P.set(h.pos.x + Math.sin(b) * R, lerp(c.P.y, p.y, e), h.pos.z + Math.cos(b) * R); c.P.y = Math.max(c.P.y, groundY(c.P.x, c.P.z) + 0.35);
    const l = c.T.distanceTo(c.P); t.sub(c.P).setLength(l).add(c.P); c.T.sub(c.P); t.sub(c.P); const y0 = Math.atan2(c.T.x, c.T.z), y1 = Math.atan2(h.pos.x + Math.cos(a) * 0.2 * Math.sign(F.a) * e - c.P.x, h.pos.z - Math.sin(a) * 0.2 * Math.sign(F.a) * e - c.P.z), yy = y0 + angDiff(y0, y1) * smooth(0, 0.25, F.k), q0 = Math.asin(clamp(c.T.y / l, -1, 1)), q1 = Math.asin(clamp(t.y / l, -1, 1)), q = lerp(q0, q1, e); c.T.set(c.P.x + Math.sin(yy) * Math.cos(q) * l, c.P.y + Math.sin(q) * l, c.P.z + Math.cos(yy) * Math.cos(q) * l); c.fov = lerp(c.fov, 32, e);
  };
})();
