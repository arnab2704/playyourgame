// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is racing a tuktuk fun because of the tuktuk itself (tipping, hills, squeezing), and does busy traffic make each region feel different?
// Date: 2026-12-10
window.CONFIG = {
  seed: 7,
  laps:            { value: 2,    min: 1,    max: 5,   step: 1 },
  top_kmh:         { value: 62,   min: 30,   max: 120, step: 1 },    // speed shown on the HUD at full speed
  max_speed:       { value: 7400, min: 3000, max: 12000, step: 100 }, // world units per second
  accel:           { value: 0.22, min: 0.05, max: 1,   step: 0.01 }, // share of max speed per second
  brake:           { value: 0.9,  min: 0.2,  max: 2,   step: 0.05 },
  coast:           { value: 0.18, min: 0.02, max: 1,   step: 0.01 },
  offroad_limit:   { value: 0.35, min: 0.1,  max: 1,   step: 0.05 }, // top speed off the road, share of max
  steer:           { value: 2.0,  min: 0.5,  max: 4,   step: 0.1 },
  centrifugal:     { value: 0.22,  min: 0,    max: 1,   step: 0.02 },
  hill_drag:       { value: 0.9,  min: 0,    max: 3,   step: 0.05 },  // how much slopes change speed
  tilt_rise:       { value: 0.75, min: 0.1,  max: 3,   step: 0.05 }, // per second at full speed, full steer
  tilt_fall:       { value: 1.1,  min: 0.1,  max: 3,   step: 0.05 },
  tilt_start:      { value: 0.55, min: 0,    max: 0.95, step: 0.05 }, // speed share where tilting starts
  tip_time:        { value: 1.5,  min: 0.3,  max: 4,   step: 0.1 },
  horn_range:      { value: 30,   min: 5,    max: 80,  step: 1 },     // segments ahead
  horn_cooldown:   { value: 0.8,  min: 0.1,  max: 3,   step: 0.1 },
  slip_bonus:      { value: 0.15, min: 0,    max: 0.5, step: 0.01 },
  rival_skill:     { value: 0.85, min: 0.6,  max: 1.1, step: 0.01 }, // rivals' cruising speed, share of max
  busy_rival_pace: { value: 0.95, min: 0.7,  max: 1.1, step: 0.01 }, // rivals' pace on a busy street, share of rival_skill
  hills_busy_rival_pace: { value: 0.92, min: 0.7, max: 1.1, step: 0.01 }, // same, Himalayas only (trucks on narrow hairpins slow you more than them)
  traffic_mult:    { value: 1,    min: 0,    max: 3,   step: 0.1 },  // busy traffic amount
  volume:          { value: 0.5,  min: 0,    max: 1,   step: 0.05 },
  music_volume:    { value: 0.6,  min: 0,    max: 1,   step: 0.05 },  // share of volume
  music_bpm:       { value: 128,  min: 80,   max: 180, step: 1 },
  music_final_lap_speedup: { value: 1.12, min: 1, max: 1.5, step: 0.01 },
  camera_zoom:     { value: 2,    min: 0,    max: 3,   step: 1 },     // starting camera: 0 Close, 1 Normal, 2 Far, 3 High
  cam_dist_step:   { value: 0.25, min: 0.05, max: 0.6, step: 0.05 },  // camera distance change per zoom step, share of Normal
  cam_height_step: { value: 0.3,  min: 0.05, max: 1,   step: 0.05 },  // camera height change per zoom step, share of Normal (keep near cam_dist_step or the tuktuk drops off-screen)
  career_rival_start:   { value: 0.92, min: 0.7, max: 1.1, step: 0.01 }, // level 1 rivals' pace, share of rival_skill
  career_rival_end:     { value: 0.97,  min: 0.7, max: 1.2, step: 0.01 }, // level 8 rivals' pace
  career_traffic_start: { value: 0.8,  min: 0,   max: 2,   step: 0.05 }, // first busy level's (5) traffic, share of traffic_mult
  career_traffic_end:   { value: 1.3,  min: 0,   max: 3,   step: 0.05 }, // last level's (8) traffic
  light_traffic_start:  { value: 0.25, min: 0,   max: 2,   step: 0.05 }, // level 1's light traffic, share of traffic_mult
  light_traffic_end:    { value: 0.55, min: 0,   max: 2,   step: 0.05 }, // level 4's light traffic
  free_light_traffic:   { value: 0.4,  min: 0,   max: 2,   step: 0.05 }, // free race on a light-traffic street
  bike_weave:           { value: 3.5,  min: 0.5, max: 10,  step: 0.5 },  // s, how often a motorcycle changes line (average)
  // painted look (visual only: none of these change the race)
  paint_grain:          { value: 0.55, min: 0,   max: 1,   step: 0.05 }, // strength of the paper grain and soft vignette over the frame
  paint_particles:      { value: 26,   min: 0,   max: 80,  step: 1 },    // drifting motes, leaves, birds or fireflies on screen
  paint_particles_lite: { value: 8,    min: 0,   max: 40,  step: 1 },    // the same, in low detail
  fog_drift:            { value: 18,   min: 0,   max: 80,  step: 1 },    // px/s, how fast the mist bands glide
  paint_sway:           { value: 1,    min: 0,   max: 3,   step: 0.1 },  // trees and prayer flags swaying in the breeze
  lite_draw:            { value: 140,  min: 80,  max: 220, step: 10 },   // road segments drawn in low detail (full detail draws 220)
};
