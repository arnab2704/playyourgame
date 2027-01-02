// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-31
// Thumbs on a phone: the left one walks, the right one looks and fights. Everything becomes the same keys the keyboard sends.
'use strict';

const touch = {
  on: false, ids: new Map(), stick: { id: null, cx: 0, cy: 0 }, looking: null, last: '', upright: false,
  NAMES: { E: 'Tap' },
  TIPS: {
    move: 'Left thumb walks the lamp-lit path. Drag on the right side to look.', blade: '<b>Blade</b>: keep tapping for a combo; hold it to launch them.', dodge: '<b>Dodge</b>: slip a blow at the last moment and time slows.',
    bow: 'Hold <b>Bow</b>, drag to aim, let go to loose.', agni: 'Your power is full. Tap the flame to call Agni.', quiver: 'Your quivers never empty. Hold <b>Stream</b> and drag to aim. The falling arrows call the rain.',
    divine: 'Draw fully and let go: the gifted arrow flies. Tap its name to change it.', gift: 'The way to the altar is open. Walk up and tap the words.', map: '<b>Map</b>, top right, shows what waits: gold and coloured for gifts, red for generals.',
    shield: 'The dome raises the Kavacha. What strikes it comes back to them.', sprint: 'Keep <b>Dodge</b> held to sprint. <b>Jump</b> twice to leap high.', storm: 'Vayu, the wind, gathers them. Send Agni into the storm and it burns.',
    lift: 'Shades dive from above. Arrows bring them down. Varuna, the water, heals you.', ult: 'The Brahmastra is ready. Tap the great star.', tide: '<b>Jump</b> the violet rings as they pass under you.',
    trialmoon: 'Every gift is yours here. The dome raises the Kavacha; tap the arrow\'s name to change it.',
  },
  /** Turns the thumb controls on, once. */
  start() {
    if (this.on) return; this.on = true; document.body.parentNode.classList.add('touch'); Object.assign(TIPS, this.TIPS);
    const ui2 = document.createElement('div'); ui2.id = 'tc'; const ic = { KeyJ: 'M10 38L36 8l4-1-1 4L13 41zM8 32l9 9M8 42l5-5', KeyK: 'M14 6c18 6 18 30 0 36M14 6v36M6 24h34m-6-5l6 5-6 5', stream: 'M6 14h30m-6-5l6 5-6 5M12 24h30m-6-5l6 5-6 5M6 34h30m-6-5l6 5-6 5', Space: 'M24 40V10m-11 11l11-11 11 11', ShiftLeft: 'M8 14l10 10L8 34M20 14l10 10-10 10M32 14l10 10-10 10', KeyQ: 'M24 6v9M24 33v9M6 24h9M33 24h9M24 15a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', Tab: 'M6 11l12-4 12 4 12-4v30l-12 4-12-4-12 4zM18 7v30M30 11v30', Escape: 'M17 10v28M31 10v28' };
    const B = (k, n, t) => `<div class="tb" id="t_${n}" data-c="${k}"><svg viewBox="0 0 48 48"><path d="${ic[k]}"/></svg><span>${t}</span></div>`;
    ui2.innerHTML = `<div id="tz"></div><div id="ts"><i></i></div>${B('KeyJ', 'hit', 'Blade')}${B('KeyK', 'bow', 'Bow')}${B('stream', 'str', 'Stream')}${B('Space', 'jump', 'Jump')}${B('ShiftLeft', 'dodge', 'Dodge')}${B('KeyQ', 'lock', 'Lock')}${B('Tab', 'map', 'Map')}${B('Escape', 'esc', 'Pause')}`;
    document.body.append(ui2); const turn = document.createElement('div'); turn.id = 'turn'; turn.innerHTML = '<svg viewBox="0 0 48 48"><path d="M8 18h32v20H8zM14 10c6-5 14-5 20 0m0 0V4m0 6h-6"/></svg><p>Turn your phone sideways</p><button class="btn q">Play upright anyway</button>'; document.body.append(turn); turn.querySelector('button').addEventListener('click', () => { this.upright = true; this.check(); });
    this.ring = $('ts'); this.knob = this.ring.firstChild; const keys = { b_agni: 'Digit1', b_vayu: 'Digit2', b_varuna: 'Digit3', b_rain: 'Digit4', b_kavacha: 'KeyF', b_brahma: 'KeyR', qv: 'KeyC', act: 'KeyE' }; for (const k in keys) { $(k).dataset.c = keys[k]; $(k).classList.add('tk'); }
    const zone = $('tz'); zone.addEventListener('pointerdown', e => { if (this.stick.id !== null || e.pointerType === 'mouse') return; e.preventDefault(); zone.setPointerCapture(e.pointerId); const s = this.stick; s.id = e.pointerId; s.cx = e.clientX; s.cy = e.clientY; this.ring.classList.add('on'); this.push(e.clientX, e.clientY); });
    zone.addEventListener('pointermove', e => { if (e.pointerId === this.stick.id) this.push(e.clientX, e.clientY); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, e => { if (e.pointerId === this.stick.id) this.rest(); });
    document.querySelectorAll('.tb, .tk').forEach(b => { b.addEventListener('pointerdown', e => { if (scene !== 'play' || e.pointerType === 'mouse') return; e.preventDefault(); e.stopPropagation(); startAudio(); b.setPointerCapture(e.pointerId); const c = b.dataset.c === 'stream' ? ['KeyK', 'KeyJ'] : [b.dataset.c]; b.classList.add('dn'); for (const k of c) { down.add(k); hit.add(k); } this.ids.set(e.pointerId, { b, c, x: e.clientX, y: e.clientY }); }); });
    // dragging: the finger that landed on open ground looks; one that holds a fighting button looks too, so a held bow can be aimed
    canvas2look(this);
    document.addEventListener('visibilitychange', () => { if (document.hidden && scene === 'play') go('pause'); }); addEventListener('blur', () => this.drop()); addEventListener('resize', () => this.check()); for (const n of ['click', 'touchend']) addEventListener(n, startAudio);
    document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && ['start', 'load', 'temple', 'resume', 'roam', 'retry'].includes(b.dataset.go)) this.wide(); }); document.addEventListener('touchmove', e => { if (scene === 'play' && e.cancelable) e.preventDefault(); }, { passive: false });
    const watch = () => { if (document.body.classList.contains('s-load')) return void requestAnimationFrame(watch); if (scene !== this.last) { this.last = scene; this.drop(); this.check(); } $('t_str').style.display = scene === 'play' && state.got.agastya ? '' : 'none'; requestAnimationFrame(watch); }; requestAnimationFrame(watch);
  },
  /** Where the left thumb is, as a push from 0 to 1. Past the rim the ring comes along, so turning back answers at once. */
  push(px, py) {
    const s = this.stick, R = 52; let dx = px - s.cx, dy = py - s.cy, d = Math.hypot(dx, dy); if (d > R) { s.cx += dx * (1 - R / d); s.cy += dy * (1 - R / d); dx = px - s.cx; dy = py - s.cy; d = R; }
    const a = Math.max(0, d / R - 0.1) / 0.9, k = d ? a ** 1.25 / d : 0; pad.x = dx * k; pad.y = -dy * k; this.ring.style.left = s.cx + 'px'; this.ring.style.top = s.cy + 'px'; this.knob.style.translate = `${dx}px ${dy}px`;
  },
  rest() { this.stick.id = null; pad.x = pad.y = 0; this.ring.classList.remove('on'); this.ring.style.left = this.ring.style.top = this.knob.style.translate = ''; },
  letGo(id) { const f = this.ids.get(id); if (!f) return; this.ids.delete(id); f.b.classList.remove('dn'); for (const c of f.c) if (![...this.ids.values()].some(o => o.c.includes(c))) down.delete(c); },
  drop() { for (const id of [...this.ids.keys()]) this.letGo(id); this.looking = null; this.rest(); },
  /** Fills the screen and turns it, where the phone allows a page to do that. Must be called inside a tap. */
  wide() { const e = document.documentElement, turn = () => { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); }; if (document.fullscreenElement) return turn(); if (e.requestFullscreen) e.requestFullscreen({ navigationUI: 'hide' }).then(turn).catch(() => {}); },
  /** Held upright, the journey waits behind a cover until the phone is turned. */
  check() { const w = this.on && scene === 'play' && !this.upright && innerHeight > innerWidth; $('turn').classList.toggle('on', w); this.waiting = w; },
};
function canvas2look(T) {
  const at = e => { const K = tune.touch_look; look.x += (e.clientX - T.at.x) * K; look.y += (e.clientY - T.at.y) * K; T.at = { x: e.clientX, y: e.clientY }; };
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || scene !== 'play' || T.looking !== null || e.target.closest('button, input, #tz')) return; T.looking = e.pointerId; T.at = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => { if (scene !== 'play' || e.pointerType === 'mouse') return; if (e.pointerId === T.looking) return at(e); const f = T.ids.get(e.pointerId); if (!f) return; const K = tune.touch_look; look.x += (e.clientX - f.x) * K; look.y += (e.clientY - f.y) * K; f.x = e.clientX; f.y = e.clientY; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === T.looking) T.looking = null; T.letGo(e.pointerId); });
}
if (PHONE) touch.start(); else addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touch.start(); }, { capture: true, passive: true });
