// Level reviews for Play Your Game.
// The whole "database" is one JSON document: for every game and level, how many players rated it,
// the sum of their stars, and how often each quick tag was picked. No names, no free text.
//   { v: 1, updated: ISO, games: { "<slug>": { "<level>": { n, sum, tags: { fun: 3, ... } } } } }
// Where it lives: Vercel Blob (reviews.json) when BLOB_READ_WRITE_TOKEN is set (connect a Blob store
// to the project); otherwise data/reviews.json on disk, which only works when running locally.
// Moving to a real database later means replacing readDoc() and writeDoc() and nothing else.
//
// GET  /api/reviews                 -> { games: { slug: { n, avg } } }      (for the homepage tiles)
// GET  /api/reviews?game=slug       -> { levels: { level: { n, avg, tags } } }
// POST /api/reviews { game, level, stars, tags[] } -> { ok, level: { n, avg, tags } }
import { promises as fs } from 'node:fs';
import path from 'node:path';

const GAMES = new Set(['mohalla-match', 'maut-ka-kuan', 'ghat-chadhai', 'shatranj', 'nahar', 'sarpat', 'ek-tappa', 'barf-ladai', 'hariyali', 'striker-saga', 'chhota-chef', 'gudiya-ghar', 'gyaan-yatra', 'jyoti-daud', 'gudiya-ki-shaadi',
  'murga-jhapat', 'kanche', 'gulel', 'lakshya', 'mela-darts', 'ludo-quest', 'drone-rush', 'gully-rumble', 'rangoli-drop',
  'rambaan', 'vallam-kali', 'mausam', 'tuktuk-dash', 'last-light', 'chhupan-chhupai', 'chhalaang', 'baoli', 'bokaata', 'scooter-safar', 'garma-garam', 'navratna']);
const TAGS = new Set(['fun', 'addictive', 'just-right', 'too-easy', 'too-hard', 'boring']);
const LEVEL_RE = /^[a-z0-9-]{1,24}$/;
const BLOB_PATH = 'reviews.json';
const LOCAL_PATH = path.join(process.cwd(), 'data', 'reviews.json');
const empty = () => ({ v: 1, updated: null, games: {} });

// ---- storage ---------------------------------------------------------------------------------
const useBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;
export const hasStore = () => useBlob() || !process.env.VERCEL;
export async function readDoc() {
  if (useBlob()) {
    const { head } = await import('@vercel/blob');
    let meta;
    try { meta = await head(BLOB_PATH); } catch (e) { if (/not.?found/i.test(String(e && (e.name || e.message)))) return empty(); throw e; }
    // the version in the query string skips any CDN copy older than the latest write
    const r = await fetch(meta.url + '?v=' + Date.parse(meta.uploadedAt), { cache: 'no-store' });
    if (!r.ok) throw new Error('blob read ' + r.status);
    return normal(await r.json());
  }
  try { return normal(JSON.parse(await fs.readFile(LOCAL_PATH, 'utf8'))); } catch (e) { if (e.code === 'ENOENT') return empty(); throw e; }
}
async function writeDoc(doc) {
  doc.updated = new Date().toISOString();
  const body = JSON.stringify(doc);
  if (useBlob()) {
    const { put } = await import('@vercel/blob');
    await put(BLOB_PATH, body, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
    return;
  }
  await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  await fs.writeFile(LOCAL_PATH, body);
}
function normal(d) { return d && typeof d === 'object' && d.games && typeof d.games === 'object' ? d : empty(); }

// ---- shaping ---------------------------------------------------------------------------------
const round1 = x => Math.round(x * 10) / 10;
const levelView = L => ({ n: L.n, avg: L.n ? round1(L.sum / L.n) : 0, tags: L.tags || {} });
function gameSummary(G) { let n = 0, sum = 0; for (const k in G) { n += G[k].n; sum += G[k].sum; } return { n, avg: n ? round1(sum / n) : 0 }; }

// ---- a little protection against floods (per server instance, best effort) --------------------
const hits = new Map();
function tooMany(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 3600e3);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 40;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const doc = await readDoc(), game = String((req.query && req.query.game) || '');
      if (game) {
        if (!GAMES.has(game)) return res.status(404).json({ error: 'unknown game' });
        const G = doc.games[game] || {}, levels = {};
        for (const k in G) levels[k] = levelView(G[k]);
        return res.status(200).json({ game, levels });
      }
      const games = {};
      for (const g in doc.games) if (GAMES.has(g)) { const s = gameSummary(doc.games[g]); if (s.n) games[g] = s; }
      return res.status(200).json({ games });
    }
    if (req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = null; } }
      if (!b || typeof b !== 'object') return res.status(400).json({ error: 'bad body' });
      const game = String(b.game || ''), level = String(b.level || '').toLowerCase(), stars = Number(b.stars);
      const tags = Array.isArray(b.tags) ? [...new Set(b.tags.map(String))].filter(t => TAGS.has(t)).slice(0, 3) : [];
      if (!GAMES.has(game) || !LEVEL_RE.test(level) || !Number.isInteger(stars) || stars < 1 || stars > 5) return res.status(400).json({ error: 'bad review' });
      const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'local';
      if (tooMany(ip)) return res.status(429).json({ error: 'slow down' });
      const doc = await readDoc();
      const G = doc.games[game] || (doc.games[game] = {});
      if (!G[level] && Object.keys(G).length >= 200) return res.status(400).json({ error: 'too many levels' });
      const L = G[level] || (G[level] = { n: 0, sum: 0, tags: {} });
      L.n++; L.sum += stars; tags.forEach(t => { L.tags[t] = (L.tags[t] || 0) + 1; });
      await writeDoc(doc);
      return res.status(200).json({ ok: true, game, level, stats: levelView(L) });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error('reviews', e);
    return res.status(503).json({ error: 'storage unavailable' });
  }
}
