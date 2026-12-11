// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do ten fighters, each with its own special and city flavour, make picking who and where worth it, and does the fight feel punchy enough for a two-minute break?
// Date: 2026-12-11
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music_volume: { value: 0.32, min: 0, max: 1, step: 0.05 },   // fight loop under the effects
  music_bpm: { value: 132, min: 80, max: 180, step: 1 },        // fight loop tempo

  // Rounds
  round_time: { value: 60, min: 20, max: 99, step: 1 },         // seconds a round lasts
  rounds_to_win: { value: 2, min: 1, max: 3, step: 1 },         // round wins that take the match
  max_health: { value: 100, min: 40, max: 200, step: 5 },       // health each fighter starts a round with

  // Movement (pixels and seconds; fighter speed multiplies walk)
  walk_speed: { value: 230, min: 100, max: 400, step: 10 },     // px/s forward
  back_speed: { value: 0.75, min: 0.4, max: 1, step: 0.05 },    // x walk speed when walking back
  jump_velocity: { value: 980, min: 600, max: 1400, step: 20 }, // px/s up at take-off
  gravity: { value: 2600, min: 1200, max: 4000, step: 50 },     // px/s/s
  jump_drift: { value: 1.15, min: 0.5, max: 2, step: 0.05 },    // x walk speed sideways in a jump

  // Attacks (seconds; damage before the fighter's power)
  light_damage: { value: 5, min: 1, max: 15, step: 1 },
  heavy_damage: { value: 10, min: 4, max: 25, step: 1 },
  low_damage: { value: 4, min: 1, max: 12, step: 1 },           // crouching poke
  sweep_damage: { value: 8, min: 2, max: 20, step: 1 },         // crouching heavy, knocks down
  air_damage: { value: 8, min: 2, max: 20, step: 1 },           // jump attack (block it standing)
  special_damage: { value: 13, min: 5, max: 30, step: 1 },      // most specials; multi-hit ones split it
  light_startup: { value: 0.07, min: 0.02, max: 0.2, step: 0.01 },
  light_recovery: { value: 0.14, min: 0.05, max: 0.4, step: 0.01 },
  heavy_startup: { value: 0.2, min: 0.08, max: 0.4, step: 0.01 },
  heavy_recovery: { value: 0.32, min: 0.1, max: 0.6, step: 0.01 },
  heavy_block_punish: { value: 0.18, min: 0, max: 0.5, step: 0.01 }, // extra recovery when a heavy is blocked
  light_hitstun: { value: 0.24, min: 0.1, max: 0.5, step: 0.01 },
  heavy_hitstun: { value: 0.38, min: 0.15, max: 0.8, step: 0.01 },
  blockstun: { value: 0.14, min: 0.05, max: 0.4, step: 0.01 },
  chip_damage: { value: 0.15, min: 0, max: 0.5, step: 0.05 },   // share of a special's damage that goes through a block
  knockback: { value: 150, min: 40, max: 400, step: 10 },       // px/s push on a hit (heavy is 1.8x)
  hitstop: { value: 0.07, min: 0, max: 0.2, step: 0.01 },       // freeze on a hit (heavy 1.5x)
  combo_scaling: { value: 0.1, min: 0, max: 0.3, step: 0.02 },  // damage lost per extra hit in a combo
  knockdown_time: { value: 0.8, min: 0.3, max: 1.5, step: 0.05 },
  special_cooldown: { value: 1.2, min: 0.3, max: 3, step: 0.1 },
  projectile_speed: { value: 520, min: 200, max: 900, step: 20 },

  // Inputs
  input_buffer: { value: 0.13, min: 0, max: 0.3, step: 0.01 },  // a press this early still comes out
  motion_window: { value: 0.35, min: 0.1, max: 0.7, step: 0.05 }, // down, then forward + attack within this

  // The computer rival (index 0 easy, 1 normal, 2 hard)
  cpu_react_easy: { value: 0.42, min: 0.1, max: 0.8, step: 0.02 },   // seconds before it sees what you did
  cpu_react_normal: { value: 0.27, min: 0.1, max: 0.8, step: 0.02 },
  cpu_react_hard: { value: 0.16, min: 0.05, max: 0.8, step: 0.02 },
  cpu_block_easy: { value: 0.15, min: 0, max: 1, step: 0.05 },       // chance it blocks an attack it saw
  cpu_block_normal: { value: 0.42, min: 0, max: 1, step: 0.05 },
  cpu_block_hard: { value: 0.68, min: 0, max: 1, step: 0.05 },
  cpu_aggro_easy: { value: 0.35, min: 0, max: 1, step: 0.05 },       // chance it attacks when in range
  cpu_aggro_normal: { value: 0.55, min: 0, max: 1, step: 0.05 },
  cpu_aggro_hard: { value: 0.75, min: 0, max: 1, step: 0.05 },

  // Fighters: power (x damage), speed (x walk), reach (extra px on prop attacks)
  raju_power: { value: 1.0, min: 0.6, max: 1.5, step: 0.05 }, raju_speed: { value: 1.0, min: 0.6, max: 1.5, step: 0.05 }, raju_reach: { value: 10, min: 0, max: 80, step: 5 },
  vikram_power: { value: 1.0, min: 0.6, max: 1.5, step: 0.05 }, vikram_speed: { value: 1.0, min: 0.6, max: 1.5, step: 0.05 }, vikram_reach: { value: 40, min: 0, max: 80, step: 5 },
  ananya_power: { value: 0.95, min: 0.6, max: 1.5, step: 0.05 }, ananya_speed: { value: 1.15, min: 0.6, max: 1.5, step: 0.05 }, ananya_reach: { value: 0, min: 0, max: 80, step: 5 },
  chotu_power: { value: 0.85, min: 0.6, max: 1.5, step: 0.05 }, chotu_speed: { value: 1.3, min: 0.6, max: 1.5, step: 0.05 }, chotu_reach: { value: 0, min: 0, max: 80, step: 5 },
  meera_power: { value: 1.0, min: 0.6, max: 1.5, step: 0.05 }, meera_speed: { value: 1.05, min: 0.6, max: 1.5, step: 0.05 }, meera_reach: { value: 55, min: 0, max: 80, step: 5 },
  salim_power: { value: 1.15, min: 0.6, max: 1.5, step: 0.05 }, salim_speed: { value: 0.85, min: 0.6, max: 1.5, step: 0.05 }, salim_reach: { value: 20, min: 0, max: 80, step: 5 },
  hetal_power: { value: 0.9, min: 0.6, max: 1.5, step: 0.05 }, hetal_speed: { value: 1.2, min: 0.6, max: 1.5, step: 0.05 }, hetal_reach: { value: 15, min: 0, max: 80, step: 5 },
  bajrang_power: { value: 1.3, min: 0.6, max: 1.5, step: 0.05 }, bajrang_speed: { value: 0.75, min: 0.6, max: 1.5, step: 0.05 }, bajrang_reach: { value: 0, min: 0, max: 80, step: 5 },
  rani_power: { value: 0.95, min: 0.6, max: 1.5, step: 0.05 }, rani_speed: { value: 1.1, min: 0.6, max: 1.5, step: 0.05 }, rani_reach: { value: 5, min: 0, max: 80, step: 5 },
  mirza_power: { value: 1.0, min: 0.6, max: 1.5, step: 0.05 }, mirza_speed: { value: 0.95, min: 0.6, max: 1.5, step: 0.05 }, mirza_reach: { value: 10, min: 0, max: 80, step: 5 },
};
