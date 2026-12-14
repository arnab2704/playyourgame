// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is cooking real desi dishes step by step, each step its own hands-on timing, fun enough to come back every day for the daily order and the next recipe?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // Pour (shares of the vessel)
  pour_rate:      { value: 0.32, min: 0.05, max: 1,   step: 0.01 }, // fill per second once the jug is fully tipped
  pour_ramp:      { value: 0.55, min: 0.05, max: 2,   step: 0.05 }, // s to tip the jug from a trickle to full flow
  pour_lag:       { value: 0.12, min: 0,    max: 0.5, step: 0.01 }, // s of flow that still falls after letting go
  pour_settle:    { value: 1.0,  min: 0.2,  max: 3,   step: 0.1 },  // s without pouring before the step is judged

  // Boil (foam height, 1 = the rim)
  boil_rise:      { value: 0.16, min: 0.02, max: 1,   step: 0.01 }, // base rise per second
  boil_speedup:   { value: 0.9,  min: 0,    max: 3,   step: 0.05 }, // the higher it gets, the faster it climbs
  boil_window:    { value: 0.16, min: 0.04, max: 0.4, step: 0.01 }, // the catch zone below the rim
  boil_over:      { value: 1.04, min: 1,    max: 1.3, step: 0.01 }, // past this it spills over

  // Stir (rad/s of the karchi round the pot)
  stir_lo:        { value: 3.2,  min: 0.5,  max: 10,  step: 0.1 },  // slower than this and it sticks
  stir_hi:        { value: 10,   min: 3,    max: 25,  step: 0.5 },  // faster than this and it splashes out
  stir_tap:       { value: 2.4,  min: 0.5,  max: 6,   step: 0.1 },  // a Space tap's push on the karchi
  stir_drag:      { value: 1.6,  min: 0.2,  max: 5,   step: 0.1 },  // how fast the karchi slows when let go
  stir_burn:      { value: 0.32, min: 0,    max: 2,   step: 0.02 }, // burn per second while too slow

  // Chop (seconds off the beat)
  chop_perfect:   { value: 0.06, min: 0.01, max: 0.2, step: 0.01 },
  chop_good:      { value: 0.12, min: 0.02, max: 0.3, step: 0.01 },
  chop_ok:        { value: 0.2,  min: 0.05, max: 0.4, step: 0.01 },

  // Roll (dough radius in px)
  roll_push:      { value: 0.11, min: 0.01, max: 0.5, step: 0.01 }, // radius gained per px of rolling, along the stroke
  roll_round_k:   { value: 3.5,  min: 0.5,  max: 10,  step: 0.1 },  // how hard an uneven edge costs

  // Flip and fry (doneness, 0.72 = golden)
  cook_rate:      { value: 0.16, min: 0.02, max: 1,   step: 0.01 }, // doneness per second on the tava
  fry_rate:       { value: 0.13, min: 0.02, max: 1,   step: 0.01 }, // doneness per second in the oil
  golden:         { value: 0.72, min: 0.4,  max: 0.95, step: 0.01 },
  golden_band:    { value: 0.1,  min: 0.02, max: 0.3, step: 0.01 }, // full marks this close to golden
  golden_fall:    { value: 0.4,  min: 0.1,  max: 1,   step: 0.05 }, // marks reach zero this far off

  // Sprinkle
  sprinkle_rate:  { value: 26,   min: 2,    max: 80,  step: 1 },    // pinches per second while held
  sprinkle_total: { value: 70,   min: 10,   max: 200, step: 5 },    // pinches in the jar

  // Masala dabba
  masala_peek:    { value: 4,    min: 1,    max: 10,  step: 0.5 },  // s the card shows on dishes that hide it

  // Scoring and the kitchen economy
  star_1:         { value: 0.6,  min: 0.3,  max: 0.9, step: 0.01 }, // dish quality for each star
  star_2:         { value: 0.75, min: 0.4,  max: 0.95, step: 0.01 },
  star_3:         { value: 0.9,  min: 0.5,  max: 1,   step: 0.01 },
  coins_per_dish: { value: 40,   min: 0,    max: 200, step: 5 },    // coins at full quality
  daily_mult:     { value: 2,    min: 1,    max: 5,   step: 0.5 },  // the daily special's coin multiplier
  streak_bonus:   { value: 15,   min: 0,    max: 100, step: 5 },    // extra coins per streak day (up to seven)
  step_pause:     { value: 0.9,  min: 0.2,  max: 3,   step: 0.1 },  // s the step's verdict shows before the next
};
