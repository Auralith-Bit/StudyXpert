#!/usr/bin/env node
// Stage 2: full button/JS inventory across all CONPTA pages.
// Gathers: <a>, <button>, elements with onclick, inline+external JS listener
// bindings, then cross-references targets and element existence.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';

const root = 'CONPTA';
const pages = readdirSync(root).filter((f) => f.endsWith('.html') && !f.includes('partials'));
const jsFiles = readdirSync(root).filter((f) => f.endsWith('.js'));
const htmlCache = new Map(pages.map((p) => [p, readFileSync(`${root}/${p}`, 'utf8')]));
const jsCache = new Map(jsFiles.map((j) => [j, readFileSync(`${root}/${j}`, 'utf8')]));

const exists = (target) => {
  const base = target.split(/[?#]/)[0];
  if (!base) return 'hash-anchor';
  if (/^[a-z][a-z0-9+.-]*:/i.test(base)) return 'external';
  if (base === '') return 'empty';
  const file = base.endsWith('/') ? base + 'Home.html' : base;
  if (htmlCache.has(file)) return 'ok';
  return 'MISSING-FILE';
};

const strip = (s) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 45);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function collectInteractive(html) {
  const out = { anchors: [], buttons: [], onclickEls: [], inlineScripts: [] };
  for (const m of html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
    const tag = m[0];
    out.anchors.push({
      href: /href\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? null,
      onclick: /onclick\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? null,
      text: strip(m[1]),
      cls: /class\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? '',
      id: /id\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? null,
    });
  }
  for (const m of html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)) {
    const tag = m[0];
    out.buttons.push({
      type: /type\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? 'submit(implied)',
      onclick: /onclick\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? null,
      text: strip(m[1]),
      cls: /class\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? '',
      id: /id\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? null,
    });
  }
  // elements with onclick that are not <a>/<button>
  const anonIds = new Set([...html.matchAll(/<(?!a\b|button\b)\w+[^>]*?\sonclick\s*=/gi)].map((m) => m.index));
  for (const idx of anonIds) {
    const start = html.lastIndexOf('<', idx);
    const end = html.indexOf('>', idx);
    const tag = html.slice(start, end + 1);
    out.onclickEls.push({
      el: /^<\s*(\w+)/.exec(tag)?.[1],
      onclick: /onclick\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1],
      cls: /class\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? '',
      id: /id\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? null,
    });
  }
  for (const m of html.matchAll(/<script(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    out.inlineScripts.push(m[1]);
  }
  return out;
}

function bindingsFromJs(code) {
  const bindings = [];
  for (const m of code.matchAll(/addEventListener\(\s*['"]([^'"]+)['"]/g)) bindings.push({ ev: m[1], via: 'addEventListener' });
  for (const m of code.matchAll(/\.onclick\s*=/g)) bindings.push({ ev: 'click', via: 'onclick=' });
  for (const m of code.matchAll(/getElementById\(\s*['"]([^'"]+)['"]/g)) bindings.push({ id: m[1] });
  for (const m of code.matchAll(/querySelector\(\s*['"]#([^'"]+)['"]/g)) bindings.push({ id: m[1] });
  for (const m of code.matchAll(/querySelectorAll\(\s*['"]([.#][^'"]+)['"]/g)) bindings.push({ sel: m[1] });
  for (const m of code.matchAll(/classList\.(add|toggle|remove)\(\s*['"]([^'"]+)['"]/g)) bindings.push({ cls: m[2] });
  return bindings;
}

const report = {};
for (const page of pages) {
  const html = htmlCache.get(page);
  const inter = collectInteractive(html);
  const scripts = [...html.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);

  const pageReport = {
    externalScripts: scripts.map((s) => /src\s*=\s*["']([^"']+)["']/i.exec(s)?.[1]).filter(Boolean),
    anchors: inter.anchors.map((a) => ({
      ...a,
      status: a.onclick ? 'onclick' : (a.href === null ? 'NO-HREF' : (a.href === '#' ? 'HASH#' : (a.href === '' ? 'EMPTY' : (a.href.startsWith('#') ? 'anchor' : exists(a.href))))),
    })),
    buttons: inter.buttons.map((b) => ({
      ...b,
      status: b.onclick ? 'onclick' : 'no-handler',
    })),
    onclickEls: inter.onclickEls,
    inlineBindings: inter.inlineScripts.flatMap((s, si) => bindingsFromJs(s).map((b) => ({ ...b, block: si + 1 }))),
  };

  // Resolve which external JS actually applies to this page
  const applied = [];
  for (const src of pageReport.externalScripts) {
    const name = src.split('/').pop();
    if (jsCache.has(name)) {
      const b = bindingsFromJs(jsCache.get(name));
      applied.push({ src, bindings: b });
    } else {
      applied.push({ src, bindings: [], UNRESOLVED: true });
    }
  }
  pageReport.appliedJs = applied;
  report[page] = pageReport;
}

writeFileSync('tools/_btn-audit.json', JSON.stringify(report, null, 1), 'utf8');

// ---------- Console summary ----------
console.log('=== BUTTON/LINK SUMMARY ===');
for (const page of pages) {
  const r = report[page];
  const flags = [];
  r.anchors.forEach((a) => {
    if (a.status === 'NO-HREF' || a.status === 'HASH#' || a.status === 'EMPTY' || a.status === 'MISSING-FILE') flags.push(`a[${a.text || a.cls || '?'}] ${a.href ?? '(no href)'} -> ${a.status}`);
  });
  console.log(`\n## ${page}`);
  console.log(`  scripts: ${r.externalScripts.join(', ') || '(none)'}`);
  console.log(`  <a> total=${r.anchors.length} buttons=${r.buttons.length} onclick-el=${r.onclickEls.length}`);
  if (flags.length) flags.forEach((f) => console.log(`  FLAG: ${f}`));
}

console.log('\n=== FLAGGED ISSUES (deduped) ===');
const allFlags = new Map();
for (const page of pages) {
  const r = report[page];
  for (const a of r.anchors) {
    if (a.status === 'HASH#' || a.status === 'EMPTY') {
      const k = `dead-href:${a.text || a.cls || a.href}`;
      if (!allFlags.has(k)) allFlags.set(k, []);
      allFlags.get(k).push(page);
    }
    if (a.status === 'MISSING-FILE') {
      const k = `missing-target:${a.href}`;
      if (!allFlags.has(k)) allFlags.set(k, []);
      allFlags.get(k).push(page);
    }
  }
  for (const b of r.buttons) if (!b.onclick) {
    const k = `no-handler:${b.text || b.cls || '?'}`;
    if (!allFlags.has(k)) allFlags.set(k, []);
    allFlags.get(k).push(page);
  }
  // JS binds to IDs/classes that don't exist on this page
  const allJsBindings = [
    ...r.inlineBindings.map((b) => ({ ...b, src: 'inline' })),
    ...r.appliedJs.flatMap((js) => js.bindings.map((b) => ({ ...b, src: js.src }))),
  ];
  const doc = htmlCache.get(page);
  const idPresent = (id) => new RegExp(`id\\s*=\\s*["']${esc(id)}["']`).test(doc);
  const classPresent = (sel) => {
    if (sel.startsWith('.')) return new RegExp(`class\\s*=\\s*["'][^"']*\\b${esc(sel.slice(1))}\\b`).test(doc);
    return false;
  };
  const seen = new Set();
  for (const bd of allJsBindings) {
    const target = bd.id || bd.sel;
    if (!target) continue;
    const present = bd.id ? idPresent(bd.id) : classPresent(bd.sel);
    if (!present) {
      const k = bd.id ? `js-id-${bd.id}` : `js-class-${bd.sel}`;
      if (seen.has(k)) continue;
      seen.add(k);
      if (!allFlags.has(k)) allFlags.set(k, []);
      allFlags.get(k).push(`${page} (${bd.src} binds ${bd.id ? '#' + bd.id : bd.sel}, NOT in static DOM)`);
    }
  }
}
for (const [k, v] of allFlags) console.log(`- ${k}: ${[...new Set(v)].join(', ')}`);
console.log('\n(JSON dump: tools/_btn-audit.json)');
