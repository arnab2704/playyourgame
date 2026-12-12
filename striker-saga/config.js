// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a once-a-day carrom trick shot, plus a quick game against the computer, give the "one more go" pull and a result people want to share?
// Date: 2026-12-12
window.CONFIG = {
  seed_epoch: '2026-01-01',                                          // day 1 of the daily boards
  max_speed:     { value: 1500, min: 500,  max: 3000, step: 50 },    // striker launch speed at full pull (px/s)
  pull_max:      { value: 150,  min: 60,   max: 300,  step: 5 },     // drag length for full power (px)
  friction:      { value: 300,  min: 50,   max: 900,  step: 10 },    // constant slowdown (px/s²)
  damping:       { value: 0.6,  min: 0,    max: 3,    step: 0.05 },  // extra slowdown proportional to speed (1/s)
  wall_bounce:   { value: 0.75, min: 0.3,  max: 1,    step: 0.01 },
  coin_bounce:   { value: 0.92, min: 0.5,  max: 1,    step: 0.01 },
  striker_mass:  { value: 2.6,  min: 1,    max: 5,    step: 0.1 },   // coin mass is 1
  pocket_size:   { value: 1.0,  min: 0.7,  max: 1.5,  step: 0.05 },  // pocket radius multiplier
  guide_length:  { value: 1,    min: 0,    max: 1,    step: 1 },     // 1 = aim guide to the first contact, 0 = off
  daily_min_coins: { value: 3,  min: 1,    max: 8,    step: 1 },
  daily_max_coins: { value: 6,  min: 1,    max: 10,   step: 1 },
  daily_extra_strikes: { value: 2, min: 0, max: 5,    step: 1 },     // strikes allowed beyond par
  ai_error_easy: { value: 0.07, min: 0,    max: 0.3,  step: 0.005 }, // aim error in radians (Easy)
  ai_error_hard: { value: 0.03,  min: 0,   max: 0.3,  step: 0.002 }, // aim error in radians (Hard)
  volume:        { value: 0.6,  min: 0,    max: 1,    step: 0.05 },
};
