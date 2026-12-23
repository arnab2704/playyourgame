// PROTOTYPE - NOT FOR PRODUCTION
// Desi Defenders 3D sample level: every tuning value the game reads. Each has value, min, max and step.
window.CONFIG = {
  seed: { value: 7, min: 1, max: 99999, step: 1 },

  // the defender
  moveSpeed: { value: 5.4, min: 2, max: 10, step: 0.1 },
  sprintMul: { value: 1.5, min: 1, max: 2.5, step: 0.05 },
  jumpSpeed: { value: 5.8, min: 3, max: 9, step: 0.1 },
  gravity: { value: 15, min: 6, max: 30, step: 0.5 },
  playerHP: { value: 100, min: 20, max: 300, step: 5 },
  lookSensitivity: { value: 0.0024, min: 0.0005, max: 0.01, step: 0.0001 },      // radians per mouse pixel
  touchLookSensitivity: { value: 0.0055, min: 0.001, max: 0.02, step: 0.0005 }, // radians per finger pixel

  // weapons
  fireRate: { value: 7, min: 1, max: 20, step: 0.5 },        // bolts a second while held
  boltSpeed: { value: 70, min: 20, max: 150, step: 1 },
  boltDamage: { value: 1, min: 1, max: 5, step: 1 },
  swordRange: { value: 3.2, min: 1.5, max: 6, step: 0.1 },
  swordArc: { value: 1.25, min: 0.4, max: 3.1, step: 0.05 },  // half-angle in radians in front of the defender
  swordDamage: { value: 3, min: 1, max: 10, step: 1 },
  swordCooldown: { value: 0.45, min: 0.1, max: 2, step: 0.05 },

  // the Grahi
  alienHP: { value: 3, min: 1, max: 10, step: 1 },
  alienSpeed: { value: 2.6, min: 0.5, max: 6, step: 0.1 },
  alienAggroRange: { value: 32, min: 10, max: 80, step: 1 },
  alienKeepDistance: { value: 7, min: 2, max: 20, step: 0.5 },
  orbSpeed: { value: 11, min: 4, max: 30, step: 0.5 },
  orbDamage: { value: 9, min: 1, max: 40, step: 1 },
  alienFireMin: { value: 1.8, min: 0.5, max: 6, step: 0.1 },
  alienFireMax: { value: 3.2, min: 0.5, max: 8, step: 0.1 },
  streetAliens: { value: 4, min: 0, max: 10, step: 1 },
  portalAliens: { value: 8, min: 1, max: 30, step: 1 },
  maxAliensAlive: { value: 4, min: 1, max: 12, step: 1 },
  spawnEvery: { value: 2.6, min: 0.5, max: 10, step: 0.1 },
  coreHP: { value: 24, min: 5, max: 100, step: 1 },

  // looks and speed
  bloomStrength: { value: 0.75, min: 0, max: 2, step: 0.05 },
  pixelRatioMax: { value: 1.5, min: 0.5, max: 3, step: 0.25 },
  grassCount: { value: 9000, min: 0, max: 30000, step: 500 },
  grassCountPhone: { value: 4500, min: 0, max: 20000, step: 500 },
};
