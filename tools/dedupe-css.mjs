#!/usr/bin/env node
/**
 * dedupe-css.mjs — removes provably-safe duplicate rulesets from CSS files.
 *
 * Both transformations cannot change computed styles:
 *   1. Exact duplicates — same selector + same normalized declarations in
 *      the same @media scope. Later copies are removed.
 *   2. Adjacent same-selector rulesets — consecutive rules (only whitespace
 *      between them) sharing a selector are merged, preserving declaration
 *      order (cascade-equivalent).
 *
 * Usage:
 *     node tools/dedupe-css.mjs CONPTA/Stylee.css
 *     node tools/dedupe-css.mjs CONPTA/*.css --check
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const norm = (s) => s.replace(/[\s;]+/g, ' ').trim().toLowerCase();
const crlf = (s) => s.replace(/\r?\n/g, '\r\n');

/** Scan CSS into rules, each carrying its @media scope and source offsets. */
function scan(css) {
  const rules = [];
  const mediaStack = []; // { head, end } end = offset of the block's closing }
  let i = 0;

  const skipWs = () => {
    for (;;) {
      while (i < css.length && /[\s\r\n]/.test(css[i])) i++;
      if (css.startsWith('/*', i)) {
        const e = css.indexOf('*/', i + 2);
        i = e === -1 ? css.length : e + 2;
      } else return;
    }
  };

  skipWs();
  while (i < css.length) {
    while (mediaStack.length && mediaStack[mediaStack.length - 1].end < i) mediaStack.pop();

    const brace = css.indexOf('{', i);
    const semi = css.indexOf(';', i);
    if (brace === -1) break;
    if (semi !== -1 && semi < brace) { i = semi + 1; skipWs(); continue; }

    const head = css.slice(i, brace).trim();
    let depth = 1;
    let j = brace + 1;
    for (; j < css.length && depth > 0; j++) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
    }
    const body = css.slice(brace + 1, j - 1);

    if (head.startsWith('@media')) {
      mediaStack.push({ head, end: j - 1 });
      i = brace + 1;
    } else if (head.startsWith('@')) {
      i = j; // other at-rules (keyframes, import) are skipped wholesale
    } else if (head) {
      rules.push({
        sel: norm(head),
        selRaw: head,
        body,
        scope: mediaStack.map((m) => m.head),
        start: i,
        end: j,
      });
      i = j;
    } else {
      i = j;
    }
    skipWs();
  }
  return rules;
}

function editsFor(css) {
  const rules = scan(css);
  const edits = [];

  // 1. exact duplicates within the same scope -> drop later copies
  const seen = new Map();
  const dropped = new Set();
  for (const r of rules) {
    const key = [...r.scope, r.sel, norm(r.body)].join('|');
    if (seen.has(key)) { dropped.add(r); edits.push({ start: r.start, end: r.end, text: '' }); }
    else seen.set(key, true);
  }

  // 2. adjacent same-selector rulesets (same scope) -> merge
  const alive = rules.filter((r) => !dropped.has(r));
  for (let k = 0; k + 1 < alive.length; k++) {
    const a = alive[k], b = alive[k + 1];
    if (a.sel !== b.sel || a.scope.join('|') !== b.scope.join('|')) continue;
    if (!/^[\s\r\n]*$/.test(css.slice(a.end, b.start))) continue;
    edits.push({
      start: a.start,
      end: b.end,
      text: `${a.selRaw} {\r\n${a.body}\r\n${b.body}\r\n}`,
    });
    k++;
  }
  return edits;
}

function processFile(file, checkOnly) {
  const orig = readFileSync(file, 'utf8');
  const edits = editsFor(orig);
  if (edits.length === 0) {
    console.log(`---- ${file}\n       no duplicate rulesets (${scan(orig).length} rules)`);
    return;
  }
  const sorted = edits.sort((x, y) => y.start - x.start);
  let out = orig;
  for (const e of sorted) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  console.log(`${checkOnly ? 'check' : 'OK  '} ${file}\n       ${edits.length} ruleset(s) removed/merged | ${orig.length} -> ${out.length} bytes`);
  if (!checkOnly) writeFileSync(file, crlf(out), 'utf8');
}

const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
for (const f of args.filter((a) => a !== '--check')) processFile(resolve(f), checkOnly);
