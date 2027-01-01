// POST /api/play: one small message from count.js, added to the day's totals.
// Kept: totals per day (pyg:d:<day>) and, per day, a HyperLogLog (pyg:u:<day>...), which can say about how many
// different browsers came but cannot list them. The visitor's number itself, and the network address, are never saved.
// "Playing now" (pyg:live) holds a number made fresh for each page, for a few minutes.
// A message made offline carries at (when it was made) and is counted on that day and hour; it never touches
// "playing now". Older than 7 days, or in the future, it is thanked and dropped.
import { GAMES, LIVE_MS, P, SOURCES, bodyOf, india, ipOf, ownPage, ready, run } from './_store.js';
const KNOWN = new Set([...GAMES, 'home']), LANGS = new Set(['en', 'hi', 'bn', 'or', 'ta', 'te', 'kn']), DEVS = new Set(['phone', 'tablet', 'computer']);
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|^whatsapp|python|curl|wget/i, ID = /^[0-9a-f]{24}$/;
const DAY = 86400, KEEP_TOTALS = 400 * DAY, KEEP_SKETCH = 100 * DAY;

// per server copy, in memory only. Many phones in India share one network address, so this is generous
let hits = new Map(), since = 0;
function tooMany(ip) { const now = Date.now(); if (now - since > 60e3) { hits = new Map(); since = now; } const n = (hits.get(ip) || 0) + 1; hits.set(ip, n); return n > 600; }
const int = (x, max) => { const n = Math.floor(Number(x)); return n > 0 ? Math.min(n, max) : 0; };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method' }); }
  if (!ownPage(req)) return res.status(403).json({ error: 'other site' });
  const b = bodyOf(req);
  if (!b || !KNOWN.has(b.game) || !ID.test(b.id) || !ID.test(b.tab) || !LANGS.has(b.lang) || !DEVS.has(b.dev)) return res.status(400).json({ error: 'bad message' });
  if (BOT.test(req.headers['user-agent'] || 'bot')) return res.status(200).json({ ok: true });
  if (tooMany(ipOf(req))) return res.status(429).json({ error: 'slow down' });
  if (!ready()) return res.status(503).json({ error: 'no database' });
  try {
    const now = Date.now(), at = Number(b.at) || 0, late = at > 0 && at < now - 60e3;
    if (at && (at > now + 10 * 60e3 || at < now - 7 * DAY * 1000)) return res.status(200).json({ ok: true, dropped: true });
    const { day, hour } = india(late ? at : now), p = P(), d = `${p}d:${day}`, u = `${p}u:${day}`, live = `${p}live`, g = b.game, cmds = [];
    const add = (f, n) => { if (n) cmds.push(['HINCRBY', d, f, n]); };
    const src = SOURCES.includes(b.src) ? `${u}:from:${b.src}` : null; // about how many browsers each kind of link brought, and how many of them played
    if (src && b.open) cmds.push(['PFADD', src, b.id], ['EXPIRE', src, KEEP_SKETCH]);
    if (src && b.play && g !== 'home') cmds.push(['PFADD', src + ':play', b.id], ['EXPIRE', src + ':play', KEEP_SKETCH]);
    if (b.open) {
      const [isNew] = await run([['PFADD', u, b.id], ['HINCRBY', d, `g:${g}:o`, 1]]);
      if (isNew) { // this browser's first page today
        add(`v:${b.dev}`, 1); add(b.app ? 'a:app' : 'a:web', 1);
        cmds.push(['EXPIRE', d, KEEP_TOTALS], ['EXPIRE', u, KEEP_SKETCH]);
      }
      if (b.first) add('new', 1);
      if (g !== 'home') { cmds.push(['PFADD', `${u}:${g}`, b.id], ['EXPIRE', `${u}:${g}`, KEEP_SKETCH]); if (!late) cmds.push(['ZREMRANGEBYSCORE', live, '-inf', now - LIVE_MS]); }
    }
    if (g !== 'home') {
      const start = int(b.start, 30);
      add(`g:${g}:s`, start); add(`g:${g}:f`, int(b.finish, 30)); add(`g:${g}:t`, int(b.secs, 130)); add(`l:${b.lang}`, start); add(`h:${hour}`, start);
      if (b.play) { add(`g:${g}:p`, 1); cmds.push(['PFADD', `${u}:play`, b.id], ['EXPIRE', `${u}:play`, KEEP_SKETCH]); }
      if (!late) cmds.push(b.leave ? ['ZREM', live, `${g}|${b.tab}`] : ['ZADD', live, now, `${g}|${b.tab}`]);
    }
    await run(cmds);
    return res.status(200).json({ ok: true });
  } catch (e) { console.error('play', e.message); return res.status(500).json({ error: 'not saved' }); }
}
