// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do seasons that change the road's grip, and gap-squeezing that earns a boost, make each Indian place feel like a different ride?
// Date: 2026-12-15
window.CONFIG = {
  seed: 11,
  // the race
  laps:            { value: 2,    min: 1,    max: 5,   step: 1 },
  top_kmh:         { value: 78,   min: 30,   max: 140, step: 1 },     // speed on the HUD at full speed
  max_speed:       { value: 7900, min: 3000, max: 12000, step: 100 }, // world units per second
  accel:           { value: 0.26, min: 0.05, max: 1,   step: 0.01 },  // share of max speed per second
  brake:           { value: 1.0,  min: 0.2,  max: 2,   step: 0.05 },
  coast:           { value: 0.18, min: 0.02, max: 1,   step: 0.01 },
  offroad_limit:   { value: 0.35, min: 0.1,  max: 1,   step: 0.05 },  // top speed off the road, share of max
  steer:           { value: 2.3,  min: 0.5,  max: 4,   step: 0.1 },
  steer_response:  { value: 11,   min: 2,    max: 30,  step: 0.5 },   // how fast the scooter answers the bars on a dry road, per second
  centrifugal:     { value: 0.24, min: 0,    max: 1,   step: 0.02 },  // push to the outside of a bend
  hill_drag:       { value: 0.8,  min: 0,    max: 3,   step: 0.05 },
  // wobble and falls
  wobble_rise:     { value: 0.75, min: 0.1,  max: 3,   step: 0.05 },  // per second at full speed and full steer, dry road
  wobble_patch:    { value: 1.5,  min: 0.1,  max: 5,   step: 0.1 },   // extra per second when steering on a slick patch
  wobble_fall:     { value: 1.1,  min: 0.1,  max: 3,   step: 0.05 },
  wobble_start:    { value: 0.6,  min: 0,    max: 0.95, step: 0.05 }, // speed share where steering starts a wobble
  fall_time:       { value: 1.5,  min: 0.3,  max: 4,   step: 0.1 },
  fall_pickup:     { value: 2.8,  min: 1,    max: 6,   step: 0.1 },   // quicker pull-away for a second after a fall
  // josh: the boost meter
  near_gap:        { value: 0.22, min: 0.05, max: 0.6, step: 0.01 },  // how close a pass counts, share of half the road
  josh_pass:       { value: 0.16, min: 0.02, max: 1,   step: 0.01 },
  josh_drink:      { value: 0.34, min: 0.02, max: 1,   step: 0.01 },
  josh_drain:      { value: 0.36, min: 0.05, max: 1,   step: 0.01 },  // per second while boosting
  boost_speed:     { value: 0.24, min: 0.05, max: 0.8, step: 0.01 },  // added to top speed
  boost_accel:     { value: 2.4,  min: 1,    max: 5,   step: 0.1 },
  drinks_per_lap:  { value: 7,    min: 0,    max: 30,  step: 1 },
  // the road and the season
  grip_wet:        { value: 0.6,  min: 0.2,  max: 1,   step: 0.02 },  // monsoon
  grip_snow:       { value: 0.5,  min: 0.2,  max: 1,   step: 0.02 },  // winter in the high hills
  grip_patch:      { value: 0.3,  min: 0.05, max: 1,   step: 0.05 },  // on a puddle, ice, leaves, sand or gravel (times the season's grip)
  patch_gap:       { value: 75,   min: 15,   max: 300, step: 5 },     // segments between slick patches, on average
  sand_drag:       { value: 0.5,  min: 0,    max: 2,   step: 0.05 },  // speed lost per second on sand or gravel
  gust_push:       { value: 0.55, min: 0,    max: 2,   step: 0.05 },  // sideways push of a gust, road halves per second
  gust_every:      { value: 11,   min: 3,    max: 60,  step: 1 },     // s
  gust_warn:       { value: 1.0,  min: 0.2,  max: 3,   step: 0.1 },   // s of warning
  gust_time:       { value: 1.3,  min: 0.3,  max: 4,   step: 0.1 },
  breaker_speed:   { value: 0.55, min: 0.1,  max: 1,   step: 0.05 },  // share of max above which a speed breaker throws you up
  breaker_wobble:  { value: 0.3,  min: 0,    max: 1,   step: 0.05 },
  hop_time:        { value: 0.45, min: 0.1,  max: 1,   step: 0.05 },
  bump_nudge:      { value: 0.1,  min: 0,    max: 0.5, step: 0.01 },  // sideways push when you touch a vehicle, road halves
  bump_slide:      { value: 1.1,  min: 0,    max: 3,   step: 0.1 },   // sideways slide after a touch, road halves per second
  bump_grace:      { value: 0.7,  min: 0,    max: 2,   step: 0.1 },   // s before the same vehicle can be bumped again
  slow_frame:      { value: 28,   min: 16,   max: 60,  step: 1 },     // ms a frame; slower than this in a race switches to low detail
  // horn, slipstream
  horn_range:      { value: 30,   min: 5,    max: 80,  step: 1 },
  horn_cooldown:   { value: 0.8,  min: 0.1,  max: 3,   step: 0.1 },
  slip_bonus:      { value: 0.1,  min: 0,    max: 0.5, step: 0.01 },
  // rivals and traffic over the tour
  rival_pace_start:   { value: 0.84, min: 0.5, max: 1.2, step: 0.01 }, // stop 1, share of your top speed
  rival_pace_end:     { value: 0.98, min: 0.5, max: 1.2, step: 0.01 }, // stop 12
  rival_spread:       { value: 0.1,  min: 0,   max: 0.4, step: 0.01 }, // gap between the slowest and the quickest rider
  traffic_start:      { value: 0.5,  min: 0,   max: 3,   step: 0.05 },
  traffic_end:        { value: 1.0,  min: 0,   max: 3,   step: 0.05 },
  free_level:         { value: 0.5,  min: 0,   max: 1,   step: 0.05 }, // how far up the tour's ramp a free ride sits
  bike_weave:         { value: 3.5,  min: 0.5, max: 10,  step: 0.5 },
  podium:             { value: 3,    min: 1,   max: 6,   step: 1 },    // place that opens the next stop
  // sound
  volume:          { value: 0.5,  min: 0,    max: 1,   step: 0.05 },
  music_volume:    { value: 0.55, min: 0,    max: 1,   step: 0.05 },
  weather_volume:  { value: 0.35, min: 0,    max: 1,   step: 0.05 },
  music_bpm:       { value: 116,  min: 80,   max: 180, step: 1 },
  music_final_lap_speedup: { value: 1.12, min: 1, max: 1.5, step: 0.01 },
  // camera and paint (none of these change the race)
  camera_zoom:     { value: 1,    min: 0,    max: 3,   step: 1 },      // 0 Close, 1 Normal, 2 Far, 3 High
  cam_dist_step:   { value: 0.25, min: 0.05, max: 0.6, step: 0.05 },
  cam_height_step: { value: 0.3,  min: 0.05, max: 1,   step: 0.05 },
  paint_grain:     { value: 0.5,  min: 0,    max: 1,   step: 0.05 },
  paint_particles: { value: 26,   min: 0,    max: 80,  step: 1 },
  paint_particles_lite: { value: 8, min: 0,  max: 40,  step: 1 },
  weather_drops:   { value: 110,  min: 0,    max: 300, step: 10 },     // rain streaks or snowflakes on screen
  fog_drift:       { value: 18,   min: 0,    max: 80,  step: 1 },
  paint_sway:      { value: 1,    min: 0,    max: 3,   step: 0.1 },
  lite_draw:       { value: 140,  min: 80,   max: 220, step: 10 },
};
