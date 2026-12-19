#!/usr/bin/env node
// anti-slop creative memory: local store for design feedback, project decisions and cross-project patterns.
// No dependencies, no network. Every agent calls the same CLI, so Claude Code, Codex, Antigravity and others
// share one store.
//
// Stores
//   global   $CREATIVE_MEMORY_HOME or ~/.creative-memory/
//            profile.md, preferences.json, observations.jsonl, candidates.md, approved-rules.md, proposals/
//   project  <project>/.creative-memory/  (ignored by Git: the folder carries its own .gitignore)
//            project.json, README.md, context.md, design-decisions.md, feedback.jsonl, retrospective.md
//            The user's remarks are only in feedback.jsonl: read the store with `context`, not file by file.
//
// Commands (add --json for machine output where it makes sense; --project <dir> picks the project)
//   init                                   create both stores
//   record [fields] | --data '{…}' | --stdin   add one feedback record (project store; see schemas/feedback.schema.json)
//   update <id> [--status s] [--fix t] [--verification t] [--desired t] [--cause t]
//   note <context|decisions|retrospective> --text "…"   append a dated entry to a project markdown file
//   context [--niche n] [--page p] [--limit 12]          what to read at the start of a session
//   list [--global] [--scope s] [--type t] [--status s]
//   prefs                                   global preferences and approved rules
//   forget <id>                             delete a record everywhere it is stored
//   candidates [--min-projects 2] [--min-repeats 3]      recurring observations that may deserve a rule
//   propose <key> [--rule "…"] [--affects "ID,ID"] [--side-effects "…"]   write a rule proposal for the user
//   approve <proposal-id> --confirm         record an approved rule (only after the user said yes)
//   export [--out file] | import <file>     move memory between machines
//   doctor [--repair]                       check stores, schemas, secrets and Git ignore; --repair moves unreadable lines to <file>.rejected and removes leftovers
//
// Record fields: --scope component|page|project|niche|global|tool  --type positive|negative|correction|preference|
//   design-decision|tool-problem|workflow-problem|recurring-pattern  --quote "user's words"  --interpretation "…"
//   [--target sel] [--page p] [--niche n] [--tool t] [--cause] [--desired] [--fix] [--verification]
//   [--confidence low|medium|high] [--status open|applied|verified|rejected|superseded] [--tags a,b] [--rule LAY-03]
//   [--evidence a,b] [--related id,id] [--explicit] [--mask] [--source user|agent]
// Rules the CLI enforces:
//   - scope global needs --explicit: the user asked for it in all future projects;
//   - positive feedback names the element it praises (--target), not the whole site;
//   - text that looks like a secret or personal data (keys, tokens, e-mail, phone, card) is refused; --mask redacts it;
//   - approve without --confirm is refused; approve never edits skill files;
//   - the same remark (scope, type, target, page, quote) is stored once;
//   - --source agent marks the agent's own guess: it is kept in the project but never counts toward a candidate;
//   - setting status verified needs --verification (how the result was checked); a fix nobody has looked at is applied;
//   - propose --force lowers the candidate threshold to one record (for testing the flow); approve still needs --confirm.
// Exit: 0 ok, 1 refused or invalid, 2 usage error.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCHEMAS = path.join(HERE, '..', 'schemas');
export const SCOPES = ['component', 'page', 'project', 'niche', 'global', 'tool'];
export const TYPES = ['positive', 'negative', 'correction', 'preference', 'design-decision', 'tool-problem', 'workflow-problem', 'recurring-pattern'];
const GENERIC_TARGETS = /^(site|page|website|all|everything|whole|\*|весь сайт|сайт|страница|всё|все)$/i;

class Refused extends Error { constructor(msg, code = 1) { super(msg); this.code = code; } }

// ---------- paths ----------
export function globalDir(env = process.env) {
  return path.resolve(env.CREATIVE_MEMORY_HOME || path.join(env.HOME || env.USERPROFILE || os.homedir(), '.creative-memory'));
}

/** Project root: explicit, else the nearest folder up with .creative-memory, else the Git root, else cwd. */
export function projectRoot(explicit, cwd = process.cwd()) {
  if (explicit) return path.resolve(explicit);
  for (const marker of ['.creative-memory', '.git']) {
    for (let d = path.resolve(cwd); ; d = path.dirname(d)) {
      const m = path.join(d, marker);
      // The global store is not a project store, even if it sits on the path up.
      const isGlobal = marker === '.creative-memory' && (path.resolve(m) === globalDir() || fs.existsSync(path.join(m, 'observations.jsonl')) || fs.existsSync(path.join(m, 'preferences.json')));
      if (fs.existsSync(m) && !isGlobal) return d;
      if (path.dirname(d) === d) break;
    }
  }
  return path.resolve(cwd);
}

const projectDir = (root) => path.join(root, '.creative-memory');

// ---------- small JSON Schema subset validator ----------
const schemaCache = new Map();
export function loadSchema(name) {
  if (!schemaCache.has(name)) schemaCache.set(name, JSON.parse(fs.readFileSync(path.join(SCHEMAS, `${name}.schema.json`), 'utf8')));
  return schemaCache.get(name);
}

/** Validates type, enum, required, properties, additionalProperties:false, items, pattern, min/maxLength, maxItems. */
export function validateSchema(value, schema, at = '') {
  const errs = [];
  const where = at || 'record';
  if (schema.enum && !schema.enum.includes(value)) errs.push(`${where}: must be one of ${schema.enum.join(', ')}`);
  const t = schema.type;
  const kind = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  if (t && !(t === kind || (t === 'integer' && Number.isInteger(value)))) { errs.push(`${where}: expected ${t}`); return errs; }
  if (kind === 'string') {
    if (schema.minLength != null && value.length < schema.minLength) errs.push(`${where}: too short`);
    if (schema.maxLength != null && value.length > schema.maxLength) errs.push(`${where}: longer than ${schema.maxLength}`);
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) errs.push(`${where}: does not match ${schema.pattern}`);
  }
  if (kind === 'array') {
    if (schema.maxItems != null && value.length > schema.maxItems) errs.push(`${where}: more than ${schema.maxItems} items`);
    if (schema.items) value.forEach((v, i) => errs.push(...validateSchema(v, schema.items, `${where}[${i}]`)));
  }
  if (kind === 'object') {
    for (const k of schema.required || []) if (value[k] === undefined || value[k] === '') errs.push(`${at ? at + '.' : ''}${k}: required`);
    for (const [k, v] of Object.entries(value)) {
      const sub = schema.properties?.[k];
      if (!sub) { if (schema.additionalProperties === false) errs.push(`${at ? at + '.' : ''}${k}: unknown field`); continue; }
      errs.push(...validateSchema(v, sub, at ? `${at}.${k}` : k));
    }
  }
  return errs;
}

// ---------- secrets and personal data ----------
const SECRET_PATTERNS = [
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ['API key', /\b(?:sk|pk|rk)-[A-Za-z0-9_-]{16,}\b/g],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g],
  ['AWS key', /\bAKIA[0-9A-Z]{16}\b/g],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{30,}\b/g],
  ['JWT', /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+/g],
  ['credential', /\b(?:api[_-]?key|access[_-]?token|secret|password|passwd|пароль|токен)\s*[:=]\s*\S{4,}/giu],
  ['e-mail', /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu],
  ['phone', /(?:\+\d[\d\s().-]{8,}\d|\b8[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}\b)/g],
  ['card number', /\b(?:\d[ -]?){13,19}\b/g],
];

const luhn = (digits) => { let s = 0; for (let i = 0; i < digits.length; i++) { let d = +digits[digits.length - 1 - i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; } return s % 10 === 0; };

/** Finds secret-looking or personal data in a string. */
// The store's own record IDs and timestamps are digit runs, not personal data.
const OWN_TOKENS = /\bfb-\d{8}-[0-9a-f]{6}\b|\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\b/g;

export function findSecrets(text) {
  const hits = [];
  const t = String(text).replace(OWN_TOKENS, ' ');
  for (const [kind, re] of SECRET_PATTERNS) {
    for (const m of t.matchAll(re)) {
      if (kind === 'card number' && !luhn(m[0].replace(/\D/g, ''))) continue;
      if (kind === 'e-mail' && /\.(png|jpe?g|webp|avif|svg|gif)$/i.test(m[0])) continue; // retina asset names like hero@2x.png
      hits.push({ kind, match: m[0] });
    }
  }
  return hits;
}

function scrub(record, mask) {
  const found = [];
  const walk = (v) => {
    if (typeof v === 'string') {
      const hits = findSecrets(v);
      if (!hits.length) return v;
      found.push(...hits);
      let out = v;
      for (const h of hits) out = out.split(h.match).join(`[redacted ${h.kind}]`);
      return out;
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  const clean = walk(record);
  if (found.length && !mask) throw new Refused(`refused: looks like ${[...new Set(found.map((f) => f.kind))].join(', ')}. Memory must not hold secrets or personal data. Remove it, or pass --mask to store a redacted copy.`);
  return { record: clean, masked: found.length };
}

// ---------- file helpers ----------
const readJsonl = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim()).map((l, i) => { try { return JSON.parse(l); } catch { return { __bad: i + 1, raw: l }; } }) : []);
function writeAtomic(file, text) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
}
const writeJsonl = (f, rows) => writeAtomic(f, rows.map((r) => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : ''));
// An interrupted append can leave a last line without a newline; start the next record on its own line.
function appendJsonl(f, row) {
  let lead = '';
  if (fs.existsSync(f)) {
    const fd = fs.openSync(f, 'r');
    try { const size = fs.fstatSync(fd).size; if (size) { const b = Buffer.alloc(1); fs.readSync(fd, b, 0, 1, size - 1); if (b[0] !== 10) lead = '\n'; } } finally { fs.closeSync(fd); }
  }
  fs.appendFileSync(f, lead + JSON.stringify(row) + '\n');
}

// One writer at a time per store: a lock file created with O_EXCL. A lock older than 15 s belongs to a dead process.
const LOCK_STALE_MS = 15000;
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
// On Windows a lock file that another process is deleting cannot be created, opened or removed for a moment (EPERM, EACCES, EBUSY).
const busyOnWindows = (e) => process.platform === 'win32' && ['EPERM', 'EACCES', 'EBUSY'].includes(e.code);
function removeLock(lock) {
  for (let i = 0; ; i++) {
    try { fs.rmSync(lock, { force: true }); return; } catch (e) { if (!busyOnWindows(e) || i >= 40) throw e; sleep(25); }
  }
}
function withLock(dir, fn) {
  fs.mkdirSync(dir, { recursive: true });
  const lock = path.join(dir, '.lock');
  const deadline = Date.now() + 10000;
  for (;;) {
    try { fs.closeSync(fs.openSync(lock, 'wx')); break; } catch (e) {
      if (e.code !== 'EEXIST' && !busyOnWindows(e)) throw e;
      let age = null;
      try { age = Date.now() - fs.statSync(lock).mtimeMs; } catch { /* gone or being deleted: try again */ }
      if (age !== null && age > LOCK_STALE_MS) { removeLock(lock); continue; }
      if (Date.now() > deadline) throw new Refused(`memory is locked by another process: ${lock}. If no other agent is writing, delete that file.`);
      sleep(age === null ? 5 : 25);
    }
  }
  try { return fn(); } finally { removeLock(lock); }
}
const readJson = (f, dflt) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : dflt);
const today = () => new Date().toISOString().slice(0, 10);

const GLOBAL_README = `# Creative memory (global)

Local store written by anti-slop \`scripts/creative-memory.mjs\`. Nothing here is sent anywhere.

- \`preferences.json\`: preferences the user asked for in all future projects (explicit only).
- \`observations.jsonl\`: short copies of feedback from projects, used to find recurring patterns. Not rules.
- \`candidates.md\`: recurring observations (2+ projects or 3+ repeats) that may deserve a rule.
- \`proposals/\`: rule proposals waiting for the user's decision.
- \`approved-rules.md\`: rules the user approved. Skill files change only in a separate, user-approved edit.
- \`profile.md\`: notes about how the user works, written by hand or by the agent with the user's agreement.
`;

export function initGlobal(env = process.env) {
  const g = globalDir(env);
  fs.mkdirSync(path.join(g, 'proposals'), { recursive: true });
  const seed = {
    'README.md': GLOBAL_README,
    'profile.md': '# Profile\n\n',
    'preferences.json': JSON.stringify({ version: 1, preferences: [] }, null, 2) + '\n',
    'observations.jsonl': '',
    'candidates.md': '# Candidates\n\nRun `creative-memory.mjs candidates`.\n',
    'approved-rules.md': '# Approved rules\n\n',
  };
  for (const [f, text] of Object.entries(seed)) if (!fs.existsSync(path.join(g, f))) fs.writeFileSync(path.join(g, f), text);
  return g;
}

// An agent that opens the folder instead of running `context` must not conclude the memory is empty:
// the user's remarks live in feedback.jsonl, which the markdown files do not show.
const POINTER = '<!-- Remarks on the design are in feedback.jsonl, not in this file. Read the whole memory with: node <anti-slop skill folder>/scripts/creative-memory.mjs context -->';
const PROJECT_README = `# Creative memory (project)

Local store written by anti-slop \`scripts/creative-memory.mjs\`. Ignored by Git, never sent anywhere.

Read it with \`node <anti-slop skill folder>/scripts/creative-memory.mjs context\`, not file by file:
the markdown files can be empty while \`feedback.jsonl\` holds the user's remarks.

- \`feedback.jsonl\`: the user's remarks on the design, one JSON record per line (see \`schemas/feedback.schema.json\`).
- \`design-decisions.md\`, \`context.md\`, \`retrospective.md\`: dated notes added with \`note decisions|context|retrospective\`.
- \`project.json\`: the project ID.
`;
const PLACEHOLDERS = /^Brand, audience, constraints, materials\.$/gm; // the context.md seed in 3.3.0–3.4.0

export function initProject(root, id = null) {
  const d = projectDir(root);
  fs.mkdirSync(d, { recursive: true });
  const meta = path.join(d, 'project.json');
  if (!fs.existsSync(meta)) fs.writeFileSync(meta, JSON.stringify({ id: id || slug(path.basename(root)) || 'project', created: new Date().toISOString() }, null, 2) + '\n');
  const seed = {
    '.gitignore': '# Project creative memory is local: never commit it.\n*\n',
    'README.md': PROJECT_README,
    'context.md': `# Context\n\n${POINTER}\n<!-- Brand, audience, constraints, materials. -->\n`,
    'design-decisions.md': `# Design decisions\n\n${POINTER}\n`,
    'feedback.jsonl': '',
    'retrospective.md': `# Retrospective\n\n${POINTER}\n`,
  };
  for (const [f, text] of Object.entries(seed)) if (!fs.existsSync(path.join(d, f))) fs.writeFileSync(path.join(d, f), text);
  // Also list it in the project's .gitignore when the project uses Git.
  const gi = path.join(root, '.gitignore');
  if (fs.existsSync(path.join(root, '.git')) || fs.existsSync(gi)) {
    const cur = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : '';
    if (!/^\/?\.creative-memory\/?\s*$/m.test(cur)) fs.appendFileSync(gi, `${cur && !cur.endsWith('\n') ? '\n' : ''}.creative-memory/\n`);
  }
  return d;
}

const slug = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const projectId = (root) => readJson(path.join(projectDir(root), 'project.json'), null)?.id || slug(path.basename(root));
const newId = () => `fb-${today().replace(/-/g, '')}-${crypto.randomBytes(4).toString('hex').slice(0, 6)}`;

// ---------- record ----------
export function buildRecord(input, { root }) {
  const r = { ...input };
  r.id ||= newId();
  r.ts ||= new Date().toISOString();
  r.project ||= projectId(root);
  r.confidence ||= 'medium';
  r.status ||= 'open';
  if (r.explicit === false) delete r.explicit;
  for (const k of Object.keys(r)) if (r[k] === undefined || r[k] === null || (Array.isArray(r[k]) && !r[k].length)) delete r[k];
  return r;
}

/** Rules beyond the schema. Returns a list of problems. */
export function policy(r) {
  const errs = [];
  if (r.scope === 'global' && !r.explicit) errs.push('scope global needs --explicit: only when the user asked for this in all future projects. Use scope project (or niche) otherwise.');
  if (r.scope === 'niche' && !r.niche) errs.push('scope niche needs --niche');
  if (r.scope === 'tool' && !r.tool) errs.push('scope tool needs --tool (the tool the remark is about, e.g. anti-slop)');
  if ((r.scope === 'component' || r.scope === 'page') && !r.target && !r.page) errs.push(`scope ${r.scope} needs --target or --page`);
  if (r.type === 'positive' && (!r.target || GENERIC_TARGETS.test(r.target.trim()))) errs.push('positive feedback must name the element it praises (--target "hero photo crop"), not the whole site: praise of a site is not a preference for each part of it');
  return errs;
}

/** Setting verified needs the check that proves it. Applies only when the status is being set, so older records stay readable. */
export function verifiedNeedsCheck(r, newStatus) {
  if (newStatus !== 'verified' || r.verification?.trim()) return [];
  return ['status verified needs --verification: how the result was checked the way the remark is about (render, screenshot, the scanner rule). A diff shows the code changed, not how it looks: without such a check use --status applied.'];
}

const norm = (t) => String(t ?? '').toLowerCase().replace(/\s+/gu, ' ').trim();
const sameRemark = (a, b) => a.scope === b.scope && a.type === b.type && norm(a.target) === norm(b.target) && norm(a.page) === norm(b.page) && norm(a.quote) === norm(b.quote) && !['rejected', 'superseded'].includes(a.status);

export function record(input, { root, env = process.env, mask = false }) {
  const r0 = buildRecord(input, { root });
  const problems = [...validateSchema(r0, loadSchema('feedback')), ...policy(r0), ...verifiedNeedsCheck(r0, r0.status)];
  if (problems.length) throw new Refused(`invalid record:\n- ${problems.join('\n- ')}`);
  const { record: r, masked } = scrub(r0, mask);
  initProject(root);
  // The global store is optional for a project remark: if it cannot be created or written, the project record is still saved.
  let g = null, globalError = null;
  try { g = initGlobal(env); fs.accessSync(g, fs.constants.W_OK); } catch (e) { globalError = e.code || e.message; g = null; }
  if (!g && r.scope === 'global') throw new Refused(`the global store is not writable (${globalError}), so a global preference cannot be saved. Use scope project, or fix ${globalDir(env)}.`);
  const locked = (fn) => withLock(projectDir(root), () => (g ? withLock(g, fn) : fn()));
  return locked(() => {
    const ff = path.join(projectDir(root), 'feedback.jsonl');
    const dup = readJsonl(ff).find((x) => !x.__bad && sameRemark(x, r));
    if (dup) return { record: dup, observed: false, masked: 0, duplicate: true };
    appendJsonl(ff, r);
    let observed = false;
    if (g && (['niche', 'global', 'tool'].includes(r.scope) || r.tags?.length || r.rule)) {
      const obs = Object.fromEntries(['id', 'ts', 'project', 'scope', 'type', 'interpretation', 'desired', 'niche', 'tool', 'tags', 'rule', 'explicit', 'source'].filter((k) => r[k] !== undefined).map((k) => [k, r[k]]));
      appendJsonl(path.join(g, 'observations.jsonl'), obs);
      observed = true;
    }
    if (g && r.scope === 'global' && r.explicit) {
      const pf = path.join(g, 'preferences.json');
      const prefs = readJson(pf, { version: 1, preferences: [] });
      prefs.preferences.push({ id: r.id, text: r.desired || r.interpretation, quote: r.quote, project: r.project, ts: r.ts });
      writeAtomic(pf, JSON.stringify(prefs, null, 2) + '\n');
    }
    return { record: r, observed, masked, ...(globalError ? { globalUnavailable: globalError } : {}) };
  });
}

export function update(id, changes, { root, mask = false }) {
  return withLock(projectDir(root), () => updateLocked(id, changes, { root, mask }));
}
function updateLocked(id, changes, { root, mask }) {
  const f = path.join(projectDir(root), 'feedback.jsonl');
  const rows = readJsonl(f);
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0) throw new Refused(`no record ${id} in ${f}`);
  const next = { ...rows[i], ...Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined)) };
  const problems = [...validateSchema(next, loadSchema('feedback')), ...policy(next), ...verifiedNeedsCheck(next, changes.status)];
  if (problems.length) throw new Refused(`invalid update:\n- ${problems.join('\n- ')}`);
  rows[i] = scrub(next, mask).record;
  writeJsonl(f, rows);
  return rows[i];
}

const NOTE_FILES = { context: 'context.md', decisions: 'design-decisions.md', retrospective: 'retrospective.md' };
export function note(kind, text, { root, mask = false }) {
  if (!NOTE_FILES[kind]) throw new Refused(`note: kind must be one of ${Object.keys(NOTE_FILES).join(', ')}`, 2);
  if (!text?.trim()) throw new Refused('note: --text is required', 2);
  const clean = scrub({ text }, mask).record.text;
  initProject(root);
  const f = path.join(projectDir(root), NOTE_FILES[kind]);
  fs.appendFileSync(f, `\n## ${today()}\n${clean.trim()}\n`);
  return f;
}

// ---------- reading ----------
export function context({ root, env = process.env, niche = null, page = null, limit = 12 }) {
  const g = globalDir(env);
  const prefs = readJson(path.join(g, 'preferences.json'), { preferences: [] }).preferences;
  const approved = fs.existsSync(path.join(g, 'approved-rules.md')) ? fs.readFileSync(path.join(g, 'approved-rules.md'), 'utf8') : '';
  const rules = approved.split(/^## /m).slice(1).map((block) => {
    const [title, ...rest] = block.split('\n');
    return { title: title.trim(), text: rest.filter((l) => !/^<!--.*-->$/.test(l)).join('\n').trim() };
  });
  const obs = readJsonl(path.join(g, 'observations.jsonl')).filter((o) => !o.__bad);
  const pid = projectId(root);
  const nicheObs = niche ? obs.filter((o) => o.niche === niche && o.project !== pid).slice(-limit) : [];
  const toolObs = obs.filter((o) => o.scope === 'tool').slice(-limit);
  const pd = projectDir(root);
  const feedback = readJsonl(path.join(pd, 'feedback.jsonl')).filter((r) => !r.__bad && !['rejected', 'superseded'].includes(r.status));
  const relevant = feedback.filter((r) => !page || !r.page || r.page === page);
  const order = { open: 0, applied: 1, verified: 2 };
  relevant.sort((a, b) => (order[a.status] - order[b.status]) || b.ts.localeCompare(a.ts));
  const md = (f) => (fs.existsSync(path.join(pd, f)) ? fs.readFileSync(path.join(pd, f), 'utf8').replace(/^# .*\n+/, '').replace(/<!--[\s\S]*?-->/g, '').replace(PLACEHOLDERS, '').trim() : '');
  return { project: pid, projectStore: fs.existsSync(pd) ? pd : null, preferences: prefs, approvedRules: rules, niche, nicheObservations: nicheObs, toolNotes: toolObs, decisions: md('design-decisions.md'), context: md('context.md'), feedback: relevant.slice(0, limit), feedbackTotal: relevant.length };
}

function contextText(c) {
  const out = [`# Creative memory: ${c.project}`];
  if (!c.projectStore) out.push('No project memory yet. It is created on the first `record` or `init`.');
  const line = (r) => `- [${r.type}${r.scope ? `/${r.scope}` : ''}${r.target ? ` ${r.target}` : ''}] ${r.interpretation}${r.desired ? ` → ${r.desired}` : ''}${r.fix ? `; fix: ${r.fix}` : ''}${r.status ? ` (${r.status}, ${r.id})` : ''}`;
  if (c.preferences.length) out.push('', '## Global preferences (the user asked for these everywhere)', ...c.preferences.map((p) => `- ${p.text}`));
  if (c.approvedRules.length) out.push('', '## Approved rules', ...c.approvedRules.map((r) => `- ${r.title}: ${r.text.split('\n')[0]}`));
  if (c.context) out.push('', '## Project context', c.context);
  if (c.decisions) out.push('', '## Design decisions', c.decisions);
  if (c.feedback.length) out.push('', `## Project feedback (${c.feedback.length} of ${c.feedbackTotal}, open first)`, ...c.feedback.map(line));
  if (c.nicheObservations.length) out.push('', `## Niche ${c.niche}: notes from other projects (observations, not rules)`, ...c.nicheObservations.map((o) => `- [${o.type}] ${o.interpretation} (${o.project})`));
  if (c.toolNotes.length) out.push('', '## Known tool problems', ...c.toolNotes.map((o) => `- ${o.tool}: ${o.interpretation}`));
  if (out.length === 1 || (out.length === 2 && !c.projectStore)) out.push('', 'Nothing recorded yet.');
  return out.join('\n');
}

export function list({ root, env = process.env, global = false, scope, type, status }) {
  const rows = global ? readJsonl(path.join(globalDir(env), 'observations.jsonl')) : readJsonl(path.join(projectDir(root), 'feedback.jsonl'));
  return rows.filter((r) => !r.__bad && (!scope || r.scope === scope) && (!type || r.type === type) && (!status || r.status === status));
}

export function forget(id, { root, env = process.env }) {
  const g = globalDir(env);
  fs.mkdirSync(projectDir(root), { recursive: true });
  let globalOk = true;
  try { fs.mkdirSync(g, { recursive: true }); } catch { globalOk = false; }
  return withLock(projectDir(root), () => (globalOk ? withLock(g, () => forgetLocked(id, { root, g })) : forgetLocked(id, { root, g })));
}
function forgetLocked(id, { root, g }) {
  const removed = [];
  for (const f of [path.join(projectDir(root), 'feedback.jsonl'), path.join(g, 'observations.jsonl')]) {
    const rows = readJsonl(f);
    const keep = rows.filter((r) => r.id !== id);
    if (keep.length !== rows.length) { writeJsonl(f, keep); removed.push(f); }
  }
  const pf = path.join(g, 'preferences.json');
  const prefs = readJson(pf, null);
  if (prefs && prefs.preferences.some((p) => p.id === id)) {
    prefs.preferences = prefs.preferences.filter((p) => p.id !== id);
    writeAtomic(pf, JSON.stringify(prefs, null, 2) + '\n');
    removed.push(pf);
  }
  if (!removed.length) throw new Refused(`no record ${id} in this project or the global store`);
  return removed;
}

// ---------- learning ----------
/** Groups observations by rule ID and tag. A group becomes a candidate at minProjects projects or minRepeats records. */
export function candidates({ env = process.env, minProjects = 2, minRepeats = 3, write = true } = {}) {
  const g = globalDir(env);
  const obs = readJsonl(path.join(g, 'observations.jsonl')).filter((o) => !o.__bad && o.source !== 'agent'); // an agent's own guess is not evidence of what the user wants
  const groups = new Map();
  for (const o of obs) {
    const keys = [...(o.rule ? [`rule:${o.rule}`] : []), ...(o.tags || []).map((t) => `tag:${t}`)];
    for (const k of keys) { if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); }
  }
  const approved = fs.existsSync(path.join(g, 'approved-rules.md')) ? fs.readFileSync(path.join(g, 'approved-rules.md'), 'utf8') : '';
  const out = [];
  for (const [key, items] of groups) {
    const projects = [...new Set(items.map((o) => o.project))];
    if (projects.length < minProjects && items.length < minRepeats) continue;
    const proposal = path.join(g, 'proposals', `${proposalId(key)}.md`);
    out.push({ key, count: items.length, projects, types: [...new Set(items.map((o) => o.type))], ids: items.map((o) => o.id), examples: items.slice(-3).map((o) => o.interpretation), status: approved.includes(`key: ${key} `) ? 'approved' : fs.existsSync(proposal) ? 'proposed' : 'new' });
  }
  out.sort((a, b) => b.projects.length - a.projects.length || b.count - a.count);
  if (write) {
    initGlobal(env);
    const lines = ['# Candidates', '', `Updated ${today()}. A candidate is a pattern, not a rule: it becomes a rule only through propose → user's yes → approve --confirm.`, ''];
    for (const c of out) lines.push(`## ${c.key} (${c.status})`, `${c.count} observations in ${c.projects.length} projects: ${c.projects.join(', ')}. Types: ${c.types.join(', ')}.`, ...c.examples.map((e) => `- ${e}`), '');
    if (!out.length) lines.push('None yet.');
    writeAtomic(path.join(g, 'candidates.md'), lines.join('\n') + '\n');
  }
  return out;
}

const proposalId = (key) => `pr-${slug(key.replace(':', '-'))}`;

export function propose(key, { env = process.env, rule = null, affects = [], sideEffects = null, force = false } = {}) {
  const all = candidates({ env, write: false, minProjects: force ? 1 : 2, minRepeats: force ? 1 : 3 });
  const c = all.find((x) => x.key === key);
  if (!c) throw new Refused(`${key} is not a candidate (needs 2+ projects or 3+ repeats). One case does not make a rule.`);
  const g = initGlobal(env);
  const id = proposalId(key);
  const f = path.join(g, 'proposals', `${id}.md`);
  const obs = readJsonl(path.join(g, 'observations.jsonl')).filter((o) => c.ids.includes(o.id));
  const text = `# Proposal ${id}
Status: proposed
Key: ${key}
Created: ${today()}

## Problem
${c.examples[c.examples.length - 1]}

## Evidence
${c.count} observations in ${c.projects.length} projects (${c.projects.join(', ')}):
${obs.map((o) => `- ${o.id} · ${o.project} · ${o.type}${o.niche ? ` · ${o.niche}` : ''}: ${o.interpretation}${o.desired ? ` → ${o.desired}` : ''}`).join('\n')}

## Proposed rule
${rule || 'TODO: one rule in the skill\'s format (what to do, when it applies, the legitimate exception).'}

## Rules it changes
${affects.length ? affects.map((a) => `- ${a}`).join('\n') : 'TODO: catalog IDs or reference sections this touches, or "new rule".'}

## Side effects
${sideEffects || 'TODO: where the rule could be wrong (niches, modes, brands that need the opposite).'}

## Eval scenario (draft)
Prompt: a brief where the problem showed up (${c.projects.join(', ')}), without naming the answer.
Pass when: the output avoids the problem without a reminder; fail when it repeats it.
`;
  fs.writeFileSync(f, text);
  return { id, file: f };
}

export function approve(id, { env = process.env, confirm = false } = {}) {
  if (!confirm) throw new Refused('approve needs the user\'s explicit yes. Show the proposal (problem, evidence, rule, changed rules, side effects, test), then rerun with --confirm.');
  const g = globalDir(env);
  const f = path.join(g, 'proposals', `${id}.md`);
  if (!fs.existsSync(f)) throw new Refused(`no proposal ${id} in ${path.dirname(f)}`);
  const text = fs.readFileSync(f, 'utf8');
  if (/^Status: approved/m.test(text)) throw new Refused(`${id} is already approved`);
  const rule = text.match(/## Proposed rule\n([\s\S]*?)\n## /)?.[1].trim();
  if (!rule || rule.startsWith('TODO')) throw new Refused(`${id}: write the proposed rule first (section "Proposed rule")`);
  const key = text.match(/^Key: (.+)$/m)?.[1].trim();
  initGlobal(env);
  fs.appendFileSync(path.join(g, 'approved-rules.md'), `## ${key}\n<!-- id: ${id}, key: ${key} , approved: ${today()} -->\n${rule}\n\n`);
  writeAtomic(f, text.replace(/^Status: proposed/m, `Status: approved ${today()}`));
  return { id, key, rule };
}

// ---------- export, import, doctor ----------
export function exportMemory({ root = null, env = process.env } = {}) {
  const g = globalDir(env);
  const rd = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
  const bundle = { format: 'creative-memory-export', version: 1, exportedAt: new Date().toISOString(), global: { preferences: readJson(path.join(g, 'preferences.json'), { version: 1, preferences: [] }), observations: readJsonl(path.join(g, 'observations.jsonl')).filter((o) => !o.__bad), approvedRules: rd(path.join(g, 'approved-rules.md')), profile: rd(path.join(g, 'profile.md')) } };
  if (root && fs.existsSync(projectDir(root))) {
    const pd = projectDir(root);
    bundle.project = { id: projectId(root), feedback: readJsonl(path.join(pd, 'feedback.jsonl')).filter((r) => !r.__bad), context: rd(path.join(pd, 'context.md')), decisions: rd(path.join(pd, 'design-decisions.md')), retrospective: rd(path.join(pd, 'retrospective.md')) };
  }
  return bundle;
}

export function importMemory(bundle, { root = null, env = process.env } = {}) {
  if (bundle?.format !== 'creative-memory-export') throw new Refused('not a creative-memory export file');
  const g = initGlobal(env);
  const added = { observations: 0, preferences: 0, feedback: 0, skipped: [] };
  const obsFile = path.join(g, 'observations.jsonl');
  const have = new Set(readJsonl(obsFile).map((o) => o.id));
  for (const o of bundle.global?.observations || []) {
    const errs = validateSchema(o, loadSchema('observation'));
    if (errs.length || findSecrets(JSON.stringify(o)).length) { added.skipped.push(o.id || '?'); continue; }
    if (!have.has(o.id)) { appendJsonl(obsFile, o); added.observations++; }
  }
  const pf = path.join(g, 'preferences.json');
  const prefs = readJson(pf, { version: 1, preferences: [] });
  for (const p of bundle.global?.preferences?.preferences || []) {
    if (findSecrets(JSON.stringify(p)).length) { added.skipped.push(p.id || '?'); continue; }
    if (!prefs.preferences.some((x) => x.id === p.id)) { prefs.preferences.push(p); added.preferences++; }
  }
  writeAtomic(pf, JSON.stringify(prefs, null, 2) + '\n');
  if (root && bundle.project) {
    initProject(root);
    const ff = path.join(projectDir(root), 'feedback.jsonl');
    const ids = new Set(readJsonl(ff).map((r) => r.id));
    for (const r of bundle.project.feedback || []) {
      const errs = [...validateSchema(r, loadSchema('feedback')), ...policy(r)];
      if (errs.length || findSecrets(JSON.stringify(r)).length) { added.skipped.push(r.id || '?'); continue; }
      if (!ids.has(r.id)) { appendJsonl(ff, r); added.feedback++; }
    }
  }
  return added;
}

export function doctor({ root = null, env = process.env, repair = false } = {}) {
  const problems = [];
  const notes = [];
  const g = globalDir(env);
  const leftovers = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.tmp$/.test(f) || (f === '.lock' && Date.now() - fs.statSync(path.join(dir, f)).mtimeMs > LOCK_STALE_MS)).map((f) => path.join(dir, f)) : []);
  const sweep = (dir) => {
    for (const f of leftovers(dir)) {
      if (repair) { fs.rmSync(f, { force: true }); notes.push(`removed leftover ${f}`); } else problems.push(`${f}: leftover from an interrupted write (doctor --repair removes it)`);
    }
  };
  if (!fs.existsSync(g)) notes.push(`global store not created yet: ${g} (run init)`);
  else {
    try { fs.accessSync(g, fs.constants.W_OK); } catch { problems.push(`global store is not writable: ${g}`); }
    const check = (file, schema) => {
      const rows = readJsonl(file);
      rows.forEach((r, i) => {
        if (r.__bad) return problems.push(`${file}:${r.__bad}: not valid JSON${repair ? ' (moved to .rejected)' : ''}`);
        const errs = validateSchema(r, loadSchema(schema));
        if (errs.length) problems.push(`${file}:${i + 1}: ${errs.join('; ')}`);
        if (findSecrets(JSON.stringify(r)).length) problems.push(`${file}:${i + 1}: looks like a secret or personal data (forget ${r.id})`);
      });
      const ids = rows.filter((r) => !r.__bad).map((r) => r.id);
      for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) problems.push(`${file}: duplicate id ${id}`);
      if (repair && rows.some((r) => r.__bad)) {
        fs.appendFileSync(`${file}.rejected`, rows.filter((r) => r.__bad).map((r) => r.raw).join('\n') + '\n');
        writeJsonl(file, rows.filter((r) => !r.__bad));
      }
    };
    check(path.join(g, 'observations.jsonl'), 'observation');
    try { readJson(path.join(g, 'preferences.json'), null); } catch { problems.push(`${path.join(g, 'preferences.json')}: not valid JSON`); }
    sweep(g);
    notes.push(`global store: ${g}`);
    if (root && fs.existsSync(projectDir(root))) {
      const pd = projectDir(root);
      check(path.join(pd, 'feedback.jsonl'), 'feedback');
      if (!fs.existsSync(path.join(pd, '.gitignore'))) problems.push(`${pd}/.gitignore is missing: project memory could be committed`);
      sweep(pd);
      notes.push(`project store: ${pd}`);
    }
  }
  return { ok: !problems.length, problems, notes };
}

// ---------- CLI ----------
const VALUE_FLAGS = new Set(['project', 'project-id', 'scope', 'type', 'target', 'page', 'niche', 'tool', 'quote', 'interpretation', 'cause', 'desired', 'fix', 'verification', 'confidence', 'status', 'tags', 'rule', 'evidence', 'related', 'data', 'text', 'limit', 'min-projects', 'min-repeats', 'affects', 'side-effects', 'out', 'source']);
export function parseArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const k = a.slice(2);
    if (k === 'json') { o.jsonOut = true; continue; }
    if (VALUE_FLAGS.has(k)) { if (argv[i + 1] === undefined) throw new Refused(`--${k} needs a value`, 2); o[k] = argv[++i]; }
    else o[k] = true;
  }
  return o;
}

const csv = (s) => (s ? String(s).split(',').map((x) => x.trim()).filter(Boolean) : undefined);
function recordInput(o) {
  if (o.stdin) return JSON.parse(fs.readFileSync(0, 'utf8'));
  if (o.data) return JSON.parse(o.data);
  return { scope: o.scope, type: o.type, target: o.target, page: o.page, niche: o.niche, tool: o.tool, quote: o.quote, interpretation: o.interpretation, cause: o.cause, desired: o.desired, fix: o.fix, verification: o.verification, confidence: o.confidence, status: o.status, tags: csv(o.tags), rule: o.rule, evidence: csv(o.evidence), related: csv(o.related), explicit: o.explicit ? true : undefined, source: o.source };
}

export function main(argv = process.argv.slice(2), env = process.env) {
  const o = parseArgs(argv);
  const [cmd, arg] = o._;
  const root = projectRoot(o.project);
  const print = (x) => console.log(typeof x === 'string' ? x : JSON.stringify(x, null, 2));
  switch (cmd) {
    case 'init': {
      const g = initGlobal(env);
      const p = initProject(root, o['project-id'] || null);
      print(o.jsonOut ? { global: g, project: p } : `global: ${g}\nproject: ${p} (ignored by Git)`);
      return 0;
    }
    case 'record': {
      const r = record(recordInput(o), { root, env, mask: !!o.mask });
      print(o.jsonOut ? r : r.duplicate ? `already recorded as ${r.record.id}; nothing added` : `recorded ${r.record.id} (${r.record.type}/${r.record.scope}) in ${projectDir(root)}${r.observed ? '; copied to global observations' : ''}${r.globalUnavailable ? `; WARNING: global store unavailable (${r.globalUnavailable}), the remark exists only in this project` : ''}${r.masked ? `; ${r.masked} value(s) redacted` : ''}${r.record.scope === 'global' ? '; added to global preferences' : ''}`);
      return 0;
    }
    case 'update': {
      if (!arg) throw new Refused('update <id>', 2);
      const r = update(arg, { status: o.status, fix: o.fix, verification: o.verification, desired: o.desired, cause: o.cause, confidence: o.confidence }, { root, mask: !!o.mask });
      print(o.jsonOut ? r : `updated ${r.id}: ${r.status}`);
      return 0;
    }
    case 'note': print(`appended to ${note(arg, o.text, { root, mask: !!o.mask })}`); return 0;
    case 'context': {
      const c = context({ root, env, niche: o.niche || null, page: o.page || null, limit: Number(o.limit || 12) });
      print(o.jsonOut ? c : contextText(c));
      return 0;
    }
    case 'list': {
      const rows = list({ root, env, global: !!o.global, scope: o.scope, type: o.type, status: o.status });
      print(o.jsonOut ? rows : rows.map((r) => `${r.id}  ${r.type}/${r.scope}${r.status ? `  ${r.status}` : ''}${r.project && o.global ? `  ${r.project}` : ''}  ${r.interpretation}`).join('\n') || 'nothing recorded');
      return 0;
    }
    case 'prefs': {
      const c = context({ root, env });
      print(o.jsonOut ? { preferences: c.preferences, approvedRules: c.approvedRules } : [`Global preferences (${c.preferences.length})`, ...c.preferences.map((p) => `- ${p.text}  (${p.id})`), '', `Approved rules (${c.approvedRules.length})`, ...c.approvedRules.map((r) => `- ${r.title}: ${r.text}`)].join('\n'));
      return 0;
    }
    case 'forget': {
      if (!arg) throw new Refused('forget <id>', 2);
      print(`removed ${arg} from:\n${forget(arg, { root, env }).join('\n')}`);
      return 0;
    }
    case 'candidates': {
      const c = candidates({ env, minProjects: Number(o['min-projects'] || 2), minRepeats: Number(o['min-repeats'] || 3) });
      print(o.jsonOut ? c : c.map((x) => `${x.key}  ${x.status}  ${x.count} obs / ${x.projects.length} projects  e.g. ${x.examples[x.examples.length - 1]}`).join('\n') || 'no candidates: nothing repeats across 2 projects or 3 times yet');
      return 0;
    }
    case 'propose': {
      if (!arg) throw new Refused('propose <key> (from candidates, e.g. tag:thin-hero-type)', 2);
      const r = propose(arg, { env, rule: o.rule && o.rule !== true ? o.rule : null, affects: csv(o.affects) || [], sideEffects: o['side-effects'] || null, force: !!o.force });
      print(o.jsonOut ? r : `proposal ${r.id}: ${r.file}\nShow it to the user. Nothing changes until they say yes and you run approve ${r.id} --confirm.`);
      return 0;
    }
    case 'approve': {
      if (!arg) throw new Refused('approve <proposal-id> --confirm', 2);
      const r = approve(arg, { env, confirm: !!o.confirm });
      print(o.jsonOut ? r : `approved ${r.id} → approved-rules.md\nSkill instructions were not changed. Editing skill rules is a separate change the user approves.`);
      return 0;
    }
    case 'export': {
      const b = exportMemory({ root: fs.existsSync(projectDir(root)) ? root : null, env });
      if (o.out) { fs.writeFileSync(o.out, JSON.stringify(b, null, 2) + '\n'); console.error(`wrote ${o.out}. It holds your memory: keep it local.`); }
      else print(b);
      return 0;
    }
    case 'import': {
      if (!arg) throw new Refused('import <file>', 2);
      const r = importMemory(JSON.parse(fs.readFileSync(arg, 'utf8')), { root: o.project || fs.existsSync(projectDir(root)) ? root : null, env });
      print(o.jsonOut ? r : `imported ${r.observations} observations, ${r.preferences} preferences, ${r.feedback} project records${r.skipped.length ? `; skipped invalid or sensitive: ${r.skipped.join(', ')}` : ''}`);
      return 0;
    }
    case 'doctor': {
      const r = doctor({ root, env, repair: !!o.repair });
      print(o.jsonOut ? r : [...r.notes, ...r.problems.map((p) => `PROBLEM: ${p}`), r.ok ? 'ok' : `${r.problems.length} problem(s)`].join('\n'));
      return r.ok ? 0 : 1;
    }
    default:
      console.log('Usage: creative-memory.mjs <init|record|update|note|context|list|prefs|forget|candidates|propose|approve|export|import|doctor> [options]\nSee the header of this file for options.');
      return cmd ? 2 : 0;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try { process.exitCode = main(); } catch (e) {
    console.error(e instanceof Refused ? e.message : e.stack || e.message);
    process.exitCode = e instanceof Refused ? e.code : 1;
  }
}
