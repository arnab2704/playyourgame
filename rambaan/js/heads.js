// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-30
// The faces: textured heads on the figures' own bones, with skin, wet eyes, teeth, lashes and hair that catch the light.
'use strict';
const HEADS = window.HEADS = { cache: {}, wait: [], tex: null };
/** Unpacks a picture beside the game instead of in its way. */
const unpack = (b64, flip) => createImageBitmap(new Blob([bytes(b64)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: flip ? 'flipY' : 'none' });
/** A phone has a small graphics memory: there each picture is halved, and they are unpacked one after another. */
let queue = Promise.resolve();
const halved = b64 => queue = queue.catch(() => {}).then(() => unpack(b64)).then(im => im.width < 700 ? im : createImageBitmap(im, { resizeWidth: im.width >> 1, resizeHeight: im.height >> 1, resizeQuality: 'medium', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(q => { im.close(); return q; }));
const headTex = (b64, srgb) => { const t = new THREE.Texture(); t.flipY = false; t.isHead = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; HEADS.pic(t, b64); return t; };
/** Fills a texture from packed text, and frees the unpacked copy once the graphics card has it. */
HEADS.pics = []; HEADS.pic = (t, b64, flip) => { const go = () => (PHONE && t.isHead ? halved(b64) : unpack(b64, flip)).then(im => { t.image = im; if (!t.hold) t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; im.close(); }; }, () => console.error('a picture did not load')); HEADS.pics.push([t, go]); const p = go(); HEADS.wait.push(p); return p; };
/** The graphics card forgot everything (sleep, a driver restart): unpack every picture again, then take the far trees' pictures again. */
HEADS.again = () => { HEADS.rush(); const none = document.createElement('canvas'); none.width = none.height = 1; for (const [t] of HEADS.pics) t.image = none; return Promise.all(HEADS.pics.map(([t, go]) => go().then(() => t.dispose()))).then(() => FOREST.bake()); };
HEADS.ready = () => Promise.all(HEADS.wait);
HEADS.strands = fine => fine ? HEADS.tex2 || (HEADS.tex2 = headTex(window.HEAD_HAIR_FINE, false)) : HEADS.tex || (HEADS.tex = headTex(window.HEAD_HAIR, false));
// skin seen from a hand's breadth: a small tile of pores and fine lines, laid over the face many times
HEADS.pores = () => { if (HEADS.pore) return HEADS.pore; const S = 256, C = 30, h = new Float32Array(S * S), px = [], D = new Uint8Array(S * S * 4); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < C * C; i++) px.push([(i % C + 0.15 + r() * 0.7) / C * S, (Math.floor(i / C) + 0.15 + r() * 0.7) / C * S, 0.5 + r() * 0.8]);
  const at = (x, y) => px[((y + C) % C) * C + (x + C) % C]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const cx = Math.floor(x / S * C), cy = Math.floor(y / S * C); let a = 9e9, b = 9e9, w = 1; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = at(cx + i, cy + j); let dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; w = p[2]; } else if (d < b) b = d; } h[y * S + x] = -Math.exp(-((a / (2.1 * w)) ** 2)) * w + Math.min(1, (b - a) / 3) * 0.32; }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const g = (i, j) => h[((y + j + S) % S) * S + (x + i + S) % S], i = (y * S + x) * 4; D[i] = 128 + clamp((g(-1, 0) - g(1, 0)) * 95, -127, 127); D[i + 1] = 128 + clamp((g(0, -1) - g(0, 1)) * 95, -127, 127); D[i + 2] = clamp(200 + h[y * S + x] * 110, 0, 255); D[i + 3] = 255; }
  const t = HEADS.pore = new THREE.DataTexture(D, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
function headGeo(D, M4s, hair) { // unpacks one part, sets it in the figure's frame
  const n = D.n, buf = bytes(D.d).buffer; let at = 0; const take = (T, k) => { const a = new T(buf, at, k); at += k * T.BYTES_PER_ELEMENT; return a; };
  const p = take(Int16Array, n * 3), uv = take(Uint16Array, n * 2), nm = D.m || 3, mo = D.R2 ? take(Int16Array, n * 3 * nm) : null, ix = take(Uint16Array, D.i), nr = take(Int8Array, n * 3), c = take(Uint8Array, n * 3), g = take(Uint8Array, n), ao = take(Uint8Array, n), w = take(Uint8Array, n * 3);
  const G = new THREE.BufferGeometry(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), v = new V3(), K = D.R / 32767, C = new Float32Array(n * 3), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), B4 = hair ? [B.head, B.hair, B.chest] : [B.head, B.neck, B.chest];
  for (let i = 0; i < n; i++) { v.set(p[i * 3] * K, p[i * 3 + 1] * K, p[i * 3 + 2] * K).applyMatrix4(M4s); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; v.set(nr[i * 3], nr[i * 3 + 1], nr[i * 3 + 2]).transformDirection(M4s); N[i * 3] = v.x; N[i * 3 + 1] = v.y; N[i * 3 + 2] = v.z; for (let k = 0; k < 3; k++) { C[i * 3 + k] = (c[i * 3 + k] / 255) ** 2; si[i * 4 + k] = B4[k]; sw[i * 4 + k] = w[i * 3 + k]; } }
  const A = (nm, a, k, z = false) => G.setAttribute(nm, new THREE.BufferAttribute(a, k, z)); A('position', P, 3); A('normal', N, 3); A('uv', uv, 2, true); A('color', C, 3); A('aG', new Float32Array(g), 1); A('aAO', ao, 1, true); A('skinIndex', si, 4); A('skinWeight', sw, 4, true);
  if (mo) { const e = new THREE.Matrix3().setFromMatrix4(M4s), k = D.R2 / 32767; for (let m = 0; m < nm; m++) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v.set(mo[(m * n + i) * 3] * k, mo[(m * n + i) * 3 + 1] * k, mo[(m * n + i) * 3 + 2] * k).applyMatrix3(e); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; } A(['aBlink', 'aJaw', 'aAnger', 'aSmile', 'aPain', 'aFocus', 'aRound'][m], a, 3); } }
  G.setIndex(new THREE.BufferAttribute(ix, 1)); return G;
}
HEADS.of = M => HEADS.cache[M.key] || (HEADS.cache[M.key] = (M.heads || []).filter(h => (window.HEAD_DATA || {})[h.name]).map(h => {
  const D = window.HEAD_DATA[h.name], [x, y, z, k, rx, ry, rz] = h.at, m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(k, k, k)), T = HEADS['t_' + h.name] || (HEADS['t_' + h.name] = [headTex(D.tex[0], true), headTex(D.tex[1], false)]);
  const face = headGeo(D.face, m, false), hair = D.hair ? headGeo(D.hair, m, true) : null; return { face, far: lightGeo(face, D.face), hair, thin: D.fine && hair ? thin(hair) : null, map: T[0], bump: T[1], fine: D.fine, eyes: D.eyes && D.eyes.map(e => new V3(...e).applyMatrix4(m)) };
}));

const HEAD = {
  vert: s => s.replace('#include <common>', `#include <common>
    attribute float aG, aAO; flat varying float vM; varying float vAO; varying vec3 vOP, vC; varying vec2 vT;
    attribute vec3 aBlink, aJaw, aAnger; uniform vec3 uExp;
    #ifdef HERO
      attribute vec3 aSmile, aPain, aFocus, aRound; uniform vec4 uMood; uniform vec3 uEyeL, uEyeR; uniform vec2 uGaze;
      vec3 turn(vec3 v) { float a = uGaze.x, b = uGaze.y; v = vec3(v.x*cos(a) + v.z*sin(a), v.y, -v.x*sin(a) + v.z*cos(a)); return vec3(v.x, v.y*cos(b) + v.z*sin(b), -v.y*sin(b) + v.z*cos(b)); }
    #endif`)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      #if defined(HERO) && defined(FACE)
        if (aG > 5.5 && aG < 6.7) objectNormal = turn(objectNormal);
      #endif`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vM = aG; vAO = aAO;
      #if defined(HERO) && defined(FACE)
        vAO *= 1. - .85*uExp.x*step(aG, .5)*min(1., length(aBlink)*260.); // a lid that comes out of its fold comes out of the dark
      #endif
      vOP = position; vC = color; vT = uv;
      transformed += aBlink*uExp.x + aJaw*uExp.y + aAnger*uExp.z;
      #ifdef HERO
        transformed += aSmile*uMood.x + aPain*uMood.y + aFocus*uMood.z + aRound*uMood.w;
        #ifdef FACE
          if (aG > 5.5 && aG < 6.7) { vec3 c = position.x > 0. ? uEyeL : uEyeR; transformed = c + turn(position - c); }
        #endif
      #endif`),
  frag: s => FIG.head(s).replace('#include <color_fragment>', `
      #ifdef FACE
        vec4 bm = texture2D(tBump, vT); float gloss = bm.b; float eyeW = 0., irisR = 0.;
        if (vM > 5.5 && vM < 6.7 || vM > 7.5) { // the eye: white with faint veins, a fibred iris under a clear dome
          vec2 q = vT*2.-1.;
          #ifdef HERO
            // the iris lies under a clear dome, so it shifts against the white as the view moves
            vec3 pE = normalize(vViewPosition), dxe = dFdx(-vViewPosition), dye = dFdy(-vViewPosition); vec2 txe = dFdx(vT), tye = dFdy(vT); float sg = sign(txe.x*tye.y - txe.y*tye.x); vec3 Te = normalize((dxe*tye.y - dye*txe.y)*sg + 1e-9), Be = normalize((dye*txe.x - dxe*tye.x)*sg + 1e-9); q -= vec2(dot(pE,Te), dot(pE,Be))*.075*smoothstep(.56,.2,length(q));
          #endif
          float r = length(q), a = atan(q.y, q.x); irisR = r; eyeW = 1.;
          vec3 white = mix(vec3(.62,.54,.5), vec3(.5,.24,.2), smoothstep(.5,.95,r)*.75); white = mix(white, vec3(.5,.1,.07), smoothstep(.06,.0,abs(n3(vec3(q*7., 2.))-.5))*smoothstep(.45,.9,r)*.4);
          float fib = n3(vec3(cos(a)*9., sin(a)*9., r*5.))*.6 + n3(vec3(cos(a)*24., sin(a)*24., r*9.))*.5, k = smoothstep(.0,.46,r);
          vec3 ir = vC*(.35+1.5*fib)*mix(1.4,.55,k); ir = mix(ir, vC*vec3(1.5,1.3,.8)*(.5+.8*fib), smoothstep(.3,.17,r)*.45); ir *= 1. - .92*smoothstep(.34,.44,r); ir *= smoothstep(PUPIL - .015, PUPIL + .02, vM > 7.5 ? abs(q.x)*2.6 + abs(q.y)*.32 : r);
          #ifdef HERO
            white = mix(vec3(.66,.63,.62), vec3(.5,.3,.28), smoothstep(.55,1.,r)*.7); white = mix(white, vec3(.55,.13,.1), smoothstep(.045,.0,abs(n3(vec3(q*8., 2.))-.5))*smoothstep(.5,.95,r)*.3);
            float f2 = pow(n3(vec3(cos(a)*13., sin(a)*13., r*3.)), 1.4); ir = vC*(.32 + 1.35*f2)*mix(1.25,.8,smoothstep(.17,.42,r)); ir = mix(ir, vec3(.3,.13,.035)*(.4+f2), smoothstep(.31,.2,r)*.5); ir += vC*1.3*smoothstep(.1,-.32,q.y)*smoothstep(.42,.25,r); ir *= 1. - .9*smoothstep(.35,.43,r); ir *= smoothstep(PUPIL - .012, PUPIL + .014, r);
          #endif
          diffuseColor.rgb = mix(ir, vM > 7.5 ? mix(white, vC, .3)*.5 : white, smoothstep(.425,.475,r)); gloss = 1.;
          if (vM > 7.5) glowE = ir*smoothstep(.46,.4,r)*2.2;
        } else { diffuseColor.rgb = texture2D(map, vT).rgb*vC; }
      #else
        vec4 st = texture2D(tBump, vT); vec2 mx = dFdx(vT), my = dFdy(vT); diffuseColor.a = min(1., st.a*(1. + .32*max(0., .5*log2(max(dot(mx,mx), dot(my,my))*1048576.)))); diffuseColor.rgb = vC*(.1 + 1.75*st.r); float gloss = .5;
      #endif`)
    .replace('#include <map_fragment>', '').replace('#include <normal_fragment_maps>', `
      vec3 gN = normal;
      #ifdef FACE
        if (eyeW < .5) { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec2 tx = dFdx(vT), ty = dFdy(vT); float dt = tx.x*ty.y - tx.y*ty.x;
          if (abs(dt) > 1e-14) { vec3 Tn = (dx*ty.y - dy*tx.y)*sign(dt), Bn = (dy*tx.x - dx*ty.x)*sign(dt); Tn = normalize(Tn - normal*dot(normal, Tn)); Bn = normalize(Bn - normal*dot(normal, Bn)); vec2 b = bm.rg*2.-1.;
          #ifdef HERO
            vec3 po = texture2D(tPore, vT*vec2(15.,17.)).rgb; float zone = step(vM, 6.5)*smoothstep(.12,.5,gloss); b += (po.rg*2.-1.)*.34*zone; gloss *= mix(1., .55+.6*po.b, zone);
          #endif
          float z = sqrt(max(1.-dot(b,b), .05)); normal = normalize(normal*z + Tn*b.x + Bn*b.y); } }
      #endif`)
    .replace('#include <opaque_fragment>', `
      vec3 pV = normalize(vViewPosition), base = diffuseColor.rgb; float nv = saturate(dot(pV, normal)), fr = pow(1.-nv, 4.), ao = 1.-vAO, nl = dot(normal, uSunV), gl = dot(gN, uSunV);
      #if defined(HERO) && defined(FACE)
        if (vM > 6.7 && vM < 7.5) { ao = .42 + .58*ao; base = mix(base, vec3(dot(base, vec3(.33))), .35); }
      #endif
      vec3 sun = reflectedLight.directDiffuse/max(base, vec3(.02)); float lit = saturate(max(sun.r, max(sun.g, sun.b))*.45), up = dot(normal, uUpV);
      vec3 mao = mix(vec3(ao), pow(vec3(ao), vec3(.55,.9,1.)), .75);
      outgoingLight = reflectedLight.directDiffuse*mix(mao, vec3(1.), .4) + reflectedLight.indirectDiffuse*mao*ao + (base*1.1+.008)*uFill*mao*(.3+.7*nv)*mix(vec3(1.05,.95,.86), vec3(.9,1.,1.14), up*.5+.5);
      vec3 hv = normalize(pV+uSunV), rf = reflect(-pV, normal); float nh = saturate(dot(normal, hv)), ry = dot(rf, uUpV);
      #ifdef FACE
        #ifdef HERO
          // light goes into skin and comes out redder and softer: the shadow's edge, the ears and the wings of the nose
          float sn = saturate(nl), sg = saturate(gl); vec3 E = reflectedLight.directDiffuse/max(base, vec3(.02)); float Es = max(E.r, max(E.g, E.b));
          float bd = eyeW < .5 && vM < .5 ? smoothstep(-.125, -.17, vOP.y - AT_Y + .25*max(vOP.z, 0.)) : 0.; // from the neck down he is lit as his body is, or the join shows
          if (eyeW < .5) { vec3 soft = clamp(vec3((sg + .03)/(sn + .03)), 0., 1.8); outgoingLight += reflectedLight.directDiffuse*mix(mao, vec3(1.), .4)*(soft - 1.)*vec3(.75,.45,.3)*(1. - bd); }
          float ear = smoothstep(.069,.08,abs(vOP.x))*step(vM, .5); outgoingLight += vec3(.8,.2,.13)*ear*pow(saturate(-dot(pV, uSunV)*.5+.5), 2.)*saturate(-gl+.3)*ao*ao*.25;
          if (eyeW > .5) { float shade = smoothstep(.0,.55,ao); outgoingLight = base*(uFill*.62 + E*.42 + envC(.3)*.22)*mix(.22,1.,shade)*mix(1.,.62,smoothstep(.05,.5,vT.y*2.-1.));
            vec3 L1 = normalize(pV + normalize(pV*.75 + uUpV*.62 + vec3(-.38,0.,0.))); float g1 = dot(gN, L1); outgoingLight += vec3(1.,.97,.92)*smoothstep(.9925,.9965,g1)*1.25*mix(.45,1.,shade); outgoingLight += vec3(1.,.9,.78)*pow(nh, 420.)*2.2*(.15+lit); outgoingLight += vec3(.55,.62,.7)*smoothstep(.988,.995,dot(gN, normalize(pV + normalize(pV*.8 - uUpV*.55 + vec3(.3,0.,0.)))))*.16; outgoingLight += envC(ry + .2)*(.06 + .7*fr)*shade; outgoingLight += vec3(.8,.75,.72)*smoothstep(.34,.14,ao)*smoothstep(.02,.12,ao)*step(vT.y,.5)*.12; }
          else { float wetT = vM > 6.5 ? 1. : 0., vh = saturate(dot(pV, hv)), F = .028 + .972*pow(1.-vh, 5.); vec2 ro = vec2(mix(.62,.36,gloss), mix(.42,.2,gloss)); vec2 a2 = ro*ro*ro*ro, dd = nh*nh*(a2 - 1.) + 1., Dg = a2/(3.1416*dd*dd); float sp = (Dg.x*.75 + Dg.y*.3)*F/(4.*max(.12, vh*vh));
            vec3 bare = outgoingLight; outgoingLight += base*vec3(.75,.16,.1)*smoothstep(-.3,.06,gl)*smoothstep(.45,.0,gl)*(.35+.65*ao)*(1.-wetT)*.9;
            outgoingLight += E*sp*3.1416*.92*(.35+.65*ao); outgoingLight += envC(ry)*(.012 + .05*gloss*gloss + .3*fr*(.4+gloss))*ao*ao; if (wetT > .5) outgoingLight += vec3(.5)*pow(nh, 90.)*lit;
            if (bd > 0.) { bare += base*vec3(.85,.2,.08)*smoothstep(-.32,.08,gl)*smoothstep(.5,.0,gl)*(.35+.65*ao) + vec3(1.,.86,.7)*(pow(nh, mix(9.,58.,gloss*gloss))*.16 + pow(nh, mix(30.,190.,gloss))*.42*gloss)*(.1+lit)*(.4+.6*ao) + envC(ry)*(.02+.05*gloss+.3*fr)*ao*ao; outgoingLight = mix(outgoingLight, bare, bd); } }
        #else
        if (eyeW > .5) { outgoingLight *= .55 + .45*ao; outgoingLight += vec3(1.,.95,.88)*(smoothstep(.9962,.9982, dot(gN, normalize(pV + normalize(pV*.8 + uSunV*.35 + uUpV*.75))))*1.1 + pow(nh, 300.)*lit)*ao; outgoingLight += envC(ry + .25)*(.05 + .5*fr)*smoothstep(.1,.75,ao); outgoingLight += glowE; }
        else { float wetT = vM > 6.5 ? 1. : 0.;
          outgoingLight += base*vec3(.85,.2,.08)*smoothstep(-.32,.08,gl)*smoothstep(.5,.0,gl)*(.35+.65*ao)*(1.-wetT);
          float a1 = mix(9., 58., gloss*gloss), a2 = mix(30., 190., gloss); outgoingLight += vec3(1.,.86,.7)*(pow(nh,a1)*.16 + pow(nh,a2)*.42*gloss)*(.1+lit)*(.4+.6*ao)*SHINE; outgoingLight += envC(ry)*(.02+.05*gloss+.3*fr)*ao*ao*SHINE; }
        #endif
      #else
        vec3 dX = dFdx(-vViewPosition), dY = dFdy(-vViewPosition); vec2 uX = dFdx(vT), uY = dFdy(vT); vec3 T = normalize((dY*uX.x - dX*uY.x)*sign(uX.x*uY.y - uX.y*uY.x) + 1e-9); T = normalize(T + gN*(st.r-.5)*.35);
        float th = dot(T, hv), s1 = pow(sqrt(max(1.-th*th,0.)), 90.), t2 = dot(normalize(T+gN*.16), hv), s2 = pow(sqrt(max(1.-t2*t2,0.)), 26.); outgoingLight *= .75; outgoingLight += (vec3(1.,.8,.6)*s1*.02*(.2+1.6*st.r) + (base*1.6+.002)*s2*.4)*(.12+lit)*ao*ao*HAIRSHINE + envC(up)*(.002+.018*fr)*ao;
      #endif
      #ifdef FACE
        outgoingLight += uRim*fr*(.3+.7*saturate(gl*.5+.5))*.8*(.25+.75*ao);
      #else
        outgoingLight += uRim*fr*saturate(gl*.5+.5)*.03*ao;
      #endif`) + '\n',
};
const headTail = `
      if (uHolo.r + uHolo.g + uHolo.b > 0.) { float l = dot(outgoingLight, vec3(.4,.45,.15)); outgoingLight = uHolo*(l*1.15 + pow(1.-nv,1.6)*1.5 + .05)*(.86+.14*sin(vOP.y*70.)); }
      if (uDis > 0.) { float d = n3(vOP*9.) - uDis*1.15; if (d < 0.) discard; outgoingLight = mix(vec3(3.2,.9,.15), outgoingLight, smoothstep(0.,.12,d)); }
      outgoingLight += uFlash;
      #include <opaque_fragment>`;
FIG.head = s => s.replace('#include <common>', `#include <common>
    flat varying float vM; varying float vAO; varying vec3 vOP, vC; varying vec2 vT; uniform sampler2D tBump; uniform vec3 uFlash, uRim, uSunV, uUpV, uHolo; uniform float uDis, uFill; vec3 glowE = vec3(0.);
    #ifdef FACE
      uniform sampler2D map;
    #endif
    #ifdef HERO
      uniform sampler2D tPore;
    #endif` + FIG.noise);
function headHook(s) { Object.assign(s.uniforms, this.userData.u); s.vertexShader = HEAD.vert(s.vertexShader); s.fragmentShader = HEAD.frag(s.fragmentShader).replace('vec3 pV = normalize(vViewPosition), base', '/*lit*/ vec3 pV = normalize(vViewPosition), base') ; s.fragmentShader = s.fragmentShader.replace("*.03*ao;\n      #endif", m => m + headTail); }
const faceKey = () => 'astra-face', hairKey = () => 'astra-hair';
function headMaterials(u, H, o = {}) {
  const f = new THREE.MeshLambertMaterial({ vertexColors: true }), ex = { value: new V3() }; f.defines = { FACE: 1, PUPIL: '.17', SHINE: '1.' }; f.userData.u = Object.assign({}, u, { map: { value: H.map }, tBump: { value: H.bump }, uExp: ex }); if (H.fine) { f.defines.HERO = 1; f.defines.AT_Y = H.eyes[0].y.toFixed(4); f.defines.PUPIL = '.15'; ex.mood = { value: new THREE.Vector4(0, 0, 0, 0) }; ex.gaze = { value: new THREE.Vector2() }; Object.assign(f.userData.u, { uMood: ex.mood, uGaze: ex.gaze, uEyeL: { value: H.eyes[0] }, uEyeR: { value: H.eyes[1] }, tPore: { value: HEADS.pores() } }); } f.onBeforeCompile = headHook; f.customProgramCacheKey = faceKey; let h = null;
  if (H.hair) { h = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42 }); h.defines = { HAIRSHINE: H.fine ? '2.4' : '1.' }; if (H.fine) h.defines.HERO = 1; h.userData.u = Object.assign({}, u, { tBump: { value: HEADS.strands(H.fine) }, uExp: ex }, H.fine ? { uMood: ex.mood, uGaze: ex.gaze } : {}); h.onBeforeCompile = headHook; h.customProgramCacheKey = hairKey; }
  let lf = null, lh = null; if (H.fine) { // the same face and hair without the close-up work
    lf = new THREE.MeshLambertMaterial({ vertexColors: true }); lf.defines = { FACE: 1, PUPIL: '.17', SHINE: '1.' }; lf.userData.u = f.userData.u; lf.onBeforeCompile = headHook; lf.customProgramCacheKey = faceKey;
    lh = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42 }); lh.defines = { HAIRSHINE: '2.4' }; lh.userData.u = h.userData.u; lh.onBeforeCompile = headHook; lh.customProgramCacheKey = hairKey; }
  return { f, h, lf, lh, ex: ex.value, mood: ex.mood && ex.mood.value, gaze: ex.gaze && ex.gaze.value };
}
// puts the heads on a figure; the figure's flash, burn and glow reach them through the same uniforms
HEADS.figs = new Set();
HEADS.wear = fig => { HEADS.figs.add(fig); const kit = fig.skin.heads || (fig.skin.heads = HEADS.of(fig.M).map(H => headMaterials(fig.u, H))); fig.heads = HEADS.of(fig.M).map((H, i) => { const m = kit[i], o = { m, H, blink: fxr() * 4, meshes: [] }; for (const [g, mat] of [[H.face, m.f], [H.hair, m.h]]) { if (!g) continue; const s = new THREE.SkinnedMesh(g, mat); s.bind(fig.mesh.skeleton, new THREE.Matrix4()); s.frustumCulled = false; s.boundingSphere = FIG_BALL; s.castShadow = true; s.position.copy(fig.mesh.position); fig.pivot.add(s); o.meshes.push(s); if (mat === m.h) { s.customDepthMaterial = HEADS.depth || (HEADS.depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: null, map: HEADS.strands(), alphaTest: 0.4, side: THREE.DoubleSide })); } } return o; }); };
// full detail up close, the light one further off; a little slack stops a figure on the line from flickering
const dress = (h, close) => { h.meshes[0].material = close ? h.m.f : h.m.lf; h.meshes[1].material = close ? h.m.h : h.m.lh; h.meshes[1].geometry = close ? h.H.hair : h.H.thin; };
/** Builds the shaders of the close and the far face before play, so neither is met for the first time in a fight. */
HEADS.build = (renderer, scene, camera) => { for (const c of [false, true]) { for (const f of HEADS.figs) for (const h of f.heads) if (h.m.lf) dress(h, c); renderer.compile(scene, camera); } };
// every other lock, for when he is not seen close; the lashes stay
function thin(g) {
  const ix = g.index.array, n = g.attributes.position.count, up = new Uint32Array(n), uv = g.attributes.uv.array, id = new Map(), out = []; for (let i = 0; i < n; i++) up[i] = i; const top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < ix.length; i += 3) { const a = top(ix[i]), b = top(ix[i + 1]), c = top(ix[i + 2]), m = Math.min(a, b, c); up[a] = up[b] = up[c] = m; }
  for (let i = 0; i < ix.length; i += 3) { const r = top(ix[i]); if (!id.has(r)) id.set(r, id.size); if (uv[ix[i] * 2] > 49100 || id.get(r) % 2) out.push(ix[i], ix[i + 1], ix[i + 2]); }
  const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(new THREE.BufferAttribute(new Uint16Array(out), 1)); return o;
}
HEADS.detail = eye => { for (const f of HEADS.figs) { if (!f.group.visible) continue; const d = eye.distanceTo(f.group.position) / f.scale, k = f.near ? 1.12 : 1, C = CONFIG.detail_distance.value; f.near = d < C * k; f.close = d < C * 0.5 * (f.close ? 1.12 : 1); f.mesh.geometry = f.near ? f.M.geo : f.M.far; for (const h of f.heads) { h.meshes[0].geometry = f.close ? h.H.face : h.H.far; if (h.meshes[1]) h.meshes[1].castShadow = f.near; if (h.m.lf) dress(h, f.close); } } };
HEADS.free = fig => { HEADS.figs.delete(fig); };
// every picture unpacked and on the graphics card before the first fight
HEADS.warm = (kinds, renderer) => {
  for (const k of kinds) HEADS.of(model(k)); HEADS.strands(); renderer.initTexture(HEADS.pores()); const now = new Set([HEADS.strands(), HEADS.strands(true), SUITS.rama.map, SUITS.rama.bump, ...HEADS.t_rama]);
  HEADS.later = HEADS.pics.map(p => p[0]).filter(t => t.isHead && !now.has(t)); for (const t of HEADS.later) t.hold = true;
  return HEADS.ready().then(() => { for (const t of now) renderer.initTexture(t); });
};
/** Behind the title: the rest of the cast goes to the graphics card, one picture at a time. */
HEADS.trickle = renderer => { const t = HEADS.later.shift(); if (!t) return; HEADS.show(t); renderer.initTexture(t); setTimeout(() => HEADS.trickle(renderer), 24); };
HEADS.show = t => { if (!t.hold) return; t.hold = false; if (t.image) t.needsUpdate = true; };
/** Play has begun: whatever is still waiting goes over the moment it is first seen. */
HEADS.rush = () => { for (const t of HEADS.later || []) HEADS.show(t); HEADS.later = []; };
// blinking, and a mouth and brow that answer the fight: anger and jaw from 0 to 1
HEADS.live = (fig, dt, anger, jaw) => { for (const h of fig.heads || []) { h.blink -= dt; if (h.blink < -0.16) h.blink = 1.6 + fxr() * 3.6; const e = h.m.ex, k = damp(9, dt); e.x = h.blink < 0 ? Math.sin(clamp(-h.blink / 0.16, 0, 1) * Math.PI) : 0; e.y += (jaw - e.y) * k; e.z += (anger - e.z) * k; } };
for (const k of ['land', 'roll']) if (CLIPS[k]) CLIPS[k].face = 0; // a calm face
for (const k of ['draw', 'loose', 'vayu', 'varuna']) if (CLIPS[k]) CLIPS[k].face = 1; // set brow, closed mouth
// every picture starts unpacking now, while the world is being built
for (const k in window.SUIT_DATA || {}) suitOf(k); for (const k in window.HEAD_DATA || {}) { const T = window.HEAD_DATA[k].tex; HEADS['t_' + k] = [headTex(T[0], true), headTex(T[1], false)]; }
