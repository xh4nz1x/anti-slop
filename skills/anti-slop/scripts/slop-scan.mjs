#!/usr/bin/env node
// anti-slop static scanner. Zero dependencies, Node >= 24.
// Usage: node slop-scan.mjs [paths...] [--brief|--json|--sarif|--inventory|--rules]
//        [--changed] [--min-tier F|R|T] [--strict] [--max N] [--config file]
// Exit codes: 0 = no unwaived Floor findings (or none at all with --strict), 2 = findings, 3 = some files could not be read (incomplete scan), 1 = usage error.
// Rule IDs map to references/slop-catalog.md.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { writingMain } from './writing-scan.mjs';
import { compareMain } from './writing-compare.mjs';
import { oklchOf, stockAccent } from './design-seed.mjs';

const VERSION = '3.4.0';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const TIER_RANK = { F: 0, R: 1, T: 2 };
const TIER_NAME = { F: 'Floor', R: 'Reflex', T: 'Taste' };

const EXT = {
  style: new Set(['.css', '.scss', '.sass', '.less', '.pcss', '.postcss', '.styl']),
  markup: new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro', '.mdx', '.erb', '.hbs', '.njk', '.liquid', '.php', '.twig', '.blade.php']),
  script: new Set(['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts']),
  prose: new Set(['.md', '.txt']),
  native: new Set(['.swift', '.kt', '.kts', '.dart']),
  data: new Set(['.json', '.yml', '.yaml']),
};
const ALL_EXT = new Set(Object.values(EXT).flatMap((s) => [...s]));
const SKIP_DIRS = new Set(['node_modules', '.git', '.venv', 'venv', '__pycache__', 'site-packages', '.tox', '.mypy_cache', '.pytest_cache', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', '.turbo', 'coverage', 'vendor', '.vercel', '.output', 'target', 'Pods', '.gradle', '.dart_tool', 'playwright-report', 'test-results', '.cache', 'storybook-static', '.storybook']);
const MAX_BYTES = 1_000_000;
// Agent config folders hold other skills' prose, not the product's UI: skipped when walking a directory, scanned when named explicitly.
const AGENT_DIRS = new Set(['.claude', '.agents', '.cursor', '.codex', '.gemini', '.kiro', '.windsurf', '.trae', '.qoder', '.cline', '.roo', '.opencode']);
// Real emoji only: emoji-presentation characters, or a pictographic character followed by VS16.
// Text symbols such as arrows (↗ →), © ™ and bare ✔ are not emoji.
const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u;

// ---------- args ----------
function parseArgs(argv) {
  const o = { paths: [], format: 'text', minTier: 'T', strict: false, max: Infinity, changed: false, config: null, writing: false, genre: null, compare: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--brief') o.format = 'brief';
    else if (a === '--json') o.format = 'json';
    else if (a === '--sarif') o.format = 'sarif';
    else if (a === '--inventory') o.format = 'inventory';
    else if (a === '--rules') o.format = 'rules';
    else if (a === '--writing') o.writing = true;
    else if (a === '--compare') o.compare = true;
    else if (a === '--genre') o.genre = (argv[++i] || '').toLowerCase();
    else if (a === '--changed') o.changed = true;
    else if (a === '--strict') o.strict = true;
    else if (a === '--min-tier') o.minTier = (argv[++i] || 'T').toUpperCase();
    else if (a === '--max') o.max = Number(argv[++i]) || Infinity;
    else if (a === '--config') o.config = argv[++i];
    else if (a === '-h' || a === '--help') o.help = true;
    else if (a === '-v' || a === '--version') o.version = true;
    else if (a.startsWith('--')) { console.error(`Unknown option ${a}`); process.exit(1); }
    else o.paths.push(a);
  }
  if (!['F', 'R', 'T'].includes(o.minTier)) { console.error('--min-tier must be F, R or T'); process.exit(1); }
  return o;
}

const HELP = `anti-slop slop-scan ${VERSION}
Scan UI source for generic/template patterns, accessibility floor issues and slop copy.

  node slop-scan.mjs [paths...]        scan files/dirs (default: .)
  --brief                              one line per finding (token-cheap)
  --json | --sarif                     machine-readable output
  --inventory                          histogram of spacing, radius, shadows, type, colors
  --rules                              list rules
  --writing                            lint prose (.md/.txt, or - for stdin) for generic AI-style writing, EN/RU;
                                       an editorial indicator, not an AI detector
  --genre academic|technical|business|marketing|creative|casual   (with --writing) relax patterns normal in the genre
  --compare <source> <edited>          (with --writing) report numbers, links, code, paths, quotes, names and
                                       negation/condition/hedge counts that differ; does not judge meaning.
                                       --strict exits 2 when a protected element is missing or new
  --changed                            only files changed vs git HEAD (+ untracked); ignorePaths apply
  --min-tier F|R|T                     hide lower tiers (default T = show all)
  --strict                             exit 2 on Reflex findings too
  --max N                              cap printed findings
  --config path                        config file (default: nearest .anti-slop.json)
                                       keys: ignorePaths, rules, waive, spacingScale [px steps], allow {RULE-ID: [substrings]}

Waive inline: anti-slop-ignore RULE-ID: page-specific reason (>= 24 chars)
Floor (F) findings cannot be waived. Exit code 2 when unwaived Floor findings exist, 3 when a file could not be read.`;

// ---------- unicode-aware regex helpers ----------
const W = '[\\p{L}\\p{N}_]';
const UB = `(?:(?<!${W})(?=${W})|(?<=${W})(?!${W}))`;
function uRegex(src, flags = 'iu') {
  return new RegExp(src.replace(/\\b/g, UB), flags.includes('u') ? flags : flags + 'u');
}
function wordRegex(fragment) {
  return uRegex(`(?<!${W})(?:${fragment})(?!${W})`, 'iu');
}

// ---------- load rules ----------
function loadRules() {
  const raw = JSON.parse(fs.readFileSync(path.join(HERE, 'rules', 'rules.json'), 'utf8')).rules;
  const lineRules = raw.map((r) => ({
    ...r,
    re: new RegExp(r.pattern, (r.flags || '').includes('u') ? r.flags : (r.flags || '') + 'u'),
    unlessRe: r.unless ? new RegExp(r.unless, 'iu') : null,
  }));
  const copy = JSON.parse(fs.readFileSync(path.join(HERE, 'rules', 'copy-words.json'), 'utf8'));
  const copyRules = [];
  for (const [key, def] of Object.entries(copy)) {
    if (key.startsWith('$')) continue;
    if (def.exact) {
      copyRules.push({ ...def, kind: 'exact', set: new Set(def.exact.map((s) => s.toLowerCase())) });
      continue;
    }
    const frags = [...(def.en || []), ...(def.ru || [])];
    const res = frags.map((f) => wordRegex(f));
    const pats = (def.patterns || []).map((p) => new RegExp(p, 'u'));
    copyRules.push({ ...def, kind: 'regex', res, pats });
  }
  return { lineRules, copyRules };
}

const PROGRAMMATIC = [
  { id: 'COL-25', tier: 'R', title: 'Stock blue-violet accent', fix: 'Choose the accent from the product (design-seed.mjs --count 3 --html), or waive with the brand source.' },
  { id: 'TYP-06', tier: 'R', title: 'Uppercase + letter-spacing label (CSS block)', fix: 'Sentence case, weight 500, no tracking below 16px.' },
  { id: 'LAY-12', tier: 'R', title: 'overflow-x: hidden on html/body (masks overflow bugs)', fix: 'Fix the overflowing element (min-width: 0, minmax(0,1fr)); use overflow-x: clip only as a guard.' },
  { id: 'MOT-02', tier: 'F', title: 'Keyframes animate layout properties', fix: 'Animate transform/opacity.' },
  { id: 'MOT-03', tier: 'F', title: 'Motion without any prefers-reduced-motion handling (project)', fix: 'Add a reduced-motion path: fewer, gentler animations (keep opacity/color).' },
  { id: 'MOT-06', tier: 'R', title: 'Overshoot / bounce easing', fix: 'Strong ease-out: cubic-bezier(0.23, 1, 0.32, 1).' },
  { id: 'A11Y-02', tier: 'F', title: 'Focus outline removed without a visible replacement', fix: ':focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }' },
  { id: 'IMG-01', tier: 'F', title: 'Emoji used as an icon', fix: 'Use one icon set; emoji are never icons.' },
  { id: 'CPY-07', tier: 'R', title: 'Emoji in heading, button, nav or list label', fix: 'Remove; use an icon from the set only if it carries meaning.' },
  { id: 'CPY-06', tier: 'R', title: 'Em-dash rhythm in short UI/marketing copy', fix: 'Use a period or comma.' },
  { id: 'CPY-10', tier: 'R', title: 'Exclamation mark in UI copy', fix: 'Neutral, informative copy.' },
  { id: 'TYP-08', tier: 'R', title: 'More than 3 font families in the project', fix: '≤ 2 families (+ mono for code).' },
  { id: 'SYS-01', tier: 'R', title: 'Off-scale spacing value (CSS)', fix: 'Snap to the spacing scale.' },
  { id: 'A11Y-12', tier: 'R', title: 'Letter-spacing made of spaces ("G O L D")', fix: 'Type the plain word and set letter-spacing in CSS.' },
  { id: 'TYP-19', tier: 'T', title: 'Small typographic trim by default (middle-dot lines, arrows on most links, "WORD — fragment" captions)', fix: 'A plain sentence or table; an arrow only on links that lead further in a flow.' },
  { id: 'TRU-09', tier: 'R', title: 'Age gate combined with data collection in one form', fix: 'The gate is one sentence and one button; a subscription is separate and optional.' },
  { id: 'COL-26', tier: 'T', title: 'Stock look as a bundle (cream + display serif + terracotta, or near-black + acid green/vermilion)', fix: 'Derive palette and type from the subject, or say in the Direction why this look was chosen.' },
  { id: 'MOT-21', tier: 'R', title: 'Animation in a file with no reduced-motion path (project has no global reset)', fix: 'Add a local reduced-motion path or a global reset covering `*`.' },
  { id: 'WAIVER', tier: 'R', title: 'Invalid or unused waiver', fix: 'Use anti-slop-ignore RULE-ID: reason (>= 24 chars, page-specific). Floor rules cannot be waived.' },
];

// ---------- config ----------
function findConfig(start, explicit) {
  if (explicit) return JSON.parse(fs.readFileSync(explicit, 'utf8'));
  let dir = path.resolve(start);
  for (let i = 0; i < 20; i++) {
    const p = path.join(dir, '.anti-slop.json');
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return {};
}
function globToRe(g) {
  const s = g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\//g, '\u0000').replace(/\*\*/g, '\u0001').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\u0000/g, '(.*/)?').replace(/\u0001/g, '.*');
  return new RegExp(`(^|/)${s}$`);
}

// ---------- file collection ----------
function extOf(file) {
  if (file.endsWith('.blade.php')) return '.blade.php';
  return path.extname(file).toLowerCase();
}
function kindOf(file) {
  const e = extOf(file);
  for (const [k, set] of Object.entries(EXT)) if (set.has(e)) return k;
  return null;
}
function collect(paths, ignoreRes, { ignoreFiles = false } = {}) {
  const out = [];
  // Files named on the command line are always scanned; ignorePaths apply to directory walks and, with ignoreFiles (--changed), to named files too.
  const visit = (p, explicit = false) => {
    let st;
    try { st = fs.statSync(p); } catch { return; }
    const rel = path.relative(process.cwd(), p).split(path.sep).join('/');
    if (!(explicit && st.isFile() && !ignoreFiles) && ignoreRes.some((re) => re.test(rel) || re.test(rel + '/'))) return;
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(path.basename(p)) || (!explicit && AGENT_DIRS.has(path.basename(p)))) return;
      let names = [];
      try { names = fs.readdirSync(p); } catch { return; } // unreadable folder (permissions): skip it
      for (const e of names) visit(path.join(p, e));
    } else if (st.isFile() && ALL_EXT.has(extOf(p)) && st.size <= MAX_BYTES && !/\.min\.(js|css)$/.test(p) && !/(package-lock|pnpm-lock|yarn\.lock|composer\.lock)/.test(p)) {
      out.push(p);
    }
  };
  paths.forEach((p) => visit(p, true));
  return out;
}
function changedFiles() {
  try {
    const a = execFileSync('git', ['diff', '--name-only', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const b = execFileSync('git', ['ls-files', '--others', '--exclude-standard'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return [...new Set((a + '\n' + b).split('\n').filter(Boolean))].filter((f) => fs.existsSync(f));
  } catch {
    return null;
  }
}

// ---------- waivers ----------
const WAIVE_RE = /anti-slop-ignore(-file)?\s+([A-Z0-9-]+(?:\s*,\s*[A-Z0-9-]+)*)\s*:?\s*([^*\n]*?)\s*(?:\*\/|-->|\}|$)/g;
function parseWaivers(lines) {
  const list = [];
  lines.forEach((line, i) => {
    WAIVE_RE.lastIndex = 0;
    let m;
    while ((m = WAIVE_RE.exec(line))) {
      for (const id of m[2].split(',').map((s) => s.trim())) {
        list.push({ id, file: !!m[1], line: i + 1, reason: (m[3] || '').trim(), used: false });
      }
    }
  });
  return list;
}

// ---------- text extraction for copy rules ----------
const CLASSY = /^[\w:\-[\]/.%#!@()=,&>+~*'"]+$/;
function looksLikeCode(s) {
  const t = s.trim();
  if (!t || !/[\p{L}]/u.test(t)) return true;
  if (/^(https?:|\/|\.\/|\.\.\/|#|@|[\w-]+\.(js|ts|css|svg|png|jpg|json)$)/.test(t)) return true;
  const toks = t.split(/\s+/);
  if (toks.length === 1 && /[-_:/.[\]]/.test(t)) return true;
  const classy = toks.filter((x) => CLASSY.test(x) && /[-:[\]/]/.test(x)).length;
  if (classy >= Math.max(1, toks.length / 2)) return true;
  if (/[{};]|=>|\(\)|\$\{/.test(t) && !/[.!?]$/.test(t)) return true;
  return false;
}
function textSegments(content, kind, rel) {
  const segs = [];
  const lineStarts = [0];
  for (let i = 0; i < content.length; i++) if (content[i] === '\n') lineStarts.push(i + 1);
  const lineAt = (idx) => {
    let lo = 0, hi = lineStarts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lineStarts[mid] <= idx) lo = mid; else hi = mid - 1; }
    return lo + 1;
  };
  const push = (text, idx, ctx) => { if (EMOJI.test(text) || !looksLikeCode(text)) segs.push({ text: text.replace(/\s+/g, ' ').trim(), line: lineAt(idx), ctx }); };

  if (kind === 'prose') {
    let inFence = false;
    content.split('\n').forEach((l, i) => {
      if (/^\s*```/.test(l)) { inFence = !inFence; return; }
      if (!inFence && l.trim()) segs.push({ text: l.replace(/^#+\s*|^\s*[-*]\s+/g, '').trim(), line: i + 1, ctx: /^#/.test(l) ? 'heading' : 'text' });
    });
    return segs;
  }
  if (kind === 'data') {
    if (!/(locale|i18n|lang|messages|translations|copy|content|strings)/i.test(rel)) return segs;
    const re = /:\s*"((?:[^"\\]|\\.){2,})"/g;
    let m;
    while ((m = re.exec(content))) push(m[1], m.index, 'string');
    return segs;
  }
  if (kind === 'markup' || kind === 'script' || kind === 'native') {
    // strip <style>/<script type=module> css blocks for markup? keep simple: text nodes + string literals
    const node = /[>}]([^<>{}]*[\p{L}\p{Emoji_Presentation}][^<>{}]*)(?=[<{])/gu;
    let m;
    while ((m = node.exec(content))) {
      const before = content.slice(Math.max(0, content.lastIndexOf('<', m.index)), m.index + 1);
      const tag = (before.match(/^<\s*([\w.-]+)/) || [])[1] || '';
      if (/^(style|script|code|pre)$/i.test(tag)) continue;
      push(m[1], m.index + 1, tagCtx(tag));
    }
    const str = /(["'`])((?:(?!\1)[^\\\n]|\\.){3,}?)\1/g;
    while ((m = str.exec(content))) {
      const s = m[2];
      if (!/\s/.test(s) && s.length < 25) continue;
      const pre = content.slice(Math.max(0, m.index - 40), m.index);
      if (/(import|from|require\(|className=|class=|class:|style=|href=|src=|d=|viewBox=|xmlns|@apply|clsx\(|cn\(|cva\(|tw`)\s*\{?\s*$/.test(pre)) continue;
      push(s, m.index + 1, /(title|label|heading|aria-label|placeholder|alt)\s*[:=]\s*\{?\s*$/i.test(pre) ? 'label' : 'string');
    }
    return segs;
  }
  return segs;
}
function tagCtx(tag) {
  if (/^h[1-6]$/i.test(tag)) return 'heading';
  if (/^(button|Button|a|Link|NavLink|li|label|option|summary|th|Badge|Tab|MenuItem)$/.test(tag)) return 'label';
  return 'text';
}

// ---------- CSS block helpers ----------
// Brace-depth CSS tokenizer: handles comments, strings, @media/@supports wrappers and CSS nesting.
// Each block carries only its own declarations plus `at` (the chain of enclosing at-rules/selectors) and `end`.
function cssBlocks(content) {
  const blocks = [];
  const stack = [];
  let buf = '';
  let i = 0;
  const n = content.length;
  while (i < n) {
    const ch = content[i];
    if (ch === '/' && content[i + 1] === '*') { const e = content.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n && content[j] !== ch && content[j] !== '\n') j += content[j] === '\\' ? 2 : 1;
      buf += content.slice(i, j + 1); i = j + 1; continue;
    }
    if (ch === '{') { stack.push({ selector: buf.trim(), body: '', index: i, at: stack.map((f) => f.selector) }); buf = ''; }
    else if (ch === ';') { buf += ch; if (stack.length) stack[stack.length - 1].body += buf; buf = ''; }
    else if (ch === '}') {
      const f = stack.pop();
      if (f) { f.body += buf; blocks.push({ selector: f.selector, body: f.body, index: f.index, end: i, at: f.at }); }
      buf = '';
    } else buf += ch;
    i++;
  }
  return blocks;
}
function styleSource(content, kind) {
  if (kind === 'style') return [{ text: content, offset: 0 }];
  const out = [];
  const re = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = re.exec(content))) out.push({ text: m[1], offset: m.index + m[0].indexOf('>') + 1 });
  // CSS-in-JS: styled.x`...`, styled(X)`...`, css`...`, keyframes`...`, createGlobalStyle`...`.
  // Interpolations become var(--i) (computed values); declaration-only bodies are wrapped in a selector so cssBlocks() can parse them.
  const tpl = /(\bstyled(?:\.\w+|\([^)]*\))(?:\.attrs\([^`]*?\))?|\bcss|\bkeyframes|\bcreateGlobalStyle)\s*`((?:[^`\\]|\\.)*)`/g;
  while ((m = tpl.exec(content))) {
    // same-length replacement keeps offsets (and so line numbers) exact
    const raw = m[2].replace(/\$\{[^}]*\}/g, (x) => { const t = x.length >= 8 ? 'var(--i)' : '0'; return t + x.slice(t.length).replace(/[^\n]/g, ' '); });
    const offset = m.index + m[0].indexOf('`') + 1;
    const prefix = m[1] === 'keyframes' ? '@keyframes x{' : /\{/.test(raw) && !/^\s*[\w-]+\s*:/.test(raw) ? '' : '.x{';
    out.push({ text: prefix ? prefix + raw + '}' : raw, offset: offset - prefix.length });
  }
  return out;
}
const SPACING_OK = new Set([0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96, 112, 120, 128, 144, 160, 192, 224, 256]);

// ---------- stock accent (COL-25) ----------
// Tailwind indigo, violet and purple 500-700, and blue 600, written as literal values.
const STOCK_HEX = /#(6366f1|4f46e5|4338ca|8b5cf6|7c3aed|6d28d9|a855f7|9333ea|7e22ce|2563eb)(?![0-9a-f])/i;
const STOCK_CLASS = /(?<![\w-])(?:(?:bg|text|border|ring)-(?:indigo|violet|purple)-(?:500|600|700)|bg-blue-600)(?![\w-])/;
// An accent, primary or brand token: CSS custom property, Sass variable or object key.
const ACCENT_TOKEN = /(?:^|[\s{;,(])(?:(?:--|\$)(?:color-)?(?:accent|primary|brand)(?:-(?:color|[567]00))?|["']?(?:accent|primary|brand)(?:Color)?["']?)\s*:\s*["']?(#[0-9a-f]{6}\b|(?:oklch|hsla?|rgba?)\([^)]*\)|\d{1,3}(?:\.\d+)?\s+\d{1,3}(?:\.\d+)?%\s+\d{1,3}(?:\.\d+)?%)/i;

function hslHex(h, s, l) {
  const f = (n) => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return `#${[f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;
}
function toOklch(value) {
  if (value.startsWith('#')) return oklchOf(value);
  const n = (value.match(/-?[\d.]+%?/g) || []).map((x) => (x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x)));
  if (n.length < 3 || n.some(Number.isNaN)) return null;
  if (/^oklch/i.test(value)) return n.slice(0, 3);
  if (/^rgb/i.test(value)) return oklchOf(`#${n.slice(0, 3).map((v) => Math.min(255, Math.round(v <= 1 && /%/.test(value) ? v * 255 : v)).toString(16).padStart(2, '0')).join('')}`);
  return oklchOf(hslHex(n[0], n[1], n[2]));
}
function stockAccentIn(line) {
  const hit = STOCK_CLASS.exec(line) || STOCK_HEX.exec(line);
  if (hit) return true;
  const token = ACCENT_TOKEN.exec(line);
  const lch = token && toOklch(token[1]);
  return !!lch && stockAccent(...lch);
}

// ---------- stock look bundle (COL-26) ----------
// Page-background tokens (custom property or Sass variable) and an accent; the color group matches ACCENT_TOKEN's.
const BG_TOKEN = /(?:^|[\s{;,(])(?:--|\$)(?:color-)?(?:bg|background|paper|canvas|page)(?:-color)?\s*:\s*["']?(#[0-9a-f]{6}\b|(?:oklch|hsla?|rgba?)\([^)]*\)|\d{1,3}(?:\.\d+)?\s+\d{1,3}(?:\.\d+)?%\s+\d{1,3}(?:\.\d+)?%)/i;
const COLOR_LITERAL = /#[0-9a-f]{6}\b|(?:oklch|hsla?|rgba?)\([^)]*\)/i;
const DISPLAY_SERIF = /\b(Playfair Display|Fraunces|Instrument Serif|DM Serif(?: Display| Text)?|Cormorant(?: Garamond)?|EB Garamond|Libre Baskerville|Libre Caslon(?: Display| Text)?|Newsreader|Gloock|Young Serif|Bodoni Moda|Tiempos(?: Headline)?|Canela|GT Sectra|Editorial New|PP Editorial(?: New)?)\b/;
const inRange = (v, lo, hi) => v >= lo && v <= hi;
const creamBg = ([l, c, h]) => l >= 0.92 && inRange(c, 0.008, 0.045) && inRange(h, 60, 100);
const darkBg = ([l, c]) => l <= 0.22 && c <= 0.03;
const terracotta = ([l, c, h]) => inRange(l, 0.45, 0.72) && inRange(c, 0.08, 0.18) && inRange(h, 28, 50);
const acidGreen = ([l, c, h]) => l >= 0.75 && c >= 0.18 && inRange(h, 110, 140);
const vermilion = ([l, c, h]) => inRange(l, 0.55, 0.72) && c >= 0.19 && inRange(h, 28, 42);
function usesSerif(content) {
  if (/\bfont-serif\b/.test(content) || DISPLAY_SERIF.test(content)) return true;
  for (const m of content.matchAll(/font-family\s*:\s*([^;}\n]+)|--font-[\w-]+\s*:\s*([^;}\n]+)/gi)) {
    if (/(^|,)\s*serif\s*(!important)?\s*$/i.test((m[1] || m[2]).replace(/["']/g, '').trim())) return true;
  }
  return false;
}

// ---------- small typographic trim (TYP-19), spaced letters (A11Y-12), age gate (TRU-09) ----------
const ENTITY_DOT = /&middot;|&#183;|&#xb7;/gi;
const ENTITY_ARROW = /&rarr;|&#8594;|&#x2192;/gi;
const stripTags = (s) => s.replace(/<[^>]*>/g, ' ').replace(ENTITY_DOT, '·').replace(ENTITY_ARROW, '→').replace(/&nbsp;/g, ' ');
const MIDDOT_LINE = /[\p{L}\p{N}][^·\n]*\s·\s[^·\n]*[\p{L}\p{N}][^·\n]*\s·\s[^·\n]*[\p{L}\p{N}]/u;
const ARROW_TEXT = /^\s*(→|↗|⟶|➝|->)|(→|↗|⟶|➝|->)\s*$/u;
const ARROW_ICON = /<(?:ArrowRight|ArrowUpRight|MoveRight|ArrowRightIcon|ArrowUpRightIcon)\b|data-lucide=["']arrow-(?:right|up-right)["']|\bi-lucide-arrow-(?:right|up-right)\b/;
const CAPTION = /^\s*[\p{Lu}\d][\p{Lu}\d&.'’-]+(?:\s[\p{Lu}\d][\p{Lu}\d&.'’-]+){0,2}\s[—–]\s[\p{L}\d]/u;
// 4+ single letters of one case separated by single spaces (ordinary, no-break or thin).
const SPACED_LETTERS = /(?<![\p{L}\p{N}])(?:\p{Lu}(?:[ \u00A0\u2009\u202F]\p{Lu}){3,}|\p{Ll}(?:[ \u00A0\u2009\u202F]\p{Ll}){3,})(?![\p{L}\p{N}])/u;
const DOB_FIELD = /autocomplete\s*=\s*["']bday|\b(?:name|id)\s*=\s*["'][^"']*(?:birth|dob|bday)|date of birth|birth ?date|\bbirthday\b|дат[аыу] рождения|день рождения|год рождения/i;
const DATA_FIELD = /type\s*=\s*["']email["']|autocomplete\s*=\s*["'](?:email|name|given-name|family-name|tel)["']|\bname\s*=\s*["'](?:e-?mail|first_?name|last_?name|full_?name|name|phone|tel)["']|newsletter|subscribe|подпис|рассылк/i;
const AGE_WORDING = /\b(?:1[89]|21)\s*\+|\bof (?:legal )?(?:drinking )?age\b|\bverify (?:your )?age\b|\bage verification\b|\bare you (?:over |at least )?(?:1[89]|21)\b|\byou must be (?:over |at least )?(?:1[89]|21)\b|подтвердите (?:свой )?возраст|(?:вам|мне) (?:уже )?есть 18|старше 18|не младше 18|18 лет/i;
function ageGateForms(content) {
  const out = [];
  const forms = [...content.matchAll(/<form\b[\s\S]*?<\/form>/gi)].map((m) => ({ text: m[0], index: m.index }));
  if (!forms.length && /\b(?:class|className|id)\s*=\s*["'][^"']*age[-_]?(?:gate|verif|check)/i.test(content)) forms.push({ text: content, index: content.search(/age[-_]?(?:gate|verif|check)/i) });
  for (const f of forms) {
    if (/type\s*=\s*["']password["']/i.test(f.text)) continue; // account sign-up, not an entry gate
    if (DOB_FIELD.test(f.text) && DATA_FIELD.test(f.text) && AGE_WORDING.test(stripTags(f.text))) out.push(f.index);
  }
  return out;
}

// ---------- scanning ----------
function scanFile(file, rules, ctx) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(process.cwd(), file).split(path.sep).join('/') || file;
  const kind = kindOf(file);
  const lines = content.split('\n');
  const findings = [];
  const lineAtIdx = (idx) => content.slice(0, idx).split('\n').length;
  const add = (id, tier, title, line, snippet, fix, extra = {}) =>
    findings.push({ id, tier, title, file: rel, line, snippet: (snippet || '').trim().slice(0, 160), fix, ...extra });

  const codeKinds = new Set(['style', 'markup', 'script', 'native']);
  // A11Y-02: a replacement counts only when this file defines one (a rule in another file does not cover it).
  const fileHasFocusVisible = /:focus-visible|focus-visible:/.test(content);
  const isStyle = kind === 'style';

  // @media print ranges (rules about on-screen text size do not apply there)
  const printLines = new Set();
  if (codeKinds.has(kind) && /@media[^{]*\bprint\b/.test(content)) {
    for (const src of styleSource(content, kind)) {
      for (const b of cssBlocks(src.text)) {
        if (/^@media[^{]*\bprint\b/.test(b.selector)) for (let l = lineAtIdx(src.offset + b.index); l <= lineAtIdx(src.offset + b.end); l++) printLines.add(l);
      }
    }
  }

  // line rules
  if (codeKinds.has(kind)) {
    lines.forEach((line, i) => {
      if (line.length > 2000) return;
      for (const r of rules.lineRules) {
        if (r.id === 'TYP-10' && printLines.has(i + 1)) continue;
        if (r.scope === 'style' && !(isStyle || /<style|style=|css`|styled\./.test(content))) continue;
        if (!r.re.test(line)) continue;
        if (r.unlessRe && r.unlessRe.test(line)) continue;
        add(r.id, r.tier, r.title, i + 1, line, r.fix);
      }
    });
  }

  // stock accent: one finding per file, so a themed component list does not repeat it on every line
  if (codeKinds.has(kind) || (kind === 'data' && /token|theme/i.test(rel))) {
    const hits = [];
    lines.forEach((line, i) => { if (line.length <= 2000 && !/gradient\(|\bfrom-\w+-\d/.test(line) && stockAccentIn(line)) hits.push(i); });
    if (hits.length) add('COL-25', 'R', `Stock blue-violet accent${hits.length > 1 ? ` (${hits.length} lines)` : ''}`, hits[0] + 1, lines[hits[0]], 'Choose the accent from the product (design-seed.mjs --count 3 --html), or waive with the brand source.');
  }

  // motion usage for project-level reduced-motion check
  if (codeKinds.has(kind) && /(transition\s*:|transition-(?:property|duration|all|colors|opacity|transform|shadow)|duration-\d+|animation|@keyframes|animate-|motion\.|framer-motion|useSpring|gsap)/.test(content)) ctx.usesMotion.push(rel);
  if (/prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion|reducedMotion|MotionConfig/.test(content)) ctx.handlesReducedMotion = true;
  {
    const am = /@keyframes|animation(-name)?\s*:|\banimate-(spin|pulse|bounce|ping)\b|framer-motion|<motion\.|\bgsap\b|useSpring|\.animate\(/.exec(content);
    if (codeKinds.has(kind) && am) ctx.animators.push({ rel, line: lineAtIdx(am.index), guarded: /prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion|reducedMotion|MotionConfig/.test(content) });
  }

  // fonts
  const ff = /font-family:\s*([^;}\n]+)/gi;
  let fm;
  while ((fm = ff.exec(content))) {
    const first = fm[1].split(',')[0].trim().replace(/['"]/g, '');
    if (first && !/^(var\(|inherit|initial|unset|system-ui|-apple-system|sans-serif|serif|monospace|ui-|BlinkMacSystemFont|emoji|math|cursive|fantasy)/i.test(first)) ctx.families.set(first, (ctx.families.get(first) || 0) + 1);
  }

  // CSS block rules
  for (const src of styleSource(content, kind)) {
    for (const b of cssBlocks(src.text)) {
      const line = lineAtIdx(src.offset + b.index);
      const body = b.body;
      if (b.at.some((a) => /prefers-reduced-motion\s*:\s*reduce/.test(a)) && /(^|,)\s*\*/.test(b.selector) && /(animation|transition)/.test(body)) ctx.globalReset = true;
      if (/text-transform:\s*uppercase/i.test(body)) {
        const ls = body.match(/letter-spacing:\s*([\d.]+)(em|px|rem)/i);
        const fs_ = body.match(/font-size:\s*([\d.]+)(px|rem)/i);
        const small = !fs_ || (fs_[2] === 'px' ? +fs_[1] <= 15 : +fs_[1] <= 0.95);
        if (ls && small && ((ls[2] === 'px' && +ls[1] >= 1) || (ls[2] !== 'px' && +ls[1] >= 0.05))) add('TYP-06', fs_ && !/var\(/.test(fs_[0]) ? 'R' : 'T', 'Uppercase + letter-spacing label (CSS block)', line, b.selector, 'Sentence case, weight 500, no tracking below 16px.');
      }
      if (/(^|,|\s)(html|body)(\s*,|\s*$)/.test(b.selector)) {
        const bgm = /(?:^|;|\s)background(?:-color)?\s*:\s*([^;]+)/i.exec(body);
        const lit = bgm && COLOR_LITERAL.exec(bgm[1]);
        const lch = lit && toOklch(lit[0]);
        if (lch) ctx.stock.bgs.push({ lch, file: rel, line, snippet: `${b.selector} { ${bgm[0].trim()} }` });
      }
      if (/(^|,|\s)(html|body|:root)(\s*,|\s*$)/.test(b.selector) && /overflow(-x)?:\s*hidden/i.test(body)) add('LAY-12', 'R', 'overflow-x: hidden on html/body (masks overflow bugs)', line, b.selector, 'Fix the overflowing element; overflow-x: clip only as a guard.');
      if (/^(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*$/.test(b.selector) && /(^|;|\s)(width|height|top|left|right|bottom|margin[\w-]*|padding[\w-]*)\s*:/i.test(body)) add('MOT-02', 'F', 'Keyframes animate layout properties', line, `${b.selector} { ${body.trim().slice(0, 80)} }`, 'Animate transform/opacity.');
      if (/outline(-style)?:\s*(none|0)\b/i.test(body)) {
        const focusSel = /:focus/.test(b.selector) || /^\*|button|input|a\b|select|textarea/.test(b.selector);
        const replaced = /box-shadow|border(-color)?:|outline:\s*\d|outline-color/.test(body);
        if (focusSel && !replaced && !fileHasFocusVisible) add('A11Y-02', 'F', 'Focus outline removed without a visible replacement', line, b.selector, ':focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }');
      }
      // spacing off-scale
      const sp = /(?:^|;|\s)(margin|padding|gap|row-gap|column-gap)(-[\w-]+)?\s*:\s*([^;]+)/gi;
      let sm;
      while ((sm = sp.exec(body))) {
        const computed = /\b(calc|clamp|min|max|var)\(/.test(sm[3]);
        for (const v of sm[3].matchAll(/(-?\d+(?:\.\d+)?)px/g)) {
          const n = Math.abs(+v[1]);
          ctx.inv.spacing.set(n, (ctx.inv.spacing.get(n) || 0) + 1);
          if (!computed && !(ctx.spacingScale || SPACING_OK).has(n)) add('SYS-01', 'R', 'Off-scale spacing value (CSS)', line, `${sm[1]}${sm[2] || ''}: ${sm[3].trim()}`, 'Snap to the spacing scale.');
        }
      }
    }
  }

  // Tailwind outline-none without replacement
  lines.forEach((line, i) => {
    if (/\boutline-none\b/.test(line) && !/(focus-visible:|focus:|focus-within:)(ring|outline|shadow|border)|box-shadow|\bring-\d/.test(line)) add('A11Y-02', 'F', 'Focus outline removed without a visible replacement', i + 1, line, 'Add focus-visible:ring-2 focus-visible:ring-offset-2 (or an outline).');
  });

  // bounce easing
  for (const m of content.matchAll(/cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/g)) {
    const y1 = +m[2], y2 = +m[4];
    if (y1 < 0 || y1 > 1 || y2 < 0 || y2 > 1) add('MOT-06', 'R', 'Overshoot / bounce easing', lineAtIdx(m.index), m[0], 'Strong ease-out: cubic-bezier(0.23, 1, 0.32, 1).');
  }

  // inventory (radius, shadow, font-size, weight, color)
  for (const m of content.matchAll(/border-radius:\s*([^;}\n]+)/gi)) bump(ctx.inv.radius, m[1].trim());
  for (const m of content.matchAll(/\brounded(-[a-z]{1,2})?-(none|sm|md|lg|xl|2xl|3xl|full|\[[^\]]+\])/g)) bump(ctx.inv.radius, m[0]);
  for (const m of content.matchAll(/box-shadow:\s*([^;}\n]+)/gi)) bump(ctx.inv.shadow, m[1].trim());
  for (const m of content.matchAll(/\bshadow-(sm|md|lg|xl|2xl|inner|\[[^\]]+\])/g)) bump(ctx.inv.shadow, m[0]);
  for (const m of content.matchAll(/font-size:\s*([^;}\n]+)/gi)) bump(ctx.inv.fontSize, m[1].trim());
  for (const m of content.matchAll(/\btext-(xs|sm|base|lg|xl|[2-9]xl|\[\d[^\]]*\])(?=[\s"'`])/g)) bump(ctx.inv.fontSize, m[0]);
  for (const m of content.matchAll(/font-weight:\s*(\d{3}|bold|normal)/gi)) bump(ctx.inv.weight, m[1]);
  for (const m of content.matchAll(/\bfont-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)\b/g)) bump(ctx.inv.weight, m[0]);
  for (const m of content.matchAll(/#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\([^)]*\)/g)) bump(ctx.inv.color, m[0].toLowerCase());

  // copy rules
  const segs = textSegments(content, kind, rel);
  for (const s of segs) {
    const t = s.text;
    if (!t) continue;
    for (const r of rules.copyRules) {
      if (r.kind === 'exact') {
        const k = t.toLowerCase().replace(/[.!→>›»\s]+$/u, '').trim();
        if (r.set.has(k)) ctx.ctas.push({ phrase: k, finding: { id: r.id, tier: r.tier, title: r.title, file: rel, line: s.line, snippet: t, fix: r.fix } });
        continue;
      }
      if (r.res.some((re) => re.test(t)) || r.pats.some((re) => re.test(t))) add(r.id, r.tier, r.title, s.line, t, r.fix);
    }
    const emoji = EMOJI;
    if (emoji.test(t)) {
      const onlyEmoji = t.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\u200d\ufe0f\s]/gu, '') === '';
      if (onlyEmoji && t.length <= 8) add('IMG-01', 'F', 'Emoji used as an icon', s.line, t, 'Use one icon set; emoji are never icons.');
      else if (s.ctx === 'heading' || s.ctx === 'label' || /^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)/u.test(t)) add('CPY-07', 'R', 'Emoji in heading, button, nav or list label', s.line, t, 'Remove; use an icon from the set only if it carries meaning.');
    }
    if (!/[\p{Script=Cyrillic}]/u.test(t) && t.length < 160 && (t.match(/\s—\s|\w—\w/g) || []).length >= 1 && kind !== 'prose') add('CPY-06', 'R', 'Em-dash rhythm in short UI/marketing copy', s.line, t, 'Use a period or comma.');
    if (kind !== 'prose' && t.length < 90 && /!\s*$/.test(t) && !/!=|!==/.test(t) && s.ctx !== 'string') add('CPY-10', 'R', 'Exclamation mark in UI copy', s.line, t, 'Neutral, informative copy.');
  }

  if (kind === 'markup' || kind === 'script') {
    // A11Y-12: a word typed with spaces between its letters, in visible text (not in JS string literals)
    for (const sg of segs) {
      if (sg.ctx === 'string') continue;
      const m = SPACED_LETTERS.exec(sg.text);
      if (m) add('A11Y-12', 'R', 'Letter-spacing made of spaces', sg.line, sg.text, `Type "${m[0].replace(/\s/g, '')}" and set letter-spacing in CSS; screen readers spell spaced letters out and page search misses them.`);
    }
    // TYP-19: the same small trim repeated across a page
    const dotLines = [], captions = [];
    lines.forEach((l, i) => {
      if (l.length > 2000) return;
      const t = stripTags(l);
      if (MIDDOT_LINE.test(t)) dotLines.push(i);
    });
    for (const sg of segs) if (sg.ctx !== 'string' && CAPTION.test(stripTags(sg.text))) captions.push(sg);
    if (dotLines.length >= 3) add('TYP-19', 'T', `Metadata joined by middle dots on ${dotLines.length} lines`, dotLines[0] + 1, lines[dotLines[0]], 'Use a plain sentence or a table; keep dotted lines for real catalog or bibliographic data.');
    if (captions.length >= 3) add('TYP-19', 'T', `"WORD — fragment" captions (${captions.length})`, captions[0].line, captions[0].text, 'Write the caption as a plain sentence.');
    if (kind === 'markup' || /<\w/.test(content)) {
      let links = 0, arrowed = 0, firstLine = 0;
      for (const m of content.matchAll(/<(a|button|Link|NavLink|Button)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
        const inner = m[2];
        const text = stripTags(inner).replace(/\s+/g, ' ').trim();
        if (!/[\p{L}\p{N}]/u.test(text)) continue;
        links++;
        if (ARROW_TEXT.test(text) || ARROW_ICON.test(inner)) { arrowed++; if (!firstLine) firstLine = lineAtIdx(m.index); }
      }
      if (links >= 4 && arrowed >= 3 && arrowed / links >= 0.6) add('TYP-19', 'T', `Arrow on ${arrowed} of ${links} links and buttons`, firstLine, `${arrowed}/${links} links or buttons end in an arrow`, 'Keep the arrow only on links that lead further in a flow (next step, "all works").');
    }
  }
  // TRU-09: an entry gate that also collects personal data or a signup
  if (kind === 'markup' || (kind === 'script' && /<form\b|age[-_]?(?:gate|verif)/i.test(content))) {
    for (const idx of ageGateForms(content)) add('TRU-09', 'R', 'Age gate combined with data collection in one form', lineAtIdx(idx), lines[lineAtIdx(idx) - 1], 'The gate is one sentence and one button; a subscription is separate and optional.');
  }
  // COL-26 inputs: page backgrounds, accents and a serif, gathered for the project-level check
  if (codeKinds.has(kind) || (kind === 'data' && /token|theme/i.test(rel))) {
    lines.forEach((line, i) => {
      if (line.length > 2000) return;
      const bg = BG_TOKEN.exec(line);
      const bgL = bg && toOklch(bg[1]);
      if (bgL) ctx.stock.bgs.push({ lch: bgL, file: rel, line: i + 1, snippet: line });
      const ac = ACCENT_TOKEN.exec(line);
      const acL = ac && toOklch(ac[1]);
      if (acL) ctx.stock.accents.push({ lch: acL, value: ac[1] });
    });
    if (!ctx.stock.serif && usesSerif(content)) ctx.stock.serif = true;
  }

  // tests, stories and fixtures: keep Floor, downgrade template-style findings to Taste
  if (/\.(test|spec|stories)\.[a-z]+$|(^|\/)(__tests__|__mocks__|fixtures?)\//i.test(rel)) for (const f of findings) if (f.tier === 'R') f.tier = 'T';
  return { findings, lines, rel };
}
function bump(map, k) { map.set(k, (map.get(k) || 0) + 1); }

// ---------- main ----------
function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { console.log(HELP); return 0; }
  if (opts.version) { console.log(VERSION); return 0; }
  if (opts.compare) return compareMain(opts, VERSION);
  if (opts.writing) return writingMain(opts, VERSION);
  const rules = loadRules();

  if (opts.format === 'rules') {
    const all = [...rules.lineRules.map((r) => ({ id: r.id, tier: r.tier, title: r.title })), ...rules.copyRules.map((r) => ({ id: r.id, tier: r.tier, title: r.title })), ...PROGRAMMATIC];
    const seen = new Set();
    for (const r of all.sort((a, b) => a.id.localeCompare(b.id))) {
      const k = r.id + r.title;
      if (seen.has(k)) continue;
      seen.add(k);
      console.log(`${r.tier}  ${r.id.padEnd(8)} ${r.title}`);
    }
    return 0;
  }

  const cfg = findConfig(opts.paths[0] || '.', opts.config);
  const ignoreRes = (cfg.ignorePaths || []).map(globToRe);
  const off = new Set(Object.entries(cfg.rules || {}).filter(([, v]) => v === 'off').map(([k]) => k));

  let files;
  if (opts.changed) {
    const ch = changedFiles();
    if (!ch) { console.error('--changed needs a git repository'); return 1; }
    files = collect(ch, ignoreRes, { ignoreFiles: true });
  } else {
    const roots = opts.paths.length ? opts.paths : ['.'];
    for (const r of roots) if (!fs.existsSync(r)) { console.error(`Not found: ${r}`); return 1; }
    files = collect(roots, ignoreRes);
  }

  const ctx = { animators: [], globalReset: false, spacingScale: Array.isArray(cfg.spacingScale) ? new Set(cfg.spacingScale) : null, usesMotion: [], handlesReducedMotion: false, families: new Map(), ctas: [], stock: { bgs: [], accents: [], serif: false }, inv: { spacing: new Map(), radius: new Map(), shadow: new Map(), fontSize: new Map(), weight: new Map(), color: new Map() } };

  let findings = [];
  const perFile = [];
  const scanErrors = [];
  for (const f of files) {
    try {
      const r = scanFile(f, rules, ctx);
      perFile.push(r);
      findings.push(...r.findings);
    } catch (e) {
      scanErrors.push({ file: f, error: e.message });
      console.error(`Could not scan ${f}: ${e.message}`);
    }
  }

  // repeated stock CTAs (one conventional use is fine)
  const ctasByFile = new Map();
  for (const c of ctx.ctas) { const k = c.finding.file; if (!ctasByFile.has(k)) ctasByFile.set(k, []); ctasByFile.get(k).push(c); }
  for (const list of ctasByFile.values()) if (list.length >= 2) list.forEach((c) => findings.push({ ...c.finding, title: `${c.finding.title} (${list.length} stock CTAs in this file)` }));

  // project-level rules
  if (ctx.usesMotion.length && !ctx.handlesReducedMotion) findings.push({ id: 'MOT-03', tier: 'F', title: 'Motion without any prefers-reduced-motion handling', file: ctx.usesMotion[0], line: 1, snippet: `${ctx.usesMotion.length} file(s) animate; none handle reduced motion`, fix: 'Add a reduced-motion path: fewer, gentler animations (keep opacity/color).' });
  if (ctx.handlesReducedMotion && !ctx.globalReset) {
    for (const a of ctx.animators) if (!a.guarded) findings.push({ id: 'MOT-21', tier: 'R', title: 'Animation in a file with no reduced-motion path (project has no global reset)', file: a.rel, line: a.line, snippet: 'animates; no prefers-reduced-motion / motion-reduce / useReducedMotion here', fix: 'Add a local reduced-motion path, or a global `@media (prefers-reduced-motion: reduce)` reset covering `*`.' });
  }
  // COL-26: one look made of default parts, reported once where the page background is set
  {
    const { bgs, accents, serif } = ctx.stock;
    const cream = bgs.find((b) => creamBg(b.lch)), dark = bgs.find((b) => darkBg(b.lch));
    const clay = accents.find((a) => terracotta(a.lch)), loud = accents.find((a) => acidGreen(a.lch) || vermilion(a.lch));
    const hit = cream && serif && clay ? { at: cream, what: `cream background + display serif + terracotta accent ${clay.value}` } : dark && loud ? { at: dark, what: `near-black background + ${acidGreen(loud.lch) ? 'acid-green' : 'vermilion'} accent ${loud.value}` } : null;
    if (hit) findings.push({ id: 'COL-26', tier: 'T', title: `Stock look as a bundle: ${hit.what}`, file: hit.at.file, line: hit.at.line, snippet: hit.at.snippet.trim().slice(0, 160), fix: 'Derive palette and type from the subject (materials, place, trade); if this look is chosen, say why in the Direction or waive with the brief.' });
  }
  if (ctx.families.size > 3) findings.push({ id: 'TYP-08', tier: 'R', title: 'More than 3 font families', file: '(project)', line: 0, snippet: [...ctx.families.keys()].join(', '), fix: '≤ 2 families (+ mono for code).' });

  // dedupe (same id+file+line)
  const seen = new Set();
  findings = findings.filter((f) => { const k = `${f.id}|${f.file}|${f.line}`; if (seen.has(k)) return false; seen.add(k); return true; });

  // waivers
  const byFile = new Map(perFile.map((p) => [p.rel, p]));
  const waiverIssues = [];
  for (const p of perFile) {
    p.waivers = /\.(md|txt)$/i.test(p.rel) ? [] : parseWaivers(p.lines);
    for (const w of p.waivers) {
      if (w.reason.length < 24) waiverIssues.push({ id: 'WAIVER', tier: 'R', title: `Waiver for ${w.id} needs a page-specific reason (>= 24 chars)`, file: p.rel, line: w.line, snippet: p.lines[w.line - 1], fix: 'anti-slop-ignore RULE-ID: reason' });
    }
  }
  const cfgWaive = cfg.waive || [];
  const allow = cfg.allow || {};
  findings = findings.filter((f) => {
    if (off.has(f.id) && f.tier !== 'F') return false;
    // project-specific value allow-list, e.g. { "TYP-07": ["font-weight: 800"], "SYS-01": ["13px"] } (never Floor)
    if (f.tier !== 'F' && (allow[f.id] || []).some((s) => (f.snippet || '').includes(s))) return false;
    const p = byFile.get(f.file);
    const cw = cfgWaive.find((w) => w.rule === f.id && (!w.path || globToRe(w.path).test(f.file)) && (!w.value || (f.snippet || '').includes(w.value)) && (w.reason || '').length >= 24);
    if (cw && f.tier !== 'F') { f.waived = cw.reason; return true; }
    if (!p) return true;
    const w = p.waivers.find((x) => x.id === f.id && x.reason.length >= 24 && (x.file || x.line === f.line || x.line === f.line - 1));
    if (!w) return true;
    w.used = true;
    if (f.tier === 'F') { waiverIssues.push({ id: 'WAIVER', tier: 'R', title: `Floor rule ${f.id} cannot be waived`, file: f.file, line: w.line, snippet: p.lines[w.line - 1], fix: 'Fix the issue instead.' }); return true; }
    f.waived = w.reason;
    return true;
  });
  for (const p of perFile) for (const w of p.waivers) if (!w.used && w.reason.length >= 24 && !/^(JS|TS|PY|TW|HTM|CSS)-/.test(w.id)) waiverIssues.push({ id: 'WAIVER', tier: 'T', title: `Unused waiver for ${w.id}`, file: p.rel, line: w.line, snippet: p.lines[w.line - 1], fix: 'Remove stale waivers.' });
  findings.push(...waiverIssues);

  findings = findings.filter((f) => TIER_RANK[f.tier] <= TIER_RANK[opts.minTier]);
  findings.sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier] || a.file.localeCompare(b.file) || a.line - b.line);

  const active = findings.filter((f) => !f.waived);
  const counts = { F: active.filter((f) => f.tier === 'F').length, R: active.filter((f) => f.tier === 'R').length, T: active.filter((f) => f.tier === 'T').length, waived: findings.length - active.length };
  // 3 = some files could not be read (the scan is incomplete); 2 = Floor findings or --strict Reflex findings
  const exit = counts.F > 0 || (opts.strict && counts.R > 0) ? 2 : scanErrors.length ? 3 : 0;
  if (scanErrors.length && opts.format !== 'json') console.error(`${scanErrors.length} file(s) could not be scanned; the result is incomplete.`);

  if (opts.format === 'inventory') { printInventory(ctx, files.length); return 0; }
  if (opts.format === 'json') { console.log(JSON.stringify({ version: VERSION, files: files.length, counts, scanErrors, findings }, null, 2)); return exit; }
  if (opts.format === 'sarif') { console.log(JSON.stringify(toSarif(findings, rules), null, 2)); return exit; }

  const shown = active.slice(0, opts.max);
  if (opts.format === 'brief') {
    for (const f of shown) console.log(`${f.tier} ${f.id} ${f.file}:${f.line} ${f.title}`);
    console.log(`-- ${files.length} files · Floor ${counts.F} · Reflex ${counts.R} · Taste ${counts.T}${counts.waived ? ` · waived ${counts.waived}` : ''}`);
    return exit;
  }
  let cur = null;
  for (const f of shown) {
    if (f.file !== cur) { cur = f.file; console.log(`\n${cur}`); }
    console.log(`  ${String(f.line).padStart(5)}  [${f.tier}] ${f.id}  ${f.title}`);
    if (f.snippet) console.log(`         ${f.snippet}`);
    console.log(`         fix: ${f.fix}`);
  }
  if (active.length > shown.length) console.log(`\n… ${active.length - shown.length} more (use --max or --json)`);
  console.log(`\nanti-slop ${VERSION}: ${files.length} files · ${TIER_NAME.F} ${counts.F} · ${TIER_NAME.R} ${counts.R} · ${TIER_NAME.T} ${counts.T}${counts.waived ? ` · waived ${counts.waived}` : ''}`);
  console.log(counts.F ? 'Floor findings must be fixed before shipping.' : 'No Floor findings. A clean scan is a floor, not proof of good design: look at the rendered UI.');
  return exit;
}

function printInventory(ctx, n) {
  const show = (name, map, limit = 40) => {
    const rows = [...map.entries()].sort((a, b) => b[1] - a[1]);
    console.log(`\n${name} (${rows.length} distinct)`);
    rows.slice(0, limit).forEach(([k, v]) => console.log(`  ${String(v).padStart(4)} × ${k}${v === 1 ? '   ← used once' : ''}`));
    if (rows.length > limit) console.log(`  … ${rows.length - limit} more`);
  };
  console.log(`anti-slop inventory · ${n} files`);
  show('Spacing px (margin/padding/gap in CSS)', new Map([...ctx.inv.spacing.entries()].map(([k, v]) => [`${k}px${SPACING_OK.has(k) ? '' : ' (off-scale)'}`, v])));
  show('Radius', ctx.inv.radius);
  show('Shadows', ctx.inv.shadow);
  show('Font sizes', ctx.inv.fontSize);
  show('Font weights', ctx.inv.weight);
  show('Font families', ctx.families);
  show('Colors (literals)', ctx.inv.color, 30);
  console.log('\nTargets: ~8 spacing steps, 2–3 radii, ≤ 2 shadows, 6–8 sizes, 2–3 weights, ≤ 2 families, colors via tokens.');
}

function toSarif(findings, rules) {
  const ids = [...new Set(findings.map((f) => f.id))];
  return {
    version: '2.1.0',
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    runs: [{
      tool: { driver: { name: 'anti-slop', version: VERSION, informationUri: 'https://github.com/xh4nz1x/anti-slop', rules: ids.map((id) => { const f = findings.find((x) => x.id === id); return { id, shortDescription: { text: f.title }, help: { text: f.fix } }; }) } },
      results: findings.map((f) => ({
        ruleId: f.id,
        level: f.tier === 'F' ? 'error' : f.tier === 'R' ? 'warning' : 'note',
        message: { text: `${f.title}. Fix: ${f.fix}` },
        locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: Math.max(1, f.line) } } }],
        ...(f.waived ? { suppressions: [{ kind: 'inSource', justification: f.waived }] } : {}),
      })),
    }],
  };
}

process.exitCode = main();
