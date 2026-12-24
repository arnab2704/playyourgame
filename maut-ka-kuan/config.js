// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does balancing speed against grip on the wall, while weaving past other riders and climbing for thrown notes, make a 90-second show thrilling?
// Date: 2026-12-23
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 7, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // the show
  show_length:   { value: 90,   min: 30,  max: 180, step: 5 },    // seconds from the start to the bell
  crashes_max:   { value: 3,    min: 1,   max: 9,   step: 1 },    // crashes that end the show early
  crash_time:    { value: 2.6,  min: 1,   max: 6,   step: 0.1 },  // seconds on the floor after a crash
  safe_time:     { value: 1.6,  min: 0,   max: 4,   step: 0.1 },  // seconds after getting back on when riders cannot hit you
  // the well (metres)
  well_radius:   { value: 9,    min: 6,   max: 14,  step: 0.5 },
  wall_height:   { value: 7,    min: 4,   max: 10,  step: 0.5 },
  ramp_height:   { value: 1.1,  min: 0.4, max: 2,   step: 0.1 },  // the sloped bottom, where no grip is needed
  rail_gap:      { value: 0.4,  min: 0.2, max: 1,   step: 0.05 }, // from the top: touching the rail here is a crash
  // riding (metres per second)
  grip_speed:    { value: 10,   min: 5,   max: 20,  step: 0.5 },  // below this the wall lets go and you slide
  top_speed:     { value: 17,   min: 10,  max: 30,  step: 0.5 },
  accel:         { value: 5.5,  min: 1,   max: 15,  step: 0.5 },  // m/s per second at low speed
  coast:         { value: 3.2,  min: 0.5, max: 10,  step: 0.1 },  // speed lost per second off the throttle
  climb_rate:    { value: 2.8,  min: 0.5, max: 6,   step: 0.1 },  // m/s up or down the wall at grip speed
  slide_rate:    { value: 2.4,  min: 0.5, max: 6,   step: 0.1 },  // m/s down the wall when slow
  drift_up:      { value: 1.5,  min: 0,   max: 5,   step: 0.1 },  // m/s you climb by yourself at top speed (less when slower)
  band_grip:     { value: 0.14, min: 0,   max: 0.6, step: 0.01 }, // extra share of grip speed the danger band needs
  fall_share:    { value: 0.72, min: 0.3, max: 0.95, step: 0.01 }, // share of grip speed under which you start to fall
  slip_time:     { value: 0.7,  min: 0.1, max: 2,   step: 0.05 }, // seconds under that share before the fall
  ramp_climb:    { value: 0.55, min: 0.1, max: 1,   step: 0.05 }, // share of grip speed needed to leave the ramp
  // notes thrown by the crowd
  note_rate:     { value: 0.8,  min: 0.1, max: 4,   step: 0.05 }, // notes per second with no cheers
  note_rate_cheer: { value: 2.2, min: 0,  max: 6,   step: 0.1 },  // extra notes per second at full cheers
  note_fall:     { value: 0.32, min: 0.05, max: 1.5, step: 0.01 }, // m/s a note flutters down
  note_reach:    { value: 0.75, min: 0.2, max: 2,   step: 0.05 }, // metres along the wall to catch one
  note_reach_h:  { value: 0.6,  min: 0.2, max: 1.5, step: 0.05 }, // metres up or down to catch one
  note_low_share: { value: 0.5, min: 0,   max: 1,   step: 0.05 }, // share of notes tossed low on the wall instead of from the rim
  note_max:      { value: 16,   min: 4,   max: 40,  step: 1 },
  mid_height:    { value: 2.6,  min: 1,   max: 6,   step: 0.1 },  // notes caught above this are worth the mid value
  high_height:   { value: 4.4,  min: 2,   max: 8,   step: 0.1 },  // above this the high value
  band_depth:    { value: 1.1,  min: 0.4, max: 2,   step: 0.1 },  // the danger band under the rim: the top value
  value_low:     { value: 10,   min: 1,   max: 100, step: 1 },    // rupees
  value_mid:     { value: 20,   min: 1,   max: 200, step: 1 },
  value_high:    { value: 50,   min: 1,   max: 500, step: 5 },
  value_top:     { value: 100,  min: 1,   max: 1000, step: 10 },
  // tricks and cheers
  trick_margin:  { value: 1.5,  min: 0,   max: 6,   step: 0.1 },  // m/s over grip speed a trick needs
  trick_time:    { value: 2.6,  min: 0.5, max: 6,   step: 0.1 },  // seconds hands-free
  cheer_rise:    { value: 0.38, min: 0.05, max: 1.5, step: 0.01 }, // cheers per second during a trick (full is 1)
  cheer_decay:   { value: 0.07, min: 0,   max: 0.5, step: 0.01 }, // cheers lost per second otherwise
  cheer_mult:    { value: 1,    min: 0,   max: 3,   step: 0.1 },  // a note is worth (1 + cheers x this)
  // other riders
  hit_gap:       { value: 0.8,  min: 0.2, max: 2,   step: 0.05 }, // share of the two lengths along the wall that touches
  close_pass_h:  { value: 0.8,  min: 0.2, max: 2,   step: 0.05 }, // metres beyond touching that still counts as close
  close_pass_bonus: { value: 30, min: 0, max: 200, step: 5 },     // rupees
  // camera
  cam_back:      { value: 3.4,  min: 1,   max: 10,  step: 0.1 },  // metres behind the rider
  cam_len:       { value: 0.9,  min: 0,   max: 3,   step: 0.05 }, // extra metres back per metre of vehicle length
  cam_in:        { value: 3.0,  min: 0.5, max: 7,   step: 0.1 },  // metres in from the wall
  cam_lift:      { value: 0.9,  min: -2,  max: 3,   step: 0.1 },
  cam_roll:      { value: 0.45, min: 0,   max: 1,   step: 0.05 }, // 0 keeps the world level, 1 turns the wall into the road
  fov:           { value: 74,   min: 40,  max: 110, step: 1 },    // degrees
};

// The vehicles: grip multiplies the grip speed, accel and top multiply the riding values,
// len is metres along the wall and half the height it covers on the wall (for touching).
window.VEHICLES = {
  scooter: { name: 'Scooter', grip: 1,    accel: 1,    top: 1,    len: 1.7, half: 0.42 },
  auto:    { name: 'Auto rickshaw', grip: 1.12, accel: 0.86, top: 0.97, len: 2.6, half: 0.62 },
  car:     { name: 'Car', grip: 1.22, accel: 0.82, top: 1.05, len: 3.5, half: 0.72 },
  bike:    { name: 'Rider', len: 1.9, half: 0.4 },        // the other riders
  bullet:  { name: 'Fast rider', len: 2.1, half: 0.45 },
};

// The six shows: the vehicle, the rupee targets for one, two and three stars, and the riders
// who join (at: seconds into the show, h: height in metres, wob: how far they drift up and down,
// v: speed in m/s, lead: how far ahead they start, in metres along the wall).
window.SHOWS = [
  { name: 'First show', vehicle: 'scooter', stars: [450, 800, 1150],
    riders: [{ kind: 'bike', at: 18, h: 2.4, wob: 0.5, v: 12.5, lead: 14 }] },
  { name: 'Two riders', vehicle: 'scooter', stars: [650, 1050, 1450],
    riders: [{ kind: 'bike', at: 8, h: 2.2, wob: 0.6, v: 12.5, lead: 14 }, { kind: 'bike', at: 30, h: 4.6, wob: 0.7, v: 13.5, lead: 30 }] },
  { name: 'The auto', vehicle: 'auto', stars: [650, 1050, 1450],
    riders: [{ kind: 'bike', at: 10, h: 2.6, wob: 0.6, v: 13, lead: 16 }, { kind: 'bullet', at: 34, h: 4.0, wob: 1.2, v: 16.5, lead: -18 }] },
  { name: 'Crowded well', vehicle: 'auto', stars: [800, 1250, 1700],
    riders: [{ kind: 'bike', at: 6, h: 2.0, wob: 0.5, v: 12.5, lead: 14 }, { kind: 'bike', at: 20, h: 5.0, wob: 0.6, v: 13.5, lead: 34 },
      { kind: 'bullet', at: 44, h: 3.4, wob: 1.4, v: 16.8, lead: -20 }] },
  { name: 'The car', vehicle: 'car', stars: [800, 1250, 1700],
    riders: [{ kind: 'bike', at: 8, h: 2.4, wob: 0.7, v: 13, lead: 16 }, { kind: 'bullet', at: 24, h: 4.4, wob: 1.2, v: 16.8, lead: -20 },
      { kind: 'bike', at: 50, h: 5.4, wob: 0.4, v: 14, lead: 30 }] },
  { name: 'Big night show', vehicle: 'car', stars: [950, 1450, 1950],
    riders: [{ kind: 'bike', at: 5, h: 2.2, wob: 0.6, v: 13, lead: 16 }, { kind: 'bike', at: 16, h: 5.2, wob: 0.5, v: 14, lead: 34 },
      { kind: 'bullet', at: 30, h: 3.6, wob: 1.6, v: 17, lead: -20 }, { kind: 'bullet', at: 55, h: 4.8, wob: 1.2, v: 17.5, lead: -30 }] },
];
