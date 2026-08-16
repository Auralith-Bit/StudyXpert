#!/usr/bin/env node
// Stage 5: report <img> tags lacking loading="lazy" (non-critical candidates),
// grouped by page, excluding tiny logos/nav icons.
import { readFileSync, readdirSync, statSync } from 'node:fs';

const root = 'CONPTA';
const pages = readdirSync(root).filter((f) => f.endsWith('.html'));
for (const page of pages) {
  const text = readFileSync(`${root}/${page}`, 'utf8');
  const imgs = [...text.matchAll(/<img\b[^>]*>/gi)].filter((m) => !/loading\s*=/i.test(m[0]));
  const flagged = [];
  for (const m of imgs) {
    const src = /src\s*=\s*["']([^"']+)["']/i.exec(m[0]);
    const isLogo = /logo|(?:^|\/)logo/i.test(src?.[1] || '');
    if (src && !isLogo && !/data:image/i.test(src[1])) flagged.push(src[1]);
  }
  if (flagged.length) console.log(`${page}: ${flagged.length} img(s) without lazy`);
}
