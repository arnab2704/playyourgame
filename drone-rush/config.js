// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is threading a racing drone through gates, ring after ring, fun enough to chase first place across a run of harder tracks?
// Date: 2026-12-13
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // Drone handling
  cruise_speed:   { value: 30,   min: 10,  max: 60,  step: 1 },    // m/s with no keys held
  brake_speed:    { value: 13,   min: 4,   max: 30,  step: 1 },    // m/s while Space is held
  accel:          { value: 1.6,  min: 0.2, max: 6,   step: 0.1 },  // how fast speed closes on its target (per second)
  turn_rate:      { value: 1.9,  min: 0.5, max: 4,   step: 0.05 }, // rad/s at cruise
  brake_turn:     { value: 1.6,  min: 1,   max: 3,   step: 0.05 }, // turn rate multiplier while braking
  climb_speed:    { value: 14,   min: 4,   max: 30,  step: 1 },    // m/s up or down
  climb_response: { value: 5,    min: 1,   max: 15,  step: 0.5 },  // how quickly climb follows the keys
  boost_mult:     { value: 1.5,  min: 1,   max: 2.5, step: 0.05 }, // speed while boosting, share of cruise
  boost_drain:    { value: 0.45, min: 0.1, max: 2,   step: 0.05 }, // meter per second of boost
  boost_gate:     { value: 0.1,  min: 0,   max: 1,   step: 0.02 }, // meter for any gate
  boost_perfect:  { value: 0.3,  min: 0,   max: 1,   step: 0.02 }, // meter for a gate through the centre ring
  ring_radius:    { value: 1.9,  min: 0.5, max: 4,   step: 0.1 },  // m: the centre ring that counts as perfect
  crash_keep:     { value: 0.35, min: 0,   max: 1,   step: 0.05 }, // share of speed kept after hitting something
  drone_radius:   { value: 0.8,  min: 0.3, max: 2,   step: 0.1 },  // m: the drone's collision size

  // Flying like a real quad
  grip:           { value: 5,  min: 0.5, max: 15,  step: 0.1 },  // how fast the drone's travel swings round to where its nose points (lower drifts wider)
  yaw_response:   { value: 9,    min: 2,   max: 30,  step: 0.5 },  // how quickly the turn rate follows the stick
  tilt:           { value: 0.011, min: 0,  max: 0.04, step: 0.001 }, // rad of lean per m/s/s: a quad tips into every turn and every speed-up
  turbulence:     { value: 0.9,  min: 0,   max: 5,   step: 0.1 },  // m/s of buffeting air (more on the storm track)
  ground_effect:  { value: 2.6,  min: 0,   max: 6,   step: 0.1 },  // m: below this the prop wash cushions the drone off the ground
  dust_height:    { value: 6,    min: 0,   max: 15,  step: 0.5 },  // m: below this the props kick up dust
  crash_bounce:   { value: 0.45, min: 0,   max: 1,   step: 0.05 }, // share of speed into a wall that bounces back out

  // Rivals
  rival_pace:     { value: 1,    min: 0.6, max: 1.4, step: 0.01 }, // multiplies every track's rival speed
  rival_spread:   { value: 0.04, min: 0,   max: 0.15, step: 0.01 }, // the three rivals' pace differs by this much
  catchup:        { value: 0.07, min: 0,   max: 0.3, step: 0.01 }, // rivals slow when far ahead, speed up when far behind
  catchup_gap:    { value: 1.2,  min: 0.2, max: 5,   step: 0.1 },  // gates of gap before catch-up starts

  // Race and camera
  countdown:      { value: 3,    min: 0,   max: 5,   step: 1 },    // s
  cam_dist:       { value: 6.5,  min: 2,   max: 15,  step: 0.5 },  // m behind the drone
  cam_height:     { value: 2.2,  min: 0,   max: 6,   step: 0.1 },  // m above it
  fov:            { value: 72,   min: 50,  max: 100, step: 1 },
  fov_boost:      { value: 14,   min: 0,   max: 30,  step: 1 },    // extra degrees at full boost
  wind_strength:  { value: 7,    min: 0,   max: 20,  step: 0.5 },  // m/s of storm push on track 6
  gate_slide:     { value: 5,    min: 0,   max: 12,  step: 0.5 },  // m that sliding gates move each way on track 4
  gate_slide_hz:  { value: 0.22, min: 0.05, max: 1,  step: 0.01 },
};
