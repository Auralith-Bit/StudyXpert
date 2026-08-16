#!/usr/bin/env node
// Stage 2: capture console errors on a page after load.
// usage: node tools/_console-test.mjs <page.html>
import { createServer } from 'node:http';
import { readFile as rf } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join, extname, normalize, sep } from 'node:path';

const ROOT = join(process.cwd(), 'CONPTA');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 8794;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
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
const profile = join(process.env.TEMP, `sx_console_${Date.now()}`);
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions',
  `--user-data-dir=${profile}`, '--remote-debugging-port=9224',
  `http://127.0.0.1:${PORT}/${page}`,
]);
await new Promise((r) => setTimeout(r, 2500));
try {
  const list = await (await fetch('http://127.0.0.1:9224/json')).json();
  const pageTarget = list.find((t) => t.type === 'page');
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const send = (method, params = {}) => new Promise((res) => {
    pending.set(++id, res); ws.send(JSON.stringify({ id, method, params }));
  });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  await new Promise((r) => (ws.onopen = r));
  await send('Runtime.enable');
  const errors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errors.push(`${d.exception?.description || d.text}`.split('\n').slice(0, 3).join(' '));
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
    }
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  };
  await new Promise((r) => setTimeout(r, 4000));
  console.log(`${page}: ${errors.length ? errors.join(' ||| ') : '(no console errors)'}`);
  await send('Browser.close');
} catch (e) {
  console.log(`${page}: ERROR ${e.message}`);
} finally {
  try { chrome.kill(); } catch {}
  server.close();
  process.exit(0);
}
