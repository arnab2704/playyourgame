// PROTOTYPE - NOT FOR PRODUCTION
// Question: does an old, real-looking forest that darkens round the rakshasas and heals behind Rama make the Dandaka worth saving?
// Date: 2026-12-31
'use strict';
// Gloom, fog and rain where rakshasas live; sun, flowers and falling leaves where they do not.
{
  const mix3 = (c, a, b, k) => c.setRGB(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
  const was = { shade: World.prototype.shade };
  Object.assign(World.prototype, {
    /** How each land fares, moved a little each step; what the air, the sun and the sky do about it. */
    weather(dt, time, hero, cam) {
      const jump = this.snap, done = G.state ? G.state.done : {}, k = jump ? 1 : damp(1.1, dt), W = this.wx || (this.wx = { gl: 0, rain: 0, wet: 0, fall: 0, bloom: 0, ash: 0 }); this.snap = false; let turned = false;
      LANDS.forEach(([id], i) => { const o = i * 4 + 3, to = done[id] ? -1 : 1; if (LAND[o] !== to) { LAND[o] = jump ? to : LAND[o] + clamp(to - LAND[o], -dt / tune.heal_time * 2, dt / tune.heal_time * 2); turned = true; } }); if (turned && !jump) this.healing = 1; else this.healing = 0;
      const here = landAt(hero.x, hero.z), ill = Math.max(here, 0), nt = gloom(hero.x, hero.z) * (this.dawn ? 0 : 1); let near = 0; for (const e of G.foes || []) if (!e.dead) near = Math.max(near, smooth(62, 24, Math.hypot(e.pos.x - hero.x, e.pos.z - hero.z)));
      const gl = Math.max(ill, near * 0.8) * tune.gloom * (1 - nt * 0.75); W.gl += (gl - W.gl) * (jump ? 1 : damp(gl > W.gl ? 0.9 : 0.55, dt)); W.bloom += (Math.max(-here, 0) - W.bloom) * k; W.fall += (autumn(hero.x, hero.z) - W.fall) * k; W.ash += (burnt(hero.x, hero.z) * ill - W.ash) * k;
      // the sky turns (sky.js): kind over free land, cruel over held land
      const lord = (G.foes || []).some(e => e.boss && !e.dead); this.turnSky(dt, time, W.gl * tune.forest_weather, lord, jump, cam); const Y = SKY.now, rain = nt > 0.25 ? 0 : Y[3] * (1 - W.ash * (lord ? 0.3 : 0.9)) * tune.forest_weather; W.rain += (rain - W.rain) * (jump ? 1 : damp(0.5, dt)); W.wet += (W.rain - W.wet) * (jump ? 1 : damp(0.12, dt)); FOREST.wet.value = W.wet;
      const g = Math.max(W.gl, W.rain * 0.4), b = burnt(hero.x, hero.z) * ill, d = dusky(hero.x, hero.z) * ill, v = boneW(hero.x, hero.z) * ill, F = this.fogT; mix3(_wc, [0.45, 0.61, 0.74], [0.105, 0.132, 0.137], Math.pow(g, 0.7)); _wc.lerp(_wv2.setRGB(0.62, 0.6, 0.5), W.fall * 0.3 * (1 - g)); _wc.lerp(_wv2.setRGB(0.15, 0.075, 0.05), b * 0.7).lerp(_wv2.setRGB(0.075, 0.065, 0.15), d * 0.7).lerp(_wv2.setRGB(0.13, 0.125, 0.07), v * 0.55).lerp(_wv2.set(0x1b2338), nt); _wc.lerp(_wv2.setRGB(0.92, 0.58, 0.3), Y[2] * 0.72 * (1 - g) * (1 - nt)).lerp(_wv2.setRGB(0.68, 0.74, 0.76), Y[4] * 0.62 * (1 - g) * (1 - nt)); F.copy(_wc); this.scene.fog.color.lerp(F, k); this.airC.copy(this.scene.fog.color);
      this.scene.fog.density += (lerp(0.0044, 0.0185, g) + W.fall * 0.0012 + nt * 0.009 + Y[4] * (1 - nt) * lerp(0.0135, 0.0085, g) + Y[2] * 0.0022 * (1 - g) * (1 - nt) - this.scene.fog.density) * k; _wc.setRGB(1, 1, 1).lerp(_wv2.setRGB(1.15, 0.72, 0.58), b * 0.8).lerp(_wv2.setRGB(0.62, 0.56, 1.05), d * 0.85); this.tint.lerp(_wc, k); this.moodD = d; this.night.value += (nt - this.night.value) * k;
      AIR[0] = g < 0.04 ? 0 : g * 0.95 * (1 - nt * 0.6); AIR[1] += (hero.y + 0.4 - AIR[1]) * (jump ? 1 : damp(0.8, dt)); AIR[2] = 1 - g * 0.97; AIR[3] = time; this.over.value = Math.min(1, g * 1.25); this.shaft.value = Math.max(0, 1 - g * 1.5) * (1 + W.bloom * 0.6);
      this.fly(time, cam, hero, W); this.splash(W.rain, hero); this.hum(hero, W, cam);
    },
    shade(k) {
      was.shade.call(this, k); const n = this.night.value, W = this.wx; if (!W) return; const g = Math.max(W.gl, W.rain * 0.4), Y = SKY.now, lit = SKY.lit || 1, warm = Y[2] * (1 - g), fl = SKY.calm ? 0 : skyU.flash.value, day = 1 - n, up = W.bloom * 0.18;
      const S = this.sun, s0 = lerp(4 + up * 5, 0.95, g), C = FOREST.sunC.value, A = FOREST.ambC.value; mix3(_wc, [1, lerp(0.74, 0.58, warm), lerp(0.46, 0.24, warm)], [0.6, 0.74, 0.78], g); S.color.lerp(_wc, day); S.intensity = lerp(S.intensity, lerp(s0 * lit, 0.5, k), day);
      mix3(_wc, [lerp(0.42, 0.64, warm), lerp(0.56, 0.5, warm), lerp(0.72, 0.44, warm)], [0.30, 0.38, 0.40], g); this.hemi.color.lerp(_wc, day); mix3(_wc, [0.13, 0.11, 0.06], [0.07, 0.075, 0.07], g); this.hemi.groundColor.lerp(_wc, day); this.hemi.intensity = lerp(this.hemi.intensity, lerp(lerp(1.95, 1.5, g), 0.5, k), day);
      mix3(C, [1.95, 1.6, 1.08], [0.20, 0.25, 0.26], g).multiplyScalar((1 + up) * lit); C.g *= 1 - warm * 0.16; C.b *= 1 - warm * 0.42; mix3(A, [0.92, 1.0, 1.02], [0.46, 0.54, 0.54], g); if (fl > 0.01) { const q = fl * day; this.hemi.intensity += q * 5; this.hemi.color.lerp(_wc.setRGB(0.6, 0.72, 1), q * 0.8); S.intensity += q * 2.2; A.r += q * 1.3; A.g += q * 1.55; A.b += q * 2; }
    },
    /** Rain, leaves, petals, ash and butterflies: two sheets of small cards that travel with the eye. */
    fly(time, cam, hero, W) {
      if (!this.rainI) {
        const quad = (n, m) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const h = []; for (let i = 0; i < n; i++) h.push(hash2(i, 1), hash2(i, 2), hash2(i, 3), hash2(i, 4)); g.setAttribute('h', new THREE.InstancedBufferAttribute(new Float32Array(h), 4)); g.instanceCount = n; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; this.scene.add(o); return o; };
        this.rainI = quad(CHEAP ? 260 : 900, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: windU, a: { value: 0 }, ambC: FOREST.ambC }, vertexShader: `attribute vec4 h; uniform float t, a; varying float v; varying vec2 u; void main(){ vec3 B = vec3(24.,13.,24.), c = cameraPosition; float sp = 13.+h.w*5.; vec3 p = h.xyz*B + vec3(t*1.6, -t*sp, t*.7); p = mod(p - c + B*.5, B) - B*.5 + c; vec3 dn = normalize(vec3(-.115,1.,-.05)); vec3 r = normalize(cross(dn, p-c)); float d = length(p-c); vec3 q = p + r*position.x*(.008+d*.0018) + dn*position.y*(.5+h.w*.5); u = vec2(position.x, position.y); v = step(h.w*.98, a)*smoothstep(1.2,3.5,d)*smoothstep(13.,8.,d); gl_Position = projectionMatrix*viewMatrix*vec4(q,1.); }`, fragmentShader: `varying float v; varying vec2 u; uniform vec3 ambC; void main(){ float e = v*.8*sin(u.y*3.1416)*(1.-abs(u.x)*1.6); if (e < .004) discard; gl_FragColor = vec4(vec3(.62,.72,.76)*(ambC+.25), e);
          #include <colorspace_fragment>
        }` }));
        this.leafI = quad(CHEAP ? 60 : 170, new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), t: windU, amt: { value: new THREE.Vector4() }, hero: heroU, sunC: FOREST.sunC, ambC: FOREST.ambC, dark: this.dim }, vertexShader: `attribute vec4 h; uniform float t, dark; uniform vec4 amt; uniform vec3 sunC, ambC, hero; varying vec2 u; varying vec3 vC; varying float kd;
          #include <fog_pars_vertex>
          void main(){ vec3 B = vec3(26.,12.,26.), c = cameraPosition, p, X, Y; float s; u = position.xy - vec2(0.,.5); kd = 0.;
            if (h.w > .92) { // a butterfly
              float a = t*(.5+h.x*.5) + h.y*60.; p = hero + vec3(sin(a*.7+h.x*9.)*(2.5+h.z*5.), 1. + h.y*1.1 + sin(a*2.3)*.35, cos(a*.53+h.z*7.)*(2.5+h.x*5.)); float f = sin(t*17.+h.x*40.)*1.1; X = vec3(cos(a),0.,sin(a)); Y = vec3(-X.z,0.,X.x); vec3 q = X*u.x*cos(f) + vec3(0.,1.,0.)*abs(u.x)*sin(f) + Y*u.y*.8; s = .15*step(.25, amt.y); kd = 1.; vC = h.x < .4 ? vec3(1.,.62,.08) : h.x < .7 ? vec3(.25,.55,1.) : vec3(1.,.95,.7); p += q*s; }
            else { float fall = .75+h.w*.7; p = h.xyz*B + vec3(t*.8+sin(t*.9+h.x*30.)*.9, -t*fall, t*.35+cos(t*.7+h.z*30.)*.9); p = mod(p - c + B*.5, B) - B*.5 + c; float a = t*(1.4+h.y*2.)+h.x*20., b = t*(1.1+h.z)+h.y*20.; X = vec3(cos(a),sin(a)*sin(b),sin(a)*cos(b)); Y = vec3(0.,cos(b),-sin(b)); float pick = h.y;
              float on = 0.; s = .11; vC = vec3(.45,.5,.12); if (pick < amt.x) { on = 1.; vC = mix(vec3(.95,.3,.05), vec3(1.,.72,.1), fract(h.x*7.)); s = .15; } else if (pick < amt.x+amt.y*.7) { on = 1.; vC = fract(h.x*7.) < .5 ? vec3(1.,.5,.62) : vec3(1.,.93,.88); s = .085; } else if (pick < amt.x+amt.y*.7+amt.z) { on = 1.; vC = vec3(.17,.15,.14); s = .055; } else if (pick > .955) on = 1.; s *= on*smoothstep(1.6,3.2,length(p-c)); p += (X*u.x*.62 + Y*u.y)*s; }
            vC *= (ambC*.45 + sunC*.45)*mix(1.,.12,dark); vec4 mvPosition = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mvPosition;
            #include <fog_vertex>
          }`, fragmentShader: `varying vec2 u; varying vec3 vC; varying float kd;
          #include <fog_pars_fragment>
          void main(){ vec2 q = u*2.; float r = kd > .5 ? length(vec2(abs(q.x)-.5, (q.y-.12)*.8))*1.9 : abs(q.x) + q.y*q.y*.95; if (r > .96) discard; gl_FragColor = vec4(vC*(kd > .5 ? smoothstep(1.,.55,r)*.8+.15 : 1.15-.4*step(abs(q.x),.07)), 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            #include <fog_fragment>
          }` }));
      }
      this.rainI.visible = W.rain > 0.03; this.rainI.material.uniforms.a.value = W.rain; this.leafI.visible = tune.forest_weather > 0 && this.night.value < 0.6; this.rayMesh.visible = this.shaft.value > 0.02; this.leafI.material.uniforms.amt.value.set(W.fall * 0.75, W.bloom, W.ash * 0.8, 0);
    },
    /** The sound of rain, and of the nearest running water. */
    hum(hero, W, cam) {
      const ac = audio && audio.ac; if (!ac || ac.state !== 'running') return; if (!this.air2) { const mk = (type, f, q) => { const s = sfx.noise(), b = ac.createBiquadFilter(), g = ac.createGain(); s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(audio.out); s.start(); return g.gain; }; this.air2 = { rain: mk('highpass', 2600, 0.4), water: mk('lowpass', 900, 0.3), n: 0 }; }
      if (this.air2.n++ % 12) return; let w = smooth(16, 2, Math.abs(hero.z - riverZ(hero.x))) * 0.018; for (const f of this.spray) w = Math.max(w, smooth(60, 5, Math.hypot(f.x - hero.x, f.z - hero.z)) * (0.05 + f.h * 0.004)); this.air2.rain.setTargetAtTime(W.rain * 0.035, ac.currentTime, 0.4); this.air2.water.setTargetAtTime(w, ac.currentTime, 0.4);
    },
  });
}
