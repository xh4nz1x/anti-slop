// concept-compare: pure comparison without a browser, then real previews when Playwright is available
// (set ANTI_SLOP_PLAYWRIGHT_DIR to a folder that has it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareFeatures, verdict, AXES } from '../skills/anti-slop/scripts/concept-compare.mjs';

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
const skip = probe.status === 3 ? 'Playwright or a browser is not available' : false;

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
