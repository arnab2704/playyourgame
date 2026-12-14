// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does carrying a fragile lamp flame through a lane runner, where the flame is both your life and your light, make each run tense enough to chase across eight mythic lands?
// Date: 2026-12-14
// art.js: materials, painted textures, glows, the sky, the runner, the lamp and Andhkaar. All drawn in code.
'use strict';

const V3 = THREE.Vector3;
const MATS = {}, GEOS = {};
function mat(key, make) { return MATS[key] || (MATS[key] = make()); }
function lam(color, o = {}) { return mat('l' + color + JSON.stringify(o), () => new THREE.MeshLambertMaterial(Object.assign({ color }, o))); }
function basic(color, o = {}) { return mat('b' + color + JSON.stringify(o), () => new THREE.MeshBasicMaterial(Object.assign({ color }, o))); }
function geo(key, make) { return GEOS[key] || (GEOS[key] = make()); }
const box = (w, h, d) => geo(`box${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (rt, rb, h, s = 12) => geo(`cyl${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s));
const sph = (r, s = 12) => geo(`sph${r},${s}`, () => new THREE.SphereGeometry(r, s, Math.max(6, s * 0.7 | 0)));
const cone = (r, h, s = 12) => geo(`cone${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s));
const tor = (r, t, s = 16) => geo(`tor${r},${t},${s}`, () => new THREE.TorusGeometry(r, t, 6, s));
function mesh(g, m, x = 0, y = 0, z = 0, parent) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); if (parent) parent.add(o); return o; }

// ---- Painted textures ---------------------------------------------------------------------
function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); t.anisotropy = 4;
  return t;
}
function speckle(g, w, h, n, cols, sz, salt) {
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = sz * (0.4 + hrand(salt + i * 3) ); g.globalAlpha = 0.25 + hrand(salt + i * 7) * 0.4; g.fillRect(hrand(salt + i) * w, hrand(salt + i * 5 + 1) * h, s, s); }
  g.globalAlpha = 1;
}
const TEX = {};
// Blend a half-shifted copy over the edges, so a texture tiles with no seam where two pieces of ground meet.
function seamPass(c, vertical) {
  const w = c.width, h = c.height, t = document.createElement('canvas'); t.width = w; t.height = h; const k = t.getContext('2d');
  if (vertical) { k.drawImage(c, 0, -h / 2); k.drawImage(c, 0, h / 2); } else { k.drawImage(c, -w / 2, 0); k.drawImage(c, w / 2, 0); }
  k.globalCompositeOperation = 'destination-in';
  const gr = vertical ? k.createLinearGradient(0, 0, 0, h) : k.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, '#000'); gr.addColorStop(0.28, 'rgba(0,0,0,0)'); gr.addColorStop(0.72, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');
  k.fillStyle = gr; k.fillRect(0, 0, w, h);
  c.getContext('2d').drawImage(t, 0, 0);
}
const SURF = {
  sandstone: { base: '#a88762', cols: ['#7a5c40', '#c4a47a', '#8f6f4e'], blocks: [4, 4], grout: '#5a4130' },
  ghat: { base: '#8f7356', cols: ['#6a523c', '#a8896a'], blocks: [2, 8], grout: '#4a3626' },
  earth: { base: '#5a4430', cols: ['#3e2e20', '#7a5c3e', '#4f6a2a'], leaves: '#6a7a2a' },
  grass: { base: '#2e4a22', cols: ['#22381a', '#3e6030', '#4f7038'], blades: true },
  rock: { base: '#7a6a5e', cols: ['#5a4c42', '#9a8a7a', '#685a50'], pebbles: true },
  dryrock: { base: '#6a5244', cols: ['#4e3c32', '#8a6c5a'], pebbles: true },
  gold: { base: '#c99a3a', cols: ['#a87a22', '#e8c060', '#b8862e'], blocks: [4, 4], grout: '#7a5418', inlay: '#f4d470' },
  goldpave: { base: '#8a6a3a', cols: ['#6a4e2a', '#b08848'], blocks: [3, 3], grout: '#4e381e' },
  dust: { base: '#7a4e32', cols: ['#5e3a24', '#9a6844', '#6e4530'], tracks: true },
  field: { base: '#5e4a2e', cols: ['#4a3a22', '#7a6038', '#5a5a2a'], blades: true },
  shore: { base: '#cfc2a4', cols: ['#b0a284', '#e4dac0', '#9e9478'], blocks: [3, 5], grout: '#8a7e66' },
  sand: { base: '#c2a878', cols: ['#a88e60', '#d8c090'] },
  snow: { base: '#d8e2f0', cols: ['#b8c8e0', '#eef4ff', '#a8bcd8'], ice: true },
  snowfield: { base: '#c8d4e6', cols: ['#aebed8', '#e6eefa'] },
  marble: { base: '#e6e2f0', cols: ['#cfc8e0', '#f6f2ff', '#c0b8d8'], blocks: [2, 2], grout: '#9a90b8', inlay: '#3fc8c0' },
  meadow: { base: '#2a5a3e', cols: ['#1e4630', '#3e7a50', '#d88ad0', '#f0e08a'], blades: true },
};
function surfTex(name, rep) {
  const key = name + rep;
  if (TEX[key]) return TEX[key];
  const s = SURF[name], salt = name.length * 131;
  return (TEX[key] = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = s.base; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 1400, s.cols, 5, salt);
    if (s.blades) { g.lineWidth = 1.2; for (let i = 0; i < 500; i++) { g.strokeStyle = s.cols[i % s.cols.length]; const x = hrand(salt + i) * w, y = hrand(salt + i * 9) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hrand(i) - 0.5) * 4, y - 6 - hrand(i * 3) * 6); g.stroke(); } }
    if (s.pebbles) for (let i = 0; i < 90; i++) { g.fillStyle = s.cols[i % s.cols.length]; g.beginPath(); g.ellipse(hrand(salt + i) * w, hrand(salt + i * 4) * h, 3 + hrand(i) * 7, 2 + hrand(i * 2) * 5, hrand(i * 5) * 3, 0, 7); g.fill(); }
    if (s.leaves) for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? s.leaves : '#8a5a2a'; g.beginPath(); g.ellipse(hrand(salt + i) * w, hrand(salt + i * 4) * h, 4, 2, hrand(i) * 6, 0, 7); g.fill(); }
    if (s.tracks) { g.strokeStyle = 'rgba(40,24,14,.45)'; g.lineWidth = 5; [70, 186].forEach(x => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, h); g.stroke(); }); }
    if (s.ice) { g.fillStyle = 'rgba(160,200,240,.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(hrand(salt + i) * w, hrand(salt + i * 3) * h, 30, 12, 0, 0, 7); g.fill(); } }
    seamPass(g.canvas, true); seamPass(g.canvas, false);
    if (s.blocks) {
      const [cx, cy] = s.blocks, bw = w / cx, bh = h / cy;
      g.strokeStyle = s.grout; g.lineWidth = 3;
      for (let r = 0; r < cy; r++) {
        const off = r % 2 ? bw / 2 : 0;
        g.beginPath(); g.moveTo(0, r * bh); g.lineTo(w, r * bh); g.stroke();
        for (let c = 0; c <= cx; c++) { g.beginPath(); g.moveTo(c * bw + off, r * bh); g.lineTo(c * bw + off, (r + 1) * bh); g.stroke(); }
        for (let c = 0; c < cx; c++) { const sh = hrand(salt + r * 17 + c) * 0.18 - 0.09; g.fillStyle = sh > 0 ? `rgba(255,240,210,${sh})` : `rgba(0,0,0,${-sh})`; g.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4); }
      }
      if (s.inlay) { g.strokeStyle = s.inlay; g.lineWidth = 2; g.globalAlpha = 0.7; for (let r = 0; r < cy; r++) for (let c = 0; c < cx; c++) { const x = c * bw + bw / 2 + (r % 2 ? bw / 2 : 0), y = r * bh + bh / 2; g.beginPath(); g.moveTo(x, y - bh * 0.22); g.lineTo(x + bw * 0.18, y); g.lineTo(x, y + bh * 0.22); g.lineTo(x - bw * 0.18, y); g.closePath(); g.stroke(); } g.globalAlpha = 1; }
    }
  }, rep));
}
function surfMat(name, rep, o = {}) { return mat('s' + name + rep + JSON.stringify(o), () => new THREE.MeshLambertMaterial(Object.assign({ map: surfTex(name, rep) }, o))); }
function waterTex() {
  return TEX.water || (TEX.water = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(255,255,255,${0.08 + hrand(i) * 0.3})`; g.lineWidth = 1 + hrand(i * 3) * 2; const x = hrand(i * 5) * w, y = hrand(i * 7) * h, l = 10 + hrand(i * 11) * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke(); }
  }, [10, 30]));
}
// A soft round glow, drawn once and used by every flame, diya and gem.
const GLOW = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
GLOW.wrapS = GLOW.wrapT = THREE.ClampToEdgeWrapping;
function glow(color, size, opacity = 1) {
  const s = new THREE.Sprite(mat('glow' + color + opacity, () => new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
  s.scale.set(size, size, 1); return s;
}
// Soft smoke for Andhkaar: dark at the heart, fading to nothing, with a ragged edge.
const SMOKE = canvasTex(128, 128, (g) => { for (let i = 0; i < 18; i++) { const x = 64 + (hrand(i) - 0.5) * 50, y = 64 + (hrand(i * 3) - 0.5) * 50, r = 22 + hrand(i * 5) * 30; const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); } });
SMOKE.wrapS = SMOKE.wrapT = THREE.ClampToEdgeWrapping;
// A flame: two nested teardrops that flicker, with a glow.
const FLAME_GEO = (() => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(Math.sin(Math.PI * t) * (1 - t) * 0.55 + (t < 0.3 ? t * 0.3 : 0), t * 1.6 - 0.2)); } return new THREE.LatheGeometry(pts, 10); })();
function flame(scale = 1, glowSize = 1.4) {
  const g = new THREE.Group();
  const outer = mesh(FLAME_GEO, basic('#ff8a1e', { transparent: true, opacity: 0.9, fog: false }), 0, 0, 0, g);
  const inner = mesh(FLAME_GEO, basic('#fff2a8', { fog: false }), 0, 0.02, 0, g); inner.scale.setScalar(0.55);
  const gl = glow('#ffa040', glowSize); gl.position.y = 0.4; g.add(gl);
  g.scale.setScalar(scale); g.userData = { outer, inner, gl, base: scale };
  return g;
}
function flicker(f, t, k = 1) {
  const u = f.userData, n = Math.sin(t * 23.1) * 0.08 + Math.sin(t * 37.7) * 0.06 + Math.sin(t * 9.3) * 0.05;
  f.scale.set(u.base * k * (1 - n * 0.5), u.base * k * (1 + n), u.base * k * (1 - n * 0.5));
  f.rotation.z = Math.sin(t * 13) * 0.08;
}
// A little clay diya with its flame, the lamp of every gate and ghat.
function diya(lit, s = 1) {
  const g = new THREE.Group();
  const bowl = mesh(sph(0.16, 10), lam('#8a3e22'), 0, 0, 0, g); bowl.scale.set(1, 0.45, 1.25);
  if (lit) { const f = flame(0.11, 1.1); f.position.set(0, 0.05, 0.13); g.add(f); g.userData.flame = f; }
  g.scale.setScalar(s); return g;
}

// ---- The sky: gradient dome, stars, moon and a painted skyline for each land ------------------
const skyGroup = new THREE.Group();
function skyTex(cols) {
  return canvasTex(4, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, cols[0]); r.addColorStop(0.55, cols[1]); r.addColorStop(1, cols[2]); g.fillStyle = r; g.fillRect(0, 0, w, h); });
}
function skylineTex(kind, col) {
  return canvasTex(2048, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = col;
    const s = kind.length * 97;
    const hills = (amp, base, freq, salt) => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * freq + salt) * Math.sin(x * freq * 2.3 + salt * 2))); g.lineTo(w, h); g.fill(); };
    const shikhara = (x, b, hh, ww) => { g.beginPath(); g.moveTo(x - ww / 2, b); g.quadraticCurveTo(x - ww * 0.42, b - hh * 0.7, x, b - hh); g.quadraticCurveTo(x + ww * 0.42, b - hh * 0.7, x + ww / 2, b); g.fill(); g.fillRect(x - 1.5, b - hh - 14, 3, 14); g.beginPath(); g.arc(x, b - hh - 3, 5, 0, 7); g.fill(); };
    if (kind === 'kashi') { for (let i = 0; i < 26; i++) { const x = 40 + i * 78 + hrand(s + i) * 30; shikhara(x, h - 40, 60 + hrand(s + i * 3) * 90, 40 + hrand(i) * 30); g.fillRect(x - 40, h - 60, 80, 60); } }
    else if (kind === 'forest') { for (let i = 0; i < 160; i++) { const x = hrand(s + i) * w, hh = 60 + hrand(i * 3) * 110; g.beginPath(); g.ellipse(x, h - hh * 0.6, 20 + hrand(i) * 26, hh * 0.5, 0, 0, 7); g.fill(); } g.fillRect(0, h - 60, w, 60); }
    else if (kind === 'hills' || kind === 'field') { hills(150, h - 30, 0.004, s); g.globalAlpha = 0.6; hills(90, h - 10, 0.009, s * 2); g.globalAlpha = 1; if (kind === 'field') for (let i = 0; i < 40; i++) { const x = hrand(s + i) * w; g.fillRect(x, h - 120, 3, 80); g.beginPath(); g.moveTo(x + 3, h - 120); g.lineTo(x + 30, h - 110); g.lineTo(x + 3, h - 100); g.fill(); } }
    else if (kind === 'lanka') { for (let i = 0; i < 30; i++) { const x = 30 + i * 68, b = h - 30, hh = 70 + hrand(s + i) * 110; g.fillRect(x - 24, b - hh, 48, hh); g.beginPath(); g.arc(x, b - hh, 24, Math.PI, 0); g.fill(); g.fillRect(x - 2, b - hh - 44, 4, 22); } }
    else if (kind === 'sea') { for (let i = 0; i < 12; i++) { const x = 1100 + i * 80; shikhara(x, h - 40, 70 + hrand(i) * 60, 46); g.fillRect(x - 40, h - 70, 80, 70); } }
    else if (kind === 'peaks') { g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 16; i++) { const x = i * w / 16; g.lineTo(x - 60, h - 60 - hrand(s + i) * 60); g.lineTo(x, h - 120 - hrand(s + i * 3) * 120); } g.lineTo(w, h); g.fill(); g.fillStyle = 'rgba(240,248,255,.55)'; for (let i = 0; i <= 16; i++) { const x = i * w / 16, top = h - 120 - hrand(s + i * 3) * 120; g.beginPath(); g.moveTo(x, top); g.lineTo(x - 22, top + 40); g.lineTo(x + 18, top + 36); g.fill(); } }
    else if (kind === 'shambhala') { hills(170, h - 20, 0.003, s); g.fillStyle = 'rgba(255,220,255,.5)'; for (let i = 0; i < 18; i++) { const x = 60 + i * 112; g.beginPath(); g.moveTo(x, h - 230 - hrand(i) * 60); g.lineTo(x + 10, h - 90); g.lineTo(x - 10, h - 90); g.fill(); } }
  });
}
const SKY = { dome: null, line: null, stars: null, moon: null };
function buildSky() {
  SKY.dome = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false }));
  skyGroup.add(SKY.dome);
  const sp = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) { const a = hrand(i) * Math.PI * 2, e = 0.12 + hrand(i * 3) * 1.3; sp.set([Math.cos(a) * Math.cos(e) * 560, Math.sin(e) * 560, Math.sin(a) * Math.cos(e) * 560], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  SKY.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff6e0', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
  skyGroup.add(SKY.stars);
  SKY.moon = glow('#fff1d0', 70, 0.9); SKY.moon.position.set(-160, 190, -480); skyGroup.add(SKY.moon);
  const disc = mesh(new THREE.CircleGeometry(16, 24), basic('#fff6e2', { fog: false }), -160, 190, -478, skyGroup); disc.lookAt(0, 0, 0);
  SKY.line = new THREE.Mesh(new THREE.CylinderGeometry(420, 420, 110, 48, 1, true, Math.PI * 0.55, Math.PI * 0.9), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  SKY.line.position.y = 30; skyGroup.add(SKY.line);
}
const skyCache = {};
function setSky(land) {
  const L = LANDS[land];
  const c = skyCache[land] || (skyCache[land] = { dome: skyTex(L.sky), line: skylineTex(L.sky2, shade(L.fog, -0.35)) });
  SKY.dome.material.map = c.dome; SKY.dome.material.needsUpdate = true;
  c.line.wrapS = THREE.ClampToEdgeWrapping; c.line.repeat.set(1, 1);
  SKY.line.material.map = c.line; SKY.line.material.needsUpdate = true;
  SKY.stars.material.opacity = land === 5 ? 0.45 : 0.85;
}
function shade(hex, k) { const c = new THREE.Color(hex); return '#' + (k < 0 ? c.multiplyScalar(1 + k) : c.lerp(new THREE.Color('#fff'), k)).getHexString(); }

// ---- The runner: a young temple messenger carrying the akhand jyoti ---------------------------
function buildRunner() {
  const R = new THREE.Group(), body = new THREE.Group(); R.add(body);
  const O = () => OUTFITS[save.outfit] || OUTFITS[0];
  const skin = lam('#b07850'), hair = lam('#1a1210');
  const parts = {};
  const limb = (len, r, m) => { const g = new THREE.Group(); mesh(cyl(r, r * 0.85, len, 8), m, 0, -len / 2, 0, g); return g; };
  // hips and legs (dhoti)
  parts.hip = new THREE.Group(); parts.hip.position.y = 0.92; body.add(parts.hip);
  parts.dhotiM = lam('#f4ead2');
  mesh(cyl(0.2, 0.24, 0.3, 10), parts.dhotiM, 0, -0.02, 0, parts.hip);
  parts.legL = limb(0.46, 0.085, parts.dhotiM); parts.legL.position.set(-0.11, -0.1, 0); parts.hip.add(parts.legL);
  parts.legR = limb(0.46, 0.085, parts.dhotiM); parts.legR.position.set(0.11, -0.1, 0); parts.hip.add(parts.legR);
  for (const leg of [parts.legL, parts.legR]) {
    const shin = limb(0.42, 0.06, skin); shin.position.y = -0.46; leg.add(shin); leg.userData.shin = shin;
    mesh(box(0.11, 0.06, 0.22), lam('#5a3a22'), 0, -0.44, -0.05, shin); // sandal and foot
  }
  // torso (kurta), sash, scarf
  parts.torso = new THREE.Group(); parts.torso.position.y = 0.95; body.add(parts.torso);
  parts.kurtaM = lam('#e8782a');
  const chest = mesh(cyl(0.2, 0.22, 0.52, 10), parts.kurtaM, 0, 0.27, 0, parts.torso); chest.scale.z = 0.75;
  parts.scarfM = lam('#c8352a');
  const scarf = mesh(tor(0.2, 0.045, 14), parts.scarfM, 0, 0.46, 0, parts.torso); scarf.rotation.x = Math.PI / 2 + 0.2; scarf.scale.set(1, 0.8, 1);
  parts.tail = mesh(box(0.1, 0.5, 0.03), parts.scarfM, 0.08, 0.3, 0.17, parts.torso); parts.tail.rotation.x = 0.4; // flutters behind
  parts.bandM = lam('#d9a53a');
  mesh(cyl(0.225, 0.225, 0.06, 10), parts.bandM, 0, 0.03, 0, parts.torso).scale.z = 0.78;
  // head: face, hair with a small topknot, tilak
  const head = new THREE.Group(); head.position.y = 0.66; parts.torso.add(head); parts.head = head;
  mesh(cyl(0.06, 0.07, 0.1, 8), skin, 0, -0.06, 0, head);
  mesh(sph(0.15, 14), skin, 0, 0.1, 0, head);
  const hr = mesh(sph(0.155, 14), hair, 0, 0.14, 0.02, head); hr.scale.set(1, 0.78, 1);
  mesh(sph(0.06, 8), hair, 0, 0.26, 0.08, head);
  mesh(box(0.016, 0.05, 0.01), lam('#d42a1a'), 0, 0.15, -0.148, head);
  // arms: the left swings, the right carries the lamp in front
  parts.armL = limb(0.34, 0.055, skin); parts.armL.position.set(-0.25, 0.5, 0); parts.torso.add(parts.armL);
  const foreL = limb(0.3, 0.048, skin); foreL.position.y = -0.34; parts.armL.add(foreL); parts.armL.userData.fore = foreL;
  parts.armR = limb(0.34, 0.055, skin); parts.armR.position.set(0.25, 0.5, 0); parts.torso.add(parts.armR);
  const foreR = limb(0.3, 0.048, skin); foreR.position.y = -0.34; parts.armR.add(foreR); parts.armR.userData.fore = foreR;
  // the lamp, held out ahead at chest height
  const lamp = new THREE.Group(); lamp.position.set(0.16, 1.28, -0.42); R.add(lamp); parts.lamp = lamp;
  parts.lampM = lam('#9a4a28');
  const dish = mesh(sph(0.13, 14), parts.lampM, 0, 0, 0, lamp); dish.scale.set(1.25, 0.42, 1);
  mesh(tor(0.13, 0.018, 16), parts.lampM, 0, 0.02, 0, lamp).rotation.x = Math.PI / 2;
  mesh(cone(0.04, 0.08, 6), parts.lampM, 0.15, 0.02, 0, lamp).rotation.z = -Math.PI / 2;
  parts.flame = flame(0.14, 1.6); parts.flame.position.set(0.15, 0.05, 0); lamp.add(parts.flame);
  parts.halo = glow('#ff9a3a', 3.5, 0.55); parts.halo.position.set(0.15, 0.2, 0); lamp.add(parts.halo);
  parts.shield = new THREE.Mesh(sph(1.15, 18), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  parts.shield.position.y = 0.9; R.add(parts.shield);
  const shadow = mesh(new THREE.CircleGeometry(0.42, 16), basic('#000', { transparent: true, opacity: 0.4, depthWrite: false }), 0, 0.02, 0, R); shadow.rotation.x = -Math.PI / 2; parts.shadow = shadow;
  R.userData = parts;
  R.userData.dress = () => { const o = O(); parts.kurtaM.color.set(o.kurta); parts.dhotiM.color.set(o.dhoti); parts.scarfM.color.set(o.scarf); parts.bandM.color.set(o.band); parts.lampM.color.set((LAMPS[save.lamp] || LAMPS[0]).col); };
  R.userData.dress();
  return R;
}
// pose: run phase, airborne height, slide share (0..1), stumble (0..1)
function poseRunner(R, t, phase, air, slide, stumble, idle) {
  const p = R.userData, s = Math.sin(phase), c = Math.cos(phase);
  const k = idle ? 0.15 : 1;
  p.legL.rotation.x = s * 0.9 * k; p.legR.rotation.x = -s * 0.9 * k;
  p.legL.userData.shin.rotation.x = -(Math.max(0, -c) * 1.1 * k + 0.1); p.legR.userData.shin.rotation.x = -(Math.max(0, c) * 1.1 * k + 0.1);
  p.armL.rotation.x = -s * 0.8 * k; p.armL.userData.fore.rotation.x = 0.6;
  p.armR.rotation.x = 1.1 + s * 0.06; p.armR.userData.fore.rotation.x = 0.45; p.armR.rotation.z = 0.15;
  p.torso.rotation.x = -0.12 * k; p.torso.position.y = 0.95 + Math.abs(c) * 0.05 * k;
  if (air > 0.05) { p.legL.rotation.x = 0.9; p.legR.rotation.x = -0.4; p.legL.userData.shin.rotation.x = -1.5; p.legR.userData.shin.rotation.x = -1.2; p.armL.rotation.x = 2.2; }
  R.children[0].rotation.x = slide * 1.05 + stumble * 0.35;
  R.children[0].position.y = -slide * 0.35; R.children[0].position.z = -slide * 0.25;
  p.lamp.position.y = 1.28 - slide * 0.72 + Math.abs(c) * 0.03 * k; p.lamp.position.z = -0.42 - slide * 0.25;
  p.tail.rotation.x = 0.5 + Math.sin(t * 14) * 0.25;
  p.head.rotation.y = idle ? Math.sin(t * 0.8) * 0.25 : 0;
}

// ---- Andhkaar, the storm asura of darkness that chases you ------------------------------------
function buildAndhkaar() {
  const A = new THREE.Group(), puffs = [];
  const dark = new THREE.SpriteMaterial({ map: SMOKE, color: '#0a0510', transparent: true, opacity: 0.92, depthWrite: false, fog: false });
  const mid = new THREE.SpriteMaterial({ map: SMOKE, color: '#4a2260', transparent: true, opacity: 0.7, depthWrite: false, fog: false });
  for (let i = 0; i < 34; i++) {
    const a = hrand(i) * Math.PI * 2, r = 1.2 + hrand(i * 3) * 3.2, y = 0.8 + hrand(i * 5) * 5.8;
    const m = new THREE.Sprite(i % 4 ? dark : mid); A.add(m);
    const sc = 2.6 + hrand(i * 7) * 3; m.scale.setScalar(sc); puffs.push({ m, a, r, y, sc, sp: 0.4 + hrand(i * 11) });
  }
  // the face: a brow ridge, two ember eyes and a jagged maw
  const face = new THREE.Group(); face.position.set(0, 4.4, -3.4); A.add(face);
  const eyeM = new THREE.MeshBasicMaterial({ color: '#ff5a1a', fog: false });
  [-0.85, 0.85].forEach(x => { const e = mesh(sph(0.24, 10), eyeM, x, 0, 0, face); e.scale.set(1.4, 0.6, 0.5); const gl = glow('#ff4a10', 2.6, 0.9); gl.position.set(x, 0, 0.1); face.add(gl); });
  const maw = mesh(new THREE.TorusGeometry(0.7, 0.12, 6, 12, Math.PI), new THREE.MeshBasicMaterial({ color: '#ff3a10', transparent: true, opacity: 0.6, fog: false }), 0, -0.9, 0, face); maw.rotation.z = Math.PI;
  // grasping arms of smoke
  const arms = [];
  [-1, 1].forEach(sd => { const arm = new THREE.Group(); arm.position.set(sd * 2.4, 3.5, -0.5); A.add(arm); for (let i = 0; i < 6; i++) { const m = new THREE.Sprite(dark); m.position.set(sd * i * 0.55, -i * 0.25, -i * 0.4); m.scale.setScalar(1.6 - i * 0.18); arm.add(m); } arms.push({ arm, sd }); });
  A.userData = { puffs, face, arms };
  return A;
}
function animAndhkaar(A, t, rage) {
  const u = A.userData;
  u.puffs.forEach((p, i) => { const a = p.a + t * p.sp * 0.6; p.m.position.set(Math.cos(a) * p.r, p.y + Math.sin(t * 1.3 + i) * 0.3, Math.sin(a) * p.r * 0.5); p.m.scale.setScalar(p.sc * (1 + Math.sin(t * 2 + i) * 0.12)); p.m.material.rotation = t * 0.2 + i; });
  u.arms.forEach(({ arm, sd }) => { arm.rotation.z = sd * (0.3 + Math.sin(t * 2.2 + sd) * 0.25 + rage * 0.3); arm.rotation.x = -0.3 - rage * 0.5; });
  u.face.scale.setScalar(1 + rage * 0.25 + Math.sin(t * 5) * 0.03);
}
