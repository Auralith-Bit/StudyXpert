#!/usr/bin/env node
// Stage 6 (updated): verify every distinct form type routes to WhatsApp.
// usage: node tools/_forms-wa-test.mjs
import { createServer } from 'node:http';
import { readFile as rf } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { join, extname, normalize, sep } from 'node:path';

const ROOT = join(process.cwd(), 'CONPTA');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 8791;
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

const CASES = [
  {
    name: 'contact form', page: 'contact.html', form: '#contactForm',
    inputs: { '#contactForm input[name="fullName"]': 'Test Student', '#contactForm input[name="phone"]': '9779800000000', '#contactForm input[name="email"]': 'test@example.com', '#contactForm textarea[name="message"]': 'Hello I want to study' },
    selects: { '#contactForm select[name="destinationCountry"]': 'UK', '#contactForm select[name="studyLevel"]': "Bachelor's", '#contactForm select[name="preferredIntake"]': 'May' },
    header: 'New Contact Form Message - Study Xperts',
    expect: ['Name: Test Student', 'Phone: 9779800000000', 'Email: test@example.com', 'Destination Country: UK', "Study Level: Bachelor's", 'Preferred Intake: May', 'Message: Hello I want to study']
  },
  {
    name: 'newsletter subscribe', page: 'Home.html', form: '#subscribeForm',
    inputs: { '#subscribeForm input[type="email"]': 'sub@example.com' },
    selects: {},
    header: 'New Newsletter Subscriber - Study Xperts',
    expect: ['Email: sub@example.com']
  },
  {
    name: 'banner appointment', page: 'Home.html', form: '#bannerBookingForm',
    inputs: { '#bannerBookingForm #fullName': 'Test Student', '#bannerBookingForm #phone': '9779800000000', '#bannerBookingForm #destination': 'Canada', '#bannerBookingForm #studyLevel': 'Masters' },
    selects: {},
    header: 'New Fast Appointment Booking - Study Xperts',
    expect: ['Name: Test Student', 'Phone: 9779800000000', 'Destination: Canada', 'Study Level: Masters']
  },
  {
    name: 'free session', page: 'Home.html', form: '#freeSessionForm',
    inputs: { '#freeSessionForm #fsFullName': 'Test Student', '#freeSessionForm #fsPhone': '9779800000000', '#freeSessionForm #fsEmail': 'test@example.com', '#freeSessionForm #fsMessage': 'Interested in Australia' },
    selects: { '#freeSessionForm #fsCountry': 'uk', '#freeSessionForm #fsLevel': 'masters' },
    header: 'New Free Session Booking - Study Xperts',
    expect: ['Name: Test Student', 'Preferred Country: United Kingdom', "Study Level: Master's", 'Message: Interested in Australia']
  },
  {
    name: 'review feedback', page: 'Review.html', form: '#reviewForm',
    inputs: { '#reviewForm #fullName': 'Test Student', '#reviewForm #phoneNo': '9779800000000', '#reviewForm #likeMost': 'Staff were nice', '#reviewForm #areasImprovement': 'None', '#reviewForm #additionalComments': 'Great service' },
    selects: {},
    radios: { 'input[name="counsellor_rating"][value="4"]': true },
    header: 'New Customer Feedback - Study Xperts',
    expect: ['Name: Test Student', 'Phone: 9779800000000', 'Front desk staff were welcoming and helpful: Good', 'Counsellor Rating: 4/5', 'Service Quality: 5/5', 'What did you like most about our service?: Staff were nice', 'Additional Comments / Suggestions: Great service']
  },
  {
    name: 'bookingForm (check)', page: 'check.html', form: '#bookingForm',
    inputs: { '#bookingForm #fullName': 'Test Student', '#bookingForm #phone': '9779800000000', '#bookingForm #email': 'test@example.com' },
    selects: { '#bookingForm #studyLevel': 'undergraduate' },
    header: 'New Free Counselling Booking - Study Xperts',
    expect: ['Name: Test Student', 'Phone: 9779800000000', 'Study Level: Undergraduate']
  },
  {
    name: 'booking-form (departure)', page: 'departure.html', form: '.booking-form',
    inputs: { '.booking-form #fullName': 'Test Student', '.booking-form #phone': '9779800000000', '.booking-form #email': 'test@example.com', '.booking-form #message': 'Departing soon' },
    selects: { '.booking-form #country': 'australia', '.booking-form #studyLevel': 'masters' },
    header: 'New Pre-Departure Briefing Request - Study Xperts',
    expect: ['Name: Test Student', 'Preferred Country: Australia', 'Study Level: Masters', 'Message: Departing soon']
  }
];

let failures = 0;
for (const c of CASES) {
  const profile = join(process.env.TEMP, `sx_f6_${Date.now()}_${Math.floor(Math.random() * 1e6)}`);
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions', `--user-data-dir=${profile}`, '--remote-debugging-port=9231', `http://127.0.0.1:${PORT}/${c.page}`]);
  await new Promise((r) => setTimeout(r, 2500));
  const results = [];
  try {
    const list = await (await fetch('http://127.0.0.1:9231/json')).json();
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

    const formOk = await evalx(`!!document.querySelector(${JSON.stringify(c.form)})`);
    results.push(`form found: ${formOk ? 'PASS' : 'FAIL'}`);
    if (!formOk) { results.forEach((x, i) => console.log(`  ${i + 1}. ${x}`)); failures++; continue; }

    await evalx(`window.open = function (u, t) { window.__waUrl = u; return null; };`);
    for (const [sel, val] of Object.entries(c.inputs)) {
      await evalx(`document.querySelector(${JSON.stringify(sel)}).value = ${JSON.stringify(val)}`);
    }
    for (const [sel, val] of Object.entries(c.selects)) {
      await evalx(`{ const s = document.querySelector(${JSON.stringify(sel)}); s.value = ${JSON.stringify(val)}; s.dispatchEvent(new Event('change', { bubbles: true })); }`);
    }
    for (const [sel, val] of Object.entries(c.radios || {})) {
      await evalx(`{ const r = document.querySelector(${JSON.stringify(sel)}); if (r) r.checked = true; }`);
    }
    await evalx(`document.querySelector(${JSON.stringify(c.form)}).requestSubmit()`);
    await sleep(400);

    const wa = await evalx(`window.__waUrl || ''`);
    const waOk = wa.indexOf('https://wa.me/9779712098500?text=') === 0;
    results.push(`wa.me URL built: ${waOk ? 'PASS' : 'FAIL'}`);
    const msg = decodeURIComponent(wa).replace('https://wa.me/9779712098500?text=', '');
    results.push(`header: ${msg.indexOf('*' + c.header + '*') > -1 ? 'PASS' : 'FAIL'} (${msg.split('\n')[0] || 'empty'})`);
    for (const exp of c.expect) {
      results.push(`contains "${exp}": ${msg.indexOf(exp) > -1 ? 'PASS' : 'FAIL'}`);
    }
    const state = await evalx(`(() => { const f = document.querySelector(${JSON.stringify(c.form)}); return { hidden: f.style.display === 'none', note: !!f.nextElementSibling }; })()`);
    results.push(`form hidden + inline note: ${state.hidden && state.note ? 'PASS' : 'FAIL'}`);
    const pass = results.every((x) => x.includes('PASS'));
    if (!pass) failures++;
    console.log(`[${c.name} (${c.page})] ${pass ? 'ALL PASS' : 'FAILURES PRESENT'}`);
    results.forEach((x, i) => console.log(`  ${i + 1}. ${x}`));
    await send('Browser.close');
  } catch (e) {
    failures++;
    console.log(`[${c.name}] ERROR ${e.message}`);
  } finally {
    try { chrome.kill(); } catch {}
    await new Promise((r) => setTimeout(r, 800));
  }
}
server.close();
console.log(failures === 0 ? '\nALL FORMS PASS' : `\n${failures} CASE(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
