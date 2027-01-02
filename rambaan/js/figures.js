// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-30
// Figures: each body is one skinned mesh, built by tools/rama; here are its light, bones and clips.
'use strict';

const V3 = THREE.Vector3, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
let fxSeed = 77; // looks only (sparks, leaves): never touches the gameplay rng()
function fxr() { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; }

// ---- Bones -------------------------------------------------------------------------------
const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'armR', 'foreR', 'handR', 'armL', 'foreL', 'handL',
  'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL', 'weapR', 'weapL', 'hair', 'flap'];
const B = {}; BONES.forEach((n, i) => B[n] = i);
const PARENT = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15, 7, 10, 4, 0];
const NB = BONES.length;
// The character faces +Z, so its right hand is at -X.
function restPose(o) {
  const L = 0.94 * (o.leg || 1), T = o.torso || 1, sx = o.shoulder || 0.2, al = o.arm || 1, hx = o.hip || 0.1;
  const up = y => L + (y - 0.94) * T;
  const r = [[0, up(0.98), 0], [0, up(1.08), 0], [0, up(1.26), 0], [0, up(1.5), 0], [0, up(1.61), 0]];
  for (const s of [-1, 1]) {
    const y = up(1.44);
    r.push([s * sx, y, 0], [s * sx, y - 0.29 * al, 0], [s * sx, y - 0.56 * al, 0]);
  }
  for (const s of [-1, 1]) r.push([s * hx, L, 0], [s * hx, L * 0.53, 0], [s * hx, 0.08, 0]);
  r.push([...r[B.handR]], [...r[B.handL]], [0, up(1.78), -0.09], [0, up(1.0), 0.12]);
  r[B.weapR][1] -= 0.06; r[B.weapL][1] -= 0.06;
  return r;
}

// Bodies are sculpted with the arms and legs held away from the trunk, so nothing sticks to anything.
const BIND_ROT = { armR: [0, 0, -0.95], armL: [0, 0, 0.95], thighR: [0, 0, -0.13], thighL: [0, 0, 0.13] };
function bindWorld(r) {
  const W = []; BONES.forEach((n, i) => { const p = PARENT[i], Q = p < 0 ? [0, 0, 0] : r[p], e = BIND_ROT[n] || [0, 0, 0];
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...e)).setPosition(r[i][0] - Q[0], r[i][1] - Q[1], r[i][2] - Q[2]); W.push(p < 0 ? m : W[p].clone().multiply(m)); });
  return W;
}

// ---- A mesh builder: parts bound to bones, one merged geometry -----------------------------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _n3 = new THREE.Matrix3();
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.si = []; this.sw = []; this.ix = []; this.bone = 0; }
  // gloss: 0 cloth or skin, 1 metal, 2 glowing
  add(geom, x, y, z, rx, ry, rz, sx, sy, sz, col, gloss = 0, bone = this.bone) {
    _m.compose(new V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(sx, sy, sz)); _n3.getNormalMatrix(_m);
    const P = geom.attributes.position, N = geom.attributes.normal, base = this.p.length / 3, v = new V3(), c = new THREE.Color(col);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(_n3).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(c.r, c.g, c.b); this.g.push(gloss); this.si.push(bone, 0, 0, 0); this.sw.push(1, 0, 0, 0);
    }
    if (geom.index) for (const i of geom.index.array) this.ix.push(base + i);
    else for (let i = 0; i < P.count; i++) this.ix.push(base + i);
    return this;
  }
  ball(x, y, z, rx, ry, rz, col, gloss, seg = 10) { return this.add(Geo.unit('s' + seg), x, y, z, 0, 0, 0, rx, ry, rz, col, gloss); }
  box(x, y, z, w, h, d, col, gloss, rx = 0, ry = 0, rz = 0) { return this.add(Geo.unit('b'), x, y, z, rx, ry, rz, w, h, d, col, gloss); }
  tube(x, y, z, r1, r2, h, col, gloss, rx = 0, ry = 0, rz = 0, seg = 8) {
    const g = new THREE.CylinderGeometry(r1, r2, h, seg); return this.add(g, x, y, z, rx, ry, rz, 1, 1, 1, col, gloss);
  }
  ring(x, y, z, R, r, col, gloss, sy = 1, rx = Math.PI / 2, ry = 0, rz = 0) {
    return this.add(new THREE.TorusGeometry(R, r, 5, 16), x, y, z, rx, ry, rz, 1, sy, 1, col, gloss);
  }
  curve(pts, radius, col, gloss, seg = 10, taper = null, rad = 6) { // a horn, a bow limb, a tail
    const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), g = new THREE.TubeGeometry(c, seg, radius, rad);
    if (taper) {
      const P = g.attributes.position, v = new V3(), k = new V3();
      for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, k); for (let j = 0; j <= rad; j++) { const id = i * (rad + 1) + j; v.fromBufferAttribute(P, id).sub(k).multiplyScalar(taper(i / seg)).add(k); P.setXYZ(id, v.x, v.y, v.z); } }
    }
    return this.add(g, 0, 0, 0, 0, 0, 0, 1, 1, 1, col, gloss);
  }
  // rings, top to bottom: [y, rx, rz, cx, cz, colour, [[bone, weight], ...]]; f(angle, ringIndex) shapes the outline
  loft(rings, seg = 12, gloss = 0, f = null) {
    const base = this.p.length / 3, n = rings.length;
    rings.forEach(([y, rx, rz, cx, cz, col, w], i) => {
      const c = new THREE.Color(col);
      for (let j = 0; j < seg; j++) {
        const a = j / seg * TAU, k = f ? f(a, i) : 1;
        this.p.push(cx + Math.cos(a) * rx * k, y, cz + Math.sin(a) * rz * k); this.n.push(0, 0, 0);
        this.c.push(c.r, c.g, c.b); this.g.push(gloss);
        this.si.push(w[0][0], w[1] ? w[1][0] : 0, 0, 0); this.sw.push(w[0][1], w[1] ? w[1][1] : 0, 0, 0);
      }
    });
    const t0 = this.ix.length;
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
      const a = base + i * seg + j, b = base + i * seg + (j + 1) % seg, c = a + seg, d = b + seg;
      this.ix.push(a, b, c, b, d, c);
    }
    const A = new V3(), Bv = new V3(), C = new V3();
    for (let t = t0; t < this.ix.length; t += 3) {
      const [i, j, k] = [this.ix[t] * 3, this.ix[t + 1] * 3, this.ix[t + 2] * 3], p = this.p;
      A.set(p[i], p[i + 1], p[i + 2]); Bv.set(p[j], p[j + 1], p[j + 2]).sub(A); C.set(p[k], p[k + 1], p[k + 2]).sub(A); Bv.cross(C);
      for (const q of [i, j, k]) { this.n[q] += Bv.x; this.n[q + 1] += Bv.y; this.n[q + 2] += Bv.z; }
    }
    for (let v = base * 3; v < this.n.length; v += 3) { const l = Math.hypot(this.n[v], this.n[v + 1], this.n[v + 2]) || 1; this.n[v] /= l; this.n[v + 1] /= l; this.n[v + 2] /= l; }
    return this;
  }
  build(skinned = false) {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aG', f(this.g, 1));
    if (skinned) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', f(this.sw, 4)); }
    g.setIndex(this.ix); return g;
  }
}
Geo.cache = {};
Geo.unit = k => Geo.cache[k] || (Geo.cache[k] = k === 'b' ? new THREE.BoxGeometry(1, 1, 1) : new THREE.SphereGeometry(1, +k.slice(1), Math.max(5, k.slice(1) * 0.7 | 0)));

// ---- The painted material: soft light, a warm rim, metal and glow, a burn-away dissolve -------
const sunDir = new V3(-0.5, 0.42, -0.75).normalize();
const PAINT = {
  vert: s => s.replace('#include <common>', '#include <common>\nattribute float aG; varying float vG; varying vec3 vOP;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aG; vOP = position;'),
  frag: s => s.replace('#include <common>', `#include <common>
    varying float vG; varying vec3 vOP; uniform vec3 uFlash, uRim, uSunV; uniform float uDis, uFill;
    float h3(vec3 p){ p = fract(p*.3183+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
      return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
    .replace('#include <opaque_fragment>', `
      vec3 pV = normalize(vViewPosition); float fr = pow(1. - saturate(dot(pV, normal)), 3.);
      outgoingLight += (diffuseColor.rgb*1.1 + .012) * uFill * (.25 + .75*saturate(dot(pV, normal)));
      outgoingLight += uRim * fr * (.35 + .65*saturate(dot(normal, uSunV)*.5+.5));
      if (vG > .5 && vG < 1.5) { vec3 r = reflect(-pV, normal);
        float sp = pow(saturate(dot(r, uSunV)), 18.)*1.6 + smoothstep(.05,.6,r.y)*.55 + smoothstep(-.1,-.8,r.y)*.12;
        outgoingLight = outgoingLight*.75 + diffuseColor.rgb*sp*1.5; }
      if (vG < .5) { float d1 = n3(vOP*2.7), d2 = n3(vOP*11.), cr = smoothstep(.07,.0,abs(n3(vOP*1.6)-.5)); outgoingLight += diffuseColor.rgb*mix(vec3(.13,.1,.08), vec3(.1,.13,.19), saturate(normal.y*.5+.5)); outgoingLight *= (.72+.32*d1+.3*d2)*(1.-cr*.35); }
      if (vG > 1.5) outgoingLight = diffuseColor.rgb*2.6;
      if (uDis > 0.) { float d = n3(vOP*9.) - uDis*1.15; if (d < 0.) discard;
        outgoingLight = mix(vec3(3.2,.9,.15), outgoingLight, smoothstep(0.,.12,d)); }
      outgoingLight += uFlash;
      #include <opaque_fragment>`),
};
const sunView = { value: new V3() };
function paintMaterial(rim = 0xffb469, power = 0.9) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.userData.u = { uFlash: { value: new THREE.Color(0, 0, 0) }, uRim: { value: new THREE.Color(rim).multiplyScalar(power) }, uSunV: sunView, uDis: { value: 0 }, uFill: { value: 0 } };
  m.onBeforeCompile = paintHook; return m;
}
function paintHook(s) { Object.assign(s.uniforms, this.userData.u); s.vertexShader = PAINT.vert(s.vertexShader); s.fragmentShader = PAINT.frag(s.fragmentShader); }

// ---- The figures' own light: skin that glows at the shadow's edge, metal that holds the sky, cloth, hair ----------
const upView = { value: new V3(0, 1, 0) };
const FIG_NOISE = `
    float h3(vec3 p){ p = fract(p*.3183+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
      return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
    vec3 envC(float y){ return y > 0. ? mix(vec3(.86,.6,.38), vec3(.2,.33,.55), smoothstep(0.,.55,y)) : mix(vec3(.62,.38,.2), vec3(.05,.045,.04), smoothstep(0.,-.4,y)); }`;
const FIG = {
  noise: FIG_NOISE,
  vert: s => s.replace('#include <common>', '#include <common>\nattribute float aG; attribute float aAO; flat varying float vM; varying float vAO; varying vec3 vOP;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = aG; vAO = aAO; vOP = position;'),
  frag: s => s.replace('#include <common>', `#include <common>
    flat varying float vM; varying float vAO; varying vec3 vOP; uniform vec3 uFlash, uRim, uSunV, uUpV, uHolo; uniform float uDis, uFill;
${FIG_NOISE}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      float dV = length(vViewPosition), nr = smoothstep(9., 2.5, dV);
      if (nr > 0.) { float h = vM < .5 ? n3(vOP*300.)*.00013 : vM > 2.5 && vM < 3.5 ? (sin(vOP.y*1500.)*sin((vOP.x+vOP.z)*1500.)*.00012*smoothstep(3.,1.2,dV) + n3(vOP*70.)*.0009) : vM > 3.5 && vM < 4.5 ? n3(vOP*vec3(190.,16.,190.))*.0016 : vM < 1.5 ? n3(vOP*85.)*.00075 : n3(vOP*vec3(120.,34.,120.))*.0012;
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec3 g = sign(dt)*(dFdx(h)*r1 + dFdy(h)*r2); normal = normalize(abs(dt)*normal - g*nr*1.1); }`)
    .replace('#include <opaque_fragment>', `
      vec3 pV = normalize(vViewPosition), base = diffuseColor.rgb; float nv = saturate(dot(pV, normal)), fr = pow(1.-nv, 3.), ao = 1.-vAO, nl = dot(normal, uSunV);
      vec3 sun = reflectedLight.directDiffuse/max(base, vec3(.02)); float lit = saturate(max(sun.r, max(sun.g, sun.b))*.45); float up = dot(normal, uUpV);
      outgoingLight = reflectedLight.directDiffuse*(.55+.45*ao) + reflectedLight.indirectDiffuse*ao*ao + (base*1.1+.012)*uFill*ao*(.3+.7*nv)*mix(vec3(1.05,.95,.86), vec3(.9,1.,1.14), up*.5+.5);
      vec3 hv = normalize(pV+uSunV), rf = reflect(-pV, normal); float nh = saturate(dot(normal, hv)), ry = dot(rf, uUpV);
      if (vM < .5) { outgoingLight += base*vec3(.75,.2,.1)*smoothstep(-.35,.1,nl)*smoothstep(.55,.05,nl)*(.35+.65*ao); outgoingLight += vec3(1.,.82,.62)*(pow(nh,14.)*.12 + pow(nh,52.)*.2)*lit; outgoingLight += envC(ry)*(.022+.24*fr)*ao; }
      else if (vM < 1.5) { float sm = smoothstep(.0,.45,ry); vec3 f0 = mix(base*1.1, vec3(1.), fr*.6); outgoingLight = outgoingLight*.42 + f0*(envC(ry)*(.75+.5*sm)*(.25+.75*ao) + vec3(1.,.8,.52)*(pow(nh,46.)*3.2 + pow(nh,9.)*.22)*(.25+lit)); }
      else if (vM < 2.5) outgoingLight = base*2.7;
      else if (vM < 3.5) outgoingLight += (base+.05)*(pow(1.-nv,2.)*.75*(.4+.6*ao)*(vec3(.55)+envC(up)*.8) + vec3(1.,.75,.5)*pow(nh,12.)*.1*lit);
      else if (vM < 4.5) { vec3 T = normalize(uUpV - normal*dot(uUpV, normal) + (n3(vOP*vec3(170.,14.,170.))-.5)*normal*.5); float th = dot(T, hv), s1 = pow(sqrt(max(1.-th*th,0.)), 60.), t2 = dot(normalize(T+normal*.22), hv), s2 = pow(sqrt(max(1.-t2*t2,0.)), 22.); outgoingLight += (vec3(.9,.72,.5)*s1*.32 + (base*2.+.04)*s2*.6)*(.18+lit)*ao + envC(up)*fr*.12; }
      else { outgoingLight += vec3(1.,.8,.55)*(pow(nh,34.)*.35)*(.2+lit) + envC(ry)*(.03+.16*fr)*ao; }
      outgoingLight += uRim*fr*(.3+.7*saturate(nl*.5+.5))*(vM < 1.5 ? .8 : .6)*(.35+.65*ao);
      if (uHolo.r + uHolo.g + uHolo.b > 0.) { float l = dot(outgoingLight, vec3(.4,.45,.15)); outgoingLight = uHolo*(l*1.15 + pow(1.-nv,1.6)*1.5 + .05)*(.86+.14*sin(vOP.y*70.)); if (vM > 1.5 && vM < 2.5) outgoingLight = uHolo*2.; }
      if (uDis > 0.) { float d = n3(vOP*9.) - uDis*1.15; if (d < 0.) discard; outgoingLight = mix(vec3(3.2,.9,.15), outgoingLight, smoothstep(0.,.12,d)); }
      outgoingLight += uFlash;
      #include <opaque_fragment>`),
};
function figHook(s) { Object.assign(s.uniforms, this.userData.u); s.vertexShader = FIG.vert(s.vertexShader); s.fragmentShader = FIG.frag(s.fragmentShader); }
function figMaterial(rim = 0xffb469, power = 0.9) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.userData.u = { uFlash: { value: new THREE.Color(0, 0, 0) }, uRim: { value: new THREE.Color(rim).multiplyScalar(power) }, uSunV: sunView, uUpV: upView, uHolo: { value: new THREE.Color(0, 0, 0) }, uDis: { value: 0 }, uFill: { value: 0 } };
  m.onBeforeCompile = figHook; return m;
}

// ---- A painted suit (tools/rama): pictures of colour and relief over the whole body, and a light for each stuff it is made of -------
const SUITS = {};
const suitOf = k => SUITS[k] || (SUITS[k] = { map: headTex(window.SUIT_DATA[k][0], true), bump: headTex(window.SUIT_DATA[k][1], false) });
const SUIT = {
  vert: s => FIG.vert(s).replace('#include <common>', '#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = uv;'),
  frag: s => s.replace('#include <common>', `#include <common>
    flat varying float vM; varying float vAO; varying vec3 vOP; varying vec2 vT; uniform sampler2D map, tBump; uniform vec3 uFlash, uRim, uSunV, uUpV, uHolo; uniform float uDis, uFill; vec3 bm;
${FIG_NOISE}`)
    .replace('#include <color_fragment>', '#include <color_fragment>\n bm = texture2D(tBump, vT).rgb; diffuseColor.rgb *= texture2D(map, vT).rgb;')
    .replace('#include <normal_fragment_maps>', `
      vec3 gN = normal, dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec2 tx = dFdx(vT), ty = dFdy(vT); float dt = tx.x*ty.y - tx.y*ty.x;
      if (abs(dt) > 1e-14) { vec3 Tn = (dx*ty.y - dy*tx.y)*sign(dt), Bn = (dy*tx.x - dx*ty.x)*sign(dt); Tn = normalize(Tn - normal*dot(normal, Tn)); Bn = normalize(Bn - normal*dot(normal, Bn)); vec2 b = bm.rg*2.-1.; normal = normalize(normal*sqrt(max(1.-dot(b,b), .05)) + Tn*b.x + Bn*b.y); }`)
    .replace('#include <opaque_fragment>', `
      vec3 pV = normalize(vViewPosition), base = diffuseColor.rgb; float gloss = bm.b, nv = saturate(dot(pV, normal)), fr = pow(1.-nv, 4.), ao = 1.-vAO, nl = dot(normal, uSunV), gl = dot(gN, uSunV);
      vec3 sun = reflectedLight.directDiffuse/max(base, vec3(.02)); float lit = saturate(max(sun.r, max(sun.g, sun.b))*.45), up = dot(normal, uUpV);
      vec3 mao = vM < .5 ? mix(vec3(ao), pow(vec3(ao), vec3(.55,.9,1.)), .75) : vM > 2.5 && vM < 3.5 ? mix(vec3(ao), pow(vec3(ao), vec3(.6,1.05,1.25)), .8) : vec3(ao);
      outgoingLight = reflectedLight.directDiffuse*mix(mao, vec3(1.), .4) + reflectedLight.indirectDiffuse*mao*ao + (base*1.1+.008)*uFill*mao*(.3+.7*nv)*mix(vec3(1.05,.95,.86), vec3(.9,1.,1.14), up*.5+.5);
      vec3 hv = normalize(pV+uSunV), rf = reflect(-pV, normal); float nh = saturate(dot(normal, hv)), ry = dot(rf, uUpV), rs = dot(rf, uSunV);
      float gold = vM > .5 && vM < 1.5 ? 1. : vM > 2.5 ? smoothstep(.62,.88,gloss) : 0.;
      if (vM > 1.5 && vM < 2.5) outgoingLight = base*(.7 + 2.4*pow(1.-nv, 2.) + 2.5*pow(nh, 60.));
      else {
        if (vM < .5) { outgoingLight += base*vec3(.85,.2,.08)*smoothstep(-.32,.08,gl)*smoothstep(.5,.0,gl)*(.35+.65*ao); float a1 = mix(9., 58., gloss*gloss), a2 = mix(30., 190., gloss); outgoingLight += vec3(1.,.86,.7)*(pow(nh,a1)*.16 + pow(nh,a2)*.42*gloss)*(.1+lit)*(.4+.6*ao); outgoingLight += envC(ry)*(.02+.05*gloss+.3*fr)*ao*ao; }
        else if (gold < 1. && vM > 2.5 && vM < 3.5) { float sh = pow(1.-nv, 2.2); outgoingLight += (base*1.5+.02)*(sh*.55*(vec3(.5)+envC(up)*.7) + vec3(1.,.82,.6)*(pow(nh,22.)*.3 + pow(nh,5.)*.07)*lit)*(.35+.65*ao) + base*vec3(1.,.5,.2)*smoothstep(.1,-.6,gl)*smoothstep(-.2,.7,dot(-pV, uSunV))*.5*ao; } // silk: a soft sheen, and the sun through it
        else if (gold < 1. && vM < 4.5) { outgoingLight += (base*1.6+.02)*pow(nh,30.)*.4*(.2+lit)*ao; }
        else if (gold < 1.) { outgoingLight += vec3(1.,.8,.55)*(pow(nh, mix(12.,70.,gloss))*.4*gloss)*(.2+lit) + envC(ry)*(.02+.2*fr)*ao; } // leather, horn, wood
        if (gold > 0.) { float r2 = mix(.5, .06, gloss); vec3 f0 = mix(base*1.15, vec3(1.), fr*.55), env = mix(envC(ry), envC(ry*.35), r2)*(.55+.85*smoothstep(-r2, r2+.12, ry)) + vec3(.9,.62,.35)*smoothstep(.35+r2, .0, abs(ry-.12))*.35; // metal shows the sky, the ground, and the bright line between
          vec3 m = outgoingLight*.3 + f0*(env*(.2+.8*ao*ao) + vec3(1.,.82,.55)*(pow(saturate(rs), mix(14.,150.,gloss))*mix(.9,4.,gloss) + pow(nh,9.)*.16)*(.2+lit)*(.4+.6*ao)); outgoingLight = mix(outgoingLight, m, gold); }
      }
      outgoingLight += uRim*fr*(.3+.7*saturate(gl*.5+.5))*(vM < 1.5 ? .8 : .55)*(.25+.75*ao);
      if (uHolo.r + uHolo.g + uHolo.b > 0.) { float l = dot(outgoingLight, vec3(.4,.45,.15)); outgoingLight = uHolo*(l*1.15 + pow(1.-nv,1.6)*1.5 + .05)*(.86+.14*sin(vOP.y*70.)); }
      if (uDis > 0.) { float d = n3(vOP*9.) - uDis*1.15; if (d < 0.) discard; outgoingLight = mix(vec3(3.2,.9,.15), outgoingLight, smoothstep(0.,.12,d)); }
      outgoingLight += uFlash;
      #include <opaque_fragment>`),
};
function suitHook(s) { Object.assign(s.uniforms, this.userData.u); s.vertexShader = SUIT.vert(s.vertexShader); s.fragmentShader = SUIT.frag(s.fragmentShader); }
function suitMaterial(T, rim, power) { const m = figMaterial(rim, power); Object.assign(m.userData.u, { map: { value: T.map }, tBump: { value: T.bump } }); m.onBeforeCompile = suitHook; return m; }

// a fallen figure's materials go to the next of its kind: readying new ones made a hitch whenever enemies appeared
const SKINS = {}, FIG_BALL = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3); // only sorts the drawing; left out, the engine works one out from every point of every new figure
function takeSkin(M, rim = 0xffb469, power = 0.9) {
  const s = (SKINS[M.key] || (SKINS[M.key] = [])).pop(); if (!s) return { key: M.key, mat: M.suit ? suitMaterial(M.suit, rim, power) : figMaterial(rim, power), heads: null };
  const u = s.mat.userData.u; u.uFlash.value.setRGB(0, 0, 0); u.uHolo.value.setRGB(0, 0, 0); u.uRim.value.set(rim).multiplyScalar(power); u.uDis.value = 0; for (const h of s.heads || []) h.ex.set(0, 0, 0); return s;
}

// ---- The sculpted cast, unpacked from assets/models.js the first time each is met --------------------------
const MODELS = {};
/** Turns the packed text of a model or picture back into bytes. */
const bytes = Uint8Array.fromBase64 ? s => Uint8Array.fromBase64(s) : s => { const raw = atob(s), by = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) by[i] = raw.charCodeAt(i); return by; };
// the same points with fewer triangles, for a figure far off (tools/lod.js finds them)
function lightGeo(g, D) { if (!D.l) return g; const by = bytes(D.l), o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(new THREE.BufferAttribute(new Uint16Array(by.buffer), 1)); return o; }
function model(kind) {
  if (MODELS[kind]) return MODELS[kind]; const D = window.MODEL_DATA[kind], n = D.n, by = bytes(D.d);
  let at = 0; const take = (T, k) => { const a = new T(by.buffer, at, k); at += k * T.BYTES_PER_ELEMENT; return a; }, P = take(Int16Array, n * 3), UV = D.uv ? take(Uint16Array, n * 2) : null, ix = take(Uint16Array, D.i), N = take(Int8Array, n * 3), C = take(Uint8Array, n * 3), G = take(Uint8Array, n), A = take(Uint8Array, n), SI = take(Uint8Array, n * 4), SW = take(Uint8Array, n * 4);
  const g = new THREE.BufferGeometry(), set = (k, a, s, f) => { const o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = f(a[i]); g.setAttribute(k, new THREE.BufferAttribute(o, s)); }; set('position', P, 3, v => v / 32767 * D.R); set('normal', N, 3, v => v / 127); set('color', C, 3, v => (v / 255) ** 2); set('aG', G, 1, v => v); set('aAO', A, 1, v => v / 255); if (UV) g.setAttribute('uv', new THREE.BufferAttribute(UV, 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(SI), 4)); set('skinWeight', SW, 4, v => v / 255); g.setIndex(new THREE.BufferAttribute(ix.slice(), 1));
  return MODELS[kind] = { key: kind, suit: D.suit && window.SUIT_DATA ? suitOf(D.suit) : null, heads: D.heads, geo: g, far: lightGeo(g, D), rest: D.rest, inv: bindWorld(D.rest).map(m => m.invert()), scale: D.scale, lift: D.lift || 0, hideL: D.hideL, hideR: D.hideR, fly: D.fly, kind: D.kind };
}

// ---- A living figure: skeleton, pose blending, clips ------------------------------------------
class Figure {
  constructor(kind, rim, rimPower) {
    const M = model(kind); this.kind = kind; this.M = M; this.scale = M.scale;
    this.group = new THREE.Group(); this.pivot = new THREE.Group(); this.group.add(this.pivot); this.group.scale.setScalar(M.scale);
    this.hipY = M.rest[0][1]; this.lift = M.lift; this.pivot.position.y = this.hipY + M.lift;
    this.bones = BONES.map(() => new THREE.Bone()); const inv = M.inv;
    this.bones.forEach((b, i) => { const p = PARENT[i], R = M.rest[i], Q = p < 0 ? [0, 0, 0] : M.rest[p]; b.position.set(R[0] - Q[0], R[1] - Q[1], R[2] - Q[2]); if (p >= 0) this.bones[p].add(b); });
    this.hips0 = this.bones[0].position.clone(); this.skin = takeSkin(M, rim, rimPower); this.mat = this.skin.mat; this.u = this.mat.userData.u; this.u.uFill.value = M.kind === 'human' ? 0.36 : 0.62;
    this.mesh = new THREE.SkinnedMesh(M.geo, this.mat); this.mesh.add(this.bones[0]); this.mesh.bind(new THREE.Skeleton(this.bones, inv), new THREE.Matrix4());
    this.mesh.frustumCulled = false; this.mesh.boundingSphere = FIG_BALL; this.mesh.castShadow = true; this.mesh.position.y = -this.hipY; this.pivot.add(this.mesh); if (window.HEADS) HEADS.wear(this);
    this.cur = new Float32Array(NB * 3 + 3); this.tgt = new Float32Array(NB * 3 + 3); this.spin = 0; this.tumble = 0; this.tilt = 0; this.j = { x: 0, z: 0, vx: 0, vz: 0, hx: 0, hz: 0, live: false }; this.phase = 0; this.t = fxr() * 9;
    this.showR = !M.hideR; this.showL = !M.hideL; this.wR = this.showR ? 1 : 0; this.wL = this.showL ? 1 : 0;
  }
  free() { if (!this.skin) return; SKINS[this.skin.key].push(this.skin); this.skin = null; if (window.HEADS) HEADS.free(this); this.mesh.skeleton.dispose(); }
  // locomotion first, the clip's bones over it, then ease the live pose to the result
  pose(dt, loco, clip, t, rate) {
    this.t += dt; const T = this.tgt, C = this.cur; if (loco.prep) { // the stride itself is followed exactly; only changes of mind are eased
      loco.prep(this, dt, clip); const now = this.phase, was = this.phase0 === undefined ? now : this.phase0; this.phase0 = now;
      if (now !== was) { const O = this.old || (this.old = new Float32Array(T.length)); O.fill(0); this.phase = was; loco(this, O); this.phase = now; T.fill(0); loco(this, T); for (let i = 0; i < C.length; i++) O[i] = T[i] - O[i]; if (clip) for (const r of clip.tracks) for (let a = 0; a < 3; a++) O[r.o + a] = 0; for (let i = 0; i < C.length; i++) C[i] += O[i]; } }
    T.fill(0); loco(this, T); if (clip) sampleClip(clip, t, T);
    const k = damp(rate, dt); for (let i = 0; i < C.length; i++) C[i] += (T[i] - C[i]) * k;
    for (let i = 0; i < NB; i++) this.bones[i].rotation.set(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]);
    if (this.heads && this.heads.length) { const M = this.M.kind === 'human' ? 0.55 : 0.8, go = clip && clip.face !== 0; HEADS.live(this, dt, go ? M : 0, go && clip.face !== 1 && t < clip.len * 0.62 ? M : 0); }
    const o = NB * 3; this.bones[0].position.set(this.hips0.x + C[o], this.hips0.y, this.hips0.z + C[o + 2]); this.pivot.position.y = this.hipY + this.lift + C[o + 1]; // a crouch stays a crouch while he turns over
    const j = this.j; if (j.live) { // a blow runs through the body and dies away: the chest gives first, the head follows
      const h = Math.min(dt, 0.034); j.vx -= (j.x * 210 + j.vx * 13) * h; j.vz -= (j.z * 210 + j.vz * 13) * h; j.x += j.vx * h; j.z += j.vz * h; const f = damp(16, h); j.hx += (j.x - j.hx) * f; j.hz += (j.z - j.hz) * f; const R = (b, x, z) => { const r = this.bones[b].rotation; r.x += x; r.z += z; };
      R(B.spine, j.x * 0.45, j.z * 0.45); R(B.chest, j.x * 0.75, j.z * 0.75); R(B.neck, -j.hx * 0.5, -j.hz * 0.5); R(B.head, (j.x - j.hx * 1.9) * 0.6, (j.z - j.hz * 1.9) * 0.6); R(B.armR, j.hx * 0.7, j.hz * 0.5); R(B.armL, j.hx * 0.7, j.hz * 0.5); if (Math.abs(j.x) + Math.abs(j.z) + (Math.abs(j.vx) + Math.abs(j.vz)) * 0.05 < 0.004) j.live = false; }
    this.pivot.rotation.set(this.tumble, this.spin, this.tilt, 'YXZ');
    this.wR += ((this.showR ? 1 : 0) - this.wR) * damp(22, dt); this.wL += ((this.showL ? 1 : 0) - this.wL) * damp(22, dt);
    this.bones[B.weapR].scale.setScalar(Math.max(this.wR, 0.001)); this.bones[B.weapL].scale.setScalar(Math.max(this.wL, 0.001)); if (loco.post) loco.post(this);
  }
  /** A blow along (dx, dz) in the world, k strong: the body gives way and springs back. */
  jolt(dx, dz, k) { const a = this.group.rotation.y, s = Math.sin(a), c = Math.cos(a), f = dx * s + dz * c, r = dx * c - dz * s, j = this.j; j.vx = clamp(j.vx + f * k, -9, 9); j.vz = clamp(j.vz - r * k, -9, 9); j.live = true; }
  at(bone, x, y, z, out) { return this.bones[bone].localToWorld(out.set(x, y, z)); }
}
const set = (T, b, x, y = 0, z = 0) => { const i = B[b] * 3; T[i] = x; T[i + 1] = y; T[i + 2] = z; };
const addR = (T, b, x, y = 0, z = 0) => { const i = B[b] * 3; T[i] += x; T[i + 1] += y; T[i + 2] += z; };

// A clip: [[time, {bone: [x, y, z], root: [x, y, z]}, ease], ...]. A bone missing from a key keeps its last value;
// a bone the clip never names follows locomotion.
function clip(keys) {
  const names = new Set(); keys.forEach(k => Object.keys(k[1]).forEach(n => names.add(n)));
  const tracks = [...names].map(n => { const o = n === 'root' ? NB * 3 : B[n] * 3; let last = null; return { o, v: keys.map(k => (last = k[1][n] || last)) }; });
  return { t: keys.map(k => k[0]), e: keys.map(k => k[2] || 's'), tracks, len: keys[keys.length - 1][0] };
}
function sampleClip(c, t, T) {
  let i = 0; while (i < c.t.length - 1 && c.t[i + 1] <= t) i++;
  const j = Math.min(i + 1, c.t.length - 1), sp = c.t[j] - c.t[i]; let k = sp > 0 ? clamp((t - c.t[i]) / sp, 0, 1) : 1;
  k = c.e[j] === 'o' ? 1 - (1 - k) ** 3 : c.e[j] === 'i' ? k * k : k * k * (3 - 2 * k);
  for (const r of c.tracks) for (let a = 0; a < 3; a++) { const A = r.v[i] ? r.v[i][a] : T[r.o + a], Z = r.v[j] ? r.v[j][a] : T[r.o + a]; T[r.o + a] = A + (Z - A) * k; }
}

// ---- Clips ---------------------------------------------------------------------------------
const P2 = Math.PI / 2;
const DRAW = { hips: [0, -0.35, 0], chest: [0, -0.55, 0], head: [0, 0.8, 0], armL: [-P2, 0, 0.9], foreL: [0, 0, 0], armR: [-P2, 0, -1.95], foreR: [0, 0, 2.35], handL: [0, 0, 0] };
const CLIPS = {
  // blade: right to left, back again, over the head, a full turn
  slash1: clip([[0, { armR: [0.1, -0.7, -1.5], foreR: [-0.5, 0, 0], handR: [0.7, 0, 0], chest: [0.1, -0.75, 0], spine: [0, -0.3, 0], armL: [-0.7, 0, 0.7], foreL: [-1, 0, 0] }], [0.07, { armR: [0.15, -0.8, -1.5], chest: [0.1, -0.8, 0] }, 'o'], [0.17, { armR: [-0.1, 2.1, -1.45], foreR: [-0.1, 0, 0], handR: [1.25, 0, 0], chest: [0.22, 0.75, 0], spine: [0.05, 0.35, 0], armL: [0.7, 0, 0.6], root: [0, -0.07, 0.08] }, 'o'], [0.4, { armR: [-0.1, 2.3, -1.3], chest: [0.15, 0.7, 0] }]]),
  slash2: clip([[0, { armR: [-0.1, 2.3, -1.4], foreR: [-0.3, 0, 0], handR: [0.9, 0, 0], chest: [0.1, 0.85, 0], spine: [0, 0.35, 0], armL: [0.5, 0, 0.5], foreL: [-0.7, 0, 0] }], [0.05, { chest: [0.1, 0.9, 0] }, 'o'], [0.15, { armR: [0.1, -0.35, -1.6], foreR: [0, 0, 0], handR: [1.3, 0, 0], chest: [0.12, -0.7, 0], spine: [0, -0.3, 0], armL: [-0.9, 0, 0.6], root: [0, -0.05, 0.05] }, 'o'], [0.38, { armR: [0.2, -0.55, -1.5], chest: [0.1, -0.65, 0] }]]),
  slash3: clip([[0, { armR: [-2.9, 0, -0.35], foreR: [-0.7, 0, 0], handR: [0.2, 0, 0], chest: [-0.3, -0.35, 0], spine: [-0.15, 0, 0], armL: [-2.5, 0, 0.45], foreL: [-1, 0, 0], root: [0, 0.08, 0] }], [0.12, { armR: [-3.1, 0, -0.3], chest: [-0.38, -0.4, 0], root: [0, 0.14, 0] }, 'o'], [0.21, { armR: [-0.75, 0.25, 0.1], foreR: [-0.1, 0, 0], handR: [1.0, 0, 0], chest: [0.6, 0.3, 0], spine: [0.25, 0, 0], armL: [0.5, 0, 0.6], foreL: [-0.4, 0, 0], root: [0, -0.2, 0.12], thighR: [0.45, 0, -0.1], shinR: [0.6, 0, 0], thighL: [-0.95, 0, 0.1], shinL: [0.95, 0, 0] }, 'o'], [0.5, { armR: [-0.6, 0.25, 0.1], chest: [0.5, 0.2, 0] }]]),
  spin: clip([[0, { armR: [0, -0.5, -1.5], handR: [1.2, 0, 0], foreR: [-0.3, 0, 0], armL: [0, 0, 1.3], chest: [0.15, -0.6, 0], root: [0, -0.15, 0], thighR: [0.3, 0, -0.3], thighL: [-0.4, 0, 0.3], shinR: [0.5, 0, 0], shinL: [0.5, 0, 0] }], [0.12, { chest: [0.15, -0.8, 0] }, 'o'], [0.38, { armR: [0, 1.0, -1.57], foreR: [0, 0, 0], chest: [0.2, 0.3, 0], root: [0, -0.22, 0] }, 'o'], [0.62, { armR: [0.1, 1.6, -1.4], chest: [0.1, 0.4, 0] }]]),
  rise: clip([[0, { armR: [0.7, 0, -0.35], foreR: [-0.2, 0, 0], handR: [0.8, 0, 0], chest: [0.55, -0.5, 0], root: [0, -0.32, 0], thighL: [-1.1, 0, 0.1], shinL: [1.3, 0, 0], thighR: [0.2, 0, -0.1], shinR: [1.1, 0, 0], armL: [-0.5, 0, 0.5] }], [0.1, { armR: [0.95, 0, -0.35], chest: [0.6, -0.6, 0] }, 'o'], [0.21, { armR: [-3.0, 0.2, -0.1], foreR: [0, 0, 0], handR: [1.4, 0, 0], chest: [-0.35, 0.35, 0], root: [0, 0.18, 0], thighL: [-0.3, 0, 0], shinL: [0.2, 0, 0], thighR: [0.4, 0, 0], shinR: [0.3, 0, 0], armL: [0.6, 0, 0.7] }, 'o'], [0.5, { armR: [-2.8, 0.2, -0.2] }]]),
  slam: clip([[0, { armR: [-3.0, 0, 0.1], foreR: [-0.8, 0, 0], handR: [0.1, 0, 0], armL: [-3.0, 0, -0.1], foreL: [-0.8, 0, 0], chest: [-0.5, 0, 0], thighR: [-0.9, 0, 0], shinR: [1.5, 0, 0], thighL: [-0.5, 0, 0], shinL: [1.7, 0, 0] }], [0.14, { chest: [-0.6, 0, 0] }], [0.22, { armR: [-0.9, 0, 0.1], foreR: [0, 0, 0], handR: [1.1, 0, 0], armL: [-0.7, 0, 0], chest: [0.7, 0, 0], thighR: [-0.2, 0, 0], shinR: [0.6, 0, 0] }, 'o'], [0.6, {}]]),
  land: clip([[0, { root: [0, -0.3, 0], thighR: [-0.9, 0, -0.1], shinR: [1.4, 0, 0], thighL: [-0.7, 0, 0.1], shinL: [1.3, 0, 0], chest: [0.4, 0, 0], armR: [0.3, 0, -0.7], armL: [0.3, 0, 0.7] }], [0.18, {}]]),
  draw: clip([[0, { ...DRAW, foreR: [0, 0, 1.0], armR: [-P2, 0, 0.3] }], [0.16, { armR: [-P2, 0, -0.6], foreR: [0, 0, 2.0] }], [0.6, DRAW]]),
  loose: clip([[0, DRAW], [0.06, { ...DRAW, armR: [-P2, 0, -2.3], foreR: [0, 0, 1.2], armL: [-1.45, 0, 0.95] }, 'o'], [0.35, { armR: [-1.2, 0, -1.8] }]]),
  roll: clip([ // over one shoulder: reach, tuck, the back rounds, a knee opens, up into the run
    [0, { chest: [0.55, -0.35, 0.15], spine: [0.45, -0.15, 0.1], neck: [0.35, 0.2, 0], head: [0.2, 0.2, 0], armR: [-1.9, 0, 0.35], foreR: [-0.5, 0, 0], armL: [-1.3, 0, -0.3], foreL: [-1.3, 0, 0], thighR: [-1.1, 0, 0], shinR: [1.0, 0, 0], thighL: [0.25, 0, 0], shinL: [0.7, 0, 0], root: [0, -0.3, 0] }],
    [0.09, { chest: [0.8, -0.25, 0.1], spine: [0.7, -0.1, 0.1], neck: [0.7, 0.1, 0], head: [0.45, 0.1, 0], armR: [-1.0, 0, 0.35], foreR: [-1.9, 0, 0], armL: [-0.9, 0, -0.35], foreL: [-2.0, 0, 0], thighR: [-1.95, 0, -0.1], shinR: [2.25, 0, 0], thighL: [-1.45, 0, 0.12], shinL: [2.1, 0, 0], root: [0, -0.5, 0] }, 'o'],
    [0.27, { chest: [0.7, -0.1, 0], spine: [0.6, 0, 0], thighR: [-1.75, 0, -0.1], shinR: [2.1, 0, 0], thighL: [-1.7, 0, 0.12], shinL: [2.2, 0, 0], root: [0, -0.68, 0] }],
    [0.36, { chest: [0.45, 0.15, 0], spine: [0.35, 0, 0], neck: [-0.1, 0, 0], head: [-0.2, 0, 0], armR: [0.35, 0, -0.35], foreR: [-1.1, 0, 0], armL: [-0.75, 0, 0.3], foreL: [-1.2, 0, 0], thighR: [-1.35, 0, 0], shinR: [1.35, 0, 0], thighL: [-0.55, 0, 0], shinL: [1.9, 0, 0], root: [0, -0.46, 0] }],
    [0.46, { chest: [0.25, 0.2, 0], spine: [0.15, 0, 0], neck: [-0.05, 0, 0], head: [-0.05, 0, 0], armR: [0.5, 0, -0.25], armL: [-0.6, 0, 0.2], thighR: [-0.75, 0, 0], shinR: [0.7, 0, 0], thighL: [0.35, 0, 0], shinL: [0.9, 0, 0], root: [0, -0.14, 0] }]]),
  hurt: clip([[0, { chest: [-0.45, 0.5, 0], head: [-0.3, 0, 0], armR: [0.4, 0, -0.9], armL: [-0.5, 0, 0.9], root: [0, -0.1, -0.05] }], [0.35, { chest: [0.2, 0.1, 0], head: [0.2, 0, 0] }]]),
  dead: clip([[0, { chest: [-0.4, 0, 0] }], [0.5, { root: [0, -0.5, 0], thighR: [0.1, 0, 0], shinR: [1.7, 0, 0], thighL: [0.1, 0, 0], shinL: [1.7, 0, 0], chest: [0.5, 0, 0], neck: [0.5, 0, 0], armR: [0, 0, -0.2], armL: [0, 0, 0.2] }], [1.4, { chest: [0.7, 0, 0] }]]),
  // astras
  agni: clip([[0, { ...DRAW, foreR: [0, 0, 1.2] }], [0.34, { ...DRAW, root: [0, -0.12, 0], thighL: [-0.7, 0, 0.1], shinL: [0.6, 0, 0], thighR: [0.5, 0, -0.15], shinR: [0.4, 0, 0] }, 'o'], [0.4, { armR: [-P2, 0, -2.5], foreR: [0, 0, 0.8], chest: [-0.1, -0.7, 0] }, 'o'], [0.75, {}]]),
  vayu: clip([[0, { armR: [0.3, 0, -0.5], armL: [0.3, 0, 0.5], chest: [0.4, 0, 0], root: [0, -0.25, 0], thighR: [-0.8, 0, -0.2], shinR: [1.3, 0, 0], thighL: [-0.8, 0, 0.2], shinL: [1.3, 0, 0] }], [0.2, { chest: [0.5, 0, 0] }], [0.36, { armR: [-2.7, 0, -0.5], foreR: [-0.1, 0, 0], armL: [-2.7, 0, 0.5], foreL: [-0.1, 0, 0], chest: [-0.35, 0, 0], head: [-0.25, 0, 0], root: [0, 0.12, 0], thighR: [0.1, 0, -0.1], shinR: [0.4, 0, 0], thighL: [-0.3, 0, 0.1], shinL: [0.5, 0, 0] }, 'o'], [0.8, {}]]),
  varuna: clip([[0, { armR: [-1.3, 0, 0.5], foreR: [-1.4, 0, 0], armL: [-1.3, 0, -0.5], foreL: [-1.4, 0, 0], chest: [0.3, 0, 0], root: [0, -0.1, 0] }], [0.26, { chest: [0.4, 0, 0] }], [0.38, { armR: [-0.1, 0, -1.65], foreR: [0, 0, 0], armL: [-0.1, 0, 1.65], foreL: [0, 0, 0], chest: [-0.3, 0, 0], head: [-0.2, 0, 0], root: [0, 0.05, 0] }, 'o'], [0.8, {}]]),
  brahma: clip([[0, { armR: [-0.3, 0, -0.9], armL: [-0.3, 0, 0.9], chest: [-0.35, 0, 0], head: [-0.3, 0, 0], thighR: [0.15, 0, 0], shinR: [0.6, 0, 0], thighL: [-0.35, 0, 0], shinL: [0.8, 0, 0] }], [1.0, { chest: [-0.4, 0, 0] }], [1.35, { ...DRAW, foreR: [0, 0, 1.3] }], [2.15, { ...DRAW, chest: [-0.05, -0.7, 0] }], [2.22, { armR: [-P2, 0, -2.6], foreR: [0, 0, 0.6] }, 'o'], [3, {}]]),
  // rakshasas
  chop: clip([[0, { armR: [-2.6, 0, -0.5], foreR: [-0.9, 0, 0], handR: [0.1, 0, 0], chest: [-0.35, -0.5, 0], armL: [-1.0, 0, 0.5] }], [0.6, { armR: [-3.0, 0, -0.45], chest: [-0.45, -0.6, 0], root: [0, 0.05, -0.12] }], [0.7, { armR: [-0.6, 0.2, 0.2], foreR: [0, 0, 0], handR: [1.0, 0, 0], chest: [0.65, 0.3, 0], armL: [0.6, 0, 0.5], root: [0, -0.18, 0.15] }, 'o'], [1.2, { chest: [0.55, 0.2, 0] }]]),
  swipe: clip([[0, { armR: [0.1, -0.8, -1.4], foreR: [-0.6, 0, 0], handR: [0.8, 0, 0], chest: [0.1, -0.9, 0] }], [0.5, { chest: [0.1, -1.1, 0], root: [0, -0.08, -0.1] }], [0.62, { armR: [0, 2.1, -1.5], foreR: [0, 0, 0], handR: [1.2, 0, 0], chest: [0.2, 0.9, 0], root: [0, -0.1, 0.1] }, 'o'], [1.1, {}]]),
  smash: clip([[0, { armR: [-2.4, 0, 0.1], foreR: [-0.8, 0, 0], handR: [0, 0, 0], armL: [-2.4, 0, -0.1], foreL: [-1.0, 0, 0], chest: [-0.2, 0, 0] }], [0.95, { armR: [-3.0, 0, 0.15], armL: [-3.0, 0, -0.15], chest: [-0.5, 0, 0], root: [0, 0.08, -0.1] }], [1.06, { armR: [-0.7, 0, 0.2], foreR: [0, 0, 0], handR: [1.1, 0, 0], armL: [-0.7, 0, -0.2], foreL: [-0.2, 0, 0], chest: [0.75, 0, 0], root: [0, -0.2, 0.15] }, 'o'], [1.9, { chest: [0.7, 0, 0] }]]),
  shoot: clip([[0, { ...DRAW, foreR: [0, 0, 1.0] }], [0.5, DRAW], [1.0, DRAW], [1.06, { armR: [-P2, 0, -2.3], foreR: [0, 0, 1.1] }, 'o'], [1.5, {}]]),
  dive: clip([[0, { armR: [-0.4, 0, -2.0], armL: [-0.4, 0, 2.0], chest: [-0.4, 0, 0] }], [0.7, { armR: [-0.6, 0, -2.4], armL: [-0.6, 0, 2.4], chest: [-0.6, 0, 0] }], [0.82, { armR: [-1.9, 0, -0.3], armL: [-1.9, 0, 0.3], chest: [0.9, 0, 0], flap: [0.8, 0, 0] }, 'o'], [1.4, {}]]),
  roar: clip([[0, { chest: [0.4, 0, 0], armR: [-0.4, 0, -0.4], armL: [-0.4, 0, 0.4] }], [0.4, { chest: [0.5, 0, 0], root: [0, -0.15, 0] }], [0.62, { chest: [-0.5, 0, 0], head: [-0.45, 0, 0], armR: [0.2, 0, -1.6], armL: [0.2, 0, 1.6], foreR: [-0.6, 0, 0], foreL: [-0.6, 0, 0], root: [0, 0.05, 0] }, 'o'], [1.9, { chest: [-0.55, 0, 0] }], [2.3, { chest: [0, 0, 0], head: [0, 0, 0] }]]),
};

// ---- Locomotion --------------------------------------------------------------------------------
function humanoidLoco(f, T) { // reads f.loco: {speed 0..1.5, fwd, side, air, vy, hunch, guard}
  const L = f.loco, s = clamp(L.speed, 0, 1.6), p = f.phase, S = Math.sin(p), C = Math.cos(p), br = Math.sin(f.t * 1.9), h = L.hunch || 0;
  const A = Math.min(1, s * 1.15) * (0.92 + 0.22 * clamp(s - 1, 0, 1)), fw = L.fwd, sd = L.side, run = smooth(0.35, 1, s);
  set(T, 'spine', 0.03 + h * 0.4 + run * 0.1 * fw + br * 0.01, -S * 0.07 * A, 0); set(T, 'chest', 0.02 + h * 0.6 + run * 0.14 * fw + br * 0.02, S * 0.2 * A, 0);
  set(T, 'neck', -h * 0.5 - run * 0.08 * fw, 0, 0); set(T, 'head', -h * 0.35 - run * 0.1 * fw, -S * 0.1 * A, 0); set(T, 'hips', 0, -S * 0.12 * A, C * 0.04 * A);
  for (const [t, k, ft, sg, z] of [['thighR', 'shinR', 'footR', 1, -1], ['thighL', 'shinL', 'footL', -1, 1]]) {
    const sw = S * sg, lift = Math.max(0, C * sg);
    set(T, t, (-sw * 0.88 * fw - 0.16 * run) * A - 0.06 - lift * 0.25 * A, 0, z * 0.07 + -sw * sd * 0.5 * A);
    set(T, k, 0.12 + (0.2 + 1.25 * lift * (0.6 + 0.5 * run)) * A, 0, 0); set(T, ft, (sw < 0 ? 0.35 * -sw : 0) * A - 0.05, 0, 0);
  }
  const g = L.guard || 0;
  set(T, 'armR', S * 0.8 * A * (0.5 + 0.5 * run) - 0.08 - g * 0.35, 0, -0.17 - g * 0.15); set(T, 'foreR', -0.28 - 0.95 * run - g * 0.45, 0, 0); set(T, 'handR', 0.35 + g * 0.1 + run * 0.7, 0, 0);
  set(T, 'armL', -S * 0.8 * A * (0.5 + 0.5 * run) - 0.08 - g * 0.6, 0, 0.17 + g * 0.1); set(T, 'foreL', -0.28 - 0.95 * run - g * 0.75, 0, 0);
  set(T, 'hair', 0.08 + run * 0.42 + S * 0.05 * A + clamp(-L.vy * 0.05, -0.15, 0.5), S * 0.06 * A, 0); set(T, 'flap', -0.05 - run * 0.25 - Math.abs(S) * 0.3 * A + clamp(L.vy * 0.05, -0.9, 0.3), 0, 0);
  const o = NB * 3; T[o + 1] = -0.02 + br * 0.004 - 0.03 * run - g * 0.04 + Math.abs(C) * 0.075 * A - 0.03 * A; T[o] = L.lean || 0;
  if (L.air) {
    const u = clamp(L.vy / 8, -1, 1); set(T, 'thighR', -0.75 - u * 0.25, 0, -0.1); set(T, 'shinR', 1.25 + u * 0.3, 0, 0); set(T, 'thighL', 0.25 - u * 0.1, 0, 0.08); set(T, 'shinL', 0.65 + u * 0.4, 0, 0);
    set(T, 'armR', -0.3 + u * 0.4, 0, -0.95 + u * 0.3); set(T, 'armL', -0.5 + u * 0.4, 0, 1.05 - u * 0.3); set(T, 'foreR', -0.5); set(T, 'foreL', -0.5); set(T, 'chest', 0.16 - u * 0.12); set(T, 'footR', 0.4); set(T, 'footL', 0.5);
  }
}
// ---- Rama's stride -----------------------------------------------------------------------------
// The feet lead: each foot lands, stays where it landed while he passes over it, peels off heel first and
// swings through; hips, knees and ankles are then solved to reach it. phase 0 = right foot lands, PI = left.
const strideOf = s => lerp(lerp(lerp(0.9, 1.7, smooth(0, 0.35, s)), 3.4, smooth(0.35, 0.8, s)), 4.5, smooth(1.05, 1.45, s)) + 1.5 * smooth(1.5, 2.1, s); // metres for two steps
const SWING = { // [when, forward, up] in leg lengths, between leaving the ground and landing
  walk: [[0.35, -0.22, 0.2], [0.62, 0.16, 0.12], [0.85, 0.44, 0.09]], run: [[0.27, -0.56, 0.47], [0.53, 0.02, 0.45], [0.8, 0.5, 0.27]], sprint: [[0.27, -0.55, 0.6], [0.53, 0.1, 0.56], [0.79, 0.62, 0.36]] };
function swingAt(K, w) { let i = 0; while (i < K.length - 2 && K[i + 1][0] <= w) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], k = clamp((w - a[0]) / h, 0, 1), k2 = k * k, k3 = k2 * k, r = [0, 0];
  for (let c = 1; c < 3; c++) { const tan = j => j === 0 || j === K.length - 1 ? K[j][3] ? K[j][3][c - 1] : 0 : (K[j + 1][c] - K[j - 1][c]) / (K[j + 1][0] - K[j - 1][0]); r[c - 1] = (2 * k3 - 3 * k2 + 1) * a[c] + (k3 - 2 * k2 + k) * h * tan(i) + (3 * k2 - 2 * k3) * b[c] + (k3 - k2) * h * tan(i + 1); } return r; }
// Hip, knee and ankle solved for one leg. The foot is z ahead, y up, wide aside; the pelvis is sunk, tipped, turned and rolled:
// the ankle's place is seen from it as it moves, so none of that drags a planted foot.
function plant(f, T, t, k, ft, sg, wide, z, y, sz, sink, pitch, tip, yaw, roll, out0) {
  const W = f.way, R = f.M.rest, o = NB * 3, a = R[B[k]], h = R[B[t]], n = R[B[ft]], ct = Math.cos(tip), st = Math.sin(tip), cy = Math.cos(yaw), sy = Math.sin(yaw), cz = Math.cos(roll), sr = Math.sin(roll);
  const X = wide * Math.cos(W.turn) + z * Math.sin(W.a) - T[o], Z = -wide * Math.sin(W.turn) + z * Math.cos(W.a) + sz + n[2], Y = n[1] + y - R[0][1] + sink;
  const y1 = Y * ct + Z * st, z1 = Z * ct - Y * st, x2 = X * cy - z1 * sy, z2 = z1 * cy + X * sy, lx = x2 * cz + y1 * sr - h[0], ly = y1 * cz - x2 * sr - (h[1] - R[0][1]), lz = z2 - h[2];
  const l1 = a[1] - h[1], l2 = n[1] - a[1], r = Math.min(Math.hypot(lx, ly, lz), -(l1 + l2) * 0.997), bend = Math.acos(clamp((r * r - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1)), ey = l1 + l2 * Math.cos(bend), ez = l2 * Math.sin(bend), out = Math.asin(clamp(-lx / ey, -0.9, 0.9));
  let up = Math.atan2(lz, ly) - Math.atan2(ez, ey * Math.cos(out)); up -= TAU * Math.round(up / TAU); set(T, t, up, 0, out); set(T, k, bend); set(T, ft, pitch - up - bend - tip, W.turn - yaw + out0, -out - roll);
}
function heroLoco(f, T) {
  const L = f.loco, W = f.way, R = f.M.rest, sc = f.scale, s = clamp(L.speed, 0, 2.2), p = f.phase, br = Math.sin(f.t * 1.9), g = L.guard || 0, o = NB * 3;
  const A = smooth(0.02, f.stature ? 0.12 : 0.3, s), run = smooth(0.35, 0.8, s), spr = smooth(1.05, 1.45, s), D = strideOf(s) * (f.stature || 1) / sc, duty = lerp(lerp(0.6, 0.3, run), 0.235, spr) - 0.045 * smooth(1.5, 2.1, s), I = 1 - A;
  const C = Math.cos(p - 0.25) * A, mid = p - Math.PI * duty, bob = Math.cos(2 * mid), side = Math.cos(mid) * A, leg = R[B.thighR][1] - R[B.footR][1];
  const sink = leg * (I * (0.012 + 0.035 * g) + A * lerp(lerp(0.035, 0.075, run), 0.085, spr)) - br * 0.003 * I + bob * leg * A * lerp(-0.014, 0.034, run), tip = 0.05 * run + 0.04 * spr;
  // the pelvis turns toward where he is going, the chest stays on what he faces
  const hy = W.clip === null ? W.turn : W.clip, tw = W.clip === null ? -W.turn : 0;
  set(T, 'hips', tip, hy + C * W.dir * lerp(0.1, 0.17, run) + I * 0.12, -side * 0.05); T[o] = -side * leg * lerp(0.03, 0.012, run) + I * 0.012; T[o + 1] = -sink; T[o + 2] = 0;
  const own = W.clip === null, tip2 = own ? tip : 0, yaw = own ? T[1] : W.clip, roll = own ? T[2] : 0;
  for (const [t, k, ft, off, sg] of [['thighR', 'shinR', 'footR', 0, -1], ['thighL', 'shinL', 'footL', 0.5, 1]]) {
    const u = (p / TAU + off) % 1, tr = duty * D, front = tr * lerp(0.46, 0.4, run), toe = f.stature ? 0.149 : leg * 0.17; let z, y, pitch; const peel = lerp(0.75, 0.95, run), strike = lerp(-0.28, -0.06, run);
    const ball = (z0, a) => [z0 + toe * (1 - Math.cos(a)), toe * Math.sin(Math.max(a, 0))];
    if (u < duty) { const w = u / duty; pitch = strike * (1 - smooth(0, 0.18, w)) + peel * smooth(lerp(0.55, 0.42, run), 1.06, w); const b = ball(front - w * tr, pitch); z = b[0]; y = b[1]; }
    else { const w = (u - duty) / (1 - duty), b = ball(front - tr, peel * smooth(lerp(0.55, 0.42, run), 1.06, 1)), v = -(1 - duty) * D * 0.55, K = [[0, b[0], b[1], [v, leg * 1.1]]]; for (let i = 0; i < 3; i++) { const m = c => lerp(lerp(SWING.walk[i][c], SWING.run[i][c], run), SWING.sprint[i][c], spr); K.push([m(0), m(1) * leg, m(2) * leg]); } K.push([1, front, 0, [v * 0.6, -leg * 0.35]]);
      const r = swingAt(K, w); z = r[0]; y = Math.max(0, r[1]); pitch = lerp(peel, lerp(0.05, 0.5, run), smooth(0, 0.4, w)); pitch = lerp(pitch, strike, smooth(0.45, 0.95, w)); }
    if (W.dir < 0) { pitch *= -0.25; y *= 0.5; } // backing away: low, careful steps
    // standing: feet apart, one a little ahead, wider when there is a fight
    const sz = leg * (sg > 0 ? 0.07 + 0.13 * g : -0.05 - 0.13 * g), h = R[B[t]]; y *= A; pitch *= A; z *= A * W.dir;
    plant(f, T, t, k, ft, sg, h[0] + sg * leg * (I * (0.045 + 0.05 * g) - A * run * 0.02), z, y, sz * I, sink, pitch, tip2, yaw, roll, I * sg * 0.14);
  }
  const ac = W.push, lean = (run * 0.09 + spr * 0.08) * (W.dir < 0 ? -0.5 : 1);
  set(T, 'spine', 0.02 + lean * W.dir + ac + br * 0.012 * I, tw * 0.45 - C * 0.09 - I * 0.06, side * 0.03); set(T, 'chest', 0.02 + lean * W.dir + ac * 0.7 + br * 0.02 - bob * 0.02 * run * A, tw * 0.55 - C * lerp(0.1, 0.24, run) - I * 0.06, side * 0.03);
  set(T, 'neck', -lean * 0.6 * W.dir - tip * 0.5, C * 0.05, 0); set(T, 'head', -lean * 0.9 * W.dir - tip * 0.5 - ac * 0.8 + bob * 0.015 * run * A, C * 0.07 + Math.sin(f.t * 0.43) * 0.06 * I * (1 - g), 0);
  // arms swing against the legs from the shoulder, elbows bent, closing in front; the blade hand swings less
  for (const [a, fo, sg, m] of [['armR', 'foreR', 1, 0.72], ['armL', 'foreL', -1, 1]]) { const w = C * sg * m, fr = Math.max(0, -w); set(T, a, w * lerp(0.42, lerp(0.8, 1.0, spr), run) + run * 0.12 - 0.06 - g * I * (sg > 0 ? 0.35 : 0.55), sg * -0.1 * run, -sg * (0.15 + g * 0.12 * I + 0.07 * run - fr * 0.12 * run)); set(T, fo, -0.26 - run * (sg > 0 ? 0.85 : 1.2) - spr * 0.15 - fr * 0.4 * run - g * I * (sg > 0 ? 0.45 : 0.75), 0, 0); }
  set(T, 'handR', 0.35 + g * 0.1 + run * 0.55, 0, 0);
  set(T, 'hair', 0.08 + run * 0.4 + spr * 0.12 + bob * 0.07 * A + clamp(-L.vy * 0.05, -0.15, 0.5), -C * 0.1, 0);
  const knee = Math.min(T[B.thighR * 3], T[B.thighL * 3]); set(T, 'flap', lerp(-0.05, clamp(knee * 0.62, -0.8, 0), A) + clamp(L.vy * 0.05, -0.9, 0.3), 0, 0);
  if (L.air) { const u = clamp(L.vy / 8, -1, 1); set(T, 'hips', 0, 0, 0); T[o + 1] = 0; set(T, 'thighR', -0.95 - u * 0.25, 0, -0.08); set(T, 'shinR', 1.3 + u * 0.25, 0, 0); set(T, 'thighL', 0.3 - u * 0.1, 0, 0.08); set(T, 'shinL', 0.7 + u * 0.4, 0, 0);
    set(T, 'armR', -0.3 + u * 0.4, 0, -0.85 + u * 0.3); set(T, 'armL', -0.6 + u * 0.4, 0, 0.95 - u * 0.3); set(T, 'foreR', -0.6); set(T, 'foreL', -0.7); set(T, 'spine', 0.05); set(T, 'chest', 0.16 - u * 0.12); set(T, 'footR', 0.4); set(T, 'footL', 0.6); }
}
/** Once per step, before the pose: which way he travels against where he faces, and the lean of starting and stopping. */
heroLoco.prep = (f, dt, clip) => {
  const L = f.loco, W = f.way || (f.way = { a: 0, dir: 1, turn: 0, push: 0, s: 0, clip: null }), s = L.speed; W.clip = clip && clip.tracks.some(t => t.o === 0) ? -0.35 : null;
  if (s > 0.05) { let a = Math.atan2(L.side, L.fwd); if (Math.abs(a) > (W.dir > 0 ? 1.95 : 1.45)) { W.dir = -1; a -= Math.sign(a) * Math.PI; } else W.dir = 1; W.a += (a - W.a) * damp(16, dt); } else { W.a -= W.a * damp(8, dt); }
  W.turn = clamp(W.a, -0.85, 0.85) * smooth(0.02, 0.3, s); if (dt > 0) W.push += (clamp((s - W.s) / dt * 0.035 * W.dir, -0.2, 0.2) - W.push) * damp(9, dt); W.s = s;
};
// ---- The giants' stride ---------------------------------------------------------------------------
// The same planted feet under two and a half times the height: knees never straight, feet wide, the trunk thrown over
// whichever leg bears it, and every step set down flat.
const giantStride = v => lerp(lerp(2.2, 4.3, smooth(0.4, 3.2, v)), 5.5, smooth(4.2, 5.5, v)); // metres for two steps
const TREAD = [[0.34, -0.24, 0.15], [0.62, 0.14, 0.17], [0.86, 0.46, 0.13]];
function giantLoco(f, T) {
  const L = f.loco, W = f.way, R = f.M.rest, k = f.stature || 1, v = L.speed * 4.6 / Math.sqrt(k), p = f.phase, br = Math.sin(f.t * 1.25), g = L.guard || 0, hu = L.hunch || 0, o = NB * 3, leg = R[B.thighR][1] - R[B.footR][1];
  const A = smooth(0.1, 1.4, v), I = 1 - A, fast = smooth(4.2, 5.4, v), D = giantStride(v) * k / f.scale, duty = lerp(0.52, 0.41, fast), mid = p - Math.PI * duty, C = Math.cos(p - 0.35) * A, side = Math.cos(mid - 0.12) * A, bob = Math.cos(2 * mid - 0.35);
  const sink = leg * (I * (0.045 + 0.03 * g) + A * lerp(0.095, 0.115, fast)) - br * 0.004 * I - bob * leg * A * lerp(0.022, -0.02, fast), tip = 0.03 * A + 0.06 * fast, roll = side * 0.05, yaw = W.turn + C * W.dir * 0.14 + I * 0.1;
  set(T, 'hips', tip, yaw, roll); T[o] = -side * leg * lerp(0.075, 0.05, fast) + I * 0.015 * Math.sin(f.t * 0.6); T[o + 1] = -sink; T[o + 2] = 0;
  const tr = duty * D, front = tr * 0.44, toe = leg * 0.17, peel = lerp(0.62, 0.8, fast), strike = -0.14, ball = (z0, a) => [z0 + toe * (1 - Math.cos(a)), toe * Math.sin(Math.max(a, 0))];
  for (const [t, k, ft, off, sg] of [['thighR', 'shinR', 'footR', 0, -1], ['thighL', 'shinL', 'footL', 0.5, 1]]) {
    const u = (p / TAU + off) % 1; let z, y, pitch;
    if (u < duty) { const w = u / duty; pitch = strike * (1 - smooth(0, 0.1, w)) + peel * smooth(0.55, 1.05, w); const b = ball(front - w * tr, pitch); z = b[0]; y = b[1]; }
    else { const w = (u - duty) / (1 - duty), b = ball(front - tr, peel * smooth(0.55, 1.05, 1)), q = -(1 - duty) * D * 0.55, K = [[0, b[0], b[1], [q, leg * 0.9]]]; for (const m of TREAD) K.push([m[0], m[1] * leg, m[2] * leg * (1 + fast * 0.5)]); K.push([1, front, 0, [q * 0.7, -leg * 0.95]]); const r = swingAt(K, w); z = r[0]; y = Math.max(0, r[1]); pitch = lerp(lerp(peel, 0.12, smooth(0, 0.45, w)), strike, smooth(0.5, 0.95, w)); }
    if (W.dir < 0) { pitch *= -0.25; y *= 0.6; }
    plant(f, T, t, k, ft, sg, R[B[t]][0] + sg * leg * (0.05 * A + (0.1 + 0.05 * g) * I), z * A * W.dir, y * A, leg * (sg > 0 ? 0.13 : -0.1) * I, sink, pitch * A, tip, yaw, roll, sg * 0.16);
  }
  const ac = W.push * 0.8, lean = 0.05 * A + 0.12 * fast, heave = bob * A;
  set(T, 'spine', 0.03 + hu * 0.4 + lean * W.dir + ac + br * 0.014 * I, -W.turn * 0.45 - C * 0.13 - I * 0.05, -roll * 0.9 + side * 0.035); set(T, 'chest', 0.02 + hu * 0.6 + lean * W.dir * 0.8 + ac * 0.6 + br * 0.026 * I - heave * 0.022, -W.turn * 0.55 - C * 0.2 - I * 0.05, side * 0.05);
  set(T, 'neck', -hu * 0.5 - lean * 0.7 * W.dir, C * 0.07, -side * 0.02); set(T, 'head', -hu * 0.35 - lean * 0.8 * W.dir - ac * 0.7 + heave * 0.03 + br * 0.015 * I, C * 0.1 + Math.sin(f.t * 0.4) * 0.07 * I, -side * 0.03);
  // heavy arms, held off the ribs by their own bulk, that arrive a little after the shoulder
  const late = Math.cos(p - 0.75) * A;
  for (const [a, fo, sg, m] of [['armR', 'foreR', 1, L.load ? 0.3 : 0.85], ['armL', 'foreL', -1, 1]]) { const w = C * sg * m; set(T, a, w * lerp(0.4, 0.62, fast) - 0.08 - g * lerp(0.42, 0.16, A) + 0.1 * fast, 0, -sg * (0.24 + 0.12 * g)); set(T, fo, -0.5 - g * lerp(0.5, 0.2, A) - 0.35 * fast + late * sg * m * 0.2, 0, 0); }
  // the club stays level in his fist while the arm moves
  set(T, 'handR', 0.4 + g * 0.1 + fast * 0.3 - (L.load ? C * 0.3 * lerp(0.4, 0.62, fast) + late * 0.06 : 0), 0, 0); set(T, 'hair', 0.08 + fast * 0.35 + heave * 0.09 + clamp(-L.vy * 0.05, -0.15, 0.5), -C * 0.12, side * 0.05);
  set(T, 'flap', lerp(-0.05, clamp(Math.min(T[B.thighR * 3], T[B.thighL * 3]) * 0.62, -0.7, 0), A), 0, side * 0.05);
}
giantLoco.prep = heroLoco.prep;
// ---- The ordinary rakshasas: Rama's stride on a stooping back; stature is how long the legs are beside his ----------
function rakLoco(f, T) { heroLoco(f, T); const h = f.loco.hunch || 0, s = Math.sin(f.t * 1.3); addR(T, 'spine', h * 0.4, 0, 0); addR(T, 'chest', h * 0.6 + s * 0.012, 0, s * 0.015); addR(T, 'neck', -h * 0.45); addR(T, 'head', -h * 0.35); }
rakLoco.prep = heroLoco.prep;
// ---- Drawing the bow -----------------------------------------------------------------------------
// Bow hand, arrow and drawing hand are set on the one line the arrow will fly; the arms are solved to reach it.
const BOW = { S: new V3(), H: new V3(), E: new V3(), d: new V3(), r: new V3(), u: new V3(), x: new V3(), y: new V3(), z: new V3(), a: new V3(), b: new V3(), p: new V3(), G: new V3(), N: new V3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), up: new V3(0, 1, 0) };
function turnTo(f, b, x, y, z, w) { const o = f.bones[b]; BOW.q.setFromRotationMatrix(BOW.m.makeBasis(x, y, z)); o.parent.getWorldQuaternion(BOW.q2).invert(); o.quaternion.slerp(BOW.q2.multiply(BOW.q), w); o.updateMatrixWorld(true); }
function reach(f, arm, fore, hand, to, pole, w, knee) { // shoulder, elbow, wrist: bent toward the pole
  const K = BOW, R = f.M.rest, l1 = R[arm][1] - R[fore][1], l2 = R[fore][1] - R[hand][1]; f.at(arm, 0, 0, 0, K.S); K.a.subVectors(to, K.S); const r = clamp(K.a.length() / f.scale, 0.1, (l1 + l2) * 0.998); K.a.normalize();
  const c = clamp((l1 * l1 + r * r - l2 * l2) / (2 * l1 * r), -1, 1); K.b.copy(pole).addScaledVector(K.a, -pole.dot(K.a)).normalize(); K.E.copy(K.a).multiplyScalar(c * l1).addScaledVector(K.b, Math.sqrt(1 - c * c) * l1); K.a.multiplyScalar(r).sub(K.E).normalize(); K.E.normalize(); // forearm, upper arm
  K.x.crossVectors(K.a, K.E).normalize(); if (knee) K.x.negate(); K.y.copy(K.E).negate(); K.z.crossVectors(K.x, K.y); turnTo(f, arm, K.x, K.y, K.z, w); K.y.copy(K.a).negate(); K.z.crossVectors(K.x, K.y); turnTo(f, fore, K.x, K.y, K.z, w);
}
/** Feet that a blow has driven under the floor are set back on it, the knees bending to allow it. */
function footing(f, floor) {
  const K = BOW, h = (f.M.rest[B.footR][1] + f.lift) * f.scale, yaw = f.group.rotation.y;
  for (const [t, k, ft, sg] of [[B.thighR, B.shinR, B.footR, -1], [B.thighL, B.shinL, B.footL, 1]]) {
    f.at(ft, 0, 0, 0, K.p); const under = floor + h - K.p.y; if (under < 0.004) continue; const a = yaw + sg * 0.22; K.p.y += under; K.N.set(Math.sin(a), 0, Math.cos(a)); K.G.copy(K.p);
    reach(f, t, k, ft, K.G, K.N, smooth(0, 0.05, under), true); K.z.set(Math.sin(a), 0, Math.cos(a)); K.y.set(0, 1, 0); K.x.crossVectors(K.y, K.z); turnTo(f, ft, K.x, K.y, K.z, smooth(0, 0.12, under));
  }
}
/** aim: a point in the world; draw 0..1; loosed: the string hand has let go; w: how far the pose has taken over. */
function drawBow(f, aim, draw, loosed, w) {
  const K = BOW, sc = f.scale, wp = f.M.rest[B.weapL], hd = f.M.rest[B.handL]; f.bones[B.chest].rotation.y -= 0.22 * w; f.bones[B.head].rotation.y += 0.22 * w; f.group.updateMatrixWorld(true);
  f.at(B.head, 0, 0, 0, K.H); K.d.subVectors(aim, K.H).normalize(); for (let i = 0; i < 2; i++) { K.r.crossVectors(K.d, K.up).normalize(); K.N.copy(K.H).addScaledVector(K.d, 0.1 * sc).addScaledVector(K.r, 0.075 * sc); K.N.y -= 0.035 * sc; K.d.subVectors(aim, K.N).normalize(); }
  // the bow stands across the line, tipped a little; its grip as far out as the arm allows
  K.u.crossVectors(K.r, K.d).addScaledVector(K.r, 0.14).normalize(); K.y.copy(K.d).negate(); K.x.crossVectors(K.y, K.u).normalize(); const ox = (wp[0] - hd[0]) * sc, oy = (wp[1] - hd[1]) * sc, oz = (wp[2] - hd[2]) * sc, R = f.M.rest, len = (R[B.armL][1] - R[B.handL][1]) * 0.985 * sc;
  f.at(B.armL, 0, 0, 0, K.S); K.p.copy(K.N).addScaledVector(K.x, -ox).addScaledVector(K.y, -oy).addScaledVector(K.u, -oz).sub(K.S); const k = K.p.dot(K.d), L = -k + Math.sqrt(Math.max(0, k * k - K.p.lengthSq() + len * len)); // |p + d L| = arm
  K.G.copy(K.N).addScaledVector(K.d, L); const B1 = f.bowX || (f.bowX = [new V3(), new V3(), new V3(), new V3(), new V3()]); B1[0].copy(K.x); B1[1].copy(K.y); B1[2].copy(K.u); K.H.copy(K.S).add(K.p).addScaledVector(K.d, L);
  K.p.copy(K.r).multiplyScalar(-0.7); K.p.y -= 0.7; reach(f, B.armL, B.foreL, B.handL, K.H, K.p, w); turnTo(f, B.handL, B1[0], B1[1], B1[2], w);
  f.nockP = B1[3].lerpVectors(K.p.copy(K.G).addScaledVector(K.d, -0.2 * sc), K.N, draw * (2 - draw)); K.H.copy(f.nockP).addScaledVector(K.d, -0.075 * sc); if (loosed) K.H.addScaledVector(K.d, -0.16 * sc).addScaledVector(K.r, 0.1 * sc);
  K.p.copy(K.r).multiplyScalar(0.8).addScaledVector(K.d, -0.5); K.p.y += 0.3; reach(f, B.armR, B.foreR, B.handR, K.H, K.p, w); f.bones[B.handR].quaternion.slerp(K.q.identity(), w); f.bones[B.handR].updateMatrixWorld(true);
}
function shadeLoco(f, T) { // it hangs in the air like something drowned: the robe trails, the arms follow late, now and then a slow beat of the rags
  const L = f.loco, D = f.drift || (f.drift = { f: 0, s: 0 }), k = 0.06, t = f.t; D.f += (L.speed * L.fwd - D.f) * k; D.s += (L.speed * L.side - D.s) * k;
  const s = Math.sin(t * 1.7), s2 = Math.sin(t * 1.7 - 0.7), beat = Math.max(0, Math.sin(t * 2.6)) ** 2, lag = Math.max(0, Math.sin(t * 2.6 - 0.6)) ** 2;
  set(T, 'hips', D.f * 0.30, 0, -D.s * 0.30); set(T, 'spine', 0.08 + s * 0.04, Math.sin(t * 0.9) * 0.08, -D.s * 0.08); set(T, 'chest', 0.14 + s2 * 0.05, Math.sin(t * 0.9 - 0.5) * 0.10, -D.s * 0.08); set(T, 'neck', -0.10 - D.f * 0.12); set(T, 'head', -0.16 - D.f * 0.18 + s * 0.04, Math.sin(t * 0.6) * 0.14, D.s * 0.2 + Math.sin(t * 0.8) * 0.06);
  for (const [a, fo, h, g] of [['armR', 'foreR', 'handR', -1], ['armL', 'foreL', 'handL', 1]]) { const o = Math.sin(t * 1.7 + g * 0.5); set(T, a, 0.12 + D.f * 0.55, 0, g * (1.02 + 0.42 * beat + 0.07 * o)); set(T, fo, -0.32 + D.f * 0.2, 0, g * (-0.28 + 0.45 * lag)); set(T, h, 0.25 + 0.25 * lag, 0, g * (-0.30 + 0.5 * lag)); }
  set(T, 'flap', 0.10 + D.f * 0.62 + s2 * 0.10, 0, Math.sin(t * 1.3) * 0.10 - D.s * 0.45); T[NB * 3 + 1] = s * 0.07 + beat * 0.05;
}

// ---- Cloth: a ribbon of points that trails its anchor --------------------------------------------
class Ribbon {
  constructor(scene, fig, bone, off, n, seg, width, c1, c2) {
    Object.assign(this, { fig, bone, off, n, seg, width }); this.q = []; for (let i = 0; i < n; i++) this.q.push({ p: new V3(), o: new V3() }); this.fresh = true;
    const g = this.g = new THREE.BufferGeometry(), a = new THREE.Color(c1), b = new THREE.Color(c2), col = [], ix = [], gl = [];
    for (let i = 0; i < n; i++) { const c = i > n - 2 ? b : a; const k = 1 - 0.25 * i / n; for (let s = 0; s < 3; s++) { const e = s === 1 ? c : b; col.push(e.r * k, e.g * k, e.b * k); gl.push(3); } if (i < n - 1) for (let s = 0; s < 2; s++) { const v = i * 3 + s; ix.push(v, v + 3, v + 1, v + 1, v + 3, v + 4); } }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 9), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 9), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(gl, 1)); g.setIndex(ix);
    const m = this.m = figMaterial(0xffb469, 0.5); m.userData.u.uFill.value = 0.3; m.side = THREE.DoubleSide; this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.castShadow = true; scene.add(this.mesh);
  }
  update(dt, time, pos, yaw) {
    const Q = this.q, a = this.fig.at(this.bone, ...this.off, _a), h = dt * dt; if (this.fresh || Q[0].p.distanceToSquared(a) > 9) { Q.forEach((q, i) => { q.p.copy(a); q.p.y -= i * this.seg; q.o.copy(q.p); }); this.fresh = false; }
    const bx = -Math.sin(yaw), bz = -Math.cos(yaw), sc = this.fig.scale, M = this.cloak, air = M ? 0.972 : 0.93, fall = M ? 15 : 9.5; if (M) { const v = Math.hypot(a.x - Q[0].p.x, a.z - Q[0].p.z) / dt; this.go = (this.go || 0) + ((v > 40 ? 0 : v) - (this.go || 0)) * damp(3, dt); } const reach = M ? this.seg * Math.sin(Math.min(1.25, 0.30 + this.go * 0.085)) : 0; Q[0].p.copy(a); // a cloak is heavy: it hangs, and only a rush lifts it
    for (let i = 1; i < this.n; i++) {
      const q = Q[i], vx = (q.p.x - q.o.x) * air, vy = (q.p.y - q.o.y) * air, vz = (q.p.z - q.o.z) * air; q.o.copy(q.p); const w = Math.sin(time * 3.1 + i * 0.7) * 1.6;
      q.p.x += vx + (bx * 2.6 + w * bz * 0.8) * h; q.p.y += vy - fall * h; q.p.z += vz + (bz * 2.6 - w * bx * 0.8) * h;
    }
    for (let it = 0; it < 3; it++) for (let i = 1; i < this.n; i++) {
      const A = Q[i - 1].p, C = Q[i].p; _b.subVectors(C, A); if (M) { const hz = Math.hypot(_b.x, _b.z), k = Math.min(1, reach / (hz || 1)); _b.x *= k; _b.z *= k; _b.y = -Math.sqrt(Math.max(0, this.seg * this.seg - hz * hz * k * k)); } const l = _b.length() || 1e-4; C.copy(A).addScaledVector(_b, this.seg / l);
      const dx = C.x - pos.x, dz = C.z - pos.z, bk = dx * bx + dz * bz, lim = (this.cloak ? 0.20 + 0.17 * smooth(0.3, 0.9, i / this.n) : 0.11 + 0.08 * Math.min(1, i / 4)) * sc; if (bk < lim && C.y < a.y + 0.1) { C.x += bx * (lim - bk); C.z += bz * (lim - bk); }
      if (C.y < pos.y - 0.6 + 0.62) C.y = pos.y + 0.02;
    }
    this.lay(time, yaw, bx, bz);
  }
  lay(time, yaw, bx, bz) {
    const Q = this.q, P = this.g.attributes.position.array, N = this.g.attributes.normal.array, rx = Math.cos(yaw), rz = -Math.sin(yaw);
    for (let i = 0; i < this.n; i++) {
      const p = Q[i].p, w = this.width * (0.62 + 0.5 * i / this.n), fl = Math.sin(time * 5 - i * 0.9) * 0.02 * i / this.n; _b.subVectors(Q[Math.min(i + 1, this.n - 1)].p, Q[Math.max(i - 1, 0)].p).normalize(); _c.set(rx, 0, rz).cross(_b).negate();
      for (let s = 0; s < 3; s++) { const k = (s - 1) * w, u = i * 9 + s * 3, bulge = s === 1 ? 0.025 : fl * (s - 1); P[u] = p.x + rx * k + bx * bulge; P[u + 1] = p.y; P[u + 2] = p.z + rz * k + bz * bulge; N[u] = _c.x + rx * (s - 1) * 0.4; N[u + 1] = _c.y; N[u + 2] = _c.z + rz * (s - 1) * 0.4; }
    }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.normal.needsUpdate = true;
  }
}
const _a = new V3(), _b = new V3(), _c = new V3();
/** The hilt at his hip: a copy of the sword's grip and guard, seen in the scabbard while the blade is not in his hand. */
function sheathed(fig) {
  const M = fig.M, H = window.MODEL_DATA[fig.kind].hip, g = M.geo.attributes, ix = M.geo.index.array, m = M.inv[B.weapR], nm = new THREE.Matrix3().setFromMatrix4(m), map = new Map(), F = [], src = [], v = new V3();
  const ok = i => g.skinIndex.getX(i) === B.weapR && v.fromBufferAttribute(g.position, i).applyMatrix4(m).z < 0.16; for (let i = 0; i < ix.length; i += 3) if (ok(ix[i]) && ok(ix[i + 1]) && ok(ix[i + 2])) for (let k = 0; k < 3; k++) { const a = ix[i + k]; if (!map.has(a)) { map.set(a, src.length); src.push(a); } F.push(map.get(a)); }
  const o = new THREE.BufferGeometry(), put = (k, s, f) => { const a = new Float32Array(src.length * s); src.forEach((i, n) => { f(i); v.toArray(a, n * 3); }); o.setAttribute(k, new THREE.BufferAttribute(a, s)); }, one = k => o.setAttribute(k, new THREE.BufferAttribute(Float32Array.from(src, i => g[k].getX(i)), 1));
  put('position', 3, i => v.fromBufferAttribute(g.position, i).applyMatrix4(m)); put('normal', 3, i => v.fromBufferAttribute(g.normal, i).applyMatrix3(nm).normalize()); put('color', 3, i => v.fromBufferAttribute(g.color, i)); one('aG'); one('aAO'); o.setAttribute('uv', new THREE.Float32BufferAttribute(src.flatMap(i => [g.uv.getX(i), g.uv.getY(i)]), 2)); o.setIndex(F);
  const s = new THREE.Mesh(o, suitMaterial(M.suit, 0xffb469, 0.5)), d = new V3(...H.d); s.material.userData.u.uFill.value = 0.36; s.quaternion.setFromUnitVectors(new V3(0, 0, 1), d); s.position.set(...H.p).addScaledVector(d, -0.1); s.castShadow = true; s.frustumCulled = false; fig.bones[0].add(s); return s;
}
/** Rama's scarves and the lords' cloaks: the same trailing points, drawn as gathered cloth with its woven border. at: its place in the wearer's picture */
class Scarf extends Ribbon {
  constructor(scene, fig, bone, off, n, seg, width, at, cloak) {
    super(scene, fig, bone, off, n, seg, width, 0xffffff, 0xffffff); this.cloak = cloak; const R = this.R = (n - 1) * 2 + 1, K = this.K = cloak ? 23 : 11, u = [], ix = []; for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) { u.push(at[0] + at[2] * c / (K - 1), at[1] + at[3] * r / (R - 1)); if (r < R - 1 && c < K - 1) { const v = r * K + c; ix.push(v, v + K, v + 1, v + 1, v + K, v + K + 1); } }
    const g = this.mesh.geometry = this.g = new THREE.BufferGeometry(), F = (k, s, v) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(R * K * s).fill(v), s)); F('position', 3, 0); F('normal', 3, 0); F('color', 3, 1); F('aG', 1, 3); F('aAO', 1, 0.1); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
    if (fig.M.suit) { this.m = this.mesh.material = suitMaterial(fig.M.suit, 0xffb469, 0.5); this.m.userData.u.uFill.value = 0.3; } this.g.attributes.position.setUsage(THREE.DynamicDrawUsage); this.g.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  }
  lay(time, yaw, bx, bz) {
    const Q = this.q, { R, K, n } = this, P = this.g.attributes.position.array, N = this.g.attributes.normal.array, A = this.g.attributes.aAO.array, rx = Math.cos(yaw), rz = -Math.sin(yaw);
    for (let r = 0; r < R; r++) {
      const i = r >> 1, h = r & 1, a = Q[i].p, b = Q[Math.min(i + 1, n - 1)].p, k = r / (R - 1); if (h) { const z = Q[Math.max(i - 1, 0)].p, w = Q[Math.min(i + 2, n - 1)].p; _a.set((a.x + b.x) * 0.5625 - (z.x + w.x) * 0.0625, (a.y + b.y) * 0.5625 - (z.y + w.y) * 0.0625, (a.z + b.z) * 0.5625 - (z.z + w.z) * 0.0625); } else _a.copy(a);
      _b.subVectors(b, h ? a : Q[Math.max(i - 1, 0)].p).normalize(); _c.set(rx, 0, rz).cross(_b).normalize(); if (_c.x * bx + _c.z * bz < 0 && Math.abs(_c.y) < 0.98) _c.negate(); // out from the back
      const M = this.cloak, sc = this.fig.scale, w = this.width * (M ? 0.62 + 0.38 * smooth(0, 0.9, k) : 0.3 + 0.85 * smooth(0, 0.75, k)), dp = M ? (0.010 + 0.016 * smooth(0, 0.4, k)) * sc : 0.026 - 0.008 * k, ph = M ? 0.6 + k * 0.7 + Math.sin(time * 0.9 + k * 2) * 0.25 : k * 2.2 + time * 0.8, fq = M ? 15 : 7.5;
      for (let c = 0; c < K; c++) { const s = c / (K - 1) * 2 - 1, fo = Math.sin(s * fq + ph) * dp + Math.sin(s * 3.1 - ph * 0.7) * dp * 0.7 - (M ? s * s * 0.075 * sc * (1 - 0.5 * k) : 0), x = s * w + Math.cos(s * fq + ph) * 0.006, v = (r * K + c) * 3, fl = Math.sin(time * 5 - k * 6 + s) * (M ? 0.03 : 0.012) * k, hem = M ? (0.05 * s * s * (1 - k) + (r === R - 1 ? (Math.sin(c * 2.3) * 0.5 + Math.sin(c * 5.1 + 1) * 0.5) * 0.05 : 0)) * sc : 0; P[v] = _a.x + rx * x + _c.x * (fo + fl); P[v + 1] = _a.y + _c.y * (fo + fl) - 0.02 * s * s * k + hem; P[v + 2] = _a.z + rz * x + _c.z * (fo + fl); A[r * K + c] = clamp(0.32 - Math.sin(s * fq + ph) * dp * (M ? 7 : 9), 0, 0.7); }
    }
    for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) { const v = (r * K + c) * 3, l = (r * K + Math.max(c - 1, 0)) * 3, q = (r * K + Math.min(c + 1, K - 1)) * 3, u = (Math.max(r - 1, 0) * K + c) * 3, d = (Math.min(r + 1, R - 1) * K + c) * 3, ax = P[q] - P[l], ay = P[q + 1] - P[l + 1], az = P[q + 2] - P[l + 2], ex = P[d] - P[u], ey = P[d + 1] - P[u + 1], ez = P[d + 2] - P[u + 2]; let x = ey * az - ez * ay, y = ez * ax - ex * az, z = ex * ay - ey * ax; const m = 1 / (Math.hypot(x, y, z) || 1); N[v] = x * m; N[v + 1] = y * m; N[v + 2] = z * m; }
    for (const k of ['position', 'normal', 'aAO']) this.g.attributes[k].needsUpdate = true;
  }
}
