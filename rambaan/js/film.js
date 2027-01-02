// PROTOTYPE - NOT FOR PRODUCTION
// Question: does a sky that keeps changing, and a picture graded like a film, make the forest worth walking through again?
// Date: 2027-01-02
'use strict';
// The finished picture, treated like film: light spreads from bright things, the sun throws rays between the trees, and
// every mood has its own colours. It works on the picture after it is drawn, so nothing else in the game has to know.
//             shadows lean to      highlights lean to    colour contrast light
const MOODS = {
  sun:        [-0.012, 0.010, 0.022,  0.045, 0.018, -0.040, 1.10, 0.30, 1.03],
  gold:       [ 0.030, 0.000, 0.012, 0.100, 0.026, -0.100, 1.12, 0.32, 1.08],
  flower:     [-0.008, 0.012, 0.010,  0.050, 0.022, -0.026, 1.18, 0.26, 1.06],
  rain:       [-0.014, 0.004, 0.022, -0.012, 0.008, 0.022, 0.90, 0.26, 1.00],
  gloom:      [-0.020, 0.006, 0.018, -0.010, 0.014, 0.004, 0.76, 0.40, 1.03],
  storm:      [-0.022, 0.002, 0.034, -0.020, 0.006, 0.034, 0.72, 0.46, 1.02],
  burnt:      [ 0.020, -0.006, -0.008, 0.080, 0.010, -0.050, 0.98, 0.42, 1.02],
  dusk:       [ 0.004, -0.010, 0.040,  0.024, -0.006, 0.050, 0.98, 0.38, 1.03],
  bone:       [ 0.006, 0.006, -0.010,  0.034, 0.026, -0.036, 0.78, 0.38, 1.02],
  night:      [-0.012, -0.002, 0.030,  0.050, 0.014, -0.014, 1.12, 0.34, 1.08],
  slow:       [-0.030, 0.006, 0.050,  0.010, 0.020, 0.036, 0.62, 0.50, 1.04],
};
const n2 = g => g.world.night.value;
const film = {
  on: true, lv: 2, g: new Float32Array(9), lens: 0, t: 0, n: 0, // lv 2: everything, 1: colours only, 0: nothing
  make() {
    const mk = (f, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { map: { value: null }, px: { value: new THREE.Vector2() }, ...u }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 q; uniform sampler2D map; uniform vec2 px;' + f }), v = x => ({ value: x });
    const four = 'vec3 g = (texture2D(map,q+px*vec2(-1.,-1.)).rgb+texture2D(map,q+px*vec2(1.,-1.)).rgb+texture2D(map,q+px*vec2(-1.,1.)).rgb+texture2D(map,q+px*vec2(1.,1.)).rgb)*.25;';
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad); this.size = new THREE.Vector2(); this.w = this.h = 0; this.v = new THREE.Vector4();
    this.first = mk('uniform float cut; vec3 b(vec2 o){ vec3 c = texture2D(map,q+px*o).rgb; float m = max(c.r,max(c.g,c.b)); return c*smoothstep(cut,1.,m); } void main(){ gl_FragColor = vec4((b(vec2(-1.,-1.))+b(vec2(1.,-1.))+b(vec2(-1.,1.))+b(vec2(1.,1.)))*.25,1.); }', { cut: v(0.7) });
    this.down = mk(`void main(){ ${four} gl_FragColor = vec4(g,1.); }`); this.up = mk(`uniform sampler2D more; void main(){ ${four} gl_FragColor = vec4(g*.68+texture2D(more,q).rgb*.5,1.); }`, { more: v(null) });
    // rays: what is bright, smeared away from the sun
    this.ray = mk('uniform vec2 sun; void main(){ vec2 d = (q-sun)*.052; float j = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), w = 1., s = 0.; vec3 c = vec3(0.); vec2 p = q - d*j; for (int i = 0; i < 16; i++) { c += texture2D(map,p).rgb*w; s += w; w *= .94; p -= d; } gl_FragColor = vec4(c/s,1.); }', { sun: v(new THREE.Vector2()) });
    // soft edges on the finished picture; the card's own edge smoothing cost more than everything else in this file
    const edge = `float lu(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
      vec3 soft(vec2 q){ vec3 m = texture2D(map,q).rgb; float a = lu(texture2D(map,q+px*vec2(-.5,-.5)).rgb), b = lu(texture2D(map,q+px*vec2(.5,-.5)).rgb), c = lu(texture2D(map,q+px*vec2(-.5,.5)).rgb), d = lu(texture2D(map,q+px*vec2(.5,.5)).rgb), o = lu(m), lo = min(o,min(min(a,b),min(c,d))), hi = max(o,max(max(a,b),max(c,d)));
        if (hi-lo < max(.04,hi*.11)) return m; vec2 v = vec2(-((a+b)-(c+d)),(a+c)-(b+d)); v = clamp(v/(min(abs(v.x),abs(v.y))+max((a+b+c+d)*.03,.008)),-6.,6.)*px;
        vec3 A = .5*(texture2D(map,q-v/6.).rgb+texture2D(map,q+v/6.).rgb), B = A*.5+.25*(texture2D(map,q-v*.5).rgb+texture2D(map,q+v*.5).rgb); float l = lu(B); return l < lo || l > hi ? A : B; }`;
    this.plain = mk(edge + 'void main(){ gl_FragColor = vec4(soft(q),1.); }');
    this.last = mk(edge + `uniform sampler2D glow, rays; uniform vec3 lo, hi; uniform vec4 k; uniform vec4 m; uniform float t; uniform float wide; uniform vec3 leaf;
      void main(){ vec2 e = q-.5; float r = dot(e*vec2(wide,1.),e*vec2(wide,1.)); vec3 c = soft(q);
        if (m.x > .01) { float b = m.x*smoothstep(.1,.5,r); if (b > .01) { vec3 s = c; for (int i = 0; i < 8; i++) { float a = float(i)*.7854; s += texture2D(map, q + vec2(cos(a),sin(a)*wide)*(.0011+.0013*mod(float(i),2.))*b*1.5).rgb; } c = s/9.; } }
        if (m.y > .004) { vec2 o = e*r*m.y; c.r = texture2D(map,q+o).r; c.b = texture2D(map,q-o).b; }
        if (k.w > 0.) { c = 1.-(1.-c)*(1.-min(texture2D(glow,q).rgb*k.w,1.)); c = 1.-(1.-c)*(1.-min(texture2D(rays,q).rgb*vec3(1.,.84,.6)*m.z,1.)); }
        float l = dot(c,vec3(.299,.587,.114)), y = clamp((c.g-c.b)*1.5-max(0.,c.r-c.g)*4.,0.,1.); c = mix(c, l*leaf, y*.52); /* leaves step back, so he stands out */ c += lo*(1.-l)*(1.-l) + hi*l*l; c = clamp(c*k.z,0.,1.); c = mix(c, c*c*(3.-2.*c), k.y); l = dot(c,vec3(.299,.587,.114)); c = mix(vec3(l), c, k.x);
        c *= 1. - m.w*smoothstep(.16,.62,r); c += (fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.022; gl_FragColor = vec4(c,1.); }`, { glow: v(null), rays: v(null), lo: v(new V3()), hi: v(new V3()), k: v(new THREE.Vector4()), m: v(new THREE.Vector4()), t: v(0), wide: v(1), leaf: v(new V3(0.96, 1.06, 0.62)) });
  },
  fit(w, h) { this.w = w; this.h = h; if (this.full) { this.full.dispose(); this.L.concat(this.U, this.R).forEach(t => t.dispose()); } const rt = d => new THREE.WebGLRenderTarget(Math.max(2, w / d | 0), Math.max(2, h / d | 0), { depthBuffer: false }); this.full = new THREE.FramebufferTexture(w, h); this.full.minFilter = this.full.magFilter = THREE.LinearFilter; this.L = [4, 8, 16, 32].map(rt); this.U = [4, 8, 16].map(rt); this.R = [rt(8)]; },
  pass(m, from, to, w, h) { m.uniforms.map.value = from; m.uniforms.px.value.set(1 / w, 1 / h); this.quad.material = m; renderer.setRenderTarget(to); renderer.render(this.sc, this.cam); },
  /** The colours this moment asks for, reached slowly. */
  mood(dt) {
    const W = G.world.wx || { gl: 0, rain: 0, bloom: 0, fall: 0 }, S = SKY.now, g = this.g, T = this.T || (this.T = new Float32Array(9)); const n = G.world.night.value, x = G.hero.pos.x, z = G.hero.pos.z, ill = smooth(0.2, 0.75, W.gl); let sum = 0; T.fill(0);
    const add = (m, k) => { if (k <= 0.001) return; sum += k; const a = MOODS[m]; for (let i = 0; i < 9; i++) T[i] += a[i] * k; }; const day = 1 - n, free = (1 - ill) * day, wet = Math.min(1, W.rain * 1.3);
    add('sun', free * (1 - S[2]) * (1 - wet) * (1 - W.bloom * 0.7) + 0.02); add('gold', free * Math.max(S[2], W.fall * 0.5) * (1 - wet) * 1.4); add('flower', free * W.bloom * (1 - wet)); add('rain', free * wet); add('burnt', ill * day * burnt(x, z) * 2); add('dusk', ill * day * dusky(x, z) * 2); add('bone', ill * day * boneW(x, z) * 1.6); add('storm', ill * day * S[6] * 1.2); add('gloom', ill * day * (1 - S[6] * 0.7)); add('night', n * 1.5);
    add('slow', G.slow > 0 ? sum * 1.1 : 0); const k = dt > 1 ? 1 : damp(G.slow > 0 ? 9 : 1.6, dt); for (let i = 0; i < 9; i++) g[i] += (T[i] / sum - g[i]) * k;
    const c = G.cine, close = scene === 'title' ? 0.7 : c ? 1 : G.hero.st === 'aim' ? 0.55 : 0; this.lens += (close - this.lens) * (dt > 1 ? 1 : damp(4, dt));
  },
  draw(dt) {
    renderer.render(scene3, camera); const lv = CHEAP ? 0 : Math.min(this.lv, Math.round(tune.film * 2)); if (CHEAP) return; if (!this.sc) this.make(); renderer.getDrawingBufferSize(this.size); if (this.size.x !== this.w || this.size.y !== this.h) this.fit(this.size.x, this.size.y);
    this.mood(this.fresh === false ? dt : 9); this.fresh = !G.world.wx; this.t = (this.t + 1) % 97; const g = this.g, u = this.last.uniforms, auto = renderer.autoClear, sh = renderer.shadowMap.autoUpdate; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; renderer.copyFramebufferToTexture(this.full); let ray = 0; if (!lv) { this.pass(this.plain, this.full, null, this.w, this.h); renderer.autoClear = auto; renderer.shadowMap.autoUpdate = sh; return; }
    if (lv > 1) { const L = this.L, U = this.U, n = G.world.night.value; this.first.uniforms.cut.value = lerp(0.72, 0.5, n); this.pass(this.first, this.full, L[0], this.w, this.h); for (let i = 1; i < 4; i++) this.pass(this.down, L[i - 1].texture, L[i], L[i - 1].width, L[i - 1].height); for (let i = 2; i >= 0; i--) { this.up.uniforms.more.value = L[i].texture; this.pass(this.up, i === 2 ? L[3].texture : U[i + 1].texture, U[i], L[i + 1].width, L[i + 1].height); }
      const v = this.v.set(sunDir.x, sunDir.y, sunDir.z, 0).applyMatrix4(camera.matrixWorldInverse), ahead = -v.z; v.applyMatrix4(camera.projectionMatrix); if (ahead > 0.15 && !PHONE) { const X = v.x / v.w, Y = v.y / v.w; ray = smooth(2.1, 0.9, Math.max(Math.abs(X), Math.abs(Y))) * Math.max(0, 1 - (G.world.wx ? G.world.wx.gl : 0) * 1.1) * (0.85 + SKY.now[2] * 0.6 + SKY.now[4] * 0.6) * (1 - n * 0.55); if (ray > 0.01) { this.ray.uniforms.sun.value.set(X * 0.5 + 0.5, Y * 0.5 + 0.5); this.pass(this.ray, L[1].texture, this.R[0], this.w, this.h); } } u.glow.value = U[0].texture; u.rays.value = this.R[0].texture; }
    const G2 = SKY.now[2] * (1 - n2(G)), M2 = SKY.now[4]; u.leaf.value.set(0.96 + G2 * 0.2, 1.06 - G2 * 0.06, 0.62 - G2 * 0.16 + M2 * 0.16); u.lo.value.set(g[0], g[1], g[2]); u.hi.value.set(g[3], g[4], g[5]); u.k.value.set(g[6], g[7], g[8], lv > 1 ? lerp(0.42, 0.62, G.world.night.value) : 0); u.m.value.set(lv > 1 ? this.lens : 0, Math.min(0.05, G.fx.shake * 0.045), ray, 0.26 + this.lens * 0.16); u.t.value = this.t; u.wide.value = this.w / this.h; this.pass(this.last, this.full, null, this.w, this.h); renderer.autoClear = auto; renderer.shadowMap.autoUpdate = sh;
  },
};
