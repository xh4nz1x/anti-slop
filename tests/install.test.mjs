import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rows = fs.readFileSync(path.join(ROOT, 'agents.tsv'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t'));

test('install.sh installs for every agent in agents.tsv and uninstall.sh removes them', { skip: process.platform === 'win32' }, () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-install-'));
  const home = path.join(tmp, 'home');
  const proj = path.join(tmp, 'proj');
  fs.mkdirSync(home); fs.mkdirSync(proj);
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: '', DSH_HOME: '', HERMES_HOME: '' };
  const r = spawnSync('bash', [path.join(ROOT, 'install.sh'), '--agent', 'all', '--both', '--project', proj], { env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const expand = (p) => p.replace('{cfg}', path.join(home, '.config')).replace('{dsh}', path.join(home, '.dsh')).replace('{hermes}', path.join(home, '.hermes')).replace(/^~/, home);
  for (const [id, , g, l] of rows) {
    if (g !== '-') assert.ok(fs.existsSync(path.join(expand(g), 'anti-slop', 'SKILL.md')), `${id} user-wide`);
    if (l !== '-') assert.ok(fs.existsSync(path.join(proj, l, 'anti-slop', 'SKILL.md')), `${id} project`);
  }
  const u = spawnSync('bash', [path.join(ROOT, 'uninstall.sh'), '--project', proj], { env, encoding: 'utf8' });
  assert.equal(u.status, 0, u.stderr);
  const left = spawnSync('find', [tmp, '-name', 'SKILL.md'], { encoding: 'utf8' }).stdout.trim();
  assert.equal(left, '');
});

test('install.sh rejects unknown agents', { skip: process.platform === 'win32' }, () => {
  const r = spawnSync('bash', [path.join(ROOT, 'install.sh'), '--agent', 'nope', '--dry-run'], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
});
