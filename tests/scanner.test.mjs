import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'anti-slop');
const SCAN = path.join(SKILL, 'scripts', 'slop-scan.mjs');
const FIX = path.join(SKILL, 'evals', 'fixtures');
const expected = JSON.parse(fs.readFileSync(path.join(FIX, 'expected.json'), 'utf8'));

function scan(args, cwd = ROOT) {
  const r = spawnSync(process.execPath, [SCAN, ...args], { cwd, encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}
function scanJson(target, cwd) {
  const r = scan(['--json', target], cwd);
  return { code: r.code, data: JSON.parse(r.out) };
}

for (const [file, exp] of Object.entries(expected)) {
  if (file.startsWith('$')) continue;
  test(`fixture ${file}`, () => {
    const r = scan(['--json', ...(exp.config ? ['--config', path.join(FIX, exp.config)] : []), path.join(FIX, file)]);
    const code = r.code, data = JSON.parse(r.out);
    const ids = new Set(data.findings.filter((f) => !f.waived).map((f) => f.id));
    const missing = exp.mustInclude.filter((id) => !ids.has(id));
    assert.deepEqual(missing, [], `missing rule hits: ${missing.join(', ')}`);
    if ('maxFloor' in exp) assert.ok(data.counts.F <= exp.maxFloor, `Floor ${data.counts.F} > ${exp.maxFloor}`);
    if ('maxReflex' in exp) assert.ok(data.counts.R <= exp.maxReflex, `Reflex ${data.counts.R} > ${exp.maxReflex}`);
    assert.equal(code, exp.exitCode);
  });
}

test('inline waivers: valid reason waives Reflex, short reason is reported, Floor cannot be waived', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  fs.writeFileSync(path.join(dir, 'a.css'), [
    '/* anti-slop-ignore COL-02: brand wordmark is a supplied gradient asset from the brand book */',
    '.logo { background-clip: text; -webkit-background-clip: text; }',
    '/* anti-slop-ignore TYP-07: bold */',
    '.x { font-weight: 900; }',
    '/* anti-slop-ignore MOT-01: legacy widget we will replace next sprint anyway */',
    '.y { transition: all 200ms; }',
    '@media (prefers-reduced-motion: reduce) { .y { transition: none; } }',
  ].join('\n'));
  const { data } = scanJson(dir, dir);
  const col02 = data.findings.find((f) => f.id === 'COL-02');
  assert.ok(col02 && col02.waived, 'COL-02 should be waived');
  assert.ok(data.findings.some((f) => f.id === 'TYP-07' && !f.waived), 'TYP-07 short reason must not waive');
  assert.ok(data.findings.some((f) => f.id === 'WAIVER' && /needs a page-specific reason/.test(f.title)));
  assert.ok(data.findings.some((f) => f.id === 'MOT-01' && !f.waived), 'Floor rule must stay active');
  assert.ok(data.findings.some((f) => f.id === 'WAIVER' && /cannot be waived/.test(f.title)));
});

test('config: ignorePaths and rules off', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  fs.mkdirSync(path.join(dir, 'vendor2'));
  fs.writeFileSync(path.join(dir, 'vendor2', 'v.css'), '.a { transition: all 1s; }');
  fs.writeFileSync(path.join(dir, 'b.css'), '.b { font-weight: 900; }');
  fs.writeFileSync(path.join(dir, '.anti-slop.json'), JSON.stringify({ ignorePaths: ['vendor2/**'], rules: { 'TYP-07': 'off' } }));
  const { code, data } = scanJson('.', dir);
  assert.equal(data.findings.filter((f) => f.id === 'MOT-01').length, 0);
  assert.equal(data.findings.filter((f) => f.id === 'TYP-07').length, 0);
  assert.equal(code, 0);
});

test('brief, sarif, inventory and rules outputs work', () => {
  const brief = scan(['--brief', path.join(FIX, 'slop-dashboard.tsx')]);
  assert.match(brief.out, /^F MOT-01 /m);
  assert.match(brief.out, /^-- 1 files/m);
  const sarif = JSON.parse(scan(['--sarif', path.join(FIX, 'slop-dashboard.tsx')]).out);
  assert.equal(sarif.version, '2.1.0');
  assert.ok(sarif.runs[0].results.length > 5);
  const inv = scan(['--inventory', path.join(FIX, 'slop-landing.html')]);
  assert.match(inv.out, /Spacing px/);
  assert.match(inv.out, /off-scale/);
  const rules = scan(['--rules']);
  assert.match(rules.out, /CPY-01/);
});

test('every scanner rule ID exists in the catalog', () => {
  const catalog = fs.readFileSync(path.join(SKILL, 'references', 'slop-catalog.md'), 'utf8');
  const ids = new Set(scan(['--rules']).out.split('\n').map((l) => l.trim().split(/\s+/)[1]).filter((x) => x && x !== 'WAIVER'));
  const missing = [...ids].filter((id) => !catalog.includes(`**${id} `));
  assert.deepEqual(missing, []);
});

test('copy rules do not fire inside class names or import paths', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  fs.writeFileSync(path.join(dir, 'c.tsx'), [
    "import robust from './robust-utils';",
    'export const A = () => <div className="seamless-grid flex gap-4">Invoices sync every night.</div>;',
  ].join('\n'));
  const { data } = scanJson(dir, dir);
  assert.equal(data.findings.filter((f) => f.id === 'CPY-01').length, 0);
});

test('MOT-21: animation in an unguarded file is flagged only when the project has no global reset', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  fs.writeFileSync(path.join(dir, 'a.css'), '@media (prefers-reduced-motion: reduce) { .x { animation: none; } }\n.x { animation: rise 200ms; }\n@keyframes rise { from { opacity: 0 } to { opacity: 1 } }');
  fs.writeFileSync(path.join(dir, 'b.tsx'), "import { motion } from 'framer-motion';\nexport const P = () => <motion.div animate={{ opacity: 1 }} />;");
  assert.ok(scanJson(dir, dir).data.findings.some((f) => f.id === 'MOT-21' && f.file === 'b.tsx'));
  fs.writeFileSync(path.join(dir, 'reset.css'), '@media (prefers-reduced-motion: reduce) { *, *::before { animation-duration: 0.01ms; transition-duration: 0.01ms; } }');
  assert.equal(scanJson(dir, dir).data.findings.filter((f) => f.id === 'MOT-21').length, 0);
});

test('allow list and spacingScale in config suppress project-specific values', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  fs.writeFileSync(path.join(dir, 'a.css'), '.a { padding: 13px; font-weight: 800; }');
  assert.ok(scanJson(dir, dir).data.findings.some((f) => f.id === 'SYS-01'));
  fs.writeFileSync(path.join(dir, '.anti-slop.json'), JSON.stringify({ spacingScale: [0, 13], allow: { 'TYP-07': ['font-weight: 800'] } }));
  const ids = scanJson(dir, dir).data.findings.map((f) => f.id);
  assert.ok(!ids.includes('SYS-01') && !ids.includes('TYP-07'));
});

test('arrows, (c), (tm) and bare check marks are not emoji (no IMG-01 / CPY-07)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  fs.writeFileSync(path.join(dir, 'a.html'), '<a href="/x">Docs ↗</a><p>© 2026 Example ✔ done</p>');
  assert.equal(scanJson(dir, dir).data.findings.filter((f) => f.id === 'IMG-01' || f.id === 'CPY-07').length, 0);
  fs.writeFileSync(path.join(dir, 'b.html'), '<button>🚀</button><h2>✨ Features</h2>');
  const ids = scanJson(dir, dir).data.findings.map((f) => f.id);
  assert.ok(ids.includes('IMG-01') && ids.includes('CPY-07'), 'real emoji still flagged');
});

test('an unreadable folder is skipped instead of crashing the scan', { skip: typeof process.getuid === 'function' && process.getuid() === 0 }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  fs.writeFileSync(path.join(dir, 'a.css'), '.a { transition: all 1s; }');
  const locked = path.join(dir, 'locked');
  fs.mkdirSync(locked);
  fs.writeFileSync(path.join(locked, 'b.css'), '.b {}');
  fs.chmodSync(locked, 0o000);
  try {
    const r = scan(['--json', '.'], dir);
    assert.ok(r.code === 0 || r.code === 2, `exit ${r.code}: ${r.err}`);
    assert.ok(JSON.parse(r.out).findings.some((f) => f.id === 'MOT-01'));
  } finally { fs.chmodSync(locked, 0o755); }
});

test('agent config folders are skipped when walking, scanned when named; virtualenv folders are always skipped', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  fs.mkdirSync(path.join(dir, '.claude', 'skills', 'x'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude', 'skills', 'x', 'SKILL.md'), 'Unlock the power of seamless, revolutionary workflows.');
  fs.mkdirSync(path.join(dir, '.venv', 'lib'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.venv', 'lib', 'a.css'), '.a { transition: all 1s; }');
  fs.writeFileSync(path.join(dir, 'ok.css'), '.b { color: #123456; }');
  assert.equal(scanJson('.', dir).data.findings.filter((f) => f.file.startsWith('.claude') || f.file.startsWith('.venv')).length, 0);
  assert.ok(scanJson('.claude', dir).data.findings.some((f) => f.id === 'CPY-01'));
});

test('product names are not hype: "DeepSeek Harness" passes, "harness the power" is flagged', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  fs.writeFileSync(path.join(dir, 'a.html'), '<td>DeepSeek Harness</td>');
  assert.equal(scanJson(dir, dir).data.findings.filter((f) => f.id === 'CPY-01').length, 0);
  fs.writeFileSync(path.join(dir, 'b.html'), '<p>Harness the power of your data</p>');
  assert.ok(scanJson(dir, dir).data.findings.some((f) => f.id === 'CPY-01'));
});

const tmp = (files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(dir, n), c);
  return dir;
};
const isRoot = typeof process.getuid === 'function' && process.getuid() === 0;

test('A11Y-02: a :focus-visible rule in another file does not cover a removed outline', () => {
  const dir = tmp({ 'button.css': 'a:focus-visible { outline: 2px solid red; }', 'modal.css': 'button:focus { outline: none; }' });
  const { data } = scanJson('.', dir);
  const hits = data.findings.filter((f) => f.id === 'A11Y-02');
  assert.deepEqual(hits.map((f) => f.file), ['modal.css']);
});

test('an unreadable file gives exit code 3 and is listed in scanErrors', { skip: isRoot || process.platform === 'win32' }, () => {
  const dir = tmp({ 'a.css': '.a { color: red; }', 'b.css': '.b { color: blue; }' });
  fs.chmodSync(path.join(dir, 'b.css'), 0o000);
  try {
    const r = scan(['--json', '.'], dir);
    assert.equal(r.code, 3);
    assert.equal(JSON.parse(r.out).scanErrors.length, 1);
  } finally { fs.chmodSync(path.join(dir, 'b.css'), 0o644); }
});

test('CSS-in-JS: styled-components templates are parsed, interpolations are not flagged', () => {
  const dir = tmp({ 'B.jsx': "const B = styled.button`\n  margin: 13px;\n  padding: ${(p) => p.pad}px;\n`;\n" });
  const { data } = scanJson('.', dir);
  const sys = data.findings.filter((f) => f.id === 'SYS-01');
  assert.equal(sys.length, 1);
  assert.match(sys[0].snippet, /13px/);
});

test('motion: the word "transition" in a comment does not make a file animate', () => {
  const dir = tmp({ 'a.js': '// page transition notes\nexport const x = 1;\n' });
  const { data } = scanJson('.', dir);
  assert.ok(!data.findings.some((f) => f.id === 'MOT-03'));
});

test('--changed applies ignorePaths to changed files', () => {
  const dir = tmp({ 'keep.css': '.a { color: red; }', '.anti-slop.json': JSON.stringify({ ignorePaths: ['gen/**'] }) });
  fs.mkdirSync(path.join(dir, 'gen'));
  fs.writeFileSync(path.join(dir, 'gen', 'out.css'), '.b { transition: all 1s; }');
  const git = (...a) => spawnSync('git', a, { cwd: dir, encoding: 'utf8' });
  git('init', '-q'); git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '--allow-empty', '-qm', 'i');
  const r = scan(['--json', '--changed'], dir);
  const data = JSON.parse(r.out);
  assert.ok(!data.findings.some((f) => f.file.startsWith('gen/')), 'gen/out.css must be ignored');
});

test('COL-25: stock blue-violet accent in classes, hex and tokens; calm blues, navy and gradients are not reported', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-'));
  const cases = {
    'class.html': '<button class="bg-indigo-600 hover:bg-indigo-700">Save</button>',
    'hex.css': '.a { color: #7C3AED; }',
    'oklch.css': ':root { --color-accent: oklch(51% 0.23 277); }',
    'shadcn.css': ':root { --primary: 243 75% 59%; }',
    'config.js': "export default { theme: { colors: { primary: '#5b4ff0' } } };",
    'tokens.json': '{ "accent": "#4f46e5" }',
  };
  const clean = {
    'navy.css': ':root { --color-accent: #1e3a8a; --color-brand: #0f766e; }',
    'pale.css': ':root { --color-primary: oklch(0.92 0.05 280); }',
    'text.html': '<p class="text-blue-600 bg-indigo-50">Hello</p>',
    'brand.css': '/* anti-slop-ignore COL-25: violet is the documented brand color in the brand book */\n:root { --color-brand: #7c3aed; }',
  };
  for (const [name, body] of Object.entries({ ...cases, ...clean })) fs.writeFileSync(path.join(dir, name), body);
  const hits = scanJson(dir, dir).data.findings.filter((f) => f.id === 'COL-25' && !f.waived).map((f) => f.file).sort();
  assert.deepEqual(hits, Object.keys(cases).sort());
});
