// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-30
// Sound: every effect and the music are synthesised here, no files.
'use strict';

const sfx = {
  buf: null, last: {},
  noise() { const ac = audio.ac; if (!this.buf) { this.buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = this.buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = fxr() * 2 - 1; } const s = ac.createBufferSource(); s.buffer = this.buf; s.loop = true; return s; },
  env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); },
  // filtered noise sweeping from f0 to f1
  air(f0, f1, a, d, v, q = 1.2, type = 'bandpass', at = 0) { const ac = audio.ac, t = ac.currentTime + at, s = this.noise(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + d); this.env(g, t, a, v, d); s.connect(f).connect(g).connect(audio.out); s.start(t, fxr()); s.stop(t + a + d + 0.05); },
  tone(f0, f1, a, d, v, type = 'sine', at = 0) { const ac = audio.ac, t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + a + d); this.env(g, t, a, v, d); o.connect(g).connect(audio.out); o.start(t); o.stop(t + a + d + 0.05); },
  bell(f, v, d, at = 0) { for (const [m, k, e] of [[1, 1, 1], [2.01, 0.5, 0.7], [2.99, 0.32, 0.5], [4.2, 0.2, 0.35], [5.4, 0.12, 0.25]]) this.tone(f * m, f * m * 0.998, 0.004, d * e, v * k, 'sine', at); },
  play(n) {
    if (!audio || muted || audio.ac.state === 'closed') return; const now = audio.ac.currentTime; if (now - (this.last[n] === undefined ? -1 : this.last[n]) < 0.035) return; this.last[n] = now; const r = 0.92 + fxr() * 0.16;
    switch (n) {
      case 'step': this.air(420 * r, 160, 0.004, 0.07, 0.11, 1, 'lowpass'); break;
      case 'jump': this.air(300, 900, 0.03, 0.14, 0.16); break;
      case 'leap': this.air(500, 1900, 0.03, 0.22, 0.16); this.bell(880, 0.05, 0.5); break;
      case 'land': this.tone(130, 50, 0.002, 0.11, 0.3); this.air(500, 150, 0.002, 0.1, 0.2, 1, 'lowpass'); break;
      case 'dodge': this.air(500, 1500, 0.04, 0.2, 0.3, 0.9); break;
      case 'swing': this.air(900 * r, 2900 * r, 0.03, 0.1, 0.3, 1.8); break;
      case 'swingH': this.air(450 * r, 1900 * r, 0.05, 0.17, 0.42, 1.4); break;
      case 'swingE': this.air(500 * r, 1300, 0.04, 0.13, 0.25, 1.4); break;
      case 'hit': this.tone(190 * r, 60, 0.001, 0.11, 0.5, 'triangle'); this.air(3400 * r, 900, 0.001, 0.08, 0.42, 0.8); this.tone(1900 * r, 1500, 0.001, 0.06, 0.06, 'square'); break;
      case 'hitH': this.tone(150 * r, 36, 0.001, 0.26, 0.85, 'triangle'); this.air(2600, 300, 0.001, 0.2, 0.55, 0.7); this.bell(620 * r, 0.05, 0.3); break;
      case 'hurt': this.tone(240, 70, 0.002, 0.2, 0.5, 'sawtooth'); this.air(1200, 260, 0.001, 0.18, 0.4, 0.8); break;
      case 'die': this.air(1800, 200, 0.03, 0.5, 0.26, 0.7); this.tone(300 * r, 60, 0.01, 0.4, 0.16, 'sawtooth'); break;
      case 'crack': this.tone(1500, 420, 0.001, 0.07, 0.1); this.tone(260, 90, 0.001, 0.12, 0.22); break;
      case 'tread': this.tone(58, 27, 0.006, 0.2, 0.17); break;
      case 'thud': this.tone(90, 35, 0.002, 0.16, 0.45); break;
      case 'draw': this.tone(160, 330, 0.3, 0.2, 0.06, 'triangle'); this.air(700, 1500, 0.3, 0.15, 0.05, 6); break;
      case 'ready': this.bell(1320, 0.09, 0.35); break;
      case 'loose': this.tone(420, 130, 0.001, 0.13, 0.26, 'triangle'); this.air(2500, 700, 0.002, 0.13, 0.24); break;
      case 'looseF': this.tone(520, 95, 0.001, 0.26, 0.42, 'triangle'); this.air(4200, 500, 0.002, 0.3, 0.36); this.bell(990, 0.06, 0.5); break;
      case 'parry': this.bell(1500 * r, 0.16, 0.5); this.air(5000, 2500, 0.001, 0.06, 0.3); break;
      case 'warn': this.bell(740, 0.07, 0.18); break;
      case 'warnH': this.tone(220, 330, 0.02, 0.28, 0.17, 'sawtooth'); this.bell(440, 0.1, 0.3); break;
      case 'break': this.bell(330, 0.22, 1); this.air(3000, 200, 0.002, 0.4, 0.5, 0.6); break;
      case 'perfect': this.bell(1046, 0.16, 1.3); this.bell(1568, 0.1, 1.5, 0.05); this.tone(700, 90, 0.02, 0.9, 0.2); break;
      case 'lock': this.bell(1175, 0.05, 0.14); break;
      case 'deny': this.tone(170, 120, 0.004, 0.14, 0.16, 'square'); break;
      case 'spawn': this.air(180, 900, 0.18, 0.4, 0.24, 1.5); this.tone(70, 130, 0.1, 0.4, 0.2, 'sawtooth'); break;
      case 'cast_agni': this.bell(392, 0.15, 0.9); this.air(200, 2400, 0.3, 0.2, 0.32, 0.9); break;
      case 'cast_vayu': this.bell(523, 0.13, 0.9); this.air(300, 1700, 0.28, 0.4, 0.42, 1.6); break;
      case 'cast_varuna': this.bell(440, 0.15, 1.1); this.tone(200, 700, 0.3, 0.2, 0.13); break;
      case 'cast_kavacha': this.bell(588, 0.14, 1.2); this.tone(180, 420, 0.2, 0.3, 0.14, 'triangle'); break;
      case 'cast_moon': this.tone(240, 48, 0.02, 1.1, 0.45); this.bell(233, 0.16, 1.8); this.air(3000, 200, 0.02, 0.8, 0.3, 1.2); break;
      case 'dome': [392, 588, 784, 988].forEach((f, i) => this.bell(f, 0.12, 1.6, i * 0.04)); this.air(300, 2400, 0.12, 0.5, 0.25, 1.2); break;
      case 'domeHit': this.bell(494 * r, 0.24, 1.2); this.bell(741 * r, 0.12, 0.9); this.tone(150, 60, 0.002, 0.25, 0.4); break;
      case 'storm': this.air(900, 3800, 0.4, 2.4, 0.3, 1.4); for (let i = 0; i < 16; i++) this.air(4200, 900, 0.001, 0.07, 0.11, 1, 'bandpass', 0.45 + i * 0.14); break;
      case 'hole': this.tone(70, 32, 0.1, 2.8, 0.75); this.tone(105, 44, 0.2, 2.6, 0.3, 'sawtooth'); this.air(180, 900, 1.6, 1.0, 0.5, 2.2); break;
      case 'bell': this.bell(98, 0.4, 4.5); this.bell(147, 0.2, 3.8, 0.02); this.bell(233, 0.1, 3, 0.03); break;
      case 'fire': this.air(1400, 180, 0.03, 0.95, 0.6, 0.5, 'lowpass'); this.tone(110, 40, 0.01, 0.6, 0.45); break;
      case 'wind': this.air(260, 760, 0.6, 2.7, 0.5, 2.4); this.air(900, 1500, 0.8, 2.3, 0.18, 5); break;
      case 'gust': this.air(700 * r, 1300, 0.05, 0.22, 0.13, 2); break;
      case 'water': this.air(2600, 240, 0.08, 1.2, 0.6, 0.6, 'lowpass'); for (let i = 0; i < 6; i++) this.tone(500 + fxr() * 900, 1300 + fxr() * 900, 0.01, 0.07, 0.05, 'sine', 0.1 + i * 0.07); break;
      case 'boom': this.tone(120, 26, 0.002, 0.6, 0.95); this.air(1500, 80, 0.002, 0.6, 0.6, 0.5, 'lowpass'); break;
      case 'brahma': this.air(120, 3200, 1.9, 0.35, 0.4, 1); [196, 294, 392, 588].forEach((f, i) => { this.tone(f, f * 1.01, 1.5, 0.9, 0.12, 'sawtooth', i * 0.12); this.bell(f * 2, 0.07, 1.4, 0.35 + i * 0.3); }); break;
      case 'brahmaHit': this.tone(170, 20, 0.002, 2.4, 1.2); this.air(7000, 60, 0.002, 2.4, 1, 0.4, 'lowpass'); this.bell(98, 0.4, 3.5); this.bell(196, 0.24, 3); break;
      case 'roar': this.tone(130, 55, 0.12, 1.5, 0.5, 'sawtooth'); this.tone(88, 42, 0.1, 1.7, 0.5, 'square'); this.air(700, 200, 0.12, 1.5, 0.7, 0.8); break;
      case 'gate': this.bell(147, 0.26, 2.2); this.tone(60, 40, 0.05, 1, 0.5); break;
      case 'clear': [392, 494, 588, 784].forEach((f, i) => this.bell(f, 0.14, 1.4, i * 0.11)); break;
      case 'victory': [196, 294, 392, 494, 588, 784, 988].forEach((f, i) => this.bell(f, 0.16, 2.8, i * 0.17)); break;
      case 'fall': [392, 311, 262, 196].forEach((f, i) => this.bell(f, 0.14, 1.8, i * 0.28)); break;
      case 'stream': this.tone(480 * r, 170, 0.001, 0.08, 0.15, 'triangle'); this.air(3000 * r, 900, 0.001, 0.08, 0.15); break;
      case 'splash': this.air(1600 * r, 400, 0.01, 0.2, 0.16, 0.7, 'lowpass'); break;
      case 'thunder': this.air(6000, 90, 0.001, 0.7, 0.75, 0.5, 'lowpass'); this.tone(90, 30, 0.002, 0.6, 0.6); this.air(5000, 2500, 0.001, 0.07, 0.4, 1); break;
      case 'freeze': this.bell(1760, 0.09, 0.9); this.bell(2349, 0.07, 1.1, 0.06); this.air(5000, 1200, 0.02, 0.5, 0.25, 1.5); break;
      case 'lamp': [588, 784, 1176].forEach((f, i) => this.bell(f, 0.12, 1.5, i * 0.09)); break;
      case 'blessing': [147, 220, 294, 370, 440].forEach((f, i) => { this.tone(f, f, 1.2, 3.4, 0.07, 'sine', i * 0.16); this.bell(f * 2, 0.07, 2.6, 0.3 + i * 0.28); }); break;
      case 'ui': this.bell(880, 0.07, 0.25); break;
    }
  },
};
// ---- Music: a drone, a plucked line in a dark raga, and drums that wake with the fight ------------------
const music = {
  next: 0, i: 0, heat: 0, sc: [0, 1, 4, 5, 7, 8, 11, 12, 13, 16], pos: 4,
  pluck(f, t, v, d = 1.1) { const ac = audio.ac, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.setValueAtTime(f * 1.014, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); o2.frequency.value = f * 2.003; l.type = 'lowpass'; l.Q.value = 5; l.frequency.setValueAtTime(f * 9, t); l.frequency.exponentialRampToValueAtTime(f * 1.6, t + d * 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(l); o2.connect(l); l.connect(g).connect(audio.out); o.start(t); o2.start(t); o.stop(t + d); o2.stop(t + d); },
  drum(t, f, v, d, slap) { const ac = audio.ac, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.045); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(audio.out); o.start(t); o.stop(t + d); if (slap) sfx.air(2600, 1400, 0.001, 0.045, v * 0.5, 1.5, 'bandpass', Math.max(0, t - ac.currentTime)); },
  update(hot, boss) {
    if (!audio || muted || audio.ac.state !== 'running') return; const ac = audio.ac, now = ac.currentTime; this.heat += ((hot ? 1 : 0) - this.heat) * 0.02; if (this.next < now - 0.5) this.next = now + 0.1;
    while (this.next < now + 0.22) {
      const t = this.next, i = this.i++, b = i % 16, root = boss ? 65.4 : 73.4, h = this.heat, beat = (60 / (boss ? 132 : hot ? 118 : 84)) / 4;
      if (i % 8 === 0) [root * 1.5, root * 2, root * 2.004, root][(i / 8) % 4] && this.pluck([root * 1.5, root * 2, root * 2.004, root][(i / 8) % 4], t, 0.075, 3.4);
      const play = h > 0.5 ? [0, 3, 6, 8, 11, 14].includes(b) : b % 4 === 0 && fxr() < 0.62; if (play && (i >> 6) % 4 !== 3) { this.pos = clamp(this.pos + Math.round((fxr() - 0.5) * 4.4), 0, 9); if (b === 0) this.pos = [0, 4, 7][Math.floor(fxr() * 3)]; this.pluck(root * 4 * 2 ** (this.sc[this.pos] / 12), t, 0.055 + h * 0.015, h > 0.5 ? 0.5 : 1.5); }
      if (h > 0.25) { if ([0, 6, 10].includes(b)) this.drum(t, 52, 0.55 * h, 0.32); if ([4, 12].includes(b)) this.drum(t, 128, 0.32 * h, 0.13, true); if ([2, 3, 7, 9, 13, 14, 15].includes(b) && fxr() < 0.72) this.drum(t, 215, 0.12 * h, 0.07, true); if (boss && b % 8 === 0) this.pluck(root / 2, t, 0.13, 0.9); }
      this.next += beat;
    }
  },
};
