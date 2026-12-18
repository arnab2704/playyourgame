// Search engine set-up. Run `node seo/build.mjs` after adding a game or changing seo/games.json.
// It rewrites the <!-- seo --> block in the head of each game page and of the home page (title, description,
// canonical, social cards, structured data), adds a short readable description of each game for search engines
// and screen readers, and writes sitemap.xml, robots.txt and 404.html. Running it twice changes nothing.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://playyourgame.online', BRAND = 'Play Your Game';
const LANGS = ['en-IN', 'hi', 'bn', 'or', 'ta', 'te', 'kn'];
const games = JSON.parse(fs.readFileSync(path.join(ROOT, 'seo', 'games.json'), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), write = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
let warn = 0; const say = m => { warn++; console.log('  ! ' + m); };

const publisher = { '@type': 'Organization', '@id': SITE + '/#org', name: BRAND, url: SITE + '/', logo: SITE + '/img/icon-512.png' };
function headBlock({ title, desc, url, image, alt, data }) {
  return ['<!-- seo -->', `<title>${esc(title)}</title>`, `<meta name="description" content="${esc(desc)}">`, `<link rel="canonical" href="${url}">`,
    `<meta property="og:site_name" content="${BRAND}">`, '<meta property="og:type" content="website">', '<meta property="og:locale" content="en_IN">',
    `<meta property="og:url" content="${url}">`, `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${image}">`, '<meta property="og:image:width" content="640">', '<meta property="og:image:height" content="360">', `<meta property="og:image:alt" content="${esc(alt)}">`,
    '<meta name="twitter:card" content="summary_large_image">', `<meta name="twitter:title" content="${esc(title)}">`, `<meta name="twitter:description" content="${esc(desc)}">`, `<meta name="twitter:image" content="${image}">`,
    ld(data), '<!-- /seo -->'].join('\n');
}
// Takes out what the block replaces, wherever an earlier version or the game's own build put it.
function clean(html) {
  return html.replace(/\n?<!-- seo -->[\s\S]*?<!-- \/seo -->/g, '').replace(/<!-- seo-body -->[\s\S]*?<!-- \/seo-body -->\n?/g, '')
    .replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<meta name="description"[^>]*>/gi, '').replace(/<link rel="canonical"[^>]*>/gi, '')
    .replace(/<meta (property|name)="(og|twitter):[^"]*"[^>]*>\n?/gi, '');
}
function putHead(html, block, f) {
  const m = /<meta charset="?utf-8"?\s*\/?>/i.exec(html); if (!m) { say(`${f}: no <meta charset>, block not added`); return html; }
  const at = m.index + m[0].length; return html.slice(0, at) + '\n' + block + html.slice(at);
}
// A Next.js page keeps its own <title> and description where they are, and repeats them in the page data it
// hydrates from; change both in place (or React puts the old title back), and add the other tags at the end of
// the head, where React skips over them.
function nextPage(html, block, title, desc, f) {
  const js = s => JSON.stringify(JSON.stringify(s).slice(1, -1)).slice(1, -1); // as written inside the page data's strings
  const n = html.length;
  html = html.replace(/\n?<!-- seo -->[\s\S]*?<!-- \/seo -->/g, '')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/i, `<meta name="description" content="${esc(desc)}"/>`)
    .replace(/(\\"title\\",\\"0\\",\{\\"children\\":\\")(?:[^"\\]|\\\\.)*?(\\"\})/, (m, a, b) => a + js(title) + b)
    .replace(/(\{\\"name\\":\\"description\\",\\"content\\":\\")(?:[^"\\]|\\\\.)*?(\\"\})/, (m, a, b) => a + js(desc) + b);
  if (!html.includes(js(title))) say(`${f}: title not found in the Next.js page data`);
  const rest = block.replace(/<title>[\s\S]*?<\/title>\n/, '').replace(/<meta name="description"[^>]*>\n/, '').replace(/\n/g, '');
  const at = html.indexOf('</head>'); if (at < 0) { say(`${f}: no </head>`); return html; }
  return html.slice(0, at) + rest + html.slice(at);
}
const hide ='position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);border:0';

// Last change of a folder or file, from git; today if it has changes not yet committed.
const today = new Date().toISOString().slice(0, 10);
function lastmod(p) {
  try {
    if (execFileSync('git', ['status', '--porcelain', '--', p], { cwd: ROOT, encoding: 'utf8' }).trim()) return today;
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', p], { cwd: ROOT, encoding: 'utf8' }).trim() || today;
  } catch { return today; }
}

// 1. Game pages
for (const g of games) {
  const f = `${g.slug}/index.html`; if (!fs.existsSync(path.join(ROOT, f))) { say(`${f} is missing`); continue; }
  const full = g.title.length + 3 + BRAND.length <= 65 ? `${g.title} | ${BRAND}` : g.title;
  if (full.length > 65) say(`${g.slug}: title is ${full.length} characters`);
  if (g.desc.length > 160 || g.desc.length < 110) say(`${g.slug}: description is ${g.desc.length} characters`);
  const url = `${SITE}/${g.slug}/`, image = `${SITE}/img/${g.slug}.jpg`;
  const data = { '@context': 'https://schema.org', '@graph': [
    { '@type': ['VideoGame', 'WebApplication'], '@id': url + '#game', name: g.name, url, description: g.desc, image, genre: g.genre,
      playMode: g.mode, gamePlatform: 'Web browser', applicationCategory: 'GameApplication', operatingSystem: 'Any (runs in a web browser)',
      browserRequirements: 'Requires JavaScript and a modern browser', inLanguage: LANGS, isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR', category: 'free' }, publisher: { '@id': SITE + '/#org' } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: BRAND, item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: g.name, item: url }] },
    publisher] };
  const block = headBlock({ title: full, desc: g.desc, url, image, alt: `${g.name}, a free game on ${BRAND}`, data });
  let html = read(f);
  if (html.includes('/_next/static/')) { // a Next.js page: React checks the page against its own copy, so add nothing to the body
    write(f, nextPage(html, block, full, g.desc, f)); console.log(`${g.slug.padEnd(17)} ${String(full.length).padStart(2)} / ${g.desc.length}  ${full}  (Next.js page)`); continue;
  }
  html = putHead(clean(html), block, f);
  const body = `<!-- seo-body --><div class="pyg-about" style="${hide}"><h1>${esc(g.name)}: ${esc(g.title.split(' – ')[1] || g.genre[0])}</h1><p>${esc(g.about)}</p>` +
    `<p>Free to play in your browser on a phone, tablet or computer. No sign-up, no download, no ads. Also in Hindi, Bengali, Odia, Tamil, Telugu and Kannada.</p>` +
    `<p><a href="/">More free games on ${BRAND}</a></p></div><!-- /seo-body -->`;
  const nav = html.indexOf('<script src="/nav.js"'), end = html.lastIndexOf('</body>');
  const at = nav >= 0 ? nav : end; if (at < 0) say(`${f}: no </body>`); else html = html.slice(0, at) + body + (nav >= 0 ? '\n' : '') + html.slice(at);
  write(f, html); console.log(`${g.slug.padEnd(17)} ${String(full.length).padStart(2)} / ${g.desc.length}  ${full}`);
}

// 2. Home page: the site, who runs it, and the list of games
{
  const title = `${BRAND} – Free Online Games: Cricket, Ludo, Carrom`;
  const desc = 'Free games that start in a tap: gully cricket, ludo, carrom, kanche, quizzes, racing and more. No sign-up, no download, no ads. On any phone or laptop.';
  const data = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': SITE + '/#site', name: BRAND, alternateName: 'PlayYourGame', url: SITE + '/', description: desc, inLanguage: LANGS, publisher: { '@id': SITE + '/#org' } },
    publisher,
    { '@type': 'ItemList', name: `Games on ${BRAND}`, numberOfItems: games.length, itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/${g.slug}/`, name: g.name })) }] };
  let html = clean(read('index.html'));
  html = putHead(html, headBlock({ title, desc, url: SITE + '/', image: SITE + '/img/mohalla-match.jpg', alt: `${BRAND}: free games in your browser`, data }), 'index.html');
  write('index.html', html); console.log(`home              ${title.length} / ${desc.length}  ${title}`);
}

// 3. Privacy page: its own title and description, nothing more
{
  let html = read('privacy.html').replace(/\n?<!-- seo -->[\s\S]*?<!-- \/seo -->/g, '').replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<meta name="description"[^>]*>/gi, '').replace(/<link rel="canonical"[^>]*>/gi, '');
  html = putHead(html, ['<!-- seo -->', `<title>Privacy · ${BRAND}</title>`, `<meta name="description" content="What ${BRAND} keeps: game progress on your device, anonymous play counts, level ratings and the notes you choose to send. No accounts, no ads, no advertising trackers.">`, `<link rel="canonical" href="${SITE}/privacy.html">`, '<!-- /seo -->'].join('\n'), 'privacy.html');
  write('privacy.html', html);
}

// 4. sitemap.xml: only real pages, with the date each last changed (search engines ignore priority and changefreq)
{
  const urls = [{ loc: SITE + '/', mod: lastmod('index.html'), img: SITE + '/img/mohalla-match.jpg' }, ...games.map(g => ({ loc: `${SITE}/${g.slug}/`, mod: lastmod(g.slug), img: `${SITE}/img/${g.slug}.jpg`, cap: g.name })),
    { loc: SITE + '/privacy.html', mod: lastmod('privacy.html') }];
  write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.mod}</lastmod>${u.img ? `<image:image><image:loc>${u.img}</image:loc></image:image>` : ''}</url>`).join('\n') + '\n</urlset>\n');
}

// 5. robots.txt: everything open except the counting and admin pages
write('robots.txt', `# ${BRAND}\nUser-agent: *\nDisallow: /api/\nDisallow: /admin/\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// 6. 404.html: a lost visitor gets the list of games, and search engines are told not to keep the page
{
  const list = games.map(g => `<li><a href="/${g.slug}/">${esc(g.name)}</a></li>`).join('');
  write('404.html', `<!DOCTYPE html>
<html lang="en">
<head>
<script src="/lang.js"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>Page not found · ${BRAND}</title>
<meta name="theme-color" content="#080915">
<link rel="icon" type="image/svg+xml" href="/img/pyg-mark.svg">
<style>
  body{margin:0;background:#080915;color:#f4f1ff;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
  main{max-width:760px;margin:0 auto;padding:40px 20px 60px}
  h1{font-size:28px;margin:24px 0 8px} p{color:#b9b6d6;margin:0 0 20px}
  a.home{display:inline-block;background:#a6ff3b;color:#0b0b14;font-weight:800;text-decoration:none;padding:12px 22px;border-radius:999px}
  ul{list-style:none;padding:0;margin:28px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
  li a{display:block;padding:12px 14px;border:1px solid #2a2a44;border-radius:12px;color:#f4f1ff;text-decoration:none;background:#11121f}
  li a:hover,li a:focus-visible{border-color:#a6ff3b}
</style>
</head>
<body>
<main>
  <a href="/"><img src="/img/play-your-game-logo.svg" alt="${BRAND}" width="170" height="28"></a>
  <h1>This page isn't here</h1>
  <p>The link may be old or mistyped. All the games are still free to play.</p>
  <a class="home" href="/">Go to all games</a>
  <ul>${list}</ul>
</main>
</body>
</html>
`);
}
console.log(`\nsitemap.xml ${games.length + 2} pages, robots.txt, 404.html written.${warn ? ` ${warn} warnings above.` : ''}`);
