import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// On Windows the bash installer runs from Git Bash, which sets MSYSTEM; elsewhere on Windows these tests skip.
const BASH = { skip: process.platform === 'win32' && !process.env.MSYSTEM ? 'on Windows the bash installer is tested from Git Bash (MSYSTEM set); run node --test there' : false };
const rows = fs.readFileSync(path.join(ROOT, 'agents.tsv'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t'));

test('install.sh installs for every agent in agents.tsv and uninstall.sh removes them', BASH, () => {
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

test('install.sh rejects unknown agents', BASH, () => {
  const r = spawnSync('bash', [path.join(ROOT, 'install.sh'), '--agent', 'nope', '--dry-run'], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
});

test('install, reinstall, update and uninstall keep the user\'s own files and settings', BASH, () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-keep-'));
  const home = path.join(tmp, 'home');
  const proj = path.join(tmp, 'proj');
  fs.mkdirSync(path.join(home, '.claude/skills/my-own-skill'), { recursive: true });
  fs.mkdirSync(proj, { recursive: true });
  const mine = {
    [path.join(home, '.claude/skills/my-own-skill/SKILL.md')]: '---\nname: my-own-skill\n---\nmine\n',
    [path.join(home, '.claude/CLAUDE.md')]: '# My rules\n\nAlways answer in Russian.\n',
    [path.join(home, '.claude/settings.json')]: '{\n  "theme": "dark",\n  "permissions": { "allow": ["Bash(ls)"] }\n}\n',
    [path.join(proj, 'AGENTS.md')]: '# Project notes\n\nKeep the build green.\n',
    [path.join(proj, '.claude/settings.json')]: '{ "model": "sonnet" }\n',
  };
  fs.mkdirSync(path.join(proj, '.claude'), { recursive: true });
  for (const [f, text] of Object.entries(mine)) fs.writeFileSync(f, text);
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: '', DSH_HOME: '', HERMES_HOME: '' };
  const sh = (script, ...a) => spawnSync('bash', [path.join(ROOT, script), ...a], { env, encoding: 'utf8' });
  const treeOf = (d) => spawnSync('find', [d, '-type', 'f', '-exec', 'sha1sum', '{}', '+'], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean).map((l) => l.replace(/^\S+\s+/, (m) => m)).sort().join('\n');

  // 1. install: skill, rules, commands. User settings.json is never touched (no --hooks, no global hooks).
  let r = sh('install.sh', '--agent', 'claude', '--both', '--all', '--commands', '--project', proj);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8'), mine[path.join(home, '.claude/settings.json')], 'global settings untouched');
  assert.equal(fs.readFileSync(path.join(proj, '.claude/settings.json'), 'utf8'), mine[path.join(proj, '.claude/settings.json')], 'project settings untouched without --hooks');
  assert.match(fs.readFileSync(path.join(home, '.claude/CLAUDE.md'), 'utf8'), /Always answer in Russian\./);
  assert.match(fs.readFileSync(path.join(proj, 'AGENTS.md'), 'utf8'), /Keep the build green\./);
  assert.ok(fs.existsSync(path.join(home, '.claude/skills/my-own-skill/SKILL.md')), 'a neighbouring skill stays');

  // 2. reinstall changes nothing.
  const before = treeOf(tmp);
  r = sh('install.sh', '--agent', 'claude', '--both', '--all', '--commands', '--project', proj);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(treeOf(tmp), before, 'second install is byte-identical');

  // 3. hooks are opt-in, project only, merged with the user's own keys.
  r = sh('install.sh', '--agent', 'claude', '--local', '--hooks', '--project', proj);
  assert.equal(r.status, 0, r.stderr);
  const s = JSON.parse(fs.readFileSync(path.join(proj, '.claude/settings.json'), 'utf8'));
  assert.equal(s.model, 'sonnet');
  assert.ok(s.hooks?.SessionStart?.length >= 1);
  assert.equal(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8'), mine[path.join(home, '.claude/settings.json')], 'global settings still untouched');

  // 4. uninstall removes ours and only ours.
  r = sh('uninstall.sh', '--project', proj);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!fs.existsSync(path.join(home, '.claude/skills/anti-slop')));
  assert.ok(!fs.existsSync(path.join(proj, '.claude/skills/anti-slop')));
  assert.ok(fs.existsSync(path.join(home, '.claude/skills/my-own-skill/SKILL.md')));
  assert.equal(fs.readFileSync(path.join(home, '.claude/CLAUDE.md'), 'utf8').trim(), '# My rules\n\nAlways answer in Russian.'.trim());
  assert.equal(fs.readFileSync(path.join(proj, 'AGENTS.md'), 'utf8').trim(), '# Project notes\n\nKeep the build green.'.trim());
  assert.equal(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8'), mine[path.join(home, '.claude/settings.json')]);
  const after = JSON.parse(fs.readFileSync(path.join(proj, '.claude/settings.json'), 'utf8'));
  assert.equal(after.model, 'sonnet', 'the user\'s own key survives');
  assert.ok(!JSON.stringify(after.hooks || {}).includes('anti-slop'), 'our hook is gone');
});

// Live check, Google Antigravity, 2026-12-19: 3.1.0 in ~/.gemini/config/skills was the copy the session listed,
// while the project held 3.4.0 from install.sh --local.
test('install.sh --local warns about a user-wide copy of another version and leaves it alone', BASH, () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-shadow-'));
  const home = path.join(tmp, 'home');
  const proj = path.join(tmp, 'proj');
  const userCopy = path.join(home, '.gemini/config/skills/anti-slop');
  fs.mkdirSync(userCopy, { recursive: true });
  fs.mkdirSync(proj);
  const old = '---\nname: anti-slop\nmetadata:\n  version: "3.1.0"\n---\nold copy\n';
  fs.writeFileSync(path.join(userCopy, 'SKILL.md'), old);
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: '', DSH_HOME: '', HERMES_HOME: '' };
  const sh = (...a) => spawnSync('bash', [path.join(ROOT, 'install.sh'), ...a, '--project', proj], { env, encoding: 'utf8' });
  const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

  let r = sh('--agent', 'antigravity', '--local');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, new RegExp(`warning: .*anti-slop is v3\\.1\\.0, older than this project's v${version.replace(/\./g, '\\.')}`));
  assert.match(r.stderr, /bash install\.sh --agent antigravity --global/);
  assert.equal(fs.readFileSync(path.join(userCopy, 'SKILL.md'), 'utf8'), old, 'the user-wide copy is not touched');
  assert.ok(fs.existsSync(path.join(proj, '.agents/skills/anti-slop/SKILL.md')));

  // A newer user-wide copy is reported too, without the update hint.
  fs.writeFileSync(path.join(userCopy, 'SKILL.md'), old.replace('3.1.0', '99.0.0'));
  r = sh('--agent', 'antigravity', '--local');
  assert.match(r.stderr, /v99\.0\.0, newer than this project's/);
  assert.doesNotMatch(r.stderr, /--global \(or remove it\)/);

  // The same version, a --both install, or another agent's folder: no warning.
  fs.writeFileSync(path.join(userCopy, 'SKILL.md'), old.replace('3.1.0', version));
  assert.doesNotMatch(sh('--agent', 'antigravity', '--local').stderr, /warning:/);
  fs.writeFileSync(path.join(userCopy, 'SKILL.md'), old);
  assert.doesNotMatch(sh('--agent', 'codex', '--local').stderr, /warning:/);
  r = sh('--agent', 'antigravity', '--both');
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stderr, /warning:/, '--both updates the user-wide copy in the same run');
});
