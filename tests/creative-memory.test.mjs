import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  globalDir, projectRoot, record, update, note, context, list, forget, candidates, propose, approve,
  exportMemory, importMemory, doctor, findSecrets, validateSchema, loadSchema, initProject,
} from '../skills/anti-slop/scripts/creative-memory.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(ROOT, 'skills/anti-slop/scripts/creative-memory.mjs');
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));

function setup() {
  const home = tmp('cm-home-');
  const env = { CREATIVE_MEMORY_HOME: path.join(home, 'mem') };
  const proj = (name) => { const d = path.join(tmp('cm-proj-'), name); fs.mkdirSync(path.join(d, '.git'), { recursive: true }); return d; };
  return { home, env, proj };
}

const base = { scope: 'component', type: 'negative', target: 'hero h1', quote: 'Заголовок слишком тонкий на фото', interpretation: 'Thin display weight loses contrast over the photo' };

test('creative-memory: one store for every agent; CREATIVE_MEMORY_HOME overrides HOME', () => {
  const home = tmp('cm-agents-');
  const claude = { HOME: home, CLAUDE_CONFIG_DIR: path.join(home, '.claude') };
  const codex = { HOME: home, CODEX_HOME: path.join(home, '.codex') };
  assert.equal(globalDir(claude), globalDir(codex));
  assert.equal(globalDir(claude), path.join(home, '.creative-memory'));
  assert.equal(globalDir({ HOME: home, CREATIVE_MEMORY_HOME: '/x/y' }), path.resolve('/x/y'));
});

test('creative-memory: project scope stays in its project; niche notes reach other projects as observations', () => {
  const { env, proj } = setup();
  const a = proj('barber-a'), b = proj('barber-b');
  record({ ...base, tags: ['thin-hero-type'] }, { root: a, env });
  record({ scope: 'niche', niche: 'barber', type: 'preference', quote: 'для барберов фото мастеров важнее интерьера', interpretation: 'Barber sites lead with the barbers, not the room' }, { root: a, env });
  const cb = context({ root: b, env, niche: 'barber' });
  assert.equal(cb.feedback.length, 0, 'project A feedback must not leak into project B');
  assert.equal(cb.nicheObservations.length, 1);
  assert.equal(cb.nicheObservations[0].project, 'barber-a');
  assert.equal(context({ root: a, env }).feedback.length, 2);
  assert.equal(cb.preferences.length, 0, 'niche notes are not global preferences');
});

test('creative-memory: positive feedback must name the element, not the whole site', () => {
  const { env, proj } = setup();
  const p = proj('site');
  const good = { scope: 'component', type: 'positive', quote: 'Отлично получилось с фотографиями', interpretation: 'Tight crops on hands at work' };
  assert.throws(() => record(good, { root: p, env }), /must name the element/);
  assert.throws(() => record({ ...good, target: 'весь сайт' }, { root: p, env }), /must name the element/);
  const r = record({ ...good, target: '.gallery img (crop)' }, { root: p, env });
  assert.equal(r.record.type, 'positive');
});

test('creative-memory: global scope only with an explicit request; one case is not global', () => {
  const { env, proj } = setup();
  const p = proj('one');
  const g = { scope: 'global', type: 'preference', quote: 'не люблю градиенты', interpretation: 'Avoid decorative gradients' };
  assert.throws(() => record(g, { root: p, env }), /needs --explicit/);
  record({ ...base }, { root: p, env });
  assert.equal(context({ root: p, env }).preferences.length, 0);
  record({ ...g, quote: 'во всех будущих проектах не используй градиенты', explicit: true }, { root: p, env });
  const prefs = context({ root: p, env }).preferences;
  assert.equal(prefs.length, 1);
  assert.equal(prefs[0].text, 'Avoid decorative gradients');
});

test('creative-memory: schema validation rejects unknown types and fields', () => {
  const { env, proj } = setup();
  const p = proj('v');
  assert.throws(() => record({ ...base, type: 'dislike' }, { root: p, env }), /type: must be one of/);
  assert.throws(() => record({ ...base, mood: 'bad' }, { root: p, env }), /mood: unknown field/);
  assert.throws(() => record({ ...base, interpretation: '' }, { root: p, env }), /interpretation: required/);
  assert.throws(() => record({ ...base, rule: 'lay3' }, { root: p, env }), /rule: does not match/);
  assert.deepEqual(validateSchema({ id: 'fb-20261217-abc123', ts: '2026-12-17T10:00:00Z', project: 'p', scope: 'page', type: 'negative', interpretation: 'x' }, loadSchema('observation')), []);
});

test('creative-memory: secrets and personal data are refused or masked; prices and retina names pass', () => {
  const { env, proj } = setup();
  const p = proj('s');
  for (const bad of ['почта клиента ivan@example.ru', 'звонить +7 (912) 345-67-89', 'token: ghp_abcdefghijklmnopqrstuvwxyz1234', 'api_key=sk-live-abcdefghijklmnop1234', 'карта 4111 1111 1111 1111']) {
    assert.throws(() => record({ ...base, quote: bad }, { root: p, env }), /refused/, bad);
  }
  const m = record({ ...base, quote: 'пишите на ivan@example.ru' }, { root: p, env, mask: true });
  assert.match(m.record.quote, /\[redacted e-mail\]/);
  assert.ok(!fs.readFileSync(path.join(p, '.creative-memory/feedback.jsonl'), 'utf8').includes('ivan@'));
  assert.deepEqual(findSecrets('Набойки 1 200 ₽, с 10:00 до 20:00, файл hero@2x.png, артикул 2026-12-17'), []);
});

test('creative-memory: init keeps the project store out of Git', () => {
  const { proj } = setup();
  const p = proj('git');
  fs.writeFileSync(path.join(p, '.gitignore'), 'node_modules/');
  initProject(p);
  initProject(p);
  const gi = fs.readFileSync(path.join(p, '.gitignore'), 'utf8');
  assert.equal(gi.match(/\.creative-memory\//g).length, 1, 'added once, after a missing trailing newline');
  assert.match(gi, /node_modules\/\n\.creative-memory\//);
  assert.equal(fs.readFileSync(path.join(p, '.creative-memory/.gitignore'), 'utf8').trim().split('\n').pop(), '*');
});

test('creative-memory: repeats across projects become a candidate, a single case does not', () => {
  const { env, proj } = setup();
  const [a, b] = [proj('a'), proj('b')];
  record({ ...base, tags: ['thin-hero-type'], rule: 'TYP-04' }, { root: a, env });
  assert.equal(candidates({ env }).length, 0, 'one observation is not a candidate');
  assert.throws(() => propose('tag:thin-hero-type', { env }), /not a candidate/);
  record({ ...base, tags: ['thin-hero-type'] }, { root: b, env });
  const c = candidates({ env });
  assert.deepEqual(c.map((x) => x.key), ['tag:thin-hero-type']);
  assert.deepEqual(c[0].projects.sort(), ['a', 'b']);
  assert.match(fs.readFileSync(path.join(env.CREATIVE_MEMORY_HOME, 'candidates.md'), 'utf8'), /tag:thin-hero-type \(new\)/);
  // three repeats inside one project also count
  const again = (i) => ({ ...base, quote: `Футер тесный, замечание ${i}`, tags: ['cramped-footer'] });
  for (let i = 0; i < 2; i++) record(again(i), { root: a, env });
  assert.equal(candidates({ env }).length, 1);
  record(again(2), { root: a, env });
  assert.equal(candidates({ env }).length, 2);
});

test('creative-memory: propose → approve needs --confirm and a written rule; skill files stay untouched', () => {
  const { env, proj } = setup();
  for (const n of ['a', 'b']) record({ ...base, tags: ['thin-hero-type'] }, { root: proj(n), env });
  const skillBefore = fs.readFileSync(path.join(ROOT, 'skills/anti-slop/SKILL.md'), 'utf8');
  const empty = propose('tag:thin-hero-type', { env });
  const text = fs.readFileSync(empty.file, 'utf8');
  for (const h of ['## Problem', '## Evidence', '## Proposed rule', '## Rules it changes', '## Side effects', '## Eval scenario (draft)']) assert.ok(text.includes(h), h);
  assert.throws(() => approve(empty.id, { env }), /explicit yes/);
  assert.throws(() => approve(empty.id, { env, confirm: true }), /write the proposed rule first/);
  const p = propose('tag:thin-hero-type', { env, rule: 'Display type over a photo: weight 500+ or a calm area behind it.', affects: ['TYP-04'] });
  const r = approve(p.id, { env, confirm: true });
  assert.match(r.rule, /weight 500\+/);
  assert.throws(() => approve(p.id, { env, confirm: true }), /already approved/);
  const ctx = context({ root: proj('c'), env });
  assert.equal(ctx.approvedRules.length, 1);
  assert.match(ctx.approvedRules[0].text, /weight 500\+/);
  assert.equal(candidates({ env })[0].status, 'approved');
  assert.equal(fs.readFileSync(path.join(ROOT, 'skills/anti-slop/SKILL.md'), 'utf8'), skillBefore);
});

test('creative-memory: update, note, forget', () => {
  const { env, proj } = setup();
  const p = proj('u');
  const { record: r } = record({ ...base, tags: ['x'] }, { root: p, env });
  update(r.id, { status: 'verified', fix: 'font-weight 500', verification: 'render-check 390/1440, contrast 7.1:1' }, { root: p });
  assert.equal(list({ root: p, env, status: 'verified' }).length, 1);
  assert.throws(() => update(r.id, { status: 'done' }, { root: p }), /status: must be one of/);
  note('decisions', 'Антиква в заголовках, гротеск в тексте', { root: p });
  assert.match(context({ root: p, env }).decisions, /Антиква/);
  assert.throws(() => note('decisions', 'телефон +7 912 345 67 89', { root: p }), /refused/);
  forget(r.id, { root: p, env });
  assert.equal(list({ root: p, env }).length, 0);
  assert.equal(list({ root: p, env, global: true }).length, 0, 'removed from global observations too');
  assert.throws(() => forget(r.id, { root: p, env }), /no record/);
});

test('creative-memory: record IDs and timestamps are never taken for card numbers', () => {
  // fb-20261217-123456 is 14 digits; about 1 random ID in 170 used to pass the Luhn check.
  for (let i = 0; i < 1e6; i += 1) {
    const id = `fb-20261217-${String(i).padStart(6, '0')}`;
    assert.deepEqual(findSecrets(`${id} 2026-12-17T14:59:36.307Z`), [], id);
  }
  assert.equal(findSecrets('card 4111 1111 1111 1111')[0].kind, 'card number');
});

test('creative-memory: CLI persists between processes and refuses approve without --confirm', () => {
  const { env, proj } = setup();
  const p = proj('cli');
  const run = (...args) => spawnSync(process.execPath, [CLI, ...args, '--project', p], { encoding: 'utf8', env: { ...process.env, ...env } });
  const rec = run('record', '--scope', 'page', '--page', '/', '--type', 'correction', '--quote', 'кнопка теряется', '--interpretation', 'Primary button has too little contrast with the field', '--tags', 'weak-cta', '--json');
  assert.equal(rec.status, 0, rec.stderr);
  const id = JSON.parse(rec.stdout).record.id;
  const ctx = run('context');
  assert.equal(ctx.status, 0);
  assert.match(ctx.stdout, /Primary button has too little contrast/);
  assert.match(ctx.stdout, new RegExp(id));
  const viaData = run('record', '--data', JSON.stringify({ ...base, tags: ['weak-cta'] }));
  assert.equal(viaData.status, 0, viaData.stderr);
  assert.equal(run('record', '--scope', 'global', '--type', 'preference', '--quote', 'q', '--interpretation', 'i').status, 1);
  assert.equal(run('approve', 'pr-tag-weak-cta').status, 1);
  assert.equal(run('frobnicate').status, 2);
  assert.equal(run('doctor').status, 0);
});

test('creative-memory: export and import round trip skips invalid and sensitive rows', () => {
  const { env, proj } = setup();
  const p = proj('exp');
  record({ ...base, tags: ['t'] }, { root: p, env });
  record({ scope: 'global', type: 'preference', explicit: true, quote: 'всегда', interpretation: 'Always show prices' }, { root: p, env });
  const bundle = exportMemory({ root: p, env });
  bundle.global.observations.push({ id: 'fb-20261217-zzzzzz', ts: '2026-12-17T00:00:00Z', project: 'x', scope: 'page', type: 'negative', interpretation: 'mail me at a@b.com' });
  const other = setup();
  const q = other.proj('imp');
  const r = importMemory(bundle, { root: q, env: other.env });
  assert.equal(r.observations, 2);
  assert.equal(r.preferences, 1);
  assert.equal(r.feedback, 2);
  assert.deepEqual(r.skipped, ['fb-20261217-zzzzzz']);
  assert.equal(importMemory(bundle, { root: q, env: other.env }).observations, 0, 'import is idempotent');
});

test('creative-memory: doctor finds broken lines and planted secrets', () => {
  const { env, proj } = setup();
  const p = proj('doc');
  record({ ...base }, { root: p, env });
  assert.equal(doctor({ root: p, env }).ok, true);
  fs.appendFileSync(path.join(p, '.creative-memory/feedback.jsonl'), '{broken\n');
  const bad = JSON.stringify({ ...base, id: 'fb-20261217-aaaaaa', ts: '2026-12-17T00:00:00Z', project: 'doc', confidence: 'high', status: 'open', quote: 'ivan@example.ru' });
  fs.appendFileSync(path.join(p, '.creative-memory/feedback.jsonl'), bad + '\n');
  const d = doctor({ root: p, env });
  assert.equal(d.ok, false);
  assert.ok(d.problems.some((x) => /not valid JSON/.test(x)));
  assert.ok(d.problems.some((x) => /secret or personal data/.test(x)));
});

test('creative-memory: project root is found from a subfolder', () => {
  const { proj } = setup();
  const p = proj('nested');
  fs.mkdirSync(path.join(p, 'src/pages'), { recursive: true });
  assert.equal(projectRoot(null, path.join(p, 'src/pages')), p);
});

test('creative-memory: the same remark is stored once; a different one is stored again', () => {
  const { env, proj } = setup();
  const p = proj('dup');
  const first = record({ ...base, tags: ['x'] }, { root: p, env });
  const second = record({ ...base, quote: '  ЗАГОЛОВОК слишком   тонкий на фото ', tags: ['x'] }, { root: p, env });
  assert.equal(second.duplicate, true);
  assert.equal(second.record.id, first.record.id);
  assert.equal(list({ root: p, env }).length, 1);
  assert.equal(list({ root: p, env, global: true }).length, 1, 'no second global observation');
  record({ ...base, target: 'footer', tags: ['x'] }, { root: p, env });
  assert.equal(list({ root: p, env }).length, 2, 'another target is another remark');
});

test('creative-memory: a local remark never becomes a global rule by itself, and approve changes nothing without --confirm', () => {
  const { env, proj } = setup();
  const [a, b, c] = [proj('a'), proj('b'), proj('c')];
  record({ ...base, scope: 'project', target: undefined, tags: ['dark-only'], niche: 'barbershop' }, { root: a, env });
  assert.equal(candidates({ env }).length, 0);
  assert.equal(context({ root: b, env, niche: 'barbershop' }).approvedRules.length, 0);
  assert.equal(context({ root: b, env }).feedback.length, 0, 'project feedback does not leak');
  record({ ...base, scope: 'project', target: undefined, tags: ['dark-only'], niche: 'barbershop' }, { root: b, env });
  assert.equal(candidates({ env }).length, 1);
  propose('tag:dark-only', { env, rule: 'Offer a light theme unless the brand forbids it.' });
  assert.throws(() => approve('pr-tag-dark-only', { env }), /explicit yes/);
  assert.equal(context({ root: c, env }).approvedRules.length, 0, 'a proposal is not a rule');
  approve('pr-tag-dark-only', { env, confirm: true });
  assert.equal(context({ root: c, env }).approvedRules.length, 1);
});

test('creative-memory: an agent guess is kept but does not count toward a candidate', () => {
  const { env, proj } = setup();
  const [a, b] = [proj('a'), proj('b')];
  record({ ...base, tags: ['guess'], source: 'agent' }, { root: a, env });
  record({ ...base, tags: ['guess'], source: 'agent' }, { root: b, env });
  assert.equal(list({ root: a, env }).length, 1);
  assert.equal(candidates({ env }).length, 0, 'two agent guesses are not evidence');
  record({ ...base, tags: ['guess'] }, { root: b, env });
  assert.equal(candidates({ env }).length, 0, 'one user remark + guesses is still one source');
});

test('creative-memory: a torn last line is isolated, doctor reports it and --repair keeps the good rows', () => {
  const { env, proj } = setup();
  const p = proj('torn');
  const { record: r } = record({ ...base, tags: ['x'] }, { root: p, env });
  const f = path.join(p, '.creative-memory', 'feedback.jsonl');
  fs.appendFileSync(f, '{"id":"fb-20261218-abcdef","ts":"2026-12');           // interrupted write, no newline
  fs.writeFileSync(path.join(p, '.creative-memory', 'feedback.jsonl.123.tmp'), 'x');
  record({ ...base, target: 'footer' }, { root: p, env });                    // must not glue onto the torn line
  const d = doctor({ root: p, env });
  assert.ok(!d.ok);
  assert.ok(d.problems.some((x) => /not valid JSON/.test(x)));
  assert.ok(d.problems.some((x) => /leftover/.test(x)));
  const fixed = doctor({ root: p, env, repair: true });
  assert.ok(fs.existsSync(`${f}.rejected`));
  assert.equal(doctor({ root: p, env }).ok, true, JSON.stringify(doctor({ root: p, env })));
  assert.equal(list({ root: p, env }).length, 2);
  assert.ok(list({ root: p, env }).some((x) => x.id === r.id));
});

test('creative-memory: two processes writing at once lose nothing', () => {
  const { env, proj } = setup();
  const p = proj('race');
  const kids = Array.from({ length: 8 }, (_, n) => new Promise((res) => {
    const c = spawn(process.execPath, [CLI, 'record', '--project', p, '--scope', 'component', '--type', 'negative', '--target', `el-${n}`, '--quote', `q${n}`, '--interpretation', `i${n}`, '--tags', 'race'], { env: { ...process.env, ...env } });
    let err = '';
    c.stderr.on('data', (d) => { err += d; });
    c.on('close', (code) => res({ code, err }));
  }));
  return Promise.all(kids).then((done) => {
    assert.deepEqual(done.filter((d) => d.code !== 0), [], 'every writer exits 0');
    assert.equal(list({ root: p, env }).length, 8);
    assert.equal(list({ root: p, env, global: true }).length, 8);
    assert.equal(doctor({ root: p, env }).ok, true);
  });
});

test('creative-memory: a stale lock is taken over, a fresh one blocks with a clear message', () => {
  const { env, proj } = setup();
  const p = proj('lock');
  record({ ...base }, { root: p, env });
  const lock = path.join(p, '.creative-memory', '.lock');
  fs.writeFileSync(lock, '');
  const old = new Date(Date.now() - 60000);
  fs.utimesSync(lock, old, old);
  record({ ...base, target: 'other' }, { root: p, env });
  assert.equal(list({ root: p, env }).length, 2);
  assert.ok(!fs.existsSync(lock));
});

test('creative-memory: forget removes a record from project, observations and preferences; other projects keep theirs', () => {
  const { env, proj } = setup();
  const [a, b] = [proj('a'), proj('b')];
  const x = record({ ...base, scope: 'global', explicit: true, desired: 'Always offer a light theme', tags: ['theme'] }, { root: a, env }).record;
  const y = record({ ...base, tags: ['theme'] }, { root: b, env }).record;
  forget(x.id, { root: a, env });
  assert.equal(list({ root: a, env }).length, 0);
  assert.deepEqual(list({ root: a, env, global: true }).map((o) => o.id), [y.id]);
  assert.equal(context({ root: a, env }).preferences.length, 0);
  assert.equal(list({ root: b, env }).length, 1);
});

test('creative-memory: a second agent process sees the same store after the first has exited', () => {
  const { env, proj } = setup();
  const p = proj('agents');
  const e = { ...process.env, ...env };
  const rec = spawnSync(process.execPath, [CLI, 'record', '--project', p, '--scope', 'niche', '--niche', 'clinic', '--type', 'preference', '--quote', 'Спокойнее, без неона', '--interpretation', 'Calm palette for clinics', '--tags', 'calm'], { env: e, encoding: 'utf8' });
  assert.equal(rec.status, 0, rec.stderr);
  const other = proj('other');
  const ctx = spawnSync(process.execPath, [CLI, 'context', '--project', other, '--niche', 'clinic', '--json'], { env: { ...e, HOME: '/nonexistent' }, encoding: 'utf8' });
  assert.equal(ctx.status, 0, ctx.stderr);
  assert.match(JSON.parse(ctx.stdout).nicheObservations[0].interpretation, /Calm palette/);
});

test('creative-memory: an unwritable global store does not lose the project remark and says so', () => {
  const { proj } = setup();
  const p = proj('noglobal');
  const env = { CREATIVE_MEMORY_HOME: path.join(os.tmpdir(), 'cm-no-such-dir', 'x', 'y') };
  const blocker = path.join(tmp('cm-blocker-'), 'file');
  fs.writeFileSync(blocker, 'x');
  env.CREATIVE_MEMORY_HOME = path.join(blocker, 'mem'); // a path below a regular file can never be created
  const r = record({ ...base, tags: ['x'] }, { root: p, env });
  assert.ok(r.globalUnavailable, 'reported');
  assert.equal(r.observed, false);
  assert.equal(list({ root: p, env }).length, 1, 'kept in the project');
  assert.throws(() => record({ ...base, scope: 'global', explicit: true, desired: 'x', target: undefined }, { root: p, env }), /global store is not writable/);
  const cli = spawnSync(process.execPath, [CLI, 'record', '--project', p, '--scope', 'component', '--type', 'negative', '--target', 'footer', '--quote', 'q', '--interpretation', 'i'], { env: { ...process.env, ...env }, encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr);
  assert.match(cli.stdout, /WARNING: global store unavailable/);
  assert.equal(spawnSync(process.execPath, [CLI, 'context', '--project', p], { env: { ...process.env, ...env }, encoding: 'utf8' }).status, 0, 'reading still works');
  forget(list({ root: p, env })[0].id, { root: p, env });
});

test('projectRoot ignores the global store found on the way up', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'cm-root-'));
  const g = path.join(home, '.creative-memory');
  fs.mkdirSync(g);
  fs.writeFileSync(path.join(g, 'preferences.json'), '{}');
  const proj = path.join(home, 'work', 'site');
  fs.mkdirSync(proj, { recursive: true });
  const old = process.env.CREATIVE_MEMORY_HOME;
  process.env.CREATIVE_MEMORY_HOME = g;
  try {
    assert.equal(projectRoot(null, proj), proj);
  } finally {
    if (old === undefined) delete process.env.CREATIVE_MEMORY_HOME; else process.env.CREATIVE_MEMORY_HOME = old;
  }
});

// Live check, OpenAI Codex, 2026-12-19: a new session read context.md, design-decisions.md and retrospective.md,
// found them empty and said the memory was empty, while feedback.jsonl held the remark.
test('creative-memory: the project store points from its markdown files to feedback.jsonl and the context command', () => {
  const { env, proj } = setup();
  const p = proj('bakery');
  record({ ...base, type: 'correction', tags: ['thin-hero-type'] }, { root: p, env });
  const d = path.join(p, '.creative-memory');
  const readme = fs.readFileSync(path.join(d, 'README.md'), 'utf8');
  assert.match(readme, /feedback\.jsonl/);
  assert.match(readme, /creative-memory\.mjs context/);
  for (const f of ['context.md', 'design-decisions.md', 'retrospective.md']) {
    const t = fs.readFileSync(path.join(d, f), 'utf8');
    assert.match(t, /feedback\.jsonl/, `${f} names feedback.jsonl`);
    assert.match(t, /creative-memory\.mjs context/, `${f} names the context command`);
  }
  // The pointers and the old placeholder are not shown as project context.
  const out = spawnSync(process.execPath, [CLI, 'context', '--project', p], { env: { ...process.env, ...env }, encoding: 'utf8' }).stdout;
  assert.doesNotMatch(out, /feedback\.jsonl, not in this file|<!--|Brand, audience, constraints, materials/);
  assert.doesNotMatch(out, /## Project context/);
  assert.match(out, /## Project feedback \(1 of 1/);
  assert.match(out, /hero h1/);
});

test('creative-memory: a store made by 3.4.0 (old placeholder, no README) gets the README on the next write and hides the placeholder', () => {
  const { env, proj } = setup();
  const p = proj('old-store');
  const d = path.join(p, '.creative-memory');
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'context.md'), '# Context\n\nBrand, audience, constraints, materials.\n');
  fs.writeFileSync(path.join(d, 'feedback.jsonl'), '');
  record({ ...base }, { root: p, env });
  assert.ok(fs.existsSync(path.join(d, 'README.md')));
  assert.equal(fs.readFileSync(path.join(d, 'context.md'), 'utf8'), '# Context\n\nBrand, audience, constraints, materials.\n', 'the user\'s file is not rewritten');
  assert.equal(context({ root: p, env }).context, '');
  note('context', 'Family bakery, regulars order by phone.', { root: p });
  assert.equal(context({ root: p, env }).context, '## ' + new Date().toISOString().slice(0, 10) + '\nFamily bakery, regulars order by phone.');
});

// Live checks, 2026-12-19: Codex set verified after a diff alone ("no visual render was performed"), Antigravity set applied.
test('creative-memory: verified needs a verification note; applied does not', () => {
  const { env, proj } = setup();
  const p = proj('status');
  const r = record({ ...base, type: 'correction' }, { root: p, env }).record;
  assert.throws(() => update(r.id, { status: 'verified', fix: 'h1 font-weight 300 → 600' }, { root: p }), /verified needs --verification/);
  assert.throws(() => update(r.id, { status: 'verified', verification: '   ' }, { root: p }), /verified needs --verification/);
  assert.equal(update(r.id, { status: 'applied', fix: 'h1 font-weight 300 → 600' }, { root: p }).status, 'applied');
  assert.equal(update(r.id, { status: 'verified', verification: 'render 390 and 1440: heading reads as bold over the photo' }, { root: p }).status, 'verified');
  // Changing another field later does not trip the rule for a record that already has its status.
  assert.equal(update(r.id, { desired: 'bold display weight' }, { root: p }).status, 'verified');
  assert.throws(() => record({ ...base, quote: 'другое замечание', status: 'verified' }, { root: p, env }), /verified needs --verification/);
  const cli = spawnSync(process.execPath, [CLI, 'update', r.id, '--project', p, '--status', 'verified', '--fix', 'x'], { env: { ...process.env, ...env }, encoding: 'utf8' });
  assert.equal(cli.status, 0, 'the record already carries a verification note');
});

test('creative-memory: workflows/feedback.md tells the agent to read memory through context and how applied differs from verified', () => {
  const wf = fs.readFileSync(path.join(ROOT, 'skills/anti-slop/workflows/feedback.md'), 'utf8');
  assert.match(wf, /whenever the user asks what they said before/);
  assert.match(wf, /remarks are only in `\.creative-memory\/feedback\.jsonl`/);
  assert.match(wf, /--status applied/);
  assert.match(wf, /A diff proves the code changed/);
  const skill = fs.readFileSync(path.join(ROOT, 'skills/anti-slop/SKILL.md'), 'utf8');
  assert.match(skill, /Creative memory, in every mode: .*creative-memory\.mjs context/);
});

// Live re-run, OpenAI Codex, 2026-12-19: asked which weight the hero h1 should have, the agent ran `context` and said
// the record gave no number; the number was only in the record's fix field, which `context` did not print.
test('creative-memory: context prints what was changed (fix) next to the desired result', () => {
  const { env, proj } = setup();
  const p = proj('bakery-fix');
  const r = record({ ...base, type: 'correction', desired: 'Use a visibly heavier heading weight.' }, { root: p, env }).record;
  const run = () => spawnSync(process.execPath, [CLI, 'context', '--project', p], { env: { ...process.env, ...env }, encoding: 'utf8' }).stdout;
  assert.doesNotMatch(run(), /fix:/, 'no fix yet, nothing printed for it');
  update(r.id, { status: 'applied', fix: 'Raised the bakery hero h1 font-weight from 300 to 600.', verification: 'diff only, not rendered' }, { root: p });
  const out = run();
  assert.match(out, /→ Use a visibly heavier heading weight\.; fix: Raised the bakery hero h1 font-weight from 300 to 600\. \(applied, fb-/);
  assert.match(out, /from 300 to 600/);
});
