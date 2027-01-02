// PROTOTYPE - NOT FOR PRODUCTION
// Question: does a sky that keeps changing, and a picture graded like a film, make the forest worth walking through again?
// Date: 2027-01-02
'use strict';
// The sky's own day. Over free land it is kind: sun, drifting cloud, a golden hour, a passing shower and the
// rainbow after it, morning mist. Over land a rakshasa holds it broods, pours, storms and chokes. A lord's fight always calls the storm.
//               cloud  sun   gold  rain  mist  gust  bolts bow
const SKIES = {
  clear:       [0.00, 1.06, 0.10, 0.00, 0.00, 0.10, 0, 0],
  breeze:      [0.55, 0.92, 0.00, 0.00, 0.00, 0.85, 0, 0],
  shower:      [0.72, 0.62, 0.05, 0.62, 0.10, 0.50, 0, 0.35],
  rainbow:     [0.28, 1.12, 0.30, 0.06, 0.12, 0.15, 0, 1],
  gold:        [0.22, 1.05, 1.00, 0.00, 0.10, 0.10, 0, 0],
  mist:        [0.40, 0.80, 0.25, 0.00, 1.00, 0.00, 0, 0],
  brood:       [0.60, 0.95, 0.00, 0.10, 0.25, 0.30, 0, 0],
  pour:        [0.85, 0.85, 0.00, 0.85, 0.10, 0.70, 0, 0],
  storm:       [1.00, 0.72, 0.00, 1.00, 0.00, 1.40, 1, 0],
  choke:       [0.50, 0.90, 0.00, 0.00, 1.00, 0.05, 0, 0],
};
const KIND = [['clear', 46], ['breeze', 38], ['shower', 34], ['rainbow', 34], ['gold', 48], ['mist', 36]], CRUEL = [['brood', 34], ['pour', 32], ['storm', 44], ['choke', 30]];
const SKY = { now: new Float32Array(8), name: ['', ''], hold: null, blow: 0, bolt: 0, next: 4, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
const skyU = { cov: { value: 0 }, gold: { value: 0 }, bow: { value: 0 }, flash: { value: 0 }, at: { value: new V3(0, 0.3, -1) } };
/** Which sky of a round is overhead at this time. */
function skyAt(round, t) { let all = 0; for (const s of round) all += s[1]; t %= all; for (const s of round) { if (t < s[1]) return s[0]; t -= s[1]; } return round[0][0]; }
Object.assign(World.prototype, {
  /** Moves the sky on. ill: how far a rakshasa holds this land; lord: one of the great ones is fighting. */
  turnSky(dt, time, ill, lord, jump, cam) {
    const S = SKY.now, a = SKIES[SKY.name[0] = SKY.hold || skyAt(KIND, time)], b = SKIES[SKY.name[1] = SKY.hold || (lord ? 'storm' : skyAt(CRUEL, time))], k = jump ? 1 : damp(lord ? 0.5 : 0.22, dt), m = smooth(0.25, 0.7, ill);
    for (let i = 0; i < 8; i++) S[i] += (lerp(a[i], b[i], m) - S[i]) * k; SKY.blow += dt * S[5] * 0.9 * (0.6 + 0.4 * Math.sin(time * 0.7) * Math.sin(time * 0.31 + 2)); skyU.cov.value = S[0]; skyU.gold.value = S[2]; skyU.bow.value = S[7] * (1 - m);
    // a cloud's shadow passing over the land
    SKY.lit = S[1] * (1 - S[0] * 0.42 * smooth(0.4, 0.66, vnoise(time * 0.05 + 7, 2.5)));
    this.lightning(dt, S[6] * (1 - this.night.value), cam);
  },
  /** One bolt at a time: a soft flash that lights the whole forest, and thunder that comes after it. */
  lightning(dt, k, cam) {
    if (!this.boltM) { const n = 46, g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3)); g.setAttribute('e', new THREE.BufferAttribute(new Float32Array(Array.from({ length: n * 2 }, (_, i) => i & 1)), 1)); for (let i = 0; i < n - 1; i++) if (i !== 29) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: skyU.flash }, vertexShader: 'attribute float e; varying float w; void main(){ w = e*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float w; uniform float k; void main(){ float d = 1.-abs(w); gl_FragColor = vec4((vec3(.4,.55,1.)*d*d*.9 + vec3(1.)*smoothstep(.72,.9,d)*2.2)*min(1.,k*1.9), 1.); }' }); this.boltM = new THREE.Mesh(g, m); this.boltM.frustumCulled = false; this.boltM.renderOrder = 1; this.scene.add(this.boltM); }
    if (k > 0.45 && (SKY.next -= dt) <= 0) { SKY.next = 5 + fxr() * 8; SKY.bolt = 0.0001; this.strike(cam); }
    if (SKY.bolt > 0) { SKY.bolt += dt; const t = SKY.bolt; skyU.flash.value = t > 0.9 ? 0 : Math.exp(-t * 7) + 0.45 * Math.exp(-(((t - 0.3) / 0.07) ** 2)); if (t > 0.9) SKY.bolt = 0; } this.boltM.visible = SKY.bolt > 0;
  },
  strike(cam) {
    const yaw = Math.atan2(-cam.matrixWorld.elements[8], -cam.matrixWorld.elements[10]) + (fxr() - 0.5) * 0.9, far = 130 + fxr() * 90, x0 = cam.position.x + Math.sin(yaw) * far, z0 = cam.position.z + Math.cos(yaw) * far, rx = Math.cos(yaw), rz = -Math.sin(yaw), top = cam.position.y + far * 0.62, foot = groundY(clamp(x0, -290, 290), clamp(z0, -290, 290)), P = this.boltM.geometry.attributes.position.array, mid = []; let s = 0;
    const put = (i, u, y, w) => { P.set([x0 + rx * (u - w), y, z0 + rz * (u - w), x0 + rx * (u + w), y, z0 + rz * (u + w)], i * 6); };
    for (let i = 0; i < 30; i++) { const q = i / 29; s += (fxr() - 0.5) * far * 0.045; mid.push([s, lerp(top, foot, q)]); put(i, s, mid[i][1], far * 0.017 * (1.1 - q * 0.5)); } const b = mid[9 + (fxr() * 8 | 0)], d = fxr() < 0.5 ? -1 : 1; s = b[0]; for (let i = 0; i < 16; i++) { put(30 + i, s, b[1] - i * far * 0.018, far * 0.010 * (1 - i / 16)); s += d * far * 0.018 * (0.3 + fxr()); }
    this.boltM.geometry.attributes.position.needsUpdate = true; skyU.at.value.set(Math.sin(yaw), 0.28, Math.cos(yaw)).normalize(); if (audio && audio.ac.state === 'running' && !muted) { const late = far / 340 + 0.15, v = 260 / far; sfx.air(1400, 70, 0.05, 2.6, 0.6 * v, 0.4, 'lowpass', late); sfx.air(320, 60, 0.5, 3.2, 0.6 * v, 0.5, 'lowpass', late + 0.35); sfx.tone(58, 26, 0.03, 1.5, 0.3 * v, 'sine', late); }
  },
  /** Where the rain lands near him: small crowns and rings. */
  splash(rain, hero) {
    const N = 110; if (!this.splI) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.splA = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.splA.setUsage(THREE.DynamicDrawUsage); g.setAttribute('q', this.splA); g.instanceCount = N; const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: this.splT = { value: 0 }, ambC: FOREST.ambC }, vertexShader: 'attribute vec4 q; uniform float t; varying vec2 u; varying float a; void main(){ u = position.xy; a = clamp((t-q.w)*3.2,0.,1.); float r = mix(.03,.17,a); vec3 p = q.xyz + vec3(u.x*r, .03, u.y*r); gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'varying vec2 u; varying float a; uniform vec3 ambC; void main(){ float d = length(u), o = smoothstep(.2,.0,abs(d-.78))*(1.-a)*.5 + smoothstep(.35,.0,d)*smoothstep(.35,.0,a)*.7; if (o < .01) discard; gl_FragColor = vec4(vec3(.66,.76,.8)*(ambC+.2), o); }' }); this.splI = new THREE.Mesh(g, m); this.splI.frustumCulled = false; this.splI.renderOrder = 6; this.scene.add(this.splI); this.splN = 0; }
    this.splI.visible = rain > 0.08; if (!this.splI.visible) return; const t = this.splT.value += STEP, A = this.splA.array, n = Math.ceil(rain * 5); for (let j = 0; j < n; j++) { const i = this.splN = (this.splN + 1) % N, a = fxr() * TAU, d = 0.5 + Math.sqrt(fxr()) * 8.5, x = hero.x + Math.cos(a) * d, z = hero.z + Math.sin(a) * d; A.set([x, Math.max(groundY(x, z), 0.02), z, t], i * 4); } this.splA.needsUpdate = true;
  },
});
