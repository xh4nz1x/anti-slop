#!/usr/bin/env node
// Pattern checks for outdated or unsafe constructs in JavaScript, TypeScript, Python, Tailwind, HTML and CSS.
// Offline, read-only, zero dependencies, Node >= 24. It is not a parser: run the project's linter and type checker too.
// Usage: node code-scan.mjs [paths...] [--brief|--json] [--strict]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectDir, lowerBound, SKIP_DIRS } from './stack-scan.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const NOTE = 'Pattern checks, not a parser or a type checker. A clean result does not show the code is correct or current.';
const TIER_RANK = { F: 0, R: 1, T: 2 };

export function loadRules() {
  return JSON.parse(fs.readFileSync(path.join(HERE, 'rules', 'code.json'), 'utf8')).rules;
}

const blank = (s) => s.replace(/[^\n]/g, ' ');

// Returns the text with comments (and, unless keepStrings, string contents) replaced by spaces; offsets are unchanged.
export function mask(text, ext, keepStrings = false) {
  let re;
  if (ext === 'py') re = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)/g;
  else if (['css', 'scss'].includes(ext)) re = ext === 'scss' ? /(\/\*[\s\S]*?(?:\*\/|$)|(?<![:\w])\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/g : /(\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/g;
  else if (['html', 'vue', 'svelte', 'astro'].includes(ext)) re = /(<!--[\s\S]*?(?:-->|$))|(?!)()/g;
  // JS family: comments, strings, templates, and regex literals (recognised only where an expression can start).
  else re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?|(?<=[(,=:[!&|?{};]\s*)\/(?![/*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/)/g;
  return text.replace(re, (m, comment, str) => {
    if (comment) return blank(m);
    if (str === undefined || keepStrings) return m;
    const q = /^("""|''')/.test(m) ? 3 : 1;
    return m.length <= q * 2 ? m : m.slice(0, q) + blank(m.slice(q, -q)) + m.slice(-q);
  });
}

function closingParen(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) return i;
  }
  return text.length;
}

const atLeast = (v, min) => { const [a, b] = min.split('.').map(Number); return v[0] > a || (v[0] === a && v[1] >= (b || 0)); };

// The versions that apply to a file come from the nearest manifest at or above it, so mixed repositories stay separate.
function versionFinder() {
  const cache = new Map();
  const at = (dir) => { if (!cache.has(dir)) cache.set(dir, detectDir(dir)); return cache.get(dir); };
  return (file) => {
    const out = { python: null, tailwind: null };
    let dir = path.dirname(path.resolve(file)), seenNode = false, seenPy = false;
    for (;;) {
      for (const p of at(dir)) {
        if (p.ecosystem === 'node' && !seenNode && p.tailwindMajor) { out.tailwind = p.tailwindMajor; seenNode = true; }
        if (p.ecosystem === 'python' && !seenPy) { seenPy = true; out.python = lowerBound(p.runtime['requires-python'] || p.runtime['.python-version']); }
      }
      const up = path.dirname(dir);
      if (up === dir || fs.existsSync(path.join(dir, '.git'))) return out;
      dir = up;
    }
  };
}

const WAIVE = /anti-slop-ignore\s+([A-Z]+-\d+(?:\s*,\s*[A-Z]+-\d+)*)\s*:?\s*([^*\n]*?)\s*(?:\*\/|-->|\}|$)/;

export function scanCode(text, { file, versions = { python: null, tailwind: null }, rules = loadRules() }) {
  const ext = path.extname(file).slice(1).toLowerCase();
  const findings = [], skipped = [];
  const lines = text.split('\n');
  const waivers = new Map(); // line number → { ids, reason }
  lines.forEach((l, i) => { const m = l.match(WAIVE); if (m) waivers.set(i + 1, { ids: m[1].split(/\s*,\s*/), reason: m[2] }); });
  const masked = mask(text, ext), withStrings = mask(text, ext, true);
  const isTest = /(\.(test|spec)\.[a-z]+$)|(^|\/)(__tests__|tests?)\/|(^|\/)test_[^/]+\.py$/i.test(file.split(path.sep).join('/'));
  for (const r of rules) {
    if (!r.exts.includes(ext)) continue;
    if (r.skipFile && new RegExp(r.skipFile, 'i').test(file)) continue;
    if (r.unlessFile && new RegExp(r.unlessFile).test(masked)) continue;
    if (r.when?.python) {
      if (!versions.python) { skipped.push(`${r.id}: minimum Python version not declared`); continue; }
      if (!atLeast(versions.python, r.when.python)) continue;
    }
    if (r.when?.tailwind) {
      if (!versions.tailwind) { skipped.push(`${r.id}: Tailwind version not found`); continue; }
      if (versions.tailwind !== r.when.tailwind) continue;
    }
    const body = r.raw ? text : r.strings ? withStrings : masked;
    const hits = [];
    if (r.call) {
      for (const m of masked.matchAll(new RegExp(r.call, 'g'))) {
        const open = m.index + m[0].length - 1, end = closingParen(masked, open);
        // Conditions read the masked arguments, so text inside string literals cannot satisfy them.
        const args = masked.slice(open + 1, end);
        if (r.argsMustNot && new RegExp(r.argsMustNot).test(args)) continue;
        if (r.unlessArgs && new RegExp(r.unlessArgs).test(text.slice(open + 1, end))) continue;
        if (r.argsMust) {
          // os.system and os.popen always use a shell; only subprocess needs the second condition.
          const need = /^os\./.test(m[0]) ? r.argsMust.slice(0, 1) : r.argsMust;
          if (!need.every((x) => new RegExp(x).test(args))) continue;
        }
        hits.push(m.index);
      }
    } else {
      for (const m of body.matchAll(new RegExp(r.pattern, `g${r.flags || ''}`))) {
        if (r.unlessRaw && new RegExp(r.unlessRaw).test(text.slice(m.index, m.index + m[0].length))) continue;
        let at = m.index + m[0].search(/[^\s;{(]/);
        if (at < m.index) at = m.index;
        if (r.classOnly) { const before = body.slice(body.lastIndexOf('\n', at) + 1, at); if (!/class(?:Name)?\s*=|(?:cn|clsx|cva|twMerge)\s*\(|["'`]/.test(before)) continue; }
        hits.push(at);
      }
    }
    for (const at of hits) {
      const line = text.slice(0, at).split('\n').length;
      const source = lines[line - 1];
      if (r.unlessLine && new RegExp(r.unlessLine).test(source)) continue;
      const f = { id: r.id, tier: isTest && r.tier === 'R' ? 'T' : r.tier, title: r.title, file, line, snippet: source.trim().slice(0, 160), fix: r.fix, exceptions: r.exceptions };
      const w = [waivers.get(line), waivers.get(line - 1)].find((x) => x?.ids.includes(r.id) && x.reason.length >= 24);
      if (w && r.tier !== 'F') f.waived = w.reason;
      findings.push(f);
    }
  }
  return { findings, skipped };
}

const EXTS = new Set(['js', 'jsx', 'mjs', 'cjs', 'ts', 'tsx', 'py', 'css', 'scss', 'html', 'vue', 'svelte', 'astro']);

function collect(paths, errors) {
  const out = [];
  const visit = (p, explicit) => {
    let st;
    try { st = fs.statSync(p); } catch (e) { errors.push(`${p}: ${e.code || e.message}`); return; }
    if (st.isDirectory()) {
      if (!explicit && (SKIP_DIRS.has(path.basename(p)) || path.basename(p).startsWith('.'))) return;
      let names = [];
      try { names = fs.readdirSync(p).sort(); } catch (e) { errors.push(`${p}: ${e.code || e.message}`); return; }
      for (const n of names) visit(path.join(p, n), false);
    } else if (st.isFile() && EXTS.has(path.extname(p).slice(1).toLowerCase()) && !/\.min\.(js|css)$/.test(p)) {
      if (st.size > 1_000_000) errors.push(`${p}: skipped, larger than 1 MB`); else out.push(p);
    }
  };
  paths.forEach((p) => visit(p, true));
  return out;
}

function main(argv) {
  if (argv.includes('-h') || argv.includes('--help')) { console.log('Usage: node code-scan.mjs [paths...] [--brief|--json] [--strict]\nExit: 0 clean of unwaived Floor, 2 findings, 3 scan incomplete, 1 usage.'); return 0; }
  const bad = argv.find((a) => a.startsWith('--') && !['--brief', '--json', '--strict'].includes(a));
  if (bad) { console.error(`Unknown option ${bad}`); return 1; }
  const paths = argv.filter((a) => !a.startsWith('--'));
  const errors = [];
  const files = collect(paths.length ? paths : ['.'], errors);
  const versionsFor = versionFinder();
  const rules = loadRules();
  const findings = [], skipped = new Set();
  for (const f of files) {
    let text;
    try { text = fs.readFileSync(f, 'utf8'); } catch (e) { errors.push(`${f}: ${e.code || e.message}`); continue; }
    const r = scanCode(text, { file: path.relative(process.cwd(), f).split(path.sep).join('/') || f, versions: versionsFor(f), rules });
    findings.push(...r.findings);
    r.skipped.forEach((s) => skipped.add(s));
  }
  findings.sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier] || a.file.localeCompare(b.file) || a.line - b.line);
  const active = findings.filter((f) => !f.waived);
  const counts = { F: active.filter((f) => f.tier === 'F').length, R: active.filter((f) => f.tier === 'R').length, T: active.filter((f) => f.tier === 'T').length, waived: findings.length - active.length };
  const exit = counts.F || (argv.includes('--strict') && counts.R) ? 2 : errors.length ? 3 : 0;
  const status = !files.length ? 'nothing-scanned' : errors.length ? 'incomplete' : 'complete';
  if (argv.includes('--json')) { console.log(JSON.stringify({ mode: 'code', status, note: NOTE, files: files.length, counts, findings, skippedRules: [...skipped], errors }, null, 2)); return exit; }
  for (const f of active) {
    if (argv.includes('--brief')) console.log(`${f.tier} ${f.id} ${f.file}:${f.line} ${f.title}`);
    else console.log(`${f.file}:${f.line}  [${f.tier}] ${f.id}  ${f.title}\n    ${f.snippet}\n    fix: ${f.fix}\n    ok when: ${f.exceptions}`);
  }
  for (const s of skipped) console.log(`not checked: ${s}`);
  for (const e of errors) console.log(`error: ${e}`);
  console.log(`-- ${status}: ${files.length} files · Floor ${counts.F} · Reflex ${counts.R} · Taste ${counts.T} · waived ${counts.waived} · ${NOTE}`);
  return exit;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
