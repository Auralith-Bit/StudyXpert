#!/usr/bin/env node
// Quick diagnostic: check modal globals on a page.
import { createServer } from 'node:http';
import { readFile as rf } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join, extname, normalize, sep } from 'node:path';
const ROOT = join(process.cwd(), 'CONPTA');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 8799;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let fp = normalize(join(ROOT, p));
    if (!fp.startsWith(ROOT + sep)) { res.writeHead(403).end(); return; }
    res.writeHead(200, { 'content-type': MIME[extname(fp)] || 'text/plain' });
    res.end(await rf(fp));
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(PORT, r));
const page = process.argv[2] || 'Home.html';
const profile = join(process.env.TEMP, `sx_diag_${Date.now()}`);
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions', `--user-data-dir=${profile}`, '--remote-debugging-port=9229', `http://127.0.0.1:${PORT}/${page}`]);
await new Promise((r) => setTimeout(r, 2500));
try {
  const list = await (await fetch('http://127.0.0.1:9229/json')).json();
  const t = list.find((x) => x.type === 'page');
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  const send = (m, p = {}) => new Promise((res) => { pending.set(++id, res); ws.send(JSON.stringify({ id, method: m, params: p })); });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  await new Promise((r) => (ws.onopen = r));
  await send('Runtime.enable');
  await new Promise((r) => setTimeout(r, 1500));
  const r = await send('Runtime.evaluate', { expression: `({
    fnType: typeof window.openCounselingModal,
    overlay: !!document.getElementById('counselingModal'),
    step1: !!document.getElementById('cmStep1'),
    countrySel: !!document.getElementById('cmCountry')
  })`, returnByValue: true });
  console.log(page + ': ' + JSON.stringify(r.result.value));
  await send('Browser.close');
} catch (e) { console.log(page + ': ERROR ' + e.message); }
finally { try { chrome.kill(); } catch {} server.close(); process.exit(0); }
