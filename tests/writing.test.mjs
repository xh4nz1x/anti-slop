import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeText, stem } from '../skills/anti-slop/scripts/writing-scan.mjs';
import { compareTexts } from '../skills/anti-slop/scripts/writing-compare.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'anti-slop');
const SCAN = path.join(SKILL, 'scripts', 'slop-scan.mjs');
const CORPUS = path.join(SKILL, 'evals', 'writing');
const expected = JSON.parse(fs.readFileSync(path.join(CORPUS, 'expected.json'), 'utf8'));

function run(args, input) {
  const r = spawnSync(process.execPath, [SCAN, '--writing', '--json', ...args], { encoding: 'utf8', input });
  return { code: r.status, data: r.stdout ? JSON.parse(r.stdout) : null, err: r.stderr };
}
const ids = (d, tiers = ['R', 'T']) => new Set(d.findings.filter((f) => tiers.includes(f.tier)).map((f) => f.id));

for (const [rel, exp] of Object.entries(expected)) {
  if (rel.startsWith('$')) continue;
  test(`corpus ${rel}`, () => {
    const { data } = run([...(exp.genre ? ['--genre', exp.genre] : []), path.join(CORPUS, rel)]);
    if (rel.includes('/ai/')) {
      const missing = exp.mustInclude.filter((id) => !ids(data).has(id));
      assert.deepEqual(missing, [], `AI-style example should show ${missing.join(', ')}`);
      assert.ok(data.counts.R >= 1, 'AI-style example should have at least one Reflex finding');
    } else {
      assert.equal(data.counts.R, 0, `natural text flagged: ${JSON.stringify(data.findings.filter((f) => f.tier === 'R').map((f) => [f.id, f.snippet]))}`);
    }
  });
}

test('corpus has 10 files in each of the four groups', () => {
  for (const g of ['en/ai', 'en/natural', 'ru/ai', 'ru/natural']) {
    assert.ok(fs.readdirSync(path.join(CORPUS, g)).filter((f) => f.endsWith('.md')).length >= 10, g);
  }
});

test('output states it is an editorial indicator and never claims authorship', () => {
  const r = spawnSync(process.execPath, [SCAN, '--writing', path.join(CORPUS, 'en/ai/01-blog.md')], { encoding: 'utf8' });
  assert.match(r.stdout, /not an AI detector/i);
  assert.doesNotMatch(r.stdout, /written by AI|probability|% AI|AI-generated/i);
  assert.match(run([path.join(CORPUS, 'en/ai/01-blog.md')]).data.note, /not an AI detector/i);
});

test('a single common phrase is Taste, not Reflex', () => {
  const { data } = run(['-'], 'It is important to note that the file is read-only after upload. Users can still download it.');
  assert.equal(data.counts.R, 0);
  assert.ok(data.findings.some((f) => f.id === 'WRT-01' && f.tier === 'T'));
});

test('genre relaxes patterns that are normal in that genre', () => {
  const text = 'Moreover, the effect was small. Furthermore, it was stable. Additionally, it replicated. In conclusion, the result holds. Consequently, we report it.';
  assert.ok(run(['-'], text).data.counts.R >= 1);
  assert.equal(run(['--genre', 'academic', '-'], text).data.counts.R, 0);
});

test('sources suppress the unsupported-authority finding', () => {
  assert.ok(run(['-'], 'Research shows that sleep improves recall.').data.findings.some((f) => f.id === 'WRT-13' && f.tier === 'R'));
  assert.equal(run(['-'], 'Research shows that sleep improves recall (Walker, 2017).').data.findings.filter((f) => f.id === 'WRT-13').length, 0);
});

test('Russian is not judged by English rules: the grammatical dash is not counted', () => {
  const ru = 'Москва — столица России. Волга — самая длинная река Европы. Байкал — глубочайшее озеро мира. Эльбрус — высшая точка страны. Нева — река в Петербурге. Урал — горный хребет. Алтай — горная страна. Ладога — крупнейшее озеро Европы. Ока — приток Волги. Дон — река на юге. Енисей — полноводная река Сибири. Лена — длинная река Якутии. '.repeat(3);
  assert.equal(run(['-'], ru).data.findings.filter((f) => f.id === 'WRT-15').length, 0);
});

test('mixed-language text is handled per paragraph', () => {
  const d = run(['-'], 'Важно отметить, что сервис упал. Также важно отметить, что данные целы.\n\nIt is important to note that the backup ran. It is worth noting that restore was tested.').data;
  const lines = new Set(d.findings.filter((f) => f.id === 'WRT-01').map((f) => f.line));
  assert.ok(lines.has(1) && lines.has(3), 'both languages should be matched');
});

test('code fences and inline code are ignored', () => {
  const d = run(['-'], 'Run it.\n\n```\nlet\'s dive into the seamless revolutionary cutting-edge game-changing thing\n```\n\nUse `seamless` as the option name.').data;
  assert.equal(d.counts.R + d.counts.T, 0);
});

test('every rule ID in writing.json is documented in the pattern catalog', () => {
  const rules = JSON.parse(fs.readFileSync(path.join(SKILL, 'scripts', 'rules', 'writing.json'), 'utf8'));
  const doc = fs.readFileSync(path.join(SKILL, 'references', 'writing', 'ai-writing-patterns.md'), 'utf8');
  const missing = Object.keys(rules).filter((k) => !k.startsWith('$') && !doc.includes(`**${k} `));
  assert.deepEqual(missing, []);
});

test('--writing does not change the design scanner', () => {
  const r = spawnSync(process.execPath, [SCAN, '--json', path.join(SKILL, 'evals', 'fixtures', 'slop-ru.md')], { encoding: 'utf8' });
  assert.ok(JSON.parse(r.stdout).findings.some((f) => f.id === 'CPY-01'));
});

test('sentence splitting: abbreviations and direct speech do not split, new sentences do', () => {
  const n = (s) => analyzeText(s).metrics.sentences;
  assert.equal(n('Это значит, т. е. сервис упал, и мы это видим. Затем мы перезапустили его.'), 2);
  assert.equal(n('Он сказал: «Нет!» и ушёл. Потом вернулся домой.'), 2);
  assert.equal(n('Use a cache, e.g. Redis, for sessions. Then measure the hit rate.'), 2);
  assert.equal(n('Mr. Brown wrote to J. Smith about it. He never replied.'), 2);
  assert.equal(n('Она спросила: «Ты придёшь?» — Конечно, приду. Он пришёл вовремя.'), 3);
});

test('statistics report the real line of the sentence, not the paragraph start', () => {
  const para = ['Our team ships the deploy pipeline for the billing service every week.', 'The deploy pipeline for the billing service ships every week from our team.', 'Short note.'].join('\n');
  const fillers = ['Gardens need water in summer because roots dry out quickly.', 'Trains arrive late whenever snow covers the northern tracks.', 'Bakers start before dawn so that bread is warm by seven.'];
  const text = fillers.map((s) => s + '\n\n').join('') + 'Intro line for this paragraph about shipping the release.\n' + para;
  const f = analyzeText(text).findings.find((x) => x.id === 'WRT-14');
  assert.ok(f, 'adjacent repeat should be found');
  const expected = text.split('\n').findIndex((l) => l.startsWith('The deploy pipeline')) + 1;
  assert.equal(f.line, expected);
});

test('stemmer: related forms match, unrelated words that share a prefix do not', () => {
  assert.equal(stem('настройка'), stem('настройки'));
  assert.equal(stem('сервис'), stem('сервисы'));
  assert.equal(stem('deploys'), stem('deploy'));
  assert.equal(stem('processes'), stem('process'));
  assert.notEqual(stem('process'), stem('processor'));
  assert.notEqual(stem('процесс'), stem('процессор'));
  assert.notEqual(stem('сервер'), stem('сервис'));
});

test('citation locality: same sentence or attached marker suppresses, next sentence does not', () => {
  const f = (s) => analyzeText(s).findings.filter((x) => x.id === 'WRT-13').length;
  assert.equal(f('Studies show that sleep helps recall (Walker, 2017).'), 0);
  assert.equal(f('Studies show that sleep helps recall [3].'), 0);
  assert.equal(f('Studies show that sleep helps recall, see https://example.org/sleep.'), 0);
  assert.equal(f('Studies show that sleep helps recall. More at https://example.org/sleep.'), 1);
  assert.equal(f('Studies show that sleep helps recall. Unrelated text follows here (Smith, 2019).'), 1);
  assert.equal(f('Исследования показывают, что сон помогает памяти. Подробнее: https://example.org.'), 1);
});

test('tables: hype inside a cell is reported on the right line, separator rows are ignored', () => {
  const md = 'Intro line here.\n\n| Feature | Notes |\n|---|:--:|\n| Speed | Unlock the power of seamless, cutting-edge synergy |\n';
  const { data } = run(['-'], md);
  const hit = data.findings.find((f) => f.id === 'WRT-06');
  assert.ok(hit, 'WRT-06 expected in the table cell');
  assert.equal(hit.line, 5);
});

const pair = (name, kind) => compareTexts(
  fs.readFileSync(path.join(CORPUS, 'compare', `${name}.src.md`), 'utf8'),
  fs.readFileSync(path.join(CORPUS, 'compare', `${name}.${kind}.md`), 'utf8'));
const has = (r, change, kind, value) => [...r.hard, ...r.soft].some((f) => f.change === change && f.kind === kind && (!value || f.value === value));

test('compare: faithful edits change no protected element', () => {
  for (const name of ['en-docs', 'ru-report']) assert.deepEqual(pair(name, 'good').hard, [], name);
});

test('compare: a careless English edit loses code, link, path, quote, number and a negation', () => {
  const r = pair('en-docs', 'bad');
  assert.ok(has(r, 'missing', 'code', 'make deploy') && has(r, 'added', 'code', 'make release'));
  assert.ok(has(r, 'missing', 'link', 'https://example.org/releases'));
  assert.ok(has(r, 'missing', 'path', 'config/prod.yml'));
  assert.ok(has(r, 'missing', 'quote', 'release already exists'));
  assert.ok(has(r, 'missing', 'number', '40MB') && has(r, 'added', 'number', '45MB'));
  assert.ok(has(r, 'count', 'negation words'));
  assert.ok(has(r, 'missing', 'name', 'Dana'));
});

test('compare: Russian numbers, negation, hedge and name', () => {
  const r = pair('ru-report', 'bad');
  assert.ok(has(r, 'missing', 'number', '1200') && has(r, 'added', 'number', '1300'));
  assert.ok(has(r, 'count', 'negation words') && has(r, 'count', 'hedge words'));
  assert.ok(has(r, 'missing', 'name', 'Волковой'));
});

test('compare: a changed claim with the same figure is not caught, and the report says meaning is unchecked', () => {
  const r = pair('ru-meaning', 'bad');
  assert.deepEqual(r.hard, []);
  assert.ok(r.notChecked.some((n) => n.startsWith('meaning')));
  assert.match(r.note, /does not show that the meaning is unchanged/);
});

test('compare CLI: --strict exits 2 on a protected change, bad arguments exit 1', () => {
  const f = (n) => path.join(CORPUS, 'compare', n);
  assert.equal(run(['--compare', '--strict', f('en-docs.src.md'), f('en-docs.bad.md')]).code, 2);
  assert.equal(run(['--compare', '--strict', f('en-docs.src.md'), f('en-docs.src.md')]).code, 0);
  assert.equal(spawnSync(process.execPath, [SCAN, '--writing', '--compare', f('en-docs.src.md')]).status, 1);
});

test('a closing recap paragraph is Taste only', () => {
  const text = 'The cache lives in memory.\n\nIt expires after an hour.\n\nRestarting clears it.\n\nIn short, the cache is temporary.';
  const hit = analyzeText(text).findings.find((x) => x.title === 'Closing paragraph restates the text');
  assert.equal(hit?.tier, 'T');
});
