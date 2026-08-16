#!/usr/bin/env node
// Stage 4: headless-Chrome (CDP) overflow audit.
// Serves CONPTA over localhost, loads each page at a given viewport width via
// Chrome DevTools Protocol, and returns elements overflowing the viewport.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile as rf, stat, readdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join, extname, normalize, sep } from 'node:path';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import http from 'node:http';

const ROOT = join(process.cwd(), 'CONPTA');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 8791;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.json': 'application/json',
};

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/') p = '/Home.html';
    let fp = normalize(join(ROOT, p));
    if (!fp.startsWith(ROOT + sep) && fp !== ROOT) { res.writeHead(403).end(); return; }
    let st = await stat(fp).catch(() => null);
    if (st && st.isDirectory()) fp = join(fp, 'Home.html');
    const data = await rf(fp);
    res.writeHead(200, { 'content-type': MIME[extname(fp)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(PORT, r));

const w = Number(process.argv[2]);
if (!w) { console.error('usage: node tools/overflow-audit.mjs <width>'); process.exit(1); }
const pages = (await readdir(ROOT)).filter((f) => f.endsWith('.html') && f !== 'Navbar.html').sort();
const log = (s) => process.stdout.write(s + '\n');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connectWS(url) {
  const ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
  };
  return {
    send(method, params = {}) {
      return new Promise((res, rej) => {
        const mid = ++id; pending.set(mid, { res, rej });
        ws.send(JSON.stringify({ id: mid, method, params }));
      });
    },
    close() { ws.close(); },
  };
}

const AUDIT_JS = `(() => {
  const de = document.documentElement;
  const cw = Math.max(de.clientWidth, document.body ? document.body.clientWidth : 0);
  const sw = de.scrollWidth;
  const off = [];
  if (sw > cw + 1) {
    const vw = Math.max(cw, de.clientWidth);
    document.querySelectorAll('body *').forEach((el) => {
      const b = el.getBoundingClientRect();
      if (b.right > vw + 0.5 || b.left < -0.5) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        let p = el.parentElement, clipped = false;
        while (p) {
          const px = getComputedStyle(p).overflowX;
          if (px === 'auto' || px === 'scroll' || px === 'hidden' || px === 'clip') { clipped = true; break; }
          p = p.parentElement;
        }
        if (clipped) return;
        off.push({
          el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + (typeof el.className === 'string' ? el.className : '').split(/\\s+/).slice(0, 3).join('.'),
          L: Math.round(b.left), R: Math.round(b.right), W: Math.round(b.width),
          pos: cs.position, w: cs.width, min: cs.minWidth, xf: (cs.transform || '').slice(0, 30), ovx: cs.overflowX
        });
      }
    });
  }
  const imgOverflow = [];
  document.querySelectorAll('img').forEach((im) => {
    if (im.complete && im.naturalWidth && im.getBoundingClientRect().width > cw + 0.5) {
      imgOverflow.push([im.getAttribute('src'), Math.round(im.getBoundingClientRect().width)]);
    }
  });
  return { sw, cw, overflow: sw > cw + 1, off: off.slice(0, 50), imgOverflow: imgOverflow.slice(0, 20) };
})()`;

log(`\n===== viewport ${w}px =====`);
let any = false;

for (const page of pages) {
  const profile = mkdtempSync(join(tmpdir(), 'sx-ovf-'));
  let chrome;
  try {
    chrome = spawn(CHROME, [
      '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      '--hide-scrollbars', '--disable-background-networking', '--disable-sync', '--no-sandbox',
      '--disable-component-update', '--disable-default-apps',
      `--user-data-dir=${profile}`, `--window-size=${w},1200`, '--remote-debugging-port=0',
      'about:blank',
    ], { stdio: 'ignore' });

    let port = null, wsPath = null;
    for (let i = 0; i < 100 && (!port || !wsPath); i++) {
      await sleep(100);
      try { const a = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/); port = a[0]; wsPath = a[1]; } catch { /* retry */ }
    }
    if (!port) throw new Error('no DevTools port');

    const list = await new Promise((res, rej) => http.get(`http://127.0.0.1:${port}/json/list`, (r) => {
      let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } });
    }).on('error', rej));
    const pageTarget = list.find((t) => t.type === 'page');
    if (!pageTarget) throw new Error('no page target');

    const cdp = await connectWS(pageTarget.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: 1200, deviceScaleFactor: 1, mobile: false });
    await sleep(200);
    await cdp.send('Page.navigate', { url: `http://localhost:${PORT}/${page}` });
    await sleep(3000);

    const ev = await cdp.send('Runtime.evaluate', { expression: AUDIT_JS, returnByValue: true });
    const r = ev.result.value;
    cdp.close();

    if (r.overflow) {
      any = true;
      log(`   ${page}: scrollWidth=${r.sw} clientWidth=${r.cw} (overflow ${r.sw - r.cw}px)`);
      for (const e of r.off) log(`       <${e.el}> L=${e.L} R=${e.R} W=${e.W} pos=${e.pos} w=${e.w} min=${e.min} xf=${e.xf} ovx=${e.ovx}`);
      if (r.imgOverflow.length) for (const i of r.imgOverflow) log(`       IMG ${i[0]} rendered=${i[1]}px`);
    } else {
      log(`   ${page}: OK`);
    }
  } catch (e) {
    log(`   ${page}: ERROR ${String(e.message).split(/\r?\n/)[0].slice(0, 100)}`);
  } finally {
    try { chrome.kill('SIGKILL'); } catch { /* already gone */ }
  }
}
if (!any) log('   (no overflow on any page)');
server.close();
process.exit(any ? 0 : 0);
