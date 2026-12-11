// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do short breaks stay fun when you clear rows and sometimes chase same-colour rows, and does watching the mandala grow pull the player into one more round?
// Date: 2026-12-11
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music_volume: { value: 0.35, min: 0, max: 1, step: 0.05 },   // music level under the sound effects
  music_bpm: { value: 84, min: 50, max: 160, step: 1 },          // music tempo at level 1 (beats a minute)
  music_bpm_per_level: { value: 4, min: 0, max: 12, step: 1 },   // tempo added each level

  // Falling and locking
  gravity_scale: { value: 1, min: 0.3, max: 2, step: 0.05 },     // x the standard seconds-per-row curve (lower = faster)
  soft_drop_rate: { value: 22, min: 5, max: 60, step: 1 },       // rows a second while Down is held
  lock_delay: { value: 0.5, min: 0.1, max: 1.5, step: 0.05 },    // seconds a grounded block waits before it locks
  lock_resets: { value: 15, min: 0, max: 30, step: 1 },          // moves/rotations that may restart the lock delay
  das: { value: 0.16, min: 0.05, max: 0.4, step: 0.01 },         // seconds a held side key waits before repeating
  arr: { value: 0.045, min: 0.01, max: 0.15, step: 0.005 },      // seconds between repeated side moves

  // Colours and pure rows
  colours: { value: 4, min: 2, max: 4, step: 1 },                // powder colours in play
  colour_streak: { value: 0.3, min: 0, max: 0.9, step: 0.05 },   // chance a block keeps the last block's colour
  pure_mult: { value: 3, min: 1, max: 6, step: 0.5 },            // score multiplier for a clear with a pure row
  pure_hint_cells: { value: 4, min: 2, max: 9, step: 1 },        // same-colour cells in a row before its side marker shows

  // Scoring and levels
  line_score_1: { value: 100, min: 0, max: 1000, step: 10 },     // points x level for 1 row
  line_score_2: { value: 300, min: 0, max: 2000, step: 10 },     // for 2 rows at once
  line_score_3: { value: 500, min: 0, max: 3000, step: 10 },     // for 3 rows
  line_score_4: { value: 800, min: 0, max: 4000, step: 10 },     // for 4 rows
  soft_drop_points: { value: 1, min: 0, max: 5, step: 1 },       // points per row soft-dropped
  hard_drop_points: { value: 2, min: 0, max: 5, step: 1 },       // points per row hard-dropped
  rows_per_level: { value: 10, min: 4, max: 20, step: 1 },       // rows to finish a mandala and go up a level

  // Feel
  clear_time: { value: 0.38, min: 0.1, max: 1, step: 0.02 },     // seconds a cleared row flashes before it goes
  petal_flight: { value: 0.7, min: 0.2, max: 1.5, step: 0.05 },  // seconds a petal flies to the mandala
  bloom_time: { value: 2.6, min: 1, max: 5, step: 0.1 },         // seconds a finished mandala shows off with fireworks
  hint_pieces: { value: 7, min: 0, max: 20, step: 1 },           // blocks the control hint stays for
};
