# Play Your Game

Free little browser games for a quick break: https://playyourgame.vercel.app

| Game | Folder | |
|---|---|---|
| Tuktuk Dash | `tuktuk-dash/` | Tuktuk racing through Indian streets, 8-level career |
| Last Light | `last-light/` | Dusk fishing off an old pier |
| Mohalla Match | `mohalla-match/` | 3D gully cricket: 4, 6 or 10-over matches vs the computer (bat and bowl) with Hindi commentary, plus the daily Aakhri Over chase. `aakhri-over/` only forwards old links here |
| Striker Saga | `striker-saga/` | Carrom: a daily trick-shot board with par, plus matches vs the computer or 2 players on one phone |
| Ludo Quest | `ludo-quest/` | Ludo: 8 levels of smarter computer players, or 2-4 players and bots on one screen |
| Chhota Chef | `chhota-chef/` | Desi kitchen cooking: nine hands-on steps across 8 dishes, a daily special with a twist, streaks, coins and a kitchen shop |
| Gyaan Yatra | `gyaan-yatra/` | Quiz: 25 levels and 250 questions on the Ramayana, Mahabharata, devi-devta, festivals, tirthas, scriptures, Indian history and general knowledge; a fact after every answer, a daily quiz, streaks and a fact collection |
| Gudiya Ki Shaadi | `gudiya-ki-shaadi/` | Doll dress-up: 10 family functions judged by the host on colour, style and shringaar, a daily look, streaks, outfits to buy and a photo album |
| Gudiya Ghar | `gudiya-ghar/` | Dollhouse decorating: 8 visitor and festival rooms judged by the visitor, a daily colour, streaks and decorations to buy |
| Murga Jhapat | `murga-jhapat/` | The desi playground cock fight: hop on one leg and shove 8 kids out of the chalk circle |
| Kanche | `kanche/` | Marbles, carrom-style: flick kanche out of the ring and into the gucchi, and beat three kids, across 8 levels |
| Gulel | `gulel/` | Slingshot: knock down mangoes, tin-can towers and matkas across 8 levels |
| Lakshya | `lakshya/` | Archery: hold to draw, read wind and drop, 8 desi ranges with moving targets |
| Mela Darts | `mela-darts/` | Darts: mela balloon stalls, dartboard challenges, 301 vs computer |
| Drone Rush | `drone-rush/` | 3D drone racing through gates: 6 tracks, 3 rivals, centre-ring boost |
| Gully Rumble | `gully-rumble/` | Cartoon street fighter: 10 original fighters, 10 Indian cities |
| Rangoli Drop | `rangoli-drop/` | Festival-night block puzzle; cleared rows grow a rangoli mandala |

Plain static files, no build step. Vercel serves the repo as it is.

## Adding a game

1. Make the player build in the studio repo: `bash .claude/scripts/one-shot-share.sh prototypes/<name>`
2. Copy `prototypes/<name>/dist/` here as `<name>/`.
3. Add a 640×360 picture as `img/<name>.jpg` and a card in `index.html`.
4. Add the picture to `SHELL` in `sw.js` and bump `CACHE` (e.g. `pyg-v2`) so phones pick up the change.
5. Add `<script src="/nav.js" defer></script>` before `</body>` in the game's `index.html`, and add the game to `GAMES` in `nav.js`.
   That is the in-game "Games" button (back to the hub or on to another game). It hides while `window.game.scene` is `play`, `race` or `vs`.

## Updating a game

Re-run step 1, replace the game's folder, re-add the `nav.js` script tag (step 5), bump `CACHE` in `sw.js`.
Mohalla Match is built from `d:/codebase/aakhri-over-3d` (`npx next build`, copy `out/` here as `mohalla-match/`); its layout already loads `nav.js`.

## Try it locally

`python -m http.server 8000` in this folder, then open http://localhost:8000.
