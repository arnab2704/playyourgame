// The numbers behind /admin/. Sign in with ADMIN_PASSWORD (12 characters or more, set in Vercel's project settings).
// POST { password } signs in, POST { out: true } signs out, GET ?days=7 gives the numbers, GET ?live=1 only who is playing now.
// GET ?notes=1 gives players' feedback; POST { note: id, set: 'done' | 'open' | 'delete' } changes one (signed in).
import { createHmac } from 'node:crypto';
import { GAMES, LIVE_MS, P, SOURCES, bodyOf, india, ipOf, ownPage, passwordSet, ready, run, same, sign, signedIn, table } from './_store.js';
import { hasStore, readDoc } from './reviews.js';
import { changeNote, listNotes } from './feedback.js';
const HOURS = 12, TRIES = 10, DAYS = new Set([1, 7, 30, 90]);

async function playing() {
  const now = {}; let total = 0;
  for (const m of await run([['ZRANGEBYSCORE', P() + 'live', Date.now() - LIVE_MS, '+inf']]).then(r => r[0] || [])) { const g = m.split('|')[0]; now[g] = (now[g] || 0) + 1; total++; }
  return { total, games: now };
}
async function numbers(days) {
  const p = P(), list = Array.from({ length: days }, (_, i) => india(Date.now() - (days - 1 - i) * 86400e3).day), u = list.map(d => `${p}u:${d}`);
  const r = await run([...list.map(d => ['HGETALL', `${p}d:${d}`]), ...u.map(k => ['PFCOUNT', k]), ['PFCOUNT', ...u], ['PFCOUNT', ...u.map(k => k + ':play')], ...GAMES.map(g => ['PFCOUNT', ...u.map(k => `${k}:${g}`)]), ...SOURCES.flatMap(s => [['PFCOUNT', ...u.map(k => `${k}:from:${s}`)], ['PFCOUNT', ...u.map(k => `${k}:from:${s}:play`)]])]);
  const tot = {}, byDay = list.map((day, i) => {
    const h = table(r[i]); let rounds = 0;
    for (const f in h) { tot[f] = (tot[f] || 0) + h[f]; if (/^g:.*:s$/.test(f)) rounds += h[f]; }
    return { day, visitors: r[days + i], rounds };
  });
  const at = days * 2, part = k => Object.fromEntries(Object.entries(tot).filter(([f]) => f.startsWith(k + ':')).map(([f, n]) => [f.slice(k.length + 1), n]));
  const games = GAMES.map((g, i) => { const t = k => tot[`g:${g}:${k}`] || 0; return { game: g, players: r[at + 2 + i], opens: t('o'), played: Math.min(t('p'), t('o')), starts: t('s'), finishes: Math.min(t('f'), t('s')), secs: t('t') }; });
  const at2 = at + 2 + GAMES.length, sources = SOURCES.map((s, i) => ({ source: s, visitors: r[at2 + i * 2], players: Math.min(r[at2 + i * 2 + 1], r[at2 + i * 2]) }));
  return { days, byDay, sources, visitors: r[at], players: r[at + 1], fresh: Math.min(tot.new || 0, r[at]), games, langs: part('l'), devices: part('v'), apps: part('a'), hours: part('h') };
}
async function ratings() {
  try {
    const doc = await readDoc(), out = [];
    for (const g of GAMES) for (const [level, L] of Object.entries(doc.games[g] || {})) out.push({ game: g, level, n: L.n, avg: L.n ? L.sum / L.n : 0, tags: L.tags || {} });
    return { connected: hasStore(), list: out };
  } catch { return { connected: false, list: [] }; }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!passwordSet()) return res.status(503).json({ error: 'setup', need: 'password' });
  if (!ready()) return res.status(503).json({ error: 'setup', need: 'database' });
  const cookie = (v, age) => res.setHeader('Set-Cookie', `pyg_admin=${v}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${age}${process.env.VERCEL ? '; Secure' : ''}`);
  try {
    if (req.method === 'POST') {
      if (!ownPage(req)) return res.status(403).json({ error: 'other site' });
      const b = bodyOf(req) || {};
      if (b.out) { cookie('', 0); return res.status(200).json({ ok: true }); }
      if (b.note !== undefined) {
        if (!signedIn(req)) return res.status(401).json({ error: 'sign in' });
        if (!['done', 'open', 'delete'].includes(b.set)) return res.status(400).json({ error: 'bad change' });
        return (await changeNote(b.note, b.set)) ? res.status(200).json({ ok: true }) : res.status(404).json({ error: 'no such note' });
      }
      // ten tries per network address in a quarter of an hour; the address is scrambled and forgotten after that
      const key = P() + 'try:' + createHmac('sha256', process.env.ADMIN_PASSWORD).update(ipOf(req)).digest('hex').slice(0, 24);
      const [n] = await run([['INCR', key]]); if (n === 1) await run([['EXPIRE', key, 900]]);
      if (n > TRIES) return res.status(429).json({ error: 'wait' });
      if (typeof b.password !== 'string' || !same(b.password, process.env.ADMIN_PASSWORD)) return res.status(401).json({ error: 'wrong' });
      const until = Date.now() + HOURS * 3600e3; cookie(`${until}.${sign('admin:' + until)}`, HOURS * 3600);
      return res.status(200).json({ ok: true });
    }
    if (req.method !== 'GET') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'method' }); }
    if (!signedIn(req)) return res.status(401).json({ error: 'sign in' });
    if (req.query.live) return res.status(200).json({ now: await playing() });
    if (req.query.notes) return res.status(200).json({ notes: await listNotes() });
    const days = DAYS.has(Number(req.query.days)) ? Number(req.query.days) : 7;
    const [now, n, r] = await Promise.all([playing(), numbers(days), ratings()]);
    return res.status(200).json({ now, ...n, ratings: r });
  } catch (e) { console.error('admin', e.message); return res.status(500).json({ error: 'database' }); }
}
