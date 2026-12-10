# Game brief: Last Light

**In your words:** "a fishing game where the rare fish only bite at dusk"

**Question:** Does a short dusk window you can see coming make waiting, timing and casting
feel like a real decision, rather than idle time between bites?

**Pitch:** You fish off an old pier across five levels, one evening per level. Common fish bite
all afternoon, a catfish comes out at night, and two rare fish, the Duskfin and the Ember Pike,
bite only during the brief dusk hour. Fill your five-fish journal before the fifth level ends.

## Goal & fail state
- Goal: log all five species in the journal.
- Fail: soft. Five levels (15:00 to 23:00 each). When the fifth ends, the results screen shows
   what you caught and you can try again. No lives.
- Score: total weight landed.

## Level progression
- Each level is one evening; the dusk window and species habitats stay the same.
- Each level raises difficulty by 10%: bites happen less often, dip windows get shorter, and fish
   pull harder during fights.
- Consecutive landed fish build a catch streak. Spooked or escaped fish break it; each angler's
   best streak is saved with their fishing log.

## Core loop
1. **Cast:** hold Space, a power meter swings back and forth; release to cast. Further out is
   deeper water (shallows, open water, the drop-off).
2. **Wait:** the bobber sits. A fish nibbles one to three times (small twitches), then the bobber
   **dips**. Strike (Space) on the dip to hook it. Striking on a nibble spooks the fish. Striking
   with nothing biting reels the line in.
3. **Fight:** hold Space to reel; tension rises. Let go and tension drops but the fish takes line.
   Over-tension snaps the line; if the fish runs out of line, it escapes. Fish tire as you fight them.
4. **Time:** the clock runs. Hold F to fast-forward while the line is idle or waiting, so you can
   choose to skip ahead to dusk.

## The dusk rule
- Golden hour (18:30 to 19:30): rings and shadows start to show over open water, as a hint.
- **Dusk (19:30 to 20:30): the only time the Duskfin (open water or drop-off) and the Ember Pike
  (drop-off only) bite.** Shallows give only common fish, even at dusk.
- Night (20:30 to 23:00): the Mudcat feeds anywhere.
- Rare fish nibble more often, give a shorter dip to strike on, and fight harder.

## Species
| Fish | When | Where |
|---|---|---|
| Reedfin | afternoon, dusk, night | anywhere, mostly shallows |
| Stripe Perch | afternoon, dusk | open water, drop-off |
| Mudcat | night | anywhere |
| Duskfin (rare) | dusk only | open water, drop-off |
| Ember Pike (rare) | dusk only | drop-off |

## Look
2D side view in Canvas, flat painted silhouettes. The sky, water and light shift continuously
with the clock: blue afternoon, amber golden hour, violet dusk, deep blue night with stars and
fireflies. Each fish has its own shape.

## Controls
Keyboard: Space: cast (hold/release), strike, reel (hold) · F: fast-forward time (hold) · P or Esc: pause ·
M: mute · Enter: start / restart
Touch: hold and release Action to cast, tap Action on the dip to strike, hold Action to reel ·
hold Fast-forward to skip time · Pause and Mute buttons

## Out of scope
Bait, shops, upgrades, boats, weather, saving between sessions.
