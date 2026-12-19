import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  TARGETS, VERSION, render, readSource, listSources, installCommands, removeCommands, mergeHook, removeHook,
  hookCommand, cmpVersion, expandHome,
} from '../tools/adapters.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));
// On Windows the bash installer runs from Git Bash, which sets MSYSTEM; elsewhere on Windows these tests skip.
const NO_BASH = { skip: process.platform === 'win32' && !process.env.MSYSTEM ? 'on Windows the bash installer is tested from Git Bash (MSYSTEM set); run node --test there' : false };

test('adapters: six command sources, each renders in every format without placeholders left', () => {
  assert.deepEqual(listSources(), ['creative-feedback', 'creative-forget', 'creative-learn', 'creative-memory', 'creative-preferences', 'creative-review']);
  for (const name of listSources()) {
    const src = readSource(name);
    assert.ok(src.description.length > 10, name);
    for (const [agent, t] of Object.entries(TARGETS)) {
      const out = render(src, t.format, '.claude/skills/anti-slop');
      assert.ok(!out.includes('<anti-slop skill folder>'), `${agent}/${name}: skill path substituted`);
      assert.ok(out.includes(`anti-slop command v${VERSION}`), `${agent}/${name}: version marker`);
      if (t.format === 'toml') {
        assert.match(out, /^description = ".+"$/m);
        assert.match(out, /^prompt = '''\n/m);
        assert.ok(!out.includes('$ARGUMENTS'));
      }
      if (t.format === 'md-plain' || t.format === 'md-workflow') assert.ok(!out.includes('$ARGUMENTS'), `${agent}/${name}: no foreign placeholder`);
      if (t.format === 'md-workflow') assert.match(out, /^---\ndescription: ".+"\n---\n/);
    }
  }
  assert.match(render(readSource('creative-memory'), 'toml', 'x'), /context \{\{args\}\}/);
  assert.match(render(readSource('creative-memory'), 'md-args', 'x'), /context \$ARGUMENTS/);
});

test('adapters: install twice gives no duplicates; foreign and newer files are kept; older ones update', () => {
  const p = tmp('ad-proj-');
  const first = installCommands({ agent: 'gemini', scope: 'local', project: p, skillDir: '.gemini/skills/anti-slop' });
  assert.ok(first.actions.every((a) => a.action === 'create'));
  const second = installCommands({ agent: 'gemini', scope: 'local', project: p, skillDir: '.gemini/skills/anti-slop' });
  assert.ok(second.actions.every((a) => a.action === 'same'));
  assert.equal(fs.readdirSync(path.join(p, '.gemini/commands')).length, 6);

  const dir = path.join(p, '.claude/commands');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'creative-learn.md'), 'my own command\n');
  fs.writeFileSync(path.join(dir, 'creative-forget.md'), '<!-- anti-slop command v99.0.0 -->\nnewer\n');
  fs.writeFileSync(path.join(dir, 'creative-review.md'), '<!-- anti-slop command v0.1.0 -->\nold\n');
  const r = installCommands({ agent: 'claude', scope: 'local', project: p, skillDir: 'x' });
  const by = Object.fromEntries(r.actions.map((a) => [path.basename(a.file), a.action]));
  assert.equal(by['creative-learn.md'], 'skip-foreign');
  assert.equal(by['creative-forget.md'], 'skip-newer');
  assert.equal(by['creative-review.md'], 'update');
  assert.equal(fs.readFileSync(path.join(dir, 'creative-learn.md'), 'utf8'), 'my own command\n');
  const forced = installCommands({ agent: 'claude', scope: 'local', project: p, skillDir: 'x', force: true });
  assert.ok(forced.actions.every((a) => ['update', 'same'].includes(a.action)));

  const removed = removeCommands({ agent: 'claude', scope: 'local', project: p });
  assert.equal(removed.length, 6);
  assert.ok(!fs.existsSync(dir), 'empty folder removed');
});

test('adapters: CRLF files keep CRLF; dry run writes nothing; codex gets a note, not files', () => {
  const p = tmp('ad-crlf-');
  installCommands({ agent: 'opencode', scope: 'local', project: p, skillDir: 'x' });
  const f = path.join(p, '.opencode/commands/creative-memory.md');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\n/g, '\r\n'));
  const again = installCommands({ agent: 'opencode', scope: 'local', project: p, skillDir: 'x' });
  assert.equal(again.actions.find((a) => a.file === f).action, 'same', 'CRLF copy counts as up to date');
  const q = tmp('ad-dry-');
  installCommands({ agent: 'cursor', scope: 'local', project: q, skillDir: 'x', dryRun: true });
  assert.ok(!fs.existsSync(path.join(q, '.cursor')));
  const c = installCommands({ agent: 'codex', scope: 'local', project: q, skillDir: 'x' });
  assert.match(c.note, /deprecated/);
  assert.equal(installCommands({ agent: 'cursor', scope: 'global', project: q, skillDir: 'x' }).note, 'no documented global command folder');
});

test('adapters: hook merge keeps other settings, never duplicates, backs up once, and uninstalls cleanly', () => {
  const p = tmp('ad-hook-');
  const settings = path.join(p, '.claude/settings.json');
  fs.mkdirSync(path.dirname(settings), { recursive: true });
  const original = { permissions: { allow: ['Bash(ls)'] }, hooks: { SessionStart: [{ matcher: 'startup', hooks: [{ type: 'command', command: 'echo hi' }] }], Stop: [{ hooks: [{ type: 'command', command: 'true' }] }] } };
  fs.writeFileSync(settings, JSON.stringify(original, null, 2));
  const cmd = hookCommand('$CLAUDE_PROJECT_DIR/.claude/skills/anti-slop');
  assert.equal(mergeHook({ settings, command: cmd }).action, 'update');
  assert.equal(mergeHook({ settings, command: cmd }).action, 'same');
  assert.equal(mergeHook({ settings, command: hookCommand('/other/path') }).action, 'update', 'path change updates in place');
  const data = JSON.parse(fs.readFileSync(settings, 'utf8'));
  const all = data.hooks.SessionStart.flatMap((e) => e.hooks.map((h) => h.command));
  assert.equal(all.filter((c) => c.includes('creative-memory.mjs')).length, 1);
  assert.ok(all.includes('echo hi'));
  assert.deepEqual(data.permissions, original.permissions);
  assert.deepEqual(JSON.parse(fs.readFileSync(`${settings}.anti-slop.bak`, 'utf8')), original, 'backup is the original');
  removeHook({ settings });
  assert.deepEqual(JSON.parse(fs.readFileSync(settings, 'utf8')), original);

  const fresh = tmp('ad-hook-new-');
  const f2 = path.join(fresh, '.claude/settings.json');
  assert.equal(mergeHook({ settings: f2, command: cmd }).action, 'create');
  assert.equal(removeHook({ settings: f2 }).action, 'deleted', 'a file the installer created goes away');

  const broken = path.join(tmp('ad-hook-bad-'), 'settings.json');
  fs.writeFileSync(broken, '{ not json');
  assert.throws(() => mergeHook({ settings: broken, command: cmd }), /not valid JSON/);
  assert.equal(fs.readFileSync(broken, 'utf8'), '{ not json');
});

test('adapters: user-level hooks are only previewed unless --write', () => {
  const home = tmp('ad-home-');
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/adapters.mjs'), 'hooks', '--global'], { env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /--write/);
  assert.ok(!fs.existsSync(path.join(home, '.claude/settings.json')));
  const w = spawnSync(process.execPath, [path.join(ROOT, 'tools/adapters.mjs'), 'hooks', '--global', '--write'], { env, encoding: 'utf8' });
  assert.equal(w.status, 0, w.stderr);
  assert.match(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8'), /creative-memory\.mjs/);
});

test('adapters: versions compare numerically; Windows home works without HOME', () => {
  assert.equal(cmpVersion('3.10.0', '3.9.9'), 1);
  assert.equal(cmpVersion('3.3', '3.3.0'), 0);
  assert.equal(cmpVersion('2.9.0', '3.0.0'), -1);
  assert.equal(expandHome('~/.claude/commands', { USERPROFILE: 'C:\\Users\\me' }), 'C:\\Users\\me/.claude/commands');
  assert.equal(expandHome('{cfg}/opencode/commands', { HOME: '/h' }), path.join('/h', '.config') + '/opencode/commands');
});

test('install.sh --commands --hooks (skill implied) twice: identical files; uninstall leaves only the user settings', NO_BASH, () => {
  const t = tmp('ad-inst-');
  const home = path.join(t, 'home'), proj = path.join(t, 'proj');
  fs.mkdirSync(path.join(proj, '.claude'), { recursive: true }); fs.mkdirSync(home);
  const userSettings = { permissions: { allow: ['Bash(ls)'] } };
  fs.writeFileSync(path.join(proj, '.claude/settings.json'), JSON.stringify(userSettings));
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: '' };
  const run = () => spawnSync('bash', [path.join(ROOT, 'install.sh'), '--agent', 'claude,gemini,antigravity,windsurf,opencode,cursor', '--local', '--commands', '--hooks', '--project', proj], { env, encoding: 'utf8' });
  const snap = () => spawnSync('bash', ['-c', `cd "${t}" && find . -type f | sort | xargs sha256sum`], { encoding: 'utf8' }).stdout;
  assert.equal(run().status, 0);
  const a = snap();
  const second = run();
  assert.equal(second.status, 0, second.stderr);
  assert.equal(snap(), a, 'second install changes nothing');
  assert.match(second.stderr, /up to date/);
  const settings = JSON.parse(fs.readFileSync(path.join(proj, '.claude/settings.json'), 'utf8'));
  assert.equal(settings.hooks.SessionStart[0].hooks[0].command, 'node "$CLAUDE_PROJECT_DIR/.claude/skills/anti-slop/scripts/creative-memory.mjs" context');
  for (const f of ['.claude/commands/creative-feedback.md', '.gemini/commands/creative-feedback.toml', '.agents/workflows/creative-feedback.md', '.windsurf/workflows/creative-feedback.md', '.opencode/commands/creative-feedback.md', '.cursor/commands/creative-feedback.md']) {
    assert.ok(fs.existsSync(path.join(proj, f)), f);
  }
  const u = spawnSync('bash', [path.join(ROOT, 'uninstall.sh'), '--local', '--project', proj], { env, encoding: 'utf8' });
  assert.equal(u.status, 0, u.stderr);
  const left = spawnSync('bash', ['-c', `cd "${proj}" && find . -type f ! -name '*.bak' | sort`], { encoding: 'utf8' }).stdout.trim();
  assert.equal(left, './.claude/settings.json');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(proj, '.claude/settings.json'), 'utf8')), userSettings);
});

test('install.sh: an older skill copy is updated, a newer one and a newer rules block are not downgraded', NO_BASH, () => {
  const t = tmp('ad-ver-');
  const home = path.join(t, 'home');
  fs.mkdirSync(home);
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: '' };
  const inst = (...a) => spawnSync('bash', [path.join(ROOT, 'install.sh'), '--agent', 'claude', ...a], { env, encoding: 'utf8' });
  assert.equal(inst().status, 0);
  const skillMd = path.join(home, '.claude/skills/anti-slop/SKILL.md');
  const setVersion = (v) => fs.writeFileSync(skillMd, fs.readFileSync(skillMd, 'utf8').replace(/version: "[^"]+"/, `version: "${v}"`));
  setVersion('1.0.0');
  const up = inst();
  assert.match(up.stderr, /update .*v1\.0\.0 → v/);
  assert.match(fs.readFileSync(skillMd, 'utf8'), new RegExp(`version: "${VERSION.replace(/\./g, '\\.')}"`));
  setVersion('99.0.0');
  assert.match(inst().stderr, /v99\.0\.0 is newer .* not downgrading/);
  assert.match(fs.readFileSync(skillMd, 'utf8'), /version: "99\.0\.0"/);
  assert.match(inst('--force').stderr, /✔/);

  const claudeMd = path.join(home, '.claude/CLAUDE.md');
  assert.equal(inst('--rules').status, 0);
  fs.writeFileSync(claudeMd, fs.readFileSync(claudeMd, 'utf8').replace(/(BEGIN ANTI-SLOP GLOBAL RULES) v[0-9.]+/, '$1 v99.0.0'));
  const before = fs.readFileSync(claudeMd, 'utf8');
  assert.match(inst('--rules').stderr, /rules block v99\.0\.0 is newer/);
  assert.equal(fs.readFileSync(claudeMd, 'utf8'), before);
});
