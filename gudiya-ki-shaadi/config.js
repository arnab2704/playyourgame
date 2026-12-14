// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is dressing a desi doll for each family function, judged by the host on colour, style and the right shringaar, satisfying enough to come back daily for new outfits and the daily look?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // Judging (weights share 1)
  w_needs:      { value: 0.35, min: 0, max: 1, step: 0.05 }, // share from the host's must-haves
  w_colour:     { value: 0.2,  min: 0, max: 1, step: 0.05 }, // share from the outfit being in the asked colours
  w_style:      { value: 0.15, min: 0, max: 1, step: 0.05 }, // share from the outfit suiting the function
  w_match:      { value: 0.15, min: 0, max: 1, step: 0.05 }, // share from dupatta, metals and shoes going together
  w_jewels:     { value: 0.15, min: 0, max: 1, step: 0.05 }, // share from wearing neither too little nor too much
  off_colour:   { value: 0.25, min: 0, max: 1, step: 0.05 }, // colour credit for an outfit not in the asked colours
  near_style:   { value: 0.6,  min: 0, max: 1, step: 0.05 }, // style credit for a related style (festive for traditional)
  jewel_fall:   { value: 0.3,  min: 0, max: 1, step: 0.05 }, // credit lost per piece of jewellery outside the asked range

  // Stars and coins
  star_1:       { value: 0.6,  min: 0, max: 1, step: 0.05 },
  star_2:       { value: 0.75, min: 0, max: 1, step: 0.05 },
  star_3:       { value: 0.9,  min: 0, max: 1, step: 0.05 },
  coins_per_look: { value: 50, min: 0, max: 300, step: 5 },   // coins at a full score
  daily_mult:   { value: 2,    min: 1, max: 5, step: 0.5 },    // the daily look's coin multiplier
  daily_colour: { value: 0.1,  min: 0, max: 0.5, step: 0.02 }, // score bonus for wearing the colour of the day
  streak_bonus: { value: 15,   min: 0, max: 100, step: 5 },    // extra coins per streak day (up to seven)

  // Feel
  sway:         { value: 1,    min: 0, max: 3, step: 0.1 },    // how much the doll breathes and the jhumke swing
  flash_time:   { value: 0.5,  min: 0.1, max: 2, step: 0.1 },  // s of the camera flash before the photo shows
  verdict_time: { value: 2.2,  min: 0.5, max: 6, step: 0.1 },  // s the host looks before the stars come
};
