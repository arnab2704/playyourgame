// PROTOTYPE - NOT FOR PRODUCTION
// Upright phone layout: which parts of the wide frame go where on a tall screen (see portrait.js).
'use strict';
window.PORTRAIT_BACKDROP = () => ['#4a1438', '#2c0c24', '#1a0614'];
// the stall's side walls (teddy shelves, or the dhaba's bricks) fill the space under the main picture
const sides = (place, y, PW, PH) => PH - y < 160 ? [] : [place([0, 200, 300, 520], 0, y, PW / 2, PH - y, 'rt'), place([980, 200, 300, 520], PW / 2, y, PW / 2, PH - y, 'lt')];
window.PORTRAIT_LAYOUT = (scene, PW, PH, place) => {
  if (scene === 'figures') return null;
  if (scene === 'title') return [
    place([0, 0, 640, 122], 0, 0, PW, 138, 't'),                                     // the stall's awning
    place([284, 112, 712, 540], 0, 150, PW, PH - 150, 't'),
    ...sides(place, 150 + 540 * PW / 712 + 10, PW, PH),
  ];
  if (scene === 'levels') { // the 4 x 2 grid becomes 2 x 4
    const out = [place([260, 10, 760, 110], 0, 16, PW, 120)], top = 150, foot = 96;
    const ch = (PH - top - foot) / 4, cw = Math.min(PW / 2, ch * 290 / 265);
    for (let i = 0; i < 8; i++) out.push(place([45 + (i % 4) * 300, (i < 4 ? 115 : 385), 290, 265], PW / 2 - cw + (i % 2) * cw, top + (i >> 1) * ch, cw, ch));
    out.push(place([36, 648, 160, 58], 16, PH - foot + 10, 220, 76, 'l'));
    return out;
  }
  if (scene === 'pause') return [place([296, 150, 688, 350], 0, PH * 0.22, PW, PH * 0.4)];
  if (scene === 'results') return [place([278, 66, 726, 568], 0, PH * 0.15, PW, PH * 0.6)];
  const board = place([316, 66, 648, 654], 0, 200, PW, PH - 200, 't');
  return [
    ...sides(place, board.d[1] + board.d[3], PW, PH),
    board,                                                        // the stall or the dart board
    place([12, 10, 336, 140], 8, 10, 400, 176, 'lt'),            // level, score, darts
    place([536, 4, 208, 86], 414, 18, 200, 90),                  // star targets
    place([1196, 116, 76, 76], PW - 96, 26, 84, 84),             // pause
  ];
};
