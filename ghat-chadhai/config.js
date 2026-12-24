// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is climbing a ghat road without tipping over or shaking off your passengers and cargo fun for a two-minute stage?
// Date: 2026-12-23
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// Physics is per unit of mass: forces are accelerations (m/s²), turning is rad/s².
window.CONFIG = {
  seed: 5, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // the world
  gravity:       { value: 9.8,  min: 4,   max: 20,  step: 0.1 },
  substeps:      { value: 4,    min: 1,   max: 10,  step: 1 },     // physics steps per game step
  zoom:          { value: 44,   min: 20,  max: 80,  step: 1 },     // pixels per metre when slow
  zoom_fast:     { value: 34,   min: 15,  max: 80,  step: 1 },     // pixels per metre at top speed
  look_ahead:    { value: 5,    min: 0,   max: 15,  step: 0.5 },   // metres of road shown ahead of the vehicle
  pitch:         { value: 0.16, min: 0,   max: 0.5, step: 0.01 },  // extra slope on a hairpin climb
  kicker:        { value: 0.6,  min: 0,   max: 1.5, step: 0.05 },  // height of a culvert's lip, in metres
  // the suspension, per wheel
  spring:        { value: 70,   min: 10,  max: 300, step: 1 },     // stiffness, m/s² per metre squeezed
  damper:        { value: 8,    min: 0,   max: 40,  step: 0.5 },
  travel:        { value: 0.32, min: 0.1, max: 0.8, step: 0.01 },  // metres the wheel can rise
  // the vehicle's turning (both vehicles scale these, see VEHICLES)
  inertia:       { value: 0.75, min: 0.2, max: 3,   step: 0.05 },  // how hard it is to rotate the body
  air_turn:      { value: 3.4,  min: 0,   max: 10,  step: 0.1 },   // rad/s² from gas or brake in the air
  wheelie:       { value: 0.7,  min: 0,   max: 1.5, step: 0.01 },  // nose-up turn from the engine's pull, share of the drive
  air_drag:      { value: 0.25, min: 0,   max: 2,   step: 0.01 },  // turning lost per second in the air
  // driving
  engine:        { value: 7.5,  min: 1,   max: 15,  step: 0.1 },   // m/s² of pull at low speed
  top_speed:     { value: 16,   min: 5,   max: 30,  step: 0.5 },   // m/s on the flat with no upgrades
  brake:         { value: 7,    min: 1,   max: 20,  step: 0.5 },
  reverse:       { value: 2.2,  min: 0,   max: 6,   step: 0.1 },   // m/s² backwards when stopped and braking
  grip:          { value: 1.1,  min: 0.3, max: 2,   step: 0.05 },  // tyre grip: pull is at most grip x the wheel's load
  gravel_grip:   { value: 0.55, min: 0.1, max: 1,   step: 0.05 },  // share of grip on landslide gravel
  roll_drag:     { value: 0.15, min: 0,   max: 1,   step: 0.01 },  // speed lost per second rolling
  // tipping over
  tip_angle:     { value: 2.0,  min: 1,   max: 3,   step: 0.05 },  // radians past which the vehicle is on its back
  tip_time:      { value: 0.5,  min: 0.1, max: 2,   step: 0.05 },  // seconds there before it counts
  retry_time:    { value: 1.6,  min: 0.3, max: 4,   step: 0.1 },   // seconds before you are put back at the milestone
  retry_fuel:    { value: 0.7,  min: 0.2, max: 1,   step: 0.05 },  // least share of a tank you get back at a milestone
  retry_cost:    { value: 15,   min: 0,   max: 100, step: 1 },     // rupees off the fare each time
  // fuel
  fuel_idle:     { value: 0.35, min: 0,   max: 3,   step: 0.05 },  // tank per second with the engine running (a full tank is 100)
  fuel_gas:      { value: 1.5,  min: 0.1, max: 8,   step: 0.05 },  // extra tank per second on full gas
  fuel_gap:      { value: 230,  min: 60,  max: 800, step: 10 },    // metres between fuel cans (stages scale it)
  // jolts: what shakes the load
  jolt_g:        { value: 2.3,  min: 1.1, max: 6,   step: 0.05 },  // spring load, in g, above which a jolt starts
  jolt_spin:     { value: 2.6,  min: 0.5, max: 8,   step: 0.1 },   // body turning in rad/s above which the load shakes too
  jolt_cap:      { value: 8,    min: 1,   max: 40,  step: 0.5 },   // most g one moment of a landing can count
  jolt_rate:     { value: 0.6,  min: 0.1, max: 4,   step: 0.05 },  // jolt per second for each g over the threshold
  load_loss:     { value: 1.5,  min: 0,   max: 6,   step: 0.05 },  // how much a jolt loosens the roof load
  mood_loss:     { value: 0.9,  min: 0,   max: 6,   step: 0.05 },  // how much a jolt upsets the passengers
  mood_recover:  { value: 0.0015, min: 0, max: 0.05, step: 0.0005 }, // mood back per second of smooth driving
  // milestones and pay
  par_speed:     { value: 7,    min: 2,   max: 15,  step: 0.5 },   // metres per second for the on-time bonus: par time is the stage's length over this
  time_bonus:    { value: 80,   min: 0,   max: 300, step: 5 },     // rupees for arriving within par time
  milestone_gap: { value: 200,  min: 50,  max: 600, step: 10 },    // metres between milestone stones
  // the garage: each step of an upgrade
  up_engine:     { value: 0.12, min: 0,   max: 0.5, step: 0.01 },  // more pull per level (top speed gets half of it)
  up_tyres:      { value: 0.1,  min: 0,   max: 0.5, step: 0.01 },  // more grip per level
  up_susp:       { value: 0.1,  min: 0,   max: 0.5, step: 0.01 },  // higher jolt threshold per level
  up_tank:       { value: 0.2,  min: 0,   max: 1,   step: 0.05 },  // bigger tank per level
  up_ropes:      { value: 0.18, min: 0,   max: 0.3, step: 0.01 },  // less load loosening per level
};

// The vehicles. Anchors are metres from the centre of the body (x forward, y up); mass scales
// how much the springs and the engine move it, turn its turning. load: what rides on top.
window.VEHICLES = {
  auto: { name: 'Auto rickshaw', rear: [-0.92, -0.3], front: [0.95, -0.3], wheelR: 0.3, frontR: 0.27, rest: 0.34,
    engine: 1, top: 1, turn: 1, mass: 1, width: 2.5, height: 1.6, passengers: 2,
    load: [{ kind: 'trunk', x: -0.55, w: 0.62, h: 0.34, hold: 1.3, value: 50 }, { kind: 'sack', x: 0.05, w: 0.55, h: 0.36, hold: 1.0, value: 40 }, { kind: 'bundle', x: 0.55, w: 0.5, h: 0.3, hold: 0.8, value: 35 }] },
  scooter: { name: 'Scooter', rear: [-0.62, -0.18], front: [0.62, -0.18], wheelR: 0.25, frontR: 0.25, rest: 0.26,
    engine: 1.2, top: 1.12, turn: 1.45, mass: 0.6, width: 1.7, height: 1.4, passengers: 1,
    load: [{ kind: 'crate', x: -0.65, w: 0.42, h: 0.34, hold: 0.9, value: 45 }, { kind: 'bag', x: 0.48, w: 0.34, h: 0.3, hold: 0.85, value: 40 }] },
};

// The six stages: length in metres, the slope (rise per metre) at the start and the end,
// bump height, steep pitches (hairpin climbs), culverts to jump, gravel patches, fuel can
// spacing (times fuel_gap), and the pay: the fare, the tip at full mood.
window.STAGES = [
  { region: 'shimla', name: 'Kalka to Dharampur', place: 'Dharampur', len: 820, s0: 0.06, s1: 0.17, bump: 0.18, steep: 2, culverts: 1, gravel: 0, fuel: 1, fare: 150, tip: 70 },
  { region: 'shimla', name: 'Solan to Shimla', place: 'Shimla', len: 1000, s0: 0.12, s1: 0.24, bump: 0.24, steep: 4, culverts: 2, gravel: 1, fuel: 1, fare: 200, tip: 90 },
  { region: 'munnar', name: 'Bodi Mettu ghat', place: 'Devikulam', len: 950, s0: 0.1, s1: 0.22, bump: 0.26, steep: 3, culverts: 2, gravel: 3, fuel: 0.95, fare: 220, tip: 100 },
  { region: 'munnar', name: 'Up to Top Station', place: 'Top Station', len: 1150, s0: 0.14, s1: 0.28, bump: 0.3, steep: 5, culverts: 3, gravel: 3, fuel: 0.9, fare: 260, tip: 120 },
  { region: 'darjeeling', name: 'Siliguri to Kurseong', place: 'Kurseong', len: 1050, s0: 0.12, s1: 0.26, bump: 0.28, steep: 4, culverts: 3, gravel: 2, fuel: 0.9, fare: 260, tip: 120 },
  { region: 'darjeeling', name: 'Kurseong to Darjeeling', place: 'Darjeeling', len: 1300, s0: 0.16, s1: 0.32, bump: 0.32, steep: 6, culverts: 4, gravel: 3, fuel: 0.85, fare: 320, tip: 150 },
];

// Garage prices for levels 1 to 4 of each upgrade, in rupees.
window.PRICES = [120, 260, 450, 700];
