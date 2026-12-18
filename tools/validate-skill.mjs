#!/usr/bin/env node
// Validates the skill package: Agent Skills frontmatter spec, size budgets (incl. Lite-mode token budget),
// reference structure (TL;DR + contents), relative links, and forbidden strings.
// Usage: node tools/validate-skill.mjs [skills/anti-slop]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.resolve(process.argv[2] || path.join(ROOT, 'skills', 'anti-slop'));
const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);

const ALLOWED_KEYS = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
const LITE_TOKEN_BUDGET = 8000; // SKILL.md + quick-reference.md, estimated at chars / 4
const GLOBAL_RULES_WORDS = 350;
const FORBIDDEN = (process.env.ANTI_SLOP_FORBIDDEN || '').split(',').map((s) => s.trim()).filter(Boolean);

function read(p) { return fs.readFileSync(p, 'utf8'); }
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

// 1. frontmatter
const skillMd = read(path.join(SKILL, 'SKILL.md'));
const fm = skillMd.match(/^---\n([\s\S]*?)\n---\n/);
if (!fm) err('SKILL.md: missing YAML frontmatter');
else {
  const keys = [...fm[1].matchAll(/^([A-Za-z][\w-]*):/gm)].map((m) => m[1]);
  for (const k of keys) if (!ALLOWED_KEYS.has(k)) err(`SKILL.md: top-level key "${k}" is not in the Agent Skills spec (put it under metadata)`);
  // Unquoted values that real YAML parsers reject, although the line regexes below would accept them.
  for (const m of fm[1].matchAll(/^\s*([A-Za-z][\w-]*):[ \t]+(.+?)\s*$/gm)) {
    const [, key, value] = m;
    if (/^["'|>\[{]/.test(value)) continue;
    if (/:(\s|$)|\s#/.test(value) || /^[&*!%@`]/.test(value)) err(`SKILL.md: "${key}" is not valid YAML unquoted (": " or " #" inside); rephrase or quote it`);
  }
  const name = (fm[1].match(/^name:\s*(.+)$/m) || [])[1]?.trim();
  if (!name) err('SKILL.md: name is required');
  else {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) err(`SKILL.md: invalid name "${name}"`);
    if (name !== path.basename(SKILL)) err(`SKILL.md: name "${name}" must equal directory "${path.basename(SKILL)}"`);
  }
  const desc = (fm[1].match(/^description:\s*(.+)$/m) || [])[1]?.trim();
  if (!desc) err('SKILL.md: description is required');
  else if (desc.length > 1024) err(`SKILL.md: description is ${desc.length} chars (max 1024)`);
  else if (!/^Use when/i.test(desc)) warn('SKILL.md: description should start with "Use when…"');
}

// 2. size budgets
const skillLines = skillMd.split('\n').length;
if (skillLines > 500) err(`SKILL.md: ${skillLines} lines (max 500)`);
const quick = path.join(SKILL, 'references', 'quick-reference.md');
if (!fs.existsSync(quick)) err('references/quick-reference.md is required for Lite mode');
else {
  const tokens = Math.round((skillMd.length + read(quick).length) / 4);
  if (tokens > LITE_TOKEN_BUDGET) err(`Lite mode set is ~${tokens} tokens (budget ${LITE_TOKEN_BUDGET})`);
  else console.log(`Lite mode context: ~${tokens} tokens (budget ${LITE_TOKEN_BUDGET})`);
}

// 3. references structure
const refFiles = walk(path.join(SKILL, 'references')).filter((f) => f.endsWith('.md')).map((f) => path.relative(path.join(SKILL, 'references'), f));
for (const f of refFiles) {
  const p = path.join(SKILL, 'references', f);
  const t = read(p);
  const head = t.split('\n').slice(0, 4).join('\n');
  if (!/>\s*\*\*TL;DR\*\*/.test(head)) err(`references/${f}: must start with a "> **TL;DR**" block after the title`);
  const lines = t.split('\n').length;
  if (lines > 120 && !/^## Contents/m.test(t)) err(`references/${f}: ${lines} lines without a "## Contents" section`);
}

// 4. links: every backticked relative path that looks like a skill file must exist
const files = walk(SKILL);
const mdFiles = files.filter((f) => f.endsWith('.md'));
for (const f of mdFiles) {
  const t = read(f);
  for (const m of t.matchAll(/`((?:references|workflows|templates|scripts)\/[\w./-]+?\.(?:md|mjs|json))`/g)) {
    if (!fs.existsSync(path.join(SKILL, m[1]))) err(`${path.relative(SKILL, f)}: broken reference ${m[1]}`);
  }
  for (const m of t.matchAll(/`([a-z0-9-]+\.md)`/g)) {
    const name = m[1];
    if (['DESIGN.md', 'PRODUCT.md', 'AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'README.md'].includes(name)) continue;
    const exists = ['references', 'references/writing', 'references/code', 'workflows', 'workflows/writing', 'workflows/code', 'templates'].some((d) => fs.existsSync(path.join(SKILL, d, name)));
    if (!exists) err(`${path.relative(SKILL, f)}: unknown file ${name}`);
  }
}

// 4b. license: the copy shipped inside the skill must match the repository LICENSE
if (path.resolve(SKILL) === path.join(ROOT, 'skills', 'anti-slop')) {
  const a = path.join(ROOT, 'LICENSE'), b = path.join(SKILL, 'LICENSE');
  if (!fs.existsSync(a)) err('LICENSE is missing at the repository root');
  else if (!fs.existsSync(b)) err('skills/anti-slop/LICENSE is missing (the installer copies only the skill folder)');
  else if (read(a) !== read(b)) err('skills/anti-slop/LICENSE differs from LICENSE');
  const pkg = JSON.parse(read(path.join(ROOT, 'package.json')));
  if (pkg.license !== 'SEE LICENSE IN LICENSE') err(`package.json license is "${pkg.license}", expected "SEE LICENSE IN LICENSE"`);

  // 4c. one version everywhere it is shown: package.json, SKILL.md metadata, README line, README hero images
  const v = pkg.version;
  const skillV = skillMd.match(/^\s+version:\s*"?([0-9][0-9.]*)"?/m)?.[1];
  if (skillV !== v) err(`SKILL.md metadata.version is "${skillV}", package.json has "${v}"`);
  const readme = path.join(ROOT, 'README.md');
  if (fs.existsSync(readme)) {
    const rv = read(readme).match(/Version ([0-9]+\.[0-9]+\.[0-9]+)/)?.[1];
    if (rv !== v) err(`README.md shows version "${rv}", package.json has "${v}"`);
  }
  const ru = path.join(ROOT, 'README.ru.md');
  if (fs.existsSync(ru)) {
    const rv = read(ru).match(/Версия ([0-9]+\.[0-9]+\.[0-9]+)/)?.[1];
    if (rv !== v) err(`README.ru.md shows version "${rv}", package.json has "${v}"`);
  }
  const changelog = path.join(ROOT, 'CHANGELOG.md');
  if (fs.existsSync(changelog)) {
    const cv = read(changelog).match(/^## ([0-9]+\.[0-9]+\.[0-9]+)/m)?.[1];
    if (cv !== v) err(`CHANGELOG.md top entry is "${cv}", package.json has "${v}"`);
  }
  for (const f of ['plugin.json', 'marketplace.json']) {
    const file = path.join(ROOT, '.claude-plugin', f);
    if (!fs.existsSync(file)) continue;
    const versions = [...read(file).matchAll(/"version":\s*"([^"]+)"/g)].map((m) => m[1]);
    for (const pv of versions) if (pv !== v) err(`.claude-plugin/${f} has version "${pv}", package.json has "${v}"`);
    if (!versions.length) err(`.claude-plugin/${f} has no version`);
  }
  // The agent count shown in both READMEs is the number of rows in agents.tsv.
  const agentsFile = path.join(ROOT, 'agents.tsv');
  if (fs.existsSync(agentsFile)) {
    const n = read(agentsFile).split('\n').filter((l) => l.trim() && !l.startsWith('#')).length;
    for (const [f, re] of [['README.md', /(\d+) agents/], ['README.ru.md', /(\d+) агентов/]]) {
      const file = path.join(ROOT, f);
      if (!fs.existsSync(file)) continue;
      for (const m of read(file).matchAll(new RegExp(re.source, 'g'))) if (Number(m[1]) !== n) err(`${f} says ${m[1]} agents, agents.tsv has ${n}`);
    }
  }
  const heroDir = path.join(ROOT, 'assets', 'readme');
  if (fs.existsSync(heroDir)) {
    for (const f of walk(heroDir).filter((p) => p.endsWith('.svg'))) {
      for (const m of read(f).matchAll(/>([0-9]+\.[0-9]+\.[0-9]+) ·/g)) {
        if (m[1] !== v) err(`${path.relative(ROOT, f)} shows version "${m[1]}", package.json has "${v}"`);
      }
    }
  }
}

// 4b2. Visual catalog rules explain themselves: every Reflex or Taste entry in the visual categories says when the
// pattern is legitimate ("OK when") or why it never is ("No exception"), so a ban never replaces a design decision.
const catalog = path.join(SKILL, 'references', 'slop-catalog.md');
if (fs.existsSync(catalog)) {
  const VISUAL = new Set(['COL', 'TYP', 'CMP', 'LAY', 'IMG', 'MOT', 'PAGE']);
  for (const block of read(catalog).split(/\n(?=\*\*[A-Z0-9]+-\d+ · )/).slice(1)) {
    const m = block.match(/^\*\*([A-Z0-9]+)-(\d+) · ([FRT]) · /);
    if (!m || !VISUAL.has(m[1]) || m[3] === 'F') continue;
    const body = block.split('\n\n')[0];
    if (!/OK when|No exception/.test(body)) err(`references/slop-catalog.md: ${m[1]}-${m[2]} needs "OK when: …" or "No exception: …"`);
  }
}

// 4c. stack-specific-tells must carry review dates; warn when older than 12 months
const stacks = path.join(SKILL, 'references', 'stack-specific-tells.md');
if (fs.existsSync(stacks)) {
  const rows = [...read(stacks).matchAll(/^\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|\s*(\d{4}-\d{2})\s*\|$/gm)];
  if (!rows.length) warn('references/stack-specific-tells.md: no "Last reviewed" table found');
  for (const r of rows) {
    const months = (Date.now() - new Date(`${r[3]}-01`).getTime()) / (30.4 * 864e5);
    if (months > 12) warn(`references/stack-specific-tells.md: ${r[1]} last reviewed ${r[3]} (over 12 months ago)`);
  }
}

// 4d. standing rules stay short; every agents.tsv row has all columns
if (path.resolve(SKILL) === path.join(ROOT, 'skills', 'anti-slop')) {
  const rules = path.join(ROOT, 'GLOBAL_RULES.md');
  if (!fs.existsSync(rules)) err('GLOBAL_RULES.md is missing');
  else {
    const words = read(rules).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    if (words > GLOBAL_RULES_WORDS) err(`GLOBAL_RULES.md: ${words} words (budget ${GLOBAL_RULES_WORDS})`);
  }
  for (const line of read(path.join(ROOT, 'agents.tsv')).split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const cols = line.split('\t');
    if (cols.length !== 8 || cols.some((c) => !c)) err(`agents.tsv: row "${cols[0]}" needs 8 non-empty tab-separated columns`);
    else if (!['block', 'manual'].includes(cols[7])) err(`agents.tsv: row "${cols[0]}" has unknown rules integration "${cols[7]}"`);
  }
}

// 5. forbidden strings across the whole repo (set ANTI_SLOP_FORBIDDEN=word1,word2)
if (FORBIDDEN.length) {
  for (const f of walk(ROOT)) {
    if (/\.(png|jpg|webp|gif|ico)$/.test(f)) continue;
    const t = read(f).toLowerCase();
    for (const w of FORBIDDEN) if (t.includes(w.toLowerCase())) err(`${path.relative(ROOT, f)}: contains forbidden string "${w}"`);
  }
}

for (const w of warns) console.log(`warn  ${w}`);
for (const e of errors) console.log(`error ${e}`);
console.log(errors.length ? `✖ ${errors.length} error(s)` : `✔ skill package valid (${files.length} files)`);
process.exitCode = errors.length ? 1 : 0;
