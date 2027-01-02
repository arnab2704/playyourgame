// Search engine set-up. Run `node seo/build.mjs` after adding a game or changing seo/games.json or seo/pages.json.
// It rewrites the <!-- seo --> block in the head of each game page and of the home page (title, description,
// canonical, social cards, structured data), writes each game's "About & how to play" section into its page
// (the menu's About button opens it; search engines read it), and writes sitemap.xml, robots.txt and 404.html.
// Mohalla Match is a Next.js page: its section is written to seo/mohalla-about.html (and seo/mohalla-about-<lang>.html),
// to copy into that project.
// Running it twice changes nothing.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://playyourgame.online', BRAND = 'Play Your Game';
const LANGS = ['en-IN', 'hi', 'bn', 'or', 'ta', 'te', 'kn'];
const games = JSON.parse(fs.readFileSync(path.join(ROOT, 'seo', 'games.json'), 'utf8'));
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'seo', 'pages.json'), 'utf8')); // the About section of each game
// the games menu's list (nav.js): the short category and the moods that decide which games are similar
const menu = {}; for (const m of fs.readFileSync(path.join(ROOT, 'nav.js'), 'utf8').matchAll(/\{ slug: '([^']+)', name: '([^']+)', tag: '([^']+)', acc: '[^']+', m: '([^']*)' \}/g)) menu[m[1]] = { tag: m[3], m: m[4].split(' ').filter(Boolean) };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };
let warn = 0; const say = m => { warn++; console.log('  ! ' + m); };
// Languages with pages of their own (/hi/<game>/): one file each in seo/lang/, named by its code. A game there with
// no "about" keeps only its English page.
const L = {}; for (const f of fs.readdirSync(path.join(ROOT, 'seo', 'lang')).filter(f => f.endsWith('.json'))) L[f.slice(0, -5)] = JSON.parse(read('seo/lang/' + f));
const PAGE_LANGS = Object.keys(L), hasPage = (c, slug) => !!(L[c] && L[c].games[slug] && L[c].games[slug].about);
const fill = (s, v) => s.replace('{}', v);
// the hreflang links of a page that has other language versions: every version, and English as the default
function alternates(enUrl, langUrl, langs) {
  if (!langs.length) return [];
  return [{ hl: 'en', href: enUrl }, ...langs.map(c => ({ hl: c, href: langUrl(c) })), { hl: 'x-default', href: enUrl }];
}

const publisher = { '@type': 'Organization', '@id': SITE + '/#org', name: BRAND, url: SITE + '/', logo: SITE + '/img/icon-512.png' };
function headBlock({ title, desc, url, image, alt, data, w = 640, h = 360, locale = 'en_IN', alts = [], upright }) {
  return ['<!-- seo -->', `<title>${esc(title)}</title>`, `<meta name="description" content="${esc(desc)}">`, `<link rel="canonical" href="${url}">`,
    ...alts.map(a => `<link rel="alternate" hreflang="${a.hl}" href="${a.href}">`),
    `<meta property="og:site_name" content="${BRAND}">`, '<meta property="og:type" content="website">', `<meta property="og:locale" content="${locale}">`,
    `<meta property="og:url" content="${url}">`, `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${image}">`, `<meta property="og:image:width" content="${w}">`, `<meta property="og:image:height" content="${h}">`, `<meta property="og:image:alt" content="${esc(alt)}">`,
    '<meta name="twitter:card" content="summary_large_image">', `<meta name="twitter:title" content="${esc(title)}">`, `<meta name="twitter:description" content="${esc(desc)}">`, `<meta name="twitter:image" content="${image}">`, `<meta name="twitter:image:alt" content="${esc(alt)}">`,
    ld(data), ...(upright ? [`<script src="/turn.js"${upright === 'card' ? ' data-cover' : ''}></script>`] : []), '<!-- /seo -->'].join('\n'); // turn.js: a sideways game on an upright phone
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
// the share picture: a 1200 x 630 card in img/share/ when there is one, else the 640 x 360 picture of the game
function picture(slug) {
  return fs.existsSync(path.join(ROOT, 'img', 'share', slug + '.png')) ? { image: `${SITE}/img/share/${slug}.png`, w: 1200, h: 630 } : { image: `${SITE}/img/${slug}.jpg`, w: 640, h: 360 };
}
// "Play more games": four links on every game page. Search engines follow them, so no game may be left without any:
// each is picked by at least MIN_IN other games, and none by more than MAX_IN, so the popular ones don't take every place.
// Games of the same kind come first, then those that share moods in the menu (nav.js). A new game needs a place in KINDS.
const MIN_IN = 3, MAX_IN = 5, PICKS = 4;
const KINDS = {
  cricket: 'mohalla-match ek-tappa', race: 'vallam-kali mausam maut-ka-kuan ghat-chadhai sarpat scooter-safar tuktuk-dash drone-rush garma-garam jyoti-daud',
  board: 'shatranj ludo-quest striker-saga gyaan-yatra', puzzle: 'nahar navratna rangoli-drop shatranj', calm: 'hariyali last-light chhota-chef gudiya-ghar gudiya-ki-shaadi rangoli-drop nahar',
  aim: 'gulel lakshya rambaan mela-darts kanche barf-ladai striker-saga', action: 'rambaan baoli chhalaang murga-jhapat gully-rumble barf-ladai jyoti-daud', street: 'bokaata kanche gulel chhupan-chhupai ek-tappa murga-jhapat',
};
// Mohalla Match's page is rendered by its own project (see seo/README.md), so its links stay as they are there.
const FIXED = { 'mohalla-match': ['ek-tappa', 'striker-saga', 'shatranj', 'sarpat'] };
const PICKED = (() => {
  const kinds = {}; for (const [k, v] of Object.entries(KINDS)) for (const x of v.split(' ')) (kinds[x] ||= []).push(k);
  const all = games.map(g => g.slug), moods = x => (menu[x] || { m: [] }).m, both = (a, b) => a.filter(x => b.includes(x)).length;
  for (const x of all) if (!kinds[x]) say(`${x}: not in KINDS (seo/build.mjs), so its similar games are only a guess`);
  const like = (a, b) => 3 * both(kinds[a] || [], kinds[b] || []) + both(moods(a), moods(b));
  const out = {}, into = Object.fromEntries(all.map(x => [x, 0]));
  const add = (a, b) => { out[a].push(b); into[b]++; };
  for (const x of all) { out[x] = []; if (FIXED[x]) FIXED[x].forEach(y => add(x, y)); }
  // one place at a time for every game, the closest first; among equals, the game with fewest links so far
  for (let n = 0; n < PICKS; n++) for (const x of all) if (out[x].length <= n) {
    const free = all.filter(y => y !== x && !out[x].includes(y) && into[y] < MAX_IN).sort((p, q) => like(x, q) - like(x, p) || into[p] - into[q] || all.indexOf(p) - all.indexOf(q));
    if (free[0]) add(x, free[0]);
  }
  // any game still short takes a place from one that can spare it, where that costs the least likeness
  for (const y of all) while (into[y] < MIN_IN) {
    let best = null;
    for (const x of all) if (x !== y && !FIXED[x] && !out[x].includes(y)) out[x].forEach((z, i) => { const cost = like(x, z) - like(x, y); if (into[z] > MIN_IN && (!best || cost < best.cost)) best = { x, i, z, cost }; });
    if (!best) { say(`${y}: only ${into[y]} other games link to it`); break; }
    out[best.x][best.i] = y; into[best.z]--; into[y]++;
  }
  for (const x of all) if (!FIXED[x]) out[x].sort((p, q) => like(x, q) - like(x, p));
  return out;
})();
const related = slug => PICKED[slug].map(x => games.find(g => g.slug === x));
const words = s => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
// The About section: hidden until the menu's "About & how to play" (or a link to #about) opens it as a panel.
// With a language code, the same section in that language, linking to that language's pages where they exist.
// Tips and common questions (seo/pages.json or the language file: "tips" a list, "faq" a list of [question, answer])
function extras(c, tips, faq) {
  return (c.tips ? `<h2>${esc(tips)}</h2><ul>${c.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') +
    (c.faq ? `<h2>${esc(faq)}</h2>${c.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}` : '');
}
// the same questions as structured data, for the page's @graph
const faqData = (c, url, lc) => c && c.faq ? [{ '@type': 'FAQPage', '@id': url + '#faq', ...(lc ? { inLanguage: lc } : {}),
  mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [];
function aboutSection(g, lc) {
  const c = lc ? L[lc].games[g.slug] : pages[g.slug]; if (!c) { say(`${g.slug}: no entry in seo/${lc ? 'lang/' + lc + '.json' : 'pages.json'}`); return { html: '', n: 0 }; }
  const U = lc ? L[lc].ui : null, name = r => lc ? (L[lc].games[r.slug] || {}).name || r.name : r.name;
  const shot = r => lc ? (L[lc].games[r.slug] || {}).shot || r.genre[0] : pages[r.slug] ? pages[r.slug].shot : r.genre[0];
  const tag = r => { const t = (menu[r.slug] || {}).tag || r.genre[0]; return lc ? fill(U.tag, L[lc].tags[t] || t) : t + ' game'; };
  const href = r => lc && hasPage(lc, r.slug) ? `/${lc}/${r.slug}/` : `/${r.slug}/`;
  const sub = (lc ? c.title : g.title).split(' – ')[1] || g.genre[0];
  const more = related(g.slug).map(r => `<li><a href="${href(r)}" data-rec="${r.slug}"><img src="/img/${r.slug}.jpg" alt="${esc(name(r))}: ${esc(shot(r))}" width="640" height="360" loading="lazy"><b>${esc(name(r))}</b><span>${esc(tag(r))}</span></a></li>`).join('');
  const html = `<section id="about" class="pyg-about" hidden aria-labelledby="pyg-about-h"><div class="in">` +
    (lc ? `<h1 id="pyg-about-h" tabindex="-1">${esc(c.name)} (${esc(g.name)}): ${esc(sub)}</h1>` +
      `<p class="pyg-lead">${esc(U.lead)}</p>` +
      `<div class="pyg-acts"><a class="pyg-play" href="${href(g)}">&#9654; ${esc(fill(U.play, c.name))}</a><button type="button" class="pyg-share">${esc(U.share)}</button></div>` +
      `<h2>${esc(fill(U.about, c.name))}</h2><p>${esc(c.about)}</p>` +
      `<h2>${esc(U.how)}</h2><ol>${c.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` +
      `<h2>${esc(U.controls)}</h2><h3>${esc(U.touch)}</h3><p>${esc(c.touch)}</p><h3>${esc(U.keys)}</h3><p>${esc(c.keys)}</p>` + extras(c, U.tips || 'Tips', U.faq || 'Questions') +
      `<h2>${esc(U.why)}</h2><p>${esc(c.why)}</p>` +
      `<h2>${esc(U.more)}</h2><ul class="pyg-more">${more}</ul>` +
      `<p><a href="/${lc}/">${esc(U.all)}</a> &middot; <a href="/privacy.html">${esc(U.privacy)}</a></p>`
    : `<h1 id="pyg-about-h" tabindex="-1">${esc(g.name)}: ${esc(sub)}</h1>` +
      `<p class="pyg-lead">Free to play in your browser on a phone, tablet or computer. No sign-up, no download. Also in Hindi, Bengali, Odia, Tamil, Telugu and Kannada.</p>` +
      `<div class="pyg-acts"><a class="pyg-play" href="/${g.slug}/">&#9654; Play ${esc(g.name)}</a><button type="button" class="pyg-share">Share</button></div>` +
      `<h2>About ${esc(g.name)}</h2><p>${esc(c.about)}</p>` +
      `<h2>How to play</h2><ol>${c.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` +
      `<h2>Controls</h2><h3>Phone and tablet</h3><p>${esc(c.touch)}</p><h3>Keyboard and mouse</h3><p>${esc(c.keys)}</p>` + extras(c, 'Tips', 'Common questions') +
      `<h2>Why you&#8217;ll like it</h2><p>${esc(c.why)}</p>` +
      `<h2>Play more games</h2><ul class="pyg-more">${more}</ul>` +
      `<p><a href="/">All free games on ${BRAND}</a> &middot; <a href="/privacy.html">Privacy</a></p>`) +
    `</div></section>`;
  const n = words(html.replace(/<ul class="pyg-more">[\s\S]*?<\/ul>/, ''));
  // Hindi and the other Indian languages write more, shorter words for the same text than English does
  // Tamil, Telugu and Kannada join words together, so the same full text counts about a quarter fewer words
  if (n < (['ta', 'te', 'kn'].includes(lc) ? 120 : 150) || n > (lc ? 600 : 450)) say(`${lc ? lc + '/' : ''}${g.slug}: the About section has ${n} words`);
  return { html, n };
}
// A page in another language: a copy of the finished English page with that language's head and About section.
// It lives at /<lang>/<game>/, so <base> points the page's own files (config.js, js/..., audio) at the game's folder.
function langPage(html, lc, base, block, body) {
  if (/<base\s/i.test(html)) say(`${base}: already has a <base>, ${lc} page not made`);
  html = html.replace(/\n?<!-- seo -->[\s\S]*?<!-- \/seo -->/, '\n' + block);
  if (body != null) html = html.replace(/<!-- seo-body -->[\s\S]*?<!-- \/seo-body -->/, `<!-- seo-body -->${body}<!-- /seo-body -->`);
  html = /<html[^>]*\slang="[^"]*"/i.test(html) ? html.replace(/(<html[^>]*\s)lang="[^"]*"/i, `$1lang="${lc}"`) : html.replace(/<html/i, `<html lang="${lc}"`);
  return html.replace(/<head([^>]*)>/i, `<head$1>\n<!-- made by seo/build.mjs from ${base}index.html: change that page or seo/lang/${lc}.json, not this file -->\n<base href="${base}">`);
}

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
  const url = `${SITE}/${g.slug}/`, pic = picture(g.slug), image = pic.image, shot = pages[g.slug] ? pages[g.slug].shot : '';
  const data = { '@context': 'https://schema.org', '@graph': [
    { '@type': ['VideoGame', 'WebApplication'], '@id': url + '#game', name: g.name, url, description: g.desc, image, genre: g.genre,
      playMode: g.mode, gamePlatform: 'Web browser', applicationCategory: 'GameApplication', operatingSystem: 'Any (runs in a web browser)',
      browserRequirements: 'Requires JavaScript and a modern browser', inLanguage: LANGS, isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR', category: 'free' }, publisher: { '@id': SITE + '/#org' } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: BRAND, item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: g.name, item: url }] },
    publisher, ...faqData(pages[g.slug], url)] };
  const langs = PAGE_LANGS.filter(c => hasPage(c, g.slug)), alts = alternates(url, c => `${SITE}/${c}/${g.slug}/`, langs);
  // the head of the same game in another language, at /<lang>/<game>/
  const langHead = lc => {
    const T = L[lc].games[g.slug], lurl = `${SITE}/${lc}/${g.slug}/`;
    const lfull = T.title.length + 3 + BRAND.length <= 70 ? `${T.title} | ${BRAND}` : T.title;
    if (T.desc.length > 170 || T.desc.length < 100) say(`${lc}/${g.slug}: description is ${T.desc.length} characters`);
    const ldata = { '@context': 'https://schema.org', '@graph': [
      { ...data['@graph'][0], '@id': lurl + '#game', name: T.name, alternateName: g.name, url: lurl, description: T.desc, inLanguage: lc },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: BRAND, item: `${SITE}/${lc}/` }, { '@type': 'ListItem', position: 2, name: T.name, item: lurl }] },
      publisher, ...faqData(T, lurl, lc)] };
    return { T, lfull, block: headBlock({ title: lfull, desc: T.desc, url: lurl, image, w: pic.w, h: pic.h, alt: `${T.name}: ${T.shot}`, data: ldata, locale: L[lc].locale, alts, upright: g.upright }) };
  };
  const block = headBlock({ title: full, desc: g.desc, url, image, w: pic.w, h: pic.h, alt: shot ? `${g.name}: ${shot}` : `${g.name}, a free game on ${BRAND}`, data, alts, upright: g.upright });
  const sec = aboutSection(g);
  let html = read(f);
  if (html.includes('/_next/static/')) { // a Next.js page: React checks the page against its own copy, so its section is rendered by React
    write('seo/mohalla-about.html', sec.html + '\n');
    if (!html.includes(sec.html)) say(`${f}: its About section is out of date: copy seo/mohalla-about.html into the Next.js project (app/about.html) and rebuild it`);
    write(f, nextPage(html, block, full, g.desc, f)); console.log(`${g.slug.padEnd(17)} ${String(full.length).padStart(2)} / ${g.desc.length}  ${String(sec.n).padStart(3)} words  ${full}  (Next.js page)`);
    // each language: the Next.js project renders that language's section into its page /<game>/<lang>/ (out/<lang>/),
    // which this makes into /<lang>/<game>/ (its files are linked from /<game>/, so no <base>; vercel.json redirects the other address)
    for (const lc of langs) {
      const { T, lfull, block: lblock } = langHead(lc), lsec = aboutSection(g, lc), src = `${g.slug}/${lc}/index.html`;
      write(`seo/mohalla-about-${lc}.html`, lsec.html + '\n');
      if (!fs.existsSync(path.join(ROOT, src))) { say(`${src} is missing: copy seo/mohalla-about-${lc}.html into the Next.js project (app/about-${lc}.html), rebuild it and copy its out/ folder over ${g.slug}/`); continue; }
      let lh = read(src);
      if (!lh.includes(lsec.html)) say(`${src}: its About section is out of date: copy seo/mohalla-about-${lc}.html into the Next.js project (app/about-${lc}.html) and rebuild it`);
      lh = nextPage(lh, lblock, lfull, T.desc, src).replace(/(<html[^>]*\s)lang="[^"]*"/i, `$1lang="${lc}"`); // no note in the head: React would find a node it did not render
      write(`${lc}/${g.slug}/index.html`, lh);
      console.log(`${(lc + '/' + g.slug).padEnd(17)} ${String(lfull.length).padStart(2)} / ${T.desc.length}  ${String(lsec.n).padStart(3)} words  ${lfull}  (Next.js page)`);
    }
    continue;
  }
  html = putHead(clean(html), block, f);
  const body = `<!-- seo-body -->${sec.html}<!-- /seo-body -->`;
  const nav = html.indexOf('<script src="/nav.js"'), end = html.lastIndexOf('</body>');
  const at = nav >= 0 ? nav : end; if (at < 0) say(`${f}: no </body>`); else html = html.slice(0, at) + body + (nav >= 0 ? '\n' : '') + html.slice(at);
  write(f, html); console.log(`${g.slug.padEnd(17)} ${String(full.length).padStart(2)} / ${g.desc.length}  ${String(sec.n).padStart(3)} words  ${full}`);
  for (const lc of langs) { // the same game in another language, at /<lang>/<game>/
    const { T, lfull, block: lblock } = langHead(lc), lsec = aboutSection(g, lc);
    write(`${lc}/${g.slug}/index.html`, langPage(html, lc, `/${g.slug}/`, lblock, lsec.html));
    console.log(`${(lc + '/' + g.slug).padEnd(17)} ${String(lfull.length).padStart(2)} / ${T.desc.length}  ${String(lsec.n).padStart(3)} words  ${lfull}`);
  }
}

// 2. Home page: the site, who runs it, and the list of games
{
  const title = `${BRAND} – Free Online Games: Cricket, Ludo, Carrom`;
  const desc = 'Free games that start in a tap: gully cricket, ludo, carrom, kanche, quizzes, racing and more. No sign-up, no download. On any phone or laptop.';
  const data = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': SITE + '/#site', name: BRAND, alternateName: 'PlayYourGame', url: SITE + '/', description: desc, inLanguage: LANGS, publisher: { '@id': SITE + '/#org' } },
    publisher,
    { '@type': 'ItemList', name: `Games on ${BRAND}`, numberOfItems: games.length, itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/${g.slug}/`, name: g.name })) }] };
  let html = clean(read('index.html'));
  const pic = picture('mohalla-match'), alts = alternates(SITE + '/', c => `${SITE}/${c}/`, PAGE_LANGS);
  html = putHead(html, headBlock({ title, desc, url: SITE + '/', image: pic.image, w: pic.w, h: pic.h, alt: `${BRAND}: free games in your browser`, data, alts }), 'index.html');
  // each game's picture on the home page says what it shows
  for (const g of games) if (pages[g.slug]) html = html.replace(new RegExp(`(<img src="img/${g.slug}\\.jpg" alt=")[^"]*(")`, 'g'), (m, a, b) => a + esc(`${g.name}: ${pages[g.slug].shot}`) + b);
  write('index.html', html); console.log(`home              ${title.length} / ${desc.length}  ${title}`);
  // the home page in another language, at /<lang>/: its game cards lead to that language's pages
  for (const lc of PAGE_LANGS) {
    const H = L[lc].home, lurl = `${SITE}/${lc}/`, href = g => hasPage(lc, g.slug) ? `${lc}/${g.slug}/` : `${g.slug}/`;
    const ldata = { '@context': 'https://schema.org', '@graph': [
      { ...data['@graph'][0], '@id': lurl + '#site', url: lurl, description: H.desc, inLanguage: lc }, publisher,
      { ...data['@graph'][2], itemListElement: games.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/${href(g)}`, name: (L[lc].games[g.slug] || {}).name || g.name })) }] };
    let h = langPage(html, lc, '/', headBlock({ title: H.title, desc: H.desc, url: lurl, image: pic.image, w: pic.w, h: pic.h, alt: H.alt, data: ldata, locale: L[lc].locale, alts }), null);
    for (const g of games) {
      const T = L[lc].games[g.slug]; if (!T) continue;
      h = h.replace(new RegExp(`href="/?${g.slug}/"`, 'g'), `href="/${href(g)}"`)
        .replace(new RegExp(`(<img src="img/${g.slug}\\.jpg" alt=")[^"]*(")`, 'g'), (m, a, b) => a + esc(`${T.name}: ${T.shot}`) + b);
    }
    write(`${lc}/index.html`, h); console.log(`${lc}/ home          ${H.title.length} / ${H.desc.length}  ${H.title}`);
  }
}

// 3. Privacy page: its own title and description, nothing more
{
  let html = read('privacy.html').replace(/\n?<!-- seo -->[\s\S]*?<!-- \/seo -->/g, '').replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<meta name="description"[^>]*>/gi, '').replace(/<link rel="canonical"[^>]*>/gi, '');
  html = putHead(html, ['<!-- seo -->', `<title>Privacy · ${BRAND}</title>`, `<meta name="description" content="What ${BRAND} keeps: game progress on your device, anonymous play counts, level ratings and the notes you choose to send. No accounts and no advertising trackers.">`, `<link rel="canonical" href="${SITE}/privacy.html">`, '<!-- /seo -->'].join('\n'), 'privacy.html');
  write('privacy.html', html);
}

// 4. sitemap.xml: only real pages, with the date each last changed (search engines ignore priority and changefreq)
{
  const urls = [{ loc: SITE + '/', mod: lastmod('index.html'), img: picture('mohalla-match').image }, ...games.map(g => ({ loc: `${SITE}/${g.slug}/`, mod: lastmod(g.slug), img: picture(g.slug).image, cap: g.name })),
    { loc: SITE + '/privacy.html', mod: lastmod('privacy.html') },
    ...PAGE_LANGS.flatMap(lc => [{ loc: `${SITE}/${lc}/`, mod: lastmod('index.html'), img: picture('mohalla-match').image },
      ...games.filter(g => hasPage(lc, g.slug)).map(g => ({ loc: `${SITE}/${lc}/${g.slug}/`, mod: [lastmod(g.slug), lastmod(`seo/lang/${lc}.json`)].sort().pop(), img: picture(g.slug).image }))])];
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
<script src="/analytics.js" defer></script>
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
console.log(`\nsitemap.xml ${(read('sitemap.xml').match(/<url>/g) || []).length} pages, robots.txt, 404.html written.${warn ? ` ${warn} warnings above.` : ''}`);
