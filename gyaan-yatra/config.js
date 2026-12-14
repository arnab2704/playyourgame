// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a timed quiz across Ramayana, Mahabharata, devi-devta, festivals, Indian history and general knowledge, with a fact after every answer and a collection of facts to complete, make players come back daily to learn more?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // A round
  questions_per_level: { value: 8, min: 3, max: 10, step: 1 },   // asked from the level's pool of 10
  time_per_q:   { value: 20, min: 5, max: 60, step: 1 },         // seconds the agarbatti burns
  pass_correct: { value: 5, min: 1, max: 10, step: 1 },          // right answers for 1 star (opens the next level)
  star2_correct: { value: 7, min: 1, max: 10, step: 1 },         // right answers for 2 stars
  star3_correct: { value: 8, min: 1, max: 10, step: 1 },         // right answers for 3 stars

  // Points
  base_points:  { value: 100, min: 0, max: 500, step: 10 },      // per right answer
  time_points:  { value: 5, min: 0, max: 20, step: 1 },          // per second left
  combo_step:   { value: 0.1, min: 0, max: 0.5, step: 0.05 },    // extra multiplier per answer in a row
  combo_cap:    { value: 0.5, min: 0, max: 2, step: 0.1 },       // most extra multiplier

  // Lifelines
  extra_time:   { value: 10, min: 0, max: 30, step: 1 },         // seconds the "+Samay" lifeline adds
  lifeline_price: { value: 40, min: 0, max: 200, step: 5 },      // coins for one more lifeline
  start_lifelines: { value: 3, min: 0, max: 10, step: 1 },       // of each kind, for a new player

  // Rewards and the daily
  coins_per_correct: { value: 5, min: 0, max: 50, step: 1 },
  coins_per_star: { value: 10, min: 0, max: 100, step: 5 },
  daily_count:  { value: 5, min: 1, max: 10, step: 1 },          // questions in Aaj ka Gyaan
  daily_mult:   { value: 2, min: 1, max: 5, step: 0.5 },         // coins on the daily
  streak_bonus: { value: 10, min: 0, max: 50, step: 5 },         // coins per streak day, up to 7

  // Feel
  reveal_pause: { value: 0.5, min: 0, max: 2, step: 0.1 },       // seconds before the fact and Aage show
  auto_next:    { value: 0, min: 0, max: 10, step: 0.5 },        // seconds before moving on by itself; 0 waits for a tap
};
