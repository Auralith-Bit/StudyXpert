#!/usr/bin/env node
// Stage 4: verify every local css/js reference in pages resolves to a real file.
import fs from 'node:fs';
const pages = fs.readdirSync('CONPTA').filter(f => /\.html$/.test(f));
const missing = [];
for (const p of pages) {
  const s = fs.readFileSync('CONPTA/' + p, 'utf8');
  const refs = [...s.matchAll(/(?:<script[^>]*src=|href=)\s*["']([^"']+\.(?:js|css))["']/gi)].map(m => m[1]);
  for (const r of refs) {
    if (/^https?:/.test(r)) continue;
    const dec = r.split('?')[0].split('#')[0];
    if (!fs.existsSync('CONPTA/' + dec) && !fs.existsSync('CONPTA/partials/' + dec)) missing.push(p + ': ' + dec);
  }
}
console.log(missing.length ? missing.join('\n') : 'ALL LOCAL JS/CSS REFERENCES RESOLVE');
