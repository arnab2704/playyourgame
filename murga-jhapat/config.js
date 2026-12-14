// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is hopping on one leg and shoulder-shoving a rival out of a chalk circle fun on a phone, and do eight desi opponents keep people climbing the levels?
// Date: 2026-12-13
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // Hopping (metres, seconds)
  hop_interval:   { value: 0.24, min: 0.1,  max: 0.6, step: 0.01 }, // time between hops while a direction is held
  hop_impulse:    { value: 2.5,  min: 0.5,  max: 6,   step: 0.1 },  // m/s added by each hop
  friction:       { value: 5,    min: 0.5,  max: 15,  step: 0.25 }, // how fast sliding stops (per second)
  max_speed:      { value: 3.4,  min: 1,    max: 8,   step: 0.1 },  // m/s from hopping alone; shoves can go past it
  hop_cost:       { value: 1.2,  min: 0,    max: 10,  step: 0.1 },  // balance per hop
  hop_lift:       { value: 1.15, min: 0.3,  max: 3,   step: 0.05 }, // m/s straight up off the standing foot: a real hop leaves the ground
  air_drag:       { value: 0.6,  min: 0,    max: 5,   step: 0.1 },  // how fast a kid slows in the air (the ground does the real stopping)
  body_bounce:    { value: 0.05,  min: 0,    max: 1,   step: 0.05 }, // how much two kids rebound when they bump chests
  sway_stiff:     { value: 55,   min: 10,   max: 200, step: 1 },    // how hard a full-balance kid pulls back upright (less when tired)
  stumble_push:   { value: 0.8,  min: 0,    max: 3,   step: 0.05 }, // m/s of each stumbling hop after a big shove
  stumble_share:  { value: 0.85, min: 0.4,  max: 1,   step: 0.05 }, // share of a shove's knockback that is a slide; the rest comes out as stumbling hops

  // Shove and brace
  shove_windup:   { value: 0.15, min: 0.02, max: 0.5, step: 0.01 }, // s of lean-back before the lunge: the tell
  shove_time:     { value: 0.16, min: 0.05, max: 0.5, step: 0.01 }, // s of lunge
  shove_lunge:    { value: 5,    min: 1,    max: 10,  step: 0.25 }, // m/s of the lunge
  shove_cooldown: { value: 0.6,  min: 0.1,  max: 2,   step: 0.05 },
  shove_reach:    { value: 0.4,  min: 0,    max: 1.5, step: 0.05 }, // m past touching that still lands
  shove_power:    { value: 6.6,  min: 1,    max: 15,  step: 0.2 },  // m/s of knockback at even weight
  shove_damage:   { value: 26,   min: 0,    max: 80,  step: 1 },    // balance taken by a clean shove
  counter_bonus:  { value: 1.35, min: 1,    max: 3,   step: 0.05 }, // a shove that lands during the other's wind-up
  miss_penalty:   { value: 14,   min: 0,    max: 50,  step: 1 },    // balance lost by a shove that hits nothing
  brace_cut:      { value: 0.35, min: 0,    max: 1,   step: 0.05 }, // share of knockback and balance damage taken while bracing
  brace_bounce:   { value: 0.55, min: 0,    max: 2,   step: 0.05 }, // a shove into a brace pushes the shover back this much
  brace_max:      { value: 1.4,  min: 0.2,  max: 4,   step: 0.1 },  // s a brace can be held
  brace_cooldown: { value: 0.6,  min: 0,    max: 3,   step: 0.05 },

  // Balance
  balance_regen:  { value: 20,   min: 0,    max: 80,  step: 1 },    // per second, once untouched for regen_delay
  regen_delay:    { value: 0.7,  min: 0,    max: 3,   step: 0.05 },
  edge_zone:      { value: 0.8,  min: 0.5,  max: 0.98, step: 0.01 }, // share of the circle's radius where the chalk line starts to tip you
  edge_drain:     { value: 8,    min: 0,    max: 40,  step: 1 },    // balance per second inside the edge zone

  // Computer kids
  ai_react_mult:  { value: 1,    min: 0.3,  max: 3,   step: 0.05 }, // multiplies every opponent's reaction time
  ai_power_mult:  { value: 1,    min: 0.5,  max: 1.5, step: 0.05 }, // multiplies every opponent's push

  // Match flow (seconds)
  round_intro:    { value: 1.7,  min: 0.5,  max: 4,   step: 0.1 },
  round_end:      { value: 1.8,  min: 0.5,  max: 4,   step: 0.1 },
  rounds_to_win:  { value: 2,    min: 1,    max: 5,   step: 1 },
};
