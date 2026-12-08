#!/usr/bin/env node
// Rolls a starting design direction from a random seed, so that separate builds do not converge on one look.
// Colors follow a harmony scheme in OKLCH and text roles are adjusted until they pass contrast.
// Offline, zero dependencies, Node >= 24.
// Usage: node design-seed.mjs [--seed text] [--surface persuade|operate] [--brand #rrggbb] [--count n] [--json] [--html file]
import fs from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

function rng(seed) {
  let n = 0;
  const next = () => createHash('sha256').update(`${seed}:${n++}`).digest().readUInt32BE(0) / 2 ** 32;
  const between = (a, b) => a + next() * (b - a);
  const pick = (list) => list[Math.floor(next() * list.length)];
  const weighted = (list) => {
    let r = next() * list.reduce((s, x) => s + x[0], 0);
    for (const [w, v] of list) if ((r -= w) < 0) return v;
    return list.at(-1)[1];
  };
  return { next, between, pick, weighted };
}

// OKLCH -> linear sRGB (Ottosson's OKLab matrices).
function linear(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

export function hex(L, C, H) {
  let c = C, rgb = linear(L, c, H);
  while (c > 0 && rgb.some((v) => v < -0.0001 || v > 1.0001)) rgb = linear(L, (c = Math.max(0, c - 0.004)), H);
  const gamma = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
  return `#${rgb.map((v) => Math.round(gamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')}`;
}

const channels = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const luminance = (h) => { const [r, g, b] = channels(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export function oklchOf(h) {
  const [r, g, b] = channels(h);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
export const hueOf = (h) => oklchOf(h)[2];

// A saturated mid-tone blue-violet: the range of the stock framework accents that ship when nobody chose a color.
// Navy, pale tints and calmer blues fall outside it. slop-scan uses the same test.
export const stockAccent = (L, C, H) => L >= 0.45 && L <= 0.75 && C >= 0.17 && H >= 258 && H <= 305;

// Moves lightness away from the backgrounds until every ratio holds; falls back to black or white.
function readable(L, C, H, against, ratio) {
  const step = luminance(against[0]) > 0.18 ? -0.01 : 0.01;
  for (let l = L; l >= 0 && l <= 1; l += step) {
    const c = hex(l, C, H);
    if (against.every((bg) => contrast(c, bg) >= ratio)) return c;
  }
  return step < 0 ? '#000000' : '#ffffff';
}

// Yellows and limes turn muddy when darkened, so they are used bright, as fills with dark text on them.
export const muddyOnLight = (h) => h >= 55 && h < 135;
// Dark grounds tinted in these hues read as brown or khaki.
const muddyDark = (h) => h >= 25 && h < 150;
const GRAPHITE = 265;
// Violet to pink reads as the generated-page default, so it comes up only occasionally.
export const purplish = (h) => h >= 280 && h < 360;
const PURPLE_KEPT = 0.06;

// [weight, { name, offsets of the second hue from the first }]
const SCHEMES = [
  [15, { name: 'monochrome', offsets: [0] }],
  [24, { name: 'analogous', offsets: [30, -30, 45, -45] }],
  [20, { name: 'complementary', offsets: [180] }],
  [20, { name: 'split-complementary', offsets: [150, 210] }],
  [13, { name: 'triadic', offsets: [120, 240] }],
  [8, { name: 'experimental', offsets: [75, 95, 265, 285] }],
];

const BASES = {
  persuade: [[25, 'paper'], [28, 'white'], [14, 'tinted'], [18, 'drenched'], [15, 'dark']],
  operate: [[50, 'white'], [32, 'tinted'], [18, 'dark']],
};

const AXES = {
  persuade: {
    lead: ['oversized type is the picture', 'the real object, large, cropped by the viewport edge', 'a working demo of what the visitor came to do', 'the price or schedule table as the hero', 'a full-bleed photo slot with a calm area for text', 'a map or route of the place', 'a step-by-step timeline that starts on the first screen', 'a before and after comparison'],
    layout: ['asymmetric columns, about 7/5', 'one wide column with large section breaks', 'editorial grid with a side rail for facts', 'split screen: fixed facts beside scrolling content', 'horizontal bands of very different heights', 'ledger: ruled rows instead of cards'],
    type: ['condensed grotesque headlines, neutral text', 'high-contrast serif headlines, sans text', 'slab serif headlines, humanist sans text', 'one humanist sans, hierarchy by size only', 'wide grotesque headlines, compact text', 'text serif throughout, sans for controls'],
    shape: ['square corners and hairline rules', 'small radius (4px), solid blocks', 'large radius (16px) on few big surfaces', 'pill controls, square surfaces', 'cut or notched corners on one repeated element'],
    detail: ['numbered index of sections from the product vocabulary', 'a stamp or seal for one hard fact', 'hand-drawn style underline or circle on one phrase', 'tabular figures set very large', 'a pattern taken from a material of the product', 'captions and annotations pointing at the real object'],
  },
  operate: {
    layout: ['table first, detail panel on the right', 'queue columns by status', 'timeline by hour with rows per person', 'master list and detail', 'map or zone view beside a compact list'],
    type: ['neutral sans, tabular figures', 'humanist sans, roomy rows', 'compact grotesque, mono for identifiers'],
    shape: ['square corners and hairline rules', 'small radius (4px)', 'medium radius (8px), no shadows'],
    detail: ['a route line linking related items', 'a status vocabulary with its own marks', 'a time ruler repeated across views', 'capacity shown as countable units'],
  },
};

// Rolls for one concept round: later ones are redrawn until lead, layout and base differ from the earlier ones.
export function concepts(seed, count, options) {
  const rolls = [roll(seed, options)];
  const key = (d) => [d.direction.lead ?? d.direction.layout, d.direction.layout, d.base];
  for (let n = 2; rolls.length < count; n++) {
    const next = roll(`${seed}-${n}`, options);
    const clash = rolls.some((d) => key(d)[0] === key(next)[0] || (key(d)[1] === key(next)[1] && key(d)[2] === key(next)[2]));
    if (!clash || n > 60) rolls.push(next);
  }
  return rolls;
}

export function roll(seed, { surface = 'persuade', brand } = {}) {
  if (!AXES[surface]) throw new Error(`unknown surface "${surface}"`);
  if (brand && !/^#[0-9a-f]{6}$/i.test(brand)) throw new Error('--brand needs #rrggbb');
  const r = rng(`${surface}:${seed}`);
  const scheme = r.weighted(SCHEMES);
  const allowPurple = r.next() < PURPLE_KEPT;
  let hue, second;
  for (let i = 0; i < 40; i++) {
    hue = brand ? hueOf(brand) : r.between(0, 360);
    second = (hue + r.pick(scheme.offsets) + 360) % 360;
    // A brand hue is given, so only the second hue can be redrawn.
    if (allowPurple || (!purplish(second) && (brand || !purplish(hue)))) break;
  }
  const base = r.weighted(BASES[surface]);
  const lead = scheme.name === 'monochrome' ? hue : second;
  const ground = base === 'drenched' && muddyDark(hue) ? 'dark' : base;
  const dark = ground === 'dark' || ground === 'drenched';
  const bright = muddyOnLight(lead);
  const [bgL, bgC] = { white: [0.99, 0.003], paper: [0.972, 0.01], tinted: [0.955, 0.018], dark: [0.19, 0.014], drenched: [0.34, 0.095] }[ground];
  const bgHue = ground === 'dark' && muddyDark(hue) ? GRAPHITE : ground === 'paper' ? r.between(70, 95) : hue;
  const bg = hex(bgL, bgC, bgHue);
  const surf = hex(dark ? bgL + 0.05 : Math.min(1, bgL + 0.025), dark ? bgC : bgC * 0.6, bgHue);
  const grounds = [bg, surf];
  const text = readable(dark ? 0.96 : 0.24, 0.015, bgHue, grounds, 7);
  const muted = readable(dark ? 0.8 : 0.48, 0.022, bgHue, grounds, 4.5);
  const limeCap = lead >= 105 && lead < 150;
  let accent, link, edge;
  if (bright) {
    accent = hex(limeCap ? 0.87 : 0.85, limeCap ? 0.14 : 0.16, lead);
    link = dark ? readable(0.85, 0.13, lead, grounds, 4.5) : text;
    edge = dark ? accent : text;
  } else {
    let chroma = dark ? r.between(0.13, 0.16) : r.between(0.17, 0.21);
    // Without a brand, a blue-violet accent is calmed so the seed never hands out the stock one.
    if (!brand && lead >= 250 && lead <= 310) chroma = Math.min(chroma, 0.15);
    accent = readable(dark ? 0.76 : 0.57, chroma, lead, grounds, 4.5);
    link = accent;
    edge = accent;
  }
  const onAccent = contrast('#ffffff', accent) >= contrast('#141414', accent) ? '#ffffff' : '#141414';

  // The large color area: a soft wash or a deep panel on light grounds, a light sheet on drenched ones.
  const second2 = scheme.name === 'monochrome' ? hue : second;
  const tone = ground === 'drenched' ? 'sheet' : ground === 'dark' ? 'raised' : r.weighted([[60, 'soft'], [40, 'deep']]);
  const deepHue = [second2, hue].find((h) => !muddyDark(h)) ?? GRAPHITE;
  const block = {
    soft: () => (bright ? hex(0.905, limeCap ? 0.1 : 0.115, lead) : hex(0.925, 0.05, hue)),
    deep: () => hex(0.33, deepHue === GRAPHITE ? 0.02 : 0.085, deepHue),
    raised: () => hex(0.28, muddyDark(second2) ? 0.015 : 0.06, muddyDark(second2) ? GRAPHITE : second2),
    sheet: () => hex(0.95, 0.018, bgHue),
  }[tone]();
  const onBlock = readable(tone === 'deep' || tone === 'raised' ? 0.97 : 0.24, 0.015, bgHue, [block], 7);
  const supportHue = scheme.name === 'monochrome' ? hue : bright ? hue : second;
  const support = muddyOnLight(supportHue) ? hex(0.84, 0.13, supportHue) : hex(dark ? 0.74 : 0.64, 0.12, supportHue);
  const control = readable(dark ? 0.6 : 0.65, 0.022, bgHue, grounds, 3);
  const line = hex(dark ? bgL + 0.14 : bgL - 0.085, bgC, bgHue);
  return {
    seed: String(seed),
    surface,
    scheme: scheme.name,
    base: ground,
    hues: { first: Math.round(hue) % 360, second: Math.round(scheme.name === 'monochrome' ? hue : second) % 360 },
    colors: { bg, surface: surf, text, muted, accent, 'on-accent': onAccent, 'accent-border': edge, link, block, 'on-block': onBlock, support, 'control-border': control, line },
    direction: Object.fromEntries(Object.entries(AXES[surface]).map(([k, v]) => [k, r.pick(v)])),
  };
}

const format = (d) => [
  `seed ${d.seed} · ${d.surface} · ${d.scheme} · ${d.base} base · hues ${d.hues.first}/${d.hues.second}`,
  ':root {',
  ...Object.entries(d.colors).map(([k, v]) => `  --${k}: ${v};`),
  '}',
  ...Object.entries(d.direction).map(([k, v]) => `${k}: ${v}`),
].join('\n');

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ratio = (a, b) => `${(Math.floor(contrast(a, b) * 10) / 10).toFixed(1)}:1`;

// One page with every concept side by side, so a person can choose a palette by looking at it.
export function sheet(rolls) {
  const card = (d, i) => {
    const c = d.colors;
    const vars = Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(';');
    const checks = [['Text', c.text, c.bg], ['Muted text', c.muted, c.bg], ['Link', c.link, c.bg], ['Button label', c['on-accent'], c.accent], ['Text on block', c['on-block'], c.block]];
    return `<section style="${vars}" aria-labelledby="c${i}">
<h2 id="c${i}">Option ${String.fromCharCode(65 + i)}</h2>
<p class="muted">${escapeHtml(d.scheme)}, ${escapeHtml(d.base)} base, seed ${escapeHtml(d.seed)}</p>
<div class="surface"><p>Body text on a surface. Prices, dates and long names have to stay readable: 1 234,50 · 09:00–18:30.</p>
<p class="muted">Muted text for captions and hints.</p>
<p><a href="#c${i}">A link in running text</a></p>
<span class="button">Primary action</span> <span class="field">Input value</span></div>
<div class="block"><p>A large color area.</p><span class="dot" aria-hidden="true"></span></div>
<ul class="swatches">${['bg', 'surface', 'text', 'accent', 'block', 'support'].map((k) => `<li><span style="background:${c[k]}"></span>${k} ${c[k]}</li>`).join('')}</ul>
<dl>${checks.map(([name, a, b]) => `<dt>${name}</dt><dd>${ratio(a, b)}</dd>`).join('')}</dl>
<p class="muted">${Object.entries(d.direction).map(([k, v]) => `${k}: ${escapeHtml(v)}`).join('<br>')}</p>
</section>`;
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Palette options</title>
<style>
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; }
main { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); }
section { background: var(--bg); color: var(--text); padding: 24px; min-width: 0; overflow-wrap: anywhere; }
h1 { font-size: 20px; margin: 0; padding: 16px 24px; }
h2 { font-size: 40px; line-height: 1.1; margin: 0; }
a { color: var(--link); }
a:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
.muted { color: var(--muted); }
.surface { background: var(--surface); border: 1px solid var(--line); padding: 16px; }
.button, .field { display: inline-block; padding: 10px 16px; margin: 4px 0; }
.button { background: var(--accent); color: var(--on-accent); border: 1px solid var(--accent-border); }
.field { background: var(--bg); border: 1px solid var(--control-border); }
.block { background: var(--block); color: var(--on-block); padding: 24px 16px; margin-block: 16px; }
.dot { display: block; width: 48px; height: 8px; background: var(--support); }
.swatches { list-style: none; padding: 0; font-size: 14px; }
.swatches span { display: inline-block; width: 24px; height: 16px; margin-right: 8px; border: 1px solid var(--control-border); vertical-align: middle; }
dl { display: grid; grid-template-columns: 1fr auto; gap: 4px 16px; font-variant-numeric: tabular-nums; }
dd { margin: 0; }
</style>
</head>
<body>
<h1>Choose a palette</h1>
<main>
${rolls.map(card).join('\n')}
</main>
</body>
</html>
`;
}

function main(argv) {
  const o = { surface: 'persuade', count: 1 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') o.json = true;
    else if (['--seed', '--surface', '--brand', '--count', '--html'].includes(a) && argv[i + 1] !== undefined) o[a.slice(2)] = argv[++i];
    else if (a === '--help' || a === '-h') { console.log('Usage: node design-seed.mjs [--seed text] [--surface persuade|operate] [--brand #rrggbb] [--count 1-6] [--json] [--html file]'); return 0; }
    else { console.error(`unknown or incomplete argument: ${a}`); return 1; }
  }
  const count = Number(o.count);
  if (!Number.isInteger(count) || count < 1 || count > 6) { console.error('--count must be 1-6'); return 1; }
  const first = o.seed ?? randomBytes(4).toString('hex');
  try {
    const rolls = concepts(first, count, o);
    if (o.html) fs.writeFileSync(o.html, sheet(rolls));
    console.log(o.json ? JSON.stringify(count === 1 ? rolls[0] : rolls, null, 2) : `${rolls.map(format).join('\n\n')}\n\nProportion: mostly --bg, one or two large --block areas, --accent only on actions. Buttons: --accent fill, --on-accent text, add a 1px --accent-border when it differs from --accent. Accent-colored text uses --link. --support is decoration, never text. On --block use --on-block. Status colors and hover states are yours to derive and check.`);
  } catch (e) { console.error(e.message); return 1; }
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
