// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does carrying a fragile lamp flame through a lane runner, where the flame is both your life and your light, make each run tense enough to chase across eight mythic lands?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // Running
  run_speed:      { value: 13,   min: 6,   max: 30,  step: 0.5 },  // m/s on the first level
  speed_per_land: { value: 0.9,  min: 0,   max: 3,   step: 0.1 },  // m/s added for each land further on
  speed_per_level:{ value: 0.45, min: 0,   max: 2,   step: 0.05 }, // m/s added for levels 2 and 3 of a land
  endless_ramp:   { value: 0.08, min: 0,   max: 0.5, step: 0.01 }, // m/s gained per second in endless mode
  max_speed:      { value: 24,   min: 10,  max: 40,  step: 0.5 },  // m/s cap
  lane_width:     { value: 2.3,  min: 1.5, max: 3.5, step: 0.1 },  // m between lane centres
  lane_time:      { value: 0.16, min: 0.05,max: 0.5, step: 0.01 }, // s to move one lane
  jump_speed:     { value: 8.2,  min: 4,   max: 14,  step: 0.1 },  // m/s straight up when a jump starts
  gravity:        { value: 25,   min: 10,  max: 50,  step: 0.5 },  // m/s²
  slide_time:     { value: 0.75, min: 0.3, max: 1.5, step: 0.05 }, // s a slide lasts
  stumble_slow:   { value: 0.55, min: 0.2, max: 1,   step: 0.05 }, // share of speed kept just after a stumble
  speed_recover:  { value: 1.6,  min: 0.3, max: 5,   step: 0.1 },  // how fast speed returns after a stumble (per second)
  invuln_time:    { value: 1.1,  min: 0.3, max: 3,   step: 0.1 },  // s you pass through things after a stumble

  // The flame: your life and your light
  flame_start:    { value: 0.85, min: 0.3, max: 1,   step: 0.05 }, // flame at the start of a run (1 = full)
  flame_drain:    { value: 0.011,min: 0,   max: 0.05,step: 0.001 },// flame lost per second just by running
  ghee_gain:      { value: 0.045,min: 0,   max: 0.2, step: 0.005 },// flame for one ghee drop
  hit_cost:       { value: 0.2,  min: 0,   max: 0.6, step: 0.01 }, // flame lost hitting something
  water_cost:     { value: 0.28, min: 0,   max: 0.6, step: 0.01 }, // flame lost to a wave
  fall_cost:      { value: 0.3,  min: 0,   max: 0.6, step: 0.01 }, // flame lost falling into a gap
  wind_drain:     { value: 0.07, min: 0,   max: 0.3, step: 0.005 },// flame lost per second in a gust (a slide shields most of it)
  wind_shield:    { value: 0.2,  min: 0,   max: 1,   step: 0.05 }, // share of wind drain that still gets through while sliding
  gate_cost:      { value: 0.07, min: 0,   max: 0.3, step: 0.01 }, // flame spent lighting a diya gate
  shield_time:    { value: 4,    min: 0,   max: 10,  step: 0.5 },  // s a lit gate shields you
  light_min:      { value: 9,    min: 3,   max: 30,  step: 0.5 },  // m the lamp lights at a dying flame
  light_max:      { value: 30,   min: 10,  max: 60,  step: 1 },    // m the lamp lights at a full flame
  view_min:       { value: 42,   min: 15,  max: 120, step: 1 },    // m you can see at a dying flame (fog)
  view_max:       { value: 135,  min: 50,  max: 250, step: 5 },    // m you can see at a full flame
  star2_flame:    { value: 0.6,  min: 0.2, max: 1,   step: 0.05 }, // flame left at the finish for a second star

  // Making the path
  react_time:     { value: 1.05, min: 0.5, max: 2,   step: 0.05 }, // s between rows of obstacles at the first level
  react_min:      { value: 0.72, min: 0.4, max: 1.5, step: 0.02 }, // s between rows at the hardest
  ghee_every:     { value: 2.6,  min: 1.5, max: 6,   step: 0.1 },  // m between drops in a line of ghee
  gate_every:     { value: 190,  min: 60,  max: 600, step: 10 },   // m between diya gates
  gate_window:    { value: 45,   min: 10,  max: 90,  step: 1 },    // m ahead of a gate you can light it
  fork_every:     { value: 320,  min: 120, max: 900, step: 10 },   // m between forks (from the second land)
  fork_length:    { value: 70,   min: 30,  max: 150, step: 5 },    // m a fork lasts
  wind_every:     { value: 170,  min: 60,  max: 600, step: 10 },   // m between gusts in windy lands
  wind_length:    { value: 55,   min: 20,  max: 150, step: 5 },    // m a gust lasts
  level_length:   { value: 650,  min: 200, max: 3000,step: 50 },   // m of the first level
  length_per_level:{ value: 140, min: 0,   max: 800, step: 10 },   // m added per level after the first
  endless_land:   { value: 900,  min: 300, max: 3000,step: 50 },   // m spent in each land in endless mode
  daily_length:   { value: 1800, min: 600, max: 5000,step: 100 },  // m of the daily yatra

  // Boons
  vayu_wind:      { value: 0.5,  min: 0,   max: 1,   step: 0.05 }, // Vayu: share of wind drain you still feel
  hanuman_jump:   { value: 1.18, min: 1,   max: 1.6, step: 0.02 }, // Hanuman's leap: jump speed multiplier
  lakshmi_ghee:   { value: 1.5,  min: 1,   max: 3,   step: 0.1 },  // Lakshmi: ghee multiplier

  // Score
  score_ghee:     { value: 10,   min: 0,   max: 100, step: 1 },
  score_gate:     { value: 250,  min: 0,   max: 1000,step: 10 },
  score_smash:    { value: 50,   min: 0,   max: 500, step: 5 },    // breaking through something while shielded

  // The painted look (looks only: none of these touch the run)
  paint_grain:    { value: 0.5,  min: 0,   max: 1,    step: 0.05 },  // paper grain over the picture (off in low detail)
  fog_drift:      { value: 0.004,min: 0,   max: 0.03, step: 0.001 }, // how fast the mist glides along the skyline (share of a turn a second)
  sky_drift:      { value: 0.003,min: 0,   max: 0.02, step: 0.001 }, // how fast the painted clouds turn overhead (radians a second)
};
