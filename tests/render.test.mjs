// Browser checks. Skipped when Playwright is not available; set ANTI_SLOP_PLAYWRIGHT_DIR to a folder that has it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'skills', 'anti-slop', 'scripts', 'render-check.mjs');
const FIX = path.join(ROOT, 'skills', 'anti-slop', 'evals', 'fixtures');
const cwd = process.env.ANTI_SLOP_PLAYWRIGHT_DIR || ROOT;
const run = (file, ...args) => spawnSync(process.execPath, [SCRIPT, path.join(FIX, file), '--json', ...args], { cwd, encoding: 'utf8', timeout: 180000 });
const probe = run('brand-palette.html', '--widths', '320', '--no-adapt');
const skip = probe.status === 3 && !process.env.REQUIRE_BROWSER ? 'Playwright or a browser is not available (set REQUIRE_BROWSER=1 to fail instead)' : false;

test('render-check: a checkbox inside a 44px label is not a small target', { skip }, () => {
  const r = run('restrained-settings.html', '--widths', '390,1440');
  const d = JSON.parse(r.stdout);
  assert.deepEqual(d.findings.filter((f) => f.tier === 'F').map((f) => `${f.id} ${f.where}`), []);
  assert.equal(r.status, 0);
});

test('render-check: zoom, text spacing, forced colors and prefers-contrast report their cases', { skip }, () => {
  const d = JSON.parse(run('render/adaptations.html', '--widths', '1440').stdout);
  const has = (id, where) => d.findings.some((f) => f.id === id && f.where.startsWith(where));
  assert.ok(has('LAY-12', '200% zoom'));
  assert.ok(has('A11Y-SPACING', 'text spacing'));
  assert.ok(has('A11Y-FORCED', 'forced colors'));
  assert.ok(has('A11Y-01', 'prefers-contrast'));
  assert.deepEqual(Object.values(d.adaptations), ['checked', 'checked', 'checked', 'checked']);
});

test('render-check: narrow-only runs report adaptations as not checked', { skip }, () => {
  const d = JSON.parse(run('brand-palette.html', '--widths', '320').stdout);
  assert.match(Object.values(d.adaptations)[0], /^not checked/);
});
