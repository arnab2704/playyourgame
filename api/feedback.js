// POST /api/feedback: a note from a player, sent from the "Send feedback" box (feedback.js).
// Kept: what they wrote, which game and language they were in, phone/tablet/computer, app or browser, and the time.
// A reply address is kept only when they type one. The network address is never saved: a scrambled form of it
// counts notes for an hour, so one person cannot flood the list.
// Stored as pyg:fb (a hash: note id -> the note as JSON) and pyg:fbt (note ids by time); the newest 2000 are kept.
import { createHmac, randomBytes } from 'node:crypto';
import { GAMES, P, bodyOf, ipOf, ownPage, ready, run } from './_store.js';
const KNOWN = new Set([...GAMES, 'home', 'other']), LANGS = new Set(['en', 'hi', 'bn', 'or', 'ta', 'te', 'kn']), DEVS = new Set(['phone', 'tablet', 'computer']);
const KINDS = new Set(['translation', 'bug', 'idea', 'other']), BOT = /bot|crawl|spider|slurp|headless|python|curl|wget/i;
const PER_HOUR = 8, PER_DAY_ALL = 500, KEEP = 2000;
// letters, numbers, punctuation and new lines; no control characters; trimmed and cut to size
const clean = (x, max) => typeof x === 'string' ? x.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f​-‏‪-‮⁦-⁩]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : '';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method' }); }
  if (!ownPage(req)) return res.status(403).json({ error: 'other site' });
  const b = bodyOf(req);
  if (!b || !KINDS.has(b.kind) || !KNOWN.has(b.game) || !LANGS.has(b.lang) || !DEVS.has(b.dev)) return res.status(400).json({ error: 'bad note' });
  const note = { kind: b.kind, game: b.game, lang: b.lang, dev: b.dev, app: !!b.app, msg: clean(b.msg, 1000), shown: clean(b.shown, 300), better: clean(b.better, 300), contact: clean(b.contact, 120) };
  if (!note.msg && !(note.kind === 'translation' && (note.shown || note.better))) return res.status(400).json({ error: 'empty' });
  if (clean(b.website, 50) || BOT.test(req.headers['user-agent'] || 'bot')) return res.status(200).json({ ok: true }); // a form-filling robot: thank it and keep nothing
  if (!ready()) return res.status(503).json({ error: 'no database' });
  try {
    const p = P(), day = new Date().toISOString().slice(0, 10);
    const who = p + 'fbr:' + createHmac('sha256', String(process.env.ADMIN_PASSWORD || 'pyg')).update(ipOf(req)).digest('hex').slice(0, 24);
    const [mine, all] = await run([['INCR', who], ['INCR', p + 'fbday:' + day]]);
    await run([['EXPIRE', who, 3600], ['EXPIRE', p + 'fbday:' + day, 172800]]);
    if (mine > PER_HOUR || all > PER_DAY_ALL) return res.status(429).json({ error: 'slow down' });
    const id = Date.now().toString(36) + randomBytes(4).toString('hex'), at = Date.now();
    const [, , count] = await run([['HSET', p + 'fb', id, JSON.stringify({ id, at, done: false, ...note })], ['ZADD', p + 'fbt', at, id], ['ZCARD', p + 'fbt']]);
    if (count > KEEP) { // forget the oldest
      const [old] = await run([['ZRANGE', p + 'fbt', 0, count - KEEP - 1]]);
      if (old && old.length) await run([['HDEL', p + 'fb', ...old], ['ZREM', p + 'fbt', ...old]]);
    }
    return res.status(200).json({ ok: true });
  } catch (e) { console.error('feedback', e.message); return res.status(500).json({ error: 'not saved' }); }
}

// For the admin page: the newest notes first.
export async function listNotes(limit = 300) {
  const p = P(), [ids] = await run([['ZREVRANGE', p + 'fbt', 0, limit - 1]]);
  if (!ids || !ids.length) return [];
  const [rows] = await run([['HMGET', p + 'fb', ...ids]]);
  return (rows || []).map(r => { try { return JSON.parse(r); } catch { return null; } }).filter(Boolean);
}
export async function changeNote(id, what) {
  const p = P(); if (typeof id !== 'string' || !/^[0-9a-z]{6,20}$/.test(id)) return false;
  if (what === 'delete') { await run([['HDEL', p + 'fb', id], ['ZREM', p + 'fbt', id]]); return true; }
  const [raw] = await run([['HGET', p + 'fb', id]]); if (!raw) return false;
  const n = JSON.parse(raw); n.done = what === 'done'; await run([['HSET', p + 'fb', id, JSON.stringify(n)]]); return true;
}
