// PROTOTYPE - NOT FOR PRODUCTION
// Question: does an old, real-looking forest that darkens round the rakshasas and heals behind Rama make the Dandaka worth saving?
// Date: 2026-12-31
'use strict';
// The ground, the trees, the grass and the water, all from scanned surfaces. How each land fares is in LAND (world.js).
const FOREST = { layers: ['litter', 'grass', 'dirt', 'pebble', 'rock', 'cliff', 'bark', 'smooth', 'palm', 'dead'], sunC: { value: new THREE.Color(1, 1, 1) }, ambC: { value: new THREE.Color(1, 1, 1) }, wet: { value: 0 } };
{
  const n = FOREST.layers.length, S = 512, D = new Uint8Array(S * S * 4 * n); for (let i = 0; i < D.length; i += 4) { D[i] = 88; D[i + 1] = 84; D[i + 2] = 62; D[i + 3] = 128; }
  const A = FOREST.surf = new THREE.DataArrayTexture(D, S, S, n); A.format = THREE.RGBAFormat; A.colorSpace = THREE.SRGBColorSpace; A.wrapS = A.wrapT = THREE.RepeatWrapping; A.magFilter = THREE.LinearFilter; A.minFilter = THREE.LinearMipmapLinearFilter; A.generateMipmaps = true; A.anisotropy = CHEAP ? 1 : 2; A.needsUpdate = true;
  const P = FOREST.plants = new THREE.Texture(); P.colorSpace = THREE.SRGBColorSpace; P.anisotropy = 1; P.generateMipmaps = true; P.minFilter = THREE.LinearMipmapLinearFilter;
  const text = u => u.slice(u.indexOf(',') + 1), load = u => unpack(text(u));
  /** Settles once every scan is unpacked. In the last quarter of each pixel goes its height, taken from how bright it is. */
  FOREST.ready = Promise.all([HEADS.pic(P, text(FOREST_ART.plants), true), ...FOREST.layers.map((k, i) => load(FOREST_ART[k]).then(im => {
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, S, S); const d = x.getImageData(0, 0, S, S).data; let m = 0; for (let q = 1; q < d.length; q += 64) m += d[q]; m /= d.length / 64;
    for (let q = 0; q < d.length; q += 4) d[q + 3] = clamp(128 + (d[q + 1] - m) * 1.5, 6, 255); D.set(d, i * S * S * 4);
  }))]).then(() => { A.needsUpdate = true; window.FOREST_ART = null; FOREST.done = true; }); HEADS.wait.push(FOREST.ready);
}
const fogU = () => THREE.UniformsUtils.clone(THREE.UniformsLib.fog), litU = () => ({ sunC: FOREST.sunC, ambC: FOREST.ambC, uLand: LAND_U });
/** Autumn lies on the eastern hills, round the altar of Agni and the peak of Vayu. */
const autumn = (x, z) => smooth(165, 95, Math.hypot(x - 205, z - 95));

/** A surface wrapped round a thing from two sides, as bark or rock. layer: which scan; s: how often it repeats; moss: how much grows on it. */
function wrapped(layer, s, moss, up = false) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.userData.w = { uSurf: { value: FOREST.surf }, uW: { value: new THREE.Vector3(layer, s, moss) }, uLand: LAND_U };
  m.onBeforeCompile = up ? wrapUp : wrapTwo; return m;
}
const wrapGo = (s, w, top) => {
  Object.assign(s.uniforms, w);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP, vON; varying float vIl;\n' + LAND_GL).replace('#include <begin_vertex>', `#include <begin_vertex>
    vOP = position; vON = normal; vec4 oW = vec4(position, 1.);
    #ifdef USE_INSTANCING
      vOP *= length(instanceMatrix[0].xyz); oW = instanceMatrix*oW;
    #endif
    vIl = land((modelMatrix*oW).xz);`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP, vON; varying float vIl; uniform sampler2DArray uSurf; uniform vec3 uW;').replace('#include <color_fragment>', `#include <color_fragment>
    vec3 aN = abs(vON); vec3 q = vOP*uW.y; vec4 b1 = texture(uSurf, vec3(q.z, q.y, uW.x)), b2 = texture(uSurf, vec3(q.x, q.y, uW.x)); vec4 bk = mix(b1, b2, smoothstep(.38, .62, aN.z/(aN.x+aN.z+.001)));
    ${top ? 'bk = mix(bk, texture(uSurf, vec3(q.xz, uW.x)), smoothstep(.55,.8,aN.y));' : ''}
    float ms = smoothstep(.35, .75, vON.y*.6 + bk.a*.75 + (texture(uSurf, vec3(q.xz*.31 + q.y*.2, 1.)).a - .5)*1.3 - vOP.y*.045)*uW.z*(1.-max(vIl,0.)*.75);
    diffuseColor.rgb *= mix(bk.rgb*2.5, vec3(.34,.46,.12)*(.35+bk.a*1.3), ms);`);
};
function wrapTwo(s) { wrapGo(s, this.userData.w, false); }
function wrapUp(s) { wrapGo(s, this.userData.w, true); }

Object.assign(World.prototype, {
  /** What lies underfoot at a spot: fallen leaves, grass, trodden earth, river stones; c gets the land's own stain. */
  layAt(x, z, w, c, ny) {
    const y = groundY(x, z), n = vnoise(x * 0.35, z * 0.35), rd = gridAt(ROADD, x, z), sd = siteD(x, z), lf = gridAt(LEAF, x, z), fa = autumn(x, z);
    w[2] = Math.max(smooth(4.8, 1.9, rd + (n - 0.5) * 3), smooth(3.5, -2, sd + (n - 0.5) * 4) * 0.8); w[3] = Math.max(smooth(1.3, 0.1, y + (n - 0.5) * 0.9), smooth(4.2, 2, gridAt(BROOK, x, z) + (n - 0.5) * 2)); w[0] = clamp(0.22 + lf * 0.95 + fa * 0.45 + smooth(0.5, 0.75, vnoise(x * 0.09 + 4, z * 0.09)) * 0.45, 0, 1) * (1 - w[2] * 0.7); w[1] = Math.max(0.12, 1 - w[0] * 0.8 - w[2]);
    const b = burnt(x, z), d = dusky(x, z), v = boneW(x, z), g = gloom(x, z); c.setRGB(1, 1, 1).lerp(_wc.setRGB(0.34, 0.27, 0.25), b * 0.8).lerp(_wc.setRGB(0.66, 0.62, 0.95), d * 0.6).lerp(_wc.setRGB(1.15, 0.92, 0.72), v * 0.5).lerp(_wc.setRGB(0.62, 0.72, 0.9), g * 0.6);
  },
  ground() {
    const N = 40, cn = (GN - 1) / N, I = [], c = new THREE.Color(), w = [0, 0, 0, 0], m = new THREE.MeshLambertMaterial({ vertexColors: true }); this.chunks = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, d = a + N + 1; I.push(a, d, b, b, d, d + 1); } const ix = new THREE.Uint16BufferAttribute(I, 1), h = (i, j) => H[clamp(j, 0, GN - 1) * GN + clamp(i, 0, GN - 1)], v = new V3();
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { nT: { value: noiseTex }, uT: windU, uSurf: { value: FOREST.surf }, uLand: LAND_U, uWet: FOREST.wet });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; attribute float aL; varying vec4 vWt; varying vec3 vW; varying vec3 vK; varying float vL; ' + LAND_GL).replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; vWt = aW; vL = aL; vK = vec3(normal.y, land(position.xz), abs(normal.x)/(abs(normal.x)+abs(normal.z)+.001));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vWt; varying vec3 vW, vK; varying float vL; uniform sampler2D nT; uniform sampler2DArray uSurf; uniform float uT, uWet;')
        .replace('#include <color_fragment>', `
          vec2 g = vW.xz*.36; vec4 A = texture(uSurf, vec3(g, 0.)), B = texture(uSurf, vec3(g*.83+.37, 1.)), C = texture(uSurf, vec3(g*.66, vWt.w > vWt.z ? 3. : 2.)); float cw = max(vWt.z, vWt.w); float ill = max(vK.y,0.), wl = max(-vK.y,0.);
          vec3 wt = vec3(vWt.xy, cw); wt += wt*vec3(A.a,B.a,C.a)*1.2; wt = max(wt - max(max(wt.x,wt.y),wt.z) + .34, 0.); wt /= wt.x+wt.y+wt.z;
          vec4 bm = texture2D(nT, vW.xz*.03); float big = bm.r, mid = bm.g; vec3 gr = B.rgb*mix(vec3(.42,.6,.34), vec3(.86,.82,.56), smoothstep(.35,.7,big)); gr = mix(gr, dot(gr,vec3(.33))*vec3(1.02,.92,.74), ill*.8); gr *= mix(vec3(1.), vec3(.86,1.22,.62), wl);
          vec3 col = A.rgb*wt.x*1.25 + gr*wt.y*1.35 + C.rgb*wt.z*1.08; float rock = smoothstep(.80,.66,vK.x + (B.a-.5)*.14);
          if (rock > 0.) { vec2 rx = vec2(vW.z,vW.y)*.17, rz = vec2(vW.x,vW.y)*.17; float kx = smoothstep(.35,.65,vK.z); vec3 r = textureGrad(uSurf, vec3(mix(rz,rx,step(.5,vK.z)), 5.), mix(dFdx(rz),dFdx(rx),kx), mix(dFdy(rz),dFdy(rx),kx)).rgb; col = mix(col, r*mix(vec3(1.), vec3(.62,.8,.5), smoothstep(.45,.7,mid)*.7), rock); }
          float dap = smoothstep(.4,.62, texture2D(nT, vW.xz*.05 + vec2(sin(uT*.35)*.006, uT*.0012)).b), sh = vL*(1.-ill*.6)*smoothstep(-.3,.6,vW.y);
          col *= (.78 + mid*.5)*mix(1., mix(.46, 1.35, dap), sh)*1.55; col *= mix(1., .5, smoothstep(.55,-.1,vW.y)*.8 + uWet*.7); diffuseColor.rgb = col*mix(vec3(1.), vColor.rgb, .3 + .7*ill);`);
    };
    for (let cj = 0; cj < cn; cj++) for (let ci = 0; ci < cn; ci++) {
      const P = [], C = [], Nn = [], W4 = [], L = [], x0 = ci * N, z0 = cj * N; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const gi = x0 + i, gj = z0 + j, x = gi * CELL - HALF, z = gj * CELL - HALF; P.push(x, h(gi, gj), z); v.set(h(gi - 1, gj) - h(gi + 1, gj), CELL * 2, h(gi, gj - 1) - h(gi, gj + 1)).normalize(); Nn.push(v.x, v.y, v.z); this.layAt(x, z, w, c, v.y); C.push(c.r, c.g, c.b); W4.push(...w); L.push(gridAt(LEAF, x, z)); }
      const g = new THREE.BufferGeometry(), at = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); at('position', P, 3); at('normal', Nn, 3); at('color', C, 3); at('aW', W4, 4); at('aL', L, 1); g.setIndex(ix); const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.renderOrder = 0.6; this.scene.add(mesh); this.chunks.push({ m: mesh, x: (x0 + N / 2) * CELL - HALF, z: (z0 + N / 2) * CELL - HALF });
    }
    this.courts();
  },
  /** The Godavari, the brooks that feed it, and every fall: one sheet. st: metres down the stream and across it; fl: which way it runs, and 1 where it falls. */
  water() {
    const P = [], D = [], ST = [], FL = [], SD = [], I = [], S = 4; let n = 0; const put = (x, y, z, d, s, t, fx, fz, f, u = 0) => { SD.push(u); P.push(x, y, z); D.push(d); ST.push(s, t); FL.push(fx, fz, f); return n++; };
    for (let z = -20; z < 200; z += S) for (let x = -284; x < 284; x += S) { let lo = 9; for (const [a, b] of [[0, 0], [S, 0], [0, S], [S, S], [2, 2]]) lo = Math.min(lo, groundY(x + a, z + b)); if (lo > 0.05) continue; const q = []; for (const [a, b] of [[0, 0], [S, 0], [0, S], [S, S]]) { const X = x + a, Z = z + b, sl = (riverZ(X + 2) - riverZ(X - 2)) / 4, l = Math.hypot(1, sl); q.push(put(X, 0, Z, -groundY(X, Z), X, Z, 1 / l, sl / l, 0)); } I.push(q[0], q[2], q[1], q[1], q[2], q[3]); }
    this.spray = []; const W = 6; // across
    for (const B of BROOKS) { let was = null, len = 0; B.S.forEach((p, i) => { const a = B.S[Math.max(0, i - 1)], b = B.S[Math.min(B.S.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, row = []; if (i) len += Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z); for (let k = 0; k <= W; k++) { const u = k / W * 2 - 1, x = p.x - dz / l * u * p.w, z = p.z + dx / l * u * p.w; row.push(put(x, p.y + (p.f > 0.5 ? 0.12 * Math.sin(k * 5.3 + i) : 0), z, p.f > 0.5 ? 0.6 : 0.62 * (1 - u * u) + 0.02, len, u * p.w, dx / l, dz / l, p.f, u)); } if (was) for (let k = 0; k < W; k++) I.push(was[k], was[k + 1], row[k], was[k + 1], row[k + 1], row[k]); was = row; }); this.spray.push(...B.F); }
    const g = new THREE.BufferGeometry(); for (const [k, a, c] of [['position', P, 3], ['dep', D, 1], ['st', ST, 2], ['fl', FL, 3], ['sd', SD, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, c)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, uniforms: { ...fogU(), ...litU(), nT: { value: noiseTex }, t: windU, sun: { value: sunDir }, dark: this.dim, sky: { value: this.airC = new THREE.Color(0.5, 0.6, 0.7) } }, vertexShader: `attribute float dep; attribute vec2 st; attribute vec3 fl; varying float vD, vI; attribute float sd; varying float vSide; varying vec3 vP, vF; varying vec2 vS; ${LAND_GL}
      #include <fog_pars_vertex>
      void main(){ vD = dep; vP = position; vS = st; vF = fl; vSide = abs(sd)*.62; vI = land(position.xz); vec4 mvPosition = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`, fragmentShader: `uniform sampler2D nT; uniform float t, dark; uniform vec3 sun, sky, sunC, ambC; varying float vD, vI, vSide; varying vec3 vP, vF; varying vec2 vS;
      #include <fog_pars_fragment>
      void main(){ float side = 1.; vec2 q = vP.xz, w = vF.xy*t; float ill = max(vI,0.); vec3 v = normalize(cameraPosition-vP); float far = length(cameraPosition-vP);
        // two sheets of ripples ride the current
        vec2 r1 = texture2D(nT, q*.11 - w*.07).rg, r2 = texture2D(nT, q*.31 - w*.16 + .4).gr; vec2 rp = (r1-.5)*.75 + (r2-.5)*.55; vec3 n = normalize(vec3(rp.x*.5, 1., rp.y*.5)); vec3 r = reflect(-v, n); r.y = abs(r.y); float f = .035+.8*pow(1.-max(dot(n,v),0.),4.6);
        // what it mirrors: dark trees low down, sky above them
        vec3 wood = mix(vec3(.035,.06,.028), sky*.4, .25), mir = mix(wood, sky*.72, smoothstep(.12,.75,r.y + (r1.r-.5)*.2)); float gl = pow(max(dot(r,sun),0.),90.);
        vec3 deep = mix(mix(vec3(.10,.17,.10), vec3(.012,.06,.055), smoothstep(.15,1.7,vD)), vec3(.055,.05,.03), ill*.85)*(ambC*.6+sunC*.55), c = mix(deep, mir, f) + sunC*gl*1.3*(1.-ill);
        float a = mix(smoothstep(.0,1.5,vD)*.78+.1, .9, ill*smoothstep(0.,.5,vD)); a = max(a, f*1.15);
        float ed = smoothstep(.2,.0,vD + (r2.x-.5)*.25)*.5, st = 0.; 
        if (vF.z > .01) { float s1 = texture2D(nT, vec2(vS.y*.21, vS.x*.035 - t*.42)).r, s2 = texture2D(nT, vec2(vS.y*.62+.3, vS.x*.07 - t*.7)).g; float s3 = texture2D(nT, vec2(vS.y*.09+.6, vS.x*.012 - t*.2)).b; st = (smoothstep(.40,.72, s1*.55+s2*.35+s3*.25)*.95 + .1)*vF.z; float ez = smoothstep(.5,.62, vSide + (s2-.5)*.5); side = mix(1., 1.-ez, step(.45,vF.z)); }
        float fo = clamp(ed + st, 0., 1.); c = mix(c, vec3(.82,.88,.88)*(ambC*.62+sunC*.42)*mix(1.,.55,ill), fo); a = max(a, fo*.95);
        c *= mix(1.,.2,dark); gl_FragColor = vec4(c, clamp(a,0.,.97)*side*smoothstep(-.03,.05,vD));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
    const w = this.waterMesh = new THREE.Mesh(g, m); w.renderOrder = 2; w.frustumCulled = false; this.scene.add(w);
    { // white breath where the falls land
      const Q = [], C = []; for (const f of this.spray) for (let i = 0; i < f.n; i++) { Q.push(f.x + (hash2(i, 3) - 0.5) * f.w * 2, f.y + hash2(i, 4) * f.h * 0.16, f.z + (hash2(i, 5) - 0.5) * f.w * 1.2); C.push(hash2(i, 6), f.w); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); sg.setAttribute('k', new THREE.Float32BufferAttribute(C, 2));
      const sm = this.sprayM = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...fogU(), ...litU(), t: windU, nT: { value: noiseTex }, dark: this.dim }, vertexShader: `attribute vec2 k; uniform float t; varying float a, z;
        #include <fog_pars_vertex>
        void main(){ float u = fract(k.x + t*.22); vec3 p = position + vec3(sin(k.x*40.)*u*k.y*.6, u*(1.+k.y*.35), cos(k.x*60.)*u*k.y*.6); vec4 mvPosition = modelViewMatrix*vec4(p,1.); a = sin(u*3.1416)*.42*smoothstep(1.5,7.,-mvPosition.z)*smoothstep(170.,90.,-mvPosition.z); z = k.x*9.; gl_PointSize = min(300., (1.+u)*(1.3+k.y*.55)*620./-mvPosition.z); gl_Position = projectionMatrix*mvPosition;
          #include <fog_vertex>
        }`, fragmentShader: `varying float a, z; uniform sampler2D nT; uniform vec3 sunC, ambC; uniform float dark;
        #include <fog_pars_fragment>
        void main(){ vec2 q = gl_PointCoord-.5; float d = max(0.,1.-length(q)*2.); float s = smoothstep(.25,.8,texture2D(nT, q*.35+z).r+d*.4)*d; gl_FragColor = vec4(vec3(.85,.9,.92)*(ambC*.6+sunC*.45)*mix(1.,.2,dark), s*a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }` })); sm.frustumCulled = false; sm.renderOrder = 5; this.scene.add(sm);
    }
  },
  trees() {
    // lit at the corners of each card, so the pixels stay cheap where many leaves overlap. A red below nought in the tree's colour marks autumn.
    const leafM = this.leafM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: true, fog: true, uniforms: { ...fogU(), ...litU(), map: { value: FOREST.plants }, uT: windU, sun: { value: sunDir }, dark: this.dim }, vertexShader: `uniform float uT, dark; uniform vec3 sun, sunC, ambC; varying vec3 vU; varying vec3 vC; ${LAND_GL}
      #include <fog_pars_vertex>
      void main(){ vec4 o = instanceMatrix*vec4(0.,0.,0.,1.); float l0 = land(o.xz), ill = max(l0,0.), wl = max(-l0,0.); vec3 ic = abs(instanceColor), p = position; float lone = step(.98, color.b); // leaves that only a freed land puts out
        if (lone > .5) p = mix(vec3(0.,3.,0.), p, step(.35, wl));
        p += vec3(sin(uT*1.3+position.y*1.7+position.x), sin(uT*1.7+position.x*2.)*.5, cos(uT*1.1+position.z*1.5))*.05; vec4 w = modelMatrix*instanceMatrix*vec4(p,1.); vec3 n = normalize(mat3(instanceMatrix)*normal), v = normalize(w.xyz-cameraPosition);
        float d = max(dot(n,sun)*.62+.38, 0.), back = pow(max(dot(v,sun),0.),3.); vec3 l = ambC*mix(vec3(.24,.27,.2), vec3(.62,.72,.74), n.y*.5+.5) + sunC*(d*d*1.35 + vec3(1.,1.02,.45)*back*(.25+.75*d)*1.15); vec3 tint = min(color, vec3(1.))*ic; tint = mix(tint, vec3(dot(tint,vec3(.33)))*vec3(1.05,.88,.62), ill*.75);
        vC = tint*l*mix(vec3(1.), vec3(.06,.085,.14), dark); vU = vec3(uv, .5 + ill*.17); if (instanceColor.r < 0. && uv.y > .5 && uv.x < .25) vU.x += .25;
        vec4 mvPosition = viewMatrix*w; vU.z -= smoothstep(12.,60.,-mvPosition.z)*(uv.x > .75 && uv.x < .875 ? -.08 : .26); bool low = uv.y > .5 && (uv.x > .875 || (uv.x > .5 && uv.x < .625)); /* ferns and trunk ivy may come close; boughs clear the view */ vU.z += (low ? smoothstep(1.1,.5,-mvPosition.z) : smoothstep(4.2,2.,-mvPosition.z))*.7; gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`, fragmentShader: `uniform sampler2D map; varying vec3 vU; varying vec3 vC;
      #include <fog_pars_fragment>
      void main(){ vec4 t = texture2D(map, vU.xy); if (t.a < vU.z) discard; gl_FragColor = vec4(t.rgb*vC*1.12, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
    const FOUR = [[-1, -1], [1, -1], [1, 1], [-1, 1]], SIX = [[-0.48, -0.94], [0.48, -0.94], [0.98, 0], [0.48, 0.94], [-0.48, 0.94], [-0.98, 0]]; const TW = 0.25, e = new THREE.Euler(), q = new THREE.Quaternion(), A = new V3(), c = new THREE.Color();
    // a heap of leaf cards; tile: which plant of the sheet
    const Cards = () => { const p = [], n = [], uv = [], col = [], ix = []; return { add(x, y, z, w, h, rx, ry, rz, tile, nx, ny, nz, r, g, b, foot = false) { q.setFromEuler(e.set(rx, ry, rz, 'YXZ')); const k = p.length / 3, tx = tile % 4 * TW, ty = tile < 4 ? 0.5 : 0; const bough = tile < 2; for (const [sx, sy] of bough ? SIX : FOUR) { A.set(sx * w, foot ? (sy + 1) * h : sy * h, 0).applyQuaternion(q); p.push(x + A.x, y + A.y, z + A.z); n.push(nx, ny, nz); uv.push(tx + 0.003 + (TW - 0.006) * (sx * 0.5 + 0.5), ty + 0.003 + 0.494 * (sy * 0.5 + 0.5)); col.push(r, g, b); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); if (bough) ix.push(k, k + 3, k + 4, k, k + 4, k + 5); }, tri(P, N, U, C, I) { const k = p.length / 3; p.push(...P); n.push(...N); uv.push(...U); col.push(...C); for (const i of I) ix.push(k + i); }, build() { const g = new THREE.BufferGeometry(); for (const [a, b, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(a, new THREE.Float32BufferAttribute(b, s)); g.setIndex(ix); return g; } }; };
    // loose vines from a bough, bent a little so they never hang like a ruler
    const hang = (L, x, y, z, long, a, flip) => { const P = [], N = [], U = [], C = [], I = [], w = long * 0.2, c = Math.cos(a), s = Math.sin(a), n = 3; for (let j = 0; j <= n; j++) for (const k of [-1, 1]) { const t = j / n, b = Math.sin(t * 2.6) * 0.22 + (k > 0 ? 0.12 : -0.05) * t, v = 0.58 - t * 0.1; P.push(x + c * w * k - s * b, y - t * long, z + s * w * k + c * b); N.push(-s * 0.7, 0.5, c * 0.7); U.push(flip ? 0.8125 - k * 0.0605 : 0.8125 + k * 0.0605, 0.996 - t * 0.49); C.push(v, v * 0.95, v); if (j && k > 0) { const q = j * 2; I.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); } } L.tri(P, N, U, C, I); };
    const crownOf = (L, crown, rn, lone) => crown.forEach(([cx, cy, cz, r], k) => { const m = r > 2.6 ? 11 : 8; for (let i = 0; i < m; i++) { const u = rn(k * 40 + i) * 1.7 - 0.7, a = (i + rn(k * 50 + i + 3) * 0.7) / m * TAU * 2.4, s = Math.sqrt(Math.max(0, 1 - u * u)), rr = r * (0.55 + rn(i + k * 13) * 0.45), dx = s * Math.cos(a), dy = u * 0.62, dz = s * Math.sin(a), sz = r * (0.68 + rn(i + 60) * 0.22), v = 0.62 + dy * 0.42 + rn(i + 100) * 0.26, l = Math.hypot(dx, dy + 0.35, dz) || 1; L.add(cx + dx * rr, cy + dy * rr, cz + dz * rr, sz, sz, rn(i + 70) * 1.3 - 0.65 - dy * 1.3, a + rn(i + 80), rn(i + 90) * 6, 0, dx / l, (dy + 0.35) / l, dz / l, v * (0.92 + rn(i + 7) * 0.2), v, lone ? 1 : Math.min(0.97, v * 0.92)); } });
    const variants = [0, 1, 2].map(v => { // the old ones: roots like walls, boughs like trees, ivy to the ground
      const g = new Geo(), W = [[0, 1]], Ht = 11.5 + v * 1.4, bark = [0xb0a490, 0xc4b8a6, 0x9c8e7c][v], mossy = 0x9aa070, lean = (v - 1) * 0.7, L = Cards(), rn = k => hash2(v * 31 + k, k * 7 + 3), nr = 5 + v, ring = (y, r, x, z, c2 = bark) => [y, r, r, x, z, c2, W], str = [0.03, 0.05, 0.07, 0.1, 0.17, 0.5, 1.15, 1.7], butt = (a, i) => 1 + str[i] * Math.pow(0.5 + 0.5 * Math.cos(a * nr + v), 2.2) + 0.05 * Math.sin(a * 3 + i * 1.7);
      g.loft([ring(Ht, 0.14, lean * 1.5, 0.4), ring(Ht * 0.78, 0.34, lean, 0.25), ring(Ht * 0.56, 0.52, lean * 0.5, 0.1), ring(Ht * 0.36, 0.64, lean * 0.15, 0), ring(Ht * 0.18, 0.72, 0, 0), ring(1.15, 0.78, 0, 0, mossy), ring(0.42, 0.86, 0, 0, mossy), ring(-0.7, 1.02, 0, 0, 0x7a7c58)], 20, 0, butt);
      for (let i = 0; i < nr; i++) { const a = (i * TAU - v) / nr, C = Math.cos(a), Z = Math.sin(a), l = 3.1 + rn(i + 40) * 1.7, w = 0.5 * (rn(i + 44) - 0.5); g.curve([[C * 1.05, 0.62, Z * 1.05], [C * 1.9 - Z * w, 0.34, Z * 1.9 + C * w], [C * l * 0.75 - Z * w * 2, 0.2, Z * l * 0.75 + C * w * 2], [C * l, -0.3, Z * l]], 0.27, mossy, 0, 4, t => 1.15 - t * 0.7, 5); }
      const crown = [[lean * 1.5, Ht + 1, 0.4, 3.3]];
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rn(i), l = 3.7 + rn(i + 9) * 2.1, y0 = Ht * (0.46 + 0.055 * i), y1 = y0 + 2.1 + rn(i + 20) * 1.4, ex = Math.cos(a) * l + lean, ez = Math.sin(a) * l; g.curve([[lean * 0.45, y0, 0.05], [ex * 0.4 + lean * 0.3, y0 + 0.6, ez * 0.4], [ex * 0.72 + 0.3 * Math.sin(i * 3), lerp(y0, y1, 0.5), ez * 0.72], [ex, y1, ez]], 0.27, bark, 0, 5, t => 1.2 - t * 0.85, 5); crown.push([ex, y1 + 0.5, ez, 2.15 + rn(i + 30) * 0.9]); if (i % 3 === v % 3) for (let k = 0; k < 1 + (i + v) % 2; k++) { const f = 0.5 + k * 0.3 + rn(i) * 0.1; if (rn(i * 5 + k * 11 + 2) < 0.62) hang(L, ex * f, lerp(y0, y1, f) + 0.12, ez * f, 2.6 + rn(k + i * 3) * 1.8, a + k * 1.3 + rn(i + k + 5) * 0.8, rn(i * 3 + k) < 0.5); } if (v !== 1 && i === 3) { const f = 0.66; g.curve([[ex * f, lerp(y0, y1, f), ez * f], [ex * f + 0.25, y0 * 0.62, ez * f + 0.2], [ex * f - 0.12, y0 * 0.3, ez * f + 0.1], [ex * f + 0.1, -0.5, ez * f - 0.1]], 0.07, bark, 0, 6, t => 0.7 + t * 0.9 + 0.25 * Math.sin(t * 17), 5); } }
      if (v !== 1) { // ivy climbs the trunk and follows every fold of it
        const RG = [[-0.7, 1.02, 0, 0, 7], [0.42, 0.86, 0, 0, 6], [1.15, 0.78, 0, 0, 5], [Ht * 0.18, 0.72, 0, 0, 4], [Ht * 0.36, 0.64, lean * 0.15, 0, 3], [Ht * 0.56, 0.52, lean * 0.5, 0.1, 2], [Ht * 0.78, 0.34, lean, 0.25, 1]], on = (a, y) => { let i = 0; while (i < 5 && y > RG[i + 1][0]) i++; const A = RG[i], B = RG[i + 1], t = clamp((y - A[0]) / (B[0] - A[0]), 0, 1), r = lerp(A[1] * butt(a, A[4]), B[1] * butt(a, B[4]), t) + 0.06 + 0.03 * rn(Math.round(a * 9)); return [lerp(A[2], B[2], t) + Math.cos(a) * r, y, lerp(A[3], B[3], t) + Math.sin(a) * r]; };
        const mats = []; for (const [a0, cols, top] of [[0.9 + v * 1.7, 2, 0.6], [3.9 + v * 1.7, 2, 0.36]]) for (let c = 0; c < cols; c++) { const mid = cols > 2 ? 1 - Math.abs(c - 1) * 0.3 : 1 - c * 0.35; for (let y = -0.35, r = 0; y < Ht * top * mid - 1; r++) { const k = c * 7 + r * 3 + a0, h = 2.9 + rn(k) * 0.8; mats.push([a0 + (c - (cols - 1) / 2) * 0.74 + (rn(k + 1) - 0.5) * 0.24, 0.92 + y * 0.05, y, y + h, rn(k + 2) < 0.5]); y += h * 0.8; } }
        for (const [a0, wide, y0, y1, flip] of mats) { const P = [], N = [], U = [], C = [], I = [], nx = 3, ny = 2; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, t = j / ny, a = a0 + (u - 0.5) * wide * (1 - t * 0.25), y = lerp(y0, y1, t), s = 0.4 + 0.1 * rn(i * 7 + j * 3 + y0) + t * 0.08; P.push(...on(a, y)); N.push(Math.cos(a), 0.35, Math.sin(a)); U.push(0.8775 + (flip ? 1 - u : u) * 0.1205, 0.503 + t * 0.493); C.push(s, s * 0.95, s); if (i && j) { const k = j * (nx + 1) + i; I.push(k - nx - 2, k - nx - 1, k, k - nx - 2, k, k - 1); } } L.tri(P, N, U, C, I); } }
      crownOf(L, crown, rn, false); return [g.build(), L.build()];
    });
    { // 3: a palm by the water
      const g = new Geo(), Wt = [[0, 1]], bk = 0xbdb09a, R = []; for (let i = 0; i <= 12; i++) { const t = 1 - i / 12; R.push([t * 8.2 - 0.4, 0.17 + 0.18 * (1 - t) ** 3 + 0.015 * (i % 2), 0.17 + 0.18 * (1 - t) ** 3 + 0.015 * (i % 2), 0.9 * t * t, 0, bk, Wt]); } g.loft(R, 9); for (let i = 0; i < 5; i++) g.ball(0.9 + Math.cos(i * 1.3) * 0.22, 7.6, Math.sin(i * 1.3) * 0.22, 0.14, 0.17, 0.14, 0x6a5a30, 0, 6);
      const L = Cards(); for (let f = 0; f < 15; f++) { const a = f / 15 * TAU + hash2(f, 2), up = 0.8 - (f % 3) * 0.45, len = 3.5 + hash2(f, 3), n = 6, at = t => [0.9 + Math.cos(a) * len * t, 7.9 + up * t * 2.2 - t * t * 2.7, Math.sin(a) * len * t], P = [], N = [], U = [], C = [], I = []; for (let s = 0; s <= n; s++) { const t = s / n, o = at(t), sx = -Math.sin(a), sz = Math.cos(a), cut = [0.45, 0.88, 1, 0.92, 0.74, 0.5, 0.14][s], w = 0.9 * cut; for (const k of [-1, 0, 1]) { P.push(o[0] + sx * w * k, o[1] - Math.abs(k) * w * 0.42, o[2] + sz * w * k); N.push(sx * k * 0.4, 0.8, sz * k * 0.4); U.push(0.6875 + k * 0.05 * cut, 0.504 + t * 0.475); const v = 0.66 + t * 0.24; C.push(v, v * 0.95, v * 0.85); } if (s) { const b = s * 3; for (const k of [0, 1]) I.push(b - 3 + k, b - 2 + k, b + k, b - 2 + k, b + 1 + k, b + k); } } L.tri(P, N, U, C, I); } variants.push([g.build(), L.build()]); }
    { // 4: a tree the rakshasas killed; it comes into leaf once its land is free
      const g = new Geo(), Wt = [[0, 1]], bk = 0x8a7c70, L = Cards(), crown = [[0.5, 7.2, 0.2, 1.7]]; g.loft([[7, 0.1, 0.1, 0.5, 0.2, bk, Wt], [4.6, 0.26, 0.24, 0.2, 0.1, bk, Wt], [2.2, 0.38, 0.36, 0, 0, bk, Wt], [0.6, 0.5, 0.48, 0, 0, bk, Wt], [-0.5, 0.95, 0.9, 0, 0, bk, Wt]], 9, 0, a => 1 + 0.16 * Math.sin(a * 4)); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 2.4 + i * 0.52, l = 2.3 - i * 0.12; g.curve([[0.1, y, 0.05], [Math.cos(a) * l * 0.5, y + 0.5, Math.sin(a) * l * 0.5], [Math.cos(a + 0.4) * l, y + 1.4, Math.sin(a + 0.4) * l], [Math.cos(a + 0.2) * l * 1.45, y + 1.7, Math.sin(a + 0.2) * l * 1.45]], 0.14, bk, 0, 5, t => 1.05 - t, 5); if (i % 2) crown.push([Math.cos(a + 0.3) * l * 1.2, y + 1.7, Math.sin(a + 0.3) * l * 1.2, 1.5]); } crownOf(L, crown, k => hash2(k, 77), true); variants.push([g.build(), L.build()]); }
    { // 5: a fern, 6: a mossy boulder
      const L = Cards(); for (let f = 0; f < 9; f++) { // fronds that rise from one crown and bow over, folded along the stem
        const up = f > 5, a = (up ? f / 3 : f / 6) * TAU + hash2(f, 95) * 0.6, len = (up ? 0.95 : 1.25) * (0.85 + hash2(f, 96) * 0.3), e0 = up ? 1.45 : 1.15, e1 = up ? 0.35 : -0.55, n = 3, P = [], N = [], U = [], C = [], I = [], ca = Math.cos(a), sa = Math.sin(a); let r = 0.05, y = -0.03;
        for (let s = 0; s <= n; s++) { const t = s / n, e = lerp(e0, e1, t ** 1.2), cut = [0.62, 0.9, 0.62, 0.1][s], w = 0.215 * len * cut, v = 0.5 + t * 0.24 + hash2(f, 97) * 0.1; if (s) { r += Math.cos(e) * len / n; y += Math.sin(e) * len / n; } for (const k of [-1, 0, 1]) { P.push(ca * r - sa * w * k, y - Math.abs(k) * w * 0.3, sa * r + ca * w * k); N.push(-ca * Math.sin(e) * 0.6 - sa * k * 0.45, 0.75, -sa * Math.sin(e) * 0.6 + ca * k * 0.45); U.push(0.5625 + k * 0.052 * cut, 0.503 + t * 0.492); C.push(v, v * 0.97, v * 0.9); } if (s) { const b = s * 3; for (const k of [0, 1]) I.push(b - 3 + k, b - 2 + k, b + k, b - 2 + k, b + 1 + k, b + k); } } L.tri(P, N, U, C, I); } variants.push([null, L.build()]);
      const sg = new THREE.IcosahedronGeometry(1, 4), P = sg.attributes.position, v = new V3(), g = new Geo(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = 0.7 + 0.42 * vnoise(v.x * 1.7 + 5, v.y * 1.7 + v.z * 1.3) + 0.16 * vnoise(v.x * 4, v.z * 4 + v.y * 3) + 0.07 * vnoise(v.x * 11, v.z * 11 + v.y * 9); P.setXYZ(i, v.x * k, v.y * k * 0.78, v.z * k * 0.9); } sg.computeVertexNormals(); { const N = sg.attributes.normal, S = {}; for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(3) + P.getY(i).toFixed(3) + P.getZ(i).toFixed(3); (S[k] = S[k] || new V3()).add(v.fromBufferAttribute(N, i)); } for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(3) + P.getY(i).toFixed(3) + P.getZ(i).toFixed(3); v.copy(S[k]).normalize(); N.setXYZ(i, v.x, v.y, v.z); } } g.add(sg, 0, 0.18, 0, 0, 0, 0, 1, 1, 1, 0xd8d4c8); variants.push([g.build(), null]); }
    // the ruins keep their paint, over real stone
    const st = this.stoneM = paintMaterial(0xffa860, 0.45); st.userData.u.uSurf = { value: FOREST.surf }; st.onBeforeCompile = stoneHook;
    const bk = [wrapped(6, 0.3, 1), wrapped(7, 0.34, 0.75), wrapped(6, 0.24, 1), wrapped(8, 0.5, 0.2), wrapped(9, 0.4, 0.15), null, wrapped(4, 0.42, 0.55, true)], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new V3(0, 1, 0), col = new THREE.Color();
    // every plant's matrix once; the near ones are drawn whole, the far ones as pictures of themselves
    this.cells = {}; const CS = 20; for (const [v, x, z, s] of this.T) { const key = Math.floor(x / CS) * 100 + Math.floor(z / CS), cl = this.cells[key] || (this.cells[key] = { x: (Math.floor(x / CS) + 0.5) * CS, z: (Math.floor(z / CS) + 0.5) * CS, L: [] }), y = groundY(x, z), sy = s * (v < 5 ? 0.9 + hash2(x * 3, z) * 0.35 : 1); M.compose(new V3(x, y - (v < 5 ? 0.25 : v === 5 ? 0.02 : 0.08), z), Q.setFromAxisAngle(UP, hash2(x * 9, z * 9) * TAU), new V3(s, sy, s)); const d = dusky(x, z), h = hash2(x * 5, z * 5), k = 0.82 + hash2(x, z * 2) * 0.3; col.setRGB((0.62 + h * 0.34) * k, 0.82 * k, (0.82 - h * 0.16) * k); if (d > 0) col.lerp(_wc.setRGB(0.6, 0.55, 0.95), d * 0.35); if (v < 3 && hash2(x * 7, z * 3) < autumn(x, z) * 0.9 + 0.03) col.r = -col.r; cl.L.push({ v, x, z, m: M.elements.slice(), c: [col.r, col.g, col.b], f: [x, y - 0.3, z, Math.max(Math.abs(x), Math.abs(z)) > 256 ? 1 : hash2(x * 11, z * 13), s, sy] }); } this.cellL = Object.values(this.cells); this.T = null;
    const cap = [230, 230, 230, 170, 120, 420, 260]; this.nearI = variants.map(([a, b], v) => [a && bk[v], b && leafM].map((mt, w) => { if (!mt) return null; const im = new THREE.InstancedMesh(w ? b : a, mt, cap[v]); im.frustumCulled = false; im.count = 0; if (w) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap[v] * 3).fill(1), 3); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scene.add(im); return im; }));
    // the pictures: each kind once in green and once in autumn, side by side
    const farN = 1500, B = 10, TOP = 19.6, CUT = [[-4, -0.6], [4, -0.6], [9.8, 5], [9.8, 14.6], [5.4, 19.4], [-5.4, 19.4], [-9.8, 14.6], [-9.8, 5]]; this.farI = [0, 1, 2, 3, 4].map(v => { const rt = new THREE.WebGLRenderTarget(512, 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(CUT.flatMap(([x, y]) => [x, y, 0]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(CUT.flatMap(([x, y]) => [(x + B) / (2 * B), (y + 0.6) / (TOP + 0.6)]), 2)); g.setIndex([0, 1, 2, 0, 2, 7, 7, 2, 3, 7, 3, 6, 6, 3, 4, 6, 4, 5]); const mk = () => new THREE.InstancedBufferAttribute(new Float32Array(farN * 3), 3), at = mk(), sz = mk(), cl = mk(); g.setAttribute('at', at); g.setAttribute('sz', sz); g.setAttribute('cl', cl); g.instanceCount = 0;
      const m = new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: { ...fogU(), ...litU(), map: { value: rt.texture }, sun: { value: sunDir }, dark: this.dim }, vertexShader: `attribute vec3 at, sz, cl; uniform vec3 sun, sunC, ambC; uniform float dark; varying vec2 vU; varying vec4 vC; ${LAND_GL}
        #include <fog_pars_vertex>
        void main(){ float ill = max(land(at.xz),0.); vec3 d = at-cameraPosition; d.y = 0.; d = normalize(d); vec3 r = vec3(-d.z,0.,d.x); vec4 mvPosition = viewMatrix*vec4(at + r*position.x*sz.x*sz.z + vec3(0.,position.y*sz.y,0.), 1.); float b = pow(max(dot(d, normalize(vec3(sun.x,0.,sun.z))),0.),2.); vC.a = ill; vC.rgb = abs(cl)*(ambC*.52 + sunC*mix(.5,.8,b)*(.6+.4*uv.y))*mix(vec3(1.), vec3(.06,.085,.14), dark); vU = vec2(uv.x*.5 + (cl.r < 0. ? .5 : 0.), uv.y); gl_Position = projectionMatrix*mvPosition;
          #include <fog_vertex>
        }`, fragmentShader: `uniform sampler2D map; varying vec2 vU; varying vec4 vC;
        #include <fog_pars_fragment>
        void main(){ vec4 t = texture2D(map, vU); if (t.a < .36+vC.a*.2) discard; vec3 c = t.rgb/max(t.a,.5); c = mix(c, vec3(dot(c,vec3(.33)))*vec3(1.02,.86,.62), vC.a*.55); gl_FragColor = vec4(c*vC.rgb*1.12, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }` }); // a pixel that may be cut away is dear, for nothing behind it can be skipped: the solid heart of a tree is drawn first, without the cut, then its ragged rim
      const gs = new THREE.InstancedBufferGeometry(), ms = m.clone(); ms.uniforms = m.uniforms; ms.fragmentShader = m.fragmentShader.replace('if (t.a < .36+vC.a*.2) discard;', ''); for (const k in g.attributes) gs.setAttribute(k, g.attributes[k]); gs.setIndex(g.index); gs.instanceCount = 0;
      const mesh = new THREE.Mesh(g, m), heart = new THREE.Mesh(gs, ms); mesh.renderOrder = 0.81; heart.renderOrder = 0.8; for (const q of [heart, mesh]) { q.frustumCulled = false; this.scene.add(q); } return { g, gs, at, sz, cl, farN, rt }; });
    const trim = F => { // looks at the finished picture and sorts its squares into heart, rim and nothing
      const S = 8, W = 32, D = new Uint16Array(512 * 256 * 4), f16 = THREE.DataUtils.toHalfFloat, HI = f16(0.6), LO = f16(0.3), kind = new Uint8Array(W * W); renderer.readRenderTargetPixels(F.rt, 0, 0, 512, 256, D);
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let lo = 65535, hi = 0; for (const o of [0, 256]) for (let q = Math.max(0, y * S - 1); q < Math.min(256, y * S + S + 1); q++) for (let w = Math.max(0, x * S - 1); w < Math.min(256, x * S + S + 1); w++) { const a = D[(q * 512 + o + w) * 4 + 3]; if (a < lo) lo = a; if (a > hi) hi = a; } kind[y * W + x] = lo > HI ? 1 : hi < LO ? 0 : 2; }
      const best = ok => { let b = null; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let w = W - x; for (let h = 1; y + h <= W; h++) { let k = 0; while (k < w && ok(kind[(y + h - 1) * W + x + k])) k++; w = k; if (!w) break; if (!b || w * h > b[4]) b = [x, y, w, h, w * h]; } } return b; };
      const fill = (g, L, pad) => { const P = [], U = [], I = []; for (const [x, y, w, h] of L) { const n = P.length / 3; for (const [a, b] of [[x - pad, y - pad], [x + w + pad, y - pad], [x + w + pad, y + h + pad], [x - pad, y + h + pad]]) { const u = clamp(a / W, 0, 1), v = clamp(b / W, 0, 1); P.push(u * 2 * B - B, v * (TOP + 0.6) - 0.6, 0); U.push(u, v); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); };
      const heart = [], rim = [], take = (L, b, k) => { L.push(b); for (let y = b[1]; y < b[1] + b[3]; y++) for (let x = b[0]; x < b[0] + b[2]; x++) kind[y * W + x] = k; };
      for (let b; heart.length < 14 && (b = best(k => k === 1)) && b[4] > 1;) take(heart, b, 3); for (let i = 0; i < kind.length; i++) if (kind[i] === 1) kind[i] = 2; for (let b; (b = best(k => k === 2));) take(rim, b, 0);
      if (!heart.length && !rim.length) rim.push([0, 0, W, W]); // a graphics chip that will not let the picture be read: draw the whole card
      fill(F.gs, heart, 0); fill(F.g, rim, 0.12); F.cut = [heart.length, rim.length];
    };
    this.vp = new V3(1e9, 0, 0); this.vd = new V3();
    FOREST.bake = ask => { // taken once the scans are unpacked; ask: only have the shaders built
      const cam = new THREE.OrthographicCamera(-B, B, TOP, -0.6, 0.1, 60), sc = new THREE.Scene(); cam.position.set(0, 0, 30); sc.add(new THREE.HemisphereLight(0xffffff, 0x8a8a80, 2.2)); const sl = new THREE.DirectionalLight(0xffffff, 1.6); sl.position.set(-0.4, 1, 0.8); sc.add(sl); const S0 = FOREST.sunC.value.clone(), A0 = FOREST.ambC.value.clone(), L0 = LAND.slice(), dk = this.dim.value, old = renderer.getRenderTarget(); FOREST.sunC.value.setRGB(0.55, 0.55, 0.55); FOREST.ambC.value.setRGB(0.8, 0.8, 0.8); LAND.fill(0); this.dim.value = 0;
      const im1 = (g, m, r) => { const i = new THREE.InstancedMesh(g, m, 1); i.setMatrixAt(0, new THREE.Matrix4()); i.setColorAt(0, new THREE.Color(r, 1, 1)); i.frustumCulled = false; return i; }; const cc = renderer.getClearColor(new THREE.Color()).clone(), ca = renderer.getClearAlpha();
      this.farI.forEach((F, v) => { F.rt.scissorTest = false; for (const k of [0, 1]) { const add = [variants[v][0] && im1(variants[v][0], bk[v], 1), variants[v][1] && im1(variants[v][1], leafM, k ? -1 : 1)].filter(Boolean); add.forEach(a => { a.instanceColor && a.material !== leafM && (a.instanceColor = null); sc.add(a); }); F.rt.viewport.set(k * 256, 0, 256, 256); F.rt.scissor.set(k * 256, 0, 256, 256); F.rt.scissorTest = true; renderer.setRenderTarget(F.rt); renderer.setClearColor(0x2a3018, 0); renderer.clear(); if (ask) renderer.compile(sc, cam); else renderer.render(sc, cam); add.forEach(a => sc.remove(a)); } if (!ask && !F.cut) trim(F); }); renderer.setRenderTarget(old); renderer.setClearColor(cc, ca); FOREST.sunC.value.copy(S0); FOREST.ambC.value.copy(A0); LAND.set(L0); this.dim.value = dk;
    }; FOREST.bake(true);
  },
  sow(cam) { // choose what to draw, again whenever the view has moved enough to matter
    const p = cam.position, d = cam.getWorldDirection(_wv); const SEE = Math.min(250, lerp(2.25, 1.7, this.night.value) / this.scene.fog.density); /* past this the fog hides everything */ if (p.distanceToSquared(this.vp) < 9 && d.dot(this.vd) > 0.988 && Math.abs(SEE - this.vs) < 12) return; this.vs = SEE; this.waterMesh.visible = this.sprayM.visible = Math.abs(p.z - 84) - 36 < SEE; this.vp.copy(p); this.vd.copy(d); const n = this.nearI.map(() => 0), f = this.farI.map(() => 0), fl = Math.hypot(d.x, d.z) || 1, dx = d.x / fl, dz = d.z / fl, half = Math.min(1.57, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + 0.26 + Math.abs(d.y) * 0.8), cs = Math.cos(half), NEAR = this.nearR = CHEAP ? 40 : tune.forest_near;
    for (const c of this.cellL) c.q = (c.x - p.x) ** 2 + (c.z - p.z) ** 2; this.cellL.sort((a, b) => a.q - b.q); /* nearest first, so what they hide is never shaded */
    for (const c of this.cellL) { const cx = c.x - p.x, cz = c.z - p.z, D = Math.hypot(cx, cz); if (D > SEE + 14 || (D > 34 && (cx * dx + cz * dz) / D < cs - 16 / D)) continue; for (const t of c.L) { const tx = t.x - p.x, tz = t.z - p.z, q = Math.hypot(tx, tz); if (q < NEAR || t.v > 4) { if (t.v > 4 && q > (t.v === 5 ? 42 : 105)) continue; const I = this.nearI[t.v], k = n[t.v]; if (k >= (I[0] || I[1]).instanceMatrix.count) continue; n[t.v]++; if (I[0]) I[0].instanceMatrix.array.set(t.m, k * 16); if (I[1]) { I[1].instanceMatrix.array.set(t.m, k * 16); I[1].instanceColor.array.set(t.c, k * 3); } } else { if (q > 95 && t.f[3] < (q > 150 ? 0.55 : 0.35)) continue; /* hidden behind nearer ones */ const F = this.farI[t.v], k = f[t.v]; if (k >= F.farN) continue; f[t.v]++; F.at.array.set([t.f[0], t.f[1], t.f[2]], k * 3); F.sz.array.set([t.f[4], t.f[5], hash2(t.x * 7, t.z) < 0.5 ? -1 : 1], k * 3); F.cl.array.set(t.c, k * 3); } } }
    this.nearI.forEach((I, v) => { for (const m of I) if (m) { m.count = n[v]; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n[v] * 16); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }); this.farI.forEach((F, v) => { F.g.instanceCount = F.gs.instanceCount = f[v]; for (const a of [F.at, F.sz, F.cl]) { a.clearUpdateRanges(); a.addUpdateRange(0, f[v] * 3); a.needsUpdate = true; } });
    for (const c of this.chunks) { const cx = c.x - p.x, cz = c.z - p.z; c.m.visible = Math.hypot(cx, cz) < 320; } for (const s of this.built) s.m.visible = Math.hypot(s.x - p.x, s.z - p.z) < 215;
  },
  /** A carpet that is always round the hero: 6 m squares, sown again as they come into reach. tint.w: which plant, and +8 for flowers that wait for the land to be freed. */
  grass() {
    const p = [], uv = [], ix = []; for (let b = 0; b < 3; b++) { const a = b / 3 * Math.PI + 0.3, C = Math.cos(a), Z = Math.sin(a), o = p.length / 3, off = (b - 1) * 0.1; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(C * x * 0.8 - Z * off * 2, y * 0.8 - 0.05, Z * x * 0.8 + C * off * 2); uv.push((x + 1) / 2, y); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: true, uniforms: { ...fogU(), ...litU(), map: { value: FOREST.plants }, t: windU, hero: heroU, dim: this.dim }, vertexShader: `attribute vec4 tint; uniform float t, dim; uniform vec3 hero, sunC, ambC; varying vec3 vC, vU; ${LAND_GL}
      #include <fog_pars_vertex>
      void main(){ vec3 o = instanceMatrix[3].xyz; float ld = land(o.xz), ill = max(ld,0.), wl = max(-ld,0.), k = uv.y, id = tint.w, fl = step(5.5, mod(id,8.)), g = 1.; if (id > 7.5) { id -= 8.; g = smoothstep(.1,.9,wl); } g *= mix(1., fl > .5 ? 0. : .72, smoothstep(.15,.6,ill)); vec3 q = position*g; bool fr = abs(id-2.) < .5; if (fr) { float fa = float(gl_VertexID/4)*2.094 + .3; vec2 fd = vec2(cos(fa), sin(fa)); q = vec3(fd.x, 0., fd.y)*(.04 + k*.95) + vec3(-fd.y, 0., fd.x)*(uv.x-.5)*.62 + vec3(0., k*.72 - .04, 0.); } /* fern: three fronds that lean outward */ vec4 w = modelMatrix*instanceMatrix*vec4(q,1.);
        float gd = length(w.xz-hero.xz); w.y -= (smoothstep(31.,41.,gd) + smoothstep(2.2,.9,length(w.xz-cameraPosition.xz)))*1.4; float s = sin(t*1.9 + w.x*.45 + w.z*.32) + .5*sin(t*4.1 + w.x*1.3); w.xz += vec2(.1,.065)*s*k; vec3 d = w.xyz-hero; float l = length(d.xz); if (abs(d.y)<1.5) { float f = smoothstep(1.1,.15,l)*k; w.xz += normalize(d.xz+.001)*f*.42; w.y -= f*.3; }
        vec3 c = mix(tint.rgb, vec3(dot(tint.rgb,vec3(.33)))*vec3(1.1,.95,.66), ill*.92*(1.-fl)); vC = c*(ambC*mix(.2,.62,k) + sunC*mix(.12,.85,k*k))*mix(vec3(1.), vec3(.1,.13,.2), dim); vU = vec3((mod(id,4.) + (fr ? .03 + uv.x*.44 : .012 + uv.x*.976))*.25, (id < 4. ? .5 : 0.) + .003 + uv.y*.494, .45); vec4 mvPosition = viewMatrix*w; vU.z -= smoothstep(6.,34.,-mvPosition.z)*.24; gl_Position = projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`, fragmentShader: `uniform sampler2D map; varying vec3 vC, vU;
      #include <fog_pars_fragment>
      void main(){ vec4 c = texture2D(map, vU.xy); if (c.a < vU.z) discard; gl_FragColor = vec4(c.rgb*vC*1.1,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
    this.gK = CHEAP ? 16 : 52; this.gR = 7; const W = this.gR * 2 + 1, n = W * W * this.gK, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); this.gT = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('tint', this.gT); const im = this.gI = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; im.instanceMatrix.array.fill(0); this.gA = new Float32Array(n * 16); this.gB = new Float32Array(n * 4); this.scene.add(im); this.gC = new Array(W * W).fill(null);
  },
  mow(h) {
    const S = 6, R = this.gR, W = R * 2 + 1, cx = Math.floor(h.x / S), cz = Math.floor(h.z / S), K = this.gK, A = this.gA, T = this.gB, full = tune.forest_grass; let n = 0; const far = this.gC[0] === null ? 999 : 14; if (this.gF !== full) { this.gF = full; this.gC.fill(null); }
    for (let q = 0; q <= R && n < far; q++) for (let j = -q; j <= q && n < far; j++) for (let i = -q; i <= q && n < far; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== q) continue; const x = cx + i, z = cz + j, slot = ((z % W + W) % W) * W + (x % W + W) % W, key = x * 4096 + z; if (this.gC[slot] === key) continue; this.gC[slot] = key; n++;
      for (let b = 0; b < K; b++) { const o = (slot * K + b) * 16, u = (slot * K + b) * 4, s0 = x * 91 + z * 577 + b * 13, px = (x + hash2(s0, b)) * S, pz = (z + hash2(b, s0)) * S, y = groundY(px, pz), rd = gridAt(ROADD, px, pz), sd = siteD(px, pz), bn = burnt(px, pz), lf = gridAt(LEAF, px, pz), br = gridAt(BROOK, px, pz), fa = autumn(px, pz), dens = (0.62 + 0.8 * vnoise(px * 0.11, pz * 0.11) - bn * 0.7 - lf * 0.12) * full; let s = hash2(s0, 7) < dens && rd > 2.6 && sd > -1.8 && y > 0.3 && br > 2.3 ? 0.42 + hash2(s0, 8) ** 2 * 0.62 : 0; if (rd < 4.2 || sd < 1) s *= 0.55;
        const f = hash2(s0, 10), field = vnoise(px * 0.06 + 20, pz * 0.06); let id = f < 0.1 + fa * 0.3 ? 5 : 4; if (hash2(s0, 13) < lf * 0.3) { id = 2; s *= 0.95; } else if (f > 0.975 - smooth(0.58, 0.8, field) * 0.2) id = f * 997 % 1 < 0.5 ? 6 : 7; else if (f > 0.7) id = f * 997 % 1 < 0.45 ? 14 : 15; if (id > 5) s *= 0.8;
        const a = hash2(s0, 9) * TAU, C = Math.cos(a) * s, Z = Math.sin(a) * s; A[o] = C; A[o + 1] = 0; A[o + 2] = -Z; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = s * (0.62 + hash2(s0, 14) * 0.5); A[o + 6] = 0; A[o + 7] = 0; A[o + 8] = Z; A[o + 9] = 0; A[o + 10] = C; A[o + 11] = 0; A[o + 12] = px; A[o + 13] = y; A[o + 14] = pz; A[o + 15] = 1; if (id !== 4) { const nar = id === 2 ? 0.75 : 0.56; A[o] *= nar; A[o + 2] *= nar; A[o + 8] *= nar; A[o + 10] *= nar; A[o + 5] *= id === 2 ? 1.1 : 1.5; } const v = (0.75 + hash2(s0, 11) * 0.35) * (1 - lf * 0.45), dry = id > 5 ? 0 : clamp(vnoise(px * 0.05, pz * 0.05) * 0.5 + fa * 0.6, 0, 1); T[u] = v * (0.7 + dry * 0.55); T[u + 1] = v * (0.86 + dry * 0.1); T[u + 2] = v * (0.9 - dry * 0.25); T[u + 3] = id; } }
    if (n) { // only the tufts that stand are sent to be drawn
      const M = this.gI.instanceMatrix, E = M.array, F = this.gT.array; let k = 0; for (let i = 0; i < T.length / 4; i++) { const o = i * 16; if (!(A[o + 5] > 0)) continue; for (let q = 0; q < 16; q++) E[k * 16 + q] = A[o + q]; for (let q = 0; q < 4; q++) F[k * 4 + q] = T[i * 4 + q]; k++; } this.gI.count = k; M.needsUpdate = true; this.gT.needsUpdate = true; }
  },
});
function stoneHook(s) {
  paintHook.call(this, s); s.fragmentShader = s.fragmentShader.replace('uniform vec3 uFlash,', 'uniform sampler2DArray uSurf; uniform vec3 uFlash,').replace(/if \(vG < \.5\) \{ float d1[^\n]*\n/, `if (vG < .5) { vec3 sN = abs(normalize(cross(dFdx(vOP), dFdy(vOP)))); vec2 sq = sN.y > .6 ? vOP.xz : sN.x > sN.z ? vOP.zy : vOP.xy; vec2 sx = dFdx(vOP.xy) + dFdx(vOP.zz)*.5, sy = dFdy(vOP.xy) + dFdy(vOP.zz)*.5; vec4 sr = textureGrad(uSurf, vec3(sq*.45, 4.), sx*.45, sy*.45); outgoingLight += diffuseColor.rgb*mix(vec3(.13,.1,.08), vec3(.1,.13,.19), saturate(normal.y*.5+.5)); outgoingLight *= mix(vec3(1.), sr.rgb*3.6, .82)*(.7+.6*sr.a); }\n`);
}
