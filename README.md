# Play Your Game

Free little browser games for a quick break: https://playyourgame.vercel.app

| Game | Folder | |
|---|---|---|
| Tuktuk Dash | `tuktuk-dash/` | Tuktuk racing through Indian streets, 8-level career |
| Last Light | `last-light/` | Dusk fishing off an old pier |
| Aakhri Over | `aakhri-over/` | Daily super-over cricket chase in a 3D-style stadium; share your scorecard on WhatsApp |
| Gully Rumble | `gully-rumble/` | Cartoon street fighter: 10 original fighters, 10 Indian cities |
| Rangoli Drop | `rangoli-drop/` | Festival-night block puzzle; cleared rows grow a rangoli mandala |

Plain static files, no build step. Vercel serves the repo as it is.

## Adding a game

1. Make the player build in the studio repo: `bash .claude/scripts/one-shot-share.sh prototypes/<name>`
2. Copy `prototypes/<name>/dist/` here as `<name>/`.
3. Add a 640×360 picture as `img/<name>.jpg` and a card in `index.html`.
4. Add the picture to `SHELL` in `sw.js` and bump `CACHE` (e.g. `pyg-v2`) so phones pick up the change.

## Updating a game

Re-run step 1, replace the game's folder, bump `CACHE` in `sw.js`.

## Try it locally

`python -m http.server 8000` in this folder, then open http://localhost:8000.
