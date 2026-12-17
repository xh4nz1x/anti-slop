#!/usr/bin/env node
// anti-slop concept compare: checks that 2–3 concept previews differ in more than color.
// Renders each preview, measures eight non-color axes (hero, section forms, type, material, density,
// graphic language, content presentation, page length) plus color, and reports which axes differ per pair.
// Optional dependency: playwright or playwright-core (+ Chromium), resolved like render-check.
// Usage: node concept-compare.mjs <a.html|url> <b.html|url> [c.html|url] [--width 1440] [--min-axes 4] [--json] [--out dir]
// Exit: 0 = every pair differs on at least --min-axes non-color axes, 2 = a pair differs too little
//       (typically "same layout, new palette"), 3 = Playwright/browser unavailable, 1 = error.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

export const AXES = ['hero', 'sections', 'type', 'material', 'density', 'graphic', 'presentation', 'length'];

function parseArgs(argv) {
  const o = { targets: [], width: 1440, minAxes: 4, format: 'text', out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--width') o.width = Number(argv[++i]);
    else if (a === '--min-axes') o.minAxes = Number(argv[++i]);
    else if (a === '--json') o.format = 'json';
    else if (a === '--out') o.out = argv[++i];
    else if (a === '-h' || a === '--help') o.help = true;
    else o.targets.push(a);
  }
  return o;
}

async function loadChromium() {
  const req = createRequire(path.join(process.cwd(), 'noop.js'));
  for (const name of ['playwright', 'playwright-core']) {
    for (const spec of [() => name, () => pathToFileURL(req.resolve(name)).href]) {
      try { const m = await import(spec()); const c = m.chromium || m.default?.chromium; if (c) return c; } catch { /* try next */ }
    }
  }
  return null;
}

// Runs inside the page. Returns raw measurements only.
function measure() {
  const vw = innerWidth, vh = innerHeight;
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const isMedia = (el) => /^(IMG|VIDEO|CANVAS|SVG|PICTURE)$/i.test(el.tagName) || getComputedStyle(el).backgroundImage.includes('url(');
  const docH = document.documentElement.scrollHeight;
  const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b, a = 1] = m.map(Number); if (a < 0.5) return null; return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const hue = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; let [r, g, b, a = 1] = m.map(Number); if (a < 0.5) return null; r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.08) return null; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(((h * 60) + 360) % 360); };

  // Hero: grid sampling of the first screen.
  let media = 0, total = 0, mediaX = 0;
  for (let gx = 0; gx < 24; gx++) for (let gy = 0; gy < 14; gy++) {
    total++;
    let el = document.elementFromPoint((gx + 0.5) * vw / 24, (gy + 0.5) * vh / 14);
    for (let k = 0; el && k < 6; k++, el = el.parentElement) if (isMedia(el)) { media++; mediaX += (gx + 0.5) / 24; break; }
  }
  const h1 = [...document.querySelectorAll('h1')].find(vis);
  const hr = h1?.getBoundingClientRect();
  const h1s = h1 ? getComputedStyle(h1) : null;
  const body = getComputedStyle(document.body);
  const p = [...document.querySelectorAll('p, li')].find(vis);
  const ps = p ? getComputedStyle(p) : body;
  const hero = {
    mediaShare: media / total,
    mediaCenterX: media ? mediaX / media : null,
    titleX: hr ? (hr.left + hr.width / 2) / vw : null,
    titleY: hr ? (hr.top + hr.height / 2) / vh : null,
    titleW: hr ? hr.width / vw : null,
    titleSize: h1s ? parseFloat(h1s.fontSize) : null,
  };

  // Sections: top-level blocks of main (or body), classified by form.
  const root = document.querySelector('main') || document.body;
  let blocks = [...root.children].filter(vis);
  if (blocks.length === 1 && blocks[0].children.length > 2) blocks = [...blocks[0].children].filter(vis);
  const formOf = (el) => {
    const r = el.getBoundingClientRect();
    // Columns: the most siblings side by side (vertically overlapping), among direct children or the children of
    // one child, so headings nested inside cards don't count as columns.
    const rowMax = (list) => {
      const boxes = list.filter(vis).map((k) => k.getBoundingClientRect()).filter((b) => b.width >= r.width * 0.12 && b.height >= 24).sort((a, b) => a.top - b.top);
      let best = boxes.length ? 1 : 0;
      for (const b of boxes) best = Math.max(best, boxes.filter((o) => o.top < b.bottom - 8 && o.bottom > b.top + 8).length);
      return best;
    };
    const cols = Math.max(1, rowMax([...el.children]), ...[...el.children].map((c) => rowMax([...c.children])));
    const ownMedia = [...el.querySelectorAll('img, video, canvas, svg, picture, [style*="background-image"]')].filter(vis);
    const mediaArea = ownMedia.reduce((s, m) => { const b = m.getBoundingClientRect(); return s + b.width * b.height; }, 0) / Math.max(1, r.width * r.height);
    if (el.querySelector('table')) return 'table';
    if (el.querySelector('form, input, select')) return 'form';
    if (mediaArea > 0.6 && r.width > vw * 0.9) return 'full-media';
    if (getComputedStyle(el).overflowX.match(/auto|scroll/) || el.querySelector('[style*="overflow-x"], .scroller')) return 'horizontal';
    if (cols >= 4) return 'grid-4+';
    if (cols === 3) return 'grid-3';
    if (cols === 2) return mediaArea > 0.2 ? 'split-media' : 'split-text';
    if (el.querySelectorAll('li').length >= 4) return 'list';
    return mediaArea > 0.3 ? 'media' : 'text';
  };
  const forms = blocks.map(formOf);

  // Type.
  const fam = (s) => s.fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
  const heads = [...document.querySelectorAll('h1, h2, h3')].filter(vis).map((h) => getComputedStyle(h));
  const type = {
    display: h1s ? fam(h1s) : heads[0] ? fam(heads[0]) : fam(body),
    text: fam(ps),
    ratio: h1s ? parseFloat(h1s.fontSize) / parseFloat(ps.fontSize) : 1,
    upper: heads.length ? heads.filter((s) => s.textTransform === 'uppercase').length / heads.length : 0,
    weight: h1s ? Number(h1s.fontWeight) : 400,
    serif: /serif|georgia|times|garamond|playfair|lora|merriweather|antiqua|baskerville/i.test((h1s || body).fontFamily) && !/sans/i.test((h1s || body).fontFamily),
    tracking: h1s ? (parseFloat(h1s.letterSpacing) || 0) / parseFloat(h1s.fontSize) : 0,
  };

  // Material, graphic language, density.
  const all = [...document.body.querySelectorAll('*')].filter(vis);
  const count = (sel) => [...document.querySelectorAll(sel)].filter(vis).length;
  let radii = [], borders = 0, shadows = 0, chars = 0;
  for (const el of all) {
    const s = getComputedStyle(el);
    const rad = parseFloat(s.borderTopLeftRadius); if (rad > 0 && el.getBoundingClientRect().width > 40) radii.push(Math.min(rad, 64));
    if (parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderBottomWidth) > 0) borders++;
    if (s.boxShadow !== 'none') shadows++;
    for (const n of el.childNodes) if (n.nodeType === 3) chars += n.textContent.trim().length;
  }
  radii.sort((a, b) => a - b);
  const bgArea = new Map();
  for (const el of all) {
    const c = getComputedStyle(el).backgroundColor; const l = lum(c); if (l === null) continue;
    const r = el.getBoundingClientRect(); bgArea.set(c, (bgArea.get(c) || 0) + r.width * r.height);
  }
  const bgs = [...bgArea.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c]) => c);
  const accents = [...document.querySelectorAll('a, button')].filter(vis).map((e) => getComputedStyle(e)).flatMap((s) => [s.backgroundColor, s.color]).map(hue).filter((h) => h !== null);
  return {
    hero,
    forms,
    type,
    material: { img: count('img, picture'), svg: count('svg'), video: count('video'), canvas: count('canvas'), bgImages: all.filter((e) => getComputedStyle(e).backgroundImage.includes('url(')).length },
    graphic: { radius: radii.length ? radii[Math.floor(radii.length / 2)] : 0, borders: borders / Math.max(1, all.length), shadows: shadows / Math.max(1, all.length) },
    density: { charsPerScreen: chars / Math.max(1, docH / vh), sectionsPerScreen: blocks.length / Math.max(1, docH / vh) },
    length: docH / vh,
    color: { bgLum: bgs.map(lum), bgHue: bgs.map(hue).filter((h) => h !== null), accentHue: accents.length ? accents.sort((a, b) => a - b)[Math.floor(accents.length / 2)] : null },
  };
}

// Pure comparison, testable without a browser. Each axis returns a difference in 0..1.
const clamp = (x) => Math.max(0, Math.min(1, x));
const rel = (a, b) => (a === null || b === null) ? 0 : clamp(Math.abs(a - b) / Math.max(1e-6, Math.max(Math.abs(a), Math.abs(b))));
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function heroShape(h) {
  if (h.mediaShare > 0.7) return 'full-bleed';
  if (h.mediaShare < 0.12) return h.titleSize >= 64 ? 'type-led' : 'text';
  if (h.mediaCenterX !== null && h.titleX !== null && Math.abs(h.mediaCenterX - h.titleX) > 0.25) return h.titleX < h.mediaCenterX ? 'split-text-left' : 'split-text-right';
  return 'object-centred';
}
const hueDiff = (a, b) => (a === null || b === null) ? 0 : Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) / 180;

export function compareFeatures(a, b) {
  const axes = {
    hero: heroShape(a.hero) !== heroShape(b.hero) ? 1 : clamp(Math.abs((a.hero.mediaShare ?? 0) - (b.hero.mediaShare ?? 0)) * 2 + Math.abs((a.hero.titleY ?? 0) - (b.hero.titleY ?? 0))),
    sections: a.forms.length + b.forms.length ? editDistance(a.forms, b.forms) / Math.max(a.forms.length, b.forms.length) : 0,
    type: clamp((a.type.display !== b.type.display ? 0.5 : 0) + (a.type.serif !== b.type.serif ? 0.3 : 0) + rel(a.type.ratio, b.type.ratio) + Math.abs(a.type.upper - b.type.upper) * 0.5 + (Math.abs(a.type.weight - b.type.weight) >= 300 ? 0.3 : 0)),
    material: (() => { const ka = ['img', 'svg', 'video', 'canvas', 'bgImages']; const ta = ka.reduce((s, k) => s + a.material[k], 0) || 1; const tb = ka.reduce((s, k) => s + b.material[k], 0) || 1; return clamp(ka.reduce((s, k) => s + Math.abs(a.material[k] / ta - b.material[k] / tb), 0) / 1.2); })(),
    density: clamp(Math.max(rel(a.density.charsPerScreen, b.density.charsPerScreen), rel(a.density.sectionsPerScreen, b.density.sectionsPerScreen))),
    graphic: clamp(Math.abs(a.graphic.radius - b.graphic.radius) / 16 + Math.abs(a.graphic.borders - b.graphic.borders) * 4 + Math.abs(a.graphic.shadows - b.graphic.shadows) * 4),
    presentation: (() => { const sa = new Set(a.forms), sb = new Set(b.forms); const inter = [...sa].filter((x) => sb.has(x)).length; const uni = new Set([...sa, ...sb]).size || 1; return 1 - inter / uni; })(),
    length: rel(a.length, b.length),
  };
  const color = clamp(Math.max(hueDiff(a.color.accentHue, b.color.accentHue), ...a.color.bgLum.slice(0, 2).map((l, i) => Math.abs((l ?? 0) - (b.color.bgLum[i] ?? 0)))));
  return { axes, color };
}

export const THRESHOLD = { hero: 0.5, sections: 0.4, type: 0.35, material: 0.3, density: 0.3, graphic: 0.3, presentation: 0.4, length: 0.3 };

export function verdict(features, names, minAxes = 4) {
  const pairs = [];
  for (let i = 0; i < features.length; i++) for (let j = i + 1; j < features.length; j++) {
    const { axes, color } = compareFeatures(features[i], features[j]);
    const differing = AXES.filter((k) => axes[k] >= THRESHOLD[k]);
    const ok = differing.length >= minAxes;
    pairs.push({ a: names[i], b: names[j], axes, color, differing, ok, colorOnly: !ok && color >= 0.25 });
  }
  return { ok: pairs.every((p) => p.ok), pairs, minAxes };
}

function heroLabel(f) { return heroShape(f.hero); }

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || o.targets.length < 2 || o.targets.length > 3) {
    console.log('Usage: node concept-compare.mjs <a.html|url> <b.html|url> [c.html|url] [--width 1440] [--min-axes 4] [--json] [--out dir]');
    return o.help ? 0 : 1;
  }
  const chromium = await loadChromium();
  if (!chromium) { console.error('concept-compare: Playwright not found. Install playwright (or playwright-core) in the project, then retry.'); return 3; }
  let browser;
  try { browser = await chromium.launch(); } catch (e) { console.error(`concept-compare: browser unavailable (${e.message.split('\n')[0]})`); return 3; }
  const features = [];
  try {
    for (const t of o.targets) {
      const url = /^https?:\/\//.test(t) ? t : pathToFileURL(path.resolve(t)).href;
      const page = await browser.newPage({ viewport: { width: o.width, height: o.width <= 430 ? 844 : 900 } });
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForTimeout(400);
      features.push(await page.evaluate(measure));
      if (o.out) { fs.mkdirSync(o.out, { recursive: true }); await page.screenshot({ path: path.join(o.out, `${path.basename(t).replace(/\W+/g, '_')}-${o.width}.png`) }); }
      await page.close();
    }
  } finally { await browser.close(); }
  const names = o.targets.map((t) => path.basename(t));
  const v = verdict(features, names, o.minAxes);
  if (o.format === 'json') { console.log(JSON.stringify({ ...v, features }, null, 2)); return v.ok ? 0 : 2; }
  features.forEach((f, i) => console.log(`${names[i]}: hero ${heroLabel(f)}, sections ${f.forms.join(' → ')}, display ${f.type.display}${f.type.serif ? ' (serif)' : ''}, ratio ${f.type.ratio.toFixed(1)}, ${f.length.toFixed(1)} screens`));
  for (const p of v.pairs) {
    const list = AXES.map((k) => `${k} ${p.axes[k].toFixed(2)}${p.axes[k] >= THRESHOLD[k] ? '*' : ''}`).join(', ');
    console.log(`\n${p.a} ↔ ${p.b}: ${p.ok ? 'differ' : 'TOO SIMILAR'} on ${p.differing.length}/${AXES.length} axes (need ${o.minAxes}); color ${p.color.toFixed(2)}`);
    console.log(`  ${list}`);
    if (p.colorOnly) console.log('  The difference is mostly color. Change composition, type, material or content presentation, not only the palette.');
  }
  console.log('\nMeasured differences are a floor, not a quality score: concepts can differ and still be weak. Review them visually.');
  return v.ok ? 0 : 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().then((c) => { process.exitCode = c; }).catch((e) => { console.error(e.stack || e.message); process.exitCode = 1; });
}
