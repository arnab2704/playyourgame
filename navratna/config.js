// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do jewellery orders with a move limit, on a board that refills, keep people saying one more level, level after level?
// Date: 2026-12-17
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this and the level number
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // the tray
  rows: { value: 8, min: 6, max: 9, step: 1 },              // cells
  cols: { value: 8, min: 6, max: 9, step: 1 },              // cells

  // timings and motion
  swap_time: { value: 0.15, min: 0.06, max: 0.4, step: 0.01 },   // seconds for two gems to trade places
  clear_time: { value: 0.24, min: 0.08, max: 0.6, step: 0.02 },  // seconds a matched gem takes to burst
  gravity: { value: 46, min: 10, max: 120, step: 1 },            // cells per second squared while falling
  fall_max: { value: 16, min: 4, max: 40, step: 1 },             // top falling speed, cells per second
  fly_time: { value: 0.55, min: 0.2, max: 1.5, step: 0.05 },     // seconds a collected gem takes to reach the necklace
  hint_delay: { value: 6, min: 2, max: 20, step: 0.5 },          // idle seconds before a move is shown
  hint_first: { value: 0.6, min: 0, max: 6, step: 0.1 },         // on level 1, idle seconds before the hand shows the first swap
  drag_start: { value: 0.3, min: 0.1, max: 0.8, step: 0.05 },    // a drag this many cells long is a swap

  // the levels: everything below grows with the level number
  moves_start: { value: 22, min: 10, max: 40, step: 1 },        // moves at level 1
  moves_least: { value: 15, min: 6, max: 30, step: 1 },          // moves never go below this
  moves_drop_every: { value: 7, min: 2, max: 20, step: 1 },      // one move fewer every this many levels
  rate: { value: 4.0, min: 2, max: 8, step: 0.1 },               // expected gems cleared per move (with cascades), for sizing orders
  fill_start: { value: 0.42, min: 0.1, max: 1.2, step: 0.01 },   // share of the expected gems the order asks for, at level 1
  fill_end: { value: 0.86, min: 0.3, max: 1.5, step: 0.01 },     // the share it settles at
  fill_ramp: { value: 45, min: 5, max: 200, step: 1 },           // levels to climb from fill_start to fill_end
  kinds_start: { value: 5, min: 4, max: 7, step: 1 },            // gem kinds on the tray at level 1
  kinds_6_from: { value: 9, min: 2, max: 100, step: 1 },         // level where a sixth kind joins
  kinds_7_from: { value: 40, min: 2, max: 200, step: 1 },        // level where a seventh kind joins
  locks_from: { value: 3, min: 2, max: 50, step: 1 },            // first level with locked gems
  stones_from: { value: 6, min: 2, max: 50, step: 1 },           // first level with stones
  shapes_from: { value: 11, min: 2, max: 80, step: 1 },          // first level with a shaped tray
  obstacle_ease: { value: 0.7, min: 0.3, max: 1, step: 0.05 },   // gem orders shrink by this when locks or stones are asked for too
  tarnish_from: { value: 8, min: 2, max: 60, step: 1 },          // first level with tarnish, which spreads after a move that polishes none
  tarnish_chance: { value: 0.45, min: 0, max: 1, step: 0.05 },   // share of later levels with tarnish
  tarnish_start: { value: 4, min: 1, max: 14, step: 1 },         // tarnished tiles at the start (more on later levels)
  heir_from: { value: 14, min: 2, max: 80, step: 1 },            // first level with gold bangles to bring to the bottom row
  heir_chance: { value: 0.4, min: 0, max: 1, step: 0.05 },       // share of later levels with bangles
  heir_count: { value: 2, min: 1, max: 4, step: 1 },             // bangles a level (one more from 15 levels after heir_from)
  new_obstacle_moves: { value: 3, min: 0, max: 10, step: 1 },    // extra moves on a level with tarnish or bangles
  finale_step: { value: 0.16, min: 0, max: 0.6, step: 0.02 },    // bonus round: seconds between spare moves turning into set pieces (0 turns it off)
  hard_every: { value: 5, min: 0, max: 20, step: 1 },            // every this many levels is a hard order (0: never)
  hard_mult: { value: 1.22, min: 1, max: 2, step: 0.02 },        // a hard order asks this much more
  ease_mult: { value: 0.85, min: 0.5, max: 1, step: 0.01 },      // the level after a hard one asks this much
  star2: { value: 0.18, min: 0, max: 0.8, step: 0.01 },          // share of moves left for a second star
  star3: { value: 0.36, min: 0, max: 0.9, step: 0.01 },          // share of moves left for a third star

  // scoring
  score_gem: { value: 30, min: 0, max: 200, step: 5 },           // points per gem cleared
  score_piece: { value: 150, min: 0, max: 1000, step: 10 },      // points for each set piece fired
  score_move_left: { value: 200, min: 0, max: 2000, step: 50 },  // points for each spare move in the bonus round
};
