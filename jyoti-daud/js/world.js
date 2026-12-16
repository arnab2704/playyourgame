// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does carrying a fragile lamp flame through a lane runner, where the flame is both your life and your light, make each run tense enough to chase across eight mythic lands?
// Date: 2026-12-14
// world.js: the 3D scene, lights, the gently curving path, and the generator that lays out each level.
'use strict';

const scene3 = new THREE.Scene();
const world = new THREE.Group();
scene3.add(world, skyGroup);
buildSky();
scene3.fog = new THREE.Fog('#2a1726', 10, 120);
const hemi = new THREE.HemisphereLight('#8a7aa8', '#3a2a20', 0.6); scene3.add(hemi);
const moonLight = new THREE.DirectionalLight('#9ab0e8', 0.5); moonLight.position.set(-30, 50, -40); scene3.add(moonLight);
const lampLight = new THREE.PointLight('#ffa04a', 14, 26, 1.2); scene3.add(lampLight);
const fillLight = new THREE.PointLight('#c8b0ff', 4, 14, 1.2); scene3.add(fillLight); // a soft light from the camera, so the runner reads from behind
const runner = buildRunner(); scene3.add(runner);
const andhkaar = buildAndhkaar(); scene3.add(andhkaar);
// one big plane underneath everything: river water for water lands, a dark chasm for the rest
const under = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ color: '#1d2440', map: waterTex(), emissive: '#05080f' }));
under.rotation.x = -Math.PI / 2; under.position.y = -0.7; scene3.add(under);
// drifting motes for each land: fireflies, embers, snow, sparkles
const MOTES = LITE ? 120 : 260;
const motePos = new Float32Array(MOTES * 3);
for (let i = 0; i < MOTES; i++) motePos.set([(hrand(i) - 0.5) * 40, hrand(i * 3) * 9, -hrand(i * 5) * 70 + 8], i * 3);
const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: '#ffd070', size: 0.12, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
scene3.add(motes);
const MOTE_LOOK = [['#ffc060', 0.1, -0.2], ['#c8ff70', 0.12, 0.1], ['#ffb070', 0.08, 0.3], ['#ffd040', 0.1, 0.6], ['#ff7a30', 0.1, 0.9], ['#d8f4ff', 0.08, -0.3], ['#ffffff', 0.14, -1.2], ['#e0b0ff', 0.11, 0.2]]; // colour, size, rise per second
// wind streaks, shown inside a gust
const WIND_N = 90, windPos = new Float32Array(WIND_N * 6);
const windGeo = new THREE.BufferGeometry(); windGeo.setAttribute('position', new THREE.BufferAttribute(windPos, 3));
const windLines = new THREE.LineSegments(windGeo, new THREE.LineBasicMaterial({ color: '#e8dcc8', transparent: true, opacity: 0, depthWrite: false }));
scene3.add(windLines);

// ---- The path: rows of road 6 m long, placed relative to the runner, bent into a gentle curve ----
const ROW = 6;
const laneX = l => (l - 1) * tune.lane_width;
const roadW = () => tune.lane_width * 3 + 0.5;
let objs = [];       // everything in the world: { o, d, x, y, kind, ... }
let runD = 0;        // how far the runner has come (m)
let bendA = 0, hillA = 0;
function bendAt(d) { return Math.sin(d / 230) * 0.9 + Math.sin(d / 87 + 1) * 0.4; }
function hillAt(d) { return Math.sin(d / 160 + 2) * 0.6; }
function place(e) {
  const rel = e.d - runD, k = rel * rel;
  e.o.position.set(e.x + bendA * k * 0.0024, e.y + hillA * k * 0.0011, -rel);
  e.o.rotation.y = (e.ry || 0) - Math.atan(bendA * rel * 0.0048);
}
function addObj(e) { world.add(e.o); objs.push(e); place(e); return e; }
function clearWorld() { objs.forEach(e => world.remove(e.o)); objs = []; }

function roadMat(L) { return surfMat(L.road, [2.4, 2]); }
function sideMat(L) { return surfMat(L.side, [9, 1]); }
function buildRoadRow(land, mask, lotusLane) {
  const L = LANDS[land], g = new THREE.Group(), lw = tune.lane_width, rw = roadW();
  if (!mask) { const r = mesh(geo('road' + rw, () => new THREE.PlaneGeometry(rw, ROW + 0.12)), roadMat(L), 0, 0, -ROW / 2, g); r.rotation.x = -Math.PI / 2; }
  else for (let l = 0; l < 3; l++) {
    if (mask & (1 << l)) {
      if (lotusLane === l) { const p = mesh(cyl(0.95, 0.95, 0.12, 16), lam('#3a8a4a'), laneX(l), -0.02, -ROW / 2, g); const fl = mesh(cone(0.35, 0.45, 8), lam('#ff9ad0', { emissive: '#4a1030' }), laneX(l) + 0.3, 0.2, -ROW / 2, g); }
      else { const lip = mesh(box(lw, 0.25, 0.3), lam(shade(L.fog, 0.2)), laneX(l), -0.12, -0.15, g); mesh(box(lw, 0.25, 0.3), lam(shade(L.fog, 0.2)), laneX(l), -0.12, -ROW + 0.15, g); }
      continue;
    }
    const r = mesh(geo('lane' + lw, () => new THREE.PlaneGeometry(lw, ROW)), roadMat(L), laneX(l), 0, -ROW / 2, g); r.rotation.x = -Math.PI / 2;
  }
  // kerbs
  const kerb = lam(shade(L.fog, 0.28));
  [-1, 1].forEach(sd => mesh(box(0.35, 0.3, ROW), kerb, sd * (rw / 2 + 0.15), 0.1, -ROW / 2, g));
  // the ground beside the path (water lands leave their water side open)
  [-1, 1].forEach(sd => {
    if ((L.water === 'left' && sd < 0) || (L.water === 'right' && sd > 0)) {
      for (let i = 0; i < 3; i++) mesh(box(1.6, 0.4, ROW), lam(shade(L.fog, 0.15 - i * 0.05)), sd * (rw / 2 + 1.1 + i * 1.6), -0.2 - i * 0.4, -ROW / 2, g); // ghat steps down to the water
      return;
    }
    const s = mesh(geo('side', () => new THREE.PlaneGeometry(70, ROW + 0.8)), sideMat(L), sd * (rw / 2 + 35.3), -0.05, -ROW / 2, g); s.rotation.x = -Math.PI / 2;
  });
  return g;
}

// ---- The generator: what lies ahead, made from the seeded rng --------------------------------
let gen = null;
const VIEW_AHEAD = 170;
function landAt(d) {
  if (run.mode === 'endless') return Math.floor(Math.max(0, d) / tune.endless_land) % LANDS.length;
  if (run.mode === 'daily') return gen.dailyLands[clamp(Math.floor(d / (run.length / 3)), 0, 2)];
  return run.spec.land;
}
function genReset() {
  gen = { objD: 34, rowD: -ROW * 4, propD: -30, nextGate: run.mode === 'level' && run.spec.index === 0 ? 1e9 : tune.gate_every * 0.55,
    nextFork: tune.fork_every * 0.7, nextWind: tune.wind_every * 0.5, gaps: new Map(), lotus: new Map(), winds: [], msgs: [],
    tut: run.mode === 'level' && run.spec.index === 0 ? 0 : -1, finished: false, gates: 0, propSalt: 1 };
  if (run.mode === 'daily') { gen.dailyLands = [ri(3), 3 + ri(2), 5 + ri(3)]; }
}
function weighted(list) { const tot = list.reduce((a, k) => a + k[2], 0); let r = rng() * tot; for (const k of list) { r -= k[2]; if (r <= 0) return k; } return list[list.length - 1]; }
function addObstacle(kind, lane, d) {
  const o = buildObstacle(kind), e = { o, d, x: laneX(lane), y: 0, kind: 'obst', okind: kind, type: o.userData.type, lane, depth: kind === 'boat' || kind === 'chariot' ? 1.8 : 1.1 };
  if (o.userData.moving === 'cross') { e.cross = rng() < 0.5 ? -1 : 1; e.lane0 = lane; e.x = laneX(lane) - e.cross * tune.lane_width * 1.6; o.rotation.y = e.cross > 0 ? Math.PI : 0; e.ry = e.cross > 0 ? Math.PI : 0; }
  if (o.userData.moving === 'roll') e.roll = true;
  return addObj(e);
}
function addGhee(lane, d, y = 0.75) { return addObj({ o: buildGhee(), d, x: laneX(lane), y, kind: 'ghee', lane }); }
function gheeLine(lane, d0, n, arc) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; addGhee(lane, d0 + i * tune.ghee_every, arc ? 0.75 + Math.sin(Math.PI * t) * 1.7 : 0.75); } }
function msgAt(d, text) { gen.msgs.push({ d, text, shown: false }); }
const TUT = [
  () => { msgAt(gen.objD - 30, COARSE ? 'Swipe left or right to change lane' : 'Left / Right (or A / D) to change lane'); addObstacle('boat', 1, gen.objD + 10); gheeLine(0, gen.objD, 5); gheeLine(2, gen.objD, 5); gen.objD += 60; },
  () => { msgAt(gen.objD - 30, COARSE ? 'Swipe up to jump' : 'Up, W or Space to jump'); [0, 1, 2].forEach(l => addObstacle('diyatray', l, gen.objD)); gheeLine(1, gen.objD - 5, 5, true); gen.objD += 60; },
  () => { msgAt(gen.objD - 30, COARSE ? 'Swipe down to slide' : 'Down or S to slide'); [0, 1, 2].forEach(l => addObstacle('garland', l, gen.objD)); gen.objD += 55; },
  () => { msgAt(gen.objD - 25, 'Ghee keeps the flame bright. A bright flame lights the way'); for (let i = 0; i < 12; i++) addGhee([0, 1, 2, 1][i % 4], gen.objD + i * 3.2); gen.objD += 60; },
  () => { msgAt(gen.objD - 40, COARSE ? 'A lamp gate! Tap LIGHT to light it: it shields you' : 'A lamp gate! Press E to light it: it shields you'); placeGate(gen.objD); gen.objD += 40; gen.nextGate = gen.objD + tune.gate_every; },
];
function placeGate(d) { const o = buildGate(landAt(d)); addObj({ o, d, x: 0, y: 0, kind: 'gate', lit: false, armed: false }); gen.gates++; }
function placeFork(land, gapM) {
  const d0 = gen.objD + 26, len = tune.fork_length, safeLeft = rng() < 0.5, safe = safeLeft ? 0 : 2, rich = 2 - safe;
  const signD = d0 - 22, edge = roadW() / 2 + 0.7;
  addObj({ o: buildSign('SAFE', '#9be37a'), d: signD, x: safeLeft ? -edge : edge, y: 0, kind: 'deco' });
  addObj({ o: buildSign('RICH', '#ffd34a'), d: signD, x: safeLeft ? edge : -edge, y: 0, kind: 'deco' });
  addObj({ o: buildDivider(land, len), d: d0, x: 0, y: 0, kind: 'obst', type: 'block', lane: 1, depth: 1.2, wall: len });
  const L = LANDS[land], soft = L.kinds.filter(k => k[1] !== 'block');
  const pick = () => (soft.length ? weighted(soft) : L.kinds[0])[0];
  addObstacle(pick(), safe, d0 + len * 0.55);
  for (let i = 0; i < 4; i++) addObstacle(pick(), rich, d0 + 10 + i * (len - 16) / 3);
  for (let i = 0; i < 4; i++) gheeLine(rich, d0 + 3 + i * (len - 16) / 3, 3);
  gheeLine(safe, d0 + 4, 3);
  msgAt(d0 - 40, 'A fork: the safe path, or the rich one?');
  gen.objD = d0 + len + gapM; gen.nextFork = gen.objD + tune.fork_every * rr(0.85, 1.2);
}
function placeGapRow(L, d, gapM) {
  const row = Math.ceil(d / ROW) + 1, rd = row * ROW;
  let mask, lotus = -1;
  if (L.lotus) { mask = 7; lotus = ri(3); }
  else mask = rng() < 0.45 ? 7 : [3, 6, 5][ri(3)];
  gen.gaps.set(row, mask); if (lotus >= 0) gen.lotus.set(row, lotus);
  const free = [0, 1, 2].filter(l => !(mask & (1 << l)));
  if (lotus >= 0) gheeLine(lotus, rd - ROW + 1, 3);
  else if (free.length) gheeLine(free[0], rd - ROW - 2, 4);
  else gheeLine(ri(3), rd - ROW - 4, 5, true);
  gen.objD = rd + gapM;
}
function spawnNext() {
  const land = landAt(gen.objD), L = LANDS[land], hard = run.mode === 'level' ? run.spec.hard : clamp(runD / 6000, 0, 1);
  const gapM = Math.max(run.baseSpeed * lerp(tune.react_time, tune.react_min, hard), 9.5);
  if (gen.tut >= 0 && gen.tut < TUT.length) { TUT[gen.tut++](); return; }
  if (gen.objD >= gen.nextGate) { placeGate(gen.objD + 6); gen.objD += 32; gen.nextGate = gen.objD + tune.gate_every * rr(0.85, 1.15); return; }
  if (L.forks && gen.objD >= gen.nextFork && gen.objD + tune.fork_length + 60 < run.length && !(run.mode === 'level' && run.spec.stage === 0 && land === 1)) { placeFork(land, gapM); return; }
  if (L.wind && gen.objD >= gen.nextWind) { gen.winds.push({ a: gen.objD, b: gen.objD + tune.wind_length, s: L.wind, name: L.windName }); msgAt(gen.objD - 30, `${L.windName}! Slide to shield the flame`); gen.nextWind = gen.objD + tune.wind_length + tune.wind_every * rr(0.8, 1.2); }
  const d = gen.objD, r = rng();
  if (L.gaps && r < 0.17) { placeGapRow(L, d, gapM); return; }
  const lows = L.kinds.filter(k => k[1] === 'low'), highs = L.kinds.filter(k => k[1] === 'high'), blocks = L.kinds.filter(k => k[1] === 'block' && k[0] !== 'deer' && k[0] !== 'snowball');
  const movers = L.kinds.filter(k => k[0] === 'deer' || k[0] === 'snowball');
  const lanes = [0, 1, 2].sort(() => rng() - 0.5);
  if (r < 0.3) {
    const k = movers.length && rng() < 0.3 ? movers[0] : weighted(L.kinds.filter(k => movers.indexOf(k) < 0));
    addObstacle(k[0], lanes[0], d);
    gheeLine(lanes[1], d - 8, 4, false);
    if (k[1] === 'low' && rng() < 0.5) gheeLine(lanes[0], d - 5, 5, true);
  } else if (r < 0.56) {
    addObstacle(weighted(blocks.length ? blocks : L.kinds)[0], lanes[0], d);
    addObstacle(weighted(L.kinds.filter(k => movers.indexOf(k) < 0))[0], lanes[1], d);
    gheeLine(lanes[2], d - 10, 5);
  } else if (r < 0.74 && (lows.length || highs.length)) {
    const k = (rng() < 0.5 && lows.length) || !highs.length ? weighted(lows) : weighted(highs);
    [0, 1, 2].forEach(l => addObstacle(k[0], l, d));
    if (k[1] === 'low') gheeLine(lanes[0], d - 5, 5, true);
  } else {
    const mix = [blocks.length ? weighted(blocks) : null, lows.length ? weighted(lows) : null, highs.length ? weighted(highs) : null].filter(Boolean);
    mix.forEach((k, i) => addObstacle(k[0], lanes[i], d));
    if (mix.length < 3) gheeLine(lanes[2], d - 8, 4);
  }
  gen.objD += gapM * rr(1, 1.4);
}
function spawnProps(d) {
  const land = landAt(d), L = LANDS[land], rw = roadW();
  [-1, 1].forEach(sd => {
    const water = (L.water === 'left' && sd < 0) || (L.water === 'right' && sd > 0);
    const s = (gen.propSalt++) * 13 + land * 1000;
    if (water) {
      if (hrand(s) < 0.55) { const dy = diya(true, 2.2); addObj({ o: dy, d: d + hrand(s * 3) * 8, x: sd * (rw / 2 + 6 + hrand(s * 5) * 26), y: -0.62, kind: 'prop', bob: hrand(s * 7) * 6 }); }
      if (land === 0 && hrand(s * 9) < 0.12) { const b = buildObstacle('boat'); b.scale.setScalar(1.4); addObj({ o: b, d, x: sd * (rw / 2 + 10 + hrand(s * 11) * 20), y: -0.9, kind: 'prop', ry: 1.4 }); }
      return;
    }
    if (hrand(s * 3) < (LITE ? 0.45 : 0.25)) return;
    const kind = L.props[Math.floor(hrand(s * 5) * L.props.length)];
    const far = kind === 'peak' ? 30 + hrand(s) * 40 : 4.5 + hrand(s * 7) * (kind === 'temple' || kind === 'palace' || kind === 'seapalace' || kind === 'stupa' ? 10 : 7);
    addObj({ o: buildProp(kind, s), d, x: sd * (rw / 2 + far), y: 0, kind: 'prop', ry: (hrand(s * 13) - 0.5) * 0.6 + (sd < 0 ? Math.PI / 2 : -Math.PI / 2) * (kind === 'temple' || kind === 'hut' || kind === 'palace' || kind === 'seapalace' ? 1 : 0) });
  });
}
function spawnAhead() {
  const ahead = runD + VIEW_AHEAD;
  while (gen.objD < ahead + 24 && gen.objD < run.length - 36) spawnNext();
  if (!gen.finished && run.length < 1e8 && ahead > run.length - 40) {
    gen.finished = true;
    addObj({ o: buildFinish(landAt(run.length), run.mode === 'level' && run.spec.final), d: run.length, x: 0, y: 0, kind: 'finish' });
  }
  while (gen.rowD < ahead) {
    const row = Math.round(gen.rowD / ROW) + 1, land = landAt(gen.rowD + ROW / 2);
    addObj({ o: buildRoadRow(land, gen.gaps.get(row) || 0, gen.lotus.has(row) ? gen.lotus.get(row) : -1), d: gen.rowD, x: 0, y: 0, kind: 'road', land });
    gen.rowD += ROW;
  }
  while (gen.propD < ahead) { spawnProps(gen.propD); gen.propD += LITE ? 11 : 8; }
}
function gapUnder(d, x) {
  const row = Math.ceil(d / ROW), mask = gen.gaps.get(row);
  if (!mask) return false;
  const lane = Math.round(x / tune.lane_width) + 1;
  if (lane < 0 || lane > 2 || Math.abs(x - laneX(lane)) > tune.lane_width * 0.42) return false;
  return !!(mask & (1 << lane)) && gen.lotus.get(row) !== lane;
}
function windAt(d) { const w = gen.winds.find(w => d >= w.a && d <= w.b); return w ? w.s : 0; }

// ---- The look of a land: fog, light, sky and water ----------------------------------------------
let lookLand = -1;
function setLandLook(land) {
  if (land === lookLand) return; lookLand = land;
  const L = LANDS[land];
  scene3.fog.color.set(L.fog);
  hemi.color.set(shade(L.sky[2], 0.25)); hemi.groundColor.set(shade(L.fog, -0.2)); hemi.intensity = L.amb;
  moonLight.intensity = L.moon;
  setSky(land);
  under.material.color.set(L.water || L.gaps ? (L.waterCol || shade(L.fog, -0.6)) : SURF[L.side].base);
  under.position.y = L.water || L.lotus || land === 5 ? -0.7 : -6;
  const m = MOTE_LOOK[land]; motes.material.color.set(m[0]); motes.material.size = m[1];
}
