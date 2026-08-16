#!/usr/bin/env node
// Stage 5: verify the 3-step counseling modal flow on a page.
// usage: node tools/_step3-modal-test.mjs <page.html>
import { createServer } from 'node:http';
import { readFile as rf } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join, extname, normalize, sep } from 'node:path';

const ROOT = join(process.cwd(), 'CONPTA');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 8798;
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

const page = process.argv[2] || 'contact.html';
const profile = join(process.env.TEMP, `sx_s3_${Date.now()}`);
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions',
  `--user-data-dir=${profile}`, '--remote-debugging-port=9228',
  `http://127.0.0.1:${PORT}/${page}`,
]);
await new Promise((r) => setTimeout(r, 2500));
try {
  const list = await (await fetch('http://127.0.0.1:9228/json')).json();
  const pageTarget = list.find((t) => t.type === 'page');
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const send = (method, params = {}) => new Promise((res) => {
    pending.set(++id, res); ws.send(JSON.stringify({ id, method, params }));
  });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  await new Promise((r) => (ws.onopen = r));
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Runtime.enable');
  await new Promise((r) => setTimeout(r, 2000));
  const evalx = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // open modal via trigger (or onclick)
  await evalx(`(() => { const t = document.querySelector('.open-counseling-modal'); if (t) t.click(); else window.openCounselingModal(); })()`);
  await sleep(300);

  const stepState = () => evalx(`(() => ({
    s1: getComputedStyle(document.getElementById('cmStep1')).display,
    s2: getComputedStyle(document.getElementById('cmStep2')).display,
    s3: getComputedStyle(document.getElementById('cmStep3')).display,
    title: document.getElementById('cmFormTitle').textContent,
    active: Array.from(document.querySelectorAll('.cm-step-item.active')).map(x => x.querySelector('.cm-step-circle').textContent),
    hidden: document.getElementById('cmHiddenCountry').value,
    countrySel: document.getElementById('cmCountry').value
  }))()`);

  const results = [];
  const r0 = await stepState();
  results.push(`open shows step1: ${r0.s1 !== 'none' && r0.s2 === 'none' && r0.s3 === 'none' ? 'PASS' : 'FAIL'}`);
  const prefillOk = r0.countrySel !== '' || page !== 'StudyInCanada.html'; // only meaningful on data-country pages
  if (page === 'StudyInCanada.html') results.push(`country prefilled: ${r0.countrySel === 'canada' && r0.hidden === 'canada' ? 'PASS' : 'FAIL'}`);

  // Step 1 validation: empty continue must not advance
  await evalx(`document.getElementById('cmNext1').click()`);
  await sleep(200);
  const r1 = await stepState();
  results.push(`step1 validation blocks empty: ${r1.s2 === 'none' ? 'PASS' : 'FAIL'}`);
  const invalidMarked = await evalx(`document.getElementById('cmFullName').classList.contains('invalid')`);
  results.push(`invalid marked on name: ${invalidMarked ? 'PASS' : 'FAIL'}`);

  // Fill step 1
  await evalx(`document.getElementById('cmFullName').value = 'Test Student'`);
  await evalx(`document.getElementById('cmPhone').value = '9779800000000'`);
  await evalx(`document.getElementById('cmEmail').value = 'test@example.com'`);
  await evalx(`document.getElementById('cmCity').value = 'Bhairahawa'`);
  await evalx(`document.getElementById('cmNext1').click()`);
  await sleep(200);
  const r2 = await stepState();
  results.push(`step1->step2: ${r2.s1 === 'none' && r2.s2 !== 'none' ? 'PASS' : 'FAIL'}`);
  results.push(`step2 progress active: ${r2.active.join(',') === '2' ? 'PASS' : 'FAIL'}`);
  results.push(`step2 title: ${r2.title === 'Your Study Preference' ? 'PASS' : 'FAIL'}`);

  // Step 2 validation: country required (only when not prefilled)
  if (page !== 'StudyInCanada.html') {
    await evalx(`document.getElementById('cmNext2').click()`);
    await sleep(200);
    const r3 = await stepState();
    results.push(`step2 validation blocks no country: ${r3.s3 === 'none' ? 'PASS' : 'FAIL'}`);
  }

  // Pick country + intake + budget
  await evalx(`document.getElementById('cmCountry').value = 'uk'; document.getElementById('cmCountry').dispatchEvent(new Event('change', { bubbles: true }));`);
  await evalx(`document.getElementById('cmIntake').value = 'sep'`);
  await evalx(`document.getElementById('cmBudget').value = '15-25'`);
  await evalx(`document.getElementById('cmNext2').click()`);
  await sleep(200);
  const r4 = await stepState();
  results.push(`step2->step3: ${r4.s2 === 'none' && r4.s3 !== 'none' ? 'PASS' : 'FAIL'}`);
  results.push(`step3 progress active: ${r4.active.join(',') === '3' ? 'PASS' : 'FAIL'}`);
  results.push(`hidden country synced: ${r4.hidden === 'uk' ? 'PASS' : 'FAIL'}`);
  const sum = await evalx(`({
    name: document.getElementById('cmSumName').textContent,
    country: document.getElementById('cmSumCountry').textContent,
    intake: document.getElementById('cmSumIntake').textContent,
    budget: document.getElementById('cmSumBudget').textContent
  })`);
  results.push(`summary name: ${sum.name === 'Test Student' ? 'PASS' : 'FAIL'} (${sum.name})`);
  results.push(`summary country label: ${sum.country === 'United Kingdom' ? 'PASS' : 'FAIL'} (${sum.country})`);
  results.push(`summary intake: ${sum.intake === 'September Intake' ? 'PASS' : 'FAIL'} (${sum.intake})`);
  results.push(`summary budget: ${sum.budget === '15 – 25 Lakh' ? 'PASS' : 'FAIL'} (${sum.budget})`);

  // Back navigation
  await evalx(`document.getElementById('cmBack3').click()`);
  await sleep(200);
  const r5 = await stepState();
  results.push(`step3->step2 back: ${r5.s2 !== 'none' && r5.s3 === 'none' ? 'PASS' : 'FAIL'}`);
  await evalx(`document.getElementById('cmBack2').click()`);
  await sleep(200);
  const r6 = await stepState();
  results.push(`step2->step1 back: ${r6.s1 !== 'none' && r6.s2 === 'none' ? 'PASS' : 'FAIL'}`);

  // Forward again + submit -> success
  await evalx(`document.getElementById('cmNext1').click()`);
  await sleep(200);
  await evalx(`document.getElementById('cmNext2').click()`);
  await sleep(200);
  await evalx(`window.open = function (u, t) { window.__waUrl = u; return null; };`);
  await evalx(`document.getElementById('cmSubmit').click()`);
  await sleep(600);
  const successState = await evalx(`(() => ({
    success: document.getElementById('cmSuccess').classList.contains('active'),
    wrap: getComputedStyle(document.getElementById('cmFormWrap')).display
  }))()`);
  results.push(`submit shows success: ${successState.success && successState.wrap === 'none' ? 'PASS' : 'FAIL'}`);
  const wa = await evalx(`window.__waUrl || ''`);
  const waOk = wa.indexOf('https://wa.me/9779712098500?text=') === 0;
  results.push(`wa.me URL built: ${waOk ? 'PASS' : 'FAIL'}`);
  const msg = decodeURIComponent(wa).replace('https://wa.me/9779712098500?text=', '');
  results.push(`msg has name: ${msg.indexOf('Name: Test Student') > -1 ? 'PASS' : 'FAIL'}`);
  results.push(`msg has phone: ${msg.indexOf('Phone: 9779800000000') > -1 ? 'PASS' : 'FAIL'}`);
  results.push(`msg has country: ${msg.indexOf('Preferred Country: United Kingdom') > -1 ? 'PASS' : 'FAIL'}`);
  results.push(`msg has intake: ${msg.indexOf('Preferred Intake: September Intake') > -1 ? 'PASS' : 'FAIL'}`);
  results.push(`msg has budget: ${msg.indexOf('Budget Range: 15 \u2013 25 Lakh') > -1 ? 'PASS' : 'FAIL'}`);

  console.log(`${page}:`);
  console.log(`  open: title="${r0.title}" s1=${r0.s1} s2=${r0.s2} s3=${r0.s3} active=${r0.active} hidden="${r0.hidden}" countrySel="${r0.countrySel}"`);
  console.log(`  after step1->2: s1=${r2.s1} s2=${r2.s2} active=${r2.active} title="${r2.title}"`);
  console.log(`  after step2->3: s2=${r4.s2} s3=${r4.s3} active=${r4.active} hidden="${r4.hidden}"`);
  console.log(`  summary: ${JSON.stringify(sum)}`);
  console.log(`  results:`);
  results.forEach((x, i) => console.log(`    ${i + 1}. ${x}`));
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
