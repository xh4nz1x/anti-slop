import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { concepts, contrast, hueOf, oklchOf, purplish, roll, stockAccent } from '../skills/anti-slop/scripts/design-seed.mjs';

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'anti-slop', 'scripts', 'design-seed.mjs');
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
const many = (surface, opts = {}) => Array.from({ length: 600 }, (_, i) => roll(`t${i}`, { surface, ...opts }));

test('design seed: the same seed repeats the same direction', () => {
  assert.deepEqual(roll('abc'), roll('abc'));
  assert.notDeepEqual(roll('abc').colors, roll('abd').colors);
});

test('design seed: every roll passes contrast on both grounds', () => {
  for (const d of [...many('persuade'), ...many('operate')]) {
    const c = d.colors;
    for (const bg of [c.bg, c.surface]) {
      for (const [role, min] of [['text', 7], ['muted', 4.5], ['link', 4.5], ['accent-border', 3], ['control-border', 3]]) {
        assert.ok(contrast(c[role], bg) >= min, `${d.seed} ${d.surface} ${role} ${c[role]} on ${bg}`);
      }
    }
    assert.ok(contrast(c['on-accent'], c.accent) >= 4.5, `${d.seed} on-accent ${c.accent}`);
    assert.ok(contrast(c['on-block'], c.block) >= 7, `${d.seed} on-block ${c.block}`);
  }
});

test('design seed: rolls spread over schemes, bases and hues', () => {
  const all = many('persuade');
  assert.equal(new Set(all.map((d) => d.scheme)).size, 6);
  assert.equal(new Set(all.map((d) => d.base)).size, 5);
  assert.ok(new Set(all.map((d) => Math.floor(d.hues.first / 60))).size === 6);
  assert.ok(all.filter((d) => d.scheme === 'experimental').length < 100);
});

test('design seed: operate surfaces get no drenched base or hero idea; a brand color anchors the hue', () => {
  for (const d of many('operate')) {
    assert.ok(!['drenched', 'paper'].includes(d.base));
    assert.equal(d.direction.lead, undefined);
  }
  for (const d of many('persuade', { brand: '#c2410c' })) assert.equal(d.hues.first, Math.round(hueOf('#c2410c')));
});

test('design seed CLI: random by default, repeatable with --seed, bad arguments exit 1', () => {
  assert.notEqual(JSON.parse(run('--json').stdout).seed, JSON.parse(run('--json').stdout).seed);
  assert.equal(run('--seed', 'x', '--count', '3').stdout, run('--seed', 'x', '--count', '3').stdout);
  for (const bad of [['--surface', 'native'], ['--brand', 'red'], ['--count', '0'], ['--seed']]) assert.equal(run(...bad).status, 1, bad.join(' '));
});

test('design seed: concepts of one round differ in lead and are repeatable', () => {
  for (let i = 0; i < 100; i++) {
    const set = concepts(`c${i}`, 3, { surface: 'persuade' });
    assert.equal(new Set(set.map((d) => d.direction.lead)).size, 3, `c${i}`);
    assert.deepEqual(set, concepts(`c${i}`, 3, { surface: 'persuade' }));
  }
});

test('design seed: most rolls are light, and yellow or lime stays bright on light grounds', () => {
  const all = many('persuade');
  const light = all.filter((d) => ['white', 'paper', 'tinted'].includes(d.base));
  assert.ok(light.length / all.length > 0.6, `${light.length}`);
  const bright = light.filter((d) => d.colors.link === d.colors.text);
  assert.ok(bright.length > 20);
  for (const d of bright) assert.ok(contrast(d.colors.accent, '#141414') >= 9, `${d.seed} ${d.colors.accent}`);
});

test('design seed: violet and pink are occasional, and a purple brand is still honored', () => {
  const all = [...many('persuade'), ...many('operate')];
  const share = all.filter((d) => purplish(d.hues.first) || purplish(d.hues.second)).length / all.length;
  assert.ok(share > 0 && share < 0.12, `${share}`);
  for (const d of many('persuade', { brand: '#7c3aed' })) assert.equal(d.hues.first, Math.round(hueOf('#7c3aed')));
});

test('design seed: without a brand no roll hands out the stock accent the scanner reports', () => {
  for (const d of [...many('persuade'), ...many('operate')]) {
    assert.ok(!stockAccent(...oklchOf(d.colors.accent)), `${d.seed} ${d.surface} ${d.colors.accent}`);
  }
});

test('design seed CLI: --html writes a sheet with every option and contrast figures, with the seed escaped', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-')), 'sheet.html');
  assert.equal(run('--seed', '<b>', '--count', '3', '--html', file).status, 0);
  const html = fs.readFileSync(file, 'utf8');
  for (const label of ['Option A', 'Option B', 'Option C', 'Button label', 'Text on block']) assert.ok(html.includes(label), label);
  assert.match(html, /<dd>\d+\.\d:1<\/dd>/);
  assert.ok(html.includes('&lt;b&gt;') && !html.includes('<b>'));
});
