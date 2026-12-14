// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is flicking a glass kancha carrom-style to knock marbles out of the ring and into the gucchi satisfying enough to chase three stars across eight levels?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // The flick (carrom-style: place on the line, pull back, let go)
  max_pull:        { value: 160,  min: 40,   max: 320,  step: 5 },    // px the finger pulls back for a full flick
  max_speed:       { value: 1500, min: 300,  max: 3000, step: 25 },   // px/s of the shooter at a full flick
  min_pull:        { value: 16,   min: 0,    max: 80,   step: 1 },    // px; a smaller pull cancels the flick
  aim_line:        { value: 260,  min: 0,    max: 900,  step: 10 },   // px the aim line reaches at a full pull (stops at the first kancha)
  key_angle_speed: { value: 60,   min: 5,    max: 240,  step: 5 },    // degrees/s with left and right while aiming
  key_power_speed: { value: 0.7,  min: 0.1,  max: 3,    step: 0.05 }, // share of a full flick per second with up and down
  key_place_speed: { value: 320,  min: 50,   max: 1200, step: 10 },   // px/s the shooter slides along the line with the keys
  // The marbles (seen from above)
  shooter_r:       { value: 15,   min: 8,    max: 30,   step: 1 },    // px, the big shooter kancha (anta)
  marble_r:        { value: 11,   min: 6,    max: 24,   step: 1 },    // px, the kanche in the ring
  shooter_mass:    { value: 1.8,  min: 0.5,  max: 5,    step: 0.1 },  // times a small kancha's mass
  friction:        { value: 640,  min: 50,   max: 3000, step: 10 },   // px/s/s every marble slows by on dirt
  roll_drag:       { value: 0.35, min: 0,    max: 4,    step: 0.05 }, // extra slowing per second, share of speed
  restitution:     { value: 0.92, min: 0.3,  max: 1,    step: 0.01 }, // glass on glass: share of speed kept in a hit
  wall_bounce:     { value: 0.6,  min: 0,    max: 1,    step: 0.05 }, // share of speed kept off a brick or stone
  slide_friction:  { value: 0.3,  min: 0,    max: 6,    step: 0.1 },  // extra friction share while a struck kancha skids before it rolls
  slide_time:      { value: 0.35, min: 0.05, max: 2,    step: 0.05 }, // s a struck kancha skids before it rolls cleanly
  bumpiness:       { value: 20,   min: 0,    max: 400,  step: 5 },    // px/s/s the dirt's lumps push a rolling kancha sideways (the angan floor is smoother)
  dust_speed:      { value: 420,  min: 50,   max: 3000, step: 10 },   // px/s of impact that kicks up dust
  trail_time:      { value: 1.6,  min: 0,    max: 6,    step: 0.1 },  // s the tracks in the dirt take to fade
  shake:           { value: 4,    min: 0,    max: 20,   step: 1 },    // px the view shakes on a hard break
  hole_r:          { value: 24,   min: 10,   max: 50,   step: 1 },    // px, the gucchi (hole)
  hole_speed:      { value: 700,  min: 50,   max: 2000, step: 10 },   // px/s; faster than this a kancha skips over the gucchi
  hole_pull:       { value: 1400,  min: 0,    max: 4000, step: 25 },   // px/s/s the gucchi's lip pulls a nearby kancha in
  stop_speed:      { value: 6,    min: 1,    max: 40,   step: 1 },    // px/s below which a marble counts as stopped
  // The other kids
  ai_think:        { value: 0.9,  min: 0,    max: 4,    step: 0.1 },  // s a kid looks before flicking
  ai_slide_time:   { value: 0.5,  min: 0,    max: 2,    step: 0.05 }, // s a kid takes to slide the shooter into place
  roll_limit:      { value: 9,    min: 2,    max: 30,   step: 0.5 },  // s after which a flick is stopped and the turn ends
  ai_skill_scale:  { value: 1,    min: 0,    max: 3,    step: 0.05 }, // multiplies every kid's aiming error
  // The game's values: speeds, costs, waves, timers, the challenge's ramp. Every number a
  // designer would tune, with its unit in the comment.
};
