// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a ladder of Ludo levels against smarter computer players, plus local play with friends, keep people rolling for the next level?
// Date: 2026-12-13
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // Pace (seconds)
  roll_time:        { value: 0.95, min: 0.2, max: 2,   step: 0.05 }, // the thrown die bounces and settles in this long
  hop_time:         { value: 0.13, min: 0.04, max: 0.5, step: 0.01 }, // one square of a token's move
  bot_think:        { value: 0.5,  min: 0,   max: 2,   step: 0.05 }, // a bot waits this long before it rolls
  bot_pick:         { value: 0.4,  min: 0,   max: 2,   step: 0.05 }, // and this long before it moves
  auto_move_delay:  { value: 0.3,  min: 0,   max: 2,   step: 0.05 }, // a human's only legal move plays itself after this
  no_move_pause:    { value: 0.9,  min: 0.2, max: 3,   step: 0.1 },  // "no move" shows this long
  knock_time:       { value: 0.6,  min: 0.1, max: 2,   step: 0.05 }, // a captured token's flight back to its yard
  hop_height:       { value: 1.0,  min: 0,   max: 3,   step: 0.1 },  // how high a token hops, in token heights
  placement_jitter: { value: 2.5,  min: 0,   max: 8,   step: 0.5 },  // px a token sits off-centre, the way a hand puts it down
  lamp:             { value: 0.35, min: 0,   max: 1,   step: 0.05 }, // strength of the warm pool of lamplight over the table
  bots_only_speed:  { value: 2.5,  min: 1,   max: 6,   step: 0.5 },  // pace multiplier once no human is left to play

  // Computer players: how much each thing about a move is worth
  w_progress:       { value: 1,    min: 0,   max: 5,   step: 0.1 },  // per square moved, scaled by how far along
  w_exit:           { value: 7,    min: 0,   max: 20,  step: 0.5 },  // bring a token out of the yard
  w_capture:        { value: 14,   min: 0,   max: 40,  step: 0.5 },  // knock a rival home (plus their lost progress)
  w_home:           { value: 11,   min: 0,   max: 30,  step: 0.5 },  // reach the centre
  w_lane:           { value: 5,    min: 0,   max: 20,  step: 0.5 },  // step into your own home lane
  w_safe:           { value: 4,    min: 0,   max: 20,  step: 0.5 },  // land on a star or start square
  w_danger:         { value: 8,    min: 0,   max: 30,  step: 0.5 },  // per rival token that could hit the landing square
  w_escape:         { value: 5,    min: 0,   max: 30,  step: 0.5 },  // per rival token threatening where the token stands now
  easy_random:      { value: 0.6,  min: 0,   max: 1,   step: 0.05 }, // share of an easy bot's moves picked at random
  noise_normal:     { value: 4,    min: 0,   max: 20,  step: 0.5 },  // random spread added to each move's worth
  noise_hard:       { value: 1.5,  min: 0,   max: 20,  step: 0.5 },
  noise_expert:     { value: 0.3,  min: 0,   max: 20,  step: 0.1 },
  persona_strength: { value: 1.7,  min: 1,   max: 3,   step: 0.1 },  // how strongly a personality bends its favourite weight
};
