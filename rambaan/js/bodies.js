// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-30
// Jolt Physics: the fallen, and everything in the forest that can be broken. It only follows the fight:
// nothing in here changes a hit, a position or a random number the game plays by.

const PROP = { // half sizes for Jolt, what is drawn, how hard a blow must be to break one
  jar: { r: 0.3, h: 0.36, shape: 'cyl', breaks: 3.2, bits: 'shard', n: 7, tint: 0xb4683a },
  block: { x: 0.46, y: 0.26, z: 0.3, shape: 'box', tint: 0x857152 },
  log: { r: 0.17, h: 0.95, shape: 'cyl', tint: 0x6a4628 },
  shard: { x: 0.13, y: 0.035, z: 0.1, shape: 'box', bit: true, tint: 0xb4683a },
  rubble: { x: 0.24, y: 0.2, z: 0.22, shape: 'box', bit: true, tint: 0x9a8a6c },
};
const LIMB = [ // name, from bone, to bone (or a length), parent, thickness, how far it may swing
  ['hips', 'hips', 'chest', -1, 0.16, 0], ['chest', 'chest', 'neck', 0, 0.18, 0.35], ['head', 'head', 0.22, 1, 0.11, 0.55],
  ['armR', 'armR', 'foreR', 1, 0.055, 1.25], ['foreR', 'foreR', 'handR', 3, 0.048, -1], ['armL', 'armL', 'foreL', 1, 0.055, 1.25], ['foreL', 'foreL', 'handL', 5, 0.048, -1],
  ['thighR', 'thighR', 'shinR', 0, 0.08, 0.95], ['shinR', 'shinR', 'footR', 7, 0.06, 1], ['thighL', 'thighL', 'shinL', 0, 0.08, 0.95], ['shinL', 'shinL', 'footL', 9, 0.06, 1],
];
const FIXED = 0, LOOSE = 1, CORPSE = 2, WALKER = 3; // what meets what: a corpse never tangles with itself

const phys = {
  ready: false, props: [], rags: [], walkers: [], draws: {},

  async init(world, scene) {
    this.world = world; this.scene = scene; this.furnish();
    try { this.J = await initJolt(); this.build(); this.ready = true; } catch (e) { console.warn('Jolt did not start; the game goes on without it.', e); }
  },

  build() {
    const J = this.J, st = new J.JoltSettings(); st.mMaxBodies = 10000; st.mMaxBodyPairs = 4096; st.mMaxContactConstraints = 2048;
    const f = new J.ObjectLayerPairFilterTable(4); for (const [a, b] of [[FIXED, LOOSE], [FIXED, CORPSE], [LOOSE, LOOSE], [LOOSE, CORPSE], [WALKER, LOOSE]]) f.EnableCollision(a, b);
    const bp = new J.BroadPhaseLayerInterfaceTable(4, 2), still = new J.BroadPhaseLayer(0), move = new J.BroadPhaseLayer(1); bp.MapObjectToBroadPhaseLayer(FIXED, still); for (const l of [LOOSE, CORPSE, WALKER]) bp.MapObjectToBroadPhaseLayer(l, move);
    st.mObjectLayerPairFilter = f; st.mBroadPhaseLayerInterface = bp; st.mObjectVsBroadPhaseLayerFilter = new J.ObjectVsBroadPhaseLayerFilterTable(bp, 2, f, 4);
    this.jolt = new J.JoltInterface(st); J.destroy(st); this.sys = this.jolt.GetPhysicsSystem(); this.bi = this.sys.GetBodyInterface();
    this.v = new J.Vec3(0, 0, 0); this.w = new J.Vec3(0, 0, 0); this.rv = new J.RVec3(0, 0, 0); this.q = new J.Quat(0, 0, 0, 1); this.sys.SetGravity(this.v3(0, -19, 0)); this.shapes = {};
    this.land(); this.stand(); for (const p of this.props) this.raise(p); this.sys.OptimizeBroadPhase();
  },
  v3(x, y, z) { this.v.Set(x, y, z); return this.v; },

  // The ground, as Jolt's height field. Its cells split along the other diagonal, so it lies turned a quarter
  land() {
    const J = this.J, n = GN + 1, hs = new J.HeightFieldShapeSettings(); hs.mSampleCount = n; hs.mBlockSize = 2; hs.mBitsPerSample = 8; hs.mScale = this.v3(CELL, 1, CELL); const A = hs.mHeightSamples; A.resize(n * n);
    const heap = new Float32Array(J.HEAPF32.buffer, J.getPointer(A.data()), n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) heap[j * n + i] = H[Math.max(0, GN - 1 - i) * GN + Math.min(j, GN - 1)];
    const r = hs.Create(); if (r.HasError()) throw new Error(r.GetError().c_str()); this.body(r.Get(), -HALF, 0, HALF, new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), P2), FIXED); J.destroy(hs);
  },
  // Trunks, pillars and walls: the same circles the hero walks round
  stand() { const seen = new Set(); for (const k in this.world.solid) for (const s of this.world.solid[k]) { const id = s[0].toFixed(2) + ',' + s[1].toFixed(2); if (seen.has(id)) continue; seen.add(id); const r = Math.round(s[2] * 10) / 10 || 0.1; const b = this.body(this.shape('cyl', r, 3, 0), s[0], groundY(s[0], s[1]) + 2.5, s[1], null, FIXED); if (s[3]) s[3].b = b; } },

  shape(kind, a, b, c) {
    const key = kind + a + ',' + b + ',' + c; if (this.shapes[key]) return this.shapes[key]; const J = this.J, s = kind === 'box' ? new J.BoxShape(this.v3(a, b, c), 0.02) : kind === 'cyl' ? new J.CylinderShape(b, a, 0.02) : new J.CapsuleShape(b, a); s.AddRef(); return this.shapes[key] = s;
  },
  body(shape, x, y, z, q, layer, o = {}) {
    const J = this.J; this.rv.Set(x, y, z); q ? this.q.Set(q.x, q.y, q.z, q.w) : this.q.Set(0, 0, 0, 1);
    const s = new J.BodyCreationSettings(shape, this.rv, this.q, layer === FIXED ? J.EMotionType_Static : layer === WALKER ? J.EMotionType_Kinematic : J.EMotionType_Dynamic, layer);
    s.mFriction = o.friction || 0.7; s.mRestitution = o.bounce || 0.1; s.mAngularDamping = o.spin || 0.2; s.mLinearDamping = 0.05; s.mMaxLinearVelocity = 40; s.mMaxAngularVelocity = 18; if (o.mass) { s.mOverrideMassProperties = J.EOverrideMassProperties_CalculateInertia; s.mMassPropertiesOverride.mMass = o.mass; }
    const b = this.bi.CreateBody(s); J.destroy(s); this.bi.AddBody(b.GetID(), o.awake ? J.EActivation_Activate : J.EActivation_DontActivate); return b;
  },
  drop(b) { const id = b.GetID(); this.bi.RemoveBody(id); this.bi.DestroyBody(id); },

  // ---- Things that stand about the courts
  furnish() {
    const gate = this.world.gate, was = gate && gate.shut; if (gate) gate.shut = false;
    const add = (kind, x, y, z, yaw = 0, roll = 0) => this.props.push({ kind, D: PROP[kind], home: { p: new V3(x, y, z), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, yaw, 0, 'YXZ')) }, p: new V3(x, y, z), q: new THREE.Quaternion(), on: true, s: 0.85 + hash2(this.props.length, 5) * 0.3 });
    for (const a of SITES) {
      const free = t => a.gates.every(g => Math.abs(angDiff(g, t)) > 0.42), spot = (k, r) => { for (let i = 0; i < 40; i++) { const t = hash2(a.i * 40 + k, i + 900) * TAU, x = a.x + Math.sin(t) * r, z = a.z + Math.cos(t) * r, q = { x, z }; if (free(t) && !this.world.confine(q, 2.1) && !taken.some(p => Math.hypot(p[0] - x, p[1] - z) < 3.6)) { taken.push([x, z]); return [x, z, t]; } } return null; }, taken = a.id === 'viradha' ? [[-11, -13], [15, -9], [14, 15]].flatMap(([u, v]) => [-3, 0, 3].map(k => [a.x + u + k, a.z + v])) : [];
      for (let k = 0; k < (a.kind === 'lair' ? 5 : 4); k++) { const s = spot(k, a.R - 2.4); if (!s) continue; for (let i = 0; i < 4; i++) { const t = i * 2.1 + k, x = s[0] + Math.sin(t) * (i ? 0.72 : 0), z = s[1] + Math.cos(t) * (i ? 0.72 : 0); add('jar', x, groundY(x, z) + PROP.jar.h + 0.02, z, t); } }
      if (a.kind !== 'home') for (let k = 0; k < (a.kind === 'lair' ? 4 : 2); k++) { // a low wall, block on block, that a blow can throw down
        const s = spot(k + 10, a.R * (0.62 + 0.1 * (k % 2))); if (!s) continue; const c = Math.cos(s[2]), q = Math.sin(s[2]); for (let row = 0; row < 4; row++) for (let i = 0; i < (row % 2 ? 3 : 4); i++) { const u = (i - (row % 2 ? 1 : 1.5)) * 0.95; const x = s[0] + c * u, z = s[1] - q * u; add('block', x, a.y + 0.27 + row * 0.525, z, s[2]); } }
      if (a.kind !== 'shrine') { const s = spot(30, a.R - 3.2); if (s) for (const [u, v] of [[-0.36, 0], [0, 0], [0.36, 0], [-0.18, 1], [0.18, 1]]) { const c = Math.cos(s[2]), q = Math.sin(s[2]); add('log', s[0] + c * u, a.y + 0.19 + v * 0.31, s[1] - q * u, s[2], P2); } }
    }
    const G3 = { jar: g => { const c = 0xffffff; g.tube(0, -0.05, 0, 0.3, 0.17, 0.62, c, 0, 0, 0, 0, 12); g.tube(0, 0.31, 0, 0.13, 0.3, 0.1, c, 0, 0, 0, 0, 12); g.ring(0, 0.36, 0, 0.14, 0.035, 0xffe0c0, 0, 1); g.ring(0, 0.05, 0, 0.27, 0.02, 0x503020, 0, 1); }, log: g => { g.tube(0, 0, 0, 0.16, 0.17, 1.9, 0xffffff, 0, 0, 0, 0, 8); }, block: g => { const b = new THREE.BoxGeometry(0.92, 0.52, 0.6, 4, 3, 3), P = b.attributes.position, half = [0.46, 0.26, 0.3]; for (let i = 0; i < P.count; i++) { const v = [P.getX(i), P.getY(i), P.getZ(i)], at = v.map(c => Math.round(c * 50)), edge = v.filter((c, k) => Math.abs(c) > half[k] - 0.01).length, k = 1 - (edge - 1) * 0.045 - hash2(at[0] * 91 + at[1], at[2]) * 0.045; P.setXYZ(i, v[0] * k, v[1] * (edge > 1 ? 1 - (edge - 1) * 0.03 : 1), v[2] * k); } b.computeVertexNormals(); g.add(b, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0xffffff); }, shard: g => { g.tube(0, 0, 0, 0.13, 0.15, 0.035, 0xffffff, 0, 0, 0, 0, 5); g.tube(0.07, 0.012, 0.03, 0.07, 0.08, 0.035, 0xd8c0b0, 0, 0.12, 0.5, 0.2, 4); }, drum: g => { g.tube(0, 0, 0, 0.6, 0.62, 0.8, 0xffffff, 0, 0, 0, 0, 14); g.ring(0, 0.38, 0, 0.6, 0.06, 0xe0d8d0, 0, 1); g.ring(0, -0.38, 0, 0.6, 0.06, 0xe0d8d0, 0, 1); }, block2: g => { g.box(0, 0.1, 0, 2.1, 0.34, 1.1, 0xffffff); g.ball(0, -0.2, 0, 0.8, 0.3, 0.6, 0xe0d8d0, 0, 12); }, rubble: g => g.add(new THREE.IcosahedronGeometry(0.27, 0), 0, 0, 0, 0, 0, 0, 1, 0.8, 0.9, 0xffffff) };
    for (const k in PROP) { const g = new Geo(); G3[k](g); const cap = PROP[k].bit ? 110 : this.props.filter(p => p.kind === k).length, m = new THREE.InstancedMesh(g.build(), this.world.stoneM, cap); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; m.setColorAt(0, new THREE.Color(1, 1, 1)); this.scene.add(m); this.draws[k] = m; }
    if (gate) gate.shut = was; this.reset();
  },
  raise(p) { const D = p.D, P = p.home.p; p.b = this.body(this.shape(D.shape, D.shape === 'cyl' ? D.r : D.x, D.shape === 'cyl' ? D.h : D.y, D.z || 0), P.x, P.y, P.z, p.home.q, LOOSE, { mass: { jar: 5, block: 34, log: 24 }[p.kind] }); },
  reset() { // everything mended and stood up again
    this.clear(); for (const p of this.props) { p.p.copy(p.home.p); p.q.copy(p.home.q); if (this.ready) { if (p.on) this.drop(p.b); this.raise(p); } p.on = true; }
  },
  clear() { for (const r of [...this.rags]) this.bury(r); for (const b of this.bits || []) this.drop(b.b); this.bits = []; },

  // ---- Breaking and throwing
  bit(kind, p, v, tint) { // a broken piece, gone after a while
    if (!this.ready) return; const D = PROP[kind]; if (this.bits.length >= 100) this.drop(this.bits.shift().b); const s = D.one ? 1 : kind === 'rubble' ? 0.7 + fxr() * 0.9 : 0.8 + fxr() * 0.7, b = this.body(this.shape(D.shape, D.r || D.x, D.h || D.y, D.z || 0), p.x, p.y, p.z, new THREE.Quaternion().setFromEuler(new THREE.Euler(fxr() * 6, fxr() * 6, 0)), LOOSE, { mass: D.mass || (kind === 'rubble' ? 14 : 1.5), awake: true, bounce: 0.25 });
    b.SetLinearVelocity(this.v3(v.x, v.y, v.z)); b.SetAngularVelocity(this.v3((fxr() - 0.5) * 24, (fxr() - 0.5) * 24, (fxr() - 0.5) * 24)); this.bits.push({ kind, D, b, p: p.clone(), q: new THREE.Quaternion(), t: tune.debris_time * (0.8 + fxr() * 0.4), s, tint: tint || D.tint });
  },
  shatter(p, dx, dz, k) { if (!p.on) return; p.on = false; this.drop(p.b); const v = new V3(); for (let i = 0; i < p.D.n; i++) { const a = i / p.D.n * TAU; v.set(Math.sin(a) * 2.2 + dx * k * 0.5, 2 + fxr() * 3, Math.cos(a) * 2.2 + dz * k * 0.5); this.bit(p.D.bits, _p.set(p.p.x + Math.sin(a) * 0.18, p.p.y + (fxr() - 0.4) * 0.4, p.p.z + Math.cos(a) * 0.18), v, p.D.tint); } G.fx.smoke(p.p, 0xb08a60, 4, 1.2, 0.8, 0.7, 0.4); if ((this.chime || 0) < G.time) { this.chime = G.time + 0.05; sfx.play('crack'); } },
  // A blow at a point: throws what is loose within r, breaks what is brittle. arc narrows it to a blade's sweep
  push(at, r, k, up = 0.5, yaw = 0, arc = 9) {
    if (!this.ready) return; const hit = (o, p, m) => { const dx = p.x - at.x, dz = p.z - at.z, d = Math.hypot(dx, p.y - at.y, dz); if (d > r + 0.4) return; const l = Math.hypot(dx, dz) || 1; if (arc < 6 && d > 0.6 && Math.abs(angDiff(yaw, Math.atan2(dx, dz))) > arc / 2) return; const f = k * m * (1 - 0.55 * Math.min(1, d / r)); if (o.D && o.D.breaks && f > o.D.breaks) return this.shatter(o, dx / l, dz / l, f); this.kick(o.b, dx / l * f, f * up + 0.4, dz / l * f, f); };
    for (const p of this.props) if (p.on && Math.abs(p.p.x - at.x) < r + 1 && Math.abs(p.p.z - at.z) < r + 1) hit(p, p.p, p.kind === 'jar' ? 1 : 0.62); for (const b of this.bits) if (b.t > 0) hit(b, b.p, 0.8); for (const g of this.rags) for (const l of g.L) hit(l, l.p, 0.55);
  },
  kick(b, x, y, z, spin) { this.bi.ActivateBody(b.GetID()); this.w.Set(x, y, z); this.bi.AddLinearVelocity(b.GetID(), this.w); this.w.Set((fxr() - 0.5) * spin, (fxr() - 0.5) * spin, (fxr() - 0.5) * spin); b.SetAngularVelocityClamped(this.w); },
  swirl(c, r, dt) { // the storm takes hold of whatever is loose
    if (!this.ready) return; const pull = (b, p, m) => { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz); if (d > r) return; const l = d || 1, k = m * dt; this.bi.ActivateBody(b.GetID()); this.w.Set((-dz / l * 34 - dx / l * 22) * k, (p.y - c.y < 4 ? 40 : 12) * k, (dx / l * 34 - dz / l * 22) * k); this.bi.AddLinearVelocity(b.GetID(), this.w); };
    for (const p of this.props) if (p.on && Math.abs(p.p.x - c.x) < r && Math.abs(p.p.z - c.z) < r) pull(p.b, p.p, p.kind === 'block' ? 0.72 : 1); for (const b of this.bits) pull(b.b, b.p, 1.1); for (const g of this.rags) for (const l of g.L) pull(l.b, l.p, 0.85);
  },
  arrow(a, b, full) { if (!this.ready) return false; _aq.subVectors(b, a); const L = _aq.length() || 1; _aq.divideScalar(L); for (const p of this.props) { if (!p.on || Math.abs(p.p.x - a.x) > L + 1 || Math.abs(p.p.z - a.z) > L + 1) continue; const t = clamp(_p3.subVectors(p.p, a).dot(_aq), 0, L); if (_p3.copy(a).addScaledVector(_aq, t).distanceTo(p.p) > 0.4) continue; if (p.D.breaks) this.shatter(p, _aq.x, _aq.z, 5); else this.kick(p.b, _aq.x * (full ? 3.5 : 1.2), full ? 1.2 : 0.4, _aq.z * (full ? 3.5 : 1.2), full ? 4 : 1); return !p.D.breaks; } return false; },

  // ---- The fallen: eleven limbs on Jolt's joints, begun from the very pose the blow found them in
  fall(e, dir, k) {
    if (!this.ready) return false; const J = this.J, fig = e.fig, M = fig.M, S = M.scale, big = clamp(e.r / 0.45, 1, 1.9), Y = new V3(0, 1, 0), L = []; fig.group.updateMatrixWorld(true); while (this.rags.length >= 9) this.bury(this.rags[0]);
    const rest = (a, b) => typeof b === 'number' ? new V3(0, b, 0) : new V3(M.rest[B[b]][0] - M.rest[B[a]][0], M.rest[B[b]][1] - M.rest[B[a]][1], M.rest[B[b]][2] - M.rest[B[a]][2]);
    for (const [name, a, b, par, th, sw] of LIMB) {
      const bone = B[a], p = fig.bones[bone].getWorldPosition(new V3()), bq = fig.bones[bone].getWorldQuaternion(new THREE.Quaternion()), way = rest(a, b), len = way.length() * S, dn = way.normalize(), q = bq.clone().multiply(new THREE.Quaternion().setFromUnitVectors(Y, dn)), r = Math.min(th * S * big, len * 0.6), mid = p.clone().addScaledVector(dn.clone().applyQuaternion(bq), len / 2); mid.y = Math.max(mid.y, groundY(mid.x, mid.z) + r + 0.02);
      const s = this.shape('cap', +r.toFixed(3), +Math.max(0.02, len / 2 - r * 0.6).toFixed(3), 0), o = this.body(s, mid.x, mid.y, mid.z, q, CORPSE, { mass: [14, 16, 6, 3, 2, 3, 2, 8, 5, 8, 5][L.length], awake: true, friction: 0.9, spin: 0.9 });
      const f = name === 'chest' || name === 'head' ? 1.15 : name === 'hips' ? 0.95 : 0.7; o.SetLinearVelocity(this.v3(e.vel.x * 0.3 + dir.x * k * f, 2.2 + k * 0.32 * f + Math.max(0, e.vy) * 0.4, e.vel.z * 0.3 + dir.z * k * f)); o.SetAngularVelocity(this.v3(dir.z * k * 0.45, (fxr() - 0.5) * 4, -dir.x * k * 0.45));
      L.push({ b: o, bone, p: mid, off: q.clone().invert().multiply(bq), way: dn, len, j: p, bq, sw, par, live: new THREE.Quaternion() });
    }
    const js = []; for (const l of L) { if (l.par < 0) continue; const P = L[l.par], pq = P.bq, X = new V3(1, 0, 0).applyQuaternion(l.bq); let c;
      const V = v => new J.Vec3(v.x, v.y, v.z), at = new J.RVec3(l.j.x, l.j.y, l.j.z), T = [at];
      if (Math.abs(l.sw) === 1) { // elbow or knee: one way only
        const n2 = new V3(0, 0, 1).applyQuaternion(l.bq), n1 = new V3(0, 0, 1).applyQuaternion(pq); n1.addScaledVector(X, -n1.dot(X)); if (n1.lengthSq() < 0.01) n1.copy(n2); n1.normalize(); c = new J.HingeConstraintSettings(); const a = V(X), b = V(n1), d = V(n2); T.push(a, b, d); c.mSpace = J.EConstraintSpace_WorldSpace; c.mPoint1 = c.mPoint2 = at; c.mHingeAxis1 = c.mHingeAxis2 = a; c.mNormalAxis1 = b; c.mNormalAxis2 = d; c.mLimitsMin = l.sw > 0 ? -0.05 : -2.3; c.mLimitsMax = l.sw > 0 ? 2.3 : 0.05; c.mMaxFrictionTorque = 1.5;
      } else { const t2 = l.way.clone().applyQuaternion(l.bq), t1 = l.way.clone().applyQuaternion(pq), side = (t, q) => { const s = new V3(1, 0, 0).applyQuaternion(q); return s.addScaledVector(t, -s.dot(t)).normalize(); }; c = new J.SwingTwistConstraintSettings(); const a = V(t1), b = V(side(t1, pq)), d = V(t2), f = V(side(t2, l.bq)); T.push(a, b, d, f); c.mSpace = J.EConstraintSpace_WorldSpace; c.mPosition1 = c.mPosition2 = at; c.mTwistAxis1 = a; c.mPlaneAxis1 = b; c.mTwistAxis2 = d; c.mPlaneAxis2 = f; c.mNormalHalfConeAngle = c.mPlaneHalfConeAngle = l.sw; c.mTwistMinAngle = -0.5; c.mTwistMaxAngle = 0.5; c.mMaxFrictionTorque = 3; }
      const con = c.Create(P.b, l.b); this.sys.AddConstraint(con); js.push(con); J.destroy(c); T.forEach(x => J.destroy(x)); }
    if (e.trail) e.trail.o.visible = false; if (e.mk) G.fx.kill(e.mk); fig.pivot.rotation.set(0, 0, 0); this.rags.push({ e, L, js, t: 0, col: COL.agni }); return true;
  },
  bury(r) { const i = this.rags.indexOf(r); if (i < 0) return; this.rags.splice(i, 1); for (const c of r.js) this.sys.RemoveConstraint(c); for (const l of r.L) this.drop(l.b); r.e.dispose(); },
  read(b, p, q) { const a = b.GetPosition(); p.set(a.GetX(), a.GetY(), a.GetZ()); const c = b.GetRotation(); q.set(c.GetX(), c.GetY(), c.GetZ(), c.GetW()); },
  wear(r, dt) { // the skeleton follows its limbs, then burns away
    const f = r.e.fig, u = f.u, up = f.mesh, Q = new THREE.Quaternion(); r.t += dt; for (const l of r.L) { this.read(l.b, l.p, l.live); }
    const h = r.L[0], hq = h.live.clone().multiply(h.off), hip = _p.copy(h.p).addScaledVector(_p2.copy(h.way).applyQuaternion(hq), -h.len / 2); f.group.position.copy(hip); f.group.updateMatrixWorld(true);
    r.L.forEach(l => { const b = f.bones[l.bone]; const want = l.live.clone().multiply(l.off); if (l.bone === 0) b.position.copy(up.worldToLocal(_p2.copy(hip))); b.parent.getWorldQuaternion(Q); b.quaternion.copy(Q.invert().multiply(want)); b.updateMatrixWorld(true); });
    u.uFlash.value.multiplyScalar(1 - damp(15, dt)); const a = tune.body_time, q = smooth(a, a + 1.3, r.t); u.uDis.value = Math.max(q, 0.001); if (q > 0 && fxr() < dt * 40) { const l = r.L[Math.floor(fxr() * r.L.length)]; G.fx.embers(l.p, r.col, 2, 0.25, 2.5); } if (q >= 1) this.bury(r);
  },

  // ---- One step, in the same slowed time as the fight
  step(dt, g) {
    if (!this.ready || dt <= 0) return; const live = [g.hero, ...g.foes.filter(e => !e.dead && e.st !== 'spawn')]; this.q.Set(0, 0, 0, 1);
    for (let i = 0; i < 14; i++) { const o = live[i]; let w = this.walkers[i]; if (!w) { if (!o) continue; w = this.walkers[i] = { b: this.body(this.shape('cap', 0.42, 0.5, 0), 0, -500, 0, null, WALKER, { awake: true }), p: new V3(0, -500, 0) }; } const x = o ? o.pos.x : i * 3, y = o ? o.pos.y + (o.y || 0) + 0.94 : -500, z = o ? o.pos.z : 0; this.rv.Set(x, y, z); this.q.Set(0, 0, 0, 1); if (w.o !== o || w.p.distanceTo(_p.set(x, y, z)) > 14 * dt) this.bi.SetPosition(w.b.GetID(), this.rv, this.J.EActivation_Activate), w.b.SetLinearVelocity(this.v3(0, 0, 0)); else w.b.MoveKinematic(this.rv, this.q, dt); w.o = o; w.p.set(x, y, z); }
    this.jolt.Step(dt, 1); for (const p of this.props) if (p.on && p.b.IsActive()) this.read(p.b, p.p, p.q); for (const b of this.bits) { b.t -= dt; if (b.b.IsActive()) this.read(b.b, b.p, b.q); } if (this.bits.length && this.bits.some(b => b.t <= 0)) this.bits = this.bits.filter(b => b.t > 0 || (this.drop(b.b), false)); for (const r of [...this.rags]) this.wear(r, dt);
  },
  draw(c) { // only what is near enough to see
    const n = {}, M = this.M || (this.M = new THREE.Matrix4()), S = this.S || (this.S = new V3()), C = this.C || (this.C = new THREE.Color()); for (const k in this.draws) n[k] = 0;
    const put = (o, s, tint, dark) => { const m = this.draws[o.kind], i = n[o.kind]; if (i >= m.instanceMatrix.count) return; n[o.kind]++; m.setMatrixAt(i, M.compose(o.p, o.q, S.setScalar(s))); m.setColorAt(i, C.set(tint).multiplyScalar(dark)); };
    for (const p of this.props) if (p.on && (p.p.x - c.x) ** 2 + (p.p.z - c.z) ** 2 < 4900) put(p, 1, p.D.tint, p.s); for (const b of this.bits) put(b, b.s * Math.min(1, b.t * 2), b.tint, 0.9);
    for (const k in this.draws) { const m = this.draws[k]; m.count = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
  },
};
