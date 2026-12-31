// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-30
// Effects: particles, blade trails, mandalas, fire, wind, water, light.
'use strict';

const FXV = 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const FXF = {
  ring: 'float d = length(u-.5)*2.; float e = smoothstep(.62,.93,d)*smoothstep(1.,.95,d); float n = texture2D(nT, vec2(atan(u.y-.5,u.x-.5)*.8, d*.4-t*.3)).r; o = c*e*(.5+n)*a*1.7;',
  tex: 'float m = texture2D(mT, u).r; float d = length(u-.5)*2.; float r = smoothstep(k*1.25, k*1.25-.25, d); float glow = pow(max(1.-d,0.),2.)*.22; o = (c*m*1.5 + vec3(1.)*pow(m,3.)*.5 + c*glow)*a*r;',
  flame: 'vec2 q = vec2(u.x*1.1+k, u.y*.75 - t*1.5); float n = texture2D(nT, q*.8).r*.6 + texture2D(nT, q*1.9+vec2(0.,-t*.8)).g*.5; float w = 1.-abs(u.x-.5)*2.; float s = w*1.5*(1.-u.y*.75) + (n-.62)*1.7 - u.y*.55; float f = smoothstep(.05,.5,s)*smoothstep(0.,.07,u.y); o = mix(c*vec3(.8,.2,.08), mix(c*vec3(.9,.75,.6), vec3(1.,.8,.4), smoothstep(.75,1.5,s)), smoothstep(.1,.8,s))*f*a*.62;',
  twist: 'float n = texture2D(nT, vec2(u.x*2.+u.y*1.3-t*1.6, u.y*.7-t*.55)).r; float n2 = texture2D(nT, vec2(u.x*3.-t*2.3, u.y*2.2)).g; float s = smoothstep(.45,.72,n)*.9 + smoothstep(.6,.75,n2)*.55; o = c*s*a*.42*smoothstep(0.,.08,u.y)*smoothstep(1.,.45,u.y);',
  water: 'float n = texture2D(nT, vec2(u.x*9., u.y*.7-t*1.1)).r; float n2 = texture2D(nT, vec2(u.x*16.+t*.2, u.y*1.4+t*.6)).g; float top = smoothstep(.35+n*.55, .1, u.y-.1); float foam = smoothstep(.13,.0,abs(u.y-.12-n*.55))+smoothstep(.62,.75,n2)*.4; o = (c*top*(.2+n*.5) + vec3(.55,.8,1.)*foam*.3)*a;',
  beam: 'float w = 1.-abs(u.x-.5)*2.; float n = texture2D(nT, vec2(u.x*.6, u.y*1.5-t*4.)).r; o = (c*pow(w,1.6)*(.6+n) + vec3(1.,.97,.85)*pow(w,7.)*2.)*a*smoothstep(0.,.03,u.y);',
  mark: 'float d = length(u-.5)*2.; float e = smoothstep(.93,.98,d)*smoothstep(1.,.985,d); float f = smoothstep(k,k-.06,d)*(.22+.3*smoothstep(k-.35,k,d)); float g = smoothstep(.02,.0,abs(fract(atan(u.y-.5,u.x-.5)*1.9099)-.5)-.46)*smoothstep(.8,.95,d); o = c*(e*1.5+f+g*.3)*a*step(d,1.);',
  glow: 'float d = length(u-.5)*2.; float g = pow(max(1.-d,0.),2.2); o = (c*g + vec3(1.)*pow(max(1.-d,0.),9.))*a;',
};
function fxMat(kind, color, tex) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, a: { value: 1 }, k: { value: 1 }, t: windU, nT: { value: noiseTex }, mT: { value: tex || noiseTex } }, vertexShader: FXV, fragmentShader: `varying vec2 u; uniform vec3 c; uniform float a,k,t; uniform sampler2D nT,mT; void main(){ vec3 o; ${FXF[kind]} gl_FragColor = vec4(o,1.); }` });
}
// ---- Mandalas: one drawing per astra ----------------------------------------------------------------
function mandala(kind) {
  return canvasTex(512, 512, (x, W) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, W, W); x.translate(W / 2, W / 2); x.strokeStyle = x.fillStyle = '#fff'; x.lineJoin = 'round'; x.shadowColor = '#fff'; x.shadowBlur = 7;
    const circ = (r, w) => { x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }, around = (n, f) => { for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * TAU); f(i); x.restore(); } };
    const petal = (r0, r1, w, lw) => { x.lineWidth = lw; x.beginPath(); x.moveTo(0, -r0); x.bezierCurveTo(w, -lerp(r0, r1, 0.3), w * 0.75, -lerp(r0, r1, 0.75), 0, -r1); x.bezierCurveTo(-w * 0.75, -lerp(r0, r1, 0.75), -w, -lerp(r0, r1, 0.3), 0, -r0); x.stroke(); };
    const poly = (n, r, a, w) => { x.lineWidth = w; x.beginPath(); for (let i = 0; i <= n; i++) { const t = a + i / n * TAU; x[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); } x.stroke(); };
    circ(244, 4); circ(232, 2);
    if (kind === 'agni') { around(24, () => { x.lineWidth = 3; x.beginPath(); x.moveTo(-12, -190); x.quadraticCurveTo(-13, -212, 3, -229); x.quadraticCurveTo(-1, -210, 13, -190); x.stroke(); }); circ(186, 4); poly(3, 180, -P2, 5); poly(3, 180, P2, 3); around(12, () => petal(62, 116, 20, 3)); circ(58, 3); poly(3, 48, -P2, 5); }
    if (kind === 'vayu') { around(16, () => { x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, -120); x.bezierCurveTo(48, -140, 52, -200, 8, -224); x.stroke(); x.beginPath(); x.arc(5, -168, 12, 0, 4.4); x.stroke(); }); circ(114, 3); poly(6, 110, 0, 4); poly(3, 108, 0, 3); poly(3, 108, Math.PI, 3); around(8, () => petal(18, 58, 14, 3)); }
    if (kind === 'varuna') { around(16, () => petal(150, 226, 32, 3.5)); around(16, i => { x.rotate(TAU / 32); petal(150, 200, 20, 2.5); }); circ(146, 4); around(8, () => petal(60, 140, 42, 4)); around(28, () => { x.beginPath(); x.arc(0, -52, 3.4, 0, TAU); x.fill(); }); circ(40, 3); x.lineWidth = 7; x.beginPath(); x.arc(0, -6, 24, 0.35, 2.8); x.stroke(); }
    if (kind === 'brahma') { around(48, i => { x.lineWidth = i % 2 ? 2 : 4; x.beginPath(); x.moveTo(0, -204); x.lineTo(0, i % 2 ? -216 : -230); x.stroke(); }); circ(200, 3); around(16, () => petal(142, 197, 27, 3)); circ(138, 5); poly(4, 136, 0, 3); poly(4, 136, Math.PI / 4, 3); for (const [r, a] of [[112, -P2], [112, P2], [82, -P2], [82, P2], [54, -P2]]) poly(3, r, a, 2.6); circ(114, 2); around(8, () => petal(9, 34, 10, 2.5)); }
  }, false);
}
const COL = { agni: 0xff7a1e, vayu: 0x9df5d8, varuna: 0x3fa8ff, brahma: 0xffd257, gold: 0xffc65a, red: 0xff3b14, blade: 0xaadcff, soul: 0x8a6bff };

class Particles {
  constructor(scene, cap, add) {
    this.cap = cap; this.n = 0; this.L = []; for (let i = 0; i < cap; i++) this.L.push({ p: new V3(), v: new V3() }); const g = this.g = new THREE.BufferGeometry(), A = (n, s) => { const a = new THREE.BufferAttribute(new Float32Array(cap * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a.array; };
    this.P = A('position', 3); this.C = A('col', 4); this.S = A('sz', 3);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { h: { value: 720 }, nT: { value: noiseTex } }, vertexShader: 'attribute vec4 col; attribute vec3 sz; uniform float h; varying vec4 C; varying vec2 R; varying float T; void main(){ C = col; R = vec2(cos(sz.y), sin(sz.y)); T = sz.z; vec4 m = modelViewMatrix*vec4(position,1.); gl_PointSize = clamp(sz.x*h/-m.z, 1., 250.); gl_Position = projectionMatrix*m; vec4 q = projectionMatrix*(m + vec4(0.,0.,min(sz.x*.7, -m.z*.6),0.)); gl_Position.z = q.z/q.w*gl_Position.w; }', fragmentShader: `uniform sampler2D nT; varying vec4 C; varying vec2 R; varying float T; void main(){ vec2 p = (gl_PointCoord-.5)*2.; p = vec2(p.x*R.x+p.y*R.y, -p.x*R.y+p.y*R.x); float d = length(p), a; vec3 c = C.rgb;
      if (T < .5) { a = pow(max(1.-d,0.),2.); c = mix(c, vec3(1.), pow(max(1.-d,0.),5.)*.7); } else if (T < 1.5) { a = smoothstep(1.,.2,abs(p.x))*smoothstep(.16,.0,abs(p.y)); c = mix(c, vec3(1.), a*.4); } else if (T < 2.5) { a = smoothstep(1.,.2,d)*smoothstep(.28,.75, texture2D(nT, p*.22+R*.4).r + (1.-d)*.35); } else { a = smoothstep(.12,.0, abs(p.y)-.42*(1.-p.x*p.x))*step(abs(p.x),1.); }
      ${add ? 'gl_FragColor = vec4(c*a*C.a, 1.);' : 'gl_FragColor = vec4(c, a*C.a);'} }` });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = add ? 9 : 8; scene.add(this.o);
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, col, o) {
    if (this.n >= this.cap) return; const q = this.L[this.n++]; q.p.set(x, y, z); q.v.set(vx, vy, vz); q.t = 0; q.life = life; q.s0 = s0; q.s1 = s1; _col.set(col); q.r = _col.r; q.g = _col.g; q.b = _col.b;
    q.grav = 0; q.drag = 0; q.type = 0; q.a = 1; q.rot = fxr() * TAU; q.spin = 0; q.home = null; q.swirl = 0; if (o) Object.assign(q, o); return q;
  }
  update(dt, cam) {
    const L = this.L; for (let i = 0; i < this.n; i++) { const q = L[i]; q.t += dt; if (q.t >= q.life) { this.n--; L[i] = L[this.n]; L[this.n] = q; i--; continue; } q.v.y -= q.grav * dt; if (q.drag) q.v.multiplyScalar(Math.max(0, 1 - q.drag * dt)); if (q.home) { _b.subVectors(q.home, q.p); _b.y += 1; q.v.addScaledVector(_b.normalize(), 60 * dt); q.v.multiplyScalar(1 - 3 * dt); } if (q.swirl) { const vx = q.v.x; q.v.x += q.v.z * q.swirl * dt; q.v.z -= vx * q.swirl * dt; } q.p.addScaledVector(q.v, dt); q.rot += q.spin * dt; }
    const E = cam.matrixWorldInverse; for (let i = 0; i < this.n; i++) { const q = L[i], k = q.t / q.life, a = q.a * (k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88); this.P[i * 3] = q.p.x; this.P[i * 3 + 1] = q.p.y; this.P[i * 3 + 2] = q.p.z; this.C[i * 4] = q.r; this.C[i * 4 + 1] = q.g; this.C[i * 4 + 2] = q.b; this.C[i * 4 + 3] = a; this.S[i * 3] = lerp(q.s0, q.s1, k); if (q.type === 1) { _b.copy(q.v).transformDirection(E); q.rot = Math.atan2(-_b.y, _b.x); } this.S[i * 3 + 1] = q.rot; this.S[i * 3 + 2] = q.type; }
    this.g.setDrawRange(0, this.n); for (const k of ['position', 'col', 'sz']) this.g.attributes[k].needsUpdate = true;
  }
}
const _col = new THREE.Color(), _p = new V3(), _p2 = new V3(), _p3 = new V3();
class Trail { // the sweep of a blade
  constructor(scene, color, n = 40) {
    this.n = n; this.H = []; const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 4), 2)); const ix = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, nT: { value: noiseTex } }, vertexShader: FXV, fragmentShader: 'varying vec2 u; uniform vec3 c; uniform sampler2D nT; void main(){ float n = texture2D(nT, vec2(u.x*.5, u.y*1.4)).r; float a = pow(u.x,1.6)*(smoothstep(0.,.75,u.y)*.55*(.4+n) + smoothstep(.82,.97,u.y)*1.1); gl_FragColor = vec4((c + vec3(1.)*pow(u.y,8.)*u.x)*a, 1.); }' });
    this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 9; this.o.visible = false; scene.add(this.o);
  }
  update(dt, on, base, tip) {
    const H = this.H; for (const h of H) h.t -= dt; while (H.length && H[0].t <= 0) H.shift(); if (on) { const last = H[H.length - 1]; if (last && last.live) { const L = H.length, q = L > 4 && H[L - 5].live ? H[L - 5] : null, mid = (o, m, e, k) => { const t = 1 + k; return q ? new V3().addScaledVector(o, k * (k - 1) / 2).addScaledVector(m, t * (1 - k)).addScaledVector(e, t * k / 2) : m.clone().lerp(e, k); }; for (const k of [0.25, 0.5, 0.75]) H.push({ a: mid(q && q.a, last.a, base, k), b: mid(q && q.b, last.b, tip, k), t: 0.13, live: true }); } /* curved through the last three poses */ H.push({ a: base.clone(), b: tip.clone(), t: 0.13, live: true }); } else for (const h of H) h.live = false; while (H.length > this.n) H.shift();
    this.o.visible = H.length > 2; if (!this.o.visible) return; const P = this.g.attributes.position.array, U = this.g.attributes.uv.array; H.forEach((h, i) => { P.set([h.a.x, h.a.y, h.a.z, h.b.x, h.b.y, h.b.z], i * 6); const k = i / (H.length - 1) * clamp(h.t / 0.13 + 0.15, 0, 1); U.set([k, 0, k, 1], i * 4); }); this.g.setDrawRange(0, (H.length - 1) * 6); this.g.attributes.position.needsUpdate = true; this.g.attributes.uv.needsUpdate = true;
  }
}

class Effects {
  constructor(scene, world) {
    this.scene = scene; this.world = world; this.add = new Particles(scene, 1500, true); this.mix = new Particles(scene, 420, false); this.live = []; this.flash = 0; this.flashCol = new THREE.Color(); this.flashPos = new V3(); this.shake = 0; this.keep = [];
    this.tex = { agni: mandala('agni'), vayu: mandala('vayu'), varuna: mandala('varuna'), brahma: mandala('brahma') }; Object.assign(this.tex, { rain: this.tex.brahma, indra: this.tex.agni, naga: this.tex.varuna });
    this.G = { quad: new THREE.PlaneGeometry(1, 1), flat: new THREE.PlaneGeometry(1, 1).rotateX(-P2), cone: new THREE.CylinderGeometry(1, 0.28, 1, 24, 6, true).translate(0, 0.5, 0), wall: new THREE.CylinderGeometry(1, 1, 1, 48, 1, true).translate(0, 0.5, 0), beam: this.beamGeo() };
    for (const k in FXF) { const m = new THREE.Mesh(this.G.quad, fxMat(k, 0)); m.position.y = -500; scene.add(m); this.keep.push(m); } // keeps every shader compiled
  }
  beamGeo() { const a = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), g = new THREE.BufferGeometry(), P = [], U = [], I = []; for (let k = 0; k < 3; k++) { const p = a.attributes.position, t = k * Math.PI / 3; for (let i = 0; i < 4; i++) { P.push(p.getX(i) * Math.cos(t), p.getY(i), p.getX(i) * Math.sin(t)); U.push(a.attributes.uv.getX(i), a.attributes.uv.getY(i)); } for (const j of [0, 2, 1, 2, 3, 1]) I.push(k * 4 + j); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
  spawn(geo, kind, color, life, up, tex) { const m = new THREE.Mesh(this.G[geo], fxMat(kind, color, tex)); m.renderOrder = 7; m.frustumCulled = false; this.scene.add(m); const e = { m, u: m.material.uniforms, t: 0, life, up }; this.live.push(e); up(e, 0, 0); return e; }
  kill(e) { e.life = Math.min(e.life, e.t); }
  clear() { for (const e of this.live) { this.scene.remove(e.m); e.m.material.dispose(); } this.live = []; this.add.n = this.mix.n = 0; }
  light(pos, color, power) { this.flash = Math.max(this.flash, power); this.flashCol.set(color); this.flashPos.copy(pos); }
  quake(a) { this.shake = Math.min(1.4, Math.max(this.shake, a)); }
  ring(pos, color, r0, r1, life, y = 0.12) { pos = pos.clone(); return this.spawn('flat', 'ring', color, life, (e, k) => { const r = lerp(r0, r1, 1 - (1 - k) ** 3) * 2; e.m.position.set(pos.x, pos.y + y, pos.z); e.m.scale.set(r, 1, r); e.u.a.value = (1 - k) ** 1.4; }); }
  halo(pos, color, size, life) { pos = pos.clone(); return this.spawn('quad', 'glow', color, life, (e, k) => { e.m.position.copy(pos); e.m.scale.setScalar(size * (0.5 + k * 0.6)); if (this.cam) e.m.quaternion.copy(this.cam.quaternion); e.u.a.value = (1 - k) ** 2; }); }
  sigil(kind, pos, yaw, size, life, o = {}) { // a mandala drawn in the air (or on the ground), turning
    return this.spawn(o.flat ? 'flat' : 'quad', 'tex', COL[kind], life, (e, k, dt) => { const g = o.follow ? o.follow(e) : pos; e.m.position.copy(g); if (o.flat) { e.m.position.y += 0.07; e.m.rotation.y = e.t * (o.spin || 0.8); } else { const y = typeof yaw === 'function' ? yaw() : yaw; e.m.rotation.set(o.pitch || 0, y, e.t * (o.spin || 1.2), 'YXZ'); } const s = size * (0.75 + 0.25 * smooth(0, 0.25, k) + (o.grow || 0) * smooth(0.75, 1, k)); e.m.scale.set(s, o.flat ? 1 : s, o.flat ? s : 1); e.u.k.value = smooth(0, o.open || 0.25, k); e.u.a.value = smooth(1, 0.78, k) * (o.a || 1); }, this.tex[kind]);
  }
  flame(pos, w, h, life, color = COL.agni) { pos = pos.clone(); const r = fxr() * 9, rot = fxr() * 3; for (const t of [0, P2]) this.spawn('quad', 'flame', color, life, (e, k) => { const s = smooth(0, 0.18, k); e.m.position.set(pos.x, pos.y + h * s * 0.5 - 0.1, pos.z); e.m.rotation.y = rot + t; e.m.scale.set(w * (0.8 + k * 0.4), h * s + 0.01, 1); e.u.k.value = r + t; e.u.a.value = smooth(1, 0.45, k) * 0.9; }); }
  mark(pos, r, life, color = COL.red) { pos = pos.clone(); return this.spawn('flat', 'mark', color, life + 0.12, (e, k) => { const f = clamp(e.t / life, 0, 1); e.m.position.set(pos.x, pos.y + 0.09, pos.z); e.m.scale.set(r * 2, 1, r * 2); e.u.k.value = f; e.u.a.value = 0.35 + f * 0.65; }); }
  beam(a, b, color, w, life) { const d = _p3.subVectors(b, a), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), at = a.clone(); return this.spawn('beam', 'beam', color, life, (e, k) => { e.m.position.copy(at); e.m.quaternion.copy(q); e.m.scale.set(w * (1 - k * 0.7), len, w * (1 - k * 0.7)); e.u.a.value = (1 - k) ** 1.5; }); }
  wave(pos, R, life) { pos = pos.clone(); for (const [s, h] of [[1, 2.3], [0.86, 1.5]]) this.spawn('wall', 'water', COL.varuna, life, (e, k) => { const r = lerp(0.6, R, 1 - (1 - k) ** 2.2) * s; e.m.position.set(pos.x, pos.y - 0.05, pos.z); e.m.scale.set(r, h * Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI) + 0.05, r); e.u.a.value = smooth(1, 0.6, k) * 0.9; }); }
  // ---- Bursts
  sparks(p, color, n, speed, dir) { for (let i = 0; i < n; i++) { const a = fxr() * TAU, u = fxr() * 1.6 - 0.5, s = speed * (0.35 + fxr()); this.add.emit(p.x, p.y, p.z, Math.cos(a) * s + (dir ? dir.x * speed * 0.9 : 0), u * s, Math.sin(a) * s + (dir ? dir.z * speed * 0.9 : 0), 0.18 + fxr() * 0.3, 0.3 + fxr() * 0.3, 0.05, color, { type: 1, grav: 14, drag: 2.5 }); } }
  embers(p, color, n, r, up, life = 0.9) { for (let i = 0; i < n; i++) { const a = fxr() * TAU, d = Math.sqrt(fxr()) * r; this.add.emit(p.x + Math.cos(a) * d, p.y + fxr() * 0.6, p.z + Math.sin(a) * d, (fxr() - 0.5) * 2, up * (0.4 + fxr()), (fxr() - 0.5) * 2, life * (0.5 + fxr() * 0.8), 0.16 + fxr() * 0.16, 0.02, color, { drag: 1, swirl: 2 }); } }
  smoke(p, color, n, r, up, size, a = 0.5) { for (let i = 0; i < n; i++) { const t = fxr() * TAU, s = r * (0.4 + fxr()); this.mix.emit(p.x + Math.cos(t) * 0.3, p.y + 0.15, p.z + Math.sin(t) * 0.3, Math.cos(t) * s, up * fxr(), Math.sin(t) * s, 0.5 + fxr() * 0.6, size * 0.5, size * (1.2 + fxr() * 0.6), color, { type: 2, a, drag: 2.6, spin: fxr() - 0.5 }); } }
  hit(p, dir, heavy) { this.halo(p, heavy ? 0xffc36a : 0xffe2b0, heavy ? 2.6 : 1.5, 0.14); this.sparks(p, heavy ? 0xffb040 : 0xffd890, heavy ? 20 : 10, heavy ? 9 : 6.5, dir); this.light(p, 0xffb060, heavy ? 26 : 12); }
  update(dt, cam, focus, time) {
    this.cam = cam; for (let i = 0; i < this.live.length; i++) { const e = this.live[i]; e.t += dt; if (e.t >= e.life) { this.scene.remove(e.m); e.m.material.dispose(); this.live.splice(i--, 1); if (e.end) e.end(); continue; } e.up(e, e.t / e.life, dt); }
    // the forest's own motes: pollen in the gold light, fireflies, falling leaves
    if (fxr() < dt * 16) { const a = fxr() * TAU, d = 3 + fxr() * 14; this.add.emit(focus.x + Math.cos(a) * d, focus.y + 0.4 + fxr() * 4, focus.z + Math.sin(a) * d, (fxr() - 0.5) * 0.7, (fxr() - 0.3) * 0.4, (fxr() - 0.5) * 0.7, 3.5, 0.05 + fxr() * 0.06, 0.06, NIGHT.value > 0.5 ? (fxr() < 0.6 ? 0xff7a2a : 0x8fa8ff) : fxr() < 0.7 ? 0xffd58a : 0xb8ff9a, { swirl: 1.5, a: 0.85 }); }
    if (fxr() < dt * 2.4) { const a = fxr() * TAU, d = 3 + fxr() * 11; this.mix.emit(focus.x + Math.cos(a) * d, focus.y + 6, focus.z + Math.sin(a) * d, 0.6, -1.1, 0.4, 5, 0.13, 0.13, fxr() < 0.5 ? 0x9a8a3a : 0xb0642a, { type: 3, spin: 2.2, swirl: 1.8 }); }
    for (const f of this.world.flames) { const dx = f[0] - focus.x, dz = f[2] - focus.z; if (dx * dx + dz * dz < 900 && fxr() < dt * (f[3] > 1 ? 34 : 9)) this.add.emit(f[0] + (fxr() - 0.5) * f[3] * 0.4, f[1], f[2] + (fxr() - 0.5) * f[3] * 0.4, 0, 0.8 + f[3], 0, 0.55, 0.42 * f[3] + 0.08, 0.04, 0xff8a2a, { a: 0.75 }); }
    this.add.update(dt, cam); this.mix.update(dt, cam); const L = this.world.fill; this.flash *= 1 - damp(9, dt); L.intensity = this.flash; L.color.copy(this.flashCol); L.position.copy(this.flashPos); L.position.y += 0.6; this.shake = Math.max(0, this.shake - dt * 2.4);
  }
}
