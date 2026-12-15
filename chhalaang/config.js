// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is running and leaping through an Indian village, bopping monkeys and gliding on a kite, fun across eight short levels?
// Date: 2026-12-15
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// Distances are world units: one tile is 48 units, Chhotu is about 62 tall.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Chhotu's feel ----
  walk_speed:   { value: 250, min: 120, max: 450, step: 5 },   // top speed walking (units/s)
  run_speed:    { value: 380, min: 200, max: 600, step: 5 },   // top speed holding Shift (units/s)
  accel:        { value: 1900, min: 400, max: 5000, step: 50 }, // ground acceleration (units/s²)
  air_accel:    { value: 1300, min: 300, max: 4000, step: 50 }, // steering in the air (units/s²)
  friction:     { value: 2300, min: 400, max: 6000, step: 50 }, // slowing with no input (units/s²)
  gravity:      { value: 2600, min: 1200, max: 5000, step: 50 }, // (units/s²)
  jump_speed:   { value: 1000, min: 600, max: 1500, step: 10 }, // take-off speed: about 4 tiles high
  run_jump_bonus: { value: 90, min: 0, max: 300, step: 5 },    // extra take-off speed at full run
  jump_cut:     { value: 0.45, min: 0.1, max: 1, step: 0.05 },  // letting go of jump early keeps this much upward speed
  max_fall:     { value: 1050, min: 400, max: 1800, step: 10 }, // (units/s)
  coyote_time:  { value: 0.1, min: 0, max: 0.3, step: 0.01 },   // seconds after leaving a ledge you can still jump
  jump_buffer:  { value: 0.12, min: 0, max: 0.3, step: 0.01 },  // seconds a jump pressed early is remembered
  stomp_bounce: { value: 620, min: 200, max: 1200, step: 10 },  // bounce off a bopped head
  stomp_bounce_held: { value: 920, min: 300, max: 1500, step: 10 }, // ...holding jump
  glide_fall:   { value: 150, min: 40, max: 500, step: 10 },    // the kite's slowest fall (units/s)
  pebble_speed: { value: 720, min: 300, max: 1400, step: 10 },  // the gulel's pebble
  pebble_gap:   { value: 0.32, min: 0.1, max: 1, step: 0.02 },  // seconds between shots
  hearts:       { value: 3, min: 1, max: 6, step: 1 },          // hits before a life is lost
  lives:        { value: 3, min: 1, max: 9, step: 1 },          // lives per level; none left means retry the level
  hurt_time:    { value: 1.4, min: 0.3, max: 3, step: 0.1 },    // seconds of safety after a hit
  camera_lead:  { value: 110, min: 0, max: 300, step: 10 },     // the camera looks this far ahead

  // ---- The village's creatures ----
  monkey_speed: { value: 80, min: 20, max: 200, step: 5 },
  crow_speed:   { value: 95, min: 20, max: 250, step: 5 },
  crow_swoop:   { value: 60, min: 0, max: 160, step: 5 },       // how far a crow dips up and down
  goat_speed:   { value: 50, min: 10, max: 150, step: 5 },      // ambling
  goat_charge:  { value: 430, min: 150, max: 800, step: 10 },   // charging
  goat_sight:   { value: 330, min: 100, max: 700, step: 10 },   // how far ahead a goat spots Chhotu
  goat_warn:    { value: 0.55, min: 0.1, max: 1.5, step: 0.05 }, // seconds of pawing the ground before a charge
  crab_speed:   { value: 60, min: 10, max: 200, step: 5 },
  crab_cycle:   { value: 2.6, min: 1, max: 6, step: 0.1 },      // seconds per claw cycle
  crab_snap:    { value: 0.42, min: 0.1, max: 0.9, step: 0.02 }, // share of the cycle its claws are up (bopping it then hurts)
  fruit_trigger: { value: 70, min: 10, max: 200, step: 5 },     // a coconut drops when Chhotu is this close below
  mover_speed:  { value: 90, min: 20, max: 250, step: 5 },      // boats and swings that carry you

  // ---- The levels ----
  pieces_base:  { value: 16, min: 6, max: 40, step: 1 },        // pieces of course in the first level
  pieces_per_level: { value: 3, min: 0, max: 8, step: 1 },      // ...more in each level after
  gap_base:     { value: 2, min: 1, max: 5, step: 1 },          // widest pit (tiles) in the first level
  gap_growth:   { value: 0.45, min: 0, max: 1, step: 0.05 },    // widest pit grows this much per level (max 5)
  enemy_base:   { value: 0.35, min: 0, max: 1, step: 0.05 },    // chance a piece has a creature on it in level 1
  enemy_growth: { value: 0.06, min: 0, max: 0.2, step: 0.01 },  // ...more per level
  star_laddoos: { value: 0.75, min: 0.3, max: 1, step: 0.05 },  // share of laddoos for the second star

  // ---- The painted finish ----
  paper_grain:  { value: 0.24, min: 0, max: 0.5, step: 0.02 },  // the paper over every frame
};
