// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-31
// Rama on the move: a real person's recorded steps (assets/motion.js) for the body, and feet that stay where they
// land. Below a stroll there is no cycle at all: each foot stands until he has left it behind, then takes a step.
const { ramaLoco, ramaStride } = (() => {
const MO = window.MOTION, NG = MO.gait.length, CH = 30, LEGB = MO.legs.map(n => B[n]), BODYB = MO.body.map(n => B[n]);
const LEGT = [['thighR', 'shinR', 'footR', -1, 0], ['thighL', 'shinL', 'footL', 1, 0.5]].map(a => ({ t: B[a[0]], k: B[a[1]], f: B[a[2]], sg: a[3], off: a[4] }));
const PACE = [[0, 0.95], ...MO.gait.map(g => [g.v, g.v * g.T]), [6.4, 3.75], [9.6, 4.9], [13, 6], [22, 8]];
/** Metres covered by two of Rama's steps at v metres a second: recorded up to his run, carried on past it. */
const ramaStride = v => { let i = 0; while (i < PACE.length - 2 && PACE[i + 1][0] < v) i++; const a = PACE[i], b = PACE[i + 1]; return lerp(a[1], b[1], clamp((v - a[0]) / (b[0] - a[0]), 0, 1)); };
const mixG = { i: 0, k: 0 }, bodyV = new Float32Array(CH), airV = new Float32Array(45), landV = new Float32Array(28);
const mixAt = v => { let i = 0; while (i < NG - 2 && MO.gait[i + 1].v < v) i++; mixG.i = i; mixG.k = clamp((v - MO.gait[i].v) / (MO.gait[i + 1].v - MO.gait[i].v), 0, 1); };
const dutyAt = v => { mixAt(v); const a = MO.gait[mixG.i], b = MO.gait[mixG.i + 1]; return lerp(a.duty, b.duty, mixG.k) - 0.065 * smooth(4.1, 9.6, v) - 0.03 * smooth(9.6, 14, v); };
function row(A, u, out, n, loop) { const N = A.length, x = loop ? (u % 1 + 1) % 1 * N : clamp(u, 0, 1) * (N - 1), i = Math.min(Math.floor(x), N - 1), a = A[i], b = A[loop ? (i + 1) % N : Math.min(i + 1, N - 1)], k = x - i; for (let c = 0; c < n; c++) out[c] = a[c] + (b[c] - a[c]) * k; return out; }
const _r0 = new Float32Array(CH), _r1 = new Float32Array(CH);
function gaitBody(u) { row(MO.gait[mixG.i].b, u, _r0, CH, true); row(MO.gait[mixG.i + 1].b, u, _r1, CH, true); for (let c = 0; c < CH; c++) bodyV[c] = lerp(_r0[c], _r1[c], mixG.k); return bodyV; }
const line1 = (A, w) => { const x = clamp(w, 0, 1) * (A.length - 1), i = Math.min(Math.floor(x), A.length - 2); return A[i] + (A[i + 1] - A[i]) * (x - i); };
const curve = (key, w) => lerp(line1(MO.gait[mixG.i][key], w), line1(MO.gait[mixG.i + 1][key], w), mixG.k);
const _s0 = [0, 0, 0], _s1 = [0, 0, 0], _sw = [0, 0, 0];
const swingR = w => { row(MO.gait[mixG.i].sw, w, _s0, 3); row(MO.gait[mixG.i + 1].sw, w, _s1, 3); for (let c = 0; c < 3; c++) _sw[c] = lerp(_s0[c], _s1[c], mixG.k); return _sw; };

/** The pose of everything above the hips, and of the legs while he is off the ground. */
function ramaLoco(f, T) {
  const L = f.loco, W = f.way, R = f.M.rest, v = W.v, p = f.phase, br = Math.sin(f.t * 1.9), g = L.guard || 0, o = NB * 3, leg = R[B.thighR][1] - R[B.footR][1];
  const A = smooth(0.4, 1.3, v), I = 1 - A, over = smooth(4.1, 9.6, W.gv), run = smooth(1.9, 4, W.gv), own = W.clip === null; mixAt(W.gv);
  const b = gaitBody(p / TAU + (W.dir < 0 ? 0.5 : 0)), back = W.dir < 0 ? 0.45 : 1, sway = Math.sin(f.t * 0.55), S = W.stopK, N = W.landK;
  // standing: weight on one leg, then slowly the other
  const lean = (W.push + W.start) * W.dir + 0.09 * over; let sum = 0, turn = 0;
  const add = (i, c) => N * landV[i * 3 + c] + S * (W.stopV ? W.stopV[i * 3 + c] : 0);
  const put = (i, x, y, z) => set(T, MO.body[i], x + add(i, 0), y + add(i, 1), z + add(i, 2));
  const amp = 1 + 0.25 * over, hy = (own ? W.turn : W.clip) + b[1] * A * amp * back * W.dir + I * 0.12;
  put(0, b[0] * A * back + lean * 0.3, hy, b[2] * A * back + W.roll * 0.35 + sway * 0.022 * I); sum += T[0];
  put(1, lerp(0.02 + br * 0.012, b[3] * back, A) + lean * 0.4, (own ? -W.turn * 0.45 : 0) + b[4] * A * amp * back - I * 0.06, b[5] * A * back + W.roll * 0.35 - sway * 0.016 * I); sum += T[3];
  put(2, lerp(0.02 + br * 0.02, b[6] * back, A) + lean * 0.3, (own ? -W.turn * 0.55 : 0) + b[7] * A * amp * back - I * 0.06, b[8] * A * back + W.roll * 0.3 - sway * 0.012 * I); sum += T[6]; turn = T[1] + T[4] + T[7] - (own ? 0 : W.clip);
  // the eyes stay level and ahead, as a runner's do
  put(3, -sum * 0.42 * A - I * (sum - 0.08) * 0.4, -turn * 0.35 * A, -(T[2] + T[5] + T[8]) * 0.4); put(4, -sum * 0.46 * A - I * (sum - 0.08) * 0.5 + b[12] * 0.3 * A, -turn * 0.5 * A + Math.sin(f.t * 0.43) * 0.06 * I * (1 - g), -(T[2] + T[5] + T[8]) * 0.45);
  // arms: the recorded swing, a little fuller at a sprint; the hand with the blade swings less and wider, clear of his hip
  const arm = (i, sg, m) => { const j = i * 3, mx = 0.12 + 0.3 * run, x = mx + (b[j] - mx) * m * (1 + 0.35 * over);
    put(i, lerp(-0.06 - g * (sg < 0 ? 0.35 : 0.55), (x - lean * 0.6) * back + 0.0, A), b[j + 1] * A * (sg < 0 ? 0.2 : 0.85), lerp(sg * (0.15 + g * 0.12), b[j + 2] + sg * (sg < 0 ? 0.09 : 0.05), A));
    put(i + 1, lerp(-0.26 - g * (sg < 0 ? 0.45 : 0.75), b[j + 3] * (sg < 0 ? 0.88 : 1), A), b[j + 4] * A * (sg < 0 ? 0.15 : 0.8), b[j + 5] * A * (sg < 0 ? 0.1 : 0.85)); };
  arm(5, -1, 0.8); arm(7, 1, 1); set(T, 'handR', lerp(0.35 + g * 0.1 * I, Math.min(1.35, 0.5 - (T[B.armR * 3] + T[B.foreR * 3] + sum * 0.5) * 0.8), run), 0, 0); // the wrist keeps the blade level while the arm works
  T[o] = b[27] * leg * A + sway * 0.016 * I; T[o + 1] = b[28] * leg * A - leg * I * (0.014 + 0.035 * g) + br * 0.003 * I - W.dip + leg * (N * landV[27] + S * (W.stopV ? W.stopV[27] : 0)); T[o + 2] = b[29] * leg * A * W.dir;
  set(T, 'hair', 0.08 + run * 0.34 + over * 0.14 + b[28] * 1.6 * A + clamp(-L.vy * 0.05, -0.15, 0.5), -b[1] * A, 0); set(T, 'flap', lerp(-0.05, clamp(W.knee * 0.62, -0.8, 0), 1 - smooth(0, 1, W.off)) + clamp(L.vy * 0.05, -0.9, 0.3), 0, 0);
  for (const G of LEGT) { T[G.t * 3] = -0.16 - g * 0.1; T[G.t * 3 + 1] = 0; T[G.t * 3 + 2] = G.sg * 0.06; T[G.k * 3] = 0.3 + g * 0.2; T[G.f * 3] = -0.14 - g * 0.1; }
  if (L.air) { // rising, over the top, reaching for the ground: a standing jump and a running leap, mixed by how fast he left
    const u = 0.5 - 0.5 * clamp(L.vy / tune.jump_speed, -1, 1), k = W.leap; row(MO.jump, u, _j0, 45); row(MO.leap, u, _j1, 45); for (let c = 0; c < 45; c++) airV[c] = lerp(_j0[c], _j1[c], c > 14 && c < 27 ? k * 0.35 : k);
    const tuck = f.tumble ? Math.sin(f.tumble / 2) : 0; T[o] = 0; T[o + 1] = 0; T[o + 2] = 0;
    for (let i = 0; i < 15; i++) { let s = i, m = 1; if (W.lead < 0) { m = -1; if (i > 4) s = i < 9 ? (i < 7 ? i + 2 : i - 2) : i < 12 ? i + 3 : i - 3; } const q = (i < 9 ? BODYB[i] : LEGB[i - 9]) * 3; T[q] = airV[s * 3]; T[q + 1] = airV[s * 3 + 1] * m; T[q + 2] = airV[s * 3 + 2] * m; }
    for (const [i, sg] of [[B.armR, -1], [B.armL, 1]]) { const e = Math.sin(u * Math.PI); T[i * 3] = T[i * 3] * 0.9 - e * 0.12; T[i * 3 + 2] += sg * (0.1 + 0.24 * e); }
    if (tuck > 0) for (const G of LEGT) { T[G.t * 3] = lerp(T[G.t * 3], -1.75, tuck); T[G.k * 3] = lerp(T[G.k * 3], 2.05, tuck); T[B.chest * 3] = lerp(T[B.chest * 3], 0.5, tuck); }
    const x = T[0] + T[3] + T[6]; T[B.neck * 3] = -x * 0.35 + tuck * 0.4; T[B.neck * 3 + 1] = 0; T[B.neck * 3 + 2] = 0; T[B.head * 3] = -x * 0.4 + tuck * 0.3; T[B.head * 3 + 1] = 0; T[B.head * 3 + 2] = 0; }
}
const _j0 = new Float32Array(45), _j1 = new Float32Array(45), _m = new THREE.Matrix4(), _f = new V3(), _ax = new V3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _eu = new THREE.Euler();
const newFoot = () => ({ x: 0, z: 0, yaw: 0, pitch: 0, y: 0, sw: null, down: true });

/** Once per step, before the pose: how he is moving, and where each foot stands or is going. */
ramaLoco.prep = (f, dt, clip) => {
  const L = f.loco, W = f.way || (f.way = { a: 0, dir: 1, backT: 0, turn: 0, push: 0, clip: null, v: 0, gv: 0, vx: 0, vz: 0, peak: 0, start: 0, startT: 9, startA: 0, stopK: 0, stopT: 9, stopA: 0, stopV: null, stopB: new Float32Array(28), landK: 0, landT: 9, landA: 0, roll: 0, dip: 0, knee: 0, on: 0, off: 0, leap: 0, lead: 1, gait: false, air: false, F: [newFoot(), newFoot()], px: 0, pz: 0, live: false, w0: 0, vy: 0, still: 0 }), P = f.group.position, sc = f.scale, R = f.M.rest;
  W.clip = clip && clip.tracks.some(t => t.o === 0) ? -0.35 : null; const v = L.speed * tune.run_speed, yaw = f.group.rotation.y, leg = (R[B.thighR][1] - R[B.footR][1]) * sc, toe = leg * 0.17;
  const far = Math.hypot(P.x - W.px, P.z - W.pz) > 1.5; if (dt > 0 && !far) { const k = damp(40, dt); W.vx += ((P.x - W.px) / dt - W.vx) * k; W.vz += ((P.z - W.pz) / dt - W.vz) * k; } W.px = P.x; W.pz = P.z;
  const a0 = v - W.v; W.v = v; W.gv = W.gait ? W.gv + (v - W.gv) * damp(v > W.gv ? 16 : 5, dt) : v; // which gait he is in changes more slowly than his speed does if (dt > 0) W.peak = Math.max(v, W.peak - dt * 14);
  if (v > 0.3) { let a = Math.atan2(L.side, L.fwd); W.backT = Math.abs(a) > (W.dir > 0 ? 1.95 : 1.45) ? (W.backT || 0) + dt : 0; const d = W.backT > (W.dir > 0 ? 0.1 : 0) ? -1 : 1; if (d !== W.dir) { W.dir = d; W.a += W.a > 0 ? -Math.PI : Math.PI; } if (d < 0) a -= Math.sign(a) * Math.PI; W.a += (a - W.a) * damp(16, dt); } else W.a -= W.a * damp(8, dt);
  W.turn = clamp(W.a, -0.85, 0.85) * smooth(0.1, 1.9, v);
  if (dt > 0) { W.push += (clamp(a0 / dt * 0.0035, -0.1, 0.1) - W.push) * damp(9, dt); // he leans into a bend by how hard it pulls, as the runner in the recording does
    const h = Math.atan2(W.vx, W.vz), w = v > 2 && W.hd !== undefined ? angDiff(W.hd, h) / dt : 0; W.hd = h; W.roll += (clamp(-w * v * 0.0075, -0.3, 0.3) - W.roll) * damp(7, dt); }
  // the first strides of a run, the end of one, and a landing
  W.startT += dt; W.stopT += dt; W.landT += dt; W.start = W.startT < 0.9 && v > 1 ? W.startA * line1(MO.start.k, W.startT / 0.9) * smooth(0, 0.08, W.startT) : W.start * (1 - damp(12, dt));
  if (!L.air && W.gait && v < 0.8) { if (W.peak > 3 && L.free) { W.stopT = 0; W.stopA = clamp(W.peak / 5, 0.6, 1.5); } }
  W.stopK += ((W.stopT < 0.7 && v < 1 && !L.air ? W.stopA : 0) - W.stopK) * damp(22, dt); W.stopV = W.stopK > 0.01 ? row(MO.stop.k, W.stopT / 0.7, W.stopB, 28) : null;
  if (L.air && !W.air) { W.leap = lerp(0.42, 1, smooth(1.5, 5, Math.hypot(W.vx, W.vz))); const u = f.phase / TAU % 1; W.lead = u < 0.25 || u > 0.75 ? 1 : -1; W.landT = 9; } // the leg behind him pushes, the other goes ahead
  if (!L.air && W.air) { W.landT = 0; W.landA = clamp(-W.vy / 9, 0.3, 1.5) * (v > 2 ? 0.55 : 1.1); } W.vy = L.vy; W.landK += ((W.landT < MO.land.len ? W.landA : 0) - W.landK) * damp(40, dt); row(MO.land.k, W.landT / MO.land.len, landV, 28);
  // do the legs belong to the ground, or to a clip, a somersault, the air?
  const lunge = clip && (clip === CLIPS.slash3 || clip === CLIPS.agni), legs = clip && !lunge && clip.tracks.some(t => t.o === B.thighR * 3), hold = !L.air && !legs && !f.tumble && !f.spin && !far; W.off += ((hold ? 0 : 1) - W.off) * damp(hold ? W.landT < 0.2 ? 42 : 22 : 30, dt); if (!hold && W.off > 0.97) W.off = 1; if (hold && W.off < 0.02) W.off = 0;
  if (!hold && W.live && W.off < 1) { for (const G of LEGT) for (const b of [G.t, G.k, G.f]) { const r = f.bones[b].rotation; f.cur[b * 3] = r.x; f.cur[b * 3 + 1] = r.y; f.cur[b * 3 + 2] = r.z; } W.off = 1; } // the pose they leave the ground in is where the next one starts
  const F = W.F, cy = Math.cos(yaw), sy = Math.sin(yaw), g = L.guard || 0;
  if (!hold || !W.live) { W.on = 0; W.live = hold; W.gait = false; if (hold) for (let i = 0; i < 2; i++) { const q = f.bones[LEGT[i].f].getWorldPosition(_f), s = F[i]; s.x = q.x; s.z = q.z; s.y = clamp(q.y - P.y - (R[B.footR][1] + f.lift) * sc, 0, 0.5); s.yaw = yaw; s.pitch = 0; s.sw = { w: 0.35, len: 0.2, x: s.x, z: s.z, y: s.y, yaw, pitch: 0, land: true }; } else { W.air = !!L.air; return; } }
  W.air = !!L.air; const ta = yaw + W.a + (W.dir < 0 ? Math.PI : 0), fx = Math.sin(ta), fz = Math.cos(ta), oa = yaw + W.turn, ox = Math.cos(oa), oz = -Math.sin(oa), slope = standY(P.x, P.z);
  const lay = (s, i) => { let b = P.y; if (f.stand) b += clamp(standY(s.x + Math.sin(s.yaw) * toe, s.z + Math.cos(s.yaw) * toe) - slope, -0.22, 0.22); s.gy = b; };
  const going = W.gait ? v > 0.55 : v > 0.8;
  if (going) {
    const gv = W.gv, D = ramaStride(gv), duty = dutyAt(gv), tr = duty * D, front = tr * (lerp(0.47, 0.38, smooth(1.9, 4, gv)) + 0.09 * smooth(4.1, 9, gv)), wide = i => (R[LEGT[i].t][0] * 0.62 + LEGT[i].sg * 0.012) * sc, along = s => (s.x - P.x) * fx + (s.z - P.z) * fz;
    if (!W.gait) { // the foot behind goes first; the one that bears him is already part of the way through its stand
      W.gait = true; if (W.peak < 3.2 || v < W.peak) { W.startT = 0; W.startA = clamp(v / 4, 0.25, 1.25) * (W.dir < 0 ? 0 : 1); } const bear = W.landT < 0.05 ? (W.lead > 0 ? 0 : 1)   : Math.abs(F[0].y - F[1].y) > 0.12 ? (F[0].y < F[1].y ? 0 : 1) : along(F[0]) > along(F[1]) ? 0 : 1, u = clamp((front - along(F[bear])) / D, 0, duty * 0.6); f.phase = f.phase0 = TAU * (100 + u - LEGT[bear].off); for (const s of F) s.sw = null, s.down = false; }
    for (let i = 0; i < 2; i++) { const s = F[i], u = (f.phase / TAU + LEGT[i].off) % 1;
      if (u < duty) { const w = u / duty; if (!s.down) { s.down = true; s.bx = s.x; s.bz = s.z; s.hy = s.y; s.hp = s.pitch; s.hw = w; } mixAt(gv); let pi = curve('pS', w) * lerp(1, 0.9, smooth(4, 9, gv)); if (W.dir < 0) pi *= -0.3; const e = smooth(s.hw, s.hw + 0.16, w); pi = lerp(s.hp, pi, e); // it stands where it fell and rolls over the ball
        const up = Math.max(pi, 0); s.x = s.bx + Math.sin(s.yaw) * toe * (1 - Math.cos(up)); s.z = s.bz + Math.cos(s.yaw) * toe * (1 - Math.cos(up)); s.y = s.hy * (1 - e) + toe * Math.sin(up); s.pitch = pi; }
      else { const w = (u - duty) / (1 - duty); mixAt(gv); const q = swingR(w), z0 = MO.gait[mixG.i].sw[0][2] * (1 - mixG.k) + MO.gait[mixG.i + 1].sw[0][2] * mixG.k, z1 = MO.gait[mixG.i].sw[23][2] * (1 - mixG.k) + MO.gait[mixG.i + 1].sw[23][2] * mixG.k, fast = 0.55 * smooth(3.6, 6.4, gv) + 0.45 * smooth(6.4, 10, gv), lf = Math.sin(Math.PI * Math.min(1, w * 1.05)), drive = fast * smooth(0.25, 0.68, w) * (1 - smooth(0.7, 1, w));
        const z = front - tr + (q[2] - z0) * tr / (z1 - z0) * lerp(1, 0.96, lf) + drive * leg * 0.2, wd = wide(i), rx = wd * ox + z * fx, rz = wd * oz + z * fz, base = line1([MO.gait[mixG.i].sw[23][1], MO.gait[mixG.i + 1].sw[23][1]], mixG.k); let y = Math.max(0, q[1] - base * w) * leg * (1 + 0.22 * fast * lf) + drive * leg * 0.27; if (W.dir < 0) y *= 0.55; let pi = curve('pW', w); if (W.dir < 0) pi *= 0.15;
        if (s.down || s.ox === undefined) { s.down = false; s.w0 = w; s.ox = s.x - P.x - rx; s.oz = s.z - P.z - rz; s.oy = s.y - y; s.op = s.pitch - pi; } const e = 1 - smooth(s.w0, Math.min(0.97, s.w0 + 0.75), w); s.x = P.x + rx + s.ox * e; s.z = P.z + rz + s.oz * e; s.y = Math.max(0, y + s.oy * e); s.pitch = pi + s.op * e; s.yaw += angDiff(s.yaw, yaw + W.turn + LEGT[i].sg * 0.08) * damp(16, dt); }
      s.sw = null; lay(s, i); }
  } else { // standing, or shoved a step or two: he only moves a foot that is out of place, one at a time
    if (W.gait) { W.gait = false; f.phase0 = f.phase; for (const s of F) if (!s.down) { s.sw = { w: 0, len: 0.2, x: s.x, z: s.z, y: s.y, yaw: s.yaw, pitch: s.pitch, land: true }; } for (const s of F) s.down = true, s.ox = undefined; }
    const sp = Math.hypot(W.vx, W.vz); W.still = sp < 0.3 ? W.still + dt : 0; let worst = -1, far2 = 0; const home = (i, lead) => { const G = LEGT[i], hx = R[G.t][0] * sc * 0.86 + G.sg * leg * (0.045 + 0.05 * g), hz = leg * (G.sg > 0 ? 0.06 + 0.13 * g + (lunge ? 0.3 : 0) : -0.05 - 0.13 * g - (lunge ? 0.26 : 0)), l = Math.min(lead, 0.12); _f.set(P.x + hx * cy + hz * sy + W.vx * l, 0, P.z - hx * sy + hz * cy + W.vz * l); return _f; };
    for (let i = 0; i < 2; i++) { const s = F[i]; if (s.sw) continue; const h = home(i, 0), e = Math.hypot(h.x - s.x, h.z - s.z) + Math.abs(angDiff(s.yaw, yaw + LEGT[i].sg * 0.14)) * 0.2, lim = W.still > 0.5 ? 0.07 : 0.17; if (e > lim && e > far2) { far2 = e; worst = i; } }
    if (worst >= 0 && (!F[1 - worst].sw || far2 > 0.55)) { const s = F[worst]; s.sw = { w: 0, len: lerp(0.34, 0.17, smooth(0.1, 0.7, far2 + sp * 0.06)), x: s.x, z: s.z, y: s.y, yaw: s.yaw, pitch: s.pitch, d: far2 }; }
    for (let i = 0; i < 2; i++) { const s = F[i], q = s.sw; if (q) { q.w = Math.min(1, q.w + dt / q.len); const h = home(i, q.len * (1 - q.w)), k = smooth(0.14, 0.9, q.w), hop = Math.sin(Math.PI * q.w) ** 0.6; s.x = lerp(q.x, h.x, k); s.z = lerp(q.z, h.z, k); s.yaw = q.yaw + angDiff(q.yaw, yaw + LEGT[i].sg * 0.14) * k; s.y = q.y * (1 - smooth(0, 0.9, q.w)) + (q.land ? 0 : hop * leg * clamp(0.05 + 0.16 * (q.d || 0), 0.05, 0.16)); s.pitch = lerp(q.pitch, 0, smooth(0.3, 1, q.w)) + (q.land ? 0 : Math.sin(Math.PI * Math.min(1, q.w * 1.5)) * clamp((q.d || 0) * 1.1, 0.12, 0.55)); if (q.w >= 1) s.sw = null; } else { s.y *= 1 - damp(20, dt); s.pitch *= 1 - damp(14, dt); } lay(s, i); }
  }
  const low = Math.min(0, F[0].gy - P.y, F[1].gy - P.y); W.dip += (-low * 0.8 / sc - W.dip) * damp(12, dt);
};
/** After the pose: hip, knee and ankle bent so that each foot is exactly where it stands in the world. */
ramaLoco.post = f => {
  const W = f.way, k = 1 - W.off; W.knee = Math.min(f.cur[B.thighR * 3], f.cur[B.thighL * 3]); if (k <= 0 || !W.live) return;
  const R = f.M.rest, sc = f.scale, H = f.bones[0], up0 = R[B.footR][1] + f.lift, toe = (R[B.thighR][1] - R[B.footR][1]) * 0.17 * sc; H.updateWorldMatrix(true, false); _m.copy(H.matrixWorld).invert(); H.getWorldQuaternion(_qa).invert(); W.knee = 0;
  for (let i = 0; i < 2; i++) { const s = W.F[i], G = LEGT[i], h = R[G.t], a = R[G.k], n = R[G.f], l1 = h[1] - a[1], l2 = a[1] - n[1], top = (l1 + l2) * 0.996, kx = n[0] - h[0], kz = n[2] - h[2]; let pi = s.pitch, r, lx, ly, lz;
    for (let j = 0; ; j++) { const e = Math.max(0, pi) - Math.max(0, s.pitch); _f.set(s.x + Math.sin(s.yaw) * toe * (1 - Math.cos(e)), s.gy + up0 * sc + s.y + toe * Math.sin(e), s.z + Math.cos(s.yaw) * toe * (1 - Math.cos(e))).applyMatrix4(_m); lx = _f.x - f.hips0.x * 0 - (h[0] - R[0][0]); ly = _f.y - (h[1] - R[0][1]); lz = _f.z - (h[2] - R[0][2]); r = Math.hypot(lx, ly, lz); if (r <= top || j > 24) break; pi = Math.max(pi, 0) + 0.04; } // out of reach: the heel comes up first
    r = Math.min(r, top); const bend = Math.acos(clamp((r * r - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1)), ey = -(l1 + l2 * Math.cos(bend)), ez = -l2 * Math.sin(bend), out = Math.asin(clamp(-lx / ey, -0.95, 0.95)); let up = Math.atan2(lz, ly) - Math.atan2(ez, ey * Math.cos(out)); up -= TAU * Math.round(up / TAU);
    const T = f.bones[G.t], K = f.bones[G.k], N = f.bones[G.f]; _qb.setFromEuler(_eu.set(up, 0, out)); _ax.set(lx, ly, lz).normalize(); _qc.setFromAxisAngle(_ax, -Math.sin(angDiff(f.group.rotation.y + f.cur[1], s.yaw)) * 0.6); _qb.premultiply(_qc); T.quaternion.slerp(_qb, k); if (up < W.knee) W.knee = up;
    _qc.setFromEuler(_eu.set(bend, 0, 0)); K.quaternion.slerp(_qc, k); _qb.multiply(_qc).premultiply(H.getWorldQuaternion(_wq)).invert(); _qc.setFromEuler(_eu.set(pi, s.yaw, 0, 'YXZ')); _eu.order = 'XYZ'; _qb.multiply(_qc); N.quaternion.slerp(_qb, k); }
};
const _wq = new THREE.Quaternion();
return { ramaLoco, ramaStride };
})();
