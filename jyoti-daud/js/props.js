// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does carrying a fragile lamp flame through a lane runner, where the flame is both your life and your light, make each run tense enough to chase across eight mythic lands?
// Date: 2026-12-14
// props.js: every obstacle, scenery piece, ghee drop, diya gate and finish, each its own silhouette, built from shapes.
'use strict';

const WOOD = () => lam('#6a4428'), DARKWOOD = () => lam('#3e2616'), BRASS = () => lam('#c9973a', { emissive: '#3a2400' });
const STONE = c => lam(c || '#8f7a64');
function pole(g, x, h, m, r = 0.06) { mesh(cyl(r, r * 1.15, h, 8), m || WOOD(), x, h / 2, 0, g); }
function marigoldString(g, x0, x1, y, sag, n = 14) {
  const o = lam('#ff9a1a', { emissive: '#4a2000' }), yl = lam('#ffd23a', { emissive: '#4a3a00' });
  for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), yy = y - Math.sin(Math.PI * t) * sag; mesh(sph(0.075, 7), i % 2 ? o : yl, x, yy, 0, g); }
}

// ---- Obstacles: low (jump), high (slide), block (change lane) --------------------------------
const OBST = {
  // Kashi
  boat(g) { const hull = mesh(cyl(0.9, 0.9, 2.0, 14, ), lam('#5a3a24'), 0, 0.15, 0, g); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 0.8); mesh(box(2.1, 0.08, 1.5), lam('#7a5232'), 0, 0.75, 0, g); mesh(box(0.08, 0.1, 1.5), lam('#d0a050'), -0.6, 0.85, 0, g); mesh(box(0.08, 0.1, 1.5), lam('#d0a050'), 0.6, 0.85, 0, g); const prow = mesh(cone(0.25, 0.9, 6), lam('#5a3a24'), 0, 1.2, -0.6, g); prow.rotation.x = -0.5; g.userData.h = 1.6; },
  diyatray(g) { mesh(cyl(0.85, 0.95, 0.18, 18), BRASS(), 0, 0.09, 0, g); mesh(cyl(0.55, 0.6, 0.2, 16), BRASS(), 0, 0.28, 0, g); mesh(cyl(0.12, 0.16, 0.28, 8), BRASS(), 0, 0.5, 0, g); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, d = diya(true, 1); d.position.set(Math.cos(a) * 0.72, 0.2, Math.sin(a) * 0.72); g.add(d); } const d = diya(true, 1.3); d.position.y = 0.66; g.add(d); },
  garland(g) { pole(g, -1.05, 2.4, lam('#c8a060')); pole(g, 1.05, 2.4, lam('#c8a060')); mesh(box(2.2, 0.05, 0.05), lam('#c8a060'), 0, 2.35, 0, g); marigoldString(g, -1.05, 1.05, 1.5, 0.12, 16); marigoldString(g, -1.05, 1.05, 1.32, 0.08, 16); for (let i = -2; i <= 2; i++) { const b = mesh(cone(0.07, 0.14, 8), BRASS(), i * 0.38, 1.12, 0, g); b.rotation.x = Math.PI; } },
  umbrella(g) { pole(g, 0, 2.6, lam('#c8a060'), 0.05); const top = mesh(cone(1.25, 0.55, 12), lam('#d8c08a'), 0, 2.5, 0, g); for (let i = 0; i < 12; i++) mesh(box(0.03, 0.03, 1.2), lam('#8a6a3a'), 0, 2.3, 0, g).rotation.y = i * Math.PI / 6; mesh(box(1.7, 0.4, 1.4), lam('#7a5a3a'), 0, 0.2, 0, g); mesh(box(1.6, 0.06, 1.3), lam('#c03a2a'), 0, 0.43, 0, g); const bk = mesh(box(0.3, 0.3, 0.2), lam('#d8b860'), 0.4, 0.6, 0, g); },
  // Panchavati
  log(g) { const l = mesh(cyl(0.32, 0.36, 2.1, 12), lam('#5a3a22'), 0, 0.34, 0, g); l.rotation.z = Math.PI / 2; [-1.05, 1.05].forEach(x => { const e = mesh(new THREE.CircleGeometry(0.31, 12), lam('#a0784a'), x, 0.34, 0, g); e.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2; }); mesh(sph(0.12, 6), lam('#3e5a22'), 0.3, 0.66, 0, g); },
  roots(g) { for (let i = 0; i < 6; i++) { const r = mesh(tor(0.32 + i * 0.03, 0.07, 10), lam('#4a3020'), -0.9 + i * 0.36, 0.05, (hrand(i) - 0.5) * 0.5, g); r.rotation.set(0, Math.PI / 2, 0); r.scale.y = 1.2; } mesh(box(2, 0.25, 0.4), lam('#3a2616'), 0, 0.12, 0, g); },
  branch(g) { const b = mesh(cyl(0.16, 0.24, 3.2, 8), lam('#4a3020'), 0.2, 1.55, 0, g); b.rotation.z = Math.PI / 2 - 0.12; for (let i = 0; i < 5; i++) { const lf = mesh(sph(0.42, 7), lam('#2e5a24'), -1 + i * 0.55, 1.75 + hrand(i) * 0.3, (hrand(i * 3) - 0.5) * 0.4, g); lf.scale.y = 0.6; } mesh(cyl(0.3, 0.4, 3, 8), lam('#4a3020'), 1.5, 1.5, 0, g); },
  trunk(g) { mesh(cyl(0.6, 0.85, 3.4, 10), lam('#4e3422'), 0, 1.7, 0, g); for (let i = 0; i < 4; i++) { const r = mesh(cone(0.25, 0.9, 6), lam('#4e3422'), Math.cos(i * 1.6) * 0.8, 0.2, Math.sin(i * 1.6) * 0.8, g); r.rotation.z = Math.cos(i * 1.6) * 1.2; r.rotation.x = -Math.sin(i * 1.6) * 1.2; } mesh(sph(1.6, 9), lam('#2a4a22'), 0, 4, 0, g); },
  deer(g) { const c = lam('#a8683a'), w = lam('#f0e0c8'); const b = mesh(sph(0.45, 10), c, 0, 1.05, 0, g); b.scale.set(1.6, 0.85, 0.8); for (let i = 0; i < 7; i++) mesh(sph(0.06, 6), w, -0.5 + i * 0.16, 1.32, hrand(i) * 0.3 - 0.15, g); [[-0.5, 0.18], [-0.45, -0.18], [0.5, 0.18], [0.45, -0.18]].forEach(([x, z]) => mesh(cyl(0.05, 0.04, 0.85, 6), c, x, 0.45, z, g)); const nk = mesh(cyl(0.13, 0.16, 0.6, 8), c, 0.7, 1.4, 0, g); nk.rotation.z = -0.6; mesh(sph(0.19, 8), c, 0.95, 1.7, 0, g); [-0.08, 0.08].forEach(z => { const a = mesh(cyl(0.02, 0.03, 0.5, 5), lam('#d8c8a0'), 0.95, 2.0, z * 2, g); a.rotation.x = z * 4; }); g.userData.moving = 'cross'; },
  // Kishkindha
  boulder(g) { const b = mesh(geo('dodec', () => new THREE.DodecahedronGeometry(1.1, 0)), lam('#7a6a5e', { flatShading: true }), 0, 1, 0, g); b.scale.set(1, 0.95, 0.9); mesh(geo('dodec', () => new THREE.DodecahedronGeometry(1.1, 0)), lam('#6a5a50', { flatShading: true }), 0.6, 0.4, 0.3, g).scale.setScalar(0.4); },
  rocks(g) { for (let i = 0; i < 5; i++) { const r = mesh(geo('ico', () => new THREE.IcosahedronGeometry(0.4, 0)), lam('#857262', { flatShading: true }), -0.8 + i * 0.4, 0.22, (hrand(i) - 0.5) * 0.5, g); r.scale.set(1, 0.6 + hrand(i * 3) * 0.4, 1); } },
  vines(g) { const top = mesh(box(2.3, 0.6, 1), lam('#6a5a4e'), 0, 2.4, 0, g); [-1.15, 1.15].forEach(x => mesh(box(0.4, 2.4, 1), lam('#6a5a4e'), x, 1.2, 0, g)); for (let i = 0; i < 9; i++) { const v = mesh(cyl(0.035, 0.03, 1.1, 5), lam('#3e6a2a'), -0.9 + i * 0.22, 1.65, 0, g); mesh(sph(0.08, 6), lam('#4e8a32'), -0.9 + i * 0.22, 1.15, 0, g); } },
  // Lanka
  stall(g) { mesh(box(1.9, 0.9, 1.2), lam('#8a5a2a'), 0, 0.45, 0, g); [-0.85, 0.85].forEach(x => pole(g, x, 2.4, BRASS(), 0.05)); const can = mesh(box(2.1, 0.08, 1.5), lam('#b02a3a'), 0, 2.4, 0, g); can.rotation.x = 0.15; for (let i = 0; i < 6; i++) mesh(sph(0.16, 8), lam(['#f0c040', '#e86a2a', '#c0303a'][i % 3], { emissive: '#2a1400' }), -0.7 + i * 0.28, 1.02, 0, g); },
  spears(g) { [-1, 1].forEach(sd => { const st = mesh(cyl(0.18, 0.24, 0.5, 8), BRASS(), sd * 1.05, 0.25, 0, g); const sp = mesh(cyl(0.03, 0.03, 2.6, 6), lam('#6a4a2a'), sd * 0.2, 1.55, 0, g); sp.rotation.z = sd * 1.05; const tip = mesh(cone(0.08, 0.3, 6), lam('#e8e0d0', { emissive: '#222' }), -sd * 0.95, 2.05, 0, g); tip.rotation.z = sd * 1.05; }); mesh(box(2.2, 0.12, 0.12), lam('#c9973a'), 0, 1.38, 0, g); },
  pots(g) { for (let i = 0; i < 5; i++) { const p = new THREE.Group(); p.position.set(-0.8 + i * 0.4, 0, (hrand(i) - 0.5) * 0.4); g.add(p); const b = mesh(sph(0.22, 10), BRASS(), 0, 0.22, 0, p); b.scale.y = 0.9; mesh(cyl(0.09, 0.12, 0.14, 8), BRASS(), 0, 0.44, 0, p); } for (let i = 0; i < 8; i++) mesh(cyl(0.05, 0.05, 0.015, 8), lam('#ffd860', { emissive: '#4a3000' }), (hrand(i) - 0.5) * 1.8, 0.02, (hrand(i * 3) - 0.5) * 0.8, g); },
  firejet(g) { mesh(cyl(0.6, 0.75, 0.5, 12), lam('#8a6a2a'), 0, 0.25, 0, g); mesh(tor(0.55, 0.06, 16), BRASS(), 0, 0.5, 0, g).rotation.x = Math.PI / 2; const f = flame(1.1, 3.6); f.position.y = 0.5; g.add(f); g.userData.fire = f; },
  // Kurukshetra
  wheel(g) { const w = new THREE.Group(); w.position.y = 1.1; w.rotation.z = 0.25; g.add(w); mesh(tor(1.0, 0.09, 20), lam('#5a3a22'), 0, 0, 0, w); for (let i = 0; i < 8; i++) { const sp = mesh(cyl(0.035, 0.035, 2, 5), lam('#6a4428'), 0, 0, 0, w); sp.rotation.z = i * Math.PI / 8; } mesh(cyl(0.18, 0.18, 0.3, 10), lam('#c9973a'), 0, 0, 0, w).rotation.x = Math.PI / 2; mesh(box(1.6, 0.3, 0.6), lam('#5a3a22'), 0.4, 0.12, 0.3, g); },
  arrowbed(g) { for (let i = 0; i < 16; i++) { const a = mesh(cyl(0.015, 0.015, 0.75, 4), lam('#7a5a32'), (hrand(i) - 0.5) * 1.9, 0.3, (hrand(i * 3) - 0.5) * 0.8, g); a.rotation.set((hrand(i * 5) - 0.5) * 0.6, 0, (hrand(i * 7) - 0.5) * 0.6); const f = mesh(box(0.08, 0.12, 0.01), lam('#e8e0d0'), a.position.x, 0.6, a.position.z, g); f.rotation.copy(a.rotation); } mesh(box(1.9, 0.08, 0.8), lam('#4a3020'), 0, 0.04, 0, g); },
  flagpole(g) { const p = mesh(cyl(0.07, 0.07, 3.6, 8), lam('#6a4428'), -0.1, 1.45, 0, g); p.rotation.z = Math.PI / 2 - 0.08; const fl = mesh(box(1.2, 0.7, 0.03), lam('#c83a1a'), 0.6, 1.0, 0, g); mesh(sph(0.12, 8), BRASS(), 0.5, 1.0, 0.03, g); mesh(box(0.5, 1.6, 0.5), lam('#5a3a22'), 1.25, 0.8, 0, g); mesh(box(0.4, 0.4, 0.4), lam('#5a3a22'), -1.2, 0.2, 0, g); },
  chariot(g) { mesh(box(1.7, 1.0, 1.6), lam('#6a4428'), 0, 0.85, 0, g); mesh(box(1.8, 0.12, 1.7), lam('#c9973a'), 0, 1.4, 0, g); const w = mesh(tor(0.6, 0.07, 14), lam('#4a3020'), -0.95, 0.6, 0, g); w.rotation.y = Math.PI / 2; const w2 = mesh(tor(0.6, 0.07, 14), lam('#4a3020'), 0.95, 0.3, 0.2, g); w2.rotation.set(1.2, Math.PI / 2, 0); const fl = mesh(cyl(0.03, 0.03, 1.6, 5), WOOD(), 0.5, 2.2, 0, g); mesh(box(0.5, 0.35, 0.02), lam('#e8b02a'), 0.75, 2.8, 0, g); },
  // Dwarka
  wave(g) { const m = mat('wave', () => new THREE.MeshLambertMaterial({ color: '#3a8aaa', transparent: true, opacity: 0.85, emissive: '#0a2a3a' })); const c = mesh(cyl(0.45, 0.45, 2.2, 14), m, 0, 0.35, 0, g); c.rotation.z = Math.PI / 2; c.scale.set(1, 1, 1.4); for (let i = 0; i < 10; i++) mesh(sph(0.1, 6), basic('#e8fbff', { transparent: true, opacity: 0.9 }), -1 + i * 0.22, 0.72, 0.1, g); g.userData.wave = c; },
  coral(g) { const r = mesh(geo('dodec', () => new THREE.DodecahedronGeometry(1.1, 0)), lam('#6a7a7a', { flatShading: true }), 0, 0.9, 0, g); r.scale.set(0.95, 0.9, 0.8); for (let i = 0; i < 4; i++) mesh(cone(0.12, 0.5, 6), lam('#e8806a'), -0.5 + i * 0.35, 1.7 + hrand(i) * 0.2, 0, g); const sh = mesh(cone(0.2, 0.5, 10), lam('#f4ead8'), 0.5, 0.35, 0.7, g); sh.rotation.z = 1.3; },
  net(g) { pole(g, -1.05, 2.5); pole(g, 1.05, 2.5); const n = mesh(geo('net', () => new THREE.PlaneGeometry(2.1, 1.1, 8, 4)), mat('netw', () => new THREE.MeshBasicMaterial({ color: '#d8c8a0', wireframe: true })), 0, 1.75, 0, g); for (let i = 0; i < 6; i++) mesh(sph(0.07, 6), lam('#e8a03a'), -0.9 + i * 0.36, 1.2, 0, g); },
  // Kailash
  icepillar(g) { const im = lam('#a8d0f0', { emissive: '#1a3050', transparent: true, opacity: 0.92 }); const p = mesh(geo('icep', () => new THREE.CylinderGeometry(0.5, 0.85, 3, 6)), im, 0, 1.5, 0, g); mesh(cone(0.5, 0.9, 6), im, 0, 3.4, 0, g); mesh(cyl(0.9, 1.0, 0.3, 8), lam('#eef4ff'), 0, 0.12, 0, g); },
  drift(g) { const s = lam('#eef4ff'); for (let i = 0; i < 4; i++) { const d = mesh(sph(0.55, 10), s, -0.75 + i * 0.5, 0.05, 0, g); d.scale.set(1, 0.75, 1.1); } },
  icicles(g) { const im = lam('#c8e4ff', { emissive: '#1a3050' }); mesh(box(2.3, 0.6, 1.1), lam('#dfe8f4'), 0, 2.35, 0, g); [-1.15, 1.15].forEach(x => mesh(box(0.45, 2.4, 1.1), lam('#b8c8dc'), x, 1.2, 0, g)); for (let i = 0; i < 10; i++) { const c = mesh(cone(0.07, 0.55 + hrand(i) * 0.35, 6), im, -0.95 + i * 0.21, 1.75, 0, g); c.rotation.x = Math.PI; } },
  snowball(g) { const b = mesh(sph(1.0, 14), lam('#eef4ff'), 0, 1.0, 0, g); for (let i = 0; i < 6; i++) mesh(sph(0.25, 6), lam('#d8e4f4'), Math.cos(i) * 0.9, 1 + Math.sin(i * 2) * 0.6, Math.sin(i) * 0.6, g); g.userData.roll = b; g.userData.moving = 'roll'; },
  // Shambhala
  crystal(g) { const cm = lam('#b89aff', { emissive: '#3a1a7a', transparent: true, opacity: 0.9 }); const c = mesh(geo('oct', () => new THREE.OctahedronGeometry(0.8, 0)), cm, 0, 1.6, 0, g); c.scale.set(0.9, 2.1, 0.9); mesh(geo('oct', () => new THREE.OctahedronGeometry(0.8, 0)), lam('#7ad8ff', { emissive: '#103a5a' }), 0.6, 0.6, 0.2, g).scale.set(0.4, 0.9, 0.4); const gl = glow('#c8a0ff', 3.2, 0.5); gl.position.y = 1.6; g.add(gl); },
  jewels(g) { const cols = ['#ff5aa0', '#5affd8', '#ffd84a', '#7a8aff']; for (let i = 0; i < 7; i++) { const j = mesh(geo('ico', () => new THREE.IcosahedronGeometry(0.4, 0)), lam(cols[i % 4], { emissive: shade(cols[i % 4], -0.75) }), -0.85 + i * 0.28, 0.2, (hrand(i) - 0.5) * 0.5, g); j.scale.setScalar(0.45 + hrand(i * 3) * 0.35); } mesh(cyl(1, 1.05, 0.1, 16), lam('#e6e2f0'), 0, 0.05, 0, g); },
  arch(g) { const am = lam('#e6dcff', { emissive: '#2a1a4a' }); const a = mesh(geo('archT', () => new THREE.TorusGeometry(1.05, 0.14, 8, 20, Math.PI)), am, 0, 1.35, 0, g); [-1.05, 1.05].forEach(x => mesh(cyl(0.14, 0.18, 1.35, 8), am, x, 0.67, 0, g)); mesh(box(2.1, 0.22, 0.22), lam('#ffd860', { emissive: '#3a2a00' }), 0, 1.3, 0, g); for (let i = 0; i < 5; i++) { const c = mesh(geo('oct', () => new THREE.OctahedronGeometry(0.8, 0)), lam('#7ad8ff', { emissive: '#103a5a' }), -0.8 + i * 0.4, 1.12, 0, g); c.scale.set(0.12, 0.25, 0.12); } },
};
// Where each kind blocks: low ones are cleared by a jump, high ones by a slide.
const KIND_TYPE = {};
LANDS.forEach(L => L.kinds.forEach(([k, t]) => { KIND_TYPE[k] = t; }));
function buildObstacle(kind) { const g = new THREE.Group(); OBST[kind](g); g.userData.kind = kind; g.userData.type = KIND_TYPE[kind]; return g; }

// ---- Scenery beside the path ----------------------------------------------------------------
const PROPS = {
  temple(g, s) { const st = STONE('#9a7a5a'); mesh(box(4, 1.2, 4), st, 0, 0.6, 0, g); mesh(box(3.2, 2.2, 3.2), STONE('#a8865f'), 0, 2.3, 0, g); const tiers = 5; for (let i = 0; i < tiers; i++) { const r = 1.5 - i * 0.26; mesh(cyl(r * 0.85, r, 1.0, 8), STONE(i % 2 ? '#b08a62' : '#9a7a5a'), 0, 3.9 + i * 0.95, 0, g); } mesh(sph(0.35, 10), BRASS(), 0, 8.8, 0, g); mesh(cone(0.12, 0.6, 6), BRASS(), 0, 9.3, 0, g); const fl = mesh(box(0.7, 0.4, 0.02), lam('#e8641a'), 0.4, 9.9, 0, g); mesh(cyl(0.02, 0.02, 1.3, 4), WOOD(), 0.05, 9.7, 0, g); const door = mesh(box(1, 1.5, 0.05), basic('#ffb060'), 0, 1.95, 1.63, g); for (let i = -1; i <= 1; i += 2) { const d = diya(true, 1.6); d.position.set(i * 0.9, 1.25, 2.05); g.add(d); } },
  lampost(g) { mesh(cyl(0.12, 0.2, 3, 8), BRASS(), 0, 1.5, 0, g); for (let i = 0; i < 4; i++) { const t = mesh(cyl(0.36 - i * 0.07, 0.36 - i * 0.07, 0.05, 10), BRASS(), 0, 0.9 + i * 0.6, 0, g); for (let k = 0; k < 6 - i; k++) { const a = k / (6 - i) * Math.PI * 2, d = diya(true, 0.8); d.position.set(Math.cos(a) * (0.33 - i * 0.07), 0.95 + i * 0.6, Math.sin(a) * (0.33 - i * 0.07)); g.add(d); } } const gl = glow('#ffa040', 3.5, 0.6); gl.position.y = 2; g.add(gl); },
  chhatri(g) { mesh(box(3, 0.5, 3), STONE('#a88a66'), 0, 0.25, 0, g); [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([x, z]) => mesh(cyl(0.14, 0.16, 2.2, 8), STONE('#b8966e'), x, 1.6, z, g)); mesh(box(3.2, 0.3, 3.2), STONE('#9a7a5a'), 0, 2.85, 0, g); const d = mesh(sph(1.4, 12), STONE('#b8966e'), 0, 3.0, 0, g); d.scale.y = 0.8; mesh(cone(0.15, 0.6, 6), BRASS(), 0, 4.3, 0, g); },
  bellframe(g) { [-0.8, 0.8].forEach(x => pole(g, x, 2.6, DARKWOOD(), 0.08)); mesh(box(1.9, 0.12, 0.12), DARKWOOD(), 0, 2.55, 0, g); for (let i = -1; i <= 1; i++) { const b = mesh(cone(0.18, 0.32, 10, ), BRASS(), i * 0.45, 2.25, 0, g); } },
  tree(g, s) { const h = 3 + hrand(s) * 2.5; mesh(cyl(0.22, 0.38, h, 8), lam('#4a3222'), 0, h / 2, 0, g); for (let i = 0; i < 5; i++) { const c = mesh(sph(1.4 + hrand(s + i) * 0.8, 8), lam(i % 2 ? '#2a4a22' : '#355a28', { flatShading: true }), (hrand(s + i * 3) - 0.5) * 2.2, h + (hrand(s + i * 5) - 0.3) * 1.6, (hrand(s + i * 7) - 0.5) * 2.2, g); c.scale.y = 0.8; } },
  hut(g) { mesh(cyl(1.6, 1.7, 1.8, 10), lam('#8a6a4a'), 0, 0.9, 0, g); mesh(cone(2.3, 1.9, 10), lam('#a8884a'), 0, 2.7, 0, g); mesh(box(0.8, 1.3, 0.1), basic('#ffb060'), 0, 0.65, 1.65, g); const gl = glow('#ffa040', 2.5, 0.5); gl.position.set(0, 0.8, 1.9); g.add(gl); },
  bush(g, s) { for (let i = 0; i < 3; i++) mesh(sph(0.6 + hrand(s + i) * 0.4, 7), lam('#2e5226', { flatShading: true }), i * 0.6 - 0.6, 0.4, hrand(s + i * 3) - 0.5, g); },
  crag(g, s) { const c = mesh(geo('dodec', () => new THREE.DodecahedronGeometry(1.1, 0)), lam('#6e5c50', { flatShading: true }), 0, 1.4, 0, g); c.scale.set(2 + hrand(s) * 1.5, 2 + hrand(s * 3) * 3, 2); mesh(geo('dodec', () => new THREE.DodecahedronGeometry(1.1, 0)), lam('#5e4e44', { flatShading: true }), 1.5, 0.6, 1, g).scale.setScalar(1.3); },
  palm(g, s) { const h = 4 + hrand(s) * 2; const t = mesh(cyl(0.12, 0.2, h, 6), lam('#6a5a3a'), 0, h / 2, 0, g); t.rotation.z = 0.12; for (let i = 0; i < 7; i++) { const f = mesh(box(0.25, 0.04, 2.4), lam('#2e6a2a'), 0, h, 0, g); f.rotation.set(0.5, i * 0.9, 0); f.translateZ(1.0); } },
  cave(g) { const c = mesh(geo('dodec', () => new THREE.DodecahedronGeometry(1.1, 0)), lam('#5e4e44', { flatShading: true }), 0, 2, 0, g); c.scale.set(3.4, 2.4, 2.4); mesh(new THREE.CircleGeometry(1.1, 12), basic('#0a0606'), 0, 1.1, 2.4, g); },
  palace(g, s) { const gm = lam('#c9973a', { emissive: '#3a2000' }); const h = 4 + hrand(s) * 4; mesh(box(4, h, 4), lam('#b08030', { emissive: '#2a1800' }), 0, h / 2, 0, g); const d = mesh(sph(1.6, 12), gm, 0, h, 0, g); d.scale.y = 1.2; mesh(cone(0.2, 1.2, 6), gm, 0, h + 2.4, 0, g); for (let i = 0; i < 3; i++) mesh(box(0.6, 0.9, 0.05), basic('#ffd27a'), -1.2 + i * 1.2, h * 0.6, 2.03, g); },
  pillar(g) { const gm = lam('#d8a840', { emissive: '#3a2400' }); mesh(box(1, 0.4, 1), gm, 0, 0.2, 0, g); mesh(cyl(0.35, 0.4, 4.5, 10), gm, 0, 2.6, 0, g); mesh(box(1, 0.4, 1), gm, 0, 5, 0, g); const f = flame(0.5, 2.5); f.position.y = 5.3; g.add(f); g.userData.fire = f; },
  banner(g) { pole(g, 0, 5, BRASS(), 0.07); const b = mesh(box(1.2, 2.2, 0.03), lam('#a01a2a'), 0.65, 3.6, 0, g); mesh(sph(0.25, 10), lam('#f0c040', { emissive: '#4a3000' }), 0.65, 3.8, 0.03, g); },
  tent(g, s) { mesh(cone(2.2, 3, 8), lam(['#d8c8a0', '#b8a070', '#c8b080'][(s * 7 | 0) % 3]), 0, 1.5, 0, g); pole(g, 0, 3.8, WOOD(), 0.05); mesh(box(0.6, 0.4, 0.02), lam('#c83a1a'), 0.32, 3.6, 0, g); },
  flag(g) { pole(g, 0, 4.5, WOOD(), 0.06); const f = mesh(box(1.4, 0.9, 0.02), lam('#e8a02a'), 0.72, 4, 0, g); mesh(sph(0.18, 8), lam('#c83a1a'), 0.72, 4, 0.02, g); },
  chariotwreck(g) { mesh(box(2, 1, 1.8), lam('#5a3a22'), 0, 0.5, 0, g); const w = mesh(tor(0.8, 0.08, 14), lam('#4a3020'), 1.1, 0.4, 0, g); w.rotation.set(1.3, 0, 0.2); const w2 = mesh(tor(0.8, 0.08, 14), lam('#4a3020'), -1.1, 0.8, 0, g); w2.rotation.y = Math.PI / 2; },
  seapalace(g, s) { const wm = lam('#e8e0d0'); const h = 3 + hrand(s) * 3; mesh(box(4, h, 4), wm, 0, h / 2, 0, g); const d = mesh(sph(1.5, 12), lam('#3a7aaa'), 0, h, 0, g); d.scale.y = 1.1; mesh(cone(0.15, 1, 6), BRASS(), 0, h + 2, 0, g); for (let i = 0; i < 3; i++) mesh(box(0.5, 1, 0.05), basic('#ffd27a'), -1.2 + i * 1.2, h * 0.55, 2.03, g); },
  rockpile(g, s) { for (let i = 0; i < 4; i++) { const r = mesh(geo('dodec', () => new THREE.DodecahedronGeometry(1.1, 0)), lam('#5a6466', { flatShading: true }), (hrand(s + i) - 0.5) * 3, 0.5, (hrand(s + i * 3) - 0.5) * 3, g); r.scale.setScalar(0.6 + hrand(s + i * 5) * 0.8); } },
  peak(g, s) { const h = 10 + hrand(s) * 10; mesh(cone(6, h, 7), lam('#5a6a8a', { flatShading: true }), 0, h / 2, 0, g); mesh(cone(2.6, h * 0.42, 7), lam('#eef4ff', { flatShading: true }), 0, h * 0.79, 0, g); },
  pine(g, s) { mesh(cyl(0.15, 0.22, 1.4, 6), lam('#4a3222'), 0, 0.7, 0, g); for (let i = 0; i < 3; i++) { mesh(cone(1.3 - i * 0.35, 1.6, 8), lam('#1e3a2e'), 0, 1.6 + i * 1.0, 0, g); mesh(cone(1.0 - i * 0.3, 0.6, 8), lam('#eef4ff'), 0, 2.1 + i * 1.0, 0, g); } },
  cairn(g, s) { for (let i = 0; i < 5; i++) { const r = mesh(sph(0.5 - i * 0.08, 8), lam('#7a8090', { flatShading: true }), 0, 0.3 + i * 0.6, 0, g); r.scale.y = 0.6; } },
  spire(g, s) { const h = 5 + hrand(s) * 6; const cm = lam(hrand(s * 3) > 0.5 ? '#b89aff' : '#7ad8ff', { emissive: '#2a1a5a', transparent: true, opacity: 0.85 }); const c = mesh(geo('oct', () => new THREE.OctahedronGeometry(0.8, 0)), cm, 0, h / 2, 0, g); c.scale.set(1.2, h / 1.6, 1.2); const gl = glow('#c8a0ff', 6, 0.35); gl.position.y = h / 2; g.add(gl); },
  wishtree(g, s) { mesh(cyl(0.3, 0.45, 3.5, 8), lam('#6a4a5a'), 0, 1.75, 0, g); for (let i = 0; i < 4; i++) { const c = mesh(sph(1.4, 9), lam('#2a6a5a', { flatShading: true }), (hrand(s + i) - 0.5) * 2, 3.8 + hrand(s + i * 3), (hrand(s + i * 5) - 0.5) * 2, g); c.scale.y = 0.8; } for (let i = 0; i < 9; i++) { const f = mesh(sph(0.13, 6), basic(['#ffd860', '#ff8ad8', '#8affea'][i % 3]), (hrand(s + i * 7) - 0.5) * 3, 3 + hrand(s + i * 9) * 2, (hrand(s + i * 11) - 0.5) * 3 + 1, g); } const gl = glow('#ffe0a0', 5, 0.4); gl.position.y = 4; g.add(gl); },
  stupa(g) { const wm = lam('#f2eee6'); mesh(cyl(2.4, 2.6, 0.8, 16), wm, 0, 0.4, 0, g); const d = mesh(sph(2, 16), wm, 0, 1.2, 0, g); d.scale.y = 0.85; mesh(box(0.8, 0.6, 0.8), lam('#ffd860', { emissive: '#3a2a00' }), 0, 3.1, 0, g); for (let i = 0; i < 5; i++) mesh(cyl(0.45 - i * 0.07, 0.45 - i * 0.07, 0.2, 10), lam('#ffd860', { emissive: '#3a2a00' }), 0, 3.5 + i * 0.28, 0, g); },
};
function buildProp(kind, s) { const g = new THREE.Group(); PROPS[kind](g, s); return g; }

// ---- Ghee drop, diya gate, fork divider, signs and the finish --------------------------------
const GHEE_MAT = () => lam('#ffc83a', { emissive: '#7a4a00' });
function buildGhee() {
  const g = new THREE.Group(), d = new THREE.Group(); g.add(d);
  mesh(sph(0.2, 12), GHEE_MAT(), 0, 0, 0, d);
  const tip = mesh(cone(0.18, 0.32, 12), GHEE_MAT(), 0, 0.22, 0, d);
  mesh(sph(0.07, 6), basic('#fff6c8'), -0.07, 0.06, 0.15, d);
  const gl = glow('#ffc040', 1.3, 0.55); g.add(gl);
  g.userData.spin = d; return g;
}
function buildGate(land) {
  const g = new THREE.Group(), L = LANDS[land], wide = tune.lane_width * 3 + 1.2;
  const sm = lam(shade(L.accent, -0.55)), tm = lam(shade(L.accent, -0.3));
  [-1, 1].forEach(sd => { mesh(box(0.7, 4.2, 0.7), sm, sd * wide / 2, 2.1, 0, g); mesh(box(0.95, 0.35, 0.95), tm, sd * wide / 2, 4.3, 0, g); mesh(sph(0.3, 10), BRASS(), sd * wide / 2, 4.7, 0, g); });
  const beam = mesh(box(wide + 0.8, 0.5, 0.6), tm, 0, 4.1, 0, g);
  const top = mesh(new THREE.TorusGeometry(wide / 2, 0.16, 6, 20, Math.PI), sm, 0, 4.3, 0, g); top.scale.y = 0.35;
  const lamps = [];
  for (let i = 0; i < 9; i++) { const d = diya(false, 1.6); d.position.set(-wide / 2 + 0.6 + i * (wide - 1.2) / 8, 4.42, 0.15); g.add(d); lamps.push(d); }
  marigoldString(g, -wide / 2, wide / 2, 3.75, 0.45, 22);
  g.userData = { lamps, lit: false, gate: true };
  return g;
}
function lightGate(g) {
  if (g.userData.lit) return; g.userData.lit = true;
  g.userData.lamps.forEach(d => { const f = flame(0.11, 1.3); f.position.set(0, 0.05, 0.13); d.add(f); d.userData.flame = f; });
  const gl = glow('#ffb050', 9, 0.6); gl.position.y = 4.4; g.add(gl);
}
function buildDivider(land, len) {
  const g = new THREE.Group(), L = LANDS[land];
  const wall = mesh(box(1.3, 1.6, len), lam(shade(L.fog, 0.35)), 0, 0.8, -len / 2, g);
  for (let z = 2; z < len; z += 6) { mesh(box(1.5, 0.25, 0.6), lam(shade(L.accent, -0.45)), 0, 1.7, -z, g); const d = diya(true, 1.4); d.position.set(0, 1.86, -z); g.add(d); }
  // a small shrine at the front, so the split reads from far away
  mesh(box(1.8, 2.4, 1.6), lam(shade(L.fog, 0.45)), 0, 1.2, 0.3, g);
  for (let i = 0; i < 3; i++) mesh(cyl(0.75 - i * 0.2, 0.85 - i * 0.2, 0.7, 8), lam(shade(L.accent, -0.35 - i * 0.05)), 0, 2.75 + i * 0.6, 0.3, g);
  mesh(sph(0.2, 8), BRASS(), 0, 4.6, 0.3, g);
  const d = diya(true, 2); d.position.set(0, 1.0, 1.15); g.add(d);
  return g;
}
const signTex = {};
function buildSign(word, col) {
  const g = new THREE.Group();
  const t = signTex[word] || (signTex[word] = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#2a1a10'; c.fillRect(0, 0, w, h); c.strokeStyle = col; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = col; c.font = `800 52px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word, w / 2, h / 2 + 2); }));
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  pole(g, 0, 3.4, WOOD(), 0.07);
  mesh(new THREE.PlaneGeometry(1.8, 0.68), new THREE.MeshBasicMaterial({ map: t }), 0, 3.35, 0.09, g);
  return g;
}
function buildFinish(land, final) {
  const g = new THREE.Group(), L = LANDS[land];
  if (final) { // the great lamp of Shambhala: a tall many-tiered deepstambh
    const gm = lam('#ffd860', { emissive: '#4a3200' }), Z = -34;
    mesh(cyl(3.2, 3.6, 1, 16), lam('#e6e2f0'), 0, 0.5, Z, g);
    mesh(cyl(0.7, 1.1, 12, 12), gm, 0, 7, Z, g);
    for (let i = 0; i < 8; i++) { const r = 2.6 - i * 0.26; mesh(cyl(r, r, 0.18, 16), gm, 0, 2 + i * 1.35, Z, g); for (let k = 0; k < 6 + i; k++) { const a = k / (6 + i) * Math.PI * 2, d = diya(true, 1.4); d.position.set(Math.cos(a) * r * 0.95, 2.15 + i * 1.35, Z + Math.sin(a) * r * 0.95); d.visible = false; g.add(d); (g.userData.rings = g.userData.rings || []).push(d); } }
    const top = mesh(sph(1.4, 14), gm, 0, 13.4, Z, g); top.scale.y = 0.45;
    const f = flame(1.2, 4); f.position.set(0, 13.7, Z); f.visible = false; g.add(f);
    g.userData.great = f;
  }
  const wide = tune.lane_width * 3 + 1.6, sm = lam(shade(L.accent, -0.4));
  [-1, 1].forEach(sd => { mesh(box(0.9, 6, 0.9), sm, sd * wide / 2, 3, 0, g); for (let i = 0; i < 4; i++) { const d = diya(true, 1.8); d.position.set(sd * wide / 2, 1.2 + i * 1.3, 0.5); g.add(d); } });
  mesh(box(wide + 1.4, 0.8, 0.9), sm, 0, 6.2, 0, g);
  const crown = mesh(cone(1.4, 2.2, 8), sm, 0, 7.6, 0, g);
  mesh(sph(0.4, 10), BRASS(), 0, 8.9, 0, g);
  marigoldString(g, -wide / 2, wide / 2, 5.5, 0.8, 26);
  const gl = glow('#ffc070', 12, 0.5); gl.position.y = 5; g.add(gl);
  g.userData.finish = true; return g;
}
