#!/usr/bin/env node
// Runs one brief through an agent in several skill setups and builds a blind comparison board.
//
//   node tools/eval-run.mjs --brief skills/anti-slop/evals/briefs/barbershop.md \
//        --variant none --variant base=git:main --variant new=skills/anti-slop \
//        [--variant combo=skills/anti-slop+/path/to/another/skill] [--agent claude|codex|gemini] [--agent-cmd "…"]
//        [--runs 1] [--out dist/evals] [--seed 42] [--timeout 900] [--dry-run]
//
// Variant: name=none | name=PATH[+PATH…] | name=git:REF (this repository's skills/anti-slop at REF).
// Each run gets a fresh temporary project with the variant's skills in .claude/skills/ and .agents/skills/,
// the agent builds index.html from the brief, then the page is checked with scripts/render-check.mjs and
// scripts/slop-scan.mjs, and variants are compared pairwise with scripts/concept-compare.mjs.
// Output (<out>/<brief>-<timestamp>/):
//   board.html      shuffled, anonymous variants (V1, V2, …) for blind grading, with a grading form
//   key.json        which label is which variant: open only after grading
//   runs/<variant>/<n>/  index.html, agent transcript, checks
//   results.json    automatic checks per run (not a quality score)
// Agents: claude (`claude -p`, tested by hand), codex (`codex exec`) and gemini (`gemini -p`) presets are
// untested here; --agent-cmd "cmd {prompt}" runs anything that writes index.html in the current folder.
// The agent works only inside the temporary project. Nothing is sent anywhere except by the agent itself.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = path.join(ROOT, 'skills', 'anti-slop', 'scripts');

export const PRESETS = {
  claude: ['claude', '-p', '{prompt}', '--permission-mode', 'acceptEdits', '--allowedTools', 'Read,Write,Edit,Glob,Grep,Bash(node:*)', '--output-format', 'json'],
  codex: ['codex', 'exec', '--full-auto', '{prompt}'],
  gemini: ['gemini', '-p', '{prompt}', '--yolo'],
};

const PROMPT_TAIL = '\n\nWork only in the current folder. When done, index.html must exist here. Do not ask questions; state assumptions in a short note at the end.';

/** Parses "name=spec" into { name, kind, paths, ref }. */
export function parseVariant(s) {
  const [name, spec = name] = s.includes('=') ? s.split(/=(.*)/s) : [s, s];
  if (!/^[\w-]+$/.test(name)) throw new Error(`variant name must be letters, digits, - or _: ${name}`);
  if (spec === 'none') return { name, kind: 'none', paths: [] };
  if (spec.startsWith('git:')) return { name, kind: 'git', ref: spec.slice(4), paths: [] };
  return { name, kind: 'paths', paths: spec.split('+').map((p) => path.resolve(p)) };
}

/** Deterministic shuffle (mulberry32) so a seed reproduces the same blind order. */
export function shuffle(items, seed) {
  let a = seed >>> 0;
  const rnd = () => { a += 0x6d2b79f5; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

function skillName(dir) {
  const md = path.join(dir, 'SKILL.md');
  if (!fs.existsSync(md)) throw new Error(`no SKILL.md in ${dir}`);
  return fs.readFileSync(md, 'utf8').match(/^name:\s*(.+)$/m)?.[1].trim() || path.basename(dir);
}

/** Copies the variant's skills into a fresh project folder. */
export function prepareProject(variant, dir) {
  fs.mkdirSync(dir, { recursive: true });
  const installed = [];
  const put = (src, name) => {
    for (const base of ['.claude/skills', '.agents/skills']) fs.cpSync(src, path.join(dir, base, name), { recursive: true });
    installed.push(name);
  };
  if (variant.kind === 'git') {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-git-'));
    const arch = spawnSync('git', ['-C', ROOT, 'archive', '--format=tar', variant.ref, 'skills/anti-slop'], { maxBuffer: 1 << 28 });
    if (arch.status !== 0) throw new Error(`git archive ${variant.ref} failed: ${arch.stderr}`);
    const x = spawnSync('tar', ['-x', '-C', tmp], { input: arch.stdout });
    if (x.status !== 0) throw new Error('tar failed');
    put(path.join(tmp, 'skills/anti-slop'), 'anti-slop');
  }
  for (const p of variant.paths) put(p, skillName(p));
  return installed;
}

function agentArgv(o, prompt) {
  const tpl = o.agentCmd ? o.agentCmd.match(/"[^"]*"|\S+/g).map((t) => t.replace(/^"|"$/g, '')) : PRESETS[o.agent];
  if (!tpl) throw new Error(`unknown agent ${o.agent}`);
  const argv = tpl.map((t) => (t === '{prompt}' ? prompt : t.replace('{prompt}', prompt)));
  if (!tpl.some((t) => t.includes('{prompt}'))) argv.push(prompt);
  return argv;
}

const node = (script, args, cwd) => spawnSync(process.execPath, [path.join(SCRIPTS, script), ...args], { cwd, encoding: 'utf8', timeout: 300_000, maxBuffer: 1 << 26 });

/** Automatic checks for one page: scanner findings and render check. Missing browser = not checked, not passed. */
export function checkPage(file) {
  const res = {};
  const scan = node('slop-scan.mjs', [file, '--json'], path.dirname(file));
  try { const j = JSON.parse(scan.stdout); res.scan = { counts: j.counts, findings: j.findings.length, ids: [...new Set(j.findings.map((x) => x.id || x.rule))].slice(0, 30) }; } catch { res.scan = { error: (scan.stderr || '').split('\n')[0] || 'no output' }; }
  const render = node('render-check.mjs', [file, '--json', '--widths', '320,390,768,1440'], path.dirname(file));
  try { const j = JSON.parse(render.stdout); res.render = { exit: render.status, counts: j.counts, findings: j.findings.length }; } catch { res.render = { exit: render.status, note: 'render-check did not produce JSON (browser missing?)' }; }
  return res;
}

function boardHtml(cells, brief) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="robots" content="noindex">
<title>Blind board: ${esc(brief)}</title>
<style>body{margin:0;padding:24px;font:15px/1.5 system-ui,sans-serif;background:#eeece7;color:#1b1b1a}h1{font-size:20px;margin:0 0 4px}.lead{max-width:75ch;color:#555}
.cell{border-top:2px solid #1b1b1a;padding:14px 0 28px}.views{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:16px}.box{position:relative;overflow:hidden;background:#fff;outline:1px solid #ccc}
iframe{border:0;transform-origin:0 0;position:absolute;top:0;left:0}form{display:flex;flex-wrap:wrap;gap:12px;margin-top:10px}label{display:flex;gap:6px;align-items:center}
textarea{width:100%;min-height:3em;font:inherit}</style></head><body>
<h1>Blind comparison: ${esc(brief)}</h1>
<p class="lead">Variants are shuffled and unnamed. Grade each before opening key.json. Judge whether the page fits the brief and would serve its visitors; automatic findings are in results.json and are not a score.</p>
${cells.map((c) => `<section class="cell"><h2>${c.label}</h2>${c.ok ? `<div class="views"><div class="box" data-w="1440" data-h="900"><iframe src="${esc(c.src)}" title="${c.label} 1440"></iframe></div><div class="box" data-w="390" data-h="844"><iframe src="${esc(c.src)}" title="${c.label} 390"></iframe></div></div>
<form><label>Fit to brief <select><option></option>${[1, 2, 3, 4, 5].map((n) => `<option>${n}</option>`).join('')}</select></label><label>Distinct look <select><option></option>${[1, 2, 3, 4, 5].map((n) => `<option>${n}</option>`).join('')}</select></label><label>Would ship <select><option></option><option>yes</option><option>after fixes</option><option>no</option></select></label><textarea placeholder="Evidence: what you saw, where"></textarea></form>` : '<p>No index.html was produced.</p>'}</section>`).join('\n')}
<script>for(const b of document.querySelectorAll('.box')){const f=b.querySelector('iframe'),w=+b.dataset.w,h=+b.dataset.h;f.style.width=w+'px';f.style.height=h+'px';const fit=()=>{const s=b.clientWidth/w;f.style.transform='scale('+s+')';b.style.height=h*s+'px'};new ResizeObserver(fit).observe(b);fit()}</script>
</body></html>
`;
}

export function run(o) {
  const briefFile = path.resolve(o.brief);
  const brief = fs.readFileSync(briefFile, 'utf8');
  const prompt = brief + PROMPT_TAIL;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outDir = path.resolve(o.out, `${path.basename(briefFile, '.md')}-${stamp}`);
  const variants = o.variants.map(parseVariant);
  if (new Set(variants.map((v) => v.name)).size !== variants.length) throw new Error('variant names must be unique');
  const plan = [];
  for (const v of variants) for (let i = 1; i <= o.runs; i++) plan.push({ v, i, dir: path.join(outDir, 'runs', v.name, String(i)) });
  if (o.dryRun) {
    return { outDir, plan: plan.map(({ v, i, dir }) => ({ variant: v.name, run: i, dir, skills: v.kind === 'none' ? [] : v.kind === 'git' ? [`anti-slop@${v.ref}`] : v.paths, cmd: agentArgv(o, '<brief>').join(' ') })) };
  }
  const results = [];
  for (const { v, i, dir } of plan) {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), `eval-${v.name}-`));
    const skills = prepareProject(v, work);
    const argv = agentArgv(o, prompt);
    const t0 = Date.now();
    const r = spawnSync(argv[0], argv.slice(1), { cwd: work, encoding: 'utf8', timeout: o.timeout * 1000, maxBuffer: 1 << 28, env: process.env });
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'transcript.txt'), `$ ${argv[0]} …\nexit ${r.status}${r.error ? ` (${r.error.code})` : ''}\n\n--- stdout\n${r.stdout || ''}\n--- stderr\n${r.stderr || ''}`);
    const page = path.join(work, 'index.html');
    const item = { variant: v.name, run: i, skills, exit: r.status, error: r.error?.code ?? null, seconds: Math.round((Date.now() - t0) / 1000), page: null, checks: null };
    if (r.error?.code === 'ENOENT') throw Object.assign(new Error(`agent command not found: ${argv[0]}. Install it or pass --agent-cmd.`), { code: 3 });
    if (fs.existsSync(page)) {
      fs.copyFileSync(page, path.join(dir, 'index.html'));
      item.page = path.join(dir, 'index.html');
      item.checks = o.checks ? checkPage(item.page) : null;
    }
    results.push(item);
    fs.rmSync(work, { recursive: true, force: true });
  }
  // Pairwise difference between variants (first run of each).
  const firsts = results.filter((x) => x.run === 1 && x.page);
  const compare = [];
  if (o.checks) for (let a = 0; a < firsts.length; a++) for (let b = a + 1; b < firsts.length; b++) {
    const c = node('concept-compare.mjs', [firsts[a].page, firsts[b].page, '--json'], ROOT);
    let parsed = null; try { parsed = JSON.parse(c.stdout).pairs?.[0] ?? null; } catch { /* browser missing */ }
    compare.push({ a: firsts[a].variant, b: firsts[b].variant, exit: c.status, differing: parsed?.differing ?? null, colorOnly: parsed?.colorOnly ?? null });
  }
  const seed = o.seed ?? crypto.randomInt(1, 2 ** 31);
  const order = shuffle(results, seed);
  const cells = order.map((x, k) => ({ label: `V${k + 1}`, ok: !!x.page, src: x.page ? path.relative(outDir, x.page).split(path.sep).join('/') : '' }));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'board.html'), boardHtml(cells, path.basename(briefFile)));
  fs.writeFileSync(path.join(outDir, 'key.json'), JSON.stringify({ seed, labels: Object.fromEntries(order.map((x, k) => [`V${k + 1}`, `${x.variant} #${x.run}`])) }, null, 2));
  fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify({ brief: briefFile, agent: o.agentCmd || o.agent, variants: variants.map((v) => ({ name: v.name, kind: v.kind, ref: v.ref, paths: v.paths })), results, compare, note: 'Automatic checks are a floor, not a quality score. Grade the board blind first.' }, null, 2));
  return { outDir, results, compare };
}

function parse(argv) {
  const o = { variants: [], runs: 1, out: 'dist/evals', agent: 'claude', agentCmd: null, timeout: 900, seed: null, dryRun: false, checks: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--brief') o.brief = argv[++i];
    else if (a === '--variant') o.variants.push(argv[++i]);
    else if (a === '--runs') o.runs = Number(argv[++i]);
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--agent') o.agent = argv[++i];
    else if (a === '--agent-cmd') o.agentCmd = argv[++i];
    else if (a === '--timeout') o.timeout = Number(argv[++i]);
    else if (a === '--seed') o.seed = Number(argv[++i]);
    else if (a === '--dry-run') o.dryRun = true;
    else if (a === '--no-checks') o.checks = false;
    else throw new Error(`unknown option ${a}`);
  }
  if (!o.brief || !o.variants.length) throw new Error('need --brief and at least one --variant');
  return o;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    const r = run(parse(process.argv.slice(2)));
    if (r.plan) { console.log(JSON.stringify(r.plan, null, 2)); process.exitCode = 0; }
    else {
      for (const x of r.results) console.log(`${x.variant} #${x.run}: exit ${x.exit}, ${x.page ? 'index.html' : 'no page'}, ${x.seconds}s${x.checks?.scan?.findings != null ? `, scanner findings ${x.checks.scan.findings}` : ''}`);
      for (const c of r.compare) console.log(`${c.a} ↔ ${c.b}: ${c.differing ? `${c.differing.length}/8 axes differ${c.colorOnly ? ', mostly color' : ''}` : 'not compared'}`);
      console.log(`Blind board: ${path.join(r.outDir, 'board.html')} (key.json holds the names: open it after grading)`);
    }
  } catch (e) { console.error(e.message); process.exitCode = e.code === 3 ? 3 : 1; }
}
