// Builds /lang/<code>/<name>.js from lang/src/<name>.txt, and tells lang.js which games have their own dictionary.
// A source line is: English | Hindi | Bengali | Odia | Tamil | Telugu | Kannada. "{}" stands for a number or a name.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), codes = ['hi', 'bn', 'or', 'ta', 'te', 'kn'], games = []; let bad = 0;
const script = { hi: /[\u0900-\u097f]/, bn: /[\u0980-\u09ff]/, or: /[\u0b00-\u0b7f]/, ta: /[\u0b80-\u0bff]/, te: /[\u0c00-\u0c7f]/, kn: /[\u0c80-\u0cff]/ };
for (const f of fs.readdirSync(path.join(here, 'src')).filter(f => f.endsWith('.txt')).sort()) {
  const name = f.slice(0, -4), D = Object.fromEntries(codes.map(c => [c, {}])); let n = 0; const seen = new Set();
  fs.readFileSync(path.join(here, 'src', f), 'utf8').split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line[0] === '#') return; const p = line.split(' | ').map(s => s.trim()), at = `${f}:${i + 1}`, say = m => { bad++; console.log(at, m, '->', p[0].slice(0, 50)); };
    if (p.length !== 7) return say(`has ${p.length} columns, not 7`); if (seen.has(p[0].toLowerCase())) say('is there twice'); seen.add(p[0].toLowerCase()); n++;
    const want = (p[0].match(/\{\w*\}/g) || []).length;
    codes.forEach((c, k) => { const v = p[k + 1]; if ((v.match(/\{\w*\}/g) || []).length !== want) say(`${c}: the {} do not match`); for (const o of codes) if (o !== c && script[o].test(v.replace(/[\u0964\u0965]/g, ''))) say(`${c}: has ${o} letters`); D[c][p[0]] = v; });
  });
  for (const c of codes) { fs.mkdirSync(path.join(here, c), { recursive: true }); fs.writeFileSync(path.join(here, c, name + '.js'), 'PYG.add(' + JSON.stringify(D[c]) + ');\n'); }
  if (name !== 'common') games.push(name); console.log(name, n);
}
const L = path.join(here, '..', 'lang.js'); fs.writeFileSync(L, fs.readFileSync(L, 'utf8').replace(/var DONE = \[.*?\];/, `var DONE = [${games.map(g => `'${g}'`).join(', ')}];`));
if (bad) { console.log(bad, 'problems'); process.exit(1); }
