// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a short dusk window you can see coming make waiting, timing and casting feel like a real decision?
// Date: 2026-12-10
window.CONFIG = {
  seed: 1,
  // Time
  hour_seconds:      { value: 15,   min: 4,    max: 40,  step: 1 },    // real seconds per in-game hour
  fast_forward:      { value: 6,    min: 2,    max: 15,  step: 1 },    // time multiplier while F is held
  days:              { value: 5,    min: 1,    max: 7,   step: 1 },
  dusk_start:        { value: 19.5, min: 18,   max: 21,  step: 0.25 }, // hour
  dusk_length:       { value: 1.5,    min: 0.25, max: 3,   step: 0.25 }, // hours
  // Bites
  bite_rate_day:     { value: 0.22, min: 0.02, max: 1,   step: 0.01 }, // chance per second
  bite_rate_dusk:    { value: 0.50, min: 0.02, max: 1,   step: 0.01 },
  bite_rate_night:   { value: 0.16, min: 0.02, max: 1,   step: 0.01 },
  rare_chance:       { value: 0.7,  min: 0,    max: 1,   step: 0.05 }, // share of dusk bites (open water / drop-off) that are rare
  pike_share:        { value: 0.5,  min: 0,    max: 1,   step: 0.05 }, // share of rare drop-off bites that are Ember Pike
  hook_window:       { value: 0.55, min: 0.2,  max: 1.5, step: 0.05 }, // seconds the dip lasts, common fish
  rare_hook_window:  { value: 0.38, min: 0.15, max: 1.5, step: 0.01 }, // seconds the dip lasts, rare fish
  // Casting
  charge_time:       { value: 1.1,  min: 0.4,  max: 3,   step: 0.1 },  // seconds for one sweep of the power meter
  // Fight
  spool:             { value: 0.45, min: 0.1,  max: 1.5, step: 0.05 }, // spare line on the reel when you hook a fish
  reel_speed:        { value: 0.22, min: 0.04, max: 0.5, step: 0.01 }, // share of the lake per second
  tension_rise:      { value: 0.55, min: 0.1,  max: 2,   step: 0.05 },
  tension_fall:      { value: 0.75, min: 0.1,  max: 2,   step: 0.05 },
  line_out_speed:    { value: 0.10, min: 0.02, max: 0.4, step: 0.01 }, // how fast a fish takes line when you let go
  surge_rate:        { value: 0.5,  min: 0,    max: 2,   step: 0.05 }, // surges per second
  fatigue_rate:      { value: 0.18, min: 0.02, max: 0.5, step: 0.01 }, // stamina lost per second under tension
  str_reedfin:       { value: 0.35, min: 0.1,  max: 1.5, step: 0.05 },
  str_perch:         { value: 0.5,  min: 0.1,  max: 1.5, step: 0.05 },
  str_mudcat:        { value: 0.65, min: 0.1,  max: 1.5, step: 0.05 },
  str_duskfin:       { value: 0.8,  min: 0.1,  max: 1.5, step: 0.05 },
  str_pike:          { value: 1.0,  min: 0.1,  max: 1.5, step: 0.05 },
  volume:            { value: 0.5,  min: 0,    max: 1,   step: 0.05 },
  // Rewards
  golden_chance:     { value: 0.025, min: 0,   max: 0.5, step: 0.005 }, // chance a hooked fish is a golden variant
  golden_points:     { value: 3,    min: 1,    max: 10,  step: 0.5 },  // points multiplier for a golden fish
  trophy_share:      { value: 0.15, min: 0.05, max: 0.5, step: 0.05 }, // top share of a species' weight range that counts as a trophy
  streak_bonus:      { value: 0.1,  min: 0,    max: 0.5, step: 0.05 }, // extra points multiplier per fish already in the streak
  streak_max:        { value: 2,    min: 1,    max: 4,   step: 0.1 },  // cap on the streak multiplier
  perfect_share:     { value: 0.35, min: 0.1,  max: 1,   step: 0.05 }, // early share of the dip window that counts as a perfect strike
  perfect_stamina:   { value: 0.7,  min: 0.3,  max: 1,   step: 0.05 }, // fish stamina at the start of a fight after a perfect strike
  // Visuals
  reflection:        { value: 0.5,  min: 0,    max: 1,   step: 0.05 }, // strength of the sky mirrored in the lake
  reflection_wobble: { value: 3,    min: 0,    max: 10,  step: 0.5 },  // px the reflection ripples sideways
  clouds:            { value: 8,    min: 0,    max: 14,  step: 1 },    // number of clouds
  cloud_speed:       { value: 5,    min: 0,    max: 30,  step: 1 },    // px per second
  leap_time:         { value: 1.1,  min: 0.4,  max: 3,   step: 0.1 },  // seconds the landed fish spends in the air
  leap_slowmo:       { value: 0.3,  min: 0.1,  max: 1,   step: 0.05 }, // speed at the top of the leap (1 = no slow motion)
  particles:         { value: 1,    min: 0,    max: 2,   step: 0.1 },  // splash and sparkle amount
};
