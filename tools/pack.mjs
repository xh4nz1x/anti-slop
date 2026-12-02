#!/usr/bin/env node
// Builds dist/anti-slop-<version>.zip from skills/anti-slop (LICENSE is inside the skill folder). Needs the system `zip`.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const out = path.join(ROOT, 'dist', `anti-slop-${version}.zip`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.rmSync(out, { force: true });
const r = spawnSync('zip', ['-r', '-q', out, 'anti-slop', '-x', '*.DS_Store'], { cwd: path.join(ROOT, 'skills'), stdio: 'inherit' });
if (r.error || r.status !== 0) { console.error('zip failed (is the `zip` command installed?)'); process.exit(1); }
console.log(`wrote ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
