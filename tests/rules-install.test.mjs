import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// On Windows the bash installer runs from Git Bash, which sets MSYSTEM; elsewhere on Windows these tests skip.
const SKIP = { skip: process.platform === 'win32' && !process.env.MSYSTEM ? 'on Windows the bash installer is tested from Git Bash (MSYSTEM set); run node --test there' : false };
// Creating symlinks on Windows needs Developer Mode or admin rights, so the symlink case runs on Linux and macOS only.
const NO_WIN = { skip: process.platform === 'win32' ? 'symlinks need Developer Mode on Windows' : false };
const BEGIN = '<!-- BEGIN ANTI-SLOP GLOBAL RULES';
const END = '<!-- END ANTI-SLOP GLOBAL RULES -->';
const FOREIGN = '# My rules\n\nAlways use tabs.\n';

function sandbox(homeName = 'home') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'antislop-rules-'));
  const home = path.join(tmp, homeName);
  const proj = path.join(tmp, 'my project');
  fs.mkdirSync(home); fs.mkdirSync(proj);
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: '', CODEX_HOME: '', DSH_HOME: '', HERMES_HOME: '' };
  const sh = (script, ...args) => spawnSync('bash', [path.join(ROOT, script), '--project', proj, ...args], { env, encoding: 'utf8' });
  const ok = (r) => { assert.equal(r.status, 0, r.stderr); return r; };
  return { tmp, home, proj, env, install: (...a) => ok(sh('install.sh', ...a)), uninstall: (...a) => ok(sh('uninstall.sh', ...a)), sh };
}
const read = (p) => fs.readFileSync(p, 'utf8');
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const blocks = (p) => read(p).split('\n').filter((l) => l.startsWith(BEGIN)).length;
const tree = (dir) => spawnSync('find', [dir], { encoding: 'utf8' }).stdout;

test('empty profile: rules and skill land in the documented paths of the three key agents', SKIP, () => {
  const s = sandbox();
  s.install('--agent', 'claude,codex,antigravity', '--all');
  for (const f of ['.claude/CLAUDE.md', '.codex/AGENTS.md', '.gemini/GEMINI.md']) {
    assert.equal(blocks(path.join(s.home, f)), 1, f);
  }
  for (const d of ['.claude/skills', '.agents/skills', '.gemini/config/skills']) {
    assert.ok(fs.existsSync(path.join(s.home, d, 'anti-slop', 'SKILL.md')), d);
  }
  assert.ok(!fs.existsSync(path.join(s.home, '.gemini/AGENTS.md')), 'only one Antigravity file gets the rules');
});

test('default install does not touch instruction files', SKIP, () => {
  const s = sandbox();
  s.install('--agent', 'claude');
  assert.ok(!fs.existsSync(path.join(s.home, '.claude/CLAUDE.md')));
});

test('foreign instructions survive install, reinstall and uninstall; backup is made once', SKIP, () => {
  const s = sandbox();
  const f = path.join(s.home, '.claude/CLAUDE.md');
  write(f, FOREIGN);
  s.install('--agent', 'claude', '--rules');
  const first = read(f);
  assert.ok(first.startsWith(FOREIGN));
  s.install('--agent', 'claude', '--rules');
  assert.equal(read(f), first);
  assert.equal(blocks(f), 1);
  assert.equal(read(`${f}.anti-slop.bak`), FOREIGN);
  s.uninstall('--rules');
  assert.equal(read(f), FOREIGN);
});

test('an old block version is replaced in place and text after it is kept', SKIP, () => {
  const s = sandbox();
  const f = path.join(s.home, '.codex/AGENTS.md');
  write(f, `before\n\n${BEGIN} v0.0.1 -->\nold rule\n${END}\n\nafter\n`);
  s.install('--agent', 'codex', '--rules');
  const t = read(f);
  assert.equal(blocks(f), 1);
  assert.ok(!t.includes('old rule') && !t.includes('v0.0.1'));
  assert.ok(t.startsWith('before\n\n') && t.endsWith(`${END}\n\nafter\n`));
});

test('unbalanced markers: the file is left unchanged and the run fails', SKIP, () => {
  const s = sandbox();
  const f = path.join(s.home, '.claude/CLAUDE.md');
  const broken = `keep\n${BEGIN} v1 -->\nuser text\n`;
  write(f, broken);
  assert.notEqual(s.sh('install.sh', '--agent', 'claude', '--rules').status, 0);
  assert.equal(read(f), broken);
});

test('uninstall deletes a rules file only if the installer created it', SKIP, () => {
  const s = sandbox();
  s.install('--agent', 'claude', '--rules');
  s.uninstall('--rules');
  assert.ok(!fs.existsSync(path.join(s.home, '.claude/CLAUDE.md')));
});

test('symlinked instruction file in a path with spaces stays a symlink', NO_WIN, () => {
  const s = sandbox('home dir');
  const real = path.join(s.tmp, 'dot files', 'claude.md');
  const link = path.join(s.home, '.claude/CLAUDE.md');
  write(real, FOREIGN);
  fs.mkdirSync(path.dirname(link), { recursive: true });
  fs.symlinkSync(real, link);
  s.install('--agent', 'claude', '--rules');
  assert.ok(fs.lstatSync(link).isSymbolicLink());
  assert.equal(blocks(real), 1);
  s.uninstall('--rules');
  assert.ok(fs.lstatSync(link).isSymbolicLink());
  assert.equal(read(real), FOREIGN);
});

test('--dry-run shows a diff and writes nothing', SKIP, () => {
  const s = sandbox();
  write(path.join(s.home, '.claude/CLAUDE.md'), FOREIGN);
  const before = tree(s.tmp);
  const r = s.install('--agent', 'claude,codex,antigravity', '--all', '--both', '--dry-run');
  assert.match(r.stderr, /\+<!-- BEGIN ANTI-SLOP GLOBAL RULES/);
  assert.equal(tree(s.tmp), before);
  assert.equal(read(path.join(s.home, '.claude/CLAUDE.md')), FOREIGN);
});

test('Codex: a non-empty AGENTS.override.md gets the block, and CODEX_HOME is honoured', SKIP, () => {
  const s = sandbox();
  s.env.CODEX_HOME = path.join(s.tmp, 'codex home');
  write(path.join(s.env.CODEX_HOME, 'AGENTS.override.md'), FOREIGN);
  s.install('--agent', 'codex', '--rules');
  assert.equal(blocks(path.join(s.env.CODEX_HOME, 'AGENTS.override.md')), 1);
  assert.ok(!fs.existsSync(path.join(s.env.CODEX_HOME, 'AGENTS.md')));
});

test('Antigravity reuses whichever global file already holds the block', SKIP, () => {
  const s = sandbox();
  const f = path.join(s.home, '.gemini/config/AGENTS.md');
  write(f, `${BEGIN} v0.0.1 -->\nold\n${END}\n`);
  s.install('--agent', 'antigravity', '--rules');
  assert.equal(blocks(f), 1);
  assert.ok(!fs.existsSync(path.join(s.home, '.gemini/GEMINI.md')));
});

test('project rules for Claude Code do not hide an existing AGENTS.md behind a new CLAUDE.md', SKIP, () => {
  const s = sandbox();
  write(path.join(s.proj, 'AGENTS.md'), FOREIGN);
  s.install('--agent', 'claude,codex', '--rules', '--local');
  assert.ok(!fs.existsSync(path.join(s.proj, 'CLAUDE.md')));
  assert.equal(blocks(path.join(s.proj, 'AGENTS.md')), 1);
});

test('a CLAUDE.md that imports AGENTS.md does not get a second copy', SKIP, () => {
  const s = sandbox();
  write(path.join(s.proj, 'AGENTS.md'), FOREIGN);
  write(path.join(s.proj, 'CLAUDE.md'), '@AGENTS.md\n');
  s.install('--agent', 'claude,codex', '--rules', '--local');
  assert.equal(blocks(path.join(s.proj, 'CLAUDE.md')), 0);
  assert.equal(blocks(path.join(s.proj, 'AGENTS.md')), 1);
});

test('--no-global-rules writes project rules only', SKIP, () => {
  const s = sandbox();
  s.install('--agent', 'claude', '--both', '--no-global-rules');
  assert.ok(!fs.existsSync(path.join(s.home, '.claude/CLAUDE.md')));
  assert.equal(blocks(path.join(s.proj, 'CLAUDE.md')), 1);
});

test('agents without a verified rules path are reported as manual', SKIP, () => {
  const s = sandbox();
  const r = s.install('--agent', 'cursor', '--rules', '--both');
  assert.match(r.stderr, /manual/);
});
