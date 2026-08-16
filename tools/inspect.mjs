#!/usr/bin/env node
// Inspects computed styles/rects of given selectors on a page at a viewport.
// usage: node tools/inspect.mjs <page.html> <width> <sel1> [sel2 ...]
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile as rf, stat } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join, extname, normalize, sep } from 'node:path';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import http from 'node:http';

const ROOT = join(process.cwd(), 'CONPTA');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 8792;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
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

const [page, width, ...sels] = process.argv.slice(2);
const profile = mkdtempSync(join(tmpdir(), 'sx-insp-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--disable-background-networking', '--no-sandbox', `--user-data-dir=${profile}`, `--window-size=${width},1200`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const connectWS = async (url) => {
  const ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } };
  return { send: (method, params = {}) => new Promise((res, rej) => { const mid = ++id; pending.set(mid, { res, rej }); ws.send(JSON.stringify({ id: mid, method, params })); }), close: () => ws.close() };
};
try {
  let port = null, wsPath = null;
  for (let i = 0; i < 100 && (!port || !wsPath); i++) { await sleep(100); try { const a = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/); port = a[0]; wsPath = a[1]; } catch {} }
  const list = await new Promise((res, rej) => http.get(`http://127.0.0.1:${port}/json/list`, (r) => { let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => res(JSON.parse(d))); }).on('error', rej));
  const cdp = await connectWS(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: Number(width), height: 1200, deviceScaleFactor: 1, mobile: false });
  await sleep(200);
  await cdp.send('Page.navigate', { url: `http://localhost:${PORT}/${page}` });
  await sleep(3000);
  const expr = `(${JSON.stringify(sels)}).map((s) => {
    const el = document.querySelector(s);
    if (!el) return { s, MISSING: true };
    const cs = getComputedStyle(el); const b = el.getBoundingClientRect();
    return { s, L: Math.round(b.left), R: Math.round(b.right), W: Math.round(b.width),
      display: cs.display, width: cs.width, minWidth: cs.minWidth, maxWidth: cs.maxWidth,
      gridCols: cs.gridTemplateColumns, overflowX: cs.overflowX, whiteSpace: cs.whiteSpace, flexWrap: cs.flexWrap, gap: cs.gap };
  })`;
  const ev = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true });
  console.log(JSON.stringify(ev.result.value, null, 2));
  cdp.close();
} finally { try { chrome.kill('SIGKILL'); } catch {} }
server.close();
