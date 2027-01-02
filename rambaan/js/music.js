// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-31
// Devotional music, all of it made here: tanpura, bansuri, veena, tabla, manjira, temple bell, conch, and a few voices that chant Om.
// The Om belongs to prayer (title, shrines, lamps, gifts, quiet roads); it is never sung over a fight.
'use strict';

const music = {
  SA: 146.83, ac: null, bus: null, wet: null, B: {}, step: 0, next: 0, drone: 0, dn: 0, omAt: 0, mood: '', want: '', heat: 0,
  /** Each mood: beats a minute, tabla pattern (D both hands, G low, N ring, T soft, K dry), which melodies, how loud each part is. */
  MOODS: {
    title: { bpm: 60, tabla: '', raga: 'bhupali', rest: 1, flute: 1, veena: 0.5, cym: 0, om: 24, first: 2.5 },
    calm: { bpm: 72, tabla: 'D...N.T.G.K.N...', raga: 'bhupali', rest: 1, flute: 0.9, veena: 0.6, cym: 0.35, om: 52, first: 14 },
    shrine: { bpm: 60, tabla: '', raga: 'bhupali', rest: 1, flute: 0.8, veena: 0.7, cym: 0.3, om: 22, first: 1.5 },
    dark: { bpm: 54, tabla: '', raga: 'bhairav', rest: 2, flute: 0.75, veena: 0.45, cym: 0, om: 75, first: 30 },
    fight: { bpm: 112, tabla: 'D.KKG.DKN.KTD.GK', raga: 'durga', riff: 1, veena: 1, cym: 0.7, low: [0, 6, 10] },
    boss: { bpm: 126, tabla: 'DKGKD.NKD.GTDDNK', raga: 'bhairavF', riff: 1, veena: 1, cym: 0.8, low: [0, 3, 6, 10, 12] },
    dawn: { bpm: 80, tabla: 'D.GKN.T.N.K.D.NK', raga: 'bhupali', rest: 0, flute: 1, veena: 0.8, cym: 0.7, om: 14, first: 1 },
  },
  /** Melodies written for this game: semitones above Sa, then beats. Four bars each. */
  RAGA: {
    bhupali: ['4:2 7:1 9:1 12:4 9:1 7:1 4:2 2:1 4:1 2:2', '7:1 9:1 12:2 14:1 12:1 9:2 7:2 4:1 7:1 4:1 2:1 0:2', '0:2 2:1 4:1 7:3 4:1 9:3 7:1 4:4', '12:2 14:1 16:3 14:1 12:1 9:1 12:1 7:2 4:1 2:1 0:2', '4:1 2:1 0:2 -3:1 0:1 2:2 4:4 2:1 4:1 0:2'],
    bhairav: ['0:2 1:4 0:2 -1:2 0:6', '4:1 5:1 7:3 8:4 7:2 5:1 4:4', '7:2 8:3 7:1 5:1 4:1 5:2 4:1 1:3 0:2', '8:1 11:1 12:5 11:1 8:3 7:5'],
    durga: [[0, , 2, 5, , 7, 5, , 9, , 7, 5, 2, , 5, 2], [12, , 9, 7, , 5, 7, , 9, , 7, 5, 2, 5, 2, 0], [5, , 5, 7, , 9, 7, , 12, , 14, 12, 9, , 7, 5]],
    bhairavF: [[0, , 1, 4, , 5, 4, 1, 0, , 7, 8, , 7, 5, 4], [12, , 11, 8, , 7, 8, , 11, , 8, 7, 5, , 4, 1], [7, , 8, 7, , 5, 4, , 5, 4, 1, 0, , 1, 0, 0]],
  },
  f(n, oct = 1) { return this.SA * oct * 2 ** (n / 12); },

  // ---- Instruments, each drawn once off to the side and kept as a short recording ----------------------------------------
  async draw(len, ch, make) {
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, mk = r => new OC(ch, Math.ceil(len * r), r); let o; try { o = mk(len > 3.5 ? 24000 : this.ac.sampleRate); } catch (e) { o = mk(this.ac.sampleRate); } /* long low sounds need half the room */ make(o); const b = await o.startRendering(); let m = 0;
    for (let c = 0; c < ch; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i += 3) { const a = Math.abs(d[i]); if (a > m) m = a; } } b.k = m > 0 ? 1 / m : 1; await new Promise(r => setTimeout(r, 30)); return b; // k brings it to full height; a breath, so no frame is held up
  },
  /** Many pure tones, each with its own strength, start and fade. */
  tones(o, L) { for (const [f, v, a, d, f1] of L) { const s = o.createOscillator(), g = o.createGain(); s.frequency.setValueAtTime(f, 0); if (f1) s.frequency.exponentialRampToValueAtTime(f1, d * 0.5); g.gain.setValueAtTime(0.00001, 0); g.gain.linearRampToValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.00001, a + d); s.connect(g).connect(o.destination); s.start(0); s.stop(a + d + 0.02); } },
  hiss(o) { if (!sfx.buf) sfx.noise(); const s = o.createBufferSource(); s.buffer = sfx.buf; s.loop = true; s.loopStart = fxr(); return s; }, // one short stretch of noise serves every instrument
  puff(o, f, q, v, d, type = 'bandpass') { const s = this.hiss(o, d), b = o.createBiquadFilter(), g = o.createGain(); b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, 0); g.gain.exponentialRampToValueAtTime(0.0001, d); s.connect(b).connect(g).connect(o.destination); s.start(0); },
  async build() {
    const B = this.B, sa = this.SA;
    // tanpura: the buzz blooms, higher tones waking after the lower ones
    B.tan = await this.draw(5.5, 1, o => this.tones(o, Array.from({ length: 26 }, (_, i) => { const n = i + 1; return [sa * n * (1 + n * n * 0.00002), (n < 3 ? 0.55 : 1) / n ** 0.75 * (n % 5 === 0 ? 0.6 : 1), 0.008 + n * 0.022, 4.9 / (1 + n * 0.07)]; })));
    // Om: five voices breathe in, open on A and O, close through U, and hum M
    B.om = await this.draw(10, 2, o => {
      const V = { a: [[730, 1], [1090, 0.5], [2440, 0.16], [3400, 0.08]], o: [[500, 1], [860, 0.45], [2400, 0.1], [3300, 0.05]], u: [[330, 1], [740, 0.22], [2250, 0.04], [3200, 0.02]], m: [[250, 0.85], [1000, 0.035], [2200, 0.015], [3000, 0.006]] }, plan = [[0, 'a'], [0.9, 'a'], [2.1, 'o'], [4.4, 'o'], [5.3, 'u'], [5.9, 'u'], [6.5, 'm'], [9.8, 'm']];
      [[1, 0, -0.5, 1], [1.004, 0.09, 0.5, 0.9], [0.996, 0.16, 0.15, 0.8], [0.5, 0.05, -0.1, 0.85], [0.5015, 0.2, 0.3, 0.6]].forEach(([k, at, pan, vol], n) => {
        const s = o.createOscillator(), src = o.createGain(), out = o.createGain(), P = o.createStereoPanner ? o.createStereoPanner() : o.createGain(); s.type = 'sawtooth'; if (P.pan) P.pan.value = pan; const F = sa * k; s.frequency.setValueAtTime(F * 0.965, at); s.frequency.exponentialRampToValueAtTime(F, at + 0.45);
        for (const [hz, cents, from] of [[4.9 + n * 0.17, 13, 1.6], [0.63 + n * 0.11, 7, 0]]) { const l = o.createOscillator(), g = o.createGain(); l.frequency.value = hz; g.gain.setValueAtTime(from ? 0 : cents, 0); if (from) g.gain.linearRampToValueAtTime(cents, from + 2); l.connect(g).connect(s.detune); l.start(0); }
        const br = this.hiss(o, 10), bg = o.createGain(); bg.gain.value = 0.035; br.connect(bg).connect(src); br.start(0); s.connect(src); const shift = 1 + (n - 2) * 0.022;
        for (let i = 0; i < 4; i++) { const b = o.createBiquadFilter(), g = o.createGain(); b.type = 'bandpass'; b.Q.value = [6, 9, 15, 18][i]; for (const [t, v] of plan) { b.frequency[t ? 'linearRampToValueAtTime' : 'setValueAtTime'](V[v][i][0] * shift, t); g.gain[t ? 'linearRampToValueAtTime' : 'setValueAtTime'](V[v][i][1], t); } src.connect(b).connect(g).connect(out); }
        const g = out.gain; g.setValueAtTime(0.0001, at); g.linearRampToValueAtTime(vol, at + 0.7); g.setValueAtTime(vol, 6); g.linearRampToValueAtTime(vol * 0.75, 7.6); g.linearRampToValueAtTime(0.0001, 9.7); out.connect(P).connect(o.destination); s.start(at); s.stop(10);
      });
    });
    B.vee = await this.draw(3, 1, o => { this.tones(o, Array.from({ length: 16 }, (_, i) => { const n = i + 1; return [sa * 2 * n * (1 + n * n * 0.00006), Math.abs(Math.sin(n * 0.42)) / n ** 0.6, 0.002 + n * 0.0012, 2.6 / (1 + n * 0.32)]; })); this.puff(o, 1800, 1, 0.12, 0.03); });
    B.bell = await this.draw(6, 1, o => { this.tones(o, [[0.5, 0.35, 5.6], [1, 1, 4.6], [1.004, 0.7, 4.4], [1.19, 0.4, 3.2], [1.5, 0.3, 2.8], [2.0, 0.5, 2.4], [2.51, 0.3, 1.6], [2.66, 0.2, 1.4], [3.01, 0.22, 1.1], [4.1, 0.16, 0.7], [5.4, 0.1, 0.4]].map(([k, v, d]) => [sa * 4 * k, v, 0.002, d])); });
    B.cym = await this.draw(0.9, 1, o => this.tones(o, [2730, 2741, 4110, 5480, 5517, 7350, 8900].map((f, i) => [f, 0.5 / (1 + i * 0.3), 0.001, 0.8 / (1 + i * 0.22)])));
    B.G = await this.draw(0.7, 1, o => { this.tones(o, [[sa * 0.78, 1, 0.003, 0.62, sa * 0.56], [sa * 1.5, 0.22, 0.002, 0.2, sa * 1.1]]); this.puff(o, 400, 0.8, 0.3, 0.03, 'lowpass'); });
    B.N = await this.draw(0.6, 1, o => { this.tones(o, [[sa * 2, 0.5, 0.001, 0.36], [sa * 4, 1, 0.001, 0.3], [sa * 6, 0.45, 0.001, 0.2], [sa * 8, 0.25, 0.001, 0.12]]); this.puff(o, 3200, 1.2, 0.5, 0.025); });
    B.K = await this.draw(0.12, 1, o => { this.puff(o, 1300, 1.4, 1, 0.055); this.tones(o, [[sa * 3.1, 0.25, 0.001, 0.05]]); });
    B.low = await this.draw(1.1, 1, o => { this.tones(o, [[92, 1, 0.002, 1, 52], [150, 0.4, 0.002, 0.3, 90]]); this.puff(o, 700, 0.7, 0.6, 0.07, 'lowpass'); });
    // conch: lips find the note, then it swells and fills the air
    B.shankh = await this.draw(4.2, 1, o => { const s = o.createOscillator(), g = o.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(sa * 1.72, 0); s.frequency.exponentialRampToValueAtTime(sa * 2, 0.45); s.frequency.setValueAtTime(sa * 2, 3); s.frequency.linearRampToValueAtTime(sa * 1.93, 4.1); const l = o.createOscillator(), lg = o.createGain(); l.frequency.value = 5.4; lg.gain.value = 9; l.connect(lg).connect(s.detune); l.start(0); for (const [f, q, v] of [[310, 5, 1], [640, 6, 0.55], [1250, 6, 0.2]]) { const b = o.createBiquadFilter(), k = o.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; k.gain.value = v; s.connect(b).connect(k).connect(g); } const n = this.hiss(o, 4.2), nb = o.createBiquadFilter(), ng = o.createGain(); nb.type = 'bandpass'; nb.frequency.value = 700; ng.gain.value = 0.05; n.connect(nb).connect(ng).connect(g); n.start(0); g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(0.45, 0.3); g.gain.linearRampToValueAtTime(1, 1.5); g.gain.setValueAtTime(1, 2.8); g.gain.linearRampToValueAtTime(0.0001, 4.15); g.connect(o.destination); s.start(0); });
    this.ready = true;
  },
  /** A stone hall: sound that fades, its high part first. */
  hall(ac) { const n = Math.floor(ac.sampleRate * (PHONE ? 1.7 : 2.6)), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const u = i / n, k = 0.75 - u * 0.62; y += ((fxr() * 2 - 1) - y) * k; d[i] = y * Math.exp(-u * 5.5) * Math.min(1, i / 300); } } const r = ac.createConvolver(); r.buffer = b; return r; },
  open(ac, out) { this.ac = ac; const bus = this.bus = ac.createGain(), wet = this.wet = ac.createGain(), h = this.hall(ac); bus.gain.value = tune.music_volume; bus.connect(out); wet.connect(h).connect(bus); const w = this.wave = ac.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, 0.3, 0.16, 0.05, 0.02])); return w; },

  // ---- Players ---------------------------------------------------------------------------------------------------------
  hit(n, t, v, rate = 1, wet = 0.2) { const b = this.B[n]; if (!b || v <= 0) return null; const ac = this.ac, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v * b.k; s.connect(g); g.connect(this.bus); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w).connect(this.wet); } s.start(Math.max(t, 0)); return { s, g }; },
  /** One breath of bansuri: a line of notes, sliding into one another. */
  flute(line, t, beat, v, dark) {
    const ac = this.ac, N = line.split(' ').map(q => q.split(':').map(Number)), len = N.reduce((a, q) => a + q[1], 0) * beat, o = ac.createOscillator(), g = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain(), nz = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(), w = ac.createGain(); if (!sfx.buf) sfx.noise();
    o.setPeriodicWave(this.wave); nz.buffer = sfx.buf; nz.loop = true; nf.type = 'bandpass'; nf.Q.value = 7; ng.gain.value = 0.16; vib.frequency.value = dark ? 3.1 : 5.1; vg.gain.value = 0; w.gain.value = 0.6; vib.connect(vg).connect(o.detune); o.connect(g); nz.connect(nf).connect(ng).connect(g); g.connect(this.bus); g.connect(w).connect(this.wet); g.gain.setValueAtTime(0.0001, t);
    let u = t; N.forEach(([n, b], i) => { const d = b * beat, F = this.f(n, 2), a = v * (0.8 + 0.2 * Math.min(1, b / 3)); if (i === 0) { o.frequency.setValueAtTime(F * 0.97, t); nf.frequency.setValueAtTime(F, t); } o.frequency.setTargetAtTime(F, u, b >= 2 ? 0.055 : 0.025); nf.frequency.setTargetAtTime(F, u, 0.03); g.gain.setTargetAtTime(a, u, i ? 0.05 : 0.11); if (i && b < 2) g.gain.setTargetAtTime(a * 0.55, u + d - 0.09, 0.03); vg.gain.setTargetAtTime(0, u, 0.05); if (b >= 2) vg.gain.setTargetAtTime(dark && (n === 1 || n === 8) ? 34 : 13, u + d * 0.35, 0.25); u += d; });
    g.gain.setTargetAtTime(0.0001, t + len - 0.35, 0.16); for (const s of [o, vib, nz]) { s.start(t); s.stop(t + len + 0.9); }
  },
  /** Om, now. far: heard from across the forest. */
  chant(far = 0, at = 0) { if (!this.ready || !this.bus) return; const t = Math.max(at, this.ac.currentTime + 0.05); if (this.voice && t < this.voice.end - 3) return; const h = this.hit('om', t, far ? 0.2 : 0.42, 1, far ? 1.6 : 0.55); if (!h) return; this.voice = { ...h, end: t + 10 }; this.omAt = t + (this.MOODS[this.mood] || {}).om || t + 40; },
  hush() { const v = this.voice; if (v && this.ac.currentTime < v.end) { v.g.gain.setTargetAtTime(0, this.ac.currentTime, 0.35); v.end = 0; } },

  // ---- The score ---------------------------------------------------------------------------------------------------------
  shift(m, t) { // from one mood to the next
    const old = this.mood, M = this.MOODS[m], war = m === 'fight' || m === 'boss', was = old === 'fight' || old === 'boss'; this.mood = m; if (war !== was || !old) { this.step = 0; this.next = t; } if (war) this.hush(); if (war && !was || m === 'boss' && old !== 'boss') this.hit('shankh', t, m === 'boss' ? 0.34 : 0.22, 1, 0.8);
    if (!war) { if (was) this.hit('bell', t, 0.16, 0.75, 0.9); this.omAt = Math.min(Math.max(this.omAt, t + 1), t + M.first); if (was) this.omAt = t + Math.max(4, M.first * 0.5); }
  },
  bar(t, i, M, s4) { // one sixteenth of the tune
    const b = i % 16, bar = i >> 4, ph = bar % 4 === 0 && b === 0, beat = s4 * 4, R = this.RAGA[M.raga], war = !!M.riff;
    if (war) { const r = R[(bar >> 1) % R.length], n = r[b]; if (n !== undefined && bar % 8 !== 7) { this.hit('vee', t, 0.15 * M.veena, 2 ** (n / 12) * 0.5, 0.15); if (b % 4 === 0) this.hit('vee', t, 0.09, 2 ** (n / 12), 0.2); } if (bar % 8 === 6 && b === 0) this.hit('shankh', t, 0.1, 1, 0.9); }
    else if (ph) { const k = bar >> 2, turn = 1 + (M.rest || 0); if (k % turn === 0 && !(this.voice && t < this.voice.end - 2.5)) { // the flute waits for the Om
        const j = M.raga === 'bhupali' ? [0, 1, 2, 3, 4][(k / turn) % 5] : (k / turn) % R.length; this.flute(R[j], t, beat, 0.115 * M.flute, M.raga === 'bhairav'); } else { const S = M.raga === 'bhairav' ? [0, 1, 4, 7, 8, 12] : [0, 4, 7, 9, 12, 14, 16]; S.forEach((n, q) => this.hit('vee', t + beat * (2 + q * 0.5), 0.085 * M.veena, 2 ** (n / 12) * 0.5, 0.6)); [S[4], S[3], S[2], S[0]].forEach((n, q) => this.hit('vee', t + beat * (8 + q), 0.08 * M.veena, 2 ** (n / 12) * 0.5, 0.6)); } if (k % 4 === 1) this.hit('bell', t + beat * 15, 0.055, 1, 1.2); }
    const T = M.tabla[b], sw = b % 2 ? 0.92 : 1, calm = !war && !(M.rest === 0) && (bar >> 3) % 3 === 0; // the hands rest now and then
    if (T && T !== '.' && !calm) { const v = (war ? 0.3 : 0.17) * sw * (b === 0 ? 1.15 : 1) * (0.88 + fxr() * 0.24); if (T === 'D' || T === 'G') this.hit('G', t, v * 1.25, 1, 0.08); if (T === 'D' || T === 'N') this.hit('N', t, v * 0.55, 1, 0.15); if (T === 'T') this.hit('N', t, v * 0.3, 1.12, 0.15); if (T === 'K') this.hit('K', t, v * 0.42, 1, 0.08); }
    if (M.low && M.low.includes(b)) this.hit('low', t, b === 0 ? 0.42 : 0.3, 1, 0.2); if (M.cym && !calm && (war ? b % 4 === 2 : b % 8 === 0)) this.hit('cym', t, 0.05 * M.cym * (b === 8 ? 0.6 : 1), 1, 0.5);
  },
  /** Writes everything that sounds before `to`. */
  run(now, to) {
    if (this.drone < now - 0.5) this.drone = now + 0.05; while (this.drone < to) { const k = this.dn++ % 4, war = this.mood === 'fight' || this.mood === 'boss'; this.hit('tan', this.drone, (war ? 0.075 : 0.15) * [0.9, 1, 1, 1.15][k], [this.MOODS[this.mood].raga === 'durga' ? 2 / 3 : 0.75, 1, 1.0015, 0.5][k], 0.25); this.drone += k === 3 ? 1.5 : 1.02; }
    if (this.next < now - 0.5) this.next = now + 0.05; while (this.next < to) { if (this.want !== this.mood && (this.step % 4 === 0 || !this.mood)) this.shift(this.want, this.next); const M = this.MOODS[this.mood], s4 = 15 / M.bpm; this.bar(this.next, this.step++, M, s4); this.next += s4; }
    const M = this.MOODS[this.mood]; if (M && M.om && to > this.omAt) { this.chant(this.mood === 'dark' ? 1 : 0, Math.max(this.omAt, now)); this.omAt = Math.max(this.omAt, now) + M.om; }
  },
  /** What the moment asks for. */
  read() {
    if (scene === 'title' || scene === 'figures') return 'title'; if (scene === 'pause' || scene === 'map') return this.want || 'calm'; if (scene === 'over') return 'dark'; if (scene === 'results') return 'dawn'; const s = G.state, h = G.hero.pos; if (s.status === 'won') return 'dawn'; if (G.cine && G.cine.kind === 'gift') return 'shrine'; if (G.hot) return G.foes.some(e => e.boss && !e.dead) ? 'boss' : 'fight';
    for (const a of SITES) if (a.kind !== 'lair' && dist2(h, a) < a.R + 7) return 'shrine'; const W = G.world.wx, g = W ? W.gl : 0; return g > (this.want === 'dark' ? 0.25 : 0.45) ? 'dark' : 'calm';
  },
  update() {
    if (!audio || muted || audio.ac.state !== 'running') return; if (!this.ac) { try { this.open(audio.ac, audio.out); this.build().catch(() => {}); } catch (e) { this.dead = true; } } if (this.dead || !this.ready) return;
    const now = this.ac.currentTime, v = tune.music_volume * (scene === 'pause' || scene === 'map' ? 0.6 : 1); if (this.vol !== v) { this.vol = v; this.bus.gain.setTargetAtTime(v, now, 0.25); } this.want = this.read(); if (!this.mood) { this.next = now + 0.1; this.omAt = now + 2.5; this.shift(this.want, now + 0.1); } this.run(now, now + 0.25);
  },
};
