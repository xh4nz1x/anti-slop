import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRules, mask, scanCode } from '../skills/anti-slop/scripts/code-scan.mjs';
import { detectStack, lowerBound, parseJsonc } from '../skills/anti-slop/scripts/stack-scan.mjs';
import { recommend } from '../skills/anti-slop/scripts/version-audit.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = path.join(ROOT, 'skills', 'anti-slop', 'scripts');
const CASES = path.join(ROOT, 'skills', 'anti-slop', 'evals', 'code');
const expected = JSON.parse(fs.readFileSync(path.join(CASES, 'expected.json'), 'utf8'));
const script = (name, args) => spawnSync(process.execPath, [path.join(SCRIPTS, name), ...args], { encoding: 'utf8', cwd: ROOT });

const all = JSON.parse(script('code-scan.mjs', ['--json', CASES]).stdout);
const found = (rel) => [...new Set(all.findings.filter((f) => !f.waived && f.file.endsWith(`evals/code/${rel}`)).map((f) => f.id))].sort();

for (const [rel, ids] of Object.entries(expected)) {
  if (rel.startsWith('$')) continue;
  test(`code case ${rel}`, () => assert.deepEqual(found(rel), [...ids].sort()));
}

test('clean cases produce no unwaived finding, including legacy code kept on purpose', () => {
  const noisy = all.findings.filter((f) => !f.waived && /(^|\/)ok\//.test(f.file));
  assert.deepEqual(noisy.map((f) => `${f.id} ${f.file}:${f.line}`), []);
  assert.ok(all.findings.some((f) => f.waived && f.id === 'JS-03'));
});

test('every code rule has the required fields and a bad case', () => {
  const covered = new Set(Object.entries(expected).flatMap(([k, v]) => (k.startsWith('$') ? [] : v)));
  for (const r of loadRules()) {
    for (const k of ['id', 'tier', 'exts', 'title', 'evidence', 'fix', 'exceptions', 'checked']) assert.ok(r[k], `${r.id} ${k}`);
    assert.equal(typeof r.autofix, 'boolean', r.id);
    assert.ok(r.pattern || r.call, r.id);
    assert.ok(covered.has(r.id), `${r.id} has no bad case`);
  }
});

test('Floor findings cannot be waived', () => {
  const r = scanCode('# anti-slop-ignore PY-01: this file only reads trusted input from us\nyaml.load(f)\n', { file: 'a.py' });
  assert.equal(r.findings.length, 1);
  assert.equal(r.findings[0].waived, undefined);
});

test('a version-bound rule with an unknown version is reported as not checked', () => {
  const r = scanCode('from typing import List\n', { file: 'a.py' });
  assert.equal(r.findings.length, 0);
  assert.ok(r.skipped.some((s) => s.startsWith('PY-07')));
});

test('masking keeps offsets and line breaks', () => {
  const src = 'const a = "x//y"; /* b\n c */ var d = `e\nf`;';
  const out = mask(src, 'js');
  assert.equal(out.length, src.length);
  assert.equal(out.split('\n').length, src.split('\n').length);
  assert.match(out, /var d/);
  assert.doesNotMatch(out, /x\/\/y|b\n c/);
});

test('code-scan exit codes: Floor 2, clean 0, missing path 3, bad option 1', () => {
  assert.equal(script('code-scan.mjs', [path.join(CASES, 'bad', 'risky.py')]).status, 2);
  assert.equal(script('code-scan.mjs', [path.join(CASES, 'ok')]).status, 0);
  assert.equal(script('code-scan.mjs', [path.join(CASES, 'no-such-file.js')]).status, 3);
  assert.equal(script('code-scan.mjs', ['--nope']).status, 1);
});

function project(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-code-'));
  for (const [rel, body] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), body); }
  return dir;
}

test('stack-scan reads manifests, runtimes, tools and CI, and reports broken files', () => {
  const dir = project({
    'package.json': JSON.stringify({ type: 'module', engines: { node: '>=22' }, dependencies: { react: '^19.0.0' }, devDependencies: { tailwindcss: '^3.4.0' } }),
    'package-lock.json': JSON.stringify({ packages: { 'node_modules/tailwindcss': { version: '3.4.9' } } }),
    'tsconfig.json': '{ // comment\n "compilerOptions": { "strict": true, "paths": { "@/*": ["./src/*"] }, }, }',
    'api/pyproject.toml': '[project]\nrequires-python = ">=3.12"\ndependencies = [\n  "fastapi[standard]>=0.110",\n  "httpx==0.27.0",\n]\n[tool.ruff]\n',
    '.github/workflows/ci.yml': 'steps:\n  - with:\n      node-version: 22\n',
    'node_modules/ignored/package.json': '{}',
  });
  const s = detectStack(dir);
  assert.equal(s.status, 'ok');
  const [web, api] = s.projects;
  assert.equal(web.packageManager, 'npm');
  assert.equal(web.tailwindMajor, 3);
  assert.equal(web.tsconfig.strict, true);
  assert.deepEqual(api.deps.map((d) => d.name), ['fastapi', 'httpx']);
  assert.equal(api.deps[1].locked, '0.27.0');
  assert.ok(api.tools.includes('ruff'));
  assert.deepEqual(s.ci[0].node, ['22']);
  fs.writeFileSync(path.join(dir, 'package.json'), '{ broken');
  assert.equal(detectStack(dir).status, 'partial');
});

test('version helpers', () => {
  assert.deepEqual(lowerBound('^20 || >=22'), [20, 0, 0]);
  assert.deepEqual(lowerBound('>=3.9,!=3.9.1,<4'), [3, 9, 0]);
  assert.deepEqual(parseJsonc('{"a":"//x",}'), { a: '//x' });
  const fit = 'lower bound fits';
  assert.equal(recommend({ current: '1.2.0', latest: '1.4.0', fit }), 'update');
  assert.equal(recommend({ current: '1.4.0', latest: '1.4.0', fit }), 'keep');
  assert.match(recommend({ current: '1.4.0', latest: '2.0.0', fit }), /^defer/);
  assert.match(recommend({ current: '0.3.0', latest: '0.4.0', fit }), /^defer/);
});

test('version-audit is offline unless asked and says so', () => {
  const dir = project({ 'package.json': JSON.stringify({ dependencies: { a: '^1.0.0' } }) });
  const r = JSON.parse(script('version-audit.mjs', [dir, '--json']).stdout);
  assert.equal(r.mode, 'offline');
  assert.equal(r.rows[0].status, 'not checked');
  assert.match(r.note, /Offline/);
});

test('version-audit --online distinguishes checked, not found and error', async () => {
  const seen = [];
  const server = http.createServer((req, res) => {
    seen.push(req.url);
    if (req.url === '/a') res.end(JSON.stringify({ 'dist-tags': { latest: '1.5.0' }, versions: { '1.5.0': { license: 'MIT' } }, time: { '1.5.0': '2026-01-02T00:00:00Z' } }));
    else { res.statusCode = req.url === '/gone' ? 404 : 500; res.end(); }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const dir = project({
    'package.json': JSON.stringify({ dependencies: { a: '^1.0.0', gone: '^1.0.0', boom: '^1.0.0', local: 'workspace:*' } }),
    'node_modules/a/package.json': '{"version":"1.0.0"}',
  });
  const out = await new Promise((done) => {
    const child = spawn(process.execPath, [path.join(SCRIPTS, 'version-audit.mjs'), dir, '--online', '--json', '--npm-registry', `http://127.0.0.1:${server.address().port}`]);
    let stdout = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.on('close', (code) => done({ code, data: JSON.parse(stdout) }));
  });
  server.close();
  const row = (n) => out.data.rows.find((r) => r.name === n);
  assert.equal(row('a').recommendation, 'update');
  assert.equal(row('a').released, '2026-01-02');
  assert.equal(row('gone').status, 'not found');
  assert.match(row('boom').status, /^error/);
  assert.match(row('local').status, /not checked/);
  assert.ok(!seen.includes('/local'), 'local dependency names are not sent');
  assert.equal(out.code, 3);
});
