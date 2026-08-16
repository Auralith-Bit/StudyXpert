#!/usr/bin/env node
// Stage 6: verify eligibility.html form routes to WhatsApp instead of formsubmit.
// usage: node tools/_eligibility-wa-test.mjs
import { createServer } from 'node:http';
import { readFile as rf } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join, extname, normalize, sep } from 'node:path';

const ROOT = join(process.cwd(), 'CONPTA');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 8790;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpeg': 'image/jpeg' };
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

const profile = join(process.env.TEMP, `sx_e6_${Date.now()}`);
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions', `--user-data-dir=${profile}`, '--remote-debugging-port=9230', `http://127.0.0.1:${PORT}/eligibility.html`]);
await new Promise((r) => setTimeout(r, 2500));
try {
  const list = await (await fetch('http://127.0.0.1:9230/json')).json();
  const t = list.find((x) => x.type === 'page');
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  const send = (m, p = {}) => new Promise((res) => { pending.set(++id, res); ws.send(JSON.stringify({ id, method: m, params: p })); });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  await new Promise((r) => (ws.onopen = r));
  await send('Runtime.enable');
  await new Promise((r) => setTimeout(r, 1500));
  const evalx = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const results = [];
  const formExists = await evalx(`!!document.getElementById('eligibilityForm')`);
  results.push(`form has id eligibilityForm: ${formExists ? 'PASS' : 'FAIL'}`);

  await evalx(`document.getElementById('countrySelect').value = 'uk'; document.getElementById('countrySelect').dispatchEvent(new Event('change', { bubbles: true }));`);
  await sleep(200);
  const hiddenCountry = await evalx(`document.getElementById('hiddenCountry').value`);
  results.push(`country select syncs hidden: ${hiddenCountry === 'uk' ? 'PASS' : 'FAIL'}`);

  await evalx(`window.open = function (u, t) { window.__waUrl = u; return null; };`);
  await evalx(`document.getElementById('counselingFullName').value = 'Test Student'`);
  await evalx(`document.getElementById('counselingPhone').value = '9779800000000'`);
  await evalx(`document.getElementById('counselingEmail').value = 'test@example.com'`);
  await evalx(`document.getElementById('counselingCity').value = 'Bhairahawa'`);
  await evalx(`document.getElementById('eligibilityForm').requestSubmit()`);
  await sleep(400);

  const wa = await evalx(`window.__waUrl || ''`);
  const waOk = wa.indexOf('https://wa.me/9779712098500?text=') === 0;
  results.push(`wa.me URL built: ${waOk ? 'PASS' : 'FAIL'}`);
  const msg = decodeURIComponent(wa).replace('https://wa.me/9779712098500?text=', '');
  results.push(`msg has name: ${msg.indexOf('Name: Test Student') > -1 ? 'PASS' : 'FAIL'}`);
  results.push(`msg has phone: ${msg.indexOf('Phone: 9779800000000') > -1 ? 'PASS' : 'FAIL'}`);
  results.push(`msg has email: ${msg.indexOf('Email: test@example.com') > -1 ? 'PASS' : 'FAIL'}`);
  results.push(`msg has city: ${msg.indexOf('City: Bhairahawa') > -1 ? 'PASS' : 'FAIL'}`);
  results.push(`msg country uses countryData title: ${msg.indexOf('Preferred Country: United Kingdom') > -1 ? 'PASS' : 'FAIL'}`);

  const state = await evalx(`(() => ({
    form: getComputedStyle(document.getElementById('eligibilityForm')).display,
    success: getComputedStyle(document.getElementById('eligibilitySuccess')).display,
    progress: getComputedStyle(document.querySelector('.form-card .step-progress')).display
  }))()`);
  results.push(`form hidden after submit: ${state.form === 'none' ? 'PASS' : 'FAIL'}`);
  results.push(`success block shown: ${state.success !== 'none' ? 'PASS' : 'FAIL'}`);
  results.push(`step-progress hidden: ${state.progress === 'none' ? 'PASS' : 'FAIL'}`);

  console.log('eligibility.html:');
  console.log(`  msg: ${msg.replace(/\n/g, ' | ')}`);
  results.forEach((x, i) => console.log(`  ${i + 1}. ${x}`));
  const pass = results.every((x) => x.includes('PASS'));
  console.log(`  ${pass ? 'ALL PASS' : 'FAILURES PRESENT'}`);
  await send('Browser.close');
} catch (e) { console.log('eligibility.html: ERROR ' + e.message); }
finally { try { chrome.kill(); } catch {} server.close(); process.exit(0); }
