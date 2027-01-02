// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-30
// The interface: health, astras, rank, boss bar, prompts, screens.
'use strict';

const $ = id => document.getElementById(id);
const K = s => `<kbd data-k="${s}">${s}</kbd>`;
/** A line with keys in it, in the player's language when the website offers one (window.PYG). The keys go in as [Shift] and come back as keys. */
const inWords = h => { const P = window.PYG; if (!P || P.lang === 'en') return h; const keys = {}; return P.t(h.replace(/<(kbd|b)\b[^>]*>(.*?)<\/\1>/g, (m, _, x) => { keys[x] = m; return `[${x}]`; })).replace(/\[(.*?)\]/g, (m, x) => keys[x] || x); };
const TIPS = {
  move: `${K('W')}${K('A')}${K('S')}${K('D')} walk the lamp-lit path. Move the mouse to look.`,
  blade: `${K('Left click')} blade. Keep clicking for a combo; hold it to launch them.`,
  dodge: `${K('Shift')} dodge. Slip a blow at the last moment and time slows.`,
  bow: `Hold ${K('Right click')} to draw the bow, let go to loose.`,
  agni: `Your power is full. Press ${K('1')} to call Agni, the fire.`,
  quiver: `Your quivers never empty. Hold ${K('Right click')} to aim, then hold ${K('Left click')} for a stream of arrows. ${K('4')} calls the rain.`,
  divine: `Draw fully and let go: the gifted arrow flies. ${K('C')} or the wheel changes which.`,
  gift: `The way to the altar is open. Walk up and press ${K('E')}.`,
  map: `${K('Tab')} opens the map. Pillars of light mark what waits: gold and coloured for gifts, red for generals.`,
  gate: `Janasthana is sealed. It opens when Viradha, Dushana and Trishira have fallen.`,
  hide: `No weapon cuts Viradha. Break his guard, or use astras and gifted arrows.`,
  kala: `The Arrow of Kala is yours. Draw fully and let go: where it lands, everything falls in.`,
  shield: `${K('F')} raises the Kavacha. What strikes it comes back to them.`,
  sprint: `Keep ${K('Shift')} held after a dodge to sprint. ${K('Space')} twice to leap high.`,
  bow2: `Archers: use the bow, or strike their arrows back with your blade.`,
  storm: `${K('2')} Vayu gathers them. Send Agni into the storm and it burns.`,
  lift: `Shades dive from above. Arrows bring them down. ${K('3')} Varuna heals you.`,
  ult: `The Brahmastra is ready. Press ${K('R')}.`,
};
const NAMES = { agni: ['अग्नि', 'Agni Astra'], vayu: ['वायु', 'Vayu Astra'], varuna: ['वरुण', 'Varuna Astra'], brahma: ['ब्रह्मास्त्र', 'Brahmastra'] };
const ui = {
  tq: [], mt: 0, tt: 0, bt: 0, nt: 0, at: 0, gt: 0, st: 0, hpg: 100, v3: new V3(), bars: [],
  say(who, line, t, v) { $('subW').textContent = who; $('subD').textContent = v ? v[0] : ''; $('subM').textContent = v ? (v[1] ? v[1] + ' · ' : '') + v[2] : ''; $('subL').textContent = line; this.st = t; this.re($('sub')); },
  marks() { // the compass: north, east, and every place still waiting
    const C = $('cps'); this.cp = []; const add = (h, b, id) => { const d = document.createElement('span'); d.innerHTML = h; if (id) { d.className = 'pin'; d.style.setProperty('--c', pin(SITE[id])); } C.append(d); this.cp.push({ d, b, id }); }; [['N', Math.PI], ['E', P2], ['S', 0], ['W', -P2]].forEach(q => add(...q)); for (let i = 0; i < 8; i++) if (i % 2) add('·', i * Math.PI / 4); for (const a of SITES) if (a.kind !== 'home') add('<i></i>', 0, a.id);
  },
  compass(g) {
    const h = g.hero, s = g.state, go = g.goal(); for (const q of this.cp) { let b = q.b, on = true; if (q.id) { const a = SITE[q.id]; b = Math.atan2(a.x - h.pos.x, a.z - h.pos.z); on = a === go || (a.kind === 'lair' ? !s.done[q.id] : !s.got[q.id]) && (a.lit || dist2(a, h.pos) < 200); q.d.classList.toggle('go', a === go); } const x = -angDiff(g.cam.yaw, b), v = on && Math.abs(x) < 1.15; q.d.style.opacity = v ? (1 - Math.abs(x) / 1.2) ** 0.6 : 0; if (v) q.d.style.transform = `translateX(${(x * 200).toFixed(1)}px)`; }
    const m = Math.round(dist2(h.pos, go)), t = g.aim(); if (this.oT !== t) { this.oT = t; $('objT').textContent = t; } if (this.oM !== m || this.oG !== go) { this.oM = m; this.oG = go; $('objD').textContent = `${go.name} · ${m} m`; }
  },
  init() { this.marks(); ARROWS.forEach(k => { const d = document.createElement('i'); d.id = 'q_' + k; d.style.setProperty('--c', '#' + new THREE.Color(COL[k]).getHexString()); $('qvs').append(d); }); for (let i = 0; i < 10; i++) { const d = document.createElement('div'); d.className = 'bar'; d.innerHTML = '<i></i>'; $('bars').append(d); this.bars.push(d); } },
  tip(k) { this.tq = [k]; this.tt = 0; }, // the newest prompt replaces the last
  banner(a, b) { $('banD').textContent = DEV[a] || ''; $('banT').textContent = a; $('banS').textContent = b; this.bt = 3.4; this.re($('ban')); },
  move(s, c) { const e = $('mv'); e.textContent = s; e.style.setProperty('--c', c ? '#' + new THREE.Color(c).getHexString() : '#ffc65a'); this.mt = 1.9; this.re(e); }, // the name of a boss's great blow
  note(s) { $('note').textContent = s; this.nt = 1.1; this.re($('note')); },
  astra(k, t = 1.25) { $('astS').textContent = NAMES[k][0]; $('astN').textContent = NAMES[k][1]; $('ast').style.color = '#' + new THREE.Color(COL[k]).getHexString(); this.at = t; this.re($('ast')); },
  grade(g, line) { $('grD').textContent = DEV[g] || ''; $('grT').textContent = g; $('grS').textContent = line; this.gt = 3.2; this.re($('gr')); },
  re(e) { e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); },
  hurt(h) { const v = $('vig'); v.style.transition = 'none'; v.style.opacity = h ? 1 : 0.7; void v.offsetWidth; v.style.transition = 'opacity .7s'; v.style.opacity = 0; this.re($('pl')); },
  flash(k) { const f = $('flash'); f.style.transition = 'none'; f.style.background = k === 'white' ? '#fff3cf' : '#a9dcff'; f.style.opacity = k === 'white' ? 0.95 : 0.28; void f.offsetWidth; f.style.transition = `opacity ${k === 'white' ? 1.3 : 0.6}s`; f.style.opacity = 0; },
  deny(k) { this.re($('b_' + (k === 'ult' ? 'brahma' : k))); },
  on(id, v) { const e = $(id); if (e._on !== v) { e._on = v; e.classList.toggle('on', v); } },
  css(e, k, v) { if (e['_' + k] !== v) { e['_' + k] = v; e.style[k] = v; } },
  draw(g, dt) {
    const s = g.state, h = g.hero, hp = clamp(h.hp / tune.player_hp * 100, 0, 100); this.hpg += (hp - this.hpg) * damp(hp < this.hpg ? 3 : 12, dt); this.css($('hpf'), 'width', hp.toFixed(1) + '%'); this.css($('hpg'), 'width', this.hpg.toFixed(1) + '%'); this.on('pl', hp < 30);
    for (let i = 0; i < 3; i++) { const v = clamp((s.energy - i * tune.astra_cost) / tune.astra_cost, 0, 1); this.css($('e' + i), 'width', (v * 100).toFixed(0) + '%'); $('e' + i).parentNode.classList.toggle('full', v >= 1); } for (const k of ['agni', 'vayu', 'varuna', 'rain', 'kavacha']) this.on('b_' + k, s.energy >= tune.astra_cost); const u = Math.floor(s.ult); if (this.u !== u) { this.u = u; $('b_brahma').style.setProperty('--p', u * 3.6 + 'deg'); } this.on('b_brahma', s.ult >= 100);
    const Q = !!s.got.agastya; if (this.qo !== Q) { this.qo = Q; $('b_rain').style.display = $('qv').style.display = Q ? '' : 'none'; } if (Q) { const nm = s.arrow ? GIFTS[s.arrow].name : 'Endless arrows'; if (this.qn !== nm) { this.qn = nm; $('qvN').textContent = nm; this.re($('qv')); } for (const k of ARROWS) { const e = $('q_' + k), c = s.cool[k] > 0 ? 1 - s.cool[k] / tune.divine_cooldown : 1; this.css(e, 'display', s.got[k] ? 'block' : 'none'); e.classList.toggle('sel', s.arrow === k); const v = (c * 360).toFixed(0) + 'deg'; if (e._p !== v) { e._p = v; e.style.setProperty('--p', v); } } }
    let r = 0; for (let i = 0; i < RANKS.length; i++) if (s.style >= RANKS[i][0]) r = i; if (this.r !== r) { if (r > (this.r || 0)) this.re($('rkN')); this.r = r; $('rkN').textContent = RANKS[r][1]; $('rk').dataset.r = r; } const lo = RANKS[r][0], hi = r + 1 < RANKS.length ? RANKS[r + 1][0] : 100; this.css($('rkf'), 'width', ((s.style - lo) / (hi - lo) * 100).toFixed(0) + '%'); if (this.c !== s.combo) { this.c = s.combo; $('cbN').textContent = s.combo; if (s.combo > 1) this.re($('cb')); } this.on('rk', r > 0 || s.combo > 1); this.on('cb', s.combo > 1);
    if (g.state.site === 'moon' || this.two) this.twins(g, dt); const b = g.state.site === 'moon' ? null : g.foes.find(e => e.boss); this.on('boss', !!b && !b.dead && !(g.cine && g.cine.kind === 'boss')); if (b && this.bn !== b.D.title) { $('boT').textContent = this.bn = b.D.title; $('boD').textContent = DEV[b.D.name] || ''; } if (b) { const v = clamp(b.hp / b.max * 100, 0, 100); this.css($('bof'), 'width', v.toFixed(1) + '%'); this.bg = this.bg === undefined || v > this.bg ? v : this.bg + (v - this.bg) * damp(3, dt); this.css($('bog'), 'width', this.bg.toFixed(1) + '%'); this.css($('bop'), 'width', clamp(b.poise / b.D.poise * 100, 0, 100).toFixed(0) + '%'); } else this.bg = undefined;
    // small bars over wounded enemies, the reticle, the lock, the way on
    const W = innerWidth, H = innerHeight, v = this.v3; let n = 0; for (const e of g.foes) { if (e.boss || e.dead || !(e.seen > 0) || n > 9) continue; e.seen -= dt; v.set(e.pos.x, e.pos.y + e.y + e.h + 0.45, e.pos.z).project(g.camera); if (v.z > 1) continue; const d = this.bars[n++]; d.style.display = 'block'; d.style.transform = `translate(${((v.x + 1) / 2 * W - 30).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)`; d.firstChild.style.width = clamp(e.hp / e.max * 100, 0, 100) + '%'; } for (; n < 10; n++) this.css(this.bars[n], 'display', 'none'), this.bars[n]._display = null;
    const aim = h.st === 'aim'; this.on('aim', aim); if (aim) { const k = 26 - 17 * h.draw; $('aim').style.setProperty('--g', k + 'px'); g.aimPoint(v); this.on('aimc', !!g.aimFoe); v.project(g.camera); const A = $('aim').style, was = this.aimXY || (this.aimXY = [0, 0]), ease = h.t < 0.05 ? 1 : 0.45; was[0] += (v.x - was[0]) * ease; was[1] += (v.y - was[1]) * ease; A.transform = `translate(${(was[0] * innerWidth / 2).toFixed(1)}px, ${(-was[1] * innerHeight / 2).toFixed(1)}px)`; const nk = g.nocked(); if (this.nk !== nk) { this.nk = nk; $('aim').style.setProperty('--c', nk ? '#' + new THREE.Color(COL[nk]).getHexString() : '#ffc24a'); } $('aim').classList.toggle('full', h.draw >= 1); }
    const L = h.lockOn; if (L && !L.dead) { v.set(L.pos.x, L.pos.y + L.y + L.h * 0.6, L.pos.z).project(g.camera); this.on('lock', v.z < 1); $('lock').style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px)`; } else this.on('lock', false);
    const go = s.status === 'travel' && s.t > 6 && !g.cine && !g.hot; this.on('cpw', s.status !== 'fight' && !g.cine); if (s.status !== 'fight') this.compass(g); if (go) { const a = g.goal(), d = dist2(h.pos, a), q = Math.min(1, 90 / d); v.set(lerp(h.pos.x, a.x, q), Math.max(lerp(h.pos.y, a.y, q), h.pos.y) + 4 + q, lerp(h.pos.z, a.z, q)).project(g.camera); const inF = d > 24 && v.z < 1 && Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.8; this.on('way', inF); if (inF) { $('way').style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px)`; const m = Math.round(d); if (this.m !== m) { this.m = m; $('wayD').textContent = m + ' m'; } } } else this.on('way', false);
    if (this.pr !== s.prompt) { this.pr = s.prompt; if (s.prompt) $('actT').textContent = s.prompt; } this.on('act', !!s.prompt && !g.cine);
    // words that come and go
    if (this.tq.length) { if (this.tt === 0) { $('tip').innerHTML = inWords(TIPS[this.tq[0]]); this.re($('tip')); } this.tt += dt; if (this.tt > 7) this.tq = []; } this.on('tip', this.tq.length > 0 && !g.cine); for (const [k, id] of [['bt', 'ban'], ['nt', 'note'], ['at', 'ast'], ['gt', 'gr'], ['st', 'sub'], ['mt', 'mv']]) { this[k] = Math.max(0, this[k] - dt); this.on(id, this[k] > 0); } this.on('cine', !!g.cine); $('hud').classList.toggle('dim', !!g.cine);
  },
  /** Two bars, one for each brother. */
  twins(g, dt) { const L = g.foes.filter(e => e.D.twin), on = g.state.site === 'moon' && L.some(e => !e.dead) && !(g.cine && g.cine.kind === 'twin'); this.two = on; this.on('boss2', on); if (!on) return; ['kumbha', 'nikumbha'].forEach((k, i) => { const e = L.find(q => q.kind === k), v = e ? clamp(e.hp / e.max * 100, 0, 100) : 0, G2 = this.tg || (this.tg = [100, 100]); G2[i] = v > G2[i] ? v : G2[i] + (v - G2[i]) * damp(3, dt); this.css($('twf' + i), 'width', v.toFixed(1) + '%'); this.css($('twg' + i), 'width', G2[i].toFixed(1) + '%'); this.css($('twp' + i), 'width', (e ? clamp(e.poise / e.D.poise * 100, 0, 100) : 0).toFixed(0) + '%'); $('tw' + i).classList.toggle('gone', !e || e.dead); $('tw' + i).classList.toggle('rage', !!e && !e.dead && e.phase > 1); }); },
  calm() { this.mt = 0; this.tq = []; this.bt = this.nt = this.at = this.gt = this.st = 0; },
};

const pin = a => a.kind === 'lair' ? '#ff5a30' : a.kind === 'home' ? '#fbeed2' : '#' + new THREE.Color(COL[a.id]).getHexString();
// ---- The map: the forest drawn once in ink and wash, its places on top ------------------------------------------
const atlas = {
  sel: null,
  bake() {
    const W = 560, c = $('mapC'); c.width = c.height = W; const x = c.getContext('2d'), I = x.createImageData(W, W), D = I.data, S = HALF * 2 / W; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const u = i * S - HALF, v = j * S - HALF, y = groundY(u, v), sh = clamp((groundY(u - 3, v - 3) - y) * -0.1 + 1, 0.55, 1.4), lf = gridAt(LEAF, u, v), rd = gridAt(ROADD, u, v), h = clamp(y / 45, 0, 1), n = (hash2(i, j) - 0.5) * 9; let r = lerp(198, 148, h), g = lerp(170, 118, h), b = lerp(118, 82, h); if (lf > 0.1) { const k = Math.min(lf, 1) * 0.55; r = lerp(r, 84, k); g = lerp(g, 100, k); b = lerp(b, 58, k); } const bn = burnt(u, v) * 0.55, dk = dusky(u, v) * 0.45; r = lerp(lerp(r, 104, bn), 100, dk); g = lerp(lerp(g, 58, bn), 86, dk); b = lerp(lerp(b, 42, bn), 128, dk); if (y < 0) { r = 62; g = 104; b = 122; } else if (y < 0.5) { r *= 0.72; g *= 0.72; b *= 0.72; } if (rd < 2.4) { r = 246; g = 222; b = 168; } const k = (j * W + i) * 4; D[k] = r * sh + n; D[k + 1] = g * sh + n; D[k + 2] = b * sh + n; D[k + 3] = 255; } x.putImageData(I, 0, 0);
    for (const a of SITES) { const b = document.createElement('button'); b.className = 'mp ' + a.kind; b.style.left = (a.x + HALF) / HALF * 50 + '%'; b.style.top = (a.z + HALF) / HALF * 50 + '%'; b.style.setProperty('--c', pin(a)); b.innerHTML = `<i></i><span>${a.name}</span>`; b.addEventListener('click', () => { this.pick(a); }); b.addEventListener('dblclick', () => { this.pick(a); this.act(); }); $('mapP').append(b); a.pin = b; } this.done = true;
  },
  open(g) { this.g = g; if (!this.done) this.bake(); const s = g.state, h = g.hero; for (const a of SITES) { a.pin.classList.toggle('lit', !!a.lit); a.pin.classList.toggle('won', !!(a.kind === 'lair' ? s.done[a.id] : s.got[a.id])); } const m = $('mapH'); m.style.left = (h.pos.x + HALF) / HALF * 50 + '%'; m.style.top = (h.pos.z + HALF) / HALF * 50 + '%'; m.style.transform = `rotate(${180 - h.yaw * 180 / Math.PI}deg)`; $('mapG').textContent = g.aim(); this.pick(g.goal()); },
  can() { return this.sel.lit && this.g.state.status === 'travel' && !this.g.hot; },
  pick(a) { this.sel = a; for (const b of SITES) b.pin.classList.toggle('sel', a === b); const s = this.g.state, d = Math.round(dist2(a, this.g.hero.pos)); $('mapV').textContent = DEV[a.name] || ''; $('mapN').textContent = a.name; $('mapS').textContent = a.sub; $('mapI').textContent = a.kind === 'lair' ? (s.done[a.id] ? `Slain. Your best: ${(s.marks || {})[a.id] || 'Yoddha'}. You can fight here again.` : a.id === 'khara' && this.g.world.gate.shut ? 'Sealed until the three generals fall.' : a.id === 'moon' ? 'Two brothers wait here, and a gift behind them.' : 'A general waits here.') : GIFTS[a.id] ? (s.got[a.id] ? `You carry the gift: ${GIFTS[a.id].name}.` : `A gift waits here: ${GIFTS[a.id].name}.`) : 'Home.'; $('mapD').textContent = d + ' m away'; const c = this.can(); $('mapB').textContent = c ? 'Travel here' : a.lit ? 'Enemies are near' : 'Mark on the compass'; $('mapB').disabled = a.lit && !c; },
  move(dx, dz) { let b = null, bs = 1e9; for (const a of SITES) { if (a === this.sel) continue; const x = a.x - this.sel.x, z = a.z - this.sel.z, l = Math.hypot(x, z), k = (x * dx + z * dz) / l; if (k > 0.45 && l / k < bs) { bs = l / k; b = a; } } if (b) { this.pick(b); sfx.play('lock'); } },
  act() { if (this.can()) { const id = this.sel.id; actions.resume(); this.g.travel(id); } else if (!this.sel.lit) { this.g.state.mark = this.sel.id; actions.resume(); } },
};
