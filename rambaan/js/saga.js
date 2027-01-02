// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-30
// The saga: the gifts of the gods, the endless quiver, the three generals, the packs in the forest, the road.
'use strict';

const GIFTS = {
  agastya: { god: 'Agastya', dev: 'अक्षय तूणीर', name: 'Akshaya Tunira', line: 'Take the twin quivers of Vishnu. Spend a thousand arrows, and a thousand remain.' },
  agni: { god: 'Agni', dev: 'आग्नेयास्त्र', name: 'Arrow of Agni', line: 'I am the mouth that eats the dark. Loose me, and let it burn.' },
  vayu: { god: 'Vayu', dev: 'वायव्यास्त्र', name: 'Arrow of Vayu', line: 'No wall stops the wind. Nothing you aim me at will stop me.' },
  varuna: { god: 'Varuna', dev: 'वारुणास्त्र', name: 'Arrow of Varuna', line: 'Every river obeys me. Let your enemies stand as still as winter water.' },
  indra: { god: 'Indra', dev: 'ऐन्द्रास्त्र', name: 'Arrow of Indra', line: 'My thunder leaps from one liar to the next. Give it a first.' },
  naga: { god: 'Vasuki', dev: 'नागपाश', name: 'Arrow of the Nagas', line: 'My children will find them. You need only let go.' },
};
const ARROWS = ['agni', 'vayu', 'varuna', 'indra', 'naga'], GENERALS = ['viradha', 'dushana', 'trishira'];
Object.assign(COL, { indra: 0xb9a4ff, naga: 0x8cff6a, rain: 0xffc65a, agastya: 0xffc65a });
Object.assign(NAMES, { rain: ['शरवर्षा', 'Sharavarsha'] });
const FIGHTS = {
  agastya: [['raider', 'raider'], ['raider', 'raider', 'raider', 'raider', 'raider'], ['raider', 'raider', 'raider', 'archer']],
  agni: [['raider', 'raider', 'raider', 'archer'], ['brute', 'raider', 'raider', 'archer']],
  varuna: [['archer', 'archer', 'raider', 'raider'], ['brute', 'raider', 'raider', 'raider', 'archer']],
  indra: [['raider', 'raider', 'raider', 'archer', 'archer'], ['brute', 'raider', 'raider', 'raider', 'archer', 'archer']],
  vayu: [['shade', 'shade', 'shade', 'raider', 'raider'], ['brute', 'shade', 'shade', 'shade', 'archer']],
  naga: [['shade', 'shade', 'raider', 'raider', 'raider'], ['brute', 'brute', 'archer', 'archer', 'shade', 'shade']],
  viradha: [['viradha']], dushana: [['dushana']], trishira: [['trishira']], khara: [['khara']],
};
const PACKS = [
  [44, 168, ['raider', 'raider']], [-86, 146, ['raider', 'raider', 'archer']], [-42, 66, ['raider', 'raider', 'raider']], [62, 28, ['raider', 'archer', 'archer']], [134, 84, ['brute', 'raider']],
  [-128, 22, ['brute', 'raider', 'raider']], [-82, -56, ['shade', 'shade', 'raider']], [182, -70, ['raider', 'raider', 'raider', 'archer']], [-20, -112, ['brute', 'archer', 'archer']], [-146, -148, ['shade', 'shade', 'shade']], [104, -186, ['brute', 'raider', 'raider', 'archer']],
];
Object.assign(FOES, {
  viradha: { hp: 1, speed: 3.3, r: 1.1, h: 3.5, rim: 0xc8c060, tip: 1.85, near: 5, atk: [], score: 1200, poise: 190, boss: true, hide: 0.35, stature: 0.88, heavy: true, hunch: 0.2, name: 'Viradha', title: 'Viradha, whom no weapon can cut', sub: 'He carries a spear strung with lions' },
  dushana: { hp: 1, speed: 3.6, r: 0.95, h: 3.0, rim: 0xff7030, tip: 1.5, near: 3.6, atk: [], score: 1500, poise: 230, boss: true, fire: true, cape: true, stature: 0.73, heavy: true, hunch: 0.12, name: 'Dushana', title: 'Dushana, the Iron General', sub: 'Fourteen thousand march at his word' },
  trishira: { hp: 1, speed: 4, r: 0.8, h: 2.9, rim: 0x9a80ff, tip: 1.8, near: 6.5, atk: [], score: 1700, poise: 210, boss: true, stature: 0.69, heavy: true, hunch: 0.05, name: 'Trishira', title: 'Trishira, the Three-Headed', sub: 'One head prays, one drinks, one watches you' },
});
Object.assign(FOES.khara, { fire: true, cape: true, hunch: 0.08, title: 'Khara, Lord of Janasthana', sub: 'Lord of Janasthana, brother of Ravana' });
const RAGE = { khara: ['Khara burns', 'He calls the last of his host'], viradha: ['Viradha rages', 'The hollow shakes under him'], dushana: ['The club catches fire', 'Dushana laughs in the smoke'], trishira: ['Three voices, one curse', 'The shades answer him'] };
Object.assign(STRIKES, {
  vthrust: { clip: 'thrust', hit: 0.72, len: 1.5, turn: 0.55, range: 5.6, arc: 0.75, dmg: 20, lunge: 9 },
  vsweep: { clip: 'swipe', hit: 0.57, len: 1.25, turn: 0.42, range: 5.2, arc: 2.8, dmg: 19, lunge: 4, heavy: true, rate: 0.68 },
  vstomp: { clip: 'stomp', hit: 0.8, len: 1.6, turn: 0.5, aoe: 6, ahead: 0, dmg: 20, heavy: true },
  vthrow: { clip: 'throw', hit: 0.95, len: 1.8, turn: 0.85, dmg: 20, call: 'boulder' },
  dslash: { clip: 'swipe', hit: 0.57, len: 1.0, turn: 0.46, range: 4.2, arc: 2.6, dmg: 18, lunge: 7 },
  dchop: { clip: 'smash', hit: 1.03, len: 1.9, turn: 0.7, aoe: 3.8, ahead: 2.4, dmg: 26, lunge: 3, heavy: true },
  dcharge: { clip: 'swipe', hit: 0.57, len: 1.6, turn: 0.5, range: 3.6, arc: 3, dmg: 23, lunge: 27, heavy: true, rate: 0.7 },
  dleap: { clip: 'smash', hit: 1.03, len: 1.9, turn: 0.75, aoe: 5, ahead: 0, dmg: 27, heavy: true, leap: true, after: 'fissure' },
  dspikes: { clip: 'stomp', hit: 0.8, len: 1.7, turn: 0.6, dmg: 18, heavy: true, call: 'spikes' },
  tthrust: { clip: 'thrust', hit: 0.72, len: 1.35, turn: 0.55, range: 4.8, arc: 0.8, dmg: 17, lunge: 11 },
  tsweep: { clip: 'swipe', hit: 0.57, len: 1.1, turn: 0.45, range: 4.6, arc: 2.8, dmg: 18, lunge: 5, heavy: true, rate: 0.9 },
  tvolley: { clip: 'volley', hit: 0.8, len: 1.7, turn: 1.2, dmg: 11, call: 'orbs' },
  tbolts: { clip: 'volley', hit: 0.8, len: 2.0, turn: 0.6, dmg: 17, heavy: true, call: 'bolts' },
});
Object.assign(CLIPS, {
  thrust: clip([[0, { armR: [0.5, 0, -0.4], foreR: [-1.3, 0, 0], handR: [0.8, 0, 0], chest: [0.05, -0.8, 0], spine: [0, -0.3, 0], armL: [-1.1, 0, 0.3], foreL: [-0.4, 0, 0] }], [0.62, { armR: [0.75, 0, -0.45], foreR: [-1.55, 0, 0], chest: [0, -1.0, 0], root: [0, -0.1, -0.2] }], [0.74, { armR: [-1.35, 0, 0.1], foreR: [0, 0, 0], handR: [1.4, 0, 0], chest: [0.3, 0.65, 0], spine: [0.1, 0.3, 0], armL: [0.6, 0, 0.6], root: [0, -0.18, 0.3], thighL: [-0.9, 0, 0.1], shinL: [0.8, 0, 0], thighR: [0.6, 0, -0.1], shinR: [0.3, 0, 0] }, 'o'], [1.3, { armR: [-1.2, 0, 0], chest: [0.2, 0.4, 0] }]]),
  stomp: clip([[0, { armR: [-0.6, 0, -1.1], armL: [-0.6, 0, 1.1], foreR: [-0.8, 0, 0], foreL: [-0.8, 0, 0], chest: [-0.2, 0, 0], thighL: [-0.4, 0, 0.1], shinL: [0.6, 0, 0] }], [0.7, { armR: [-1.4, 0, -1.4], armL: [-1.4, 0, 1.4], chest: [-0.4, 0, 0], thighL: [-1.8, 0, 0.2], shinL: [1.9, 0, 0], root: [0, 0.08, -0.05] }], [0.82, { armR: [0.3, 0, -0.7], armL: [0.3, 0, 0.7], chest: [0.6, 0, 0], thighL: [-0.6, 0, 0.1], shinL: [0.9, 0, 0], thighR: [-0.4, 0, -0.1], shinR: [0.8, 0, 0], root: [0, -0.28, 0.1] }, 'o'], [1.5, { chest: [0.45, 0, 0] }]]),
  throw: clip([[0, { armL: [-0.4, 0, 0.5], foreL: [-0.5, 0, 0], chest: [0.8, 0.3, 0], root: [0, -0.3, 0], thighR: [-0.8, 0, -0.1], shinR: [1.2, 0, 0], thighL: [-0.8, 0, 0.1], shinL: [1.2, 0, 0], armR: [0.4, 0, -0.5] }], [0.35, { chest: [0.95, 0.35, 0] }], [0.8, { armL: [-3.0, 0, 0.35], foreL: [-0.7, 0, 0], chest: [-0.45, 0.7, 0], root: [0, 0.05, -0.1], thighR: [0.2, 0, 0], shinR: [0.4, 0, 0], thighL: [-0.4, 0, 0], shinL: [0.4, 0, 0] }], [0.96, { armL: [-0.9, 0, 0.1], foreL: [0, 0, 0], chest: [0.55, -0.6, 0], root: [0, -0.12, 0.2] }, 'o'], [1.7, {}]]),
  volley: clip([[0, { armR: [-0.4, 0, -0.9], armL: [-0.4, 0, 0.9], foreR: [-1, 0, 0], foreL: [-1, 0, 0], chest: [0.3, 0, 0], head: [0.2, 0, 0] }], [0.7, { armR: [-1.2, 0, -1.9], armL: [-1.2, 0, 1.9], foreR: [-0.5, 0, 0], foreL: [-0.5, 0, 0], chest: [-0.4, 0, 0], head: [-0.3, 0, 0], root: [0, 0.1, 0] }], [0.84, { armR: [-1.4, 0, -0.5], armL: [-1.5, 0, 0.4], foreR: [0, 0, 0], foreL: [0, 0, 0], handR: [0.6, 0, 0], chest: [0.3, 0, 0], head: [0.1, 0, 0] }, 'o'], [1.7, {}]]),
});
/** Where feet rest: the ground, or the river held to waist height. */
const standY = (x, z) => Math.max(groundY(x, z), -0.85);

const SAGA = {
  // ================================================================ The generals
  /** Choose a boss's next move from how far the hero stands. */
  boss(e, d) {
    if (e.D.twin) return this.twin(e, d);
    const two = e.phase > 1, k = e.kind, a = SITES[this.world.locked >= 0 ? this.world.locked : SITE[k] ? SITE[k].i : 0];
    if (!two && e.hp < e.max * 0.5) {
      e.phase = 2; e.go('roar'); e.seq = []; this.cine = { kind: 'boss2', t: 0, len: 2.6, e }; ui.banner(...RAGE[k]); sfx.play('roar'); this.fx.quake(1); const col = k === 'trishira' ? COL.soul : k === 'viradha' ? 0xd8c060 : COL.agni;
      for (let i = 0; i < 12; i++) this.fx.flame(_p.set(e.pos.x + Math.cos(i * 0.52) * 3.4, e.pos.y, e.pos.z + Math.sin(i * 0.52) * 3.4), 2, 4, 1.4, col); const add = k === 'khara' ? ['raider', 'raider'] : k === 'trishira' ? ['shade', 'shade', 'shade'] : []; add.forEach((n, i) => this.foes.push(new Foe(this, n, a.x + (i - (add.length - 1) / 2) * (22 / add.length), a.z + 4, 1.6))); if (k !== 'viradha') e.fig.u.uRim.value.set(col).multiplyScalar(1.6); return;
    }
    if (e.cool > 0) return; const r = rng(), go = (n, ...q) => { e.begin(n); e.seq = q; };
    if (k === 'khara') { if (d > 9) { const o = two ? ['kwave', 'kleap', 'kcharge'] : ['kleap', 'kcharge']; go(o[Math.floor(r * o.length)]); } else if (d < 4.6) { if (r < 0.5) go('kslash', ...(two ? ['kslash', 'kchop'] : ['kchop'])); else if (r < 0.78) go('kchop', ...(two ? ['kwave'] : [])); else go('kleap'); } else if (two && r < 0.35) go('kwave', 'kcharge'); return; }
    if (k === 'viradha') { if (d > 8.5) { if (r < 0.7) go('vthrow', ...(two ? ['vthrow'] : [])); else e.cool = 0.8; } else if (d < 6) { if (r < 0.4) go('vsweep', ...(two ? ['vthrust'] : [])); else if (r < 0.7) go('vthrust', ...(two ? ['vsweep'] : [])); else go('vstomp', ...(two ? ['vstomp'] : [])); } else if (r < 0.5) go('vthrust'); return; }
    if (k === 'dushana') { if (d > 7.5) go(r < 0.4 ? 'dcharge' : r < 0.72 ? 'dleap' : 'dspikes', ...(two && r < 0.4 ? ['dspikes'] : [])); else if (d < 4.8) { if (r < 0.45) go('dslash', ...(two ? ['dslash', 'dchop'] : ['dchop'])); else if (r < 0.75) go('dspikes'); else go('dleap'); } return; }
    if (d < 4.4) { if (r < 0.35) go('tthrust', 'tsweep'); else if (r < 0.6) go('tsweep'); else { this.blink(e, 12); go('tvolley'); } } else if (r < 0.4) go('tvolley', ...(two ? ['tbolts'] : [])); else if (r < 0.7) go('tbolts'); else { this.blink(e, 3.4); go('tsweep', ...(two ? ['tthrust'] : [])); }
  },
  blink(e, r) { // gone in violet smoke, and somewhere else
    const h = this.hero, a = r > 6 ? rng() * TAU : h.yaw + Math.PI + (rng() - 0.5), q = new V3(h.pos.x + Math.sin(a) * r, 0, h.pos.z + Math.cos(a) * r), puff = p => { this.fx.smoke(p, 0x3a2a6a, 14, 2.5, 3, 2.2, 0.75); this.fx.embers(p, COL.soul, 24, 1, 5); this.fx.ring(p, COL.soul, 0.3, 3, 0.5); }; puff(e.pos); this.world.confine(q, e.r); q.y = standY(q.x, q.z); e.pos.copy(q); e.prev.copy(q); e.yaw = e.pyaw = Math.atan2(h.pos.x - q.x, h.pos.z - q.z); puff(q); sfx.play('spawn');
  },
  boulder(e) {
    const h = this.hero, a = e.fig.at(B.handL, 0, -0.2, 0, new V3()), T = 0.95, to = new V3(h.pos.x + h.vel.x * 0.45, 0, h.pos.z + h.vel.z * 0.45); this.world.confine(to, 0.5); to.y = standY(to.x, to.z); this.rockGeo = this.rockGeo || (() => { const g = new Geo(); g.add(new THREE.IcosahedronGeometry(0.85, 1), 0, 0, 0, 0, 0, 0, 1, 0.85, 0.92, 0x77705f); return g.build(); })();
    const m = new THREE.Mesh(this.rockGeo, this.arrowMat); this.scene.add(m); let t = 0; this.fx.mark(to, 2.9, T); sfx.play('swingH'); const th = { drop: () => this.scene.remove(m), up: dt => { t += dt; const k = t / T; m.position.lerpVectors(a, to, Math.min(k, 1)); m.position.y += Math.sin(Math.min(k, 1) * Math.PI) * 4; m.rotation.x += dt * 7; m.rotation.z += dt * 4; if (k >= 1) { th.over = true; th.drop(); this.crash(to, 2.9, STRIKES.vthrow, e); } } }; this.things.push(th);
  },
  crash(p, R, atk, e) { this.world.smash(p, R - 0.6); phys.push(p, R + 1, 12, 0.8); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; phys.bit('rubble', _p.set(p.x + Math.sin(a) * 0.5, p.y + 0.5 + fxr() * 0.6, p.z + Math.cos(a) * 0.5), _p2.set(Math.sin(a) * (2 + fxr() * 4), 3 + fxr() * 5, Math.cos(a) * (2 + fxr() * 4))); } this.fx.ring(p, 0xffb070, 0.6, R * 1.25, 0.45); this.fx.smoke(p, 0x9a8468, 16, 5, 2, 2, 0.55); this.fx.sparks(_p.copy(p).setY(p.y + 0.3), 0xffa050, 14, 8); this.fx.quake(0.6); sfx.play('boom'); const h = this.hero; if (dist2(h.pos, p) < R && h.pos.y - p.y < 1.4) h.hurt(atk.dmg, p, true, e); },
  spikes(e) { // iron teeth run through the ground in a fan
    this.spikeGeo = this.spikeGeo || (() => { const g = new Geo(); g.add(new THREE.ConeGeometry(0.34, 2.3, 6), 0, 1.1, 0, 0.12, 0, 0.08, 1, 1, 1, 0x4a4650, 1); g.add(new THREE.ConeGeometry(0.2, 1.3, 5), 0.4, 0.6, 0.1, 0, 0, -0.35, 1, 1, 1, 0x5a5560, 1); return g.build(); })();
    const n = e.phase > 1 ? 5 : 3; sfx.play('boom'); this.fx.quake(0.5); for (let i = 0; i < n; i++) { const a = e.yaw + (i - (n - 1) / 2) * 0.36, p = e.pos.clone(); let t = 0, nx = 0, hit = false; const L = []; const th = { drop: () => L.forEach(q => this.scene.remove(q.m)), up: dt => { t += dt; if (t < 1.15) { p.x += Math.sin(a) * 14 * dt; p.z += Math.cos(a) * 14 * dt; p.y = standY(p.x, p.z); if ((nx -= dt) <= 0) { nx = 0.1; const m = new THREE.Mesh(this.spikeGeo, this.arrowMat); m.position.copy(p); m.rotation.y = fxr() * 6; this.scene.add(m); L.push({ m, t: 0, y: p.y }); this.fx.smoke(p, 0x6a5a50, 2, 1.5, 1.4, 0.9, 0.5); if (e.phase > 1) this.fx.flame(p, 1.3, 2, 0.5); } const h = this.hero; if (!hit && dist2(p, h.pos) < 1.2 && h.pos.y - p.y < 1.4) hit = h.hurt(STRIKES.dspikes.dmg, p, true, e) || h.st === 'dodge'; }
      for (const q of L) { q.t += dt; q.m.position.y = q.y - 2.3 + 2.3 * smooth(0, 0.09, q.t) - 2.5 * smooth(0.65, 1, q.t); } if (t > 2.3) { th.over = true; th.drop(); } } }; this.things.push(th); }
  },
  fissure(e, p) { if (e.phase < 2) return; for (let i = 0; i < 6; i++) this.fireLine(e, p, e.yaw + i / 6 * TAU, 11, 0.8, 14); },
  fireLine(e, from, a, sp, life, dmg) { const p = from.clone(); let t = 0, nx = 0, hit = false; const th = { up: dt => { t += dt; p.x += Math.sin(a) * sp * dt; p.z += Math.cos(a) * sp * dt; p.y = standY(p.x, p.z); if ((nx -= dt) <= 0) { nx = 0.09; this.fx.flame(p, 1.5, 2.1, 0.5, 0xff5a1a); } const h = this.hero; if (!hit && dist2(p, h.pos) < 1.1 && h.pos.y - p.y < 1.2) hit = h.hurt(dmg, p, false, e) || h.st === 'dodge'; if (t > life) th.over = true; } }; this.things.push(th); },
  orbs(e) { // fire, frost and storm from three mouths; a blade can break them
    const n = e.phase > 1 ? 6 : 3; for (let i = 0; i < n; i++) { const p = new V3(e.pos.x + ((i % 3) - 1) * 0.7, e.pos.y + e.h * 0.92, e.pos.z), col = [COL.agni, COL.varuna, COL.indra][i % 3], sp = 11 + (i % 3) * 1.2, wait = i * 0.14, u = (i - (n - 1) / 2) * 0.35, v = new V3(Math.sin(e.yaw + u), 0.35, Math.cos(e.yaw + u)).multiplyScalar(sp); let t = -wait; const th = { up: dt => { t += dt; if (t < 0) return; if (t - dt < 0) sfx.play('fire'); const h = this.hero, to = _p.copy(h.pos).setY(h.pos.y + 1).sub(p); if (t < 2.2) { const l = to.length() || 1; v.lerp(to.multiplyScalar(sp / l), damp(2.3, dt)); v.setLength(sp); } p.addScaledVector(v, dt); for (let k = 0; k < 2; k++) this.fx.add.emit(p.x, p.y, p.z, (fxr() - 0.5), (fxr() - 0.5), (fxr() - 0.5), 0.34, 0.85, 0.1, col, {}); this.fx.light(p, col, 6);
      const d = _p2.copy(h.pos).setY(h.pos.y + 1).distanceTo(p), end = () => { th.over = true; this.fx.sparks(p, col, 14, 6); this.fx.halo(p, col, 2.2, 0.2); }; if (h.st === 'attack' && h.mv && h.t > h.mv.hit - 0.05 && h.t < h.mv.end && d < 2.2) { end(); sfx.play('parry'); this.state.style = Math.min(100, this.state.style + 6); } else if (d < 0.85) { if (h.st !== 'dodge') end(); h.hurt(STRIKES.tvolley.dmg, _p3.copy(p).addScaledVector(v, -0.1), false, e); } else if (t > 3.6 || p.y < groundY(p.x, p.z)) end(); } }; this.things.push(th); }
  },
  bolts(e) { const n = e.phase > 1 ? 6 : 4; let i = 0, nx = 0; const Q = [], th = { up: dt => { if (i < n && (nx -= dt) <= 0) { nx = 0.32; i++; const p = this.hero.pos.clone().addScaledVector(this.hero.vel, 0.3); p.y = standY(p.x, p.z); Q.push({ p, t: 0 }); this.fx.mark(p, 2.1, 0.72, COL.indra); } for (const q of Q) if (!q.done && (q.t += dt) >= 0.72) { q.done = true; this.bolt(q.p); if (dist2(this.hero.pos, q.p) < 2.1 && this.hero.pos.y - q.p.y < 3) this.hero.hurt(STRIKES.tbolts.dmg, q.p, false, e); } if (i >= n && Q.every(q => q.done)) th.over = true; } }; this.things.push(th); },
  bolt(p) { phys.push(p, 2.6, 9, 0.9); let a = p.clone(); for (let k = 0; k < 5; k++) { const b = p.clone().setY(p.y + (k + 1) * 6); b.x += (fxr() - 0.5) * 3; b.z += (fxr() - 0.5) * 3; this.fx.beam(a, b, COL.indra, 0.9, 0.3); a = b; } this.fx.ring(p, COL.indra, 0.3, 3, 0.35); this.fx.sparks(_p.copy(p).setY(p.y + 0.2), 0xe0d8ff, 16, 8); this.fx.light(p, COL.indra, 60); this.fx.quake(0.4); sfx.play('thunder'); },

  // ================================================================ The gifted arrows
  /** The arrow the next full draw will loose, or null for a plain one. */
  nocked() { const s = this.state; return s.arrow && !(s.cool[s.arrow] > 0) ? s.arrow : null; },
  cycle() { const s = this.state, L = [null, ...ARROWS.filter(k => s.got[k])]; if (L.length < 2) return; s.arrow = L[(L.indexOf(s.arrow) + 1) % L.length]; sfx.play('lock'); },
  stream() { // the endless quiver: one arrow after another for as long as he wishes
    const h = this.hero, a = h.fig.at(B.weapL, 0, 0, 0, new V3()), to = this.aimPoint(new V3()), v = to.sub(a).normalize(), k = this.aimFoe ? 0.008 : 0.02; v.x += (rng() - 0.5) * k; v.y += (rng() - 0.5) * k; v.z += (rng() - 0.5) * k; v.multiplyScalar(tune.arrow_speed * 1.1); const m = this.makeArrow(COL.gold); m.position.copy(a); this.arrows.push({ m, p: a, v, t: 0, dmg: tune.stream_damage, mine: true, stream: true, hit: new Set() }); sfx.play('stream'); this.fx.halo(a, COL.gold, 0.5, 0.08);
  },
  divine(kind, a, v) { // a gifted arrow leaves the string
    const s = this.state; s.cool[kind] = tune.divine_cooldown; this.fx.sigil(kind, a.clone().addScaledVector(v, 0.055), this.hero.yaw, 1.7, 0.4, { grow: 0.6, spin: 4, a: 0.6 }); this.fx.halo(a.clone(), COL[kind], 3, 0.25); this.fx.light(a, COL[kind], 26); this.fx.quake(0.35); sfx.play('cast_' + ({ indra: 'agni', naga: 'varuna', moon: 'moon' }[kind] || kind));
    if (kind !== 'naga') return { kind, k: kind === 'vayu' ? 1.35 : 1 };
    const L = this.foes.filter(e => !e.dead && e.st !== 'spawn' && dist2(e.pos, this.hero.pos) < 60).sort((p, q) => (q === this.aimFoe) - (p === this.aimFoe) || dist2(p.pos, this.hero.pos) - dist2(q.pos, this.hero.pos)), side = new V3(v.z, 0, -v.x).normalize(); for (let i = 0; i < 5; i++) { const m = this.makeArrow(COL.naga); m.position.copy(a); this.arrows.push({ m, p: a.clone(), v: v.clone().multiplyScalar(0.6).addScaledVector(side, (i - 2) * 7).setY(v.y * 0.6 + 4 - Math.abs(i - 2) * 1.4), t: 0, dmg: tune.naga_damage, mine: true, full: true, kind, home: L.length ? L[i % L.length] : null, hit: new Set(), ph: i }); } return null;
  },
  /** What a gifted arrow does where it lands. */
  land(a, e) {
    const k = a.kind, p = a.p.clone(), fx = this.fx, near = r => this.foes.filter(f => !f.dead && f.st !== 'spawn' && f.mid(_aq).distanceTo(p) < r + f.r), o = { from: _w2.copy(p).addScaledVector(a.v, -0.03).clone(), astra: true, divine: true, heavy: true, kind: 'd_' + k };
    if (k === 'agni') { p.y = Math.max(groundY(p.x, p.z), p.y - 1.4); for (const f of near(4)) f.burn = 5; this.blast(p, 4, tune.agni_arrow, COL.agni); }
    if (k === 'vayu') { phys.push(p, 5, 13, 0.6); fx.ring(p, COL.vayu, 0.4, 5, 0.4, 0); for (const f of near(3.4)) if (!a.hit.has(f) || f === e) { a.hit.add(f); this.strikeFoe(f, tune.vayu_arrow, { ...o, knock: 14 }); } sfx.play('gust'); }
    if (k === 'varuna') { fx.wave(_p.copy(p).setY(groundY(p.x, p.z)), 4.6, 0.6); fx.halo(p, COL.varuna, 6, 0.4); fx.embers(p, 0xcfeeff, 40, 1.5, 4); sfx.play('freeze'); for (const f of near(4.6)) { this.strikeFoe(f, tune.varuna_arrow, { ...o, knock: 0 }); f.soak = 6; if (!f.dead && !f.boss) { f.go('hurt'); f.stun = f.frost = 2.8; f.tok = false; f.y = f.D.fly ? f.y : 0; } } }
    if (k === 'indra') { let at = p, S = new Set(), f = e || near(5)[0]; this.bolt(_c2.copy(p).setY(groundY(p.x, p.z)).clone()); for (let i = 0; i < 7 && f; i++) { S.add(f); const m = f.mid(new V3()); if (i) fx.beam(at, m, COL.indra, 0.7, 0.35); fx.halo(m, COL.indra, 2.6, 0.25); this.strikeFoe(f, tune.indra_arrow * 0.88 ** i, { ...o, from: at.clone(), knock: 4 }); at = m; f = this.foes.filter(q => !q.dead && q.st !== 'spawn' && !S.has(q) && q.mid(_aq).distanceTo(at) < 10).sort((x, y) => x.mid(_aq).distanceTo(at) - y.mid(_p3).distanceTo(at))[0]; } }
    if (k === 'naga') { fx.sparks(p, COL.naga, 12, 5); fx.embers(p, COL.naga, 12, 0.6, 2); if (e) { this.strikeFoe(e, a.dmg, { ...o, knock: 1, heavy: false }); if (!e.dead && !e.boss) { e.go('hurt'); e.stun = e.bound = 2.2; e.tok = false; } } }
  },
  rain(T) { // Sharavarsha: the sky fills with arrows
    const h = this.hero, c = T ? T.pos.clone() : h.pos.clone().add(new V3(Math.sin(h.yaw) * 9, 0, Math.cos(h.yaw) * 9)), R = 7.5; c.y = groundY(c.x, c.z); let t = 0, nx = 0; const fx = this.fx, up = h.fig.at(B.weapL, 0, 0, 0, new V3()); fx.beam(up, up.clone().setY(up.y + 40), COL.gold, 1.4, 0.5); sfx.play('looseF'); fx.sigil('rain', c.clone(), 0, R * 2.1, 3, { flat: true, spin: 0.6, a: 0.7 });
    const th = { up: dt => { t += dt; if (T && !T.dead && t < 0.5) { c.x = T.pos.x; c.z = T.pos.z; } if (t < 0.45) return; if (t < 2.7) { for (let i = 0; i < 4; i++) { const a = fxr() * TAU, r = Math.sqrt(fxr()) * R, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, y = groundY(x, z); fx.add.emit(x + 2.4, y + 17, z, -6, -44, 0, 0.38, 1.5, 1.3, i % 2 ? COL.gold : 0xfff0c8, { type: 1 }); if (i < 2) fx.sparks(_p.set(x, y + 0.1, z), COL.gold, 2, 4); } } if ((nx -= dt) <= 0) { nx = 0.22; sfx.play('stream'); for (const e of this.foes) if (!e.dead && e.st !== 'spawn' && dist2(e.pos, c) < R + e.r) { this.strikeFoe(e, tune.rain_damage, { from: _w2.set(e.pos.x + 0.5, 0, e.pos.z).clone(), knock: 0.4, astra: true, kind: 'rain', quiet: true, heavy: false }); fx.sparks(e.mid(_p), COL.gold, 5, 5); } } if (t > 2.8) th.over = true; } }; this.things.push(th);
  },

  // ================================================================ The road
  /** The place the compass points at: the one marked on the map, or the nearest still waiting. */
  goal() { const s = this.state, w = a => a.kind === 'lair' ? !s.done[a.id] && (a.id !== 'khara' || GENERALS.every(g => s.done[g])) : a.kind !== 'home' && !s.got[a.id]; if (s.mark && w(SITE[s.mark])) return SITE[s.mark]; s.mark = null; if (!s.got.agastya) return SITE.agastya; let b = SITE.khara, bs = 1e9; for (const a of SITES) if (w(a)) { const d = dist2(a, this.hero.pos) * (a.kind === 'shrine' ? 0.55 : 1); if (d < bs) { bs = d; b = a; } } return b; },
  aim() { const s = this.state, n = GENERALS.filter(g => s.done[g]).length; return !s.got.agastya ? 'Reach the ashram of Agastya' : n < 3 ? `Slay the three generals · ${n} of 3` : s.done.khara ? 'Dandaka is free' : 'Face Khara at Janasthana'; },
  journey(dt) {
    const s = this.state, h = this.hero, W = this.world, boss = this.foes.find(e => e.boss); s.wait -= dt; s.bossHp = boss ? Math.max(0, boss.hp / boss.max) : 0; for (const k in s.cool) if (s.cool[k] > 0 && (s.cool[k] -= dt) <= 0) { s.cool[k] = 0; if (h.st === 'aim' && s.arrow === k) sfx.play('ready'); }
    this.hot = s.status === 'fight' || this.foes.some(e => !e.dead && (!e.pack || e.pack.alert)); s.prompt = ''; W.gate = W.gate || { shut: true }; W.gate.shut = !GENERALS.every(g => s.done[g]); if (W.gate.touched) { W.gate.touched = false; this.tip('gate'); }
    for (const id in W.beams) W.beams[id].visible = SITE[id].kind === 'lair' ? !s.done[id] : !s.got[id]; if (this.cine && this.cine.kind === 'gift') { if (this.cine.a.id === 'agastya') this.sageStep(dt); this.giftStep(this.cine); return; } if (this.deva) this.deva.group.visible = false; this.sageStep(dt);
    if (s.status === 'travel') {
      this.packs(dt); if (s.t > (this.cineWas ? 5 : 1)) this.tip('move'); if (s.t > 11) this.tip('sprint'); if (s.got.agastya && !this.hot) this.tip('map'); let near = null; for (const a of SITES) if (dist2(h.pos, a) < a.R + 4 && Math.abs(h.pos.y - a.y) < 6) near = a;
      if (near) {
        if (!near.lit) { W.light(near); s.lamp = near.id; ui.banner(near.name, near.sub); sfx.play('lamp'); if (!FIGHTS[near.id] || s.done[near.id]) music.chant(); h.hp = Math.min(tune.player_hp, h.hp + tune.player_hp * 0.5); this.fx.embers(_p.set(near.lamp.x, near.lamp.y + 1.6, near.lamp.z), COL.gold, 30, 0.6, 3); this.save(); } else if (s.lamp !== near.id) { s.lamp = near.id; this.save(); }
        if (FIGHTS[near.id] && !s.done[near.id]) { if (dist2(h.pos, near) < near.R - 5) this.enter(near); } else if (GIFTS[near.id] && !s.got[near.id] && Math.hypot(h.pos.x - near.x, h.pos.z - near.z + 6) < 5.5) { s.prompt = near.id === 'agastya' ? 'Speak with Agastya' : 'Receive the gift of ' + GIFTS[near.id].god; if (hit.has('KeyE')) this.give(near); } else if (!this.hot && dist2(h.pos, near.lamp) < 3.4) { s.prompt = 'Travel by lamplight'; if (hit.has('KeyE')) this.openMap = true; }
      }
    } else if (s.status === 'fight') {
      const id = s.site, F = FIGHTS[id]; s.peak = Math.max(s.peak || 0, s.style); if (this.roarIn > 0 && (this.roarIn -= dt) <= 0) { sfx.play('roar'); this.fx.quake(1); } if (!boss && s.wave < 0 && s.wait <= 0) { s.wave = 0; this.wave(); }
      if (id === 'agastya' && s.wave === 0 && this.foes.length) { const q = s.t - s.from; this.tip(q > 12 ? 'bow' : q > 6 ? 'dodge' : 'blade'); } if (id === 'agastya' && s.wave === 2) this.tip('bow2'); if (id === 'vayu' || id === 'naga') this.tip('lift'); if (id === 'viradha') this.tip('hide'); if (s.ult >= 100) this.tip('ult'); else if (s.energy >= 66 && s.got.agastya) this.tip('storm');
      if (h.st !== 'dead' && !this.foes.length && s.wave >= 0 && s.wait <= 0) { if (s.wave + 1 < F.length) { s.wave++; if (id === 'agastya' && s.wave === 1) { s.energy = 100; this.tip('agni'); } this.wave(); } else this.cleared(); }
    }
  },
  enter(a) {
    const s = this.state; this.dropPacks(); s.site = a.id; s.status = 'fight'; s.wave = 0; s.from = s.t; s.taken = 0; s.peak = 0; this.world.lock(a.i); sfx.play('gate'); this.fx.quake(0.5); if (a.kind !== 'lair') { ui.banner(a.name, 'It is held by rakshasas'); s.wait = 1.1; s.wave = -1; return; }
    this.wave(); const e = this.foes[0]; this.cine = { kind: 'boss', t: 0, len: 4.4, e }; ui.banner(e.D.name, e.D.sub); e.st = 'roar'; e.t = -1.3; e.fig.group.visible = true; e.fig.u.uDis.value = 0; e.arrived = true; s.wait = 0; this.roarIn = 1.7;
  },
  wave() { const s = this.state, a = SITE[s.site], L = FIGHTS[s.site][s.wave], h = this.hero, base = Math.atan2(a.x - h.pos.x, a.z - h.pos.z); s.wait = 0.5; L.forEach((k, i) => { if (FOES[k].boss) { this.foes.push(new Foe(this, k, a.x, a.z - 7)); return; } const n = L.length, t = base + (n > 1 ? (i / (n - 1) - 0.5) * (s.site === 'agastya' && s.wave === 1 ? 0.7 : Math.min(2.5, 0.4 + n * 0.45)) : 0), r = k === 'archer' ? a.R - 3 : k === 'brute' ? 7 : a.R * 0.5 + rng() * 3; this.foes.push(new Foe(this, k, a.x + Math.sin(t) * r, a.z + Math.cos(t) * r, i * 0.16)); }); },
  cleared() {
    const s = this.state, h = this.hero, a = SITE[s.site], T = s.t - s.from; s.done[a.id] = true; this.world.unlock(); h.lockOn = null; s.wave = -1; s.stage = Object.keys(s.done).length; if (a.id === 'khara' && !s.echo) { s.status = 'won'; s.gained = this.grade(s.peak, s.taken); this.won = 21; s.score += 5000; sfx.play('blessing'); this.save(); return; }
    s.status = 'travel'; s.score += Math.round(500 + s.peak * 8); sfx.play('clear'); h.hp = Math.min(tune.player_hp, h.hp + tune.player_hp * 0.55); s.energy = Math.min(100, s.energy + 34); this.fx.sigil('varuna', h.pos.clone(), 0, 6, 1.8, { flat: true }); this.fx.embers(h.pos, 0x9fe0ff, 30, 1.2, 3); const n = GENERALS.filter(g => s.done[g]).length; ui.grade(this.grade(s.peak, s.taken), s.echo ? `Fought again · ${Math.round(T)} seconds` : a.kind === 'lair' ? (n === 3 ? 'The gate of Janasthana is open' : a.id === 'moon' ? 'The brothers are slain · dawn finds the temple' : `${FOES[a.id].name} is slain · ${n} of 3 generals`) : `The ${a.kind === 'sage' ? 'ashram' : 'shrine'} is free · ${Math.round(T)} seconds`); if (GIFTS[a.id]) this.tip('gift'); this.save();
  },
  give(a) { // the god of the place stands up out of the light
    const h = this.hero, s = this.state, c = COL[a.id]; h.pos.set(a.x, a.y, a.z - (a.id === 'agastya' ? 0.8 : 1.4)); h.prev.copy(h.pos); h.yaw = h.pyaw = Math.PI; h.vel.set(0, 0, 0); h.go('move'); h.cloth.forEach(q => q.fresh = true); this.cine = { kind: 'gift', t: 0, len: 6.4, a }; ui.say(GIFTS[a.id].god, GIFTS[a.id].line, 6.2, VERSES[a.id]); sfx.play('blessing'); music.chant(); if (a.id === 'agastya') return;
    if (!this.deva) { this.deva = new Figure('deva', 0xffffff, 1.3); this.deva.loco = { speed: 0, fwd: 1, side: 0, vy: 0, air: false, hunch: 0, guard: 0 }; this.scene.add(this.deva.group); } const D = this.deva; D.group.visible = true; D.group.position.set(a.x, a.y + 2.0, a.z - 8.6); D.group.rotation.set(0, 0, 0); D.u.uHolo.value.set(c); D.u.uRim.value.set(c).multiplyScalar(1.4); D.u.uDis.value = 1; const at = new V3(a.x, a.y + 4.6, a.z - 9.5); this.fx.sigil(a.id, at, 0, 8.5, 6.2, { spin: 0.4, open: 0.2, a: 0.55 }); this.fx.sigil('brahma', at.clone().setZ(at.z - 0.3), 0, 11.5, 6.2, { spin: -0.25, open: 0.3, a: 0.2 }); this.fx.beam(new V3(a.x, a.y, a.z - 8.6), new V3(a.x, a.y + 60, a.z - 8.6), c, 5, 1.4);
  },
  giftStep(q) {
    const a = q.a, t = q.t, s = this.state, c = COL[a.id], g = this.world.gifts[a.id], h = this.hero; if (this.deva && a.id !== 'agastya') { const D = this.deva; D.u.uDis.value = Math.max(0, 1 - t / 1.1, (t - 5.4) / 0.9); D.pose(STEP, humanoidLoco, t > 1.6 && t < 4.6 ? CLIPS.bless : null, t - 1.6, 5); D.group.updateMatrixWorld(true); if (fxr() < 0.5) this.fx.embers(_p.set(a.x + (fxr() - 0.5) * 3, a.y + 2, a.z - 8), c, 1, 0.6, 3); }
    const L = s.got[a.id] ? 1 : smooth(2.6, 4, t); if (g && !s.got[a.id]) { g.m.position.set(a.x, lerp(g.y, h.pos.y + 1.6, L), lerp(a.z - (a.id === 'agastya' ? 5 : 6), h.pos.z - 0.3, L)); this.fx.add.emit(g.m.position.x, g.m.position.y, g.m.position.z, 0, 0, 0, 0.5, 0.9, 0.1, c, {}); this.fx.light(g.m.position, c, 14); }
    if (t >= 4 && !s.got[a.id]) { s.got[a.id] = true; if (g) g.on = false; if (a.id !== 'agastya') s.arrow = a.id; else s.energy = 100; const N = GIFTS[a.id]; NAMES['g_' + a.id] = [N.dev, N.name]; COL['g_' + a.id] = c; ui.astra('g_' + a.id, 3); this.fx.sigil(a.id === 'agastya' ? 'brahma' : a.id, h.pos.clone(), 0, 8, 2, { flat: true }); this.fx.halo(_p.copy(h.pos).setY(h.pos.y + 1.4).clone(), c, 7, 0.6); this.fx.embers(h.pos, c, 50, 0.8, 5); this.glow(c); this.fx.quake(0.4); sfx.play('victory'); h.hp = tune.player_hp; this.tip(a.id === 'agastya' ? 'quiver' : 'divine'); this.save(); }
  },
  sageStep(dt) { const a = SITE.agastya, h = this.hero.pos, d = dist2(h, a); if (!this.sage) { this.sage = new Figure('sage', 0xffc27a, 0.9); this.sage.loco = { speed: 0, fwd: 1, side: 0, vy: 0, air: false, hunch: 0.1, guard: 0 }; this.scene.add(this.sage.group); this.sage.group.position.set(a.x + 2.7, a.y, a.z - 3.6); } this.sage.group.visible = d < 90; if (d < 50) { const g = this.sage.group; g.rotation.y += angDiff(g.rotation.y, d < 14 ? Math.atan2(h.x - g.position.x, h.z - g.position.z) : 0.2) * damp(3, dt); const q = this.cine && this.cine.kind === 'gift' ? this.cine.t : 0; this.sage.pose(dt, humanoidLoco, q > 0.6 && q < 5 ? CLIPS.bless : null, q - 0.6, 8); } },
  // ---- Packs that wander the forest: near ones are real, far ones are forgotten until he returns
  packs() {
    const s = this.state, h = this.hero.pos; for (let i = 0; i < PACKS.length; i++) { if (s.packs[i]) continue; const [x, z, L] = PACKS[i], d = Math.hypot(h.x - x, h.z - z), P = this.P[i]; if (!P && d < 70 && d > 26) { const Q = this.P[i] = { i, x, z, alert: false }; L.forEach((k, j) => { const a = j / L.length * TAU + i, e = new Foe(this, k, x + Math.sin(a) * 2.6, z + Math.cos(a) * 2.6); e.st = 'move'; e.arrived = true; e.fig.u.uDis.value = 0; e.pack = Q; e.yaw = e.pyaw = a + 1.6; e.home = a; this.foes.push(e); }); } else if (P) { const E = this.foes.filter(e => e.pack === P); if (!E.length) { s.packs[i] = true; this.P[i] = null; s.energy = Math.min(100, s.energy + 20); s.score += 250; if (P.alert) { sfx.play('clear'); ui.note('Pack scattered'); } } else if (d > 95) { for (const e of E) e.gone = true; this.P[i] = null; } else if (P.alert && E.every(e => dist2(e.pos, h) > 46)) { P.alert = false; for (const e of E) e.tok = false; } } }
  },
  dropPacks() { for (const e of this.foes) if (e.pack) e.dispose(); this.foes = this.foes.filter(e => !e.pack); this.P = []; },
  /** A rakshasa that has not seen him yet: it strolls round its fire, and looks. */
  stroll(e, dt, d, to) {
    const P = e.pack, a = e.home + this.time * 0.16, x = P.x + Math.sin(a) * 3.4, z = P.z + Math.cos(a) * 3.4, dx = x - e.pos.x, dz = z - e.pos.z, l = Math.hypot(dx, dz) || 1; e.yaw += angDiff(e.yaw, Math.atan2(dx, dz)) * damp(3, dt); const k = Math.min(l, 1) * (l > 5 ? 2.6 : 1), q = damp(5, dt); e.vel.x += (dx / l * k - e.vel.x) * q; e.vel.z += (dz / l * k - e.vel.z) * q; if (this.hero.st !== 'dead' && !this.cine && (d < 6.5 || (d < 19 && Math.abs(angDiff(e.yaw, to)) < 1.0))) this.rouse(P, e);
  },
  rouse(P, e) { if (P.alert) return; P.alert = true; sfx.play('warnH'); this.fx.halo(_p.set(e.pos.x, e.pos.y + e.y + e.h + 0.5, e.pos.z).clone(), 0xff5020, 1.8, 0.5); this.foes.forEach((f, i) => { if (f.pack === P) f.cool = 0.4 + i % 3 * 0.35; }); },

  // ---- Falling, rising, travelling, remembering
  arrive(id) {
    const s = this.state, h = this.hero, a = SITE[id], g = a.kind === 'home' ? Math.PI : a.gates[0], r = a.kind === 'home' ? 4 : a.R + 1.6; this.clearFoes(); this.world.unlock(); this.P = []; s.status = 'travel'; s.site = ''; s.wave = -1; s.style = 0; s.combo = 0; this.cine = null; h.pos.set(a.x + Math.sin(g) * r, 0, a.z + Math.cos(g) * r); this.world.confine(h.pos, 0.35); h.pos.y = standY(h.pos.x, h.pos.z); h.prev.copy(h.pos); h.revive(); h.yaw = h.pyaw = a.kind === 'home' ? Math.PI : g + Math.PI; h.cloth.forEach(c => c.fresh = true); const c = this.cam; c.yaw = h.yaw; c.pitch = 0.16; c.f.copy(h.pos).setY(h.pos.y + 1.5); c.real = c.dist; this.stop = this.slow = 0; this.camStep(1); this.camStep(1);
  },
  retry() { this.state.energy = Math.max(this.state.energy, 50); this.arrive(this.state.lamp); this.fx.sigil('brahma', this.hero.pos.clone(), 0, 6, 1.6, { flat: true }); },
  travel(id) { this.arrive(id); this.state.lamp = id; this.save(); ui.flash('white'); sfx.play('lamp'); this.fx.sigil('brahma', this.hero.pos.clone(), 0, 7, 1.8, { flat: true }); this.fx.embers(this.hero.pos, COL.gold, 40, 0.8, 4); },
  save() { if (params.get('manual')) return; const s = this.state, o = { lit: SITES.filter(a => a.lit).map(a => a.id) }; for (const k of ['t', 'score', 'kills', 'perfects', 'deaths', 'done', 'got', 'packs', 'lamp', 'arrow', 'best', 'ult', 'energy', 'marks']) o[k] = s[k]; try { localStorage.setItem('astra-save', JSON.stringify(o)); } catch (e) { /* private window: play on without it */ } },
  saved() { try { return JSON.parse(localStorage.getItem('astra-save')); } catch (e) { return null; } },
  wipe() { try { localStorage.removeItem('astra-save'); } catch (e) { /* nothing kept */ } },
  restore(o) { const s = this.state; for (const id of o.lit) if (SITE[id]) this.world.light(SITE[id]); delete o.lit; Object.assign(s, o); for (const id in s.got) if (this.world.gifts[id]) this.world.gifts[id].on = false; s.stage = Object.keys(s.done).length; this.tips = { move: 1, sprint: 1, map: 1 }; this.arrive(s.lamp); },
};
CLIPS.bless = clip([[0, { armR: [-0.4, 0, -0.5], armL: [-0.4, 0, 0.5] }], [0.8, { armR: [-1.0, 0, -0.3], foreR: [-1.5, 0, 0], armL: [-0.9, 0, 0.35], foreL: [-0.6, 0, 0], head: [0.15, 0, 0] }], [3, { head: [0.2, 0, 0] }]]);
CLIPS.bless.face = 0; // a god gives with a calm face
Object.assign(Game.prototype, SAGA);
