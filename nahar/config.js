// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does turning canal stones until water reaches every field, in levels that never run out and grow a little harder each time, hold a player for one more level?
// Date: 2026-12-22
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name>; the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every level is made from its number and this seed, so level 57 is the same for everyone
  volume:          { value: 0.5,  min: 0,    max: 1,    step: 0.05 },

  // the ramp: how the field grows with the level number
  grow_levels:     { value: 48,   min: 8,    max: 200,  step: 1 },    // levels it takes to reach the biggest field
  max_cols:        { value: 7,    min: 3,    max: 10,   step: 1 },    // the biggest field: columns
  max_rows:        { value: 9,    min: 3,    max: 12,   step: 1 },    // and rows
  region_levels:   { value: 8,    min: 2,    max: 30,   step: 1 },    // levels in each region before the next twist
  teach_levels:    { value: 3,    min: 0,    max: 10,   step: 1 },    // levels that point at the stone to turn
  teach_scramble:  { value: 2,    min: 1,    max: 10,   step: 1 },    // stones turned wrong on level 1; one more each teaching level
  scramble_start:  { value: 0.5,  min: 0.1,  max: 1,    step: 0.05 }, // share of stones turned at random on the first level after teaching
  scramble_levels: { value: 24,   min: 1,    max: 200,  step: 1 },    // levels after teaching until every stone is turned at random

  // the twists, as shares of the field's cells
  boulder_share:   { value: 0.12, min: 0,    max: 0.35, step: 0.01 }, // boulders, trees and haystacks where no channel runs
  fixed_share:     { value: 0.16, min: 0,    max: 0.5,  step: 0.01 }, // stones fixed in place (already right)
  fixed_late:      { value: 0.06, min: 0,    max: 0.5,  step: 0.01 }, // the share once the regions cycle: fewer helpful stones
  tied_pairs:      { value: 2,    min: 0,    max: 8,    step: 1 },    // pairs of stones tied to turn together, when that twist is on
  tee_bias:        { value: 0.35, min: 0,    max: 1,    step: 0.05 }, // how much the generator favours junctions over long runs (harder)
  tee_bias_late:   { value: 0.6,  min: 0,    max: 1,    step: 0.05 },

  // water
  flow_speed:      { value: 9,    min: 1,    max: 40,   step: 0.5 },  // channel tiles filled per second as water runs
  drain_speed:     { value: 5,    min: 1,    max: 40,   step: 0.5 },  // how fast a cut-off channel dries
  grow_time:       { value: 0.9,  min: 0.1,  max: 4,    step: 0.05 }, // seconds a watered field takes to sprout
  turn_time:       { value: 0.12, min: 0.02, max: 0.5,  step: 0.01 }, // seconds a stone takes to turn a quarter

  // stars: three at or under par, two within this share over par (plus a little), else one
  two_star_share:  { value: 0.5,  min: 0,    max: 3,    step: 0.05 },
  two_star_extra:  { value: 2,    min: 0,    max: 20,   step: 1 },
  solved_pause:    { value: 2.2,  min: 0.5,  max: 8,    step: 0.1 },  // seconds the solved field shows before the next level
};
