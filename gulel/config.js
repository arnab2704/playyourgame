// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is pulling back a gulel and arcing pebbles to knock down mangoes, tin cans and matkas satisfying enough to chase three stars across eight levels?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // The gulel
  max_pull:       { value: 150,  min: 40,   max: 300,  step: 5 },    // px the band stretches at most
  max_speed:      { value: 1350, min: 300,  max: 3000, step: 25 },   // px/s at a full pull
  min_pull:       { value: 18,   min: 0,    max: 80,   step: 1 },    // px; a smaller pull cancels the shot
  preview_time:   { value: 0.28, min: 0,    max: 2,    step: 0.02 }, // s of flight the aiming dots show
  key_angle_speed:{ value: 50,   min: 5,    max: 200,  step: 5 },    // degrees/s with up and down
  key_power_speed:{ value: 0.6,  min: 0.1,  max: 3,    step: 0.05 }, // share of full pull per second with left and right
  // The pebble
  gravity:        { value: 950,  min: 100,  max: 3000, step: 25 },   // px/s/s
  pebble_r:       { value: 9,    min: 3,    max: 25,   step: 1 },
  bounce:         { value: 0.35, min: 0,    max: 0.9,  step: 0.05 }, // share of speed kept off walls and branches
  ground_drag:    { value: 4,    min: 0,    max: 20,   step: 0.5 },  // how fast a rolling pebble stops
  shot_time:      { value: 4,    min: 1,    max: 10,   step: 0.5 },  // s before a pebble is given up on
  // Targets
  can_kick:       { value: 0.55, min: 0,    max: 2,    step: 0.05 }, // share of the pebble's speed a struck can takes
  can_push:       { value: 90,   min: 0,    max: 1000, step: 5 },    // px/s a moving can must hit another with to knock it
  // Realism
  air_drag:       { value: 0.05, min: 0,    max: 1,    step: 0.01 }, // share of speed a flying pebble or can loses per second
  pebble_mass:    { value: 0.35, min: 0.05, max: 2,    step: 0.05 }, // pebble's mass against a tin can's
  body_bounce:    { value: 0.3,  min: 0,    max: 0.9,  step: 0.05 }, // share of speed a falling can or mango keeps off the ground
  body_friction:  { value: 2.2,  min: 0,    max: 10,   step: 0.1 },  // how fast a can or mango sliding on the ground slows
  stem_len:       { value: 30,   min: 5,    max: 80,   step: 1 },    // px of stem a mango hangs from
  sway:           { value: 0.05, min: 0,    max: 0.4,  step: 0.01 }, // radians mangoes swing in the breeze
  twang_time:     { value: 0.35, min: 0,    max: 1.5,  step: 0.05 }, // s the bands wobble after a shot
  shake:          { value: 6,    min: 0,    max: 20,   step: 1 },    // px the screen shakes when a stack comes down
  balloon_rise:   { value: 42,   min: 0,    max: 200,  step: 2 },    // px/s the mela balloons rise
  wind_scale:     { value: 1,    min: 0,    max: 3,    step: 0.05 }, // multiplies every level's wind
  // The game's values: speeds, costs, waves, timers, the challenge's ramp. Every number a
  // designer would tune, with its unit in the comment.
};
