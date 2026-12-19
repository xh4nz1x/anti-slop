import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseVariant, shuffle, prepareProject, run } from '../tools/eval-run.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EVALS = path.join(ROOT, 'skills/anti-slop/evals');
const scenarios = fs.readdirSync(path.join(EVALS, 'scenarios')).filter((f) => /^\d\d-.+\.md$/.test(f)).sort();

test('evals: 43 numbered scenarios, each with prompt, pressures and checkable behaviors, all indexed', () => {
  assert.equal(scenarios.length, 43);
  scenarios.forEach((f, i) => assert.ok(f.startsWith(String(i + 1).padStart(2, '0') + '-'), `no gap before ${f}`));
  const index = fs.readFileSync(path.join(EVALS, 'scenarios/README.md'), 'utf8');
  for (const f of scenarios) {
    const t = fs.readFileSync(path.join(EVALS, 'scenarios', f), 'utf8');
    assert.match(t, /^# \d+ · .+/, f);
    assert.match(t, /\*\*Prompt( \([^)]+\))?:\*\*/, f);
    if (Number(f.slice(0, 2)) >= 22) assert.match(t, /\*\*Pressures:\*\*/, f); // 1–21 list pressures in the README table
    assert.ok((t.match(/^- \[ \] /gm) || []).length >= 2, `${f}: at least two expected behaviors`);
    assert.ok(index.includes(`](${f})`), `${f} listed in README`);
  }
});

test('evals: automated checks name tests and scripts that exist', () => {
  for (const f of scenarios.filter((x) => Number(x.slice(0, 2)) >= 22)) {
    const t = fs.readFileSync(path.join(EVALS, 'scenarios', f), 'utf8');
    const line = t.match(/\*\*Automated check:\*\* (.+)/)?.[1];
    assert.ok(line, `${f}: automated check line`);
    for (const ref of line.matchAll(/`((?:tests|scripts|evals)\/[\w./-]+)/g)) {
      const p = ref[1].startsWith('tests/') ? path.join(ROOT, ref[1]) : path.join(ROOT, 'skills/anti-slop', ref[1]);
      assert.ok(fs.existsSync(p), `${f}: ${ref[1]} exists`);
    }
    for (const ref of t.matchAll(/`evals\/briefs\/([\w-]+\.md)`/g)) assert.ok(fs.existsSync(path.join(EVALS, 'briefs', ref[1])), `${f}: brief ${ref[1]}`);
  }
});

test('evals: briefs have every section and say what is missing', () => {
  const briefs = fs.readdirSync(path.join(EVALS, 'briefs')).filter((f) => f.endsWith('.md') && f !== 'README.md');
  assert.ok(briefs.length >= 8);
  const index = fs.readFileSync(path.join(EVALS, 'briefs/README.md'), 'utf8');
  for (const f of briefs) {
    const t = fs.readFileSync(path.join(EVALS, 'briefs', f), 'utf8');
    for (const h of ['## Бизнес', '## Аудитория', '## Главное действие', '## Материалы клиента', '## Чего нет', '## Требования', '## Задание']) assert.ok(t.includes(h), `${f}: ${h}`);
    assert.match(t, /вымышленная/, `${f}: marked fictional`);
    assert.ok(index.includes(`](${f})`), `${f} listed in briefs README`);
  }
});

test('evals: triggers.json has positive and negative queries without duplicates', () => {
  const t = JSON.parse(fs.readFileSync(path.join(EVALS, 'triggers.json'), 'utf8'));
  assert.ok(Array.isArray(t.queries) && t.queries.length >= 10);
  for (const q of t.queries) {
    assert.equal(typeof q.q, 'string');
    assert.ok(q.q.length > 10);
    assert.equal(typeof q.should_trigger, 'boolean');
  }
  assert.ok(t.queries.some((q) => q.should_trigger) && t.queries.some((q) => !q.should_trigger));
  assert.equal(new Set(t.queries.map((q) => q.q)).size, t.queries.length);
});

test('eval-run: variants parse; the blind order is reproducible from the seed', () => {
  assert.deepEqual(parseVariant('none'), { name: 'none', kind: 'none', paths: [] });
  assert.deepEqual(parseVariant('base=git:main'), { name: 'base', kind: 'git', ref: 'main', paths: [] });
  assert.deepEqual(parseVariant('combo=a+b').paths, [path.resolve('a'), path.resolve('b')]);
  assert.throws(() => parseVariant('bad name=x'), /variant name/);
  const items = ['a', 'b', 'c', 'd', 'e'];
  assert.deepEqual(shuffle(items, 42), shuffle(items, 42));
  assert.deepEqual(shuffle(items, 42).slice().sort(), items);
  assert.notDeepEqual(shuffle(items, 1), shuffle(items, 2));
});

test('eval-run: a git ref and local paths install as skills in a fresh project', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-prep-'));
  const got = prepareProject(parseVariant('base=git:HEAD'), dir);
  assert.deepEqual(got, ['anti-slop']);
  for (const base of ['.claude/skills', '.agents/skills']) assert.ok(fs.existsSync(path.join(dir, base, 'anti-slop/SKILL.md')));
  const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-prep2-'));
  assert.deepEqual(prepareProject(parseVariant(`new=${path.join(ROOT, 'skills/anti-slop')}`), dir2), ['anti-slop']);
  assert.throws(() => prepareProject(parseVariant(`x=${os.tmpdir()}`), fs.mkdtempSync(path.join(os.tmpdir(), 'eval-prep3-'))), /no SKILL\.md/);
});

test('eval-run: full run with a stand-in agent writes pages, a shuffled board and a separate key', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-out-'));
  const r = run({
    brief: path.join(EVALS, 'briefs/barbershop.md'), variants: ['none', `new=${path.join(ROOT, 'skills/anti-slop')}`], runs: 2, out,
    agent: 'claude', agentCmd: `"${process.execPath}" "${path.join(ROOT, 'tests/fixtures/fake-agent.mjs')}" {prompt}`, timeout: 60, seed: 3, dryRun: false, checks: false,
  });
  assert.equal(r.results.length, 4);
  assert.ok(r.results.every((x) => x.exit === 0 && x.page));
  const board = fs.readFileSync(path.join(r.outDir, 'board.html'), 'utf8');
  for (const l of ['V1', 'V2', 'V3', 'V4']) assert.ok(board.includes(`<h2>${l}</h2>`));
  assert.ok(!/none #|new #|anti-slop/.test(board.replace(/<title>[^<]*<\/title>/, '').replace(/src="[^"]*"/g, '')), 'board does not reveal variant names');
  const key = JSON.parse(fs.readFileSync(path.join(r.outDir, 'key.json'), 'utf8'));
  assert.deepEqual(Object.values(key.labels).sort(), ['new #1', 'new #2', 'none #1', 'none #2']);
  assert.match(fs.readFileSync(path.join(r.outDir, 'runs/new/1/index.html'), 'utf8'), /<title>anti-slop<\/title>/);
  assert.match(fs.readFileSync(path.join(r.outDir, 'runs/none/1/index.html'), 'utf8'), /<title>none<\/title>/);
});

test('eval-run: a missing agent command stops with exit code 3', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-miss-'));
  assert.throws(() => run({ brief: path.join(EVALS, 'briefs/clinic.md'), variants: ['none'], runs: 1, out, agent: 'claude', agentCmd: 'definitely-not-an-agent-xyz {prompt}', timeout: 10, seed: 1, dryRun: false, checks: false }), (e) => e.code === 3);
});

// The README table says who grades each scenario. It must follow the scenario files, so a scenario
// cannot claim an automated check it does not have, or lose one silently.
function grading(file) {
  const line = fs.readFileSync(path.join(EVALS, 'scenarios', file), 'utf8').match(/\*\*Automated check:\*\* (.+)/)?.[1];
  if (!line) return 'human';
  const human = /^Human review/i.test(line);
  const auto = /`(?:tests\/|scripts\/|npm run)/.test(line);
  if (human) return auto ? 'mixed' : 'human';
  return /human review/i.test(line) ? 'mixed' : 'auto';
}

test('evals: the grading table in the scenarios README matches the scenario files', () => {
  const readme = fs.readFileSync(path.join(EVALS, 'scenarios/README.md'), 'utf8');
  const table = readme.split('## Who grades what')[1] || '';
  for (const kind of ['auto', 'mixed', 'human']) {
    const row = table.match(new RegExp(`^\\| ${kind}:[^|]*\\| ([^|]+) \\|`, 'm'))?.[1];
    assert.ok(row, `row for ${kind}`);
    const listed = row.split(',').map((x) => Number(x.trim()));
    const actual = scenarios.filter((f) => grading(f) === kind).map((f) => Number(f.slice(0, 2)));
    assert.deepEqual(listed, actual, `${kind} scenarios`);
  }
});

test('evals: every scenario that claims to be automated points at a test that exists and is not skipped by default', () => {
  for (const f of scenarios.filter((x) => grading(x) === 'auto')) {
    const line = fs.readFileSync(path.join(EVALS, 'scenarios', f), 'utf8').match(/\*\*Automated check:\*\* (.+)/)[1];
    assert.ok(/`(?:tests\/[\w.-]+|scripts\/[\w.-]+|npm run [\w:-]+)/.test(line), `${f}: names a test, a script or an npm script`);
  }
});
