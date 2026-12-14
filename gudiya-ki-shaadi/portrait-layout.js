// PROTOTYPE - NOT FOR PRODUCTION
// Upright phone layout: which parts of the wide frame go where on a tall screen (see portrait.js).
'use strict';
window.PORTRAIT_BACKDROP = (scene) => scene === 'title' || scene === 'photo' ? ['#8a1838', '#5e0c26', '#3a0616'] : ['#ffd6e6', '#f6b6cf', '#e993b8'];
window.PORTRAIT_LAYOUT = (scene, PW, PH, place) => {
  if (scene === 'figures') return null;
  if (scene === 'title') return [ // the title words above, the bride below
    place([240, 150, 460, 290], 0, PH * 0.04, PW, PH * 0.3),
    place([730, 40, 400, 680], 0, PH * 0.34, PW, PH * 0.64, 'c', { soft: 30 }),
  ];
  if (scene === 'menu') { // top bar in two parts; today's card and the album's ten photos in a 4-wide grid
    const out = [place([14, 12, 430, 62], 0, 6, PW * 0.58, 72, 'l'), place([880, 12, 386, 62], PW * 0.58, 6, PW * 0.42, 72, 'r')];
    const top = 88, cw = PW / 4, rh = Math.min((PH - top - 10) / 4, cw * 274 / 184), y0 = top + Math.max(0, (PH - top - rh * 4) / 2);
    out.push(place([20, 84, 308, 514], 0, y0, PW / 2, rh * 2));
    const cell = [[2, 0], [3, 0], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2], [0, 3], [1, 3]];
    for (let i = 0; i < 10; i++) out.push(place([341 + 184.5 * (i % 5), i < 5 ? 114 : 386, 184, 274], cell[i][0] * cw, y0 + cell[i][1] * rh, cw, rh));
    out.push(place([16, 598, 316, 120], PW / 2, y0 + rh * 3, PW / 2, rh));
    return out;
  }
  if (scene === 'photo' && !(typeof state !== 'undefined' && state && state.result)) return [ // the flash and the host's look: both large
    place([400, 40, 320, 680], 0, 0, PW / 2, PH, 'c', { soft: 16 }),
    place([756, 70, 504, 650], PW / 2 - 20, 0, PW / 2 + 20, PH, 'c', { soft: 16 }),
  ];
  if (scene === 'photo') return [
    place([752, 70, 400, 120], 0, 6, PW, 150, 't', { soft: 10 }),                                       // what the host says
    place([400, 40, 320, 680], 0, 160, PW / 2, PH * 0.5 - 160, 'c', { soft: 16 }),          // the doll on the stage
    place([756, 190, 504, 450], PW / 2, 160, PW / 2, PH * 0.5 - 160, 'c', { soft: 16 }),    // the host's face
    place([16, 84, 300, 540], 0, PH * 0.5 + 10, PW * 0.56, PH * 0.5 - 20),  // the verdict card
    place([840, 648, 200, 58], PW * 0.58, PH * 0.62, PW * 0.4, 90),      // Badlo
    place([1054, 648, 200, 58], PW * 0.58, PH * 0.62 + 110, PW * 0.4, 90), // Album
  ];
  if (scene === 'pause') return [place([296, 200, 688, 230], 0, PH * 0.3, PW, PH * 0.3)];
  // dressing up: the order card and the doll at the mirror on top, the wardrobe below
  const half = Math.round(PH * 0.5);
  const intro = typeof state !== 'undefined' && state && state.introT > 0;
  if (intro) return [ // the host gives the order: her and her words, large, over the dimmed room
    place([330, 30, 400, 680], 0, 0, PW, half, 't'),
    place([690, 60, 500, 600], 0, half - 140, PW, PH - half + 120, 'c', { soft: 12 }),
  ];
  return [
    place([14, 72, 264, 540], 0, 92, 250, half - 100, 't'),              // the order card
    place([330, 30, 400, 680], 250, 0, PW - 250, half, 't'),             // the doll at the mirror
    place([772, 14, 494, 696], 0, half + 4, PW, PH - half - 8),          // the wardrobe
    place([10, 10, 66, 66], 8, 8, 76, 76, 'lt'),                         // pause
  ];
};
