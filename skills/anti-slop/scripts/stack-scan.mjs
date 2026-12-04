#!/usr/bin/env node
// Detects the stack a project actually uses: manifests, runtimes, dependencies, tools, CI versions.
// Offline and read-only, zero dependencies, Node >= 24.
// Usage: node stack-scan.mjs [dir] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', 'vendor', '.next', '.nuxt', '.svelte-kit', '.venv', 'venv', '__pycache__', 'site-packages', 'target']);
const MAX_DEPTH = 3;

const FRAMEWORKS = ['react', 'next', 'vue', 'nuxt', 'svelte', '@sveltejs/kit', 'astro', 'vite', 'webpack', 'express', 'fastify', 'tailwindcss', 'postcss', 'sass', 'typescript', 'django', 'fastapi', 'flask'];
const TOOLS = ['eslint', '@biomejs/biome', 'prettier', 'typescript', 'stylelint', 'html-validate', 'jest', 'vitest', 'playwright', '@playwright/test', 'axe-core', '@axe-core/playwright', 'pytest', 'ruff', 'mypy', 'pyright'];
const CONFIGS = [
  [/^eslint\.config\.[cm]?[jt]s$|^\.eslintrc(\..+)?$/, 'eslint'],
  [/^biome\.jsonc?$/, 'biome'],
  [/^\.?ruff\.toml$/, 'ruff'],
  [/^mypy\.ini$|^\.mypy\.ini$/, 'mypy'],
  [/^pyrightconfig\.json$/, 'pyright'],
  [/^stylelint\.config\.[cm]?js$|^\.stylelintrc(\..+)?$/, 'stylelint'],
  [/^tailwind\.config\.[cm]?[jt]s$/, 'tailwind config'],
  [/^postcss\.config\.[cm]?[jt]s$/, 'postcss'],
  [/^(next|vite|astro|svelte|nuxt)\.config\.[cm]?[jt]s$/, 'framework config'],
  [/^pytest\.ini$|^tox\.ini$/, 'pytest/tox'],
];
const LOCKS = { 'package-lock.json': 'npm', 'npm-shrinkwrap.json': 'npm', 'pnpm-lock.yaml': 'pnpm', 'yarn.lock': 'yarn', 'bun.lock': 'bun', 'bun.lockb': 'bun', 'uv.lock': 'uv', 'poetry.lock': 'poetry', 'pdm.lock': 'pdm', 'Pipfile.lock': 'pipenv' };

const readText = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };

// JSON with comments and trailing commas (tsconfig); comment markers inside strings are kept.
export function parseJsonc(text) {
  const clean = text.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_m, s) => s || ' ')
    .replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (_m, s) => s || '');
  return JSON.parse(clean);
}

export const firstVersion = (s) => { const m = String(s || '').match(/(\d+)(?:\.(\d+))?(?:\.(\d+))?/); return m ? [Number(m[1]), Number(m[2] || 0), Number(m[3] || 0)] : null; };

// Lowest version a range such as ">=3.9,<4" or "^20 || >=22" allows; null when there is no lower bound to read.
export function lowerBound(range) {
  const found = [];
  for (const m of String(range || '').matchAll(/(<=|<|!=|>=|>|==|~=|\^|~|=)?\s*v?(\d+(?:\.\d+){0,2})/g)) {
    if (['<', '<=', '!='].includes(m[1])) continue;
    found.push(firstVersion(m[2]));
  }
  found.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  return found[0] || null;
}

function nodeProject(dir, errors) {
  const file = path.join(dir, 'package.json');
  let pkg;
  try { pkg = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { errors.push(`${file}: ${e.message}`); return null; }
  let lock = null;
  const lockText = readText(path.join(dir, 'package-lock.json'));
  if (lockText) { try { lock = JSON.parse(lockText).packages || null; } catch (e) { errors.push(`${path.join(dir, 'package-lock.json')}: ${e.message}`); } }
  const deps = [];
  for (const [group, dev] of [['dependencies', false], ['devDependencies', true], ['optionalDependencies', false]]) {
    for (const [name, declared] of Object.entries(pkg[group] || {})) {
      const installedPkg = readText(path.join(dir, 'node_modules', name, 'package.json'));
      let installed = null;
      if (installedPkg) { try { installed = JSON.parse(installedPkg).version || null; } catch { /* unreadable install: reported as not installed */ } }
      deps.push({ name, declared, installed, locked: lock?.[`node_modules/${name}`]?.version || null, dev });
    }
  }
  const runtime = {};
  if (pkg.engines?.node) runtime['engines.node'] = pkg.engines.node;
  for (const f of ['.nvmrc', '.node-version']) { const t = readText(path.join(dir, f)); if (t) runtime[f] = t.trim(); }
  if (pkg.browserslist) runtime.browserslist = pkg.browserslist;
  return { ecosystem: 'node', manifest: 'package.json', moduleType: pkg.type || 'commonjs', packageManager: pkg.packageManager || null, runtime, deps };
}

// Quoted strings of a TOML array that starts at `from` (the index of "["); brackets inside strings are ignored.
function tomlArray(text, from) {
  const out = [];
  const re = /"((?:\\.|[^"\\])*)"|'([^']*)'|#[^\n]*|\[|\]/g;
  re.lastIndex = from;
  let depth = 0, m;
  while ((m = re.exec(text))) {
    if (m[0] === '[') depth++;
    else if (m[0] === ']') { if (--depth === 0) break; }
    else if (m[0][0] !== '#') out.push(m[1] ?? m[2]);
  }
  return out;
}
const pyName = (n) => n.toLowerCase().replace(/[_.]+/g, '-');
function pep508(spec) {
  const m = spec.match(/^\s*([A-Za-z0-9][A-Za-z0-9_.-]*)(?:\[[^\]]*\])?\s*([^;#]*)/);
  return m ? { name: pyName(m[1]), declared: m[2].trim() || '*' } : null;
}

function pythonProject(dir, names, errors) {
  const toml = readText(path.join(dir, 'pyproject.toml'));
  const reqs = names.filter((n) => /^requirements.*\.txt$/.test(n));
  if (!toml && !reqs.length && !names.includes('.python-version')) return null;
  const deps = new Map();
  const put = (d, dev = false) => { if (d && !deps.has(d.name)) deps.set(d.name, { ...d, installed: null, locked: null, dev }); };
  const runtime = {};
  const configured = [];
  if (toml) {
    const rp = toml.match(/^\s*requires-python\s*=\s*["']([^"']+)["']/m);
    if (rp) runtime['requires-python'] = rp[1];
    const arr = toml.match(/^dependencies\s*=\s*\[/m);
    if (arr) for (const s of tomlArray(toml, arr.index + arr[0].length - 1)) put(pep508(s));
    for (const sec of toml.split(/^(?=\[)/m)) {
      const head = sec.match(/^\[tool\.poetry(?:\.group\.[\w-]+)?\.(dev-)?dependencies\]/);
      if (!head) continue;
      for (const m of sec.matchAll(/^([A-Za-z0-9_.-]+)\s*=\s*(?:["']([^"']*)["']|\{[^}]*version\s*=\s*["']([^"']*)["'])/gm)) {
        if (m[1] === 'python') runtime['requires-python'] ||= m[2] || m[3];
        else put({ name: pyName(m[1]), declared: m[2] || m[3] || '*' }, !!head[1] || /group/.test(head[0]));
      }
    }
    for (const t of ['ruff', 'mypy', 'pyright', 'pytest']) if (new RegExp(`^\\[tool\\.${t}[\\].]`, 'm').test(toml)) configured.push(t);
  }
  for (const f of reqs) {
    for (const line of (readText(path.join(dir, f)) || '').split('\n')) {
      if (/^\s*(#|-|$)|:\/\//.test(line)) continue;
      put(pep508(line), /dev|test/.test(f));
    }
  }
  for (const f of ['uv.lock', 'poetry.lock', 'pdm.lock']) {
    const t = readText(path.join(dir, f));
    if (!t) continue;
    for (const m of t.matchAll(/^\[\[package\]\]\s*\nname\s*=\s*"([^"]+)"\s*\nversion\s*=\s*"([^"]+)"/gm)) { const d = deps.get(pyName(m[1])); if (d) d.locked = m[2]; }
  }
  for (const d of deps.values()) { const pin = d.declared.match(/^==\s*([\w.]+)$/); if (pin && !d.locked) d.locked = pin[1]; }
  const pv = readText(path.join(dir, '.python-version'));
  if (pv) runtime['.python-version'] = pv.trim();
  return { ecosystem: 'python', manifest: toml ? 'pyproject.toml' : reqs[0] || '.python-version', packageManager: null, runtime, deps: [...deps.values()], configured };
}

// The facts about one directory, or [] when it holds no manifest.
export function detectDir(dir, errors = []) {
  let names;
  try { names = fs.readdirSync(dir); } catch (e) { errors.push(`${dir}: ${e.message}`); return []; }
  const projects = [];
  const node = names.includes('package.json') ? nodeProject(dir, errors) : null;
  const py = pythonProject(dir, names, errors);
  for (const p of [node, py].filter(Boolean)) {
    const locks = names.filter((n) => LOCKS[n] && (p.ecosystem === 'node') === ['npm', 'pnpm', 'yarn', 'bun'].includes(LOCKS[n]));
    p.lockfiles = locks;
    p.packageManager ||= locks.length ? LOCKS[locks[0]] : null;
    const has = (list) => Object.fromEntries(p.deps.filter((d) => list.includes(d.name)).map((d) => [d.name, d.installed || d.locked || d.declared]));
    p.frameworks = has(FRAMEWORKS);
    p.tools = [...new Set([...Object.keys(has(TOOLS)), ...(p.configured || []), ...names.flatMap((n) => CONFIGS.filter(([re]) => re.test(n)).map(([, t]) => t))])];
    delete p.configured;
    if (p.ecosystem === 'node') {
      const tw = p.deps.find((d) => d.name === 'tailwindcss');
      p.tailwindMajor = tw ? firstVersion(tw.installed || tw.locked || tw.declared)?.[0] ?? null : null;
      const ts = readText(path.join(dir, 'tsconfig.json'));
      if (ts) {
        try { const j = parseJsonc(ts); p.tsconfig = { extends: j.extends || null, ...Object.fromEntries(['target', 'module', 'moduleResolution', 'strict', 'lib'].filter((k) => j.compilerOptions?.[k] !== undefined).map((k) => [k, j.compilerOptions[k]])) }; }
        catch (e) { errors.push(`${path.join(dir, 'tsconfig.json')}: ${e.message}`); }
      }
    }
    projects.push(p);
  }
  return projects;
}

function ciVersions(root) {
  const dir = path.join(root, '.github', 'workflows');
  let names = [];
  try { names = fs.readdirSync(dir).filter((n) => /\.ya?ml$/.test(n)); } catch { return []; }
  return names.map((n) => {
    const t = readText(path.join(dir, n)) || '';
    const grab = (key) => [...new Set([...t.matchAll(new RegExp(`^\\s*(?:-\\s*)?${key}(?:-version)?\\s*:\\s*(.+)$`, 'gm'))].map((m) => m[1].replace(/#.*$/, '').trim()).filter((v) => /\d|lts/i.test(v) && !v.includes('${{')))];
    return { file: `.github/workflows/${n}`, node: grab('node'), python: grab('python') };
  }).filter((c) => c.node.length || c.python.length);
}

export function detectStack(root) {
  const errors = [];
  const projects = [];
  const visit = (dir, depth) => {
    for (const p of detectDir(dir, errors)) projects.push({ dir: path.relative(root, dir).split(path.sep).join('/') || '.', ...p });
    if (depth >= MAX_DEPTH) return;
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) if (e.isDirectory() && !SKIP_DIRS.has(e.name) && !e.name.startsWith('.')) visit(path.join(dir, e.name), depth + 1);
  };
  visit(root, 0);
  const status = errors.length ? 'partial' : projects.length ? 'ok' : 'nothing-found';
  return { status, projects, ci: ciVersions(root), errors, notChecked: ['whether declared versions are current or supported (see version-audit.mjs)', `manifests deeper than ${MAX_DEPTH} directories`, 'versions pinned only in pnpm, yarn or bun lock files'] };
}

function main(argv) {
  const json = argv.includes('--json');
  if (argv.includes('-h') || argv.includes('--help')) { console.log('Usage: node stack-scan.mjs [dir] [--json]\nOffline, read-only: manifests, runtimes, dependencies, tool configs and CI versions.'); return 0; }
  const bad = argv.find((a) => a.startsWith('--') && a !== '--json');
  if (bad) { console.error(`Unknown option ${bad}`); return 1; }
  const root = path.resolve(argv.find((a) => !a.startsWith('--')) || '.');
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) { console.error(`Not a directory: ${root}`); return 1; }
  const r = detectStack(root);
  const exit = r.errors.length ? 3 : 0;
  if (json) { console.log(JSON.stringify(r, null, 2)); return exit; }
  for (const p of r.projects) {
    console.log(`${p.dir} [${p.ecosystem}] ${p.manifest}${p.moduleType ? ` (${p.moduleType})` : ''}`);
    console.log(`  runtime: ${Object.entries(p.runtime).map(([k, v]) => `${k}=${[v].flat().join(', ')}`).join('; ') || 'not declared'}`);
    console.log(`  package manager: ${p.packageManager || 'not found'} · lock files: ${p.lockfiles.join(', ') || 'none'}`);
    console.log(`  frameworks: ${Object.entries(p.frameworks).map(([k, v]) => `${k} ${v}`).join(', ') || 'none recognised'}`);
    console.log(`  tools: ${p.tools.join(', ') || 'none found'} · dependencies: ${p.deps.length}`);
    if (p.tailwindMajor) console.log(`  tailwind major: ${p.tailwindMajor}`);
    if (p.tsconfig) console.log(`  tsconfig: ${JSON.stringify(p.tsconfig)}`);
  }
  for (const c of r.ci) console.log(`CI ${c.file}: ${[c.node.length && `node ${c.node.join(', ')}`, c.python.length && `python ${c.python.join(', ')}`].filter(Boolean).join(' · ')}`);
  if (!r.projects.length) console.log('No package.json, pyproject.toml, requirements*.txt or .python-version found.');
  for (const e of r.errors) console.log(`error: ${e}`);
  console.log(`-- status: ${r.status} · not checked: ${r.notChecked.join('; ')}`);
  return exit;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
