// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a chess journey against eight opponents who play at your level, on a carved Indian board with threats shown, keep a new player coming back for the next game?
// Date: 2026-12-22
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name>; the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume:        { value: 0.5,  min: 0,    max: 1,    step: 0.05 },

  // pace
  ai_pause:      { value: 0.55, min: 0,    max: 3,    step: 0.05 },  // seconds the opponent "thinks" before moving
  slide_time:    { value: 0.2,  min: 0.05, max: 0.6,  step: 0.01 },  // seconds a piece takes to slide to its square
  tip_time:      { value: 0.7,  min: 0.2,  max: 2,    step: 0.05 },  // seconds the mated Raja takes to tip over
  results_delay: { value: 1.3,  min: 0.3,  max: 4,    step: 0.1 },   // seconds from the last move to the results card

  // stars: a win is one; a second for no take-backs; a third for a win within this many of your moves
  star_moves:    { value: 40,   min: 10,   max: 120,  step: 1 },

  // the eight opponents. depth: moves looked ahead; nodes: positions it may look at per move;
  // temp: centipawns of noise in its choice (higher slips more); blunder: chance a move is a loose one
  o1_depth: { value: 1, min: 1, max: 6, step: 1 }, o1_nodes: { value: 3000,   min: 500, max: 600000, step: 500 }, o1_temp: { value: 140, min: 0, max: 400, step: 5 }, o1_blunder: { value: 0.28, min: 0, max: 1, step: 0.01 },
  o2_depth: { value: 1, min: 1, max: 6, step: 1 }, o2_nodes: { value: 8000,   min: 500, max: 600000, step: 500 }, o2_temp: { value: 90,  min: 0, max: 400, step: 5 }, o2_blunder: { value: 0.14, min: 0, max: 1, step: 0.01 },
  o3_depth: { value: 2, min: 1, max: 6, step: 1 }, o3_nodes: { value: 20000,  min: 500, max: 600000, step: 500 }, o3_temp: { value: 50,  min: 0, max: 400, step: 5 }, o3_blunder: { value: 0.08, min: 0, max: 1, step: 0.01 },
  o4_depth: { value: 2, min: 1, max: 6, step: 1 }, o4_nodes: { value: 40000,  min: 500, max: 600000, step: 500 }, o4_temp: { value: 25,  min: 0, max: 400, step: 5 }, o4_blunder: { value: 0.03, min: 0, max: 1, step: 0.01 },
  o5_depth: { value: 3, min: 1, max: 6, step: 1 }, o5_nodes: { value: 80000,  min: 500, max: 600000, step: 500 }, o5_temp: { value: 16,  min: 0, max: 400, step: 5 }, o5_blunder: { value: 0.02, min: 0, max: 1, step: 0.01 },
  o6_depth: { value: 3, min: 1, max: 6, step: 1 }, o6_nodes: { value: 120000, min: 500, max: 600000, step: 500 }, o6_temp: { value: 12,  min: 0, max: 400, step: 5 }, o6_blunder: { value: 0.01, min: 0, max: 1, step: 0.01 },
  o7_depth: { value: 4, min: 1, max: 6, step: 1 }, o7_nodes: { value: 200000, min: 500, max: 600000, step: 500 }, o7_temp: { value: 6,   min: 0, max: 400, step: 5 }, o7_blunder: { value: 0,    min: 0, max: 1, step: 0.01 },
  o8_depth: { value: 5, min: 1, max: 6, step: 1 }, o8_nodes: { value: 350000, min: 500, max: 600000, step: 500 }, o8_temp: { value: 0,   min: 0, max: 400, step: 5 }, o8_blunder: { value: 0,    min: 0, max: 1, step: 0.01 },
  opening_moves: { value: 8,    min: 0,    max: 30,   step: 1 },     // the opening, in moves each
  opening_calm:  { value: 0.35, min: 0,    max: 1,    step: 0.05 },  // noise and blunder chance are multiplied by this in the opening
  flank_pawn:    { value: 14,   min: 0,    max: 60,   step: 1 },     // centipawns the AI charges itself for an edge pawn pushed while most pieces are on
  quiesce_from:  { value: 2,    min: 1,    max: 9,    step: 1 },     // opponents from this number on see a capture through to its end
};
