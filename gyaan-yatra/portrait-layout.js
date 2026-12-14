// PROTOTYPE - NOT FOR PRODUCTION
// Upright phone layout: which parts of the wide frame go where on a tall screen (see portrait.js).
'use strict';
let skyBox = null;
window.PORTRAIT_BACKDROP = (scene) => {
  if (scene === 'map' || scene === 'kosh') return ['#3a2210', '#2a1608', '#1c0e04'];
  if (scene === 'title' && skyBox) { // the night sky above the ghats, the river below, carried on from the frame's own edge
    const [x, y, w, h] = skyBox;
    return (ctx, draw, PW, PH) => { draw(4, 0, 2, 110, 0, 0, PW, y + 2); draw(4, 700, 2, 18, 0, y + h - 2, PW, PH - y - h + 2); };
  }
  // quiz, results, pause: the land's own sky, stretched from one column, fading to dark ground
  return (ctx, draw, PW, PH) => {
    draw(1272, 66, 2, 240, 0, 0, PW, PH);
    const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, 'rgba(0,0,0,0.2)'); g.addColorStop(0.55, 'rgba(10,20,8,0.6)'); g.addColorStop(1, 'rgba(6,12,4,0.92)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  };
};
const inGame = () => typeof state !== 'undefined' && state ? state : {};
window.PORTRAIT_LAYOUT = (scene, PW, PH, place) => {
  skyBox = null;
  if (scene === 'figures') return null;
  if (scene === 'title') {
    const city = place([300, 380, 680, 340], 0, PH - 340 * PW / 680, PW, 340 * PW / 680); skyBox = city.d; // the ghats and the river
    const top = PH * 0.06 + 290;
    return [
      city,
      place([1030, 56, 250, 300], 0, top, PW, city.d[1] - top, 'c', { soft: 40 }),   // the temple and the moon
      place([236, 108, 808, 270], 0, PH * 0.06, PW, 290, 'c', { soft: 26 }),         // the name
    ];
  }
  if (scene === 'map') {
    const board = place([346, 84, 920, 628], 0, 160, PW, 628 * PW / 920, 't');
    const by = board.d[1] + board.d[3] + 12;
    return [
      place([14, 12, 700, 62], 0, 8, PW, 70, 'l'),                         // coins, stars, streak, lifelines
      place([886, 12, 380, 62], PW - 400, 82, 400, 70, 'r'),               // rank
      board,                                                               // the 25 stops
      place([18, 86, 318, 534], 0, by, PW, PH - by - 8),                   // today's quiz, the Kosh
    ];
  }
  if (scene === 'kosh') {
    const grid = place([18, 86, 614, 612], 0, 84, PW, 612 * PW / 614, 't'), gy = grid.d[1] + grid.d[3] + 10;
    return [
      place([20, 10, 740, 66], 0, 8, PW - 170, 70, 'l'),
      place([1116, 12, 148, 60], PW - 164, 8, 156, 70, 'r'),
      grid,
      place([648, 80, 616, 632], 0, gy, PW, PH - gy - 8, 't'),
    ];
  }
  if (scene === 'results') { const o = Math.max(0, (PH - 840) / 2); return [
    place([288, 36, 704, 134], 0, o + 40, PW, 150),                        // level and score
    place([500, 186, 280, 96], 0, o + 210, PW, 120),                       // stars
    place([338, 310, 604, 268], 0, o + 350, PW, 340),                      // the tally
    place([338, 596, 186, 70], 20, o + 730, PW / 2 - 30, 100),             // Dobara
    place([776, 596, 168, 70], PW / 2 + 10, o + 730, PW / 2 - 30, 100),    // Naksha
  ]; }
  if (scene === 'pause') return [place([380, 190, 520, 250], 0, PH * 0.25, PW, PH * 0.32)];
  // the quiz: header, the burning stick, the question, then the four answers one under another
  const out = [
    place([10, 10, 66, 58], 8, 8, 72, 64, 'lt'),                        // pause
    place([84, 12, 460, 52], 88, 10, PW - 200, 60, 'l'),               // land and level
    place([1150, 12, 116, 52], PW - 110, 10, 102, 60, 'r'),            // score
    place([530, 18, 260, 40], 0, 76, PW, 44),                          // progress dots
  ];
  const ah = 146, o = 124 + Math.max(0, (PH - 124 - (50 + 210 + 4 * (ah + 10) + 260)) / 2);
  out.push(place([128, 70, 1060, 44], 0, o, PW, 40),                   // the agarbatti timer
    place([116, 110, 1050, 196], 0, o + 46, PW, 200));                 // the question
  const ay = o + 260;
  [[116, 316], [646, 316], [116, 422], [646, 422]].forEach(([x, y], i) => out.push(place([x, y, 520, 104], 0, ay + i * (ah + 10), PW, ah)));
  const fy = ay + 4 * (ah + 10) + 4;
  if (inGame().phase === 'reveal') out.push(
    place([116, 528, 860, 184], 0, fy, PW, 160, 't'),                  // right or wrong, and the fact
    place([976, 622, 170, 74], PW - 260, fy + 166, 250, 84, 'r'));     // Aage
  else out.push(place([116, 528, 352, 64], 0, fy, 420, 100, 'l'));     // 50:50 and +10s
  return out;
};
