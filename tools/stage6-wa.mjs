#!/usr/bin/env node
// Stage 6 (updated): strip formsubmit from all forms, wire forms.js, remove inline subscribe handlers.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'CONPTA');

const ACTION_RE = / action="https:\/\/formsubmit\.co\/Study Xperts24@gmail\.com"/g;
const HIDDEN_RE = /<input type="hidden" name="_(subject|captcha|template)"[^>]*>\r?\n?/g;
const SUBSCRIBE_SCRIPT_RE = /<script>(?:(?!<\/script>)[\s\S])*?subscribeForm\.addEventListener[\s\S]*?<\/script>\r?\n?/;
const SUBSCRIBE_MARKER_RE = /<!-- synced:subscribe -->\r?\n?/;
const SCRIPT_INCLUDE_RE = /(<script src="Script\.js"><\/script>)/;

const TARGETED = [
    { page: 'contact.html', from: '<form action="https://formsubmit.co/Study Xperts24@gmail.com" method="POST">', to: '<form id="contactForm" method="POST">' },
    { page: 'Review.html', from: '<form action="https://formsubmit.co/Study Xperts24@gmail.com" method="POST">', to: '<form id="reviewForm" method="POST">' },
    { page: 'departure.html', from: '<form class="booking-form" action="https://formsubmit.co/Study Xperts24@gmail.com" method="POST">', to: '<form class="booking-form" method="POST" data-wa-subject="New Pre-Departure Briefing Request - Study Xperts">' },
    { page: 'scholarship.html', from: '<form class="booking-form" action="https://formsubmit.co/Study Xperts24@gmail.com" method="POST">', to: '<form class="booking-form" method="POST" data-wa-subject="New Scholarship Request - Study Xperts">' },
    { page: 'studentcon1.html', from: '<form class="booking-form" action="https://formsubmit.co/Study Xperts24@gmail.com" method="POST">', to: '<form class="booking-form" method="POST" data-wa-subject="New Student Conference Request - Study Xperts">' },
    { page: 'visaAss2.html', from: '<form class="booking-form" action="https://formsubmit.co/Study Xperts24@gmail.com" method="POST">', to: '<form class="booking-form" method="POST" data-wa-subject="New Visa Assistance Request - Study Xperts">' }
];

const pages = readdirSync(DIR).filter((f) => f.endsWith('.html'));

for (const page of pages) {
    const path = join(DIR, page);
    let s = readFileSync(path, 'utf8');
    const report = { page, targeted: 0, actions: 0, hiddens: 0, subscribe: 0, marker: 0, include: 0 };

    for (const t of TARGETED) {
        if (t.page === page && s.includes(t.from)) {
            s = s.replace(t.from, t.to);
            report.targeted = 1;
        }
    }

    report.actions = (s.match(ACTION_RE) || []).length;
    s = s.replace(ACTION_RE, '');

    report.hiddens = (s.match(HIDDEN_RE) || []).length;
    s = s.replace(HIDDEN_RE, '');

    report.subscribe = SUBSCRIBE_SCRIPT_RE.test(s) ? 1 : 0;
    s = s.replace(SUBSCRIBE_SCRIPT_RE, '');

    report.marker = SUBSCRIBE_MARKER_RE.test(s) ? 1 : 0;
    s = s.replace(SUBSCRIBE_MARKER_RE, '');

    report.include = s.includes('<script src="forms.js"></script>') ? 1 : 0;
    if (SCRIPT_INCLUDE_RE.test(s)) {
        s = s.replace(SCRIPT_INCLUDE_RE, '$1\r\n<script src="forms.js"></script>');
        report.include = 1;
    }

    writeFileSync(path, s);
    console.log(`${page}: targeted=${report.targeted} actions=${report.actions} hiddens=${report.hiddens} subscribeBlock=${report.subscribe} marker=${report.marker} formsJs=${report.include}`);
}

// Footer partial: remove formsubmit + hidden inputs, refresh note.
const partialPath = join(DIR, 'partials', 'footer.html');
let p = readFileSync(partialPath, 'utf8');
p = p.replace(ACTION_RE, '');
p = p.replace(HIDDEN_RE, '');
p = p.replace('Note: keep the subscribe form id="subscribeForm" - the inline\nnewsletter script on every page binds to it.', 'Note: keep the subscribe form id="subscribeForm" - forms.js on every page binds to it.');
writeFileSync(partialPath, p);
console.log('partials/footer.html: action+hidden stripped, note updated');
