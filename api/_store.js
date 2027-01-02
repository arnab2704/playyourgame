// Where the play counts live: Upstash Redis over its REST API when its two settings are present (connect "Upstash for
// Redis" to the Vercel project and they appear by themselves); on a computer, one JSON file that git ignores.
// run([['HINCRBY', key, field, 1], ...]) sends several commands at once and returns their results in order.
// The local file knows only the commands this site uses.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const GAMES = ['mohalla-match', 'maut-ka-kuan', 'ghat-chadhai', 'shatranj', 'nahar', 'sarpat', 'ek-tappa', 'barf-ladai', 'hariyali', 'striker-saga', 'chhota-chef', 'gudiya-ghar', 'gyaan-yatra', 'jyoti-daud', 'gudiya-ki-shaadi',
  'murga-jhapat', 'kanche', 'gulel', 'lakshya', 'mela-darts', 'ludo-quest', 'drone-rush', 'gully-rumble', 'rangoli-drop',
  'rambaan', 'vallam-kali', 'mausam', 'tuktuk-dash', 'last-light', 'chhupan-chhupai', 'chhalaang', 'baoli', 'bokaata', 'scooter-safar', 'garma-garam', 'navratna'];
// where a visit came from (count.js); WhatsApp is known only from links that carry ?from=wa
export const SOURCES = ['instagram', 'facebook', 'whatsapp', 'share', 'search', 'other', 'direct'];
const env = process.env;
const URL_ = () => env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, TOKEN = () => env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
export const ready = () => !!(URL_() && TOKEN()) || !env.VERCEL;
// test copies of the site on Vercel keep their own counts, so they never mix with the real ones
export const P = () => (env.VERCEL && env.VERCEL_ENV !== 'production' ? 'test:' : 'pyg:');

// days and hours are India's
export const LIVE_MS = 150e3;
export function india(ms = Date.now()) { const s = new Date(ms + 5.5 * 3600e3).toISOString(); return { day: s.slice(0, 10), hour: s.slice(11, 13) }; }

export async function run(cmds) {
  if (!cmds.length) return [];
  if (!URL_() || !TOKEN()) { if (env.VERCEL) throw new Error('no database'); return local(cmds); }
  const r = await fetch(URL_().replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN(), 'Content-Type': 'application/json' }, body: JSON.stringify(cmds), signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('database answered ' + r.status);
  return (await r.json()).map(x => { if (x.error) throw new Error(x.error); return x.result; });
}
// HGETALL comes back as a flat list
export function table(a) { const o = {}; if (Array.isArray(a)) for (let i = 0; i < a.length; i += 2) o[a[i]] = Number(a[i + 1]); return o; }

// ---- the admin's sign-in: a signed cookie that ends by itself; changing the password ends every sign-in ----
export const passwordSet = () => (env.ADMIN_PASSWORD || '').length >= 12;
export const sign = t => createHmac('sha256', String(env.ADMIN_PASSWORD)).update(String(t)).digest('hex');
export function same(a, b) { const x = Buffer.from(sign(a)), y = Buffer.from(sign(b)); return timingSafeEqual(x, y); }
export function signedIn(req) {
  if (!passwordSet()) return false;
  const m = /(?:^|;\s*)pyg_admin=(\d+)\.([0-9a-f]{64})/.exec(req.headers.cookie || '');
  return !!m && Number(m[1]) > Date.now() && same(m[2], sign('admin:' + m[1]));
}
export function ipOf(req) { return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'local'; }
export function bodyOf(req) { let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } } return b && typeof b === 'object' && !Array.isArray(b) ? b : null; }
// a page of another site may not post here
export function ownPage(req) { const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host; } catch { return false; } }

// ---- the local stand-in ----
let D = null, saving = null;
const FILE = () => env.PLAYS_FILE || path.join(process.cwd(), 'data', 'plays.json');
async function local(cmds) {
  if (!D) { try { D = JSON.parse(await fs.readFile(FILE(), 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; D ||= {}; } }
  const now = Date.now();
  const at = (k, make) => { if (D[k] && D[k].x && D[k].x < now) delete D[k]; return D[k] || (make ? (D[k] = { v: {} }) : { v: {} }); };
  const out = cmds.map(([c, k, ...a]) => {
    switch (c) {
      case 'HINCRBY': { const h = at(k, 1).v; return (h[a[0]] = (h[a[0]] || 0) + Number(a[1])); }
      case 'HGETALL': return Object.entries(at(k).v).flatMap(([f, v]) => [f, String(v)]);
      case 'PFADD': { const h = at(k, 1).v, had = h[a[0]]; h[a[0]] = 1; return had ? 0 : 1; }
      case 'PFCOUNT': return new Set([k, ...a].flatMap(x => Object.keys(at(x).v))).size;
      case 'ZADD': at(k, 1).v[a[1]] = Number(a[0]); return 1;
      case 'ZREM': { const h = at(k).v; a.forEach(m => delete h[m]); return a.length; }
      case 'ZCARD': return Object.keys(at(k).v).length;
      case 'ZRANGE': case 'ZREVRANGE': { const l = Object.entries(at(k).v).sort((x, y) => x[1] - y[1]).map(([m]) => m); if (c === 'ZREVRANGE') l.reverse(); const e = Number(a[1]); return l.slice(Number(a[0]), e < 0 ? l.length + e + 1 : e + 1); }
      case 'HSET': { const h = at(k, 1).v; for (let i = 0; i < a.length; i += 2) h[a[i]] = String(a[i + 1]); return a.length / 2; }
      case 'HGET': { const v = at(k).v[a[0]]; return v == null ? null : String(v); }
      case 'HMGET': { const h = at(k).v; return a.map(f => (h[f] == null ? null : String(h[f]))); }
      case 'HDEL': { const h = at(k).v; a.forEach(f => delete h[f]); return a.length; }
      case 'HLEN': return Object.keys(at(k).v).length;
      case 'DEL': { const had = !!D[k]; delete D[k]; return had ? 1 : 0; }
      case 'ZREMRANGEBYSCORE': { const h = at(k).v; for (const m in h) if (h[m] <= Number(a[1])) delete h[m]; return 0; }
      case 'ZRANGEBYSCORE': return Object.entries(at(k).v).filter(([, s]) => s >= Number(a[0])).map(([m]) => m);
      case 'INCR': { const h = at(k, 1).v; return (h.n = (h.n || 0) + 1); }
      case 'GET': { const n = at(k).v.n; return n == null ? null : String(n); }
      case 'EXPIRE': if (D[k]) D[k].x = now + a[0] * 1000; return 1;
    }
    throw new Error('the local store does not know ' + c);
  });
  saving ||= setTimeout(async () => { saving = null; await fs.mkdir(path.dirname(FILE()), { recursive: true }); await fs.writeFile(FILE(), JSON.stringify(D)); }, 300);
  return out;
}
