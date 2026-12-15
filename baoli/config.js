// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is careful ledge-climbing, trap-dodging and parry-timed sword duels, climbing up out of a stepwell fort, tense and fun for a twenty-minute session?
// Date: 2026-12-15
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// Distances are world units: a cell is 64 wide and a storey 128 tall; Veera is about 96 tall.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Veera's moves ----
  run_speed:    { value: 230, min: 100, max: 400, step: 5 },  // (units/s)
  step_speed:   { value: 85, min: 30, max: 200, step: 5 },    // a careful step with Shift: stops at an edge
  run_accel:    { value: 1400, min: 300, max: 4000, step: 50 },
  gravity:      { value: 1900, min: 800, max: 4000, step: 50 },
  jump_up_speed: { value: 430, min: 200, max: 800, step: 10 }, // straight up, to reach the ledge above
  run_jump_vx:  { value: 300, min: 150, max: 500, step: 5 },  // a running jump: about two cells across
  run_jump_vy:  { value: 470, min: 200, max: 800, step: 10 },
  stand_jump_vx: { value: 175, min: 80, max: 400, step: 5 },  // a standing jump: about one cell
  stand_jump_vy: { value: 420, min: 200, max: 800, step: 10 },
  grab_reach:   { value: 34, min: 10, max: 80, step: 2 },     // how far from a ledge the hands still catch it
  climb_time:   { value: 0.55, min: 0.2, max: 1.5, step: 0.05 }, // seconds to pull up onto a ledge
  climb_down_time: { value: 0.35, min: 0.1, max: 1, step: 0.05 },
  rope_speed:   { value: 120, min: 40, max: 300, step: 5 },
  safe_drop:    { value: 1.45, min: 1, max: 3, step: 0.05 },  // storeys of drop with no harm
  deadly_drop:  { value: 2.55, min: 1.5, max: 5, step: 0.05 }, // storeys of drop that kill; between the two costs a flame
  health:       { value: 3, min: 1, max: 6, step: 1 },        // diya flames at the start of a level
  max_health:   { value: 6, min: 3, max: 10, step: 1 },

  // ---- The duel ----
  engage_range: { value: 250, min: 100, max: 500, step: 10 }, // a guard this close on your floor draws your talwar
  duel_speed:   { value: 120, min: 40, max: 300, step: 5 },   // stepping in and out with the sword drawn
  strike_windup: { value: 0.16, min: 0.05, max: 0.5, step: 0.01 },
  strike_recover: { value: 0.26, min: 0.05, max: 0.8, step: 0.01 },
  strike_reach: { value: 98, min: 50, max: 180, step: 2 },
  parry_window: { value: 0.3, min: 0.08, max: 0.8, step: 0.02 }, // a parry this soon before the blow lands turns it
  riposte_time: { value: 0.75, min: 0.2, max: 2, step: 0.05 },  // a parried guard is open this long
  knockback:    { value: 260, min: 50, max: 600, step: 10 },
  guard_sight:  { value: 400, min: 150, max: 900, step: 10 },
  guard_speed:  { value: 95, min: 30, max: 250, step: 5 },
  sipahi_hp: { value: 3, min: 1, max: 8, step: 1 }, sipahi_windup: { value: 0.5, min: 0.15, max: 1.5, step: 0.05 }, sipahi_block: { value: 0.45, min: 0, max: 0.95, step: 0.05 }, sipahi_gap: { value: 1.2, min: 0.3, max: 3, step: 0.1 },
  chor_hp: { value: 2, min: 1, max: 8, step: 1 }, chor_windup: { value: 0.32, min: 0.1, max: 1.5, step: 0.02 }, chor_block: { value: 0.25, min: 0, max: 0.95, step: 0.05 }, chor_gap: { value: 0.8, min: 0.2, max: 3, step: 0.1 },
  pahalwan_hp: { value: 5, min: 1, max: 12, step: 1 }, pahalwan_windup: { value: 0.78, min: 0.2, max: 2, step: 0.05 }, pahalwan_block: { value: 0.12, min: 0, max: 0.95, step: 0.05 }, pahalwan_gap: { value: 1.6, min: 0.3, max: 4, step: 0.1 },
  senapati_hp: { value: 7, min: 1, max: 15, step: 1 }, senapati_windup: { value: 0.42, min: 0.15, max: 1.5, step: 0.02 }, senapati_block: { value: 0.6, min: 0, max: 0.95, step: 0.05 }, senapati_gap: { value: 0.9, min: 0.2, max: 3, step: 0.1 },

  // ---- The baoli's traps ----
  spear_cycle:  { value: 2.2, min: 0.8, max: 5, step: 0.1 },  // seconds per rise and fall of the floor spears
  spear_up:     { value: 0.8, min: 0.2, max: 2, step: 0.05 },  // ...of which they are up
  blade_period: { value: 2.0, min: 0.8, max: 5, step: 0.1 },  // seconds per full swing of a pendulum blade
  loose_delay:  { value: 0.55, min: 0.1, max: 2, step: 0.05 }, // seconds a cracked slab shakes before it drops
  gate_time:    { value: 7, min: 2, max: 20, step: 0.5 },     // seconds a lever holds a jaali gate open
  dart_every:   { value: 1.8, min: 0.5, max: 5, step: 0.1 },  // seconds between darts from a makara spout
  dart_speed:   { value: 430, min: 150, max: 900, step: 10 },

  // ---- The painted finish ----
  paper_grain:  { value: 0.2, min: 0, max: 0.5, step: 0.02 },
  darkness:     { value: 0.74, min: 0, max: 0.9, step: 0.02 }, // how dark the deep of the well is, away from light
};
