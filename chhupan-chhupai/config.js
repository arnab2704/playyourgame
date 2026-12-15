// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is seeking hiders who can race you to base, and hiding then sneaking to base for dhappa, fun for a ten-minute session?
// Date: 2026-12-14
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Moving (world units per second; a figure is about 56 units tall) ----
  walk_speed:   { value: 165, min: 80, max: 300, step: 5 },   // the player walking (quiet)
  run_speed:    { value: 275, min: 120, max: 450, step: 5 },  // the player running (loud)
  sakhi_speed:  { value: 215, min: 100, max: 400, step: 5 },  // a sakhi dashing to a spot or the base
  view_size:    { value: 780, min: 480, max: 1400, step: 20 }, // world units on the screen's short side

  // ---- Seeking (Krishna is the player) ----
  count_time:   { value: 3.5, min: 1, max: 8, step: 0.5 },    // seconds Krishna counts before the search
  search_reach: { value: 78, min: 40, max: 160, step: 2 },    // how close to a hiding place Space can search it
  search_time:  { value: 0.4, min: 0.1, max: 1.5, step: 0.05 }, // seconds a search takes (Krishna peeks)
  tag_reach:    { value: 44, min: 20, max: 100, step: 2 },    // touching a running sakhi at this distance finds her
  hint_every:   { value: 4.5, min: 1.5, max: 12, step: 0.5 }, // seconds between one hider's payal jingles (average)
  hint_range:   { value: 460, min: 150, max: 1200, step: 10 }, // payal rings only show and sound within this
  footprint_life: { value: 24, min: 0, max: 90, step: 1 },    // seconds the footprints from the base last
  flute_uses:   { value: 3, min: 0, max: 9, step: 1 },        // flute plays per seek level
  flute_range:  { value: 600, min: 200, max: 1500, step: 20 }, // hiders within this giggle (gold notes rise)
  flute_nerves: { value: 0.35, min: 0, max: 1, step: 0.05 },  // how much the flute raises a hider's urge to run
  sneak_check:  { value: 1.0, min: 0.25, max: 4, step: 0.25 }, // seconds between a hider's "run for it?" thoughts
  sneak_mult:   { value: 1.0, min: 0, max: 3, step: 0.1 },    // scales every level's sneak chance
  sneak_far:    { value: 380, min: 100, max: 1000, step: 10 }, // a hider runs only when Krishna is this far from the base
  sneak_gap:    { value: 300, min: 80, max: 900, step: 10 },  // ...and this far from her
  look_away:    { value: 75, min: 20, max: 180, step: 5 },    // ...and looking at least this many degrees away from her
  nerves_near:  { value: 150, min: 40, max: 400, step: 10 },  // Krishna this close (not searching) unsettles a hider
  run_noise:    { value: 300, min: 0, max: 800, step: 10 },   // running is heard this far (hiders get nervous)
  base_radius:  { value: 62, min: 30, max: 140, step: 2 },    // the base circle under the kadamba tree
  sun_mult:     { value: 1.0, min: 0.4, max: 3, step: 0.05 }, // scales every seek level's time to sunset

  // ---- Hiding (Radha is the player; Krishna seeks) ----
  hide_count:   { value: 10, min: 3, max: 25, step: 0.5 },    // seconds Krishna counts while you hide
  k_speed:      { value: 120, min: 50, max: 300, step: 5 },   // Krishna's walking speed (levels scale it)
  k_sight:      { value: 290, min: 100, max: 700, step: 10 }, // how far Krishna's gaze reaches
  k_cone:       { value: 52, min: 20, max: 120, step: 2 },    // the width of his gaze in degrees
  k_peek:       { value: 0.8, min: 0.2, max: 3, step: 0.1 },  // seconds he spends checking one hiding place
  k_look:       { value: 1.6, min: 0.3, max: 5, step: 0.1 },  // seconds he looks around where he heard you
  k_hear_run:   { value: 270, min: 0, max: 800, step: 10 },   // he hears you running this far
  k_hear_walk:  { value: 70, min: 0, max: 400, step: 5 },     // ...and walking this far
  k_guard:      { value: 1.0, min: 0, max: 3, step: 0.1 },    // scales how often he returns to guard the base
  suspicion_up: { value: 1.7, min: 0.3, max: 6, step: 0.1 },  // meter fill per second in his gaze (faster up close)
  suspicion_down: { value: 0.5, min: 0.05, max: 3, step: 0.05 }, // meter drain per second out of sight

  // ---- Look ----
  paper_grain:  { value: 0.5, min: 0, max: 1, step: 0.05 },   // paper texture over the scene (0 hides it)
};
