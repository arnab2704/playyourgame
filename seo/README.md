# Search engines: what is set up, what to do next

This folder is not deployed (see `.vercelignore`). It holds the search text for every game (`games.json`), the script that writes it into the pages (`build.mjs`), and this guide.

## 1. What the site now has

| Piece | Where | Why it matters |
|---|---|---|
| A clear title for every game, ~50–65 characters: "Ludo Quest – Free Ludo Game vs Computer or Friends" | each game's `<head>` | The title is the blue link in search results and the strongest hint of what the page is about. A bare "Ludo Quest" told Google nothing. |
| A description, 140–155 characters, for every game and the home page | `<meta name="description">` | Usually shown under the link. Longer ones get cut. |
| Canonical address (`https://playyourgame.online/<game>/`) | `<link rel="canonical">` | Tells Google which address is the real one, so `?lang=hi`, `?from=home` and the like aren't treated as copies. |
| Share cards (Open Graph and Twitter/X) with the game's picture | `og:*`, `twitter:*` | What WhatsApp, Facebook, X, Telegram and Discord show when someone pastes a link. WhatsApp sharing is likely the biggest source of players. |
| Structured data: `VideoGame` + `WebApplication`, price 0, 7 languages, genre, single or multi-player, plus a breadcrumb | JSON-LD in each game | Lets Google understand each page as a free game, and is what game rich results need (see section 4). |
| Home page structured data: `WebSite`, `Organization` (name and logo) and the list of 25 games | JSON-LD on the home page | Helps Google show the site name and logo, and see all games from one page. |
| A short readable description of each game, with a heading | end of each game page, hidden from view but read by screen readers | The games draw on a canvas, so without it a game page had almost no text for Google to read. It says what the game is and how it plays, matching what players see. |
| `sitemap.xml` (home, 25 games, privacy) with the date each last changed and its picture | site root | How Google and Bing find every page. Only the date counts; "priority" and "change frequency" are ignored by Google, so they are left out. |
| `robots.txt` | site root | Lets everything be read except `/api/` and `/admin/`, and points to the sitemap. |
| `404.html` | site root | A wrong address now shows the list of games instead of a bare error, and asks not to be indexed. |
| Old Aakhri Over address | `vercel.json` | Now a permanent (308) redirect to Mohalla Match, so any old links pass their value on. |
| `offline.html`, `/admin/` | | Marked "noindex" so they never show in search. |

Mohalla Match is built with Next.js, so the script handles it differently: it changes the title and description in place (also inside the page's own data, or React would put the old title back) and adds nothing to the page body. React refuses to start if the body is changed.

## 2. Keeping it right

- **Adding a game:** add an entry to `seo/games.json` (copy one; `title` up to about 48 characters so " | Play Your Game" still fits, `desc` 140–155 characters, `about` 2–3 plain sentences that match the game), then run `node seo/build.mjs`. It prints each title and description length and warns about any outside the limits.
- **Re-copying a game from its prototype** (a new version) removes its search block: run `node seo/build.mjs` again before committing. Running it twice changes nothing, so it is always safe.
- The sitemap date comes from git: the day of the last commit that touched the game, or today if it has changes not yet committed. Run the script just before committing.

## 3. Things only you can do (about 20 minutes, once)

These need you signed in as the site owner. I can't do them for you.

1. **Google Search Console** (search.google.com/search-console)
   - Add property → **URL prefix** → `https://playyourgame.online/` (the simplest choice: verify with the HTML tag).
   - Verify with **HTML tag**: Google gives you a `<meta name="google-site-verification" ...>` line. Send it to me and I'll add it to the home page, or paste it into `index.html` inside `<head>` yourself, then deploy and press Verify.
   - Sitemaps → enter `sitemap.xml` → Submit.
   - URL inspection → paste the home page address → **Request indexing**. Do the same for your 4–5 most important games (Mohalla Match, Ludo Quest, Striker Saga, Navratna, Scooter Safar). There is a small daily limit on these requests.
2. **Bing Webmaster Tools** (bing.com/webmasters): sign in and choose **Import from Google Search Console**. It copies the site and sitemap over in one step. Bing results also feed DuckDuckGo and Yahoo.
3. **Check after 3–7 days**: in Search Console, "Pages" shows what was indexed and why anything wasn't. "Enhancements" shows any structured-data problems.

You can test any page now with Google's **Rich Results Test** (search.google.com/test/rich-results) and the share cards with **opengraph.xyz** or by pasting a link into WhatsApp.

## 4. What would help most next, in order

1. **Fix ratings, then show them to Google.** Game rich results (stars under the link) need an `aggregateRating`. The site already asks players for level ratings, but live saving is broken (the Blob store isn't connected). Once ratings work, `build.mjs` can add `aggregateRating` for games with enough real ratings (say 10 or more). Never add made-up numbers: Google penalises that.
2. **Own domain: done** (playyourgame.online). `playyourgame.vercel.app` redirects to it permanently (`vercel.json`), so search engines move their listings over. Also add `www.playyourgame.online` in Vercel → Settings → Domains, redirecting to the bare address. If the domain ever changes, change `SITE` in `build.mjs`, the redirect in `vercel.json`, and run the build again.
3. **Separate addresses per language, for search in Indian languages.** Today the language switches on the same address, so Google only ever sees the English page. To appear for searches typed in Hindi, Bengali, Tamil and so on, each language needs its own address (for example `/hi/ludo-quest/`) with its own translated title and description, linked with `hreflang` tags. This is the biggest growth step but also real work: one translated `games.json` entry per language, plus a small change so the address sets the language. Worth doing once the native-speaker corrections are in.
4. **A little more text per game.** A short visible "How to play" section under each game's start screen (3–5 lines, also translated) helps both players and search. Pages with real, useful text rank better than pages that are only a canvas.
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
