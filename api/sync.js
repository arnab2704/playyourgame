// POST /api/sync: game progress shared between a player's devices, linked by a private sync code (sync.js).
// No account: the code is made on the player's device (16 letters and numbers, 80 random bits) and is the only key.
// The server never sees the code itself: it keeps the progress under a scrambled form of it, so the database alone
// cannot be used to read anyone's progress back out of the site.
// Kept, under pyg:sync:<scrambled code> (a hash): each saved game entry as JSON [revision, value], and '#r', the
// latest revision. Nothing else: no network address, no device, no name. Unused for 400 days, it is deleted by itself.
//   { op: 'sync', code, seen, put: { key: value } }  saves put, then answers { rev, items: { key: [rev, value] } },
//                                                    or { rev, same: true } when nothing changed since seen
//   { op: 'join', code }                             the same as sync with nothing to put, or 404 for an unknown code
//   { op: 'forget', code }                           deletes everything kept under the code; from then on the
//                                                    code answers 410, and each device still using it turns sync off
import { createHash } from 'node:crypto';
import { P, bodyOf, ipOf, ownPage, ready, run } from './_store.js';
const CODE = /^[0-9A-HJKMNP-TV-Z]{16}$/, KEY = /^[^#\u0000-\u001f][^\u0000-\u001f]{0,99}$/, BOT = /bot|crawl|spider|slurp|headless|python|curl|wget/i;
const MAX_VALUE = 65536, MAX_PUT = 200, MAX_KEYS = 400, MAX_PUT_BYTES = 1e6, KEEP = 400 * 86400;

// per server copy, in memory only; many phones in India share one network address, so this is generous
let hits = new Map(), since = 0;
function tooMany(ip) { const now = Date.now(); if (now - since > 60e3) { hits = new Map(); since = now; } const n = (hits.get(ip) || 0) + 1; hits.set(ip, n); return n > 240; }
const where = code => P() + 'sync:' + createHash('sha256').update('pyg-sync:' + code).digest('hex').slice(0, 40);
function items(flat) {
  const out = {}; let rev = 0;
  if (Array.isArray(flat)) for (let i = 0; i < flat.length; i += 2) {
    if (flat[i] === '#r') { rev = Number(flat[i + 1]) || 0; continue; }
    if (flat[i].charAt(0) === '#') continue;
    try { const e = JSON.parse(flat[i + 1]); if (Array.isArray(e) && typeof e[1] === 'string') out[flat[i]] = e; } catch {}
  }
  return { rev, items: out };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method' }); }
  if (!ownPage(req)) return res.status(403).json({ error: 'other site' });
  const b = bodyOf(req);
  if (!b || !['sync', 'join', 'forget'].includes(b.op) || typeof b.code !== 'string' || !CODE.test(b.code)) return res.status(400).json({ error: 'bad request' });
  if (BOT.test(req.headers['user-agent'] || 'bot')) return res.status(400).json({ error: 'bad request' });
  if (tooMany(ipOf(req))) return res.status(429).json({ error: 'slow down' });
  if (!ready()) return res.status(503).json({ error: 'no database' });
  const h = where(b.code);
  try {
    // deleted: only a mark is left, so a device still linked turns sync off instead of saving it all again
    if (b.op === 'forget') { await run([['DEL', h], ['HSET', h, '#gone', '1'], ['EXPIRE', h, KEEP]]); return res.status(200).json({ ok: true }); }
    const [gone] = await run([['HGET', h, '#gone']]);
    if (gone) return res.status(410).json({ error: 'deleted' });
    const put = b.op === 'sync' && b.put && typeof b.put === 'object' && !Array.isArray(b.put) ? b.put : {}, ks = Object.keys(put);
    if (ks.length > MAX_PUT) return res.status(413).json({ error: 'too many' });
    let bytes = 0;
    for (const k of ks) { if (!KEY.test(k) || typeof put[k] !== 'string' || put[k].length > MAX_VALUE) return res.status(400).json({ error: 'bad entry', key: k.slice(0, 100) }); bytes += k.length + put[k].length; }
    if (bytes > MAX_PUT_BYTES) return res.status(413).json({ error: 'too big' });
    if (ks.length) {
      const [n, has] = await run([['HLEN', h], ['HMGET', h, ...ks]]);
      if (n + has.filter(x => x == null).length > MAX_KEYS + 1) return res.status(413).json({ error: 'too many' });
      const [rev] = await run([['HINCRBY', h, '#r', 1]]), cmd = ['HSET', h];
      for (const k of ks) cmd.push(k, JSON.stringify([rev, put[k]]));
      await run([cmd, ['EXPIRE', h, KEEP]]);
    } else {
      const [r] = await run([['HGET', h, '#r']]), rev = Number(r) || 0;
      if (!rev && b.op === 'join') return res.status(404).json({ error: 'unknown code' });
      if (rev && rev === Number(b.seen)) { await run([['EXPIRE', h, KEEP]]); return res.status(200).json({ rev, same: true }); }
      if (!rev) { // a new code with nothing to save yet: make it exist, so another device can link to it now
        const [first] = await run([['HINCRBY', h, '#r', 1]]); await run([['EXPIRE', h, KEEP]]);
        return res.status(200).json({ rev: first, items: {} });
      }
    }
    const [flat] = await run([['HGETALL', h], ['EXPIRE', h, KEEP]]);
    return res.status(200).json(items(flat));
  } catch (e) { console.error('sync', e.message); return res.status(500).json({ error: 'not saved' }); }
}
