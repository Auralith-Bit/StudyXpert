#!/usr/bin/env node
// Stage 5: find image references that bypass the `images/` prefix pattern
// (inline background-image, non-prefixed src, JS references).
import { readFileSync, readdirSync } from 'node:fs';

const html = readdirSync('CONPTA').filter((f) => f.endsWith('.html'));
const js = readdirSync('CONPTA').filter((f) => f.endsWith('.js'));
const hits = new Set();

for (const f of html) {
  const t = readFileSync('CONPTA/' + f, 'utf8');
  for (const m of t.matchAll(/url\(\s*['"]?([^'")]+)/g)) {
    const u = m[1].trim();
    if (!u.startsWith('data:') && !u.startsWith('http') && !u.startsWith('images/')) hits.add(`${f}: url(${u})`);
  }
  for (const m of t.matchAll(/src="(?!(?:images\/|https?:|data:))([^"]+)/g)) {
    const u = m[1];
    if (/\.(png|jpe?g|webp|gif|heic|svg)(\?|"|$)/i.test(u)) hits.add(`${f}: src=${u}`);
  }
}
for (const f of js) {
  const t = readFileSync('CONPTA/' + f, 'utf8');
  for (const m of t.matchAll(/['"]((?:images\/)?[^'"]+\.(?:png|jpe?g|webp|gif|heic|svg))['"]/gi)) {
    hits.add(`${f}: ${m[1].slice(0, 60)}`);
  }
}
console.log(hits.size ? [...hits].join('\n') : 'none found');
