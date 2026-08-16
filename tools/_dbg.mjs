#!/usr/bin/env node
// Stage 2: compare inline [MENU] blocks across pages and vs Script.js menu section.
import { readFileSync } from 'node:fs';

const pages = ['about.html', 'Home.html', 'StudyInAustralia.html', 'StudyInCanada.html', 'Testimonial.html'];
const menuRe = /var menuToggleBtn\s*=|const menuToggleBtn\s*=/;

function getMenu(html) {
  const i = html.search(menuRe);
  if (i < 0) return null;
  // capture ~40 lines starting near the DOMContentLoaded block containing menuToggleBtn
  const blockStart = html.lastIndexOf('DOMContentLoaded', i);
  return html.slice(blockStart, Math.min(html.length, blockStart + 1600)).split(/\r?\n/).slice(0, 26).join('\n');
}

for (const p of pages) {
  const html = readFileSync(`CONPTA/${p}`, 'utf8');
  console.log(`\n===== ${p} =====`);
  const m = getMenu(html);
  console.log(m ? m.slice(0, 1200) : '(no menu block)');
}
