#!/usr/bin/env node
// Stage 5: lossy-optimize large referenced images with ffmpeg.
//  - kind 'jpeg': re-encode in place at high quality, keep only if smaller.
//  - kind 'png2jpg': convert (no transparency) to .jpg and update references.
// Transparent PNGs are intentionally skipped.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const FFMPEG = 'ffmpeg';
const targets = [
  { file: 'GA1.jpg', kind: 'resize' }, { file: 'GA2.jpg', kind: 'resize' },
  { file: 'GA3.jpg', kind: 'resize' }, { file: 'GA4.jpg', kind: 'resize' },
  { file: 'GA5.jpg', kind: 'resize' }, { file: 'GA6.jpg', kind: 'resize' },
  { file: 'GA7.jpg', kind: 'resize' }, { file: 'GA8.jpg', kind: 'resize' },
  { file: 'niraj-barai.jpeg', kind: 'resize' },
  { file: 'Aus.png', kind: 'png2jpg', refs: ['CONPTA/StudyInAustralia.html'] },
  { file: 'studyAUS.png', kind: 'png2jpg', refs: ['CONPTA/StudyInAustralia.html'] },
  { file: 'passport.png', kind: 'png2jpg', refs: ['CONPTA/Stylee.css'] },
];
const MAX_LONG = 1600;

const dir = 'CONPTA/images';
const tmpBase = join(tmpdir(), 'sx_opt');
if (!existsSync(tmpBase)) execFileSync('cmd', ['/c', 'mkdir', tmpBase]);

const total = { before: 0, after: 0 };
for (const t of targets) {
  const src = `${dir}/${t.file}`;
  if (!existsSync(src)) { console.log(`SKIP ${t.file}: already converted/absent`); continue; }
  const before = statSync(src).size;
  total.before += before;
  let vf = null;
  if (t.kind === 'resize') vf = `scale=-2:${MAX_LONG}`;
  const ext = t.kind === 'jpeg' || t.kind === 'resize' ? (t.file.split('.').pop()) : 'jpg';
  const tmp = join(tmpBase, t.file + '.tmp.' + ext);
  const args = ['-v', 'error', '-y', '-i', src];
  if (vf) args.push('-vf', vf);
  args.push('-q:v', '3', tmp);
  execFileSync(FFMPEG, args);
  const after = statSync(tmp).size;
  if (after < before) {
    if (t.kind === 'jpeg' || t.kind === 'resize') {
      rmSync(src);
      execFileSync('cmd', ['/c', 'move', '/y', tmp, src]);
    } else {
      const out = src.replace(/\.png$/i, '.jpg');
      execFileSync('cmd', ['/c', 'move', '/y', tmp, out]);
      rmSync(src);
      for (const ref of t.refs) {
        const text = readFileSync(ref, 'utf8');
        const updated = text.replaceAll(`images/${t.file}`, `images/${out.split('/').pop()}`);
        if (updated !== text) writeFileSync(ref, updated);
      }
    }
    console.log(`OK   ${t.file}: ${(before / 1e6).toFixed(2)}MB -> ${(after / 1e6).toFixed(2)}MB`);
  } else {
    rmSync(tmp);
    console.log(`SKIP ${t.file}: no gain (${(after / 1e6).toFixed(2)}MB >= ${(before / 1e6).toFixed(2)}MB)`);
  }
  total.after += Math.min(after, before);
}
console.log(`\nTOTAL: ${(total.before / 1e6).toFixed(2)}MB -> ${(total.after / 1e6).toFixed(2)}MB (saved ${((total.before - total.after) / 1e6).toFixed(2)}MB)`);
