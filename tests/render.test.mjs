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

// Catalog rules checked in the browser: PAGE-05, UX-18, MOT-22, LAY-21. Each has a page that must report it and one that must not.
const ids = (file, ...args) => { const r = run(file, '--no-adapt', '--no-axe', '--no-focus', ...args); const d = JSON.parse(r.stdout); return d.findings.map((f) => f.id); };

test('render-check: PAGE-05 reports a headline that exists only inside a canvas', { skip }, () => {
  assert.ok(ids('render/scene-only.html', '--widths', '390,1440').includes('PAGE-05'));
  assert.ok(!ids('render/scene-with-text.html', '--widths', '390,1440').includes('PAGE-05'));
});

test('render-check: UX-18 reports a window that covers the page while scrolling, not a small strip', { skip }, () => {
  assert.ok(ids('render/popup-on-scroll.html', '--widths', '390').includes('UX-18'));
  assert.ok(!ids('render/notice-on-scroll.html', '--widths', '390').includes('UX-18'));
});

test('render-check: MOT-22 reports a wheel takeover on a one-screen document, not native scroll with snapping', { skip }, () => {
  assert.ok(ids('render/scroll-hijack.html', '--widths', '1440').includes('MOT-22'));
  assert.ok(!ids('render/native-scroll.html', '--widths', '1440').includes('MOT-22'));
});

test('render-check: LAY-21 reports newspaper devices on a product page; ordinary pages stay quiet', { skip }, () => {
  assert.ok(ids('render/newspaper.html', '--widths', '1440').includes('LAY-21'));
  for (const f of ['clean-landing.html', 'restrained-settings.html', 'render/scene-with-text.html']) {
    const found = ids(f, '--widths', '390,1440').filter((id) => ['LAY-21', 'PAGE-05', 'UX-18', 'MOT-22'].includes(id));
    assert.deepEqual(found, [], f);
  }
});

test('render-check: --no-behavior skips the scroll-driven checks', { skip }, () => {
  assert.ok(!ids('render/popup-on-scroll.html', '--widths', '390', '--no-behavior').includes('UX-18'));
});
