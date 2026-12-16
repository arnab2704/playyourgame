// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does carrying a fragile lamp flame through a lane runner, where the flame is both your life and your light, make each run tense enough to chase across eight mythic lands?
// Date: 2026-12-14
// main.js: the run (lanes, jump, slide, flame, hits), the camera, every screen's logic, the loop and window.game.
'use strict';

let scene = 'title';
const run = { mode: 'show', spec: levelSpec(0), length: 1e9, baseSpeed: 0, speed: 0, d: 0, t: 0 };
let state = run;
let selLand = 0, selLevel = 0, mapFocus = 'levels', shringarTab = 0, lastPick = null;

function dailyKey() { const n = new Date(); return n.getFullYear() * 10000 + (n.getMonth() + 1) * 100 + n.getDate(); }
function nextLevel() { for (let i = 0; i < LEVELS; i++) if (!(save.stars[i] > 0)) return i; return LEVELS - 1; }
function boonOK(i) { return totalStars() >= BOONS[i].need; }

// ---- A still scene behind the menus: the runner on the ghats, Andhkaar looming behind ----------
function showcase(land) {
  run.mode = 'show'; run.spec = levelSpec(land * 3); run.length = 1e9; run.baseSpeed = 0; run.d = 0; runD = 0;
  clearWorld(); genReset(); gen.objD = 1e9; gen.nextGate = 1e9;
  setLandLook(land); spawnAhead();
  runner.position.set(0, 0, 0); runner.rotation.set(0, 0, 0); runner.userData.dress();
}

function startRun(mode, idx = 0) {
  seed = (Number(params.get('seed')) || CONFIG.seed) * 7919 + (mode === 'level' ? idx * 101 : mode === 'daily' ? dailyKey() : 99991);
  Object.assign(run, {
    mode, spec: levelSpec(mode === 'level' ? idx : 0), t: 0, d: 0, speed: 0, lane: 1, prevLane: 1, x: 0, y: 0, vy: 0, slideT: 0, jumpBuf: 0,
    falling: 0, stumble: 0, invuln: 0, shield: 0, flame: tune.flame_start, score: 0, ghee: 0, gatesLit: 0, gatesSeen: 0, hits: 0,
    intro: 1.8, out: 0, finishT: 0, msg: null, msgT: 0, shake: 0, phase: 0, boon: boonOK(save.boon) ? save.boon : 0, result: null, wind: 0,
  });
  run.length = mode === 'level' ? run.spec.length : mode === 'daily' ? tune.daily_length : Infinity;
  run.baseSpeed = mode === 'level' ? run.spec.speed : tune.run_speed + (mode === 'daily' ? tune.speed_per_land * 2 : 0);
  runD = 0; bendA = bendAt(0); hillA = hillAt(0);
  clearWorld(); genReset(); setLandLook(landAt(0)); spawnAhead();
  runner.userData.dress();
  sfx.shell();
  events.push({ type: 'start', mode, level: idx });
  scene = 'play'; state = run;
}
function retry() { startRun(run.mode, run.spec.index); }

function say(text, t = 3.2) { run.msg = text; run.msgT = t; }
function handleHit(e) {
  if (run.shield > 0) { e.o.visible = false; run.score += tune.score_smash; sfx.smash(); run.shake = 0.25; return; }
  if (run.invuln > 0) return;
  const wet = e.okind === 'wave';
  run.flame -= wet ? tune.water_cost : tune.hit_cost;
  run.hits++; run.invuln = tune.invuln_time; run.speed *= tune.stumble_slow; run.stumble = 1; run.shake = 0.6;
  if (e.type === 'block' && run.lane !== run.prevLane) run.lane = run.prevLane; // bounced back where you came from
  wet ? sfx.splash() : sfx.thud();
  events.push({ type: 'hit', what: e.okind || 'wall' });
}
function armGate() {
  const g = objs.find(e => e.kind === 'gate' && !e.passed && !e.armed && e.d - run.d > 0 && e.d - run.d < tune.gate_window);
  if (!g) return false;
  g.armed = true; tone(784, 0.2, 'triangle', 0.1); tone(1175, 0.3, 'sine', 0.06, 0.06);
  return true;
}
function gateReady() { return objs.some(e => e.kind === 'gate' && !e.passed && !e.armed && e.d - run.d > 0 && e.d - run.d < tune.gate_window); }

function updateRun(dt) {
  run.t += dt;
  if (run.intro > 0) { run.intro -= dt; if (run.intro <= 0) say(run.mode === 'level' ? `${LANDS[run.spec.land].name} · ${run.spec.stage + 1} of 3` : run.mode === 'daily' ? 'The daily journey' : 'Endless journey', 2); actions.length = 0; return; }
  if (run.out > 0) { run.out += dt; run.speed = Math.max(0, run.speed - 14 * dt); run.d += run.speed * dt; runD = run.d; if (run.out > 2.0) endRun(false); return; }
  if (run.finishT > 0) { run.finishT += dt; run.speed = Math.max(run.spec.final && run.mode === 'level' ? 0 : 4, run.speed - (run.spec.final ? 9 : 6) * dt); run.d += run.speed * dt; runD = run.d; actions.length = 0; if (run.finishT > 2.4) endRun(true); return; }
  // what you asked for
  const grounded = run.y <= 0.001 && !run.falling;
  while (actions.length) {
    const a = actions.shift();
    if (a === 'left' || a === 'right') { const nl = clamp(run.lane + (a === 'left' ? -1 : 1), 0, 2); if (nl !== run.lane) { run.prevLane = run.lane; run.lane = nl; sfx.lane(); } }
    else if (a === 'up') { if (grounded) jump(); else run.jumpBuf = 0.14; }
    else if (a === 'down') { if (!grounded && !run.falling) run.vy = Math.min(run.vy, -16); run.slideT = tune.slide_time; sfx.slide(); }
  }
  if (pressed('KeyE') || clicked('diya')) armGate();
  // speed
  const top = run.mode === 'endless' ? Math.min(tune.max_speed, run.baseSpeed + tune.endless_ramp * run.t) : Math.min(tune.max_speed, run.baseSpeed);
  run.speed = run.speed < top ? Math.min(top, run.speed + (top - run.speed) * tune.speed_recover * dt + 4 * dt) : top;
  run.d += run.speed * dt; runD = run.d;
  run.score += run.speed * dt;
  // sideways and up
  const tx = laneX(run.lane), step = tune.lane_width / tune.lane_time * dt;
  run.x = Math.abs(tx - run.x) <= step ? tx : run.x + Math.sign(tx - run.x) * step;
  if (run.falling) {
    run.falling += dt; run.y -= (3 + run.falling * 18) * dt;
    if (run.falling > 0.65) { // back up on a safe stone
      const safe = [run.lane, 1, 0, 2].find(l => !gapUnder(run.d + 3, laneX(l)) && !gapUnder(run.d + ROW + 3, laneX(l)));
      run.lane = safe === undefined ? 1 : safe; run.x = laneX(run.lane); run.y = 0; run.vy = 0; run.falling = 0; run.invuln = 1.5; run.d += ROW + 2;
    }
  } else if (run.y > 0 || run.vy > 0) {
    run.vy -= tune.gravity * dt; run.y += run.vy * dt;
    if (run.y <= 0) { run.y = 0; run.vy = 0; if (run.jumpBuf > 0) jump(); }
  }
  run.jumpBuf = Math.max(0, run.jumpBuf - dt);
  run.slideT = Math.max(0, run.slideT - dt);
  if (!run.falling && run.y <= 0.001 && run.invuln <= 0 && gapUnder(run.d, run.x)) {
    run.falling = 0.001; run.flame -= tune.fall_cost; run.hits++; run.speed *= 0.6; sfx.fall(); run.shake = 0.4;
    const L = LANDS[landAt(run.d)]; if (L.water || L.lotus) setTimeout(() => sfx.splash(), 250);
    events.push({ type: 'fall' });
  }
  // the flame
  run.wind = windAt(run.d);
  const sliding = run.slideT > 0;
  const windDrain = run.wind * tune.wind_drain * (sliding ? tune.wind_shield : 1) * (run.boon === 1 ? tune.vayu_wind : 1);
  run.flame -= (tune.flame_drain + windDrain) * dt;
  run.invuln = Math.max(0, run.invuln - dt); run.shield = Math.max(0, run.shield - dt); run.stumble = Math.max(0, run.stumble - dt * 2.5);
  run.shake = Math.max(0, run.shake - dt * 1.8);
  // things on the path
  const px = run.x, half = 0.32;
  for (const e of objs) {
    const rel = e.d - run.d;
    if (e.kind === 'ghee') {
      if (!e.taken && Math.abs(rel) < 0.9 && Math.abs(e.x - px) < 0.95 && Math.abs(e.y - (run.y + 0.8)) < 1.25 && !run.falling) {
        e.taken = true; e.o.visible = false; run.ghee++;
        run.flame += tune.ghee_gain * (run.boon === 3 ? tune.lakshmi_ghee : 1); run.score += tune.score_ghee; sfx.ghee(run.ghee);
      }
    } else if (e.kind === 'obst' && !e.passed) {
      if (e.cross && rel < 34 && rel > -3) { e.x += e.cross * 4.2 * dt; }
      if (e.roll && rel < 75 && rel > -3) { e.d -= 8 * dt; e.o.userData.roll.rotation.x -= 8 * dt; }
      const front = e.wall ? e.d : e.d - e.depth / 2, back = e.wall ? e.d + e.wall : e.d + e.depth / 2;
      const w = e.wall ? 0.65 : 0.95;
      if (run.d > front - 0.35 && run.d < back + 0.35 && Math.abs(e.x - px) < w + half && !run.falling) {
        const clear = e.type === 'low' ? run.y > 0.62 : e.type === 'high' ? sliding : false;
        if (!clear) { e.passed = true; handleHit(e); }
      }
      if (run.d > back + 0.5) e.passed = true;
    } else if (e.kind === 'gate' && !e.passed && rel < 0) {
      e.passed = true; run.gatesSeen++;
      if (e.armed) { lightGate(e.o); run.flame -= tune.gate_cost; run.shield = tune.shield_time; run.score += tune.score_gate; run.gatesLit++; sfx.bell(); say('Gate lit: shielded!', 1.6); events.push({ type: 'gate' }); }
    }
  }
  for (const m of gen.msgs) if (!m.shown && run.d >= m.d) { m.shown = true; say(m.text); }
  run.msgT = Math.max(0, run.msgT - dt);
  run.flame = clamp(run.flame, 0, 1);
  if (run.flame <= 0) { run.out = 0.001; sfx.out(); say('The flame went out', 3); events.push({ type: 'out' }); return; }
  if (run.d >= run.length) { run.finishT = 0.001; if (run.spec.final && run.mode === 'level') sfx.win(); else sfx.bell(); events.push({ type: 'finish' }); }
  if (run.mode !== 'level') setLandLook(landAt(run.d));
  spawnAhead();
  objs = objs.filter(e => { if (e.d - run.d < -26 && !(e.kind === 'obst' && e.wall && e.d + e.wall - run.d > -26)) { world.remove(e.o); return false; } return true; });
}
function jump() { run.vy = tune.jump_speed * (run.boon === 2 ? tune.hanuman_jump : 1); run.slideT = 0; run.jumpBuf = 0; sfx.jump(); }

function endRun(win) {
  const r = { win, score: Math.round(run.score), flame: run.flame, ghee: run.ghee, gatesLit: run.gatesLit, gatesSeen: run.gatesSeen, dist: Math.round(run.d), stars: 0, best: false, mode: run.mode };
  if (run.mode === 'level' && win) {
    r.stars = 1 + (run.flame >= tune.star2_flame ? 1 : 0) + (run.gatesSeen > 0 && run.gatesLit === run.gatesSeen ? 1 : 0);
    const i = run.spec.index, before = save.stars[i] || 0; r.newStars = Math.max(0, r.stars - before);
    save.stars[i] = Math.max(before, r.stars);
    try { dispatchEvent(new CustomEvent('pyg:level', { detail: { level: i + 1, label: `${LANDS[run.spec.land].name} ${run.spec.stage + 1}` } })); } catch (_) {}
  }
  if (run.mode === 'endless' && r.dist > save.best) { save.best = r.dist; r.best = true; }
  if (run.mode === 'daily') {
    const k = String(dailyKey()); if (save.daily.date !== k) save.daily = { date: k, best: 0 };
    if (r.score > save.daily.best) { save.daily.best = r.score; r.best = true; }
    if (win) try { dispatchEvent(new CustomEvent('pyg:level', { detail: { level: 25, label: 'Daily journey' } })); } catch (_) {}
  }
  save.plays++; persist();
  run.result = r; events.push({ type: 'end', win });
  scene = win ? 'results' : 'over';
}

// ---- The camera and the moving parts, each frame ----------------------------------------------
const camPos = new V3(0, 3.3, 6.4), camLook = new V3(0, 1.4, -9);
function updateVisuals(dt, t) {
  bendA = lerp(bendA, bendAt(runD), Math.min(1, dt * 0.8)); hillA = lerp(hillA, hillAt(runD), Math.min(1, dt * 0.8));
  if (run.mode === 'show') { bendA = 0.25; hillA = 0.1; }
  for (const e of objs) {
    place(e);
    if (e.kind === 'ghee') e.o.userData.spin.rotation.y = t * 3 + e.d;
    else if (e.bob !== undefined) e.o.position.y = -0.62 + Math.sin(t * 1.5 + e.bob) * 0.05;
    const u = e.o.userData;
    if (u.fire) flicker(u.fire, t + e.d, 1);
    if (u.wave) { u.wave.scale.y = 1 + Math.sin(t * 4 + e.d) * 0.15; }
    if (u.lamps && u.lamps[0].userData.flame) u.lamps.forEach((d, i) => flicker(d.userData.flame, t + i, 1));
    if (u.great && run.finishT > 0) { u.great.visible = true; flicker(u.great, t, 1 + Math.min(1, run.finishT)); u.rings.forEach((d, i) => { d.visible = run.finishT > 0.4 + i * 0.012; }); }
  }
  // the runner
  const play = scene === 'play' || scene === 'pause';
  const idle = !play || run.intro > 0;
  if (play && !idle) run.phase += run.speed * dt * 0.78;
  const slideK = play ? (run.slideT > 0 ? Math.min(1, (tune.slide_time - run.slideT) * 10, run.slideT * 8) : 0) : 0;
  runner.position.set(play ? run.x : 0, play ? run.y : 0, 0);
  runner.rotation.z = play ? clamp((laneX(run.lane) - run.x) * -0.06, -0.2, 0.2) : 0;
  poseRunner(runner, t, idle ? t * 2 : run.phase, play ? run.y : 0, slideK, play ? run.stumble : 0, idle);
  const flameK = play ? run.flame : 0.9;
  const p = runner.userData;
  flicker(p.flame, t, 0.55 + flameK * 0.7 + (play && run.wind ? Math.sin(t * 30) * 0.12 : 0));
  p.halo.material.opacity = 0.25 + flameK * 0.4;
  p.shield.material.opacity = play && run.shield > 0 ? 0.12 + Math.sin(t * 8) * 0.04 : 0;
  runner.visible = !(play && run.invuln > 0 && Math.floor(t * 12) % 2 === 0 && run.shield <= 0);
  p.shadow.material.opacity = 0.4 / (1 + (play ? run.y : 0));
  // the lamp's light is your light
  p.flame.getWorldPosition(lampLight.position); lampLight.position.y += 0.3;
  lampLight.distance = lerp(tune.light_min, tune.light_max, flameK);
  lampLight.intensity = (play ? 10 + flameK * 10 : 3.2) * (1 + Math.sin(t * 17) * 0.04 + Math.sin(t * 29) * 0.03);
  scene3.fog.near = lerp(4, 22, flameK); scene3.fog.far = lerp(tune.view_min, tune.view_max, flameK) * (LITE ? 0.8 : 1);
  // Andhkaar keeps its distance only while the flame is strong
  const rage = play ? clamp(1 - run.flame + run.stumble * 0.5, 0, 1.4) : 0.3;
  let gap = play ? lerp(8.5, 19, run.flame) - run.stumble * 3 : 9;
  if (play && run.intro > 0) gap = 9;
  if (play && run.out > 0) gap = lerp(gap, 1.5, Math.min(1, run.out));
  andhkaar.position.set((play ? run.x : 0) * 0.5, -0.4, gap);
  animAndhkaar(andhkaar, t, rage);
  andhkaar.visible = !(run.finishT > 0);
  // camera
  let cp, cl;
  if (play) {
    const lx = run.x * (PORTRAIT ? 0.45 : 0.55);
    cp = new V3(lx, (PORTRAIT ? 4.2 : 3.3) + run.y * 0.35, PORTRAIT ? 7.6 : 6.4);
    cl = new V3(run.x * 0.6, 1.3 + run.y * 0.3, -10);
    if (run.intro > 0) { const k = ease(clamp(run.intro / 1.8, 0, 1)); cp.lerp(new V3(1.4, 1.9, -4.6), k); cl.lerp(new V3(0, 2.4, 6), k); }
    if (run.out > 0) { const k = ease(Math.min(1, run.out / 1.4)); cp.lerp(new V3(2.5, 2.6, -5), k); cl.lerp(new V3(0, 1.6, 4), k); }
    if (run.finishT > 0) { const k = ease(Math.min(1, run.finishT / 2)); cp.lerp(run.spec.final ? new V3(4, 3, -6) : new V3(3, 3.5, -9), k); cl.lerp(run.spec.final ? new V3(0, 8, -40) : new V3(0, 2, -2), k); }
  } else {
    const a = t * 0.12;
    cp = new V3(Math.sin(a) * 2.4 + 1.2, PORTRAIT ? 2.3 : 1.9, -4.8 - Math.cos(a) * 0.6);
    cl = new V3(0, PORTRAIT ? 1.9 : 1.7, 5);
  }
  const k = play && run.intro <= 0 && run.out <= 0 && run.finishT <= 0 ? Math.min(1, dt * 9) : Math.min(1, dt * 5);
  camPos.lerp(cp, k); camLook.lerp(cl, k);
  camera.position.copy(camPos);
  if (play && run.shake > 0) camera.position.add(new V3(Math.sin(t * 61) * run.shake * 0.15, Math.sin(t * 47) * run.shake * 0.12, 0));
  camera.lookAt(camLook);
  skyGroup.position.copy(camera.position);
  // the painted sky turns a little with the path's bends, the clouds and the mist drift (still under reduced motion)
  SKY.line.rotation.y = -bendA * 0.1; SKY.far.rotation.y = -bendA * 0.04;
  if (!RM) { SKY.dome.rotation.y = t * tune.sky_drift; MIST.offset.x = t * tune.fog_drift; }
  fillLight.position.copy(camera.position); fillLight.intensity = play ? 3.5 : 0.8;
  under.position.x = camera.position.x; under.position.z = camera.position.z - 200;
  under.material.map.offset.y = -runD / 26;
  // motes drift toward you as you run
  const m = MOTE_LOOK[lookLand] || MOTE_LOOK[0], pos = moteGeo.attributes.position, sp = play ? run.speed : 0.5;
  for (let i = 0; i < MOTES; i++) {
    let z = pos.getZ(i) + sp * dt, y = pos.getY(i) + m[2] * dt + Math.sin(t + i) * 0.004;
    if (z > 9) z -= 75; if (y > 9) y -= 9; if (y < 0) y += 9;
    pos.setZ(i, z); pos.setY(i, y);
  }
  pos.needsUpdate = true;
  // gust streaks
  const wind = play ? run.wind : 0;
  windLines.material.opacity = lerp(windLines.material.opacity, wind ? 0.45 : 0, Math.min(1, dt * 4));
  if (windLines.material.opacity > 0.01) {
    const wp = windGeo.attributes.position;
    for (let i = 0; i < WIND_N; i++) {
      const ph = (t * (1.4 + hrand(i) * 0.8) + hrand(i * 3)) % 1, x = -14 + ph * 28, y = 0.3 + hrand(i * 5) * 4, z = 4 - hrand(i * 7) * 40;
      wp.setXYZ(i * 2, x, y, z); wp.setXYZ(i * 2 + 1, x + 2.2, y - 0.05, z + 0.4);
    }
    wp.needsUpdate = true;
  }
  if (play) setLoops(run.out > 0 ? 0.2 : 1, wind, clamp(1 - run.flame, 0, 1) * (run.intro > 0 ? 1 : 0.7));
  else setLoops(0.6, 0, 0.15);
}

// ---- Figures: every obstacle, the runner, Andhkaar, ghee and a gate, named ----------------------
let figScene = null, figLabels = [];
function buildFigures() {
  figScene = new THREE.Scene(); figScene.background = new THREE.Color('#1a1422');
  figScene.add(new THREE.HemisphereLight('#fff4e0', '#3a2a3a', 1.6)); const dl = new THREE.DirectionalLight('#ffffff', 1.2); dl.position.set(3, 8, 6); figScene.add(dl);
  const items = [];
  LANDS.forEach(L => L.kinds.forEach(([k]) => items.push([k, () => buildObstacle(k)])));
  items.push(['runner', () => { const r = buildRunner(); poseRunner(r, 0, 0.6, 0, 0, 0, false); return r; }], ['ghee drop', () => { const g = buildGhee(); g.position.y = 0.8; return g; }], ['lamp gate', () => { const g = buildGate(0); g.scale.setScalar(0.45); return g; }], ['Darkness', () => { const a = buildAndhkaar(); animAndhkaar(a, 1, 0.5); a.scale.setScalar(0.42); return a; }]);
  const cols = 8;
  items.forEach(([name, make], i) => { const o = make(), c = i % cols, r = Math.floor(i / cols); o.position.set((c - (cols - 1) / 2) * 3.4, 0, -r * 4.2); figScene.add(o); figLabels.push({ name, p: new V3(o.position.x, -0.5, o.position.z) }); });
}
function drawFigures() {
  if (!figScene) buildFigures();
  const rows = Math.ceil(figLabels.length / 8);
  camera.position.set(0, 9 + rows, 13); camera.lookAt(0, 0, -rows * 2.1 + 0.5);
  renderer.render(figScene, camera);
  ctx.clearRect(0, 0, W, H);
  figLabels.forEach(l => { const v = l.p.clone().project(camera); text(l.name, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H + 6, 13, '#ffe7b8', 'center', '700'); });
}

// ---- Loop ---------------------------------------------------------------------------------
let visT = 0;
function step() {
  if (SIDEWAYS.matches && scene === 'play') checkSideways();
  if (pressed('KeyM')) { setMuted(!muted); hit.delete('KeyM'); }
  (screens[scene] || screens.title).update(STEP);
  hit.clear(); clickAt = null;
  if (scene !== 'play') actions.length = 0;
}
let last, acc = 0, ALPHA = 1;
function tick() {
  const now = clock.now();
  const dt = Math.min(now - last, 0.25); acc += dt; last = now;
  while (acc >= STEP) { step(); acc -= STEP; }
  ALPHA = acc / STEP;
  drawFrame(Math.min(dt, 0.1));
}
function drawFrame(dt = STEP) {
  if (scene === 'figures') { drawFigures(); return; }
  visT += scene === 'pause' ? 0 : dt;
  updateVisuals(scene === 'pause' ? 0 : dt, visT);
  renderer.render(scene3, camera);
  ui = [];
  ctx.clearRect(0, 0, W, H);
  paperOverlay();
  (screens[scene] || screens.title).draw();
  if (muted) text('Muted', 16, H - 18, 14, 'rgba(255,255,255,.7)', 'left', '600');
}
function frame() { tick(); requestAnimationFrame(frame); }
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }
// Phones play upright: turned sideways, the run pauses behind the 'turn your phone' screen, and the screen is locked to portrait where the browser allows it.
const SIDEWAYS = matchMedia('(orientation: landscape) and (pointer: coarse) and (max-height: 540px)');
function checkSideways() { if (SIDEWAYS.matches && scene === 'play' && run.intro <= 0 && run.out <= 0 && run.finishT <= 0) scene = 'pause'; }
try { SIDEWAYS.addEventListener('change', checkSideways); } catch (_) { SIDEWAYS.addListener(checkSideways); }
addEventListener('pointerdown', () => { try { const o = screen.orientation; if (o && o.lock && COARSE) o.lock('portrait').catch(() => {}); } catch (_) {} }, { once: true });
addEventListener('visibilitychange', () => { if (document.hidden && scene === 'play' && run.intro <= 0 && run.out <= 0 && run.finishT <= 0) scene = 'pause'; });

window.game = {
  get scene() { return scene; },
  get state() { return state; },
  press(code) { hit.add(code); if (KEYACT[code]) actions.push(KEYACT[code]); },
  hold(code, on) { on ? down.add(code) : down.delete(code); },
  get events() { return events; },
  step(n = 1, draw = true, alpha = 1) {
    for (let i = 0; i < n; i++) step();
    if (draw) { ALPHA = alpha; drawFrame(STEP); }
  },
};

const want = params.get('scene') || 'title';
showcase(0);
if (want === 'play') startRun('level', clamp((Number(params.get('level')) || 1) - 1, 0, LEVELS - 1));
else if (want === 'endless' || want === 'daily') startRun(want);
else scene = screens[want] || want === 'figures' ? want : 'title';
last = clock.now();
if (params.get('manual') === '1') drawFrame();
else { requestAnimationFrame(frame); setInterval(timer, 50); }
