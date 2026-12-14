// PROTOTYPE - NOT FOR PRODUCTION
// Upright phone layout: which parts of the wide frame go where on a tall screen (see portrait.js).
'use strict';
window.PORTRAIT_BACKDROP = (scene) => scene === 'play' ? [160, 170, 90, 160, 0.35] : ['#6b4426', '#4a2e18', '#2a1a0c'];
window.PORTRAIT_LAYOUT = (scene, PW, PH, place) => {
  if (scene === 'figures') return null;
  if (scene === 'title') return [place([300, 20, 680, 640], 0, 0, PW, PH, 'c', { soft: 30 })];
  if (scene === 'levels') { // the 4 x 2 grid becomes 2 x 4
    const out = [place([260, 10, 760, 110], 0, 16, PW, 120)], top = 150, foot = 96;
    const ch = (PH - top - foot) / 4, cw = Math.min(PW / 2, ch * 290 / 265);
    for (let i = 0; i < 8; i++) out.push(place([45 + (i % 4) * 300, (i < 4 ? 115 : 385), 290, 265], PW / 2 - cw + (i % 2) * cw, top + (i >> 1) * ch, cw, ch));
    out.push(place([36, 648, 160, 58], 16, PH - foot + 10, 220, 76, 'l'));
    return out;
  }
  const hud = place([12, 10, 336, 140], 8, 10, 440, 190, 'lt');
  const pause = place([1280 - 84, 8, 76, 76], PW - 104, 14, 92, 92);
  const hint = place([400, 2, 760, 44], 0, 212, PW, 52);
  const field = place([390, 60, 500, 660], 0, 272, PW, PH - 272 - 120, 't');
  if (scene === 'pause') return [place([250, 150, 780, 350], 0, PH * 0.22, PW, PH * 0.4)];
  if (scene === 'results') return [place([278, 66, 726, 568], 0, PH * 0.15, PW, PH * 0.6)];
  return [field, hud, pause, hint];
};
