// concept-compare: pure comparison without a browser, then real previews when Playwright is available
// (set ANTI_SLOP_PLAYWRIGHT_DIR to a folder that has it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareFeatures, verdict, reflow, corpusReport, AXES } from '../skills/anti-slop/scripts/concept-compare.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'skills', 'anti-slop', 'scripts', 'concept-compare.mjs');
const FIX = path.join(ROOT, 'skills', 'anti-slop', 'evals', 'fixtures', 'concepts');
const cwd = process.env.ANTI_SLOP_PLAYWRIGHT_DIR || ROOT;
const run = (...files) => spawnSync(process.execPath, [SCRIPT, ...files.map((f) => path.join(FIX, f)), '--json'], { cwd, encoding: 'utf8', timeout: 180000 });

const base = {
  hero: { mediaShare: 0.45, mediaCenterX: 0.75, titleX: 0.27, titleY: 0.45, titleW: 0.4, titleSize: 52 },
  forms: ['split-media', 'grid-3', 'grid-3', 'text'],
  type: { display: 'arial', text: 'arial', ratio: 3, upper: 0, weight: 700, serif: false, tracking: 0 },
  material: { img: 1, svg: 0, video: 0, canvas: 0, bgImages: 0 },
  graphic: { radius: 12, borders: 0, shadows: 0.1 },
  density: { charsPerScreen: 400, sectionsPerScreen: 2 },
  length: 2,
  color: { bgLum: [0.95, 1], bgHue: [220], accentHue: 225 },
};
const clone = (o) => JSON.parse(JSON.stringify(o));

test('same layout with a new palette differs on no axis and is flagged as color-only', () => {
  const b = clone(base); b.color = { bgLum: [0.94, 1], bgHue: [30], accentHue: 20 };
  const v = verdict([base, b], ['a', 'b']);
  assert.equal(v.ok, false);
  assert.deepEqual(v.pairs[0].differing, []);
  assert.equal(v.pairs[0].colorOnly, true);
});

test('swapping the hero side alone is not a different concept', () => {
  const b = clone(base); b.hero = { ...b.hero, mediaCenterX: 0.25, titleX: 0.73 };
  const v = verdict([base, b], ['a', 'b']);
  assert.equal(v.ok, false);
  assert.ok(v.pairs[0].differing.length < 4);
});

test('different composition, type, material and presentation pass', () => {
  const b = clone(base);
  b.hero = { mediaShare: 0.95, mediaCenterX: 0.5, titleX: 0.3, titleY: 0.85, titleW: 0.6, titleSize: 96 };
  b.forms = ['full-media', 'text', 'table', 'form'];
  b.type = { display: 'georgia', text: 'georgia', ratio: 4.8, upper: 0, weight: 400, serif: true, tracking: 0 };
  b.material = { img: 0, svg: 0, video: 0, canvas: 0, bgImages: 1 };
  b.graphic = { radius: 0, borders: 0.05, shadows: 0 };
  const { axes } = compareFeatures(base, b);
  for (const k of ['hero', 'sections', 'type', 'material', 'graphic', 'presentation']) assert.ok(axes[k] > 0.3, `${k} ${axes[k]}`);
  assert.equal(verdict([base, b], ['a', 'b']).ok, true);
  assert.equal(AXES.length, 8);
});

const probe = run('a-base.html', 'a-recolor.html');
const skip = probe.status === 3 && !process.env.REQUIRE_BROWSER ? 'Playwright or a browser is not available (set REQUIRE_BROWSER=1 to fail instead)' : false;

test('rendered: a recolored copy fails with exit 2', { skip }, () => {
  assert.equal(probe.status, 2);
  const d = JSON.parse(probe.stdout);
  assert.equal(d.pairs[0].colorOnly, true);
});

test('rendered: three concepts with different compositions pass with exit 0', { skip }, () => {
  const r = run('a-base.html', 'b-editorial.html', 'c-object.html');
  assert.equal(r.status, 0, r.stdout);
  const d = JSON.parse(r.stdout);
  assert.equal(d.pairs.length, 3);
  for (const p of d.pairs) assert.ok(p.differing.length >= 5, `${p.a}↔${p.b}: ${p.differing}`);
});

test('same composition with other typography differs on type only and is flagged', () => {
  const b = clone(base);
  b.type = { display: 'georgia', text: 'georgia', ratio: 5.2, upper: 1, weight: 400, serif: true, tracking: 0.04 };
  const v = verdict([base, b], ['a', 'b']);
  assert.equal(v.ok, false);
  assert.deepEqual(v.pairs[0].differing, ['type']);
  assert.equal(v.pairs[0].colorOnly, false, 'it is a type swap, not a palette swap');
});

test('reflow: stacked columns or a scroller count as adapting; the same grid squeezed does not', () => {
  const wide = clone(base); wide.forms = ['split-media', 'grid-3', 'grid-3', 'text'];
  const squeezed = clone(base); squeezed.forms = ['split-media', 'grid-3', 'grid-3', 'text'];
  const stacked = clone(base); stacked.forms = ['media', 'horizontal', 'horizontal', 'text'];
  assert.equal(reflow(wide, squeezed).adapts, false);
  assert.equal(reflow(wide, squeezed).squeezed, true);
  assert.equal(reflow(wide, stacked).adapts, true);
});

test('corpus: one template with new text is reported; a distinct site is not part of the pair', () => {
  const clones = ['barbershop', 'clinic', 'realty'].map(() => clone(base));
  clones.forEach((c, i) => { c.color = { bgLum: [0.9 - i * 0.2, 1], bgHue: [i * 80], accentHue: i * 80 }; });
  const poster = clone(base);
  poster.hero = { mediaShare: 0, mediaCenterX: null, titleX: 0.4, titleY: 0.5, titleW: 0.9, titleSize: 200 };
  poster.forms = ['text', 'split-text', 'table'];
  poster.type = { display: 'courier new', text: 'courier new', ratio: 13, upper: 1, weight: 900, serif: false, tracking: -0.04 };
  poster.material = { img: 0, svg: 0, video: 0, canvas: 0, bgImages: 0 };
  poster.graphic = { radius: 0, borders: 0.1, shadows: 0 };
  const names = ['barbershop', 'clinic', 'realty', 'poster'];
  const r = corpusReport([...clones, poster], names);
  assert.equal(r.ok, false);
  assert.equal(r.sameTemplate.length, 3);
  assert.ok(r.sameTemplate.every((p) => p.a !== 'poster' && p.b !== 'poster'));
  assert.ok(r.dominant.some((d) => d.axis === 'sectionOrder' && d.sites.length === 3));
  assert.equal(corpusReport([clones[0], poster], ['a', 'b']).ok, true);
  assert.equal(corpusReport([clones[0], poster], ['a', 'b']).dominant.length, 0, 'two sites are never "dominant"');
});

test('rendered: typography-only change is too similar; an unusual type-led page passes', { skip }, () => {
  const r = run('a-base.html', 'a-retype.html');
  assert.equal(r.status, 2);
  assert.deepEqual(JSON.parse(r.stdout).pairs[0].differing, ['type']);
  const p = run('a-base.html', 'd-poster.html');
  assert.equal(p.status, 0, p.stdout);
  assert.ok(JSON.parse(p.stdout).pairs[0].differing.length >= 6);
});

test('rendered: --widths tells a page that reflows on a phone from one that only shrinks', { skip }, () => {
  const r = spawnSync(process.execPath, [SCRIPT, path.join(FIX, 'a-base.html'), path.join(FIX, 'a-reflow.html'), '--widths', '1440,390', '--json'], { cwd, encoding: 'utf8', timeout: 180000 });
  const d = JSON.parse(r.stdout);
  const by = Object.fromEntries(d.reflow.map((x) => [x.name, x]));
  assert.equal(by['a-base.html'].adapts, false);
  assert.equal(by['a-reflow.html'].adapts, true);
  assert.equal(d.widths.length, 2);
});

test('rendered: --corpus flags sites that are one template and passes distinct ones', { skip }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-corpus-'));
  const put = (name, src) => { fs.mkdirSync(path.join(dir, name)); fs.writeFileSync(path.join(dir, name, 'index.html'), src); };
  const baseSrc = fs.readFileSync(path.join(FIX, 'a-base.html'), 'utf8');
  put('barbershop', baseSrc.replace('Вода с глубины 430 метров', 'Барбершоп'));
  put('clinic', baseSrc.replace('Вода с глубины 430 метров', 'Клиника').replace('#3b5bdb', '#0a7'));
  put('poster', fs.readFileSync(path.join(FIX, 'd-poster.html'), 'utf8'));
  const r = spawnSync(process.execPath, [SCRIPT, '--corpus', dir, '--json'], { cwd, encoding: 'utf8', timeout: 180000 });
  assert.equal(r.status, 2, r.stdout);
  const d = JSON.parse(r.stdout);
  assert.equal(d.sameTemplate.length, 1);
  const distinct = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-corpus-'));
  fs.mkdirSync(path.join(distinct, 'a')); fs.writeFileSync(path.join(distinct, 'a', 'index.html'), baseSrc);
  fs.mkdirSync(path.join(distinct, 'b')); fs.writeFileSync(path.join(distinct, 'b', 'index.html'), fs.readFileSync(path.join(FIX, 'd-poster.html'), 'utf8'));
  assert.equal(spawnSync(process.execPath, [SCRIPT, '--corpus', distinct], { cwd, encoding: 'utf8', timeout: 180000 }).status, 0);
});
