// Sprawdza po buildzie: (1) czy każdy adres ze starej strony (tools/old-urls.txt) ma
// odpowiednik w dist/ lub przekierowanie w public/_redirects, (2) czy linki i obrazki
// wewnętrzne w wygenerowanym HTML prowadzą do istniejących plików.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const redirects = new Map(
  readFileSync('public/_redirects', 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => l.trim().split(/\s+/)).map(([from, to]) => [from, to]),
);
const resolve = (p) => {
  p = decodeURIComponent(p.split('#')[0].split('?')[0]);
  if (!p.startsWith('/')) return true;
  const f = path.join(DIST, p);
  if (p.endsWith('/')) return existsSync(path.join(f, 'index.html'));
  return existsSync(f) || existsSync(path.join(f, 'index.html'));
};

let bad = 0;
const old = readFileSync('tools/old-urls.txt', 'utf8').split('\n').filter(Boolean);
for (const u of old) {
  const p = new URL(u).pathname;
  if (!resolve(p) && !redirects.has(p)) { console.log('BRAK starego URL:', p); bad++; }
}
console.log(`Stare adresy: ${old.length - bad}/${old.length} zachowane`);

const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
const broken = new Map();
for (const file of walk(DIST)) {
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const u = m[1].replace(/&amp;/g, '&');
    if (u.startsWith('//')) continue;
    if (!resolve(u) && !redirects.has(u.split('#')[0])) broken.set(u, (broken.get(u) || []).concat(path.relative(DIST, file)));
  }
}
for (const [u, files] of broken) console.log('ZŁY LINK:', u, '←', files.slice(0, 3).join(', '), files.length > 3 ? `(+${files.length - 3})` : '');
console.log(`Uszkodzone linki wewnętrzne: ${broken.size}`);
process.exit(bad || broken.size ? 1 : 0);
