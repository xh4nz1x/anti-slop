#!/usr/bin/env node
// Agent adapters for anti-slop: turns the agent-neutral command sources in skills/anti-slop/commands/*.md into each
// agent's own command or workflow format, and manages the optional Claude Code SessionStart hook.
// Called by install.sh / uninstall.sh; usable on its own (any OS with Node 24+).
//
//   node tools/adapters.mjs commands --agent ID --scope global|local [--project DIR] --skill-dir PATH [--dry-run] [--force]
//   node tools/adapters.mjs remove-commands --agent ID --scope global|local [--project DIR] [--dry-run]
//   node tools/adapters.mjs render --agent ID --name creative-feedback --skill-dir PATH
//   node tools/adapters.mjs hooks --project DIR --skill-dir PATH [--dry-run]        project .claude/settings.json
//   node tools/adapters.mjs hooks --global [--write]                                 ~/.claude/settings.json (dry-run unless --write)
//   node tools/adapters.mjs remove-hooks --project DIR | --global [--write] [--dry-run]
//   node tools/adapters.mjs targets                                                  print the command target table
//
// Generated files carry a version marker. A file without the marker is the user's own and is never overwritten
// (unless --force); a marker with a newer version is not downgraded (unless --force).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = path.join(ROOT, 'skills', 'anti-slop', 'commands');
export const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const MARK = 'anti-slop command v';
const HOOK_SIGNATURE = 'creative-memory.mjs" context';

// Paths checked against each agent's documentation in December 2026 (see docs/compatibility.md).
// ~ = home, {cfg} = XDG config home. null = no documented location for that scope.
export const TARGETS = {
  claude: { local: '.claude/commands', global: '~/.claude/commands', format: 'md-args', ext: '.md' },
  gemini: { local: '.gemini/commands', global: '~/.gemini/commands', format: 'toml', ext: '.toml' },
  opencode: { local: '.opencode/commands', global: '{cfg}/opencode/commands', format: 'md-args', ext: '.md' },
  cursor: { local: '.cursor/commands', global: null, format: 'md-plain', ext: '.md' },
  windsurf: { local: '.windsurf/workflows', global: '~/.codeium/windsurf/global_workflows', format: 'md-workflow', ext: '.md' },
  antigravity: { local: '.agents/workflows', global: '~/.gemini/antigravity/global_workflows', format: 'md-workflow', ext: '.md', unverified: ['global'] },
};
export const NO_COMMANDS = {
  codex: 'Codex custom prompts are deprecated in favour of skills: ask for the task in plain words ("record this design feedback") and the anti-slop skill routes it to workflows/feedback.md.',
};

export function expandHome(p, env = process.env) {
  const home = env.HOME || env.USERPROFILE || os.homedir();
  const cfg = env.XDG_CONFIG_HOME || path.join(home, '.config');
  return p.replace('{cfg}', cfg).replace(/^~(?=$|[\\/])/, home);
}

/** Reads one command source: frontmatter (description, argument-hint) and body. */
export function readSource(name) {
  const text = fs.readFileSync(path.join(SOURCES, `${name}.md`), 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${name}.md: missing frontmatter`);
  const meta = Object.fromEntries([...m[1].matchAll(/^([\w-]+):\s*(.*)$/gm)].map(([, k, v]) => [k, v.replace(/^"(.*)"$/, '$1')]));
  if (!meta.description) throw new Error(`${name}.md: description is required`);
  return { name, description: meta.description, argumentHint: meta['argument-hint'] || '', body: m[2].trim() };
}
export const listSources = () => fs.readdirSync(SOURCES).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)).sort();

const yamlStr = (s) => JSON.stringify(s);
const tomlStr = (s) => (s.includes("'''") ? JSON.stringify(s) : `'''\n${s}\n'''`);

/** Renders a command for one agent format. */
export function render(src, format, skillDir, version = VERSION) {
  const body = src.body.split('<anti-slop skill folder>').join(skillDir);
  const plainArgs = (t) => t.split('$ARGUMENTS').join('the text typed after the command');
  switch (format) {
    case 'md-args':
      return `---\ndescription: ${yamlStr(src.description)}\n${src.argumentHint ? `argument-hint: ${yamlStr(src.argumentHint)}\n` : ''}---\n<!-- ${MARK}${version} -->\n${body}\n`;
    case 'toml':
      return `# ${MARK}${version}\ndescription = ${JSON.stringify(src.description)}\nprompt = ${tomlStr(body.split('$ARGUMENTS').join('{{args}}'))}\n`;
    case 'md-plain':
      return `<!-- ${MARK}${version} -->\n# ${src.name}\n\n${src.description}.\n\n${plainArgs(body)}\n`;
    case 'md-workflow':
      return `---\ndescription: ${yamlStr(src.description)}\n---\n<!-- ${MARK}${version} -->\n# /${src.name}\n\n${plainArgs(body)}\n`;
    default:
      throw new Error(`unknown format ${format}`);
  }
}

/** Compares dotted versions: -1, 0, 1. */
export function cmpVersion(a, b) {
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return Math.sign(d); }
  return 0;
}
const markerVersion = (text) => text.match(new RegExp(`${MARK.replace('.', '\\.')}([0-9.]+)`))?.[1] ?? null;

export function targetDir(agent, scope, project, env = process.env) {
  const t = TARGETS[agent];
  if (!t) return null;
  const rel = t[scope];
  if (!rel) return null;
  return scope === 'local' ? path.join(project, rel) : expandHome(rel, env);
}

/** Installs all commands for one agent and scope. Returns per-file actions. */
export function installCommands({ agent, scope, project = process.cwd(), skillDir, dryRun = false, force = false, env = process.env, version = VERSION }) {
  if (NO_COMMANDS[agent]) return { agent, note: NO_COMMANDS[agent], actions: [] };
  const t = TARGETS[agent];
  if (!t) return { agent, note: 'no command format known for this agent; use the skill directly', actions: [] };
  const dir = targetDir(agent, scope, project, env);
  if (!dir) return { agent, note: `no documented ${scope} command folder`, actions: [] };
  const actions = [];
  for (const name of listSources()) {
    const file = path.join(dir, name + t.ext);
    let next = render(readSource(name), t.format, skillDir, version);
    let action;
    if (!fs.existsSync(file)) action = 'create';
    else {
      const cur = fs.readFileSync(file, 'utf8');
      const crlf = cur.includes('\r\n');
      if (crlf) next = next.replace(/\n/g, '\r\n');
      const v = markerVersion(cur);
      if (!v && !force) action = 'skip-foreign';
      else if (v && cmpVersion(v, version) > 0 && !force) action = 'skip-newer';
      else if (cur === next) action = 'same';
      else action = 'update';
    }
    if (['create', 'update'].includes(action) && !dryRun) {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(file, next);
    }
    actions.push({ file, action });
  }
  return { agent, dir, unverified: t.unverified?.includes(scope) || false, actions };
}

export function removeCommands({ agent, scope, project = process.cwd(), dryRun = false, env = process.env }) {
  const t = TARGETS[agent];
  const dir = t && targetDir(agent, scope, project, env);
  const removed = [];
  if (!dir || !fs.existsSync(dir)) return removed;
  for (const name of listSources()) {
    const file = path.join(dir, name + t.ext);
    if (fs.existsSync(file) && markerVersion(fs.readFileSync(file, 'utf8'))) {
      if (!dryRun) fs.rmSync(file);
      removed.push(file);
    }
  }
  if (!dryRun && fs.existsSync(dir) && !fs.readdirSync(dir).length) fs.rmdirSync(dir);
  return removed;
}

// ---------- Claude Code SessionStart hook ----------
export function hookCommand(skillDir) {
  return `node "${skillDir}/scripts/creative-memory.mjs" context`;
}

function backupOnce(file) {
  const bak = `${file}.anti-slop.bak`;
  if (fs.existsSync(file) && !fs.existsSync(bak)) { fs.copyFileSync(file, bak); return bak; }
  return null;
}

function readSettings(file) {
  if (!fs.existsSync(file)) return { data: {}, crlf: false, existed: false };
  const raw = fs.readFileSync(file, 'utf8');
  if (!raw.trim()) return { data: {}, crlf: false, existed: true };
  try { return { data: JSON.parse(raw), crlf: raw.includes('\r\n'), existed: true }; } catch {
    throw new Error(`${file} is not valid JSON; left unchanged. Fix it by hand, then rerun.`);
  }
}
const ours = (h) => typeof h?.command === 'string' && h.command.includes(HOOK_SIGNATURE);

/** Adds (or updates) one SessionStart hook that prints creative memory. No duplicates; backup before the first change. */
export function mergeHook({ settings, command, dryRun = false }) {
  const { data, crlf, existed } = readSettings(settings);
  const before = JSON.stringify(data, null, 2);
  data.hooks ??= {};
  data.hooks.SessionStart ??= [];
  if (!Array.isArray(data.hooks.SessionStart)) throw new Error(`${settings}: hooks.SessionStart is not a list; left unchanged`);
  let found = false;
  for (const entry of data.hooks.SessionStart) {
    for (const h of entry.hooks || []) if (ours(h)) { if (found) h.__drop = true; else { h.command = command; found = true; } }
    if (entry.hooks) entry.hooks = entry.hooks.filter((h) => !h.__drop);
  }
  data.hooks.SessionStart = data.hooks.SessionStart.filter((e) => !e.hooks || e.hooks.length);
  if (!found) data.hooks.SessionStart.push({ matcher: 'startup', hooks: [{ type: 'command', command, timeout: 15 }] });
  const after = JSON.stringify(data, null, 2);
  if (after === before && existed) return { settings, action: 'same', before, after };
  if (!dryRun) {
    fs.mkdirSync(path.dirname(settings), { recursive: true });
    const bak = backupOnce(settings);
    fs.writeFileSync(settings, (crlf ? after.replace(/\n/g, '\r\n') : after) + (crlf ? '\r\n' : '\n'));
    return { settings, action: existed ? 'update' : 'create', backup: bak, before, after };
  }
  return { settings, action: existed ? 'would-update' : 'would-create', before, after };
}

export function removeHook({ settings, dryRun = false }) {
  if (!fs.existsSync(settings)) return { settings, action: 'absent' };
  const { data, crlf } = readSettings(settings);
  const list = data.hooks?.SessionStart;
  if (!Array.isArray(list) || !list.some((e) => (e.hooks || []).some(ours))) return { settings, action: 'none' };
  for (const e of list) if (e.hooks) e.hooks = e.hooks.filter((h) => !ours(h));
  data.hooks.SessionStart = list.filter((e) => !e.hooks || e.hooks.length);
  if (!data.hooks.SessionStart.length) delete data.hooks.SessionStart;
  if (!Object.keys(data.hooks).length) delete data.hooks;
  if (dryRun) return { settings, action: 'would-remove' };
  // The installer created the file if there is no backup of an earlier version: delete it when nothing is left.
  if (!Object.keys(data).length && !fs.existsSync(`${settings}.anti-slop.bak`)) { fs.rmSync(settings); return { settings, action: 'deleted' }; }
  const out = JSON.stringify(data, null, 2);
  fs.writeFileSync(settings, (crlf ? out.replace(/\n/g, '\r\n') : out) + (crlf ? '\r\n' : '\n'));
  return { settings, action: 'removed' };
}

// ---------- CLI ----------
function parse(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const k = a.slice(2);
    if (['agent', 'scope', 'project', 'skill-dir', 'name', 'settings'].includes(k)) o[k] = argv[++i];
    else o[k] = true;
  }
  return o;
}

const LABEL = { create: '✔ created', update: '✔ updated', same: '= up to date', 'skip-foreign': 'skip (not made by anti-slop; --force to replace)', 'skip-newer': 'skip (a newer anti-slop version made it; not downgrading)' };

export function main(argv = process.argv.slice(2)) {
  const o = parse(argv);
  const cmd = o._[0];
  const project = path.resolve(o.project || process.cwd());
  const say = (s) => console.error(s);
  if (cmd === 'targets') {
    for (const [id, t] of Object.entries(TARGETS)) console.log(`${id}\t${t.local || '-'}\t${t.global || '-'}\t${t.format}${t.unverified ? `\tunverified: ${t.unverified.join(',')}` : ''}`);
    for (const [id, n] of Object.entries(NO_COMMANDS)) console.log(`${id}\t-\t-\t${n}`);
    return 0;
  }
  if (cmd === 'render') { process.stdout.write(render(readSource(o.name), TARGETS[o.agent].format, o['skill-dir'] || '<skill>')); return 0; }
  if (cmd === 'commands') {
    if (!o.agent || !o.scope || !o['skill-dir']) { say('commands needs --agent, --scope and --skill-dir'); return 2; }
    const r = installCommands({ agent: o.agent, scope: o.scope, project, skillDir: o['skill-dir'], dryRun: !!o['dry-run'], force: !!o.force });
    if (r.note) { say(`  commands: ${r.note}`); return 0; }
    for (const a of r.actions) say(`  ${o['dry-run'] && ['create', 'update'].includes(a.action) ? `[dry-run] would ${a.action}` : LABEL[a.action]} ${a.file}`);
    if (r.unverified) say(`  note: ${r.dir} is documented by community guides only; check that this agent lists the commands.`);
    return 0;
  }
  if (cmd === 'remove-commands') {
    for (const f of removeCommands({ agent: o.agent, scope: o.scope || 'local', project, dryRun: !!o['dry-run'] })) say(`  ${o['dry-run'] ? '[dry-run] would remove' : '✔ removed'} ${f}`);
    return 0;
  }
  if (cmd === 'hooks' || cmd === 'remove-hooks') {
    const global = !!o.global;
    const settings = o.settings ? path.resolve(o.settings) : global ? path.join(expandHome('~'), '.claude', 'settings.json') : path.join(project, '.claude', 'settings.json');
    // User-level settings change only when the user runs this with --write; the default is a preview.
    const dryRun = !!o['dry-run'] || (global && !o.write);
    if (cmd === 'remove-hooks') { const r = removeHook({ settings, dryRun }); say(`  hook: ${r.action} ${settings}`); return 0; }
    const skillDir = o['skill-dir'] || (global ? path.join(expandHome('~'), '.claude', 'skills', 'anti-slop') : '$CLAUDE_PROJECT_DIR/.claude/skills/anti-slop');
    const r = mergeHook({ settings, command: hookCommand(skillDir), dryRun });
    if (r.action === 'same') say(`  = hook up to date in ${settings}`);
    else if (dryRun) { say(`  [dry-run] would ${r.action.replace('would-', '')} ${settings}:`); say(r.after.split('\n').map((l) => `    ${l}`).join('\n')); if (global) say('  Rerun with --write to apply. A backup is made before the first change.'); }
    else say(`  ✔ hook (SessionStart → creative memory) in ${settings}${r.backup ? ` (backup: ${r.backup})` : ''}`);
    return 0;
  }
  say('usage: adapters.mjs commands|remove-commands|render|hooks|remove-hooks|targets [options] (see the file header)');
  return 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try { process.exitCode = main(); } catch (e) { console.error(`error: ${e.message}`); process.exitCode = 1; }
}
