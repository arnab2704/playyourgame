// Runs the whole site on this computer, with ratings, play counts and the admin page: node dev.mjs [--demo] [port]
// --demo fills a separate file with made-up numbers, so the admin page has something to show.
import http from 'node:http'; import { promises as fs } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url)), demo = process.argv.includes('--demo'), PORT = Number(process.argv.slice(2).find(a => /^\d+$/.test(a)) || 8000);
process.chdir(ROOT);
for (const k of ['KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL', 'BLOB_READ_WRITE_TOKEN', 'VERCEL']) delete process.env[k]; // never the live data
process.env.ADMIN_PASSWORD = 'try-it-on-my-computer'; // works only here; the live site has its own
process.env.PLAYS_FILE = path.join(ROOT, 'data', demo ? 'plays-demo.json' : 'plays.json');
if (demo) await makeDemo();
const api = {}; for (const n of ['reviews', 'play', 'admin', 'feedback', 'sync']) api[n] = (await import(pathToFileURL(path.join(ROOT, 'api', n + '.js')))).default;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x'), fn = /^\/api\/(\w+)$/.exec(u.pathname);
    if (fn && api[fn[1]]) {
      let body = ''; for await (const c of req) body += c;
      const w = { setHeader: (k, v) => res.setHeader(k, v), status(c) { res.statusCode = c; return w; }, json(o) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); } };
      return await api[fn[1]]({ method: req.method, query: Object.fromEntries(u.searchParams), headers: req.headers, body }, w);
    }
    const f = path.join(ROOT, decodeURIComponent(u.pathname)), rel = path.relative(ROOT, f);
    if (rel.startsWith('..') || /^(data|\.)/.test(rel)) { res.statusCode = 404; return res.end('not found'); }
    const st = await fs.stat(f);
    if (st.isDirectory() && !u.pathname.endsWith('/')) { res.statusCode = 301; res.setHeader('Location', u.pathname + '/'); return res.end(); }
    const file = st.isDirectory() ? path.join(f, 'index.html') : f, data = await fs.readFile(file);
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream'); res.setHeader('Cache-Control', 'no-cache'); res.end(data);
  } catch (e) { const gone = e.code === 'ENOENT'; res.statusCode = gone ? 404 : 500; res.end(gone ? 'not found' : 'error'); if (!gone) console.error(e); }
}).listen(PORT, '127.0.0.1', () => console.log(`Site:  http://localhost:${PORT}/\nAdmin: http://localhost:${PORT}/admin/  (the local password is near the top of dev.mjs)${demo ? '\nShowing made-up numbers.' : ''}`));

async function makeDemo() {
  const { GAMES, india } = await import('./api/_store.js'); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, D = {}, live = {}, met = {};
  const inc = (h, f, n) => { h[f] = (h[f] || 0) + n; }, pick = o => { const ks = Object.keys(o); let r = rnd() * ks.reduce((a, k) => a + o[k], 0); for (const k of ks) if ((r -= o[k]) <= 0) return k; return ks[0]; };
  const like = Object.fromEntries(GAMES.map(g => [g, .3 + rnd() ** 2 * 3])), leave = Object.fromEntries(GAMES.map(g => [g, .08 + rnd() * .35]));
  for (let i = 89; i >= 0; i--) {
    const day = india(Date.now() - i * 86400e3).day, h = {}, u = {}, play = {}; D['pyg:d:' + day] = { v: h }; D['pyg:u:' + day] = { v: u }; D['pyg:u:' + day + ':play'] = { v: play };
    const people = Math.round((20 + (90 - i) * 1.6) * (.8 + rnd() * .5) * (i === 0 ? .5 : 1));
    for (let k = 0; k < people; k++) {
      const id = 'p' + Math.floor(rnd() * (200 + (90 - i) * 25)); if (u[id]) continue; u[id] = 1; inc(h, 'g:home:o', 1);
      if (!met[id]) { met[id] = 1; inc(h, 'new', 1); } inc(h, 'v:' + pick({ phone: 78, computer: 17, tablet: 5 }), 1); inc(h, rnd() < .12 ? 'a:app' : 'a:web', 1); const src = pick({ instagram: 40, facebook: 18, whatsapp: 14, search: 8, other: 3, direct: 17 }); (D[`pyg:u:${day}:from:${src}`] ||= { v: {} }).v[id] = 1;
      const lang = pick({ en: 30, hi: 34, bn: 12, ta: 8, te: 8, kn: 5, or: 3 });
      for (let n = 1 + Math.floor(rnd() * 3); n--;) {
        const g = pick(like); inc(h, `g:${g}:o`, 1); (D[`pyg:u:${day}:${g}`] ||= { v: {} }).v[id] = 1; inc(h, `g:${g}:t`, Math.round(15 + rnd() * 30)); if (rnd() < leave[g]) continue;
        const r = 1 + Math.floor(rnd() * 4), f = Math.round(r * (.5 + rnd() * .5)); play[id] = 1; (D[`pyg:u:${day}:from:${src}:play`] ||= { v: {} }).v[id] = 1;
        inc(h, `g:${g}:p`, 1); inc(h, `g:${g}:s`, r); inc(h, `g:${g}:f`, f); inc(h, `g:${g}:t`, Math.round(r * (50 + rnd() * 110))); inc(h, 'l:' + lang, r);
        inc(h, 'h:' + String((15 + Math.floor((rnd() + rnd() + rnd()) * 8) - 6) % 24).padStart(2, '0'), r);
      }
    }
  }
  for (let k = 0; k < 17; k++) live[pick(like) + '|' + k] = Date.now() + 3600e3;
  D['pyg:live'] = { v: live }; await fs.mkdir('data', { recursive: true }); await fs.writeFile(process.env.PLAYS_FILE, JSON.stringify(D));
}
