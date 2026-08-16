#!/usr/bin/env node
/**
 * extract-inline-css.mjs — StudyXperts CSS extraction tool (optional, zero deps).
 *
 * Moves the inline <style> blocks out of the remaining pages and into
 * external per-page stylesheets, so every page follows the same pattern:
 * page CSS + base.css (chrome) + counseling-modal.css (where used).
 *
 *     node tools/extract-inline-css.mjs          # apply
 *     node tools/extract-inline-css.mjs --check  # verify only
 *
 * Notes:
 *   * Standalone chrome blocks (mobile-menu toggle, WhatsApp float) are NOT
 *     copied — base.css provides canonical versions (verified coverage).
 *   * about/contact/Review have their nav+footer chrome sections stripped
 *     from the extracted sheet (base.css fully covers those selectors).
 *   * check/PTE mix a page rule (e.g. .hero-title) into the chrome media
 *     queries, so their chrome is kept verbatim in the extracted sheet.
 *   * The extracted <link> is inserted before the base.css link so base.css
 *     always loads last and its chrome rules win.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'CONPTA');
const CHECK_ONLY = process.argv.includes('--check');

const crlf = (s) => s.replace(/\r?\n/g, '\r\n');

/**
 * contentFrom/contentTo are the page-content slice bounds inside block 1
 * (exclusive end), expressed as indices of the block's line array after the
 * leading blank line after <style> is removed. Chrome above contentFrom
 * (navbar/header) and below contentTo (footer) is removed because base.css
 * covers it. Pages without these keys are extracted verbatim.
 */
const PAGES = {
  'about.html': { out: 'about.css', contentFrom: 240, contentTo: 1276 },
  'contact.html': { out: 'contact.css', contentFrom: 241, contentTo: 1103 },
  'Review.html': { out: 'Review.css', contentFrom: 241, contentTo: 834 },
  'check.html': { out: 'check.css' },
  'PTE.html': { out: 'PTE.css' },
  'eligibility.html': { out: 'eligibility.css' },
};
function main() {
  let failed = false;

  for (const [htmlFile, cfg] of Object.entries(PAGES)) {
    const htmlPath = join(SRC, htmlFile);
    const cssPath = join(SRC, cfg.out);
    const html = readFileSync(htmlPath, 'utf8');

    const blocks = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)];
    if (blocks.length === 0) {
      console.log(`SKIP ${htmlFile}: no inline <style> blocks`);
      continue;
    }

    // Build the external stylesheet from block 1.
    let css = blocks[0][1].replace(/^\r?\n/, '').replace(/\r?\n?$/, '');
    const lines = css.split(/\r?\n/);
    if (cfg.contentTo !== undefined) {
      // Keep only the page-content lines; navbar/header and footer chrome
      // are removed because base.css covers them.
      css = lines.slice(cfg.contentFrom, cfg.contentTo).join('\n');
    }
    // Normalize the common 4-space indent used on every line.
    const body = css
      .split(/\r?\n/)
      .map((l) => l.replace(/^\s{4}/, ''))
      .join('\n')
      .trim();
    css = crlf(`/* Extracted from ${htmlFile}; shared chrome styles live in base.css. */\r\n\r\n` + body);

    if (CHECK_ONLY) {
      console.log(`verify ${htmlFile}: blocks=${blocks.length} cssChars=${css.length}`);
      continue;
    }

    writeFileSync(cssPath, css, 'utf8');

    // Replace every <style>...</style> block and insert one <link> before base.css.
    let out = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, '');
    const pageLink = `    <link rel="stylesheet" href="${cfg.out}">`;
    if (/href="base\.css"/.test(out)) {
      out = out.replace(/(\s*<link rel="stylesheet" href="base\.css">)/, (m, link) => pageLink + '\r\n' + link);
    } else {
      out = out.replace(/<\/head>/, (m) => pageLink + '\r\n' + m);
    }
    writeFileSync(htmlPath, out, 'utf8');

    // Verify.
    const styleLeft = /<style/.test(out) ? '<style LEFT!' : 'no <style>';
    const linkCount = (out.match(new RegExp(`href="${cfg.out}"`, 'g')) || []).length;
    const baseAfter = out.indexOf(`href="${cfg.out}"`) < out.indexOf('href="base.css"');
    const ok = styleLeft === 'no <style>' && linkCount === 1 && baseAfter;
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${htmlFile} -> ${cfg.out}  blocks=${blocks.length} ${styleLeft} link=${linkCount} baseCssAfter=${baseAfter}`);
    if (!ok) failed = true;
  }

  if (failed) {
    console.error('\nExtraction finished with errors.');
    process.exit(1);
  }
  console.log('\nExtraction complete.');
}

main();
