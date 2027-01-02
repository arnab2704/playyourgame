// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-31
// The tale: what is said on the road and before each blow, the dawn after Khara, how hard the forest is, and lords fought again.
'use strict';

const NARR = ''; // the teller has no name on screen
const TALE = {
  start: [[NARR, 'Rama entered the great forest of Dandaka, steady and unafraid, and saw the hermitages of the sages.', VERSES.start], [NARR, 'Fourteen years of exile. A promise made by a father, and kept by his son.'], [NARR, 'In Dandaka the sages no longer light their fires. Khara\'s host comes to the smoke.'], ['Rama', 'Then I will light them again.']],
  agastya: [['Agastya', 'Three generals hold this forest. While they stand, the gate of Janasthana stays shut.'], ['Agastya', 'The gods left gifts at their shrines for the one who would ask. Go and ask.'], ['Rama', 'And when the gate opens?'], ['Agastya', 'Then Khara will learn your name.']],
  gate: [[NARR, 'Far to the north, a gate that no one closed begins to open.'], ['Rama', 'He knows I am coming. Good.'], [NARR, 'Rama is dharma in a human body: kind, and brave in the truth.', VERSES.gate]],
};
const LORDS = { // when he comes, when he rages, when he falls
  viradha: { come: [['Viradha', 'No weapon ever made can open this hide. Come closer, little prince.']], rage: [['Viradha', 'You scratch! Nothing has scratched me in a hundred years!']], fall: [['Viradha', 'I sang in heaven once, before the curse. I remember the song. Thank you, Rama.']] },
  dushana: { come: [['Dushana', 'Fourteen thousand march when I speak. How many did you bring?'], ['Rama', 'One.']], rage: [['Dushana', 'Good iron only wakes in the fire!']], fall: [['Dushana', 'Tell my brother the wall is down.']] },
  trishira: { come: [['Trishira', 'One of us prays for you. One is thirsty. I only wish to watch.']], rage: [['Trishira', 'Now all three of us are awake.']], fall: [['Trishira', 'Three heads, and we all see the same light. So this is how it ends. It is kind.']] },
  khara: { come: [['Khara', 'You shamed my sister, prince. I have brought an army to ask you why.'], ['Rama', 'You ate the sages in their sleep. That is why I am here.']], rage: [['Khara', 'Then burn with me, and let the forest be our ash!']], fall: [['Khara', 'My brother has ten heads and an island of gold. He will hear of this.'], ['Rama', 'Let him hear.']] },
  kumbha: { come: [['Kumbha', 'Our father slept, and the world was glad. We do not sleep.'], ['Nikumbha', 'Bring him to the water, brother.']], fall: [['Nikumbha', 'Brother? Brother! I will put you out like a lamp!']] },
  nikumbha: { fall: [['Kumbha', 'He was the younger. I was meant to go first.']] },
};
const DAWN = [['Agastya', 'Listen. No drums. Light your fires, all of you, and sleep.'], [NARR, 'That night, for the first time in years, smoke rose over Dandaka and nothing came to it.'], ['Rama', 'Thirteen years are left. Let them be quiet ones.']];

/** What the player has chosen, kept apart from the journey so that a new journey does not undo it. */
const setup = {
  level: 1, KEYS: ['volume', 'music_volume', 'mouse_speed', 'cam_shake', 'power_cam', 'film'],
  load() { if (params.get('manual')) return; try { const o = JSON.parse(localStorage.getItem('astra-set')); if (!o) return; if (o.level >= 0 && o.level < LEVELS.length) this.level = o.level; for (const k of this.KEYS) { const c = CONFIG[k]; if (typeof o[k] === 'number' && isFinite(o[k])) c.value = clamp(o[k], c.min, c.max); } } catch (e) { /* nothing kept yet */ } },
  save() { this.show(); if (params.get('manual')) return; const o = { level: this.level }; for (const k of this.KEYS) o[k] = CONFIG[k].value; try { localStorage.setItem('astra-set', JSON.stringify(o)); } catch (e) { /* private window */ } },
  next() { this.level = (this.level + 1) % LEVELS.length; this.save(); },
  show() { document.querySelectorAll('.lv').forEach(b => { b.textContent = 'Challenge: ' + LEVELS[this.level].name; b.title = LEVELS[this.level].line; }); },
};
/** Three ways to walk the forest; the numbers are in config.js. */
const LEVELS = [
  { name: 'Pilgrim', line: 'Lighter blows, for the story and the road', dmg: () => tune.pilgrim_damage, hp: () => tune.pilgrim_health },
  { name: 'Warrior', line: 'As the forest was meant to be', dmg: () => 1, hp: () => 1 },
  { name: 'Legend', line: 'Fewer mistakes are forgiven', dmg: () => tune.legend_damage, hp: () => tune.legend_health },
];
const GRADES = ['Yoddha', 'Rathi', 'Atirathi', 'Maharathi'];
{
  const P = Game.prototype, was = { intro: P.intro, arrive: P.arrive, enter: P.enter, journey: P.journey, slay: P.slay, cleared: P.cleared, camStep: P.camStep, goal: P.goal, aim: P.aim };
  /** Speaks lines one after another. A new speech replaces the one before it. */
  P.tell = function (lines, wait = 0) { this.talk = lines.map(l => ({ who: l[0], line: l[1], v: l[2], t: 1.7 + l[1].length * 0.052 + (l[2] ? 2 : 0) })); this.talkT = wait; };
  P.talkStep = function (dt) { if (!this.talk || !this.talk.length || (this.talkT -= dt) > 0) return; const l = this.talk.shift(); ui.say(l.who, l.line, l.t, l.v); this.speak = { who: l.who, line: l.line, age: 0, len: Math.min(l.t, 0.35 + l.line.length * 0.058) }; this.talkT = l.t + 0.25; };
  P.intro = function () { was.intro.call(this); this.tell(TALE.start, 4.4); };
  P.arrive = function (id) { this.talk = null; ui.st = 0; this.state.echo = false; was.arrive.call(this, id); };
  P.enter = function (a) { was.enter.call(this, a); const L = LORDS[a.id === 'moon' ? 'kumbha' : a.id]; if (L && !this.state.echo) this.tell(L.come, 0.9); };
  P.slay = function (e, ...q) { const first = !e.dead; was.slay.call(this, e, ...q); const L = LORDS[e.kind]; if (first && e.dead && e.boss && L && L.fall && !this.state.echo && (!e.D.twin || this.brothers().length)) this.tell(L.fall, 0.5); };
  P.cleared = function () {
    const s = this.state, id = s.site, a = SITE[id], echo = s.echo, gate = GENERALS.every(g => s.done[g]); was.cleared.call(this); s.echo = false; s.marks = s.marks || {}; const r = this.grade(s.peak, s.taken); if (a.kind === 'lair' && !(GRADES.indexOf(s.marks[id]) >= GRADES.indexOf(r))) { s.marks[id] = r; this.save(); }
    if (echo) return; if (s.status === 'won') { this.cine = { kind: 'dawn', t: 0, len: this.won, h: this.hero.pos.clone() }; const left = this.talk || []; this.tell(DAWN); this.talk = [...left, ...this.talk]; this.talkT = 1.2; } else if (!gate && GENERALS.every(g => s.done[g])) { const more = this.talk && this.talk.length ? this.talk : []; this.talk = [...more, ...TALE.gate.map(l => ({ who: l[0], line: l[1], v: l[2], t: 1.7 + l[1].length * 0.052 + (l[2] ? 2 : 0) }))]; this.talkT = Math.max(this.talkT || 0, 3.4); }
  };
  P.journey = function (dt) {
    const s = this.state, had = s.got.agastya; was.journey.call(this, dt); this.talkStep(dt); if (!had && s.got.agastya) this.tell(TALE.agastya, 3.2);
    for (const e of this.foes) if (e.boss && !e.dead && e.phase > 1 && !e.D.twin && !e.raged) { e.raged = true; if (!s.echo && LORDS[e.kind]) this.tell(LORDS[e.kind].rage, 0.5); }
    if (s.status !== 'travel' || this.hot || this.cine || s.prompt) return; const h = this.hero.pos; // a lord already slain can be fought again
    for (const a of SITES) if (a.kind === 'lair' && s.done[a.id] && (a.id !== 'moon' || s.got.moon) && dist2(h, a) < 6 && Math.abs(h.y - a.y) < 4) { s.prompt = `Fight ${a.id === 'moon' ? 'the brothers' : FOES[a.id].name} again`; if (hit.has('KeyE')) { s.echo = true; this.enter(a); } }
  };
  P.goal = function () { const s = this.state, g = was.goal.call(this); return s.done.khara && (g.id === 'khara' || g.kind === 'home') ? SITE.panchavati : g; };
  P.aim = function () { const s = this.state, g = this.goal(); if (!s.done.khara) return was.aim.call(this); return g.kind === 'home' ? 'Dandaka is free' : was.aim.call(this) === 'Dandaka is free' ? 'One gift still waits' : was.aim.call(this); };
  P.camStep = function (dt) { // over the trees, as the first smoke rises
    was.camStep.call(this, dt); const q = this.cine; if (!q || q.kind !== 'dawn') return; const c = this.cam, u = q.t / q.len, k = smooth(0, 0.14, u), a = 0.7 + u * 0.9, r = 7 + u * 21; _p.set(q.h.x + Math.sin(a) * r, q.h.y + 2 + smooth(0.05, 1, u) * 24, q.h.z + Math.cos(a) * r); _p.y = Math.max(_p.y, groundY(_p.x, _p.z) + 1.5); c.P.lerp(_p, k); _p.set(q.h.x - Math.sin(a) * u * 26, q.h.y + 1.4 + u * 5, q.h.z - Math.cos(a) * u * 26); c.T.lerp(_p, k); c.fov = lerp(c.fov, 52, k);
  };
}
