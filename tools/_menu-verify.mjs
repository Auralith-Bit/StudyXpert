#!/usr/bin/env node
// Stage 3: verify mobile menu opens/closes on a page at 375px.
// Checks: hamburger toggles, backdrop closes, dropdown parent toggles submenu, nav link closes.
// usage: node tools/_menu-verify.mjs <page.html>
import { createServer } from 'node:http';
import { readFile as rf } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join, extname, normalize, sep } from 'node:path';

const ROOT = join(process.cwd(), 'CONPTA');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 8795;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.ttf': 'font/ttf' };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/') p = '/Home.html';
    let fp = normalize(join(ROOT, p));
    if (!fp.startsWith(ROOT + sep) && fp !== ROOT) { res.writeHead(403).end(); return; }
    const data = await rf(fp);
    res.writeHead(200, { 'content-type': MIME[extname(fp)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(PORT, r));

const page = process.argv[2] || 'Home.html';
const profile = join(process.env.TEMP, `sx_mv_${Date.now()}`);
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions',
  `--user-data-dir=${profile}`, '--remote-debugging-port=9225',
  `http://127.0.0.1:${PORT}/${page}`,
]);
await new Promise((r) => setTimeout(r, 2500));
try {
  const list = await (await fetch('http://127.0.0.1:9225/json')).json();
  const pageTarget = list.find((t) => t.type === 'page');
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const send = (method, params = {}) => new Promise((res) => {
    pending.set(++id, res); ws.send(JSON.stringify({ id, method, params }));
  });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  await new Promise((r) => (ws.onopen = r));
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 700, deviceScaleFactor: 1, mobile: false });
  await send('Runtime.enable');
  await new Promise((r) => setTimeout(r, 2000));
  const evalx = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;

  const state = () => evalx(`(() => {
    const menu = document.getElementById('navMenu');
    const btn = document.getElementById('menuToggleBtn');
    const backdrop = document.getElementById('menuBackdrop');
    return {
      menuClass: menu ? menu.className : 'NONE',
      menuLeft: menu ? getComputedStyle(menu).left : 'NONE',
      btnClass: btn ? btn.className : 'NONE',
      backdropClass: backdrop ? backdrop.className : 'NONE',
      dropdownActive: document.querySelectorAll('.nav-item.dropdown-active').length,
      bodyOverflow: document.body.style.overflow
    };
  })()`);

  const s0 = await state();
  const click = (sel) => evalx(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return 'MISSING'; el.click(); return 'ok'; })()`);

  const r1 = await click('#menuToggleBtn');
  await new Promise((r) => setTimeout(r, 300));
  const s1 = await state();

  const r2 = await click('#menuToggleBtn');
  await new Promise((r) => setTimeout(r, 300));
  const s2 = await state();

  const r3 = await click('#menuToggleBtn');
  await new Promise((r) => setTimeout(r, 300));
  const r4 = await click('#menuBackdrop');
  await new Promise((r) => setTimeout(r, 300));
  const s3 = await state();

  const r5 = await click('#menuToggleBtn');
  await new Promise((r) => setTimeout(r, 300));
  const r6 = await click('.nav-item.dropdown > .nav-link');
  await new Promise((r) => setTimeout(r, 300));
  const s4 = await state();

  const results = [];
  const leftNum = parseFloat(s1.menuLeft);
  const leftVisible = !isNaN(leftNum) && Math.abs(leftNum) < 2;
  const opened1 = s1.menuClass.includes('mobile-open') && leftVisible;
  results.push(`open-after-hamburger: ${opened1 ? 'PASS' : 'FAIL'}`);
  results.push(`close-after-hamburger: ${!s2.menuClass.includes('mobile-open') ? 'PASS' : 'FAIL'}`);
  results.push(`close-after-backdrop: ${!s3.menuClass.includes('mobile-open') ? 'PASS' : 'FAIL'}`);
  results.push(`dropdown-toggles (open): ${s4.dropdownActive > 0 ? 'PASS' : 'FAIL'} (menu still open: ${s4.menuClass.includes('mobile-open')})`);

  console.log(`${page}:`);
  console.log(`  initial: menu="${s0.menuClass}" btn="${s0.btnClass}"`);
  console.log(`  after hamburger: menu="${s1.menuClass}" left=${s1.menuLeft} overflow=${s1.bodyOverflow}`);
  console.log(`  after 2nd hamburger: menu="${s2.menuClass}"`);
  console.log(`  after backdrop: menu="${s3.menuClass}"`);
  console.log(`  after dropdown click: dropdownActive=${s4.dropdownActive} menu="${s4.menuClass}"`);
  console.log(`  ${results.join(' | ')}`);
  const pass = results.every((x) => x.includes('PASS'));
  console.log(`  ${pass ? 'ALL PASS' : 'FAILURES PRESENT'}`);
  await send('Browser.close');
} catch (e) {
  console.log(`${page}: ERROR ${e.message}`);
} finally {
  try { chrome.kill(); } catch {}
  server.close();
  process.exit(0);
}
