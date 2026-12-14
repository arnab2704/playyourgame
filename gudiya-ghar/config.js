// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is decorating a dollhouse room for each festival, judged by visitors, satisfying enough to come back daily for new decorations and the daily theme?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // The room's perspective
  far_scale:     { value: 0.72, min: 0.4, max: 1,   step: 0.02 }, // size of an item at the back of the floor
  near_scale:    { value: 1.08, min: 0.8, max: 1.6, step: 0.02 }, // size of an item at the front
  snap_radius:   { value: 60,   min: 10,  max: 150, step: 5 },    // px: a small item dropped this near a table's top sits on it
  drag_lift:     { value: 14,   min: 0,   max: 40,  step: 1 },    // px an item lifts while dragged

  // Judging (weights share 1)
  w_needs:       { value: 0.5,  min: 0,   max: 1,   step: 0.05 }, // share of the score from the order's needs
  w_colour:      { value: 0.2,  min: 0,   max: 1,   step: 0.05 }, // share from items in the order's colours
  w_balance:     { value: 0.15, min: 0,   max: 1,   step: 0.05 }, // share from left-right balance and no overlaps
  w_fill:        { value: 0.15, min: 0,   max: 1,   step: 0.05 }, // share from the room being neither bare nor cluttered
  overlap_free:  { value: 0.25, min: 0,   max: 1,   step: 0.05 }, // share of two items' footprints that may overlap before it counts as a pile-up
  balance_slack: { value: 0.18, min: 0,   max: 0.6, step: 0.02 }, // left-right weight difference (share) that still counts as balanced
  partial_credit:{ value: 0.7,  min: 0,   max: 1,   step: 0.05 }, // a need only part met counts this much times the share met (3 of 5 diyas: 0.7 x 0.6)

  // Stars and coins
  star_1:        { value: 0.6,  min: 0,   max: 1,   step: 0.05 },
  star_2:        { value: 0.75, min: 0,   max: 1,   step: 0.05 },
  star_3:        { value: 0.9,  min: 0,   max: 1,   step: 0.05 },
  coins_per_room:{ value: 50,   min: 0,   max: 300, step: 5 },    // coins at a full score
  daily_mult:    { value: 2,    min: 1,   max: 5,   step: 0.5 },  // the daily theme's coin multiplier
  daily_colour:  { value: 0.1,  min: 0,   max: 0.5, step: 0.02 }, // score bonus share for using the colour of the day
  streak_bonus:  { value: 15,   min: 0,   max: 100, step: 5 },    // extra coins per streak day (up to seven)
  visit_time:    { value: 3.2,  min: 1,   max: 8,   step: 0.2 },  // s the visitor walks in and looks round before the verdict
};
