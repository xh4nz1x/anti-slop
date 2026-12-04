#!/usr/bin/env node
// Dependency version report. Offline by default (local versions only). With --online it asks the npm registry and
// PyPI about each dependency name; nothing else is sent. Zero dependencies, Node >= 24. Read-only.
// Usage: node version-audit.mjs [dir] [--online] [--only a,b] [--exclude a,b] [--json]
//        [--npm-registry URL] [--pypi URL] [--timeout ms]
// Behind an HTTP proxy, Node's fetch needs NODE_USE_ENV_PROXY=1 next to HTTPS_PROXY.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectStack, firstVersion, lowerBound } from './stack-scan.mjs';

const LOCAL_RANGE = /^(?:workspace:|file:|link:|portal:|git[+:]|https?:|[\w.-]+\/[\w.-]+(?:#|$))/;
const PRERELEASE = /-|(?:a|b|rc|dev)\d*$/i;
export const NOTE = 'Registry facts as of the check time. Support/LTS status, breaking changes and fit with neighbouring packages still need the release notes.';

const older = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };
const fmt = (v) => v.join('.');

// Whether the lowest runtime the project allows satisfies the lowest runtime the release asks for.
function runtimeFit(required, projectRange) {
  if (!required) return 'no requirement published';
  const need = lowerBound(required), have = lowerBound(projectRange);
  if (!need || !have) return `requires ${required}; project minimum not declared`;
  return older(have, need) ? `no: requires ${required}, project allows ${fmt(have)}` : `lower bound fits (requires ${required})`;
}

export function recommend({ current, latest, fit }) {
  if (!current) return 'unknown: installed version not found';
  const c = firstVersion(current), l = firstVersion(latest);
  if (!c || !l) return 'unknown: version not comparable';
  if (!older(c, l)) return 'keep';
  if (fit.startsWith('no:')) return 'defer: raising the runtime minimum is a separate decision';
  if (c[0] !== l[0] || (c[0] === 0 && c[1] !== l[1])) return 'defer: possible breaking changes, plan it separately';
  return 'update';
}

async function getJson(url, o) {
  const res = await (o.fetch || fetch)(url, { signal: AbortSignal.timeout(o.timeout), headers: { accept: 'application/json', 'user-agent': 'dependency-version-audit' } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function lookup(ecosystem, name, o) {
  if (ecosystem === 'node') {
    const url = `${o.npm}/${name.replace('/', '%2f')}`;
    const doc = await getJson(url, o);
    if (!doc) return null;
    let latest = doc['dist-tags']?.latest;
    if (!latest || PRERELEASE.test(latest)) latest = Object.keys(doc.versions || {}).filter((v) => !PRERELEASE.test(v)).sort((a, b) => (older(firstVersion(a), firstVersion(b)) ? -1 : 1)).pop();
    const meta = doc.versions?.[latest] || {};
    return { latest, released: doc.time?.[latest]?.slice(0, 10) || null, source: url, requires: meta.engines?.node || null, license: meta.license || doc.license || null, support: meta.deprecated ? `deprecated: ${meta.deprecated}` : 'no deprecation notice' };
  }
  const url = `${o.pypi}/pypi/${name}/json`;
  const doc = await getJson(url, o);
  if (!doc) return null;
  const info = doc.info || {};
  const inactive = (info.classifiers || []).some((c) => /Development Status :: 7/.test(c));
  return { latest: info.version, released: doc.urls?.[0]?.upload_time?.slice(0, 10) || null, source: url, requires: info.requires_python || null, license: info.license_expression || info.license?.split('\n')[0] || null, support: info.yanked ? 'latest release is yanked' : inactive ? 'marked inactive' : 'no deprecation notice' };
}

export async function audit(root, o) {
  const stack = detectStack(root);
  const rows = [];
  for (const p of stack.projects) {
    const runtime = p.ecosystem === 'node' ? p.runtime['engines.node'] || p.runtime['.nvmrc'] || p.runtime['.node-version'] : p.runtime['requires-python'] || p.runtime['.python-version'];
    for (const d of p.deps) {
      if (o.only && !o.only.has(d.name)) continue;
      if (o.exclude.has(d.name)) continue;
      const current = d.installed || d.locked || null;
      const row = { project: p.dir, ecosystem: p.ecosystem, name: d.name, declared: d.declared, current, dev: d.dev, status: 'not checked', recommendation: 'not checked' };
      rows.push(row);
      if (LOCAL_RANGE.test(d.declared)) { row.status = 'not checked: local, workspace or URL dependency'; continue; }
      if (!o.online) continue;
      row.task = async () => {
        try {
          const r = await lookup(p.ecosystem, d.name, o);
          if (!r?.latest) { row.status = 'not found'; return; }
          const fit = runtimeFit(r.requires, runtime);
          Object.assign(row, { status: 'checked', latest: r.latest, released: r.released, source: r.source, support: r.support, license: r.license, runtimeFit: fit, recommendation: recommend({ current, latest: r.latest, fit }) });
        } catch (e) { row.status = `error: ${e.cause?.code || e.message}`; }
      };
    }
  }
  const queue = rows.filter((r) => r.task);
  const worker = async () => { for (let r; (r = queue.shift());) { await r.task(); delete r.task; } };
  await Promise.all(Array.from({ length: 6 }, worker));
  const errors = [...stack.errors, ...rows.filter((r) => r.status.startsWith('error')).map((r) => `${r.name}: ${r.status}`)];
  return { mode: o.online ? 'online' : 'offline', checkedAt: new Date().toISOString(), note: o.online ? NOTE : 'Offline: nothing was compared with a registry. Do not call any version current from this report.', rows, errors, runtimes: stack.projects.map((p) => ({ project: p.dir, ecosystem: p.ecosystem, ...p.runtime })) };
}

async function main(argv) {
  const o = { online: false, json: false, only: null, exclude: new Set(), npm: 'https://registry.npmjs.org', pypi: 'https://pypi.org', timeout: 15000 };
  let root = '.';
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--online') o.online = true;
    else if (a === '--json') o.json = true;
    else if (a === '--only') o.only = new Set((argv[++i] || '').split(',').filter(Boolean));
    else if (a === '--exclude') o.exclude = new Set((argv[++i] || '').split(',').filter(Boolean));
    else if (a === '--npm-registry') o.npm = String(argv[++i]).replace(/\/$/, '');
    else if (a === '--pypi') o.pypi = String(argv[++i]).replace(/\/$/, '');
    else if (a === '--timeout') o.timeout = Number(argv[++i]) || o.timeout;
    else if (a === '-h' || a === '--help') { console.log('Usage: node version-audit.mjs [dir] [--online] [--only a,b] [--exclude a,b] [--json] [--npm-registry URL] [--pypi URL] [--timeout ms]\n--online sends dependency names to the registries; exclude private package names. Behind a proxy set NODE_USE_ENV_PROXY=1.'); return 0; }
    else if (a.startsWith('--')) { console.error(`Unknown option ${a}`); return 1; }
    else root = a;
  }
  root = path.resolve(root);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) { console.error(`Not a directory: ${root}`); return 1; }
  const r = await audit(root, o);
  const exit = r.errors.length ? 3 : 0;
  if (o.json) { console.log(JSON.stringify(r, null, 2)); return exit; }
  console.log(`version audit (${r.mode}) ${r.checkedAt}`);
  for (const x of r.rows) {
    console.log(`${x.project} ${x.name}  declared ${x.declared} · current ${x.current || 'unknown'}${x.latest ? ` · latest stable ${x.latest} (${x.released || 'date unknown'})` : ''}`);
    if (x.status === 'checked') console.log(`    ${x.recommendation} · ${x.support} · runtime: ${x.runtimeFit} · license: ${x.license || 'not stated'} · ${x.source}`);
    else if (o.online) console.log(`    ${x.status}`);
  }
  if (!r.rows.length) console.log('No dependencies found.');
  for (const e of r.errors) console.log(`error: ${e}`);
  console.log(`-- ${r.rows.length} dependencies · ${r.rows.filter((x) => x.status === 'checked').length} checked · ${r.note}`);
  return exit;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main(process.argv.slice(2));
