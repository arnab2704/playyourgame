// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does the food you carry change how you ride enough to make choosing and delivering each order a fresh decision?
// Date: 2026-12-16
window.CONFIG = {
  seed: 7,
  // riding
  max_speed:     { value: 250,  min: 80,   max: 500, step: 5 },    // map units per second
  accel:         { value: 330,  min: 60,   max: 900, step: 10 },
  brake:         { value: 620,  min: 100,  max: 1500, step: 10 },
  coast:         { value: 300,  min: 40,   max: 900, step: 10 },   // slowing with nothing held
  turn_rate:     { value: 6.2,  min: 2,    max: 14,  step: 0.1 },  // radians per second
  grip:          { value: 9,    min: 1,    max: 25,  step: 0.5 },  // how fast a sideways slide dies on a dry road
  camera_follow: { value: 5,    min: 1,    max: 20,  step: 0.5 },  // how tightly the view follows
  stick_reach:   { value: 52,   min: 20,   max: 100, step: 1 },    // thumb travel for a full push
  // sensitivity: what a new player starts on; the player's own settings win
  sens_steer:    { value: 6,    min: 1,    max: 10,  step: 1 },
  sens_pedal:    { value: 6,    min: 1,    max: 10,  step: 1 },
  sens_view:     { value: 6,    min: 1,    max: 10,  step: 1 },
  sens_stick:    { value: 5,    min: 1,    max: 10,  step: 1 },
  sens_plain:    { value: 4,    min: 1,    max: 10,  step: 1 },    // the setting at which the values above apply as written
  sens_double:   { value: 4,    min: 1,    max: 10,  step: 0.5 },  // this many settings higher is twice as sharp
  gentle_speed:  { value: 0.48, min: 0.2,  max: 0.9, step: 0.02 }, // share of top speed while riding gently
  gentle_turn:   { value: 0.62, min: 0.2,  max: 1,   step: 0.02 },
  footpath:      { value: 0.72, min: 0.2,  max: 1,   step: 0.02 }, // speed share on the footpath
  top_kmh:       { value: 60,   min: 30,   max: 120, step: 1 },    // what the dial shows at top speed
  fall_speed:    { value: 0.62, min: 0.2,  max: 1,   step: 0.02 }, // hitting a vehicle faster than this is a fall
  fall_time:     { value: 1.1,  min: 0.3,  max: 4,   step: 0.1 },
  zoom:          { value: 1.15, min: 0.8,  max: 2,   step: 0.05 },
  // food
  box_slots:     { value: 2,    min: 1,    max: 4,   step: 1 },
  spill_start:   { value: 620,  min: 100,  max: 1600, step: 20 },  // sideways pull where food starts to spill
  spill_rate:    { value: 0.055, min: 0,   max: 0.3, step: 0.005 },
  knock_jolt:    { value: 1.5,  min: 0,    max: 6,   step: 0.1 },  // a knock against a pothole's 1
  fall_jolt:     { value: 3,    min: 0,    max: 8,   step: 0.1 },
  cool_rate:     { value: 1,    min: 0,    max: 4,   step: 0.05 },
  refuse_below:  { value: 12,   min: 0,    max: 60,  step: 1 },    // food worse than this is refused
  // orders and pay
  offers_max:    { value: 3,    min: 1,    max: 6,   step: 1 },
  offer_every:   { value: 5.5,  min: 1,    max: 30,  step: 0.5 },  // s between new orders
  offer_life:    { value: 38,   min: 8,    max: 90,  step: 1 },
  promise_base:  { value: 11,   min: 2,    max: 40,  step: 0.5 },  // s promised on every order
  promise_speed: { value: 118,  min: 40,   max: 300, step: 2 },    // plus the route at this pace
  late_pay:      { value: 0.5,  min: 0,    max: 1,   step: 0.05 },
  late_cancel:   { value: 22,   min: 5,    max: 90,  step: 1 },    // s late before the order is cancelled
  pay_distance:  { value: 0.04, min: 0,    max: 0.3, step: 0.005 }, // rupees per map unit of route
  streak_step:   { value: 0.1,  min: 0,    max: 0.5, step: 0.01 }, // extra tip for each perfect handover in a row
  streak_max:    { value: 5,    min: 0,    max: 20,  step: 1 },
  stop_speed:    { value: 95,   min: 20,   max: 250, step: 5 },    // slow enough to collect or hand over
  stop_time:     { value: 0.35, min: 0.05, max: 2,   step: 0.05 },
  ring:          { value: 34,   min: 15,   max: 80,  step: 1 },
  star_2:        { value: 1.4,  min: 1,    max: 4,   step: 0.05 }, // target times this for 2 stars
  star_3:        { value: 1.85, min: 1,    max: 5,   step: 0.05 },
  dadi_time:     { value: 5,    min: 0,    max: 30,  step: 1 },    // s a happy dadi adds to the shift
  baby_range:    { value: 300,  min: 50,   max: 900, step: 10 },   // how far from the door a horn wakes the baby
  // roads
  grip_rain:     { value: 0.55, min: 0.1,  max: 1,   step: 0.05 },
  grip_snow:     { value: 0.4,  min: 0.1,  max: 1,   step: 0.05 },
  grip_ice:      { value: 0.12, min: 0.02, max: 1,   step: 0.02 },
  flood_speed:   { value: 0.5,  min: 0.1,  max: 1,   step: 0.02 },
  sand_speed:    { value: 0.6,  min: 0.1,  max: 1,   step: 0.02 },
  bump_free:     { value: 0.52, min: 0.1,  max: 1,   step: 0.02 }, // slower than this, a pothole or breaker does nothing
  gust_push:     { value: 210,  min: 0,    max: 800, step: 10 },
  gust_every:    { value: 9,    min: 2,    max: 60,  step: 0.5 },
  train_every:   { value: 24,   min: 8,    max: 90,  step: 1 },
  train_warn:    { value: 3.5,  min: 1,    max: 10,  step: 0.5 },
  // traffic
  traffic:       { value: 1,    min: 0,    max: 3,   step: 0.05 },
  car_speed:     { value: 105,  min: 30,   max: 300, step: 5 },
  signal_green:  { value: 5,    min: 1,    max: 20,  step: 0.5 },
  signal_amber:  { value: 1,    min: 0,    max: 4,   step: 0.1 },
  horn_range:    { value: 170,  min: 40,   max: 500, step: 10 },
  horn_cooldown: { value: 0.6,  min: 0.1,  max: 3,   step: 0.1 },
  // police
  police_limit:  { value: 0.6,  min: 0.2,  max: 1,   step: 0.02 }, // share of top speed allowed near a post
  police_zone:   { value: 120,  min: 40,   max: 400, step: 10 },
  police_see:    { value: 260,  min: 50,   max: 600, step: 10 },   // how far off a knock is seen
  police_warn:   { value: 330,  min: 80,   max: 800, step: 10 },
  police_speed:  { value: 224,  min: 80,   max: 500, step: 2 },
  police_catch:  { value: 0.8,  min: 0.1,  max: 4,   step: 0.1 },  // s beside you before you are caught
  police_lose:   { value: 560,  min: 200,  max: 1500, step: 10 },
  police_time:   { value: 15,   min: 4,    max: 60,  step: 1 },
  police_stop:   { value: 2.2,  min: 0.5,  max: 8,   step: 0.1 },
  police_rest:   { value: 8,    min: 0,    max: 60,  step: 1 },
  fine_signal:   { value: 100,  min: 0,    max: 1000, step: 10 },
  fine_speed:    { value: 80,   min: 0,    max: 1000, step: 10 },
  fine_knock:    { value: 150,  min: 0,    max: 1000, step: 10 },
  // weather and paint
  fog_sight:     { value: 235,  min: 80,   max: 600, step: 5 },
  dust_sight:    { value: 330,  min: 80,   max: 600, step: 5 },
  night_dark:    { value: 0.68, min: 0,    max: 0.95, step: 0.02 },
  weather_drops: { value: 120,  min: 0,    max: 400, step: 10 },
  paint_grain:   { value: 0.55, min: 0,    max: 1,   step: 0.05 },
  sharpness:     { value: 1.6,  min: 1,    max: 2.5, step: 0.1 },  // most canvas pixels per game pixel
  slow_frame:    { value: 21,   min: 16,   max: 60,  step: 1 },    // ms a frame; slower than this softens the picture
  // sound
  volume:        { value: 0.5,  min: 0,    max: 1,   step: 0.05 },
  music_volume:  { value: 0.5,  min: 0,    max: 1,   step: 0.05 },
  music_bpm:     { value: 104,  min: 60,   max: 180, step: 1 },
};
