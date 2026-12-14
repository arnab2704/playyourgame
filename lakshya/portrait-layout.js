// PROTOTYPE - NOT FOR PRODUCTION
// Upright phone layout: which parts of the wide frame go where on a tall screen (see portrait.js).
'use strict';
// The range is cropped to its middle (wide enough for the cart's run) and the sky above it and the
// ground below are carried on by stretching one thin column of the frame's own sky and ground.
let rangeBox = null, skyRow = 0;
window.PORTRAIT_BACKDROP = (scene) => {
  if (!rangeBox || (scene !== 'play' && scene !== 'title')) return ['#2f4a2a', '#1e3020', '#141e12'];
  const [x, y, w, h] = rangeBox;
  return (ctx, draw, PW, PH) => { draw(360, skyRow, 1, 2, 0, 0, PW, y + 2); draw(360, 700, 1, 4, 0, y + h - 2, PW, PH - y - h + 2); };
};
window.PORTRAIT_LAYOUT = (scene, PW, PH, place) => {
  rangeBox = null; skyRow = 0;
  if (scene === 'figures') return null;
  if (scene === 'title') {
    const r = place([240, 0, 800, 720], 0, (PH - 720 * PW / 800) * 0.4, PW, 720 * PW / 800); rangeBox = r.d;
    return [r];
  }
  if (scene === 'levels') { // the 4 x 2 grid becomes 2 x 4
    const out = [place([260, 10, 760, 110], 0, 16, PW, 120)], top = 150, foot = 96;
    const ch = (PH - top - foot) / 4, cw = Math.min(PW / 2, ch * 290 / 265);
    for (let i = 0; i < 8; i++) out.push(place([45 + (i % 4) * 300, (i < 4 ? 115 : 385), 290, 265], PW / 2 - cw + (i % 2) * cw, top + (i >> 1) * ch, cw, ch));
    out.push(place([36, 648, 160, 58], 16, PH - foot + 10, 220, 76, 'l'));
    return out;
  }
  if (scene === 'pause') return [place([280, 150, 720, 380], 0, PH * 0.22, PW, PH * 0.42)];
  if (scene === 'results') return [place([278, 66, 726, 568], 0, PH * 0.15, PW, PH * 0.6)];
  // play: from y 110 down, so the frame's own score boxes stay out of the picture
  const range = place([240, 110, 800, 610], 0, Math.max(230, (PH - 610 * PW / 800) * 0.5), PW, 610 * PW / 800); rangeBox = range.d; skyRow = 110;
  return [
    range,
    place([12, 10, 336, 154], 8, 10, 400, 184, 'lt'),            // level, distance, score, arrows
    place([538, 6, 204, 78], 414, 14, 190, 74),                  // star targets
    place([1038, 10, 224, 96], PW - 230, 100, 222, 96, 'r'),     // wind
    place([1196, 106, 76, 76], PW - 96, 14, 82, 82),             // pause
  ];
};
