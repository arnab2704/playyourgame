// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-30
// The Drowned Moon: a ruin under an endless night, pillars that break, and the brothers Kumbha and Nikumbha.
'use strict';

COL.moon = 0xb48cff; COL.tide = 0x9a5cff; COL.iron = 0xffb63a;
const BOWLS = [], WARM = [1.0, 0.42, 0.13]; // where the fire bowls stand; their light is baked into the stone

// ================================================================ The ruin
Object.assign(World.prototype, {
  /** Day or night light for everything at once; k is the Brahmastra's darkness. */
  shade(k) {
    const n = this.night.value; this.dim.value = Math.max(k, n * 0.86); this.hemi.intensity = lerp(lerp(1.75, 0.78, n), 0.5, k); this.sun.intensity = lerp(lerp(3.1, 1.35, n), 0.5, k);
    this.sun.color.setRGB(lerp(1, 0.42, n), lerp(0.539, 0.55, n), lerp(0.195, 0.95, n)); this.hemi.color.setRGB(lerp(0.397, 0.24, n), lerp(0.578, 0.33, n), lerp(0.807, 0.62, n)); this.hemi.groundColor.setRGB(lerp(0.102, 0.1, n), lerp(0.069, 0.06, n), lerp(0.037, 0.07, n));
  },
  /** Fire on stone: worked out once for each point of the ruin. */
  firelit(c, x, y, z, nx, ny, nz) {
    let q = 0; for (const b of BOWLS) { const dx = b[0] - x, dy = b[1] + 0.6 - y, dz = b[2] - z, d = Math.hypot(dx, dy, dz) + 0.01; if (d > 15) continue; q += Math.max(0.12, (nx * dx + ny * dy + nz * dz) / d) * 3.4 / (1 + d * d * 0.3) * smooth(15, 7, d); }
    const l = (c.r + c.g + c.b) * 0.33 + 0.05; c.multiplyScalar(0.8); c.r += WARM[0] * q * l * 3; c.g += WARM[1] * q * l * 3; c.b += WARM[2] * q * l * 3;
  },
  /** One carved pillar, foot to lotus. */
  carved(g, x, y, z, h, k, c, broken, far) {
    const s6 = far ? 4 : 6, s7 = far ? 5 : 7;
    const C = i => [0x8a8078, 0x776e68, 0x958a80, 0x80766f][(i + c) & 3], n = Math.ceil((h - 2.6 * k) / (0.82 * k)); g.box(x, y + 0.16 * k, z, 2.1 * k, 0.34 * k, 2.1 * k, C(0)); g.box(x, y + 0.5 * k, z, 1.7 * k, 0.36 * k, 1.7 * k, C(1)); g.tube(x, y + 0.86 * k, z, 0.72 * k, 0.86 * k, 0.36 * k, C(2), 0, 0, 0, 0, 16);
    for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; g.ball(x + Math.cos(t) * 0.7 * k, y + 0.98 * k, z + Math.sin(t) * 0.7 * k, 0.17 * k, 0.26 * k, 0.17 * k, C(i), 0, s7); }
    for (let i = 0; i < n; i++) { const yy = y + (1.46 + i * 0.82) * k, last = broken && i === n - 1, b = i % 3 === 1; g.tube(x, yy, z, 0.62 * k, 0.64 * k, 0.76 * k, C(i + 1), 0, last ? 0.12 : 0, hash2(i, c) * 6, last ? 0.2 : 0, b ? 8 : far ? 11 : 16); g.ring(x, yy + 0.39 * k, z, 0.63 * k, 0.07 * k, C(i), 0, 1); if (b) for (let j = 0; j < 8; j++) { const t = (j + 0.5) / 8 * TAU, X = x + Math.cos(t) * 0.6 * k, Z = z + Math.sin(t) * 0.6 * k; g.ball(X, yy - 0.05 * k, Z, 0.11 * k, 0.2 * k, 0.11 * k, C(j), 0, s6); if (!far) g.ball(X, yy + 0.2 * k, Z, 0.08 * k, 0.09 * k, 0.08 * k, C(j), 0, 6); } }
    if (broken) return; const t = y + (1.05 + n * 0.82) * k; g.ball(x, t + 0.28 * k, z, 0.86 * k, 0.34 * k, 0.86 * k, C(2), 0, far ? 11 : 16); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.ball(x + Math.cos(a) * 0.76 * k, t + 0.42 * k, z + Math.sin(a) * 0.76 * k, 0.2 * k, 0.28 * k, 0.2 * k, C(i), 0, s6); } g.box(x, t + 0.78 * k, z, 1.75 * k, 0.32 * k, 1.75 * k, C(3)); g.box(x, t + 1.08 * k, z, 2.3 * k, 0.3 * k, 1.1 * k, C(0)); g.box(x, t + 1.08 * k, z, 1.1 * k, 0.3 * k, 2.3 * k, C(1));
  },
  bell(g, x, y, z, s, drop) { g.tube(x, y - drop / 2, z, 0.025, 0.025, drop, 0x2a2420, 1, 0, 0, 0, 5); const b = y - drop; g.tube(x, b - 0.1 * s, z, 0.1 * s, 0.24 * s, 0.2 * s, 0xa8752e, 1, 0, 0, 0, 14); g.tube(x, b - 0.42 * s, z, 0.24 * s, 0.34 * s, 0.46 * s, 0x9a6828, 1, 0, 0, 0, 14); g.tube(x, b - 0.7 * s, z, 0.34 * s, 0.46 * s, 0.12 * s, 0xb8822f, 1, 0, 0, 0, 14); g.ball(x, b - 0.82 * s, z, 0.09 * s, 0.12 * s, 0.09 * s, 0x5a3a18, 1, 7); },
  moonTemple(g, a, o) {
    const { clear, col, pick } = o, y = a.y, at = (t, r) => [a.x + Math.sin(t) * r, a.z + Math.cos(t) * r], cloths = [], N = 18, full = [];
    // the ring of fire bowls first: every other stone is lit by them
    for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * TAU, [x, z] = at(t, a.R - 2.1); if (!clear(t)) continue; BOWLS.push([x, y + 2.1, z]); g.box(x, y + 0.2, z, 1.3, 0.4, 1.3, pick(i)); for (let j = 0; j < 3; j++) { const q = j / 3 * TAU + t; g.curve([[x + Math.cos(q) * 0.62, y + 0.4, z + Math.sin(q) * 0.62], [x + Math.cos(q) * 0.34, y + 1.0, z + Math.sin(q) * 0.34], [x + Math.cos(q) * 0.7, y + 1.75, z + Math.sin(q) * 0.7]], 0.07, 0x3a2f2a, 1, 8); } g.tube(x, y + 1.72, z, 0.98, 0.42, 0.56, 0x6a4420, 1, 0, 0, 0, 18); g.ring(x, y + 2.0, z, 0.98, 0.075, 0xb07a34, 1); this.flames.push([x, y + 2.05, z, 2.0]); col(x, z, 0.85); }
    for (let i = 0; i < N; i++) { const t = i / N * TAU + 0.05; if (!clear(t)) { full.push(null); continue; } const [x, z] = at(t, a.R + 1.3), br = hash2(i, 911) < 0.36, h = br ? 3.4 + hash2(i, 912) * 4 : 9.4; this.carved(g, x, y - 0.2, z, h, 1.12, i, br, true); col(x, z, 1.05); full.push(br ? null : [x, z, t]); }
    for (let i = 0; i < N; i++) { const p = full[i], q = full[(i + 1) % N]; if (!p || !q) continue; const L = Math.hypot(q[0] - p[0], q[1] - p[1]), an = Math.atan2(-(q[1] - p[1]), q[0] - p[0]), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, top = y + 10.35, fell = hash2(i, 77) < 0.25; if (fell) { g.box(mx, y + 1.1, mz, L * 0.8, 0.9, 1.2, pick(i), 0, 0.4, an, 0.32); continue; } g.box(mx, top, mz, L + 1.4, 0.85, 1.35, pick(i), 0, 0, an); g.box(mx, top + 0.62, mz, L + 0.6, 0.4, 1.7, pick(i + 2), 0, 0, an); for (let j = -3; j <= 3; j++) g.box(lerp(p[0], q[0], 0.5 + j * 0.13), top + 0.98, lerp(p[1], q[1], 0.5 + j * 0.13), 0.5, 0.4, 0.7, pick(j + 9), 0, 0, an);
      const nx = Math.sin((p[2] + q[2]) / 2), nz = Math.cos((p[2] + q[2]) / 2); if (i % 2) for (const k of [0.3, 0.5, 0.7]) this.bell(g, lerp(p[0], q[0], k), top - 0.4, lerp(p[1], q[1], k), k === 0.5 ? 1.5 : 1, k === 0.5 ? 1.5 : 0.8); else cloths.push([mx - nx * 0.72, top - 0.3, mz - nz * 0.72, an, 2.5, 5.6]); }
    // the broken moon of stone behind the court, and what is left of its two towers
    { const x = a.x, z = a.z - a.R - 8, P = []; for (let i = 0; i <= 26; i++) { const t = -0.95 + i / 26 * 5.1; P.push([x + Math.cos(t) * 7.6, y + 8.6 + Math.sin(t) * 7.6, z]); } g.curve(P, 1.5, 0x9a94a0, 0, 46, t => 0.12 + 0.95 * Math.sin(Math.PI * clamp(t * 0.94 + 0.03, 0, 1)) ** 0.8, 10); for (let i = 3; i < 24; i += 2) { const p = P[i]; g.ball(p[0], p[1], p[2] + 1.25, 0.34, 0.34, 0.2, 0xc8c0d4, 0, 8); }
      for (let i = 0; i < 5; i++) g.box(x, y - 0.6 + i * 0.5, z + 1.8 - i * 0.55, 21 - i * 1.7, 0.52, 7 - i * 0.9, pick(i)); this.bell(g, x, y + 14.2, z, 3.4, 2.4); g.box(x, y + 14.5, z, 5.6, 0.5, 0.8, 0x4a3a30); for (let i = 0; i < 5; i++) col(x - 9 + i * 4.5, z + 1, 3.2);
      for (const s of [-1, 1]) { const X = x + s * 14.5, H = s < 0 ? 9 : 17; g.box(X, y + 2.2, z + 1, 8.6, 5.6, 8.6, pick(1)); g.box(X, y + 1.7, z + 5.3, 2.6, 3.8, 0.4, 0x120e12); for (const q of [-1, 1]) this.carved(g, X + q * 2.2, y - 0.2, z + 6.1, 5.2, 0.7, q + 3, false, true); for (let i = 0; i < H; i++) { const w = 8.4 * (1 - (i / 19) ** 1.6 * 0.8), tilt = s < 0 && i === H - 1 ? 0.16 : 0; g.box(X, y + 5.3 + i * 0.95, z + 1, w, 0.78, w, pick(i + 11), 0, 0, 0, tilt); g.box(X, y + 5.8 + i * 0.95, z + 1, w * 0.92, 0.26, w * 0.92, 0x5a5258); for (const q of [-1, 1]) g.box(X + q * w * 0.29, y + 5.3 + i * 0.95, z + 1, w * 0.17, 0.82, w * 1.07, pick(i + 5)); } if (s > 0) { g.tube(X, y + 21.9, z + 1, 1.5, 1.8, 0.8, pick(3), 0, 0, 0, 0, 16); g.ball(X, y + 22.7, z + 1, 0.7, 0.6, 0.7, 0xb08434, 1, 12); } else for (let i = 0; i < 9; i++) { const q = hash2(i, 31) * TAU; g.box(X + Math.cos(q) * (4 + hash2(i, 32) * 3), y + 0.4, z + 5 + Math.sin(q) * 3, 1.6, 1, 1.2, pick(i), 0, hash2(i, 3), q, hash2(i, 4)); } for (const q of [-3, 0, 3]) col(X + q, z + 2, 3.6); this.flames.push([X, y + 0.6, z + 5.7, 1.3]); BOWLS.push([X, y + 1.2, z + 6.4]); } }
    for (const s of [-1, 1]) { const X = a.x + s * 7.4, Z = a.z - a.R + 0.4; o.guardian(g, X, y, Z, 1.7); col(X, Z, 1.6); }
    for (let i = 0; i < 16; i++) { const t = hash2(i, 951) * TAU, [x, z] = at(t, a.R + 3 + hash2(i, 952) * 6); if (!clear(t) || Math.abs(angDiff(t, Math.PI)) < 0.8) continue; g.tube(x, groundY(x, z) + 0.5, z, 0.68, 0.7, 1.1 + hash2(i, 5), pick(i), 0, P2, hash2(i, 6) * 6, 0, 14); }
    for (const t of o.gates) for (const s of [-1, 1]) { const [x, z] = at(t, a.R + 1.5), X = x + Math.cos(t) * s * 4.5, Z = z - Math.sin(t) * s * 4.5; this.carved(g, X, y - 0.2, Z, 9.4, 1.2, s + 5, s > 0); col(X, Z, 1.1); }
    this.drape(a, cloths); this.raisePillars(a); this.gifts.moon = this.giftArrow(a.x, y + 2.6, a.z - 6, COL_.moon); this.gifts.moon.m.visible = false; this.pools(a);
  },
  /** Red cloth between the pillars, moving in the draught. */
  drape(a, L) {
    const tex = canvasTex(128, 256, (x, W, H) => { const q = x.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#5c0f0c'); q.addColorStop(0.5, '#8e1a12'); q.addColorStop(1, '#3a0a0a'); x.fillStyle = q; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, H * 0.86); x.lineTo(W * 0.75, H * 0.93); x.lineTo(W / 2, H); x.lineTo(W * 0.2, H * 0.9); x.lineTo(0, H * 0.94); x.fill(); x.strokeStyle = '#c08a34'; x.lineWidth = 5; x.strokeRect(8, -10, W - 16, H * 0.84); x.lineWidth = 9; x.beginPath(); x.arc(W / 2, 92, 27, 0.5, 5.4); x.stroke(); x.fillStyle = '#c08a34'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(24 + i * 20, 170, 4, 0, TAU); x.fill(); } x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 16; i++) { x.beginPath(); x.ellipse(hash2(i, 3) * W, H * (0.45 + hash2(i, 4) * 0.55), 2 + hash2(i, 5) * 5, 4 + hash2(i, 6) * 13, 0, 0, TAU); x.fill(); } });
    const P = [], U = [], C = [], K = [], I = [], c = new THREE.Color(), W = 5, H = 12; for (const [x, y, z, an, w, h] of L) { const b = P.length / 3; for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const u = i / W, v = j / H, X = x + Math.cos(an) * (u - 0.5) * w, Z = z - Math.sin(an) * (u - 0.5) * w, Y = y - v * h; P.push(X, Y, Z); U.push(u, 1 - v); K.push(v); c.setRGB(1.5, 1.4, 1.6); let q = 0; for (const f of BOWLS) { const d = Math.hypot(f[0] - X, f[1] - Y, f[2] - Z); q += 9 / (1 + d * d * 0.16); } C.push(c.r + q * 1.3, c.g + q * 0.7, c.b + q * 0.4); } for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = b + j * (W + 1) + i; I.push(k, k + W + 1, k + 1, k + 1, k + W + 1, k + W + 2); } }
    const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G2.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G2.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G2.setAttribute('k', new THREE.Float32BufferAttribute(K, 1)); G2.setIndex(I); G2.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.5 }); m.onBeforeCompile = s => { s.uniforms.t = windU; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float k; uniform float t;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normal*k*(sin(t*1.5 + position.y*1.3 + position.x*.7)*.24 + sin(t*2.7 + position.z*2.1 - k*5.)*.1);'); };
    const mesh = new THREE.Mesh(G2, m); this.scene.add(mesh); this.built.push({ m: mesh, x: a.x, z: a.z });
  },
  /** The six pillars inside the court: any great blow brings one down. */
  raisePillars(a) {
    this.pillars = []; const c = new THREE.Color(); for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6 * TAU, x = a.x + Math.sin(t) * 13.2, z = a.z + Math.cos(t) * 13.2, mk = f => { const g = new Geo(); f(g); const b = g.build(), P = b.attributes.position, N = b.attributes.normal, C = b.attributes.color; for (let k = 0; k < P.count; k++) { const X = P.getX(k), Y = P.getY(k), Z = P.getZ(k); c.fromBufferAttribute(C, k).multiplyScalar((0.62 + vnoise(X * 1.7 + Z, Y * 1.7 - Z) * 0.6) * (0.6 + 0.4 * smooth(-0.1, 1.2, Y - a.y))); this.firelit(c, X, Y, Z, N.getX(k), N.getY(k), N.getZ(k)); C.setXYZ(k, c.r, c.g, c.b); } const m = new THREE.Mesh(b, this.stoneM); m.receiveShadow = m.castShadow = true; this.scene.add(m); this.built.push({ m, x: a.x, z: a.z }); return m; };
      const p = { x, y: a.y, z, on: true, S: [], m: mk(g => this.carved(g, x, a.y - 0.05, z, 8.6, 1.08, i, false)), stump: mk(g => { g.box(x, a.y + 0.06, z, 2.2, 0.2, 2.2, 0x776e68); for (let j = 0; j < 7; j++) g.add(Geo.unit('s7'), x + (hash2(j, i) - 0.5) * 2.2, a.y + 0.16, z + (hash2(i, j + 9) - 0.5) * 2.2, j, j * 2, 0, 0.34, 0.2, 0.28, 0x8a8078); }) }; p.stump.scale.setScalar(0.0001); this.block(x, z, 1.0, p); this.pillars.push(p); }
    for (const k in this.solid) for (const s of this.solid[k]) if (s[3]) s[3].S.push(s);
  },
  /** Bring down every pillar within r of a blow; (dx, dz) is the way it falls. Returns how many fell. */
  smash(at, r, dx = 0, dz = 0) {
    let n = 0; for (const p of this.pillars || []) { if (!p.on || Math.hypot(p.x - at.x, p.z - at.z) > r + 0.8) continue; n++; p.on = false; p.m.scale.setScalar(0.0001); p.stump.scale.setScalar(1); for (const s of p.S) s[2] = -9; if (p.b) { phys.drop(p.b); p.b = null; } let ux = dx, uz = dz; const l0 = Math.hypot(ux, uz); if (l0 < 0.1) { ux = p.x - at.x; uz = p.z - at.z; } const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
      for (let i = 0; i < 9; i++) { const h = 0.9 + i * 0.9, k = 0.6 + i * 0.75; phys.bit(i === 8 ? 'block2' : 'drum', _p.set(p.x + ux * i * 0.12, p.y + h, p.z + uz * i * 0.12), _p2.set(ux * k + (fxr() - 0.5) * 1.6, 0.6 + fxr() * 1.4, uz * k + (fxr() - 0.5) * 1.6), 0); } for (let i = 0; i < 10; i++) phys.bit('rubble', _p.set(p.x + (fxr() - 0.5), p.y + 0.6 + fxr() * 4, p.z + (fxr() - 0.5)), _p2.set(ux * 3 + (fxr() - 0.5) * 7, 2 + fxr() * 4, uz * 3 + (fxr() - 0.5) * 7), 0);
      const fx = G.fx, b = new V3(p.x, p.y, p.z); fx.smoke(b, 0x6a625c, 20, 5, 4.5, 3, 0.6); fx.smoke(_p.copy(b).setY(p.y + 4), 0x6a625c, 9, 3, 1, 2.6, 0.5); fx.quake(0.9); sfx.play('crack'); sfx.play('boom'); sfx.play('thud'); }
    return n;
  },
  mend() { for (const p of this.pillars || []) { if (p.on) continue; p.on = true; p.m.scale.setScalar(1); p.stump.scale.setScalar(0.0001); for (const s of p.S) s[2] = 1.0; if (phys.ready) p.b = phys.body(phys.shape('cyl', 1, 3, 0), p.x, p.y + 2.5, p.z, null, FIXED); } },
  /** Firelight lying on the court, and the low mist that drifts across it. */
  pools(a) {
    const P = [], U = [], I = [], q = (x, y, z, r, k) => { const b = P.length / 3; P.push(x - r, y, z - r, x + r, y, z - r, x + r, y, z + r, x - r, y, z + r); U.push(-1, -1, k, 1, -1, k, 1, 1, k, -1, 1, k); I.push(b, b + 2, b + 1, b, b + 3, b + 2); }; BOWLS.forEach((b, i) => q(b[0], a.y + 0.075, b[2], 7.5, i + 1)); q(a.x, a.y + 0.55, a.z, 40, 0);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(U, 3)); g.setIndex(I);
    const m = this.mistM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { t: windU, night: this.night, nT: { value: noiseTex } }, vertexShader: 'attribute vec3 q; varying vec3 v; varying vec3 w; varying float d; void main(){ v = q; w = position; vec4 m = modelViewMatrix*vec4(position,1.); d = -m.z; gl_Position = projectionMatrix*m; }', fragmentShader: `varying vec3 v, w; varying float d; uniform float t, night; uniform sampler2D nT; void main(){ float r = length(v.xy); if (r > 1. || night < .01) discard;
        if (v.z > .5) { float f = .82 + .18*sin(t*8.+v.z*5.)*sin(t*3.1+v.z); gl_FragColor = vec4(vec3(1.,.4,.12)*pow(1.-r, 2.2)*.52*f*night*texture2D(nT, w.xz*.32).g*1.7, 0.); return; }
        float n = texture2D(nT, w.xz*.03 + vec2(t*.012, t*.005)).r*.6 + texture2D(nT, w.xz*.085 - vec2(t*.02, -t*.008)).g*.4; float a = smoothstep(.42,.74,n)*smoothstep(1.,.55,r)*smoothstep(1.5,7.,d)*.5*night; gl_FragColor = vec4(vec3(.1,.125,.19)*a, a*.7); }` });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6; this.scene.add(mesh); this.built.push({ m: mesh, x: a.x, z: a.z });
  },
  /** Each step near the temple: the nearest bowl lights whoever stands by it. */
  templeStep(dt, time, h) {
    const n = this.night.value; if (n < 0.02) return; let b = null, bs = 1e9; for (const f of BOWLS) { const d = (f[0] - h.x) ** 2 + (f[2] - h.z) ** 2; if (d < bs) { bs = d; b = f; } } const L = this.fill, E = 30 * n * smooth(19, 5, Math.sqrt(bs)) * (0.88 + 0.12 * Math.sin(time * 9) * Math.sin(time * 5.3)); if (L.intensity < E) { L.intensity = E; L.color.setRGB(1, 0.42, 0.12); L.position.set(lerp(b[0], h.x, 0.25), b[1] + 1.3, lerp(b[2], h.z, 0.25)); }
  },
});
Object.assign(PROP, { drum: { r: 0.62, h: 0.42, shape: 'cyl', bit: true, tint: 0x8d837a, mass: 60, one: true }, block2: { x: 0.95, y: 0.3, z: 0.6, shape: 'box', bit: true, tint: 0x8d837a, mass: 50, one: true } });

// ================================================================ The brothers
FIGHTS.moon = [['kumbha', 'nikumbha']];
Object.assign(FOES, {
  kumbha: { hp: 1, speed: 3.9, r: 1.25, h: 4.1, rim: 0x8fa4ff, tip: 0.5, near: 4.2, atk: [], score: 1500, poise: 210, boss: true, twin: true, stride: 5.6, hunch: 0.22, name: 'Kumbha', title: 'Kumbha, the Bare Hand', sub: '' },
  nikumbha: { hp: 1, speed: 3.6, r: 1.25, h: 4.2, rim: 0xff7a34, tip: 1.55, near: 4.8, atk: [], score: 1500, poise: 230, boss: true, twin: true, fire: true, stride: 5.6, hunch: 0.1, name: 'Nikumbha', title: 'Nikumbha, the Iron Club', sub: '' },
});
Object.assign(STRIKES, {
  kpalm: { clip: 'hook', hit: 0.55, len: 1.05, turn: 0.44, range: 4.3, arc: 2.3, dmg: 17, lunge: 9 },
  kpalm2: { clip: 'hook2', hit: 0.5, len: 1.1, turn: 0.4, range: 4.3, arc: 2.3, dmg: 17, lunge: 8 },
  kpound: { clip: 'smash', hit: 1.03, len: 1.95, turn: 0.7, aoe: 4.6, ahead: 2.8, dmg: 26, lunge: 3, heavy: true, col: COL.tide, say: 'Grave of Stone' },
  kfall: { clip: 'smash', hit: 1.03, len: 2.0, turn: 0.75, aoe: 5.4, ahead: 0, dmg: 27, heavy: true, leap: true, col: COL.tide, say: 'Moonfall', after: 'aftertide' },
  ktide: { clip: 'stomp', hit: 0.8, len: 1.9, turn: 0.6, dmg: 18, heavy: true, call: 'tide', say: 'The Drowning Tide' },
  kthrow: { clip: 'throw', hit: 0.95, len: 1.8, turn: 0.85, dmg: 20, call: 'boulder', say: 'Torn Stone' },
  nsweep: { clip: 'swipe', hit: 0.57, len: 1.25, turn: 0.42, range: 5.3, arc: 2.9, dmg: 19, lunge: 5, heavy: true, rate: 0.7 },
  nchop: { clip: 'chop', hit: 0.66, len: 1.35, turn: 0.52, range: 5.4, arc: 1.1, dmg: 21, lunge: 6, heavy: true, rate: 0.85 },
  nsmash: { clip: 'smash', hit: 1.03, len: 1.95, turn: 0.7, aoe: 4.7, ahead: 3.4, dmg: 27, lunge: 3, heavy: true, col: COL.iron, say: 'The Iron Verdict', after: 'verdict' },
  ncharge: { clip: 'bull', hit: 0.75, len: 1.9, turn: 0.66, range: 3.4, arc: 2.6, dmg: 24, lunge: 27, heavy: true, say: 'Breaker of Gates' },
  nember: { clip: 'volley', hit: 0.8, len: 2.0, turn: 1.0, dmg: 15, call: 'embers', say: 'Rain of Embers' },
  oath: { clip: 'smash', hit: 1.03, len: 2.3, turn: 0.4, aoe: 7.6, ahead: 0, dmg: 25, heavy: true, rate: 0.62, col: COL.tide, say: 'The Oath of Two Brothers', after: 'oathwave' },
});
STRIKES.oath2 = { ...STRIKES.oath, col: COL.iron };
Object.assign(CLIPS, {
  hook: clip([[0, { armR: [0.5, -0.5, -1.0], foreR: [-1.5, 0, 0], handR: [0.2, 0, 0], chest: [0.1, -0.9, 0], spine: [0, -0.35, 0], armL: [-0.9, 0, 0.5], foreL: [-1.2, 0, 0], root: [0, -0.1, -0.1] }], [0.46, { armR: [0.7, -0.6, -1.05], chest: [0.05, -1.15, 0], root: [0, -0.16, -0.2], thighR: [0.35, 0, -0.15], shinR: [0.6, 0, 0], thighL: [-0.5, 0, 0.15], shinL: [0.5, 0, 0] }], [0.58, { armR: [-1.2, 0.9, -0.5], foreR: [-0.5, 0, 0], handR: [0, 0, 0], chest: [0.32, 0.95, 0], spine: [0.1, 0.4, 0], armL: [0.5, 0, 0.7], foreL: [-0.9, 0, 0], root: [0, -0.2, 0.25], thighL: [-0.95, 0, 0.1], shinL: [0.95, 0, 0], thighR: [0.6, 0, -0.1], shinR: [0.35, 0, 0] }, 'o'], [1.05, { chest: [0.25, 0.7, 0] }]]),
  hook2: clip([[0, { armL: [0.5, 0.5, 1.0], foreL: [-1.5, 0, 0], chest: [0.15, 0.9, 0], spine: [0, 0.35, 0], armR: [-0.7, 0, -0.6], foreR: [-1.2, 0, 0], root: [0, -0.15, -0.05] }], [0.41, { armL: [0.6, 0.6, 1.1], chest: [0.1, 1.1, 0], root: [0, -0.2, -0.15] }], [0.53, { armL: [-1.25, -0.9, 0.5], foreL: [-0.45, 0, 0], chest: [0.35, -0.95, 0], spine: [0.1, -0.4, 0], armR: [0.5, 0, -0.7], root: [0, -0.24, 0.25], thighR: [-0.95, 0, -0.1], shinR: [0.95, 0, 0], thighL: [0.6, 0, 0.1], shinL: [0.35, 0, 0] }, 'o'], [1.1, { chest: [0.25, -0.7, 0] }]]),
  bull: clip([[0, { chest: [0.35, 0.3, 0], armR: [0.4, 0, -0.7], foreR: [-1.0, 0, 0], armL: [-0.7, 0, 0.4], foreL: [-1.6, 0, 0] }], [0.58, { chest: [0.55, 0.45, 0], spine: [0.25, 0, 0], head: [-0.5, 0, 0], armR: [0.8, 0, -0.8], root: [0, -0.32, -0.25], thighR: [-0.5, 0, -0.1], shinR: [1.3, 0, 0], thighL: [-1.1, 0, 0.1], shinL: [1.2, 0, 0] }], [0.74, { chest: [0.75, -0.35, 0], spine: [0.35, 0, 0], head: [-0.7, 0, 0], armL: [-1.5, 0, -0.35], foreL: [-1.7, 0, 0], armR: [0.9, 0, -0.9], foreR: [-0.4, 0, 0], root: [0, -0.2, 0.3], thighR: [0.8, 0, 0], shinR: [0.4, 0, 0], thighL: [-1.2, 0, 0], shinL: [0.9, 0, 0] }, 'o'], [0.9, { thighR: [-1.2, 0, 0], shinR: [0.9, 0, 0], thighL: [0.8, 0, 0], shinL: [0.4, 0, 0] }], [1.05, { thighR: [-0.4, 0, -0.1], shinR: [0.7, 0, 0], thighL: [-0.6, 0, 0.1], shinL: [0.9, 0, 0], chest: [0.4, 0, 0], root: [0, -0.15, 0] }], [1.9, {}]]),
});
Object.assign(TIPS, {
  tide: `${K('Space')} Jump the violet rings as they pass under you.`,
  pillar: `Stand before a pillar when Nikumbha charges, then dodge. The stone will stop him.`,
  trialmoon: `Every gift is yours here. ${K('F')} raises the Kavacha, ${K('C')} changes the arrow.`,
});
const TEMPLE = {
  brothers() { return this.foes.filter(e => e.D.twin && !e.dead); },
  /** A giant's foot comes down: dust from under it, a low thump, the least shiver of the ground. Nothing here can hurt. */
  tread(e, foot) { e.fig.at(B[foot], 0, 0, 0.1, _p); _p.y = e.pos.y; this.fx.smoke(_p, 0x8f8478, 5, 1.5, 0.35, 0.8, 0.3); this.fx.quake(0.09 * smooth(15, 4, dist2(e.pos, this.hero.pos))); sfx.play('tread'); },
  /** Choose a brother's next move. They take turns: one great blow is in the air at a time. */
  twin(e, d) {
    if (e.cool > 0) return; const o = this.brothers().find(f => f !== e), alone = !o, r = rng(), go = (n, ...q) => { e.begin(n); e.seq = q; }; if (o && o.st === 'atk' && o.t < o.atk.hit + 0.3) { e.cool = 0.2; return; }
    if (o && o.st === 'move' && this.time > this.oathAt) { this.oathAt = this.time + tune.oath_every; e.begin(e.kind === 'kumbha' ? 'oath' : 'oath2'); o.begin(o.kind === 'kumbha' ? 'oath' : 'oath2'); e.seq = []; o.seq = []; return; }
    if (e.kind === 'kumbha') { if (d > 9) go(r < 0.45 ? 'kfall' : r < 0.75 ? 'kthrow' : 'ktide', ...(alone && r < 0.45 ? ['ktide'] : [])); else if (d < 5.4) { if (r < 0.5) go('kpalm', 'kpalm2', ...(alone ? ['kpound'] : [])); else if (r < 0.75) go('kpound'); else go('ktide', ...(alone ? ['kfall'] : [])); } else if (r < 0.3) go('ktide'); else if (r < 0.5) go('kfall'); else e.cool = 0.5; }
    else if (d > 8.5) { if (r < 0.6) { this.tip('pillar'); go('ncharge', ...(alone && r < 0.3 ? ['ncharge'] : [])); } else go('nember'); } else if (d < 5.8) { if (r < 0.45) go('nsweep', ...(alone ? ['nchop'] : [])); else if (r < 0.7) go('nchop', ...(alone ? ['nsweep'] : [])); else go('nsmash'); } else if (r < 0.3) go('nember'); else e.cool = 0.5;
    if (e.st === 'atk' && !e.seq.length && !alone) e.cool = 1;
  },
  /** A ring that runs along the ground: jump it, or dodge through it. */
  surge(e, p, R, dmg, col, wait = 0, sp = 11.5) {
    p = p.clone(); p.y = groundY(p.x, p.z); let t = -wait, hit = false; const life = R / sp; const go = () => { for (const [s, w] of [[1, 1.1], [0.965, 0.6]]) this.fx.spawn('wall', 'surge', col, life, (q, k) => { const r = 0.8 + k * R; q.m.position.set(p.x, p.y - 0.02, p.z); q.m.scale.set(r * s, w, r * s); q.u.a.value = smooth(1, 0.75, k); q.u.k.value = r; }); this.fx.spawn('flat', 'ring', col, life, (q, k) => { const r = (0.8 + k * R) * 2.08; q.m.position.set(p.x, p.y + 0.1, p.z); q.m.scale.set(r, 1, r); q.u.a.value = smooth(1, 0.8, k) * 0.9; }); };
    const th = { up: dt => { const was = t; t += dt; if (t < 0) return; if (was <= 0) { go(); sfx.play('gust'); this.fx.quake(0.35); } const r = 0.8 + t * sp, h = this.hero, d = dist2(h.pos, p); if (!hit && Math.abs(d - r) < 0.55 && h.pos.y - groundY(h.pos.x, h.pos.z) < 0.6) hit = h.hurt(dmg, p, false, e) || h.st === 'dodge'; if (t > life) th.over = true; } }; this.things.push(th);
  },
  tide(e) { this.tip('tide'); const p = e.pos.clone(); phys.push(p, 6, 9, 0.6); this.fx.smoke(p, 0x5a4a6a, 14, 5, 2, 2, 0.5); this.fx.sigil('moon', p, 0, 9, 1.4, { flat: true, a: 0.8 }); sfx.play('boom'); this.fx.quake(0.7); const n = e.phase > 1 ? 4 : 2; for (let i = 0; i < n; i++) this.surge(e, p, 23, STRIKES.ktide.dmg, COL.tide, i * 0.62); },
  aftertide(e, p) { this.world.smash(p, 5); if (e.phase > 1) this.surge(e, p, 16, 14, COL.tide, 0.1); },
  verdict(e, p) { this.world.smash(p, 4.4, Math.sin(e.yaw), Math.cos(e.yaw)); const n = e.phase > 1 ? 7 : 4; for (let i = 0; i < n; i++) this.fireLine(e, p, e.yaw + (i - (n - 1) / 2) * 0.42, 12, 1.0, 14); },
  oathwave(e, p) { this.world.smash(p, 6); this.surge(e, p, 20, 15, e.kind === 'kumbha' ? COL.tide : COL.iron, 0.15); this.fx.beam(p, p.clone().setY(p.y + 40), e.kind === 'kumbha' ? COL.tide : COL.iron, 4, 0.7); },
  /** Burning stones: a circle on the ground says where each will land. */
  embers(e) {
    const n = e.phase > 1 ? 11 : 6, a = SITE.moon; let i = 0, nx = 0; const Q = [], th = { drop: () => Q.forEach(q => q.m && this.scene.remove(q.m)), up: dt => { if (i < n && (nx -= dt) <= 0) { nx = 0.24; const h = this.hero, s = i % 2 ? 4.5 : 0.4, p = new V3(h.pos.x + h.vel.x * 0.4 + (rng() - 0.5) * s * 2, 0, h.pos.z + h.vel.z * 0.4 + (rng() - 0.5) * s * 2); this.world.confine(p, 0.5); p.y = standY(p.x, p.z); i++; const m = new THREE.Mesh(this.emberGeo = this.emberGeo || (() => { const g = new Geo(); g.add(new THREE.IcosahedronGeometry(0.55, 1), 0, 0, 0, 0, 0, 0, 1, 0.85, 0.9, 0x3a2620); g.add(new THREE.IcosahedronGeometry(0.42, 0), 0, 0, 0, 1, 1, 0, 1.25, 1, 1, 0xff7a20, 2); return g.build(); })(), this.arrowMat); this.scene.add(m); Q.push({ p, m, t: 0 }); this.fx.mark(p, 2.2, 0.95, COL.iron); if (i % 3 === 1) sfx.play('fire'); }
      for (const q of Q) { if (q.done) continue; q.t += dt; const k = q.t / 0.95; q.m.position.set(q.p.x + (1 - k) * 7, q.p.y + (1 - k) * 21, q.p.z - (1 - k) * 5); q.m.rotation.x += dt * 9; if (fxr() < 0.8) this.fx.add.emit(q.m.position.x, q.m.position.y, q.m.position.z, 0, 1, 0, 0.4, 1.3, 0.2, COL.agni, {}); if (k >= 1) { q.done = true; this.scene.remove(q.m); this.fx.ring(q.p, COL.iron, 0.4, 3, 0.4); this.fx.flame(q.p, 2, 3, 0.7); this.fx.sparks(_p.copy(q.p).setY(q.p.y + 0.3), 0xffa050, 12, 8); this.fx.light(q.p, COL.agni, 40); this.fx.quake(0.35); sfx.play('hitH'); phys.push(q.p, 3, 8, 0.8); if (dist2(this.hero.pos, q.p) < 2.2 && this.hero.pos.y - q.p.y < 1.4) this.hero.hurt(STRIKES.nember.dmg, q.p, false, e); } }
      if (i >= n && Q.every(q => q.done)) th.over = true; } }; this.things.push(th);
  },
  /** One brother has fallen: the other takes up his strength. */
  mourn(e) {
    const o = this.brothers()[0]; if (!e.D.twin || !o) return; this.slow = 0; o.phase = 2; o.hp = Math.min(o.max, o.hp + o.max * tune.mourn_heal); o.go('roar'); o.y = 0; o.stun = 0; o.seq = []; o.tok = false; if (o.mk) this.fx.kill(o.mk); this.cine = { kind: 'boss2', t: 0, len: 3.2, e: o }; ui.banner(o.name0 || `${o.D.name} stands alone`, o.kind === 'kumbha' ? 'He takes his brother\'s fire into his hands' : 'The club drinks his grief and burns'); sfx.play('roar'); this.fx.quake(1); const c = o.kind === 'kumbha' ? COL.tide : COL.agni; o.fig.u.uRim.value.set(c).multiplyScalar(1.7); this.fx.beam(e.pos, _aq.copy(o.pos).setY(o.pos.y + 2).clone(), c, 2.4, 1.4); for (let i = 0; i < 14; i++) this.fx.flame(_p.set(o.pos.x + Math.cos(i * 0.45) * 4, o.pos.y, o.pos.z + Math.sin(i * 0.45) * 4), 2.2, 4.6, 1.6, c); for (let i = 0; i < 40; i++) this.fx.add.emit(e.pos.x + (fxr() - 0.5) * 2, e.pos.y + fxr() * 4, e.pos.z + (fxr() - 0.5) * 2, 0, 3, 0, 1.3, 0.5, 0.2, c, { home: o.pos });
  },
  /** Each step of the fight: a charge that meets a pillar ends there. */
  twinStep() {
    for (const e of this.foes) { if (e.dead || e.st !== 'atk' || e.an !== 'ncharge' || e.t < e.atk.hit - 0.16 || e.t > e.atk.hit + 0.24) continue; const q = _aq.set(e.pos.x + Math.sin(e.yaw) * 0.7, e.pos.y, e.pos.z + Math.cos(e.yaw) * 0.7); if (this.world.smash(q, 1.75, Math.sin(e.yaw), Math.cos(e.yaw))) { e.go('hurt'); e.stun = tune.pillar_stun; e.poise = 0; e.seq = []; e.tok = false; e.vel.set(0, 0, 0); e.hp = Math.max(1, e.hp - tune.pillar_damage); e.fig.u.uFlash.value.setRGB(0.6, 0.4, 0.2); this.stop = 0.12; ui.note('The stone stops him'); sfx.play('break'); if (e.phase > 1 && fxr() < 2) this.fx.sparks(e.mid(_p), 0xffb040, 24, 9); } }
  },
};
Object.assign(Game.prototype, TEMPLE);
{ // the temple joins the road: its own beginning, its own end
  const P = Game.prototype, was = { arrive: P.arrive, enter: P.enter, journey: P.journey, wave: P.wave, goal: P.goal, aim: P.aim, save: P.save };
  P.arrive = function (id) { this.world.mend(); this.world.snap = true; was.arrive.call(this, id); };
  P.wave = function () { if (this.state.site !== 'moon') return was.wave.call(this); const a = SITE.moon; this.state.wait = 0.5; FIGHTS.moon[0].forEach((k, i) => this.foes.push(new Foe(this, k, a.x + (i ? 5 : -5), a.z - 9))); };
  P.enter = function (a) { was.enter.call(this, a); if (a.id !== 'moon') return; this.oathAt = this.time + tune.oath_every * 0.7; for (const e of this.foes) { e.st = 'roar'; e.t = -1.3 + (e.kind === 'kumbha' ? 0 : -0.5); e.fig.group.visible = true; e.fig.u.uDis.value = 0; e.arrived = true; e.cool = e.kind === 'kumbha' ? 0.4 : 1.6; } this.cine = { kind: 'twin', t: 0, len: 5.2, e: this.foes[0], f: this.foes[1], a }; ui.banner('Kumbha and Nikumbha', 'The sons of Kumbhakarna keep the drowned moon'); sfx.play('bell'); };
  P.journey = function (dt) { const g = this.world.gifts.moon, s = this.state; was.journey.call(this, dt); if (g) g.on = !!s.done.moon && !s.got.moon; this.world.dawn = !!s.done.moon; if (s.site === 'moon') this.twinStep(); };
  P.goal = function () { const s = this.state; if (s.done.moon && !s.got.moon && this.world.gifts.moon) return SITE.moon; return was.goal.call(this); };
  P.aim = function () { return this.goal().id === 'moon' ? (this.state.done.moon ? 'Take the gift at the Drowned Moon' : 'Break the night at the Drowned Moon') : was.aim.call(this); };
  P.save = function () { if (!this.state.trial) was.save.call(this); };
  /** Straight to the temple with every gift, from the title. It leaves the saved journey alone. */
  P.trialMoon = function () { const s = this.state; s.trial = true; for (const k in GIFTS) { s.got[k] = true; if (this.world.gifts[k]) this.world.gifts[k].on = false; } s.arrow = 'moon'; s.energy = 100; s.ult = 60; s.lamp = 'moon'; this.world.light(SITE.moon); this.tips = { move: 1, sprint: 1, map: 1, blade: 1 }; this.arrive('moon'); this.tip('trialmoon'); };
}
