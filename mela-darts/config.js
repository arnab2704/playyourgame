// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a steady-your-hand dart throw on a phone, across balloon stalls and real dartboards, keep people throwing for three stars?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // The throwing hand
  steady_time:    { value: 0.9,  min: 0,    max: 4,    step: 0.05 }, // s the hand holds still after you touch
  sway_min:       { value: 3,    min: 0,    max: 30,   step: 0.5 },  // mm of drift while steady
  sway_grow:      { value: 18,   min: 0,    max: 80,   step: 1 },    // mm more drift per second past steady_time
  sway_max:       { value: 34,   min: 5,    max: 120,  step: 1 },
  breath:         { value: 2.5,  min: 0,    max: 20,   step: 0.5 },  // mm the hand rises and falls with each breath (held while steady)
  tremor:         { value: 1,    min: 0,    max: 10,   step: 0.1 },  // mm of fast shake, growing as the hand tires
  scatter:        { value: 4.5,  min: 0,    max: 30,   step: 0.5 },  // mm of release error (one standard deviation)
  aim_sens:       { value: 0.8,  min: 0.1,  max: 2,    step: 0.05 }, // sight moves this much per px of finger slide
  key_aim_speed:  { value: 300,  min: 50,   max: 900,  step: 10 },   // px/s with the arrow keys
  flight_time:    { value: 0.22, min: 0.05, max: 1,    step: 0.01 }, // s a dart takes to the board
  arc_height:     { value: 70,   min: 0,    max: 250,  step: 5 },    // px the dart rises above a straight line in flight
  bounce_chance:  { value: 0.3,  min: 0,    max: 1,    step: 0.05 }, // chance a dart that lands on a wire bounces out
  wire_mm:        { value: 1,    min: 0,    max: 5,    step: 0.1 },  // mm either side of a wire that counts as on it
  // Targets
  balloon_r:      { value: 34,   min: 15,   max: 60,   step: 1 },    // px balloon radius
  bob_amp:        { value: 26,   min: 0,    max: 80,   step: 1 },    // px balloons bob up and down
  wheel_speed:    { value: 0.55, min: 0,    max: 3,    step: 0.05 }, // radians per second the balloon wheel turns
  // Computer players
  bot_pause:      { value: 0.8,  min: 0.2,  max: 3,    step: 0.05 }, // s between a computer player's darts
  // Pace
  turn_pause:     { value: 1.0,  min: 0.2,  max: 3,    step: 0.1 },  // s to read a turn's darts before they're pulled
  // The game's values: speeds, costs, waves, timers, the challenge's ramp. Every number a
  // designer would tune, with its unit in the comment.
};
