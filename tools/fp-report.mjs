#!/usr/bin/env node
// False-positive report: runs the scanner over a directory and prints findings per rule, per 1000 lines, with sample snippets.
// Not part of CI. Use it on real projects to find noisy rules before tightening a pattern.
// Usage: node tools/fp-report.mjs <dir> [--writing] [--genre technical|academic|...] [--top 3]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCAN = path.join(ROOT, 'skills', 'anti-slop', 'scripts', 'slop-scan.mjs');
const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--genre' && args[args.indexOf(a) - 1] !== '--top');
const writing = args.includes('--writing');
const genre = args.includes('--genre') ? args[args.indexOf('--genre') + 1] : null;
const top = args.includes('--top') ? Number(args[args.indexOf('--top') + 1]) || 3 : 3;
if (!dir) { console.error('Usage: node tools/fp-report.mjs <dir> [--writing] [--genre G] [--top N]'); process.exit(1); }

const r = spawnSync(process.execPath, [SCAN, '--json', ...(writing ? ['--writing'] : []), ...(genre ? ['--genre', genre] : []), dir], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
if (!r.stdout) { console.error(r.stderr || 'scanner produced no output'); process.exit(1); }
const data = JSON.parse(r.stdout);

function countLines(root) {
  let n = 0;
  const skip = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', 'coverage', 'vendor', 'target']);
  const walk = (p) => {
    let st; try { st = fs.statSync(p); } catch { return; }
    if (st.isDirectory()) { if (!skip.has(path.basename(p))) { let names = []; try { names = fs.readdirSync(p); } catch { /* unreadable folders are skipped */ } for (const e of names) walk(path.join(p, e)); } }
    else if (/\.(css|scss|html|jsx|tsx|vue|svelte|astro|js|ts|md|txt|swift|kt|dart)$/i.test(p) && st.size < 1_000_000) n += fs.readFileSync(p, 'utf8').split('\n').length;
  };
  walk(root);
  return n;
}
const lines = countLines(dir) || 1;
const by = new Map();
for (const f of data.findings.filter((x) => !x.waived)) {
  if (!by.has(f.id)) by.set(f.id, { tier: f.tier, n: 0, files: new Set(), samples: [] });
  const e = by.get(f.id); e.n++; e.files.add(f.file);
  if (e.samples.length < top) e.samples.push(`${f.file}:${f.line} ${(f.snippet || '').slice(0, 70)}`);
}
const rows = [...by.entries()].sort((a, b) => b[1].n - a[1].n);
console.log(`${writing ? 'writing' : 'design'} scan of ${dir}: ${lines} lines, ${data.files?.length ?? data.files} files, ${data.findings.length} findings`);
console.log('rule      tier  count  per-1k-lines  files');
for (const [id, e] of rows) {
  console.log(`${id.padEnd(9)} ${e.tier.padEnd(5)} ${String(e.n).padStart(5)}  ${((e.n / lines) * 1000).toFixed(2).padStart(12)}  ${e.files.size}`);
  for (const s of e.samples) console.log(`            ${s}`);
}
console.log('\nLook first at Floor rules with any hits and at Reflex rules with a high per-1k rate. Check each sample by hand before tightening a pattern; add a fixture for every fix.');
