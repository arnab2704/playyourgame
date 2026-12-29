# Search engines: what is set up, what to do next

This folder is not deployed (see `.vercelignore`). It holds the search text for every game (`games.json`), each game's About section (`pages.json`), the script that writes both into the pages (`build.mjs`), the copy of Mohalla Match's About section it produces (`mohalla-about.html`), and this guide.

## 1. What the site now has

| Piece | Where | Why it matters |
|---|---|---|
| A clear title for every game, ~50–65 characters: "Ludo Quest – Free Ludo Game vs Computer or Friends" | each game's `<head>` | The title is the blue link in search results and the strongest hint of what the page is about. A bare "Ludo Quest" told Google nothing. |
| A description, 140–155 characters, for every game and the home page | `<meta name="description">` | Usually shown under the link. Longer ones get cut. |
| Canonical address (`https://playyourgame.online/<game>/`) | `<link rel="canonical">` | Tells Google which address is the real one, so `?lang=hi`, `?from=home` and the like aren't treated as copies. |
| Share cards (Open Graph and Twitter/X) with the game's picture and a description of it (`og:image:alt`, `twitter:image:alt`) | `og:*`, `twitter:*` | What WhatsApp, Facebook, X, Telegram and Discord show when someone pastes a link. WhatsApp sharing is likely the biggest source of players. |
| 1200 × 630 share pictures for Tuktuk Dash, Mohalla Match, Ludo Quest, Striker Saga and Rangoli Drop: the game's own artwork, a large title, the small logo and "Free games. Big breaks.", each under 130 KB | `img/share/<game>.png` | The size every big app shows as a large preview. The title and logo sit well inside the edges, and the game art sits in the middle, so it still reads when an app crops it. Other games use their 640 × 360 picture until they get a card: put `img/share/<game>.png` in place and run the script; it switches over by itself. |
| Structured data: `VideoGame` + `WebApplication`, price 0, 7 languages, genre, single or multi-player, plus a breadcrumb | JSON-LD in each game | Lets Google understand each page as a free game, and is what game rich results need (see section 4). |
| Home page structured data: `WebSite`, `Organization` (name and logo) and the list of 25 games | JSON-LD on the home page | Helps Google show the site name and logo, and see all games from one page. |
| An **About & how to play** section for every game, 180–300 words: a heading with the game's name, About, How to play, Controls (phone and keyboard), Why you'll like it, four similar games with pictures, and links to all games and the privacy page | in each game page's HTML (`<section id="about">`), opened from the game's menu (**About & how to play**) or by a link to `/<game>/#about` | The games draw on a canvas, so without it a game page had almost no text for Google to read. The section is part of the page, so Google reads it in full, but it opens as a panel over the game instead of sitting below it: every game fills the screen and can't scroll, and making the pages scroll would have changed how swipes and zoom work in all 25 games. The text is in English; the menu label is translated. |
| `sitemap.xml` (home, 25 games, privacy) with the date each last changed and its picture | site root | How Google and Bing find every page. Only the date counts; "priority" and "change frequency" are ignored by Google, so they are left out. |
| `robots.txt` | site root | Lets everything be read except `/api/` and `/admin/`, and points to the sitemap. |
| `404.html` | site root | A wrong address now shows the list of games instead of a bare error, and asks not to be indexed. |
| Old Aakhri Over address | `vercel.json` | Now a permanent (308) redirect to Mohalla Match, so any old links pass their value on. |
| `offline.html`, `/admin/` | | Marked "noindex" so they never show in search. |

Mohalla Match is built with Next.js, so the script handles it differently: it changes the title and description in place (also inside the page's own data, or React would put the old title back) and adds nothing to the page body, because React refuses to start if the body is changed from outside. Its About section is rendered by React itself instead: the script writes it to `seo/mohalla-about.html`, which is copied into the Next.js project (`D:/codebase/aakhri-over-3d/app/about.html`); `app/page.jsx` there puts it into the page at build time.

## 2. Keeping it right

- **Adding a game:** add an entry to `seo/games.json` (copy one; `title` up to about 48 characters so " | Play Your Game" still fits, `desc` 140–155 characters, `about` 2–3 plain sentences that match the game) and one to `seo/pages.json` (`about`, 3–4 `how` steps, `touch` and `keys` controls, `why`, `shot`, a few words saying what the game's picture shows, 3 `tips`, and 3 `faq` pairs of question and answer, taken only from facts the About text already states; the questions also go into the page's FAQ structured data). Each language file in `seo/lang/` needs the same `tips` and `faq` for the game, or that language page leaves them out. The game must also be in the list at the top of `nav.js`: the script takes each game's category and moods from there. Also give it a place in `KINDS` near the top of `build.mjs`: that decides its four "Play more games" links, and the script makes sure at least three other games link to every game (Google visits pages without links last). Then run `node seo/build.mjs`. It prints each title, description and About section length and warns about any outside the limits (About: 150–450 words with tips and questions; 600 for languages).
- **Changing a game's About text:** edit `seo/pages.json` and run the script. Write only what the game really does; check the controls in the game itself.
- **Mohalla Match's About section** after a change to it (the script warns "its About section is out of date"): copy `seo/mohalla-about.html` to `D:/codebase/aakhri-over-3d/app/about.html` and each `seo/mohalla-about-<code>.html` to `app/about-<code>.html` there, run `npx next build` there, replace `mohalla-match/` here with its `out/` folder, then run the script again. The export makes one page per language at `mohalla-match/<code>/` (from `app/[lang]/page.jsx`); the script turns each into `/<code>/mohalla-match/` with that language's head, and `vercel.json` redirects the export's own address there. Never add anything to the top of these pages' `<head>`: React checks it and starts over, dropping the added tags.
- **Re-copying a game from its prototype** (a new version) removes its search block: run `node seo/build.mjs` again before committing. Running it twice changes nothing, so it is always safe.
- The sitemap date comes from git: the day of the last commit that touched the game, or today if it has changes not yet committed. Run the script just before committing.

## 3. Things only you can do (about 20 minutes, once)

These need you signed in as the site owner. I can't do them for you.

1. **Google Search Console** (search.google.com/search-console)
   - Add property → **Domain** → `playyourgame.online`. It covers the bare address and `www.`, on http and https.
   - Verify with the **DNS TXT record** Google shows: in Vercel → Domains → playyourgame.online → DNS Records, add Name empty (or `@`), Type `TXT`, and the whole value Google gives, including `google-site-verification=`. The domain's name servers are Vercel's, so a record added at Fasthosts is ignored. Then press Verify; if it fails, wait 15–30 minutes and try again.
   - Sitemaps → enter `sitemap.xml` → Submit.
   - URL inspection → paste the home page address → **Request indexing**. Do the same for your 4–5 most important games (Mohalla Match, Ludo Quest, Striker Saga, Navratna, Scooter Safar). There is a small daily limit on these requests.
2. **Bing Webmaster Tools** (bing.com/webmasters): sign in and choose **Import from Google Search Console**. It copies the site and sitemap over in one step. Bing results also feed DuckDuckGo and Yahoo.
3. **Check after 3–7 days**: in Search Console, "Pages" shows what was indexed and why anything wasn't. "Enhancements" shows any structured-data problems.

You can test any page now with Google's **Rich Results Test** (search.google.com/test/rich-results) and the share cards with **opengraph.xyz** or by pasting a link into WhatsApp.

## 4. What would help most next, in order

1. **Fix ratings, then show them to Google.** Game rich results (stars under the link) need an `aggregateRating`. The site already asks players for level ratings, but live saving is broken (the Blob store isn't connected). Once ratings work, `build.mjs` can add `aggregateRating` for games with enough real ratings (say 10 or more). Never add made-up numbers: Google penalises that.
2. **Own domain: done** (playyourgame.online). `playyourgame.vercel.app` redirects to it permanently (`vercel.json`), so search engines move their listings over. Also add `www.playyourgame.online` in Vercel → Settings → Domains, redirecting to the bare address. If the domain ever changes, change `SITE` in `build.mjs`, the redirect in `vercel.json`, and run the build again.
3. **Separate addresses per language: Done for all six languages.** Each game, and the home page, has a page in each of hi, bn, or, ta, te and kn, at `/<code>/<game>/` and `/<code>/`, each with its own title, description, About section and structured data, linked to the English page with `hreflang` tags in both pages, and listed in the sitemap. The text is in `seo/lang/<code>.json`; `node seo/build.mjs` makes each page as a copy of the finished English page, with `<base href="/<game>/">` so the game finds its own files. Never edit a file under those six folders: change the English page or the language file and run the script. The address sets the language (`lang.js`), and picking another language in the menu goes back to the English address. **Before pushing more of these, have a native speaker read the language file (none of the six has been checked yet).** For a new language, copy `hi.json` to `seo/lang/<code>.json`, translate it, add the code to the address pattern in `lang.js`, `nav.js`, `count.js`, `analytics.js` and `vercel.json`, and run the script. Tamil, Telugu and Kannada join words together, so the build allows their About sections down to 120 words instead of 150. Mohalla Match is made differently (section 2, "Mohalla Match's About section"): its translated About sections are rendered by its Next.js project.
4. **Translate the About sections.** Done in English for all 25 games (section 1). Translating them is part of step 3: each language's own address would carry its own About text.
5. **Links from other sites.** These matter more than anything on the page. Good places, all free: submit the best games to web-game portals (itch.io for HTML games, CrazyGames and Poki developer submissions), post in r/WebGames and r/IndianGaming, list the site on Product Hunt and IndieDB, and share in WhatsApp and Telegram groups. One article on an Indian tech or parenting blog is worth dozens of directory links.
6. **Speed (Core Web Vitals).** Google uses page speed and stability as a ranking signal. The home page is already light. Watch "Core Web Vitals" in Search Console after a month of real visitors, and keep game pages from loading large files before the start screen.

## 5. What doesn't help (so no time goes on it)

- Keyword lists (`<meta name="keywords">`): ignored by Google since 2009.
- `priority` and `changefreq` in the sitemap: ignored by Google.
- The sitemap "ping" address: Google retired it in 2023. Submitting in Search Console, or the `Sitemap:` line in robots.txt, is how it's found now.
- `hreflang` on a single address that changes language with a button: it only works between separate addresses (step 3 above).
- Paid "SEO submission" services and link packages: at best worthless, at worst a penalty.

## 6. Sources

- Google, Software app (and VideoGame) structured data: developers.google.com/search/docs/appearance/structured-data/software-app. A `VideoGame` must also be typed as an app (`WebApplication` here) and needs a rating or review to get the rich result.
- Search Engine Roundtable on Google's VideoGame-only markup not qualifying for the rich result: seroundtable.com
- Google, Localized versions of your pages (hreflang): developers.google.com/search/docs/specialty/international/localized-versions
- Google Search Central blog, Sitemaps: lastmod and the end of the ping endpoint (June 2023): developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping
- Google, Title links and meta descriptions: developers.google.com/search/docs/appearance/title-link and /snippet
- Google, Canonical addresses: developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- Guides on SEO for browser games and game portals (canvas games needing text around them, per-game landing pages, portal backlinks): abratabia.com and dev.to articles on game-portal SEO.
