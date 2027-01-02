// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-30
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music_volume: { value: 0.8, min: 0, max: 1, step: 0.05 },       // tanpura, flute, drums and the Om chant

  // Movement
  run_speed: { value: 6.4, min: 3, max: 12, step: 0.1 },        // m/s
  sprint_speed: { value: 9.6, min: 5, max: 16, step: 0.1 },     // m/s, Shift held after a dodge
  travel_sprint: { value: 13, min: 5, max: 22, step: 0.5 },     // m/s, the same sprint with no enemy near
  accel: { value: 48, min: 10, max: 120, step: 1 },             // m/s2
  turn_rate: { value: 15, min: 4, max: 30, step: 0.5 },         // 1/s
  jump_speed: { value: 8.6, min: 5, max: 14, step: 0.1 },       // m/s
  gravity: { value: 23, min: 10, max: 45, step: 0.5 },          // m/s2
  dodge_speed: { value: 14.5, min: 6, max: 24, step: 0.5 },     // m/s at the start
  dodge_time: { value: 0.44, min: 0.2, max: 0.8, step: 0.01 },  // s
  dodge_safe: { value: 0.32, min: 0.1, max: 0.6, step: 0.01 },  // s of invulnerability
  perfect_window: { value: 0.2, min: 0.05, max: 0.4, step: 0.01 }, // s
  slow_time: { value: 1.3, min: 0, max: 3, step: 0.1 },         // s of slow time on a perfect dodge
  slow_scale: { value: 0.22, min: 0.05, max: 1, step: 0.01 },   // speed of the world in slow time

  // Camera
  mouse_speed: { value: 1, min: 0.2, max: 3, step: 0.05 },
  touch_look: { value: 2.6, min: 0.5, max: 6, step: 0.1 },      // how far the view turns when a thumb drags across a phone
  cam_dist: { value: 5.4, min: 3, max: 10, step: 0.1 },         // m
  detail_distance: { value: 6.5, min: 2, max: 30, step: 0.5 },  // m: beyond it figures use their light models, faces from half of it
  gloom: { value: 1, min: 0, max: 1, step: 0.1 },               // how dark and foggy it gets where rakshasas are
  heal_time: { value: 9, min: 2, max: 40, step: 1 },            // s for a land to flower once its lord falls
  forest_weather: { value: 1, min: 0, max: 1, step: 0.1 },      // rain, falling leaves, butterflies; 0 = none
  film: { value: 1, min: 0, max: 1, step: 0.5 },                // the film look: 1 = glow, sun rays and colour, 0.5 = colour only, 0 = none (fastest)
  forest_grass: { value: 1, min: 0.2, max: 1, step: 0.1 },      // how thick the grass stands; less is faster
  forest_near: { value: 40, min: 24, max: 70, step: 2 },        // m within which trees are drawn whole; less is faster
  portrait_wait: { value: 5, min: 0, max: 30, step: 0.5 },      // s of rest before the camera comes round to his face; 0 = never
  cam_shake: { value: 1, min: 0, max: 2, step: 0.05 },

  // Blade and bow
  blade_damage: { value: 14, min: 4, max: 40, step: 1 },
  hit_stop: { value: 0.065, min: 0, max: 0.2, step: 0.005 },    // s
  arrow_damage: { value: 30, min: 5, max: 80, step: 1 },        // full draw
  draw_time: { value: 0.6, min: 0.2, max: 1.5, step: 0.05 },    // s to full draw
  arrow_speed: { value: 58, min: 20, max: 120, step: 1 },       // m/s
  stream_rate: { value: 9, min: 2, max: 20, step: 0.5 },        // arrows per second from the endless quiver
  stream_damage: { value: 9, min: 1, max: 40, step: 0.5 },      // each

  // The gifted arrows: a full draw looses the chosen one
  divine_cooldown: { value: 5, min: 0, max: 20, step: 0.5 },    // s until the same one is ready again
  agni_arrow: { value: 62, min: 10, max: 200, step: 1 },
  vayu_arrow: { value: 46, min: 10, max: 200, step: 1 },
  varuna_arrow: { value: 30, min: 5, max: 200, step: 1 },
  indra_arrow: { value: 54, min: 10, max: 200, step: 1 },       // the first; each leap a little less
  naga_damage: { value: 22, min: 5, max: 100, step: 1 },        // each of five

  // Astras
  energy_per_hit: { value: 3, min: 0, max: 20, step: 0.5 },     // of 100
  energy_regen: { value: 1.6, min: 0, max: 10, step: 0.1 },     // per second
  astra_cost: { value: 33, min: 0, max: 100, step: 1 },
  ult_per_hit: { value: 1.1, min: 0, max: 10, step: 0.1 },      // of 100
  agni_damage: { value: 82, min: 10, max: 200, step: 1 },
  vayu_damage: { value: 11, min: 1, max: 60, step: 1 },         // per pulse
  vayu_time: { value: 3.2, min: 1, max: 8, step: 0.1 },         // s
  varuna_damage: { value: 26, min: 5, max: 120, step: 1 },
  varuna_heal: { value: 28, min: 0, max: 100, step: 1 },
  rain_damage: { value: 11, min: 1, max: 60, step: 1 },         // per pulse, eleven pulses
  rain_radius: { value: 8.5, min: 4, max: 16, step: 0.5 },      // m
  brahma_damage: { value: 260, min: 50, max: 900, step: 10 },

  // Kavacha, the dome, and the Arrow of Kala, the black sun
  dome_time: { value: 3.4, min: 1, max: 10, step: 0.1 },        // s
  dome_radius: { value: 3.2, min: 2, max: 7, step: 0.1 },       // m
  dome_push: { value: 8, min: 0, max: 60, step: 1 },            // to each enemy it shoves aside
  dome_burst: { value: 34, min: 0, max: 200, step: 1 },         // when it bursts
  dome_return: { value: 1.6, min: 0, max: 5, step: 0.1 },       // times the damage it stopped, added to the burst
  hole_time: { value: 2.8, min: 1, max: 8, step: 0.1 },         // s
  hole_radius: { value: 11, min: 4, max: 25, step: 0.5 },       // m it pulls from
  hole_damage: { value: 9, min: 1, max: 60, step: 1 },          // per pulse, ten pulses
  hole_burst: { value: 58, min: 0, max: 300, step: 1 },         // when it closes
  hit_jolt: { value: 1, min: 0, max: 2, step: 0.05 },           // how far a blow bends the body that takes it
  power_cam: { value: 1, min: 0, max: 1, step: 0.05 },          // the camera's own move for each power; 0 turns it off
  power_slow: { value: 0.45, min: 0.1, max: 1, step: 0.05 },    // speed of the world while it does

  // Falling bodies and broken things (Jolt): they follow the fight and never change it
  fall_force: { value: 7, min: 0, max: 25, step: 0.5 },         // m/s given to a fallen rakshasa
  body_time: { value: 2.4, min: 0.5, max: 12, step: 0.1 },      // s a body lies before it burns away
  debris_time: { value: 7, min: 1, max: 30, step: 0.5 },        // s before broken pieces vanish

  // The challenge
  player_hp: { value: 100, min: 20, max: 300, step: 5 },
  enemy_damage: { value: 1.25, min: 0, max: 3, step: 0.05 },       // multiplies every enemy hit
  enemy_hp: { value: 1.3, min: 0.2, max: 3, step: 0.05 },         // multiplies every enemy's health
  pilgrim_damage: { value: 0.55, min: 0.1, max: 1, step: 0.05 },   // the gentler challenge: enemy hits times this
  pilgrim_health: { value: 0.8, min: 0.3, max: 1, step: 0.05 },    // and enemy health times this
  legend_damage: { value: 1.45, min: 1, max: 3, step: 0.05 },      // the harder one
  legend_health: { value: 1.25, min: 1, max: 3, step: 0.05 },
  attackers: { value: 3, min: 1, max: 6, step: 1 },             // melee enemies striking at once
  commit: { value: 0.35, min: 0, max: 1, step: 0.05 },          // how far into a wind-up light hits stop interrupting it
  viradha_hp: { value: 900, min: 200, max: 4000, step: 50 },
  dushana_hp: { value: 1150, min: 200, max: 4000, step: 50 },
  trishira_hp: { value: 1050, min: 200, max: 4000, step: 50 },
  kumbha_hp: { value: 1000, min: 200, max: 4000, step: 20 },
  nikumbha_hp: { value: 1080, min: 200, max: 4000, step: 20 },
  mourn_heal: { value: 0.2, min: 0, max: 1, step: 0.05 },       // of his health, when his brother falls
  oath_every: { value: 24, min: 8, max: 90, step: 1 },          // s between the brothers' shared blow
  pillar_stun: { value: 3.4, min: 0.5, max: 8, step: 0.1 },     // s, when a charge meets a pillar
  pillar_damage: { value: 90, min: 0, max: 400, step: 5 },
  khara_hp: { value: 1500, min: 200, max: 4000, step: 50 },
};
