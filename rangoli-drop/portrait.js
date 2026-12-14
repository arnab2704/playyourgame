// PROTOTYPE - NOT FOR PRODUCTION
// portrait.js: lets a game laid out for a wide 16:9 canvas play upright on a phone.
// The game draws its usual wide frame into an offscreen canvas. On a wide screen that frame is shown
// as it is. On a phone held upright, the game's own layout list (window.PORTRAIT_LAYOUT) says which
// parts of the frame go where on the tall screen, each scaled up so it is easy to read and tap;
// taps on the tall screen are mapped back to the wide frame, so the game's own buttons, pads and
// drags work unchanged. Nothing here touches the game's rules.
'use strict';
window.PORT = (function () {
  const view = document.getElementById('game');
  const vctx = view.getContext('2d');
  const off = document.createElement('canvas');
  const UPRIGHT = matchMedia('(orientation: portrait) and (pointer: coarse)');
  let LW = 1280, LH = 720, PW = 720, PH = 1280, portrait = false, vk = 1, offR = 1, regions = [];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // A region: take the wide frame's rectangle s and draw it at d on the tall screen.
  // place(s, x, y, w, h, align) fits s inside the box keeping its shape; align 'c' centres it.
  // opts adds { soft: px } for edges that fade out, or { frame: colour }.
  function place(s, x, y, w, h, align = 'c', opts) {
    const k = Math.min(w / s[2], h / s[3]), dw = s[2] * k, dh = s[3] * k;
    const dx = align.includes('l') ? x : align.includes('r') ? x + w - dw : x + (w - dw) / 2;
    const dy = align.includes('t') ? y : align.includes('b') ? y + h - dh : y + (h - dh) / 2;
    return Object.assign({ s, d: [dx, dy, dw, dh], k }, opts);
  }
  function fit(lw, lh) { // sizes everything; returns the ratio the game should set on its 2D context
    LW = lw; LH = lh; portrait = UPRIGHT.matches;
    const dpr = Math.min(devicePixelRatio || 1, 3);
    let cssW, cssH;
    if (!portrait) {
      const k = Math.min(innerWidth / LW, innerHeight / LH);
      cssW = LW * k; cssH = LH * k; offR = k * Math.min(dpr, 2);
      view.width = Math.round(LW * offR); view.height = Math.round(LH * offR);
    } else {
      PW = 720; PH = Math.round(clamp(720 * innerHeight / Math.max(1, innerWidth), 1000, 1700));
      const k = Math.min(innerWidth / PW, innerHeight / PH);
      cssW = PW * k; cssH = PH * k; vk = k * dpr;
      view.width = Math.round(PW * vk); view.height = Math.round(PH * vk);
      offR = Math.min(3.2, vk * 1.7); // the wide frame is drawn sharp enough for parts scaled up ~1.7x
    }
    off.width = Math.round(LW * offR); off.height = Math.round(LH * offR);
    view.style.width = Math.round(cssW) + 'px'; view.style.height = Math.round(cssH) + 'px';
    view.style.marginTop = Math.max(0, Math.floor((innerHeight - cssH) / 2)) + 'px';
    return offR;
  }
  function present(scene) {
    if (!portrait) { vctx.setTransform(1, 0, 0, 1, 0, 0); vctx.drawImage(off, 0, 0); return; }
    regions = (window.PORTRAIT_LAYOUT && window.PORTRAIT_LAYOUT(scene, PW, PH, place)) || [place([0, 0, LW, LH], 0, 0, PW, PH)];
    vctx.setTransform(vk, 0, 0, vk, 0, 0);
    // backdrop: a rectangle of the wide frame scaled to cover the tall screen and dimmed (by its fifth
    // number, 0.5 when left out), a list of colour stops for a plain vertical gradient, or a function
    // (ctx, draw, PW, PH) that paints it, where draw(sx, sy, sw, sh, dx, dy, dw, dh) copies from the frame
    const bg = (window.PORTRAIT_BACKDROP && window.PORTRAIT_BACKDROP(scene)) || [0, 0, LW, LH];
    if (typeof bg === 'function') bg(vctx, (sx, sy, sw, sh, dx, dy, dw, dh) => vctx.drawImage(off, sx * offR, sy * offR, sw * offR, sh * offR, dx, dy, dw, dh), PW, PH);
    else if (typeof bg[0] === 'string') {
      const g = vctx.createLinearGradient(0, 0, 0, PH);
      bg.forEach((c, i) => g.addColorStop(i / Math.max(1, bg.length - 1), c));
      vctx.fillStyle = g; vctx.fillRect(0, 0, PW, PH);
    } else {
      const bk = Math.max(PW / bg[2], PH / bg[3]), bw = bg[2] * bk, bh = bg[3] * bk;
      vctx.drawImage(off, bg[0] * offR, bg[1] * offR, bg[2] * offR, bg[3] * offR, (PW - bw) / 2, (PH - bh) / 2, bw, bh);
      vctx.fillStyle = `rgba(0,0,0,${bg[4] ?? 0.5})`; vctx.fillRect(0, 0, PW, PH);
    }
    for (const r of regions) {
      const [sx, sy, sw, sh] = r.s, [dx, dy, dw, dh] = r.d;
      if (r.frame) { vctx.fillStyle = r.frame; vctx.fillRect(dx - 4, dy - 4, dw + 8, dh + 8); }
      if (r.soft) softDraw(r); else vctx.drawImage(off, sx * offR, sy * offR, sw * offR, sh * offR, dx, dy, dw, dh);
    }
  }
  // a region whose edges fade out, so a crop of the scenery has no hard seams
  const tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
  function softDraw(r) {
    const [sx, sy, sw, sh] = r.s, [dx, dy, dw, dh] = r.d;
    const w = Math.max(1, Math.round(dw * vk)), h = Math.max(1, Math.round(dh * vk)), f = r.soft * vk;
    if (tmp.width !== w || tmp.height !== h) { tmp.width = w; tmp.height = h; }
    tctx.globalCompositeOperation = 'source-over'; tctx.clearRect(0, 0, w, h);
    tctx.drawImage(off, sx * offR, sy * offR, sw * offR, sh * offR, 0, 0, w, h);
    tctx.globalCompositeOperation = 'destination-out';
    const edge = (x0, y0, x1, y1, rx, ry, rw, rh) => {
      const g = tctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      tctx.fillStyle = g; tctx.fillRect(rx, ry, rw, rh);
    };
    edge(0, 0, f, 0, 0, 0, f, h); edge(w, 0, w - f, 0, w - f, 0, f, h);
    edge(0, 0, 0, f, 0, 0, w, f); edge(0, h, 0, h - f, 0, h - f, w, f);
    tctx.globalCompositeOperation = 'source-over';
    vctx.drawImage(tmp, dx, dy, dw, dh);
  }
  // a pointer event to the wide frame's coordinates. A press between regions lands far off the frame,
  // so it hits nothing; a drag that leaves the region it started in keeps mapping through that region,
  // so pulling back past the edge of the play area still aims.
  let grab = null;
  const through = (r, px, py) => { const [sx, sy, sw, sh] = r.s, [dx, dy, dw, dh] = r.d; return { x: sx + (px - dx) * sw / dw, y: sy + (py - dy) * sh / dh }; };
  function toLogical(e) {
    const b = view.getBoundingClientRect();
    if (!portrait) return { x: (e.clientX - b.left) * LW / b.width, y: (e.clientY - b.top) * LH / b.height };
    const px = (e.clientX - b.left) * PW / b.width, py = (e.clientY - b.top) * PH / b.height;
    let hit = null;
    for (let i = regions.length - 1; i >= 0 && !hit; i--) {
      const [dx, dy, dw, dh] = regions[i].d;
      if (px >= dx && px <= dx + dw && py >= dy && py <= dy + dh) hit = regions[i];
    }
    if (e.type === 'pointerdown') grab = hit;
    const r = e.type === 'pointerdown' ? hit : (grab && (e.buttons || e.type === 'pointerup') ? grab : hit);
    return r ? through(r, px, py) : { x: -9999, y: -9999 };
  }
  return { off, view, fit, present, toLogical, get portrait() { return portrait; }, UPRIGHT };
})();
