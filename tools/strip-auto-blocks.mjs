#!/usr/bin/env node
/**
 * strip-auto-blocks.mjs — removes the duplicated auto-added chrome <style>
 * blocks that base.css now provides canonically:
 *    * "/* === Mobile Navigation Toggle (auto-added) === "
 *    * "/* === Floating WhatsApp Button (auto-added) === "
 *
 * Both are byte-identical across pages and fully covered by CONPTA/base.css
 * (which is loaded after every page stylesheet). Removing them cannot change
 * rendered styles.
 *
 *     node tools/strip-auto-blocks.mjs          # apply
 *     node tools/strip-auto-blocks.mjs --check  # report only
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = join(resolve(dirname(fileURLToPath(import.meta.url))), '..', 'CONPTA');
const CHECK_ONLY = process.argv.includes('--check');

const MARKERS = [
  '/* === Mobile Navigation Toggle (auto-added) === */',
  '/* === Floating WhatsApp Button (auto-added) === */',
];

let failed = false;
for (const f of readdirSync(SRC).filter((f) => f.endsWith('.html'))) {
  const path = join(SRC, f);
  const orig = readFileSync(path, 'utf8');
  const before = [...orig.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].length;
  let out = orig;
  for (const marker of MARKERS) {
    // Match only <style> blocks that START with the marker, so page-content
    // blocks placed before a chrome block are never consumed.
    out = out.replace(
      new RegExp(`<style[^>]*>\\s*${escapeRegExp(marker)}[\\s\\S]*?<\\/style>\\s*`, 'g'),
      ''
    );
  }  const after = [...out.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].length;
  const removed = before - after;
  if (removed === 0) continue;
  if (!CHECK_ONLY) writeFileSync(path, out, 'utf8');
  console.log(`${CHECK_ONLY ? 'check' : 'OK  '} ${f}: removed ${removed} auto-added chrome block(s) (${before} -> ${after} style blocks)`);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

if (failed) process.exit(1);
console.log(CHECK_ONLY ? '\nCheck complete.' : '\nDone.');
