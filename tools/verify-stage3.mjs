#!/usr/bin/env node
// Stage 3 final verification.
//   * every page links base.css last among HEAD stylesheets
//   * remaining inline <style> blocks are page-content overrides (labeled)
//   * all files stay pure CRLF
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'CONPTA';
const files = readdirSync(SRC).filter((f) => f.endsWith('.html'));
let ok = true;

for (const f of files) {
  const t = readFileSync(join(SRC, f), 'utf8');
  const head = t.slice(0, t.indexOf('</head>') === -1 ? t.length : t.indexOf('</head>'));
  const headLinks = [...head.matchAll(/<link rel="stylesheet" href="([^"]+\.css)"/g)].map((m) => m[1]).filter((l) => !l.startsWith('http'));
  const basePos = headLinks.indexOf('base.css');
  const bad = [];

  if (basePos === -1) bad.push('base.css NOT linked in head');
  else if (basePos !== headLinks.length - 1) bad.push(`base.css not last in head (after: ${headLinks.slice(basePos + 1).join(', ')})`);

  const loneLF = (t.match(/(?<!\r)\n/g) || []).length;
  if (loneLF) bad.push(`lone LF x${loneLF}`);

  const blocks = [...t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)];
  for (const b of blocks) {
    const first = (b[1].trim().split(/\r?\n/)[0] || '').slice(0, 60);
    if (!/^\.hero-section|^\.blog-hero1|^\/\* --- COMPREHENSIVE/.test(first)) {
      bad.push(`unexpected inline <style>: ${first}`);
    }
  }

  if (bad.length) { ok = false; console.log(`BAD  ${f}: ${bad.join(' | ')}`); }
  else console.log(`OK   ${f} (head: ${headLinks.join(', ')}${blocks.length ? ` | inline x${blocks.length}` : ''})`);
}
console.log(ok ? '\nALL PAGES CLEAN' : '\nPROBLEMS FOUND');
process.exit(ok ? 0 : 1);
