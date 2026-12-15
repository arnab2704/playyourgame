// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is a rooftop kite fight (pech), pulling and letting out string to cut rivals' kites, fun round after round without end?
// Date: 2026-12-15
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html). Distances are screen units: the short side of the screen is 720.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Your patang ----
  turn_rate:    { value: 2.6, min: 0.5, max: 6, step: 0.1 },     // how fast Left/Right turn the kite's nose (radians/s)
  wobble:       { value: 0.9, min: 0, max: 3, step: 0.05 },      // how much the nose swings by itself when not steered
  pull_speed:   { value: 330, min: 120, max: 700, step: 10 },    // speed the kite darts along its nose while you pull (units/s)
  pull_grip:    { value: 6, min: 1, max: 20, step: 0.5 },        // how quickly a pull takes hold
  pay_out:      { value: 190, min: 40, max: 500, step: 5 },      // string let out per second while letting go (dheel)
  drift:        { value: 0.8, min: 0, max: 2, step: 0.05 },      // share of the wind the kite drifts with in dheel
  sink:         { value: 45, min: 0, max: 200, step: 5 },        // how fast a kite in dheel sinks (units/s)
  line_min:     { value: 130, min: 60, max: 400, step: 10 },     // shortest string: pulling stops here
  line_max:     { value: 1150, min: 500, max: 2500, step: 25 },  // the whole firki: letting out stops here
  kites:        { value: 3, min: 1, max: 9, step: 1 },           // kites per round; losing them all means retry
  relaunch:     { value: 1.6, min: 0.3, max: 4, step: 0.1 },     // seconds before a fresh kite goes up
  grace:        { value: 1.5, min: 0, max: 4, step: 0.1 },       // seconds a fresh kite can't be cut

  // ---- The pech (crossed strings) ----
  cut_rate:     { value: 1.1, min: 0.2, max: 3, step: 0.05 },   // how fast the cutting meter moves
  momentum_time: { value: 0.7, min: 0.1, max: 2, step: 0.05 },   // seconds of moving the string one way to reach full cutting power
  switch_keep:  { value: 0.3, min: 0, max: 1, step: 0.05 },      // share of cutting power kept when you switch between pull and dheel
  height_bonus: { value: 1.3, min: 1, max: 2, step: 0.05 },      // the kite above cuts this much harder (and the one below this much softer)
  pech_hold:    { value: 34, min: 5, max: 100, step: 1 },        // strings closer than this stay locked in the pech
  loot_radius:  { value: 38, min: 10, max: 100, step: 2 },       // touch a falling cut kite this close to loot it

  // ---- Rounds that never end ----
  rivals_base:  { value: 1, min: 1, max: 5, step: 1 },           // rival kites in the sky at once in round 1
  rivals_growth: { value: 0.3, min: 0, max: 1, step: 0.05 },     // ...more per round (5 at most)
  cuts_base:    { value: 2, min: 1, max: 10, step: 1 },          // kites to cut to win round 1
  cuts_growth:  { value: 0.5, min: 0, max: 2, step: 0.05 },      // ...more per round (12 at most)
  rival_str:    { value: 0.42, min: 0.1, max: 2, step: 0.05 },    // a rival's cutting power in round 1
  rival_str_growth: { value: 0.04, min: 0, max: 0.3, step: 0.005 }, // ...more per round (1.15 at most)
  rival_aggro:  { value: 0.3, min: 0, max: 1, step: 0.05 },      // how often a rival hunts your string in round 1
  rival_aggro_growth: { value: 0.07, min: 0, max: 0.3, step: 0.01 },
  rival_speed:  { value: 90, min: 30, max: 300, step: 5 },       // rival kite speed in round 1 (units/s)
  rival_speed_growth: { value: 8, min: 0, max: 30, step: 1 },
  wind_base:    { value: 55, min: 0, max: 200, step: 5 },        // wind in round 1 (units/s)
  wind_growth:  { value: 5, min: 0, max: 20, step: 1 },          // ...more per round (140 at most)
  gust_base:    { value: 0.15, min: 0, max: 1, step: 0.05 },     // how much the wind swells and drops in round 1
  gust_growth:  { value: 0.03, min: 0, max: 0.2, step: 0.01 },
  pigeons_from: { value: 3, min: 1, max: 20, step: 1 },          // first round with pigeon flocks
  pigeon_every: { value: 18, min: 3, max: 40, step: 1 },         // seconds between flocks
  tumble_time:  { value: 0.8, min: 0.2, max: 2, step: 0.05 },    // seconds your kite spins after brushing a pigeon

  // ---- The painted finish ----
  paper_grain:  { value: 0.24, min: 0, max: 0.5, step: 0.02 },
};
