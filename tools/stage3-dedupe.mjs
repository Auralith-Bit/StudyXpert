#!/usr/bin/env node
// Stage 3: unify mobile-menu wiring to a single Script.js include.
//  - 18 pages: remove inline menu <script> block; insert Script.js include if missing.
//  - Home.html: strip the Script.js copy from its first script block (keep FAQ), add include.
//  - Testimonial.html: add Script.js include (menu lives in Testimonial.js, removed there).
//  - Testimonial.js: remove the (broken) mobile-menu block.
// Output: files rewritten with pure CRLF, UTF-8 without BOM.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'CONPTA');
const blockRe = /<script(?:\s[^>]*)?>[\s\S]*?<\/script>/g;
const simpleRe = /^<script>\r\ndocument\.addEventListener\('DOMContentLoaded', function \(\) \{/;

function norm(text) {
    let s = text.replace(/^\uFEFF/, '');
    s = s.replace(/\r\n/g, '\n').replace(/\n/g, '\r\n');
    return s;
}

const files = readdirSync(DIR).filter(f => /\.html$/i.test(f)).sort();
const report = [];

for (const f of files) {
    const fp = join(DIR, f);
    let src = readFileSync(fp, 'utf8');
    const before = src.length;
    let ops = [];
    const blocks = [...src.matchAll(blockRe)];

    for (const m of blocks) {
        const blk = m[0];
        if (!blk.includes('toggleMobileMenu')) continue;

        if (simpleRe.test(blk)) {
            if (src.includes('<script src="Script.js">')) {
                src = src.replace(blk, '');
                ops.push('removed inline menu block (page already includes Script.js)');
            } else {
                src = src.replace(blk, '<script src="Script.js"></script>');
                ops.push('replaced inline menu block with Script.js include');
            }
        } else if (f === 'Home.html' && blk.includes('document.addEventListener(\'DOMContentLoaded\', () => {')) {
            const inner = blk.slice('<script>'.length, -'</script>'.length);
            const faqLine = 'document.addEventListener("DOMContentLoaded", function () {';
            const faqIdx = inner.indexOf(faqLine);
            if (faqIdx === -1) throw new Error('Home FAQ boundary not found');
            const cut = inner.match(/^[\s\S]*?\r?\n(?=        document\.addEventListener\("DOMContentLoaded", function \(\) \{)/);
            const keep = inner.slice(cut ? cut[0].length : faqIdx);
            const replacement = '<script src="Script.js"></script>\r\n<script>\r\n' + keep + '\r\n</script>';
            src = src.replace(blk, replacement);
            ops.push('Home: stripped Script.js copy, kept FAQ, added include');
        } else {
            ops.push('UNEXPECTED menu block shape — left untouched');
        }
    }

    if (f === 'Testimonial.html' && !src.includes('<script src="Script.js">')) {
        src = src.replace('<script src="Testimonial.js"></script>', '<script src="Script.js"></script>\r\n<script src="Testimonial.js"></script>');
        ops.push('added Script.js include before Testimonial.js');
    }

    src = norm(src);
    if (src.length !== before) {
        writeFileSync(fp, src);
        report.push(`${f}: ${ops.join('; ') || 'no change'} (${before} -> ${src.length} bytes)`);
    } else {
        report.push(`${f}: (no byte change)`);
    }
}

// Testimonial.js: drop the mobile-menu section (handled by Script.js now)
{
    const fp = join(DIR, 'Testimonial.js');
    let src = readFileSync(fp, 'utf8');
    const menuSection = src.match(/    \/\* ---------- Mobile Menu Toggle \(shared header behaviour\) ---------- \*\/[\s\S]*?\n    \}\n\n(?=    \/\* ---------- Newsletter subscribe)/);
    if (menuSection) {
        src = src.replace(menuSection[0], '');
        writeFileSync(fp, norm(src));
        report.push('Testimonial.js: removed mobile-menu block');
    } else {
        report.push('Testimonial.js: menu block not found (no change)');
    }
}

console.log(report.join('\n'));
