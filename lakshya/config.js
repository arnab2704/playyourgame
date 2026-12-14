// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is drawing a bow with one thumb, then reading wind and drop to land arrows in the gold, satisfying enough to chase three stars across eight ranges?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // Drawing the bow
  draw_time:      { value: 0.9,  min: 0.2,  max: 3,    step: 0.05 }, // s from touch to a full draw
  min_draw:       { value: 0.3,  min: 0,    max: 0.9,  step: 0.05 }, // a release below this falls off the string
  steady_time:    { value: 1.6,  min: 0,    max: 5,    step: 0.1 },  // s a full draw holds still before the arm tires
  sway_draw:      { value: 16,   min: 0,    max: 60,   step: 1 },    // px of sight wobble while still drawing (at 100 px target radius)
  sway_steady:    { value: 3,    min: 0,    max: 20,   step: 0.5 },  // px of wobble at full draw, steady
  sway_grow:      { value: 14,   min: 0,    max: 60,   step: 1 },    // px more wobble per second held past steady_time
  sway_max:       { value: 40,   min: 5,    max: 120,  step: 1 },
  breath:         { value: 6,    min: 0,    max: 30,   step: 0.5 },  // px the sight rises and falls with each breath (held at a full draw)
  tremor:         { value: 1.5,  min: 0,    max: 10,   step: 0.1 },  // px of fast hand shake, growing as the arm tires
  aim_sens:       { value: 0.55, min: 0.1,  max: 2,    step: 0.05 }, // sight moves this much per px of finger slide
  key_aim_speed:  { value: 260,  min: 50,   max: 800,  step: 10 },   // px/s with the arrow keys
  // The arrow
  drop_k:         { value: 0.45, min: 0,    max: 2,    step: 0.01 }, // m of drop at 50 m on a full draw (grows with distance squared)
  wind_k:         { value: 0.085, min: 0,   max: 0.4,  step: 0.005 }, // m of drift per m/s of wind at 50 m
  scatter:        { value: 0.035, min: 0,   max: 0.3,  step: 0.005 }, // m of release error at 30 m (one standard deviation)
  flight_base:    { value: 0.32, min: 0.1,  max: 1.5,  step: 0.02 }, // s of flight at 25 m on a full draw
  arrow_wobble:   { value: 0.07, min: 0,    max: 0.4,  step: 0.01 }, // radians the arrow fishtails just off the bow
  twang_time:     { value: 0.4,  min: 0,    max: 1.5,  step: 0.05 }, // s the string and bow settle after a shot
  // Pace
  show_time:      { value: 1.1,  min: 0.2,  max: 4,    step: 0.1 },  // s the score shows before the next arrow
  // The game's values: speeds, costs, waves, timers, the challenge's ramp. Every number a
  // designer would tune, with its unit in the comment.
};
