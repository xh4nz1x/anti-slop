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
    const { code, data } = scanJson(path.join(FIX, file));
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
