// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does urging on the gallop's beat, with stamina you win back by riding behind a rival, make a horse race feel like riding a horse rather than driving a car?
// Date: 2026-12-22
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name>; the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume:          { value: 0.5,  min: 0,    max: 1,    step: 0.05 },
  hoof_volume:     { value: 1,    min: 0,    max: 2,    step: 0.05 },  // your own horse's hooves: they are the beat
  crowd_volume:    { value: 0.7,  min: 0,    max: 2,    step: 0.05 },

  // the gallop: one stride is four hoof beats, ta-ka-ta-DUM; you urge on the DUM
  stride_base:     { value: 1.2,  min: 0.6,  max: 2.5,  step: 0.05 },  // strides per second at a standstill canter
  stride_per_ms:   { value: 0.058, min: 0,   max: 0.15, step: 0.002 }, // extra strides per second for each m/s of speed
  perfect_window:  { value: 0.06, min: 0.02, max: 0.2,  step: 0.005 }, // seconds either side of the beat for a perfect urge
  good_window:     { value: 0.12, min: 0.04, max: 0.3,  step: 0.005 }, // seconds either side for a good one; outside it breaks the stride
  help_widen:      { value: 1.45, min: 1,    max: 2.5,  step: 0.05 },  // rhythm help multiplies both windows by this
  beat_offset:     { value: 0.02, min: -0.15, max: 0.15, step: 0.005 }, // seconds: a tap this late still lands dead on the beat
  push_perfect:    { value: 0.24, min: 0,    max: 0.6,  step: 0.01 },  // effort added by a perfect urge (effort runs 0..1)
  push_good:       { value: 0.14, min: 0,    max: 0.6,  step: 0.01 },
  push_miss:       { value: -0.08, min: -0.5, max: 0.2, step: 0.01 },
  miss_slow:       { value: 0.04, min: 0,    max: 0.2,  step: 0.005 }, // share of speed lost when the stride breaks
  push_decay:      { value: 0.5,  min: 0.1,  max: 2,    step: 0.05 },  // how fast effort fades with no urging: the share lost each second, as a rate
  streak_bonus:    { value: 0.006, min: 0,   max: 0.03, step: 0.001 }, // top speed added per perfect in a row
  streak_max:      { value: 10,   min: 0,    max: 30,   step: 1 },

  // speed (metres per second; a racehorse flat out runs about 17 to 19)
  cruise_share:    { value: 0.72, min: 0.4,  max: 0.95, step: 0.01 },  // speed with no effort, share of the horse's top speed
  decel:           { value: 1.1,  min: 0.2,  max: 4,    step: 0.05 },  // m/s per second lost above the target speed
  tired_share:     { value: 0.66, min: 0.3,  max: 1,    step: 0.01 },  // top speed of a tired horse, share
  slope_drag:      { value: 7,    min: 0,    max: 20,   step: 0.5 },   // m/s per second for each unit of slope uphill (a gift downhill)

  // breath (stamina, 0..1)
  breath_drain:    { value: 0.032, min: 0,   max: 0.2,  step: 0.002 }, // per second at full effort
  drain_curve:     { value: 2,    min: 1,    max: 3,    step: 0.1 },   // breath used grows as effort to this power: a medium pace is cheap, flat out is dear
  urge_cost_perfect: { value: 0.003, min: 0, max: 0.05, step: 0.001 },
  urge_cost_good:  { value: 0.006, min: 0,   max: 0.05, step: 0.001 },
  urge_cost_miss:  { value: 0.018, min: 0,   max: 0.08, step: 0.001 },
  breath_recover:  { value: 0.055, min: 0,   max: 0.2,  step: 0.002 }, // per second with no effort
  ease_effort:     { value: 0.3,  min: 0.05, max: 0.8,  step: 0.01 },  // below this effort, breath comes back
  draft_recover:   { value: 0.035, min: 0,   max: 0.2,  step: 0.002 }, // extra per second riding close behind a horse
  draft_saving:    { value: 0.4,  min: 0,    max: 0.9,  step: 0.05 },  // share of the effort's breath saved behind a horse
  draft_near:      { value: 0.8,  min: 0,    max: 3,    step: 0.1 },   // metres: the closest gap that counts as riding behind (nose to tail)
  draft_far:       { value: 4.5,  min: 1,    max: 10,   step: 0.1 },   // metres: the farthest
  tired_until:     { value: 0.28, min: 0.05, max: 0.8,  step: 0.01 },  // a horse that ran out of breath is tired until it has this much back

  // lanes, boxing in and jumps
  horse_length:    { value: 2.5,  min: 1.5,  max: 4,    step: 0.1 },   // metres nose to tail: horses in a lane keep at least this apart
  lane_clear:      { value: 2.6,  min: 1,    max: 5,    step: 0.1 },   // metres of room needed beside you to change lane
  jump_height:     { value: 1.05, min: 0.3,  max: 2.5,  step: 0.05 },  // metres at the top of a jump
  jump_cost:       { value: 0.015, min: 0,   max: 0.1,  step: 0.005 }, // breath per jump
  knock_slow:      { value: 0.42, min: 0,    max: 0.9,  step: 0.02 },  // share of speed lost hitting a hurdle
  knock_breath:    { value: 0.07, min: 0,    max: 0.3,  step: 0.01 },
  mud_slow:        { value: 0.82, min: 0.4,  max: 1,    step: 0.01 },  // top speed share in mud, deep sand or rocks
  mud_drain:       { value: 0.02, min: 0,    max: 0.1,  step: 0.002 }, // extra breath per second there

  // the race
  final_stretch:   { value: 300,  min: 100,  max: 800,  step: 10 },    // metres from the post where the crowd rises
  gate_count:      { value: 3,    min: 1,    max: 5,    step: 1 },     // seconds of countdown in the gates
  catch_up:        { value: 0.035, min: 0,   max: 0.15, step: 0.005 }, // top speed added to a rival far behind you
  catch_up_gap:    { value: 28,   min: 5,    max: 100,  step: 1 },     // metres behind you where it starts
  place_to_pass:   { value: 3,    min: 1,    max: 6,    step: 1 },     // finish this place or better to open the next meet

  // adaptive rivals: a rating from -1 (gentle) to 1 (sharp), from your results
  rating_win_big:  { value: 0.25, min: 0,    max: 1,    step: 0.01 },  // won by more than win_big_gap
  win_big_gap:     { value: 12,   min: 1,    max: 60,   step: 1 },     // metres
  rating_win:      { value: 0.14, min: 0,    max: 1,    step: 0.01 },
  rating_second:   { value: 0.05, min: -0.5, max: 0.5,  step: 0.01 },
  rating_lose:     { value: -0.15, min: -1,  max: 0,    step: 0.01 },  // outside the places
  rating_lose_again: { value: -0.1, min: -1, max: 0,    step: 0.01 },  // extra after a second loss in a row
  rating_skill:    { value: 0.28, min: 0,    max: 0.6,  step: 0.01 },  // rival skill added per point of rating
  rating_speed:    { value: 0.025, min: 0,   max: 0.1,  step: 0.001 }, // rival top speed share added per point of rating
  help_after_misses: { value: 3,  min: 1,    max: 10,   step: 1 },     // misses in a row that switch rhythm help on (Auto)
  help_off_after:  { value: 8,    min: 2,    max: 30,   step: 1 },     // good or perfect urges in a row that switch it off again (Auto)

  // how the rivals ride
  ai_effort_base:  { value: 0.5,  min: 0,    max: 1,    step: 0.01 },  // the most effort a rival of skill 0 can hold
  ai_effort_skill: { value: 0.5,  min: 0,    max: 1,    step: 0.01 },  // more effort a rival can hold per point of skill
  ai_stumble:      { value: 0.05, min: 0,    max: 0.3,  step: 0.005 }, // chance a rival of skill 0 breaks stride on a beat at full effort
  ai_think:        { value: 0.4,  min: 0.1,  max: 2,    step: 0.05 },  // seconds between a rival's looks for a better lane
  ai_jump_spread:  { value: 0.9,  min: 0,    max: 2,    step: 0.05 },  // how far off a rival of skill 0 times a jump
  ai_save:         { value: 0.12, min: 0,    max: 0.5,  step: 0.01 },  // spare breath a rival of skill 0 keeps over what the final stretch needs
  ai_misjudge:     { value: 0.3,  min: 0,    max: 1,    step: 0.02 },  // how much a rival of skill 0 overspends its pace
  jump_clear_lo:   { value: 0.15, min: 0,    max: 0.5,  step: 0.01 },  // a jump clears if the horse is past this share of its leap over the middle
  jump_clear_hi:   { value: 0.85, min: 0.5,  max: 1,    step: 0.01 },  // ... and not yet past this share
  finish_linger:   { value: 3.5,  min: 0.5,  max: 10,   step: 0.5 },   // seconds the view stays on the finish before the results

  // the view
  ppm_near:        { value: 58,   min: 30,   max: 90,   step: 1 },     // pixels per metre in the near lane, standing still
  ppm_fast:        { value: 47,   min: 25,   max: 90,   step: 1 },     // at full speed: the view pulls back
  lane_shrink:     { value: 0.1,  min: 0,    max: 0.2,  step: 0.005 }, // each lane further back is this much smaller
  anchor:          { value: 0.36, min: 0.2,  max: 0.6,  step: 0.01 },  // where your horse sits across the screen
  hill_scale:      { value: 0.55, min: 0,    max: 1.5,  step: 0.05 },  // how much the ground's rise shows
};
