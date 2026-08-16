#!/usr/bin/env node
// Stage 5: authoritative image audit. For each file in CONPTA/images/, search all
// HTML/CSS/JS for `images/<name>` or a bare `<name>` reference and report the
// first real match (file + context). Files with no match are safe to delete.
import { readFileSync, readdirSync, statSync } from 'node:fs';

const root = 'CONPTA';
const all = readdirSync(root).filter((f) => f.endsWith('.html') || f.endsWith('.css') || f.endsWith('.js'));
const content = new Map(all.map((f) => [f, readFileSync(`${root}/${f}`, 'utf8')]));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const dir = `${root}/images`;
const files = readdirSync(dir).filter((f) => statSync(`${dir}/${f}`).isFile());
const results = [];

for (const f of files) {
  const prefixed = new RegExp('images/' + esc(f), 'i');
  const bare = new RegExp('(?<![\\w/])' + esc(f), 'i');
  let evidence = null;
  for (const [name, text] of content) {
    let m = prefixed.exec(text);
    if (!m) m = bare.exec(text);
    if (m) {
      const s = m.index - 30 < 0 ? 0 : m.index - 30;
      evidence = `${name}: ...${text.slice(s, m.index + 30).replace(/[\r\n]+/g, ' ')}`;
      break;
    }
  }
  const MB = +(statSync(`${dir}/${f}`).size / 1e6).toFixed(2);
  results.push({ f, MB, evidence });
}

const dead = results.filter((r) => !r.evidence);
const alive = results.filter((r) => r.evidence);
const sum = (arr) => arr.reduce((s, r) => s + r.MB, 0);

console.log(`REFERENCED (${alive.length} files, ${sum(alive).toFixed(1)}MB):`);
for (const r of alive) console.log(`  ${r.f}  ${r.MB}MB  <- ${r.evidence}`);
console.log(`\nUNREFERENCED (${dead.length} files, ${sum(dead).toFixed(1)}MB) - safe to delete:`);
for (const r of dead) console.log(`  ${r.f}  ${r.MB}MB`);
