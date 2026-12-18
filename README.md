# Play Your Game

Free little browser games for a quick break: https://playyourgame.online

| Game | Folder | |
|---|---|---|
| Tuktuk Dash | `tuktuk-dash/` | Tuktuk racing through Indian streets, 8-level career |
| Navratna | `navratna/` | Gem matching with the nine navratna stones, unlimited levels |
| Garma Garam | `garma-garam/` | Food delivery by scooter across 8 Indian cities, 24 shifts |
| Scooter Safar | `scooter-safar/` | Scooter racing across 12 Indian places, each in its own season, plus free rides in any season |
| Last Light | `last-light/` | Dusk fishing off an old pier |
| Mohalla Match | `mohalla-match/` | 3D gully cricket: 4, 6 or 10-over matches vs the computer (bat and bowl) with live commentary, plus the daily Last Over chase. `aakhri-over/` only forwards old links here |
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
6. Add the game to `seo/games.json` and run `node seo/build.mjs`: its search title, description, share card and sitemap entry. See `seo/README.md`.

## Updating a game

Re-run step 1, replace the game's folder, re-add the `nav.js` script tag (step 5), run `node seo/build.mjs` (step 6), bump `CACHE` in `sw.js`.
Mohalla Match is built from `d:/codebase/aakhri-over-3d` (`npx next build`, copy `out/` here as `mohalla-match/`); its layout already loads `nav.js`.

## Try it locally

`node dev.mjs` in this folder (or `python -m http.server 8000`, without ratings and counts), then open http://localhost:8000.

## Level reviews

After a level ends, every game shows a small popup asking for 1–5 stars and up to three quick tags
(Fun, Addictive, Just right, Too easy, Too hard, Boring). `nav.js` shows the popup when a game calls
`dispatchEvent(new CustomEvent('pyg:level', { detail: { level, label } }))`. Mohalla Match and
Last Light have no hook, so `nav.js` treats their results screen as the end of a level.

- `api/reviews.js` keeps one JSON document of totals: for each game and level, the number of ratings,
  the star sum and the tag counts. It stores no names and no free text.
- **Storage:** `reviews.json` in Vercel Blob when the project has a Blob store connected
  (`BLOB_READ_WRITE_TOKEN`). When running locally, it uses `data/reviews.json`, which git ignores.
- Each player's own ratings stay in `localStorage` (`pyg-reviews`), so they are asked about each
  level only once. Ratings made offline wait in `pyg-reviews-pending` and are sent on the next visit.
- To move to a real database, replace `readDoc()` and `writeDoc()` in `api/reviews.js`.

## Who is playing what

`/admin/` is a private page: who is playing now, visitors, and for each game its visits, rounds, time and drop-off, plus languages, devices, busy hours and ratings.

- `count.js` (home page, and every game through `nav.js`) sends small anonymous messages to `api/play.js`, which adds them to daily totals. `api/admin.js` reads them. `api/_store.js` is the only file that knows the database.
- **Setup on Vercel:** connect **Upstash for Redis** to the project (it adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`), add `ADMIN_PASSWORD` (12 characters or more) under Environment Variables, then redeploy. Without the database nothing is counted and the games work as before.
- A round starts when `window.game.scene` becomes `play`, `race`, `ride` or `vs`, and finishes on a results scene or a `pyg:level` event. A new game must use one of these names, and be added to `GAMES` in `api/_store.js`.
- Days and hours are India time. Visitor numbers are estimates (within about 1%). Preview copies on Vercel keep separate counts.
- **On your computer:** `node dev.mjs` (real counts from your own play) or `node dev.mjs --demo` (made-up numbers), then open http://localhost:8000/admin/. The local password is near the top of `dev.mjs`.
- If what is counted changes, change `privacy.html` in the same release.

## Player feedback

Every game's menu (through `nav.js`) and the home page footer have **Send feedback**. In another language the home page also asks for better wording. `feedback.js` opens the box; `api/feedback.js` checks and stores the note (the newest 2000 are kept, 8 an hour from one network, 500 a day in all). Notes show on `/admin/` under **Player feedback**: mark them done or delete them, and **Copy translation fixes** gives `Game | Language | Shown | Better` lines ready to apply to `lang/src/*.txt`. It uses the same Upstash database as the play counts.

## Languages

The games are written in plain English. `lang.js` (first script in every page's `<head>`) swaps each text for the player's language as it is drawn: English, Hindi, Bengali, Odia, Tamil, Telugu and Kannada. It follows `?lang=xx`, then the language picked on the hub or in the in-game menu (`pyg-lang` in localStorage), then the device's languages.

- `lang/src/common.txt` covers the hub, the menus and words that many games share. `lang/src/<game>.txt` covers one game. A game without its own file shows the shared words translated and the rest in English.
- One line per text: `English | hi | bn | or | ta | te | kn`. `{}` stands for a number or a name; `{2}` picks the second one.
- After a change run `node lang/build.mjs`. It checks the lines and writes `lang/<code>/<name>.js`. Never edit those by hand.
- Open a page with `?lang=ta&langdebug` and read `PYG.missing` to see which texts have no translation.
