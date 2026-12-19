#!/usr/bin/env node
// anti-slop render check: verifies the *rendered* UI at several widths.
// Optional dependency: playwright or playwright-core (+ a Chromium/Chrome). Nothing else.
// Usage: node render-check.mjs <url|file.html> [--widths 320,390,768,1024,1440,1920]
//        [--out dir] [--theme light|dark|both] [--json] [--brief] [--no-focus] [--no-axe] [--no-integrity] [--no-adapt] [--no-behavior] [--integrity-limits sizes=10,colors=12,radii=4,shadows=3]
// Exit: 0 = no Floor findings, 2 = Floor findings, 3 = Playwright/browser unavailable, 1 = error.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DEFAULT_WIDTHS = [320, 390, 768, 1024, 1440, 1920];
const HEIGHT_FOR = (w) => (w <= 430 ? 844 : w <= 1024 ? 1024 : w <= 1440 ? 900 : 1080);

function parseArgs(argv) {
  const o = { target: null, widths: DEFAULT_WIDTHS, out: null, theme: 'light', format: 'text', focus: true, axe: true, integrity: true, adapt: true, behavior: true, limits: { sizes: 10, colors: 12, radii: 4, shadows: 3 } };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--widths') o.widths = argv[++i].split(',').map(Number).filter(Boolean);
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--theme') o.theme = argv[++i];
    else if (a === '--json') o.format = 'json';
    else if (a === '--brief') o.format = 'brief';
    else if (a === '--no-focus') o.focus = false;
    else if (a === '--no-axe') o.axe = false;
    else if (a === '--no-integrity') o.integrity = false;
    else if (a === '--no-adapt') o.adapt = false;
    else if (a === '--no-behavior') o.behavior = false;
    else if (a === '--integrity-limits') for (const kv of (argv[++i] || '').split(',')) { const [k, v] = kv.split('='); if (k in o.limits && Number(v) > 0) o.limits[k] = Number(v); }
    else if (a === '-h' || a === '--help') o.help = true;
    else o.target = a;
  }
  return o;
}

async function loadPlaywright() {
  // Resolve from the skill folder first, then from the project being checked (cwd),
  // so a project-local Playwright works with a globally installed skill.
  const req = createRequire(path.join(process.cwd(), 'noop.js'));
  for (const name of ['playwright', 'playwright-core']) {
    for (const spec of [() => name, () => pathToFileURL(req.resolve(name)).href]) {
      try { const m = await import(spec()); const c = m.chromium || m.default?.chromium; if (c) return c; } catch { /* not resolvable this way: try the next one */ }
    }
  }
  return null;
}
// axe-core is optional: used when it resolves from the project, the skill folder or a global install.
function findAxe() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  for (const base of [path.join(process.cwd(), 'noop.js'), path.join(here, 'noop.js')]) {
    try { return createRequire(base).resolve('axe-core/axe.min.js'); } catch { /* axe-core is optional */ }
  }
  const globalDirs = [process.env.NODE_PATH, process.env.npm_config_prefix && path.join(process.env.npm_config_prefix, 'lib', 'node_modules')].filter(Boolean).flatMap((d) => d.split(path.delimiter));
  for (const d of globalDirs) { const f = path.join(d, 'axe-core', 'axe.min.js'); if (fs.existsSync(f)) return f; }
  return null;
}

// Runs inside the page: whole-page integrity metrics (consistency, hierarchy, repetition).
function integrityAudit() {
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const sizes = new Set(), colors = new Set(), radii = new Set(), shadows = new Set();
  for (const el of document.body.querySelectorAll('*')) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el);
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (hasText) { sizes.add(s.fontSize); colors.add(s.color); }
    if (s.borderRadius && s.borderRadius !== '0px') radii.add(s.borderRadius);
    if (s.boxShadow && s.boxShadow !== 'none') shadows.add(s.boxShadow);
  }
  const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis).map((h) => +h.tagName[1]);
  let skipped = 0;
  heads.forEach((h, i) => { if (i && h > heads[i - 1] + 1) skipped++; });
  const bgOf = (el) => getComputedStyle(el).backgroundColor;
  const solid = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return false; const p = m[1].split(',').map((x) => parseFloat(x)); return (p[3] ?? 1) > 0.9; };
  const page = bgOf(document.body);
  const firstScreenButtons = [...document.querySelectorAll('button, a[role="button"], a[class*="btn"], a[class*="button"], [class*="cta"]')].filter((el) => vis(el) && el.getBoundingClientRect().top < innerHeight && solid(bgOf(el)) && bgOf(el) !== page).length;
  const top = [...(document.querySelector('main') || document.body).children].filter(vis);
  const sig = (el) => el.tagName + ':' + [...el.children].slice(0, 6).map((c) => c.tagName + c.children.length).join(',');
  let run = 1, maxRun = 1;
  for (let i = 1; i < top.length; i++) { run = sig(top[i]) === sig(top[i - 1]) && top[i].children.length > 1 ? run + 1 : 1; maxRun = Math.max(maxRun, run); }
  // LAY-21 inputs: thin full-width rules on the first screen (table cells and form fields do not count) and narrow text columns.
  const thin = (w, st) => st !== 'none' && parseFloat(w) > 0 && parseFloat(w) <= 1.5;
  let hairlines = 0, textColumns = 0;
  for (const el of document.body.querySelectorAll('*')) {
    if (!vis(el) || el.closest('table, input, select, textarea, button')) continue;
    const r = el.getBoundingClientRect();
    if (r.top >= innerHeight || r.bottom <= 0) continue;
    const s = getComputedStyle(el);
    if (el.tagName === 'HR' || ((thin(s.borderTopWidth, s.borderTopStyle) || thin(s.borderBottomWidth, s.borderBottomStyle)) && r.width >= innerWidth * 0.25)) hairlines++;
  }
  for (const el of document.body.querySelectorAll('*')) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el);
    const textLen = (el.textContent || '').trim().length;
    if (parseInt(s.columnCount, 10) >= 3 && textLen >= 300) { textColumns = Math.max(textColumns, parseInt(s.columnCount, 10)); continue; }
    const kids = [...el.children].filter((c) => vis(c) && c.getBoundingClientRect().width < innerWidth * 0.3 && (c.textContent || '').trim().length >= 200);
    const rows = new Map();
    for (const c of kids) { const t = Math.round(c.getBoundingClientRect().top / 8); rows.set(t, (rows.get(t) || 0) + 1); }
    textColumns = Math.max(textColumns, ...rows.values(), 0);
  }
  return { fontSizes: sizes.size, colors: colors.size, radii: radii.size, shadows: shadows.size, h1: heads.filter((h) => h === 1).length, skippedHeadingLevels: skipped, firstScreenButtons, repeatedSectionRun: maxRun, hairlines, textColumns };
}

function findChrome() {
  const env = process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  if (env && fs.existsSync(env)) return env;
  const candidates = [
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

// Runs inside the page. Returns raw measurements; tiers are assigned in Node.
function pageAudit() {
  const vw = document.documentElement.clientWidth;
  const out = { overflow: null, smallTargets: [], tinyText: [], lowContrast: [], imagesNoAlt: 0, infiniteAnimations: 0, fonts: [], title: document.title };
  const se = document.scrollingElement || document.documentElement;
  if (se.scrollWidth > se.clientWidth + 1) {
    const culprits = [];
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > vw + 1) {
        let p = el.parentElement, scrolls = false;
        while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) { scrolls = true; break; } p = p.parentElement; }
        if (!scrolls) culprits.push(describe(el) + ` (right ${Math.round(r.right)}px)`);
        if (culprits.length >= 5) break;
      }
    }
    out.overflow = { scrollWidth: se.scrollWidth, clientWidth: se.clientWidth, culprits };
  }
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0; };
  const interactive = document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link], [role=tab], [role=menuitem], [tabindex]:not([tabindex="-1"])');
  for (const el of interactive) {
    if (!visible(el)) continue;
    let r = el.getBoundingClientRect();
    // A checkbox or radio can be hit through its label, so the larger of the two is the target.
    if (el.matches('input[type=checkbox], input[type=radio]')) for (const l of el.labels || []) { const b = l.getBoundingClientRect(); if (b.width * b.height > r.width * r.height) r = b; }
    const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li, td');
    if (inline) continue; // inline links in text are exempt (WCAG 2.5.8 inline exception)
    const m = Math.min(r.width, r.height);
    if (m < 44) out.smallTargets.push({ el: describe(el), w: Math.round(r.width), h: Math.round(r.height) });
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  let n;
  while ((n = walker.nextNode())) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || seen.has(el) || !visible(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    if (size < 12) out.tinyText.push({ el: describe(el), size, text: n.textContent.trim().slice(0, 40) });
    const fg = parseColor(cs.color);
    const bg = effectiveBg(el);
    if (fg && bg) {
      const ratio = contrast(blend(fg, bg), bg);
      const bold = parseInt(cs.fontWeight, 10) >= 700;
      const large = size >= 24 || (bold && size >= 18.66);
      const min = large ? 3 : 4.5;
      if (ratio < min && !el.closest('[disabled], [aria-disabled="true"]')) out.lowContrast.push({ el: describe(el), ratio: Math.round(ratio * 100) / 100, min, text: n.textContent.trim().slice(0, 40) });
    }
  }
  out.imagesNoAlt = [...document.images].filter((i) => !i.hasAttribute('alt')).length;
  // alt="" is valid (decorative). Only flag non-empty alt text that is clearly not a description.
  const weakAlt = (img) => {
    const a = (img.getAttribute('alt') || '').trim();
    if (!a) return false;
    const file = decodeURIComponent((img.getAttribute('src') || '').split(/[?#]/)[0].split('/').pop() || '');
    const base = file.replace(/\.[a-z0-9]+$/i, '');
    return /^(image|img|photo|picture|pic|graphic|icon|banner|screenshot|logo)\d*$/i.test(a) || /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(a) || /^(img|dsc|image|screenshot)[_ -]?\d{2,}/i.test(a) || (file && (a === file || a === base));
  };
  out.weakAlt = [...document.images].filter(weakAlt).map((i) => `"${i.getAttribute('alt').slice(0, 40)}"`);
  out.infiniteAnimations = document.getAnimations ? document.getAnimations().filter((a) => a.effect && a.effect.getTiming && a.effect.getTiming().iterations === Infinity && a.playState === 'running').length : 0;
  // PAGE-05: a canvas covers most of the first screen; is there an h1 or a readable line of HTML text on it?
  {
    const vw2 = innerWidth, vh = innerHeight;
    const inView = (r) => Math.max(0, Math.min(r.right, vw2) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    let cover = 0;
    for (const c of document.querySelectorAll('canvas')) if (visible(c)) cover = Math.max(cover, inView(c.getBoundingClientRect()));
    if (cover >= vw2 * vh / 2) {
      const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && inView(r) > 0; };
      const h1 = [...document.querySelectorAll('h1')].some((h) => visible(h) && onScreen(h) && h.textContent.trim());
      let longest = 0;
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let t;
      while ((t = tw.nextNode())) {
        const el = t.parentElement;
        if (!el || el.closest('canvas, script, style, noscript, template') || !visible(el) || !onScreen(el)) continue;
        longest = Math.max(longest, (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().length);
      }
      out.scene = { cover: Math.round((cover / (vw2 * vh)) * 100), h1, longest };
    }
  }
  out.fonts = document.fonts ? [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/['"]/g, '')))] : [];
  return out;

  function describe(el) {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    else if (el.classList.length) s += '.' + [...el.classList].slice(0, 2).join('.');
    const t = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
    return t ? `${s} "${t}"` : s;
  }
  function parseColor(c) {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function effectiveBg(el) {
    let cur = el;
    const layers = [];
    while (cur) {
      const cs = getComputedStyle(cur);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; // can't judge text over images/gradients
      const c = parseColor(cs.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
      cur = cur.parentElement;
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
    return base;
  }
  function blend(fg, bg) { const a = fg.a ?? 1; return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 }; }
  function lum({ r, g, b }) { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }
  function contrast(a, b) { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
}

// UX-18: large overlays that appear while the visitor only scrolls (no clicks). Overlays already shown at load are left out.
async function overlayAudit(page) {
  const overlays = () => page.evaluate(() => {
    const vw = innerWidth, vh = innerHeight, found = [];
    for (const el of document.body.querySelectorAll('*')) {
      const s = getComputedStyle(el);
      const modal = el.matches('dialog[open], [aria-modal="true"], [role="dialog"], [role="alertdialog"]');
      if ((s.position !== 'fixed' && !modal) || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) continue;
      if (found.some((f) => f.el.contains(el))) continue;
      const r = el.getBoundingClientRect();
      const share = (Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0))) / (vw * vh);
      if (share < 0.5) continue;
      const pts = [[0.5, 0.5], [0.3, 0.3], [0.7, 0.7], [0.3, 0.7], [0.7, 0.3]];
      const onTop = pts.filter(([x, y]) => { const t = document.elementFromPoint(x * vw, y * vh); return t && (t === el || el.contains(t)); }).length;
      if (onTop < 3) continue;
      el.__antiSlopOverlay ??= Math.random().toString(36).slice(2);
      const name = el.tagName.toLowerCase() + (el.id ? '#' + el.id : el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '') + ' "' + (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40) + '"';
      found.push({ el, id: el.__antiSlopOverlay, share: Math.round(share * 100), name });
    }
    return found.map(({ id, share, name }) => ({ id, share, name }));
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  const atLoad = new Set((await overlays()).map((o) => o.id));
  const vh = await page.evaluate(() => innerHeight);
  for (let i = 0; i < 4; i++) { await page.evaluate((dy) => window.scrollBy(0, dy), Math.round(vh / 2)); await page.waitForTimeout(350); }
  await page.waitForTimeout(800);
  return (await overlays()).filter((o) => !atLoad.has(o.id));
}

// MOT-22: the wheel is taken over on a one-screen document (no native scroll), so search, anchors and Page Down stop working.
async function scrollAudit(page) {
  await page.evaluate(() => { window.scrollTo(0, 0); window.__antiSlopWheel = []; addEventListener('wheel', (e) => window.__antiSlopWheel.push(e.defaultPrevented), { passive: true }); });
  const view = () => page.evaluate(() => {
    const parts = [];
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let t, hidden = 0;
    while ((t = tw.nextNode())) {
      const txt = t.textContent.trim();
      const el = t.parentElement;
      if (!txt || !el || el.closest('script, style, noscript, template')) continue;
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      const shown = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && cs.visibility !== 'hidden' && +cs.opacity > 0.05;
      if (shown) parts.push(txt.slice(0, 40)); else hidden += txt.length;
    }
    const target = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    const tool = !!target?.closest('canvas, iframe, [role="application"], .leaflet-container, .mapboxgl-map, .maplibregl-map, .ol-viewport, [class*="map"]');
    // Native scroll is what matters, not scrollHeight: overflow: hidden on the viewport stops the user, though a script can still move it.
    const y0 = scrollY;
    window.scrollTo({ top: y0 + 200, behavior: 'instant' });
    const rootO = getComputedStyle(document.documentElement).overflowY, bodyO = getComputedStyle(document.body).overflowY;
    const viewportHidden = /hidden|clip/.test(rootO) || (rootO === 'visible' && /hidden|clip/.test(bodyO));
    const oneScreen = viewportHidden || scrollY === y0;
    window.scrollTo({ top: y0, behavior: 'instant' });
    return { scrollY: Math.round(scrollY), oneScreen, sig: parts.slice(0, 60).join('|'), hidden, tool };
  });
  const before = await view();
  const size = page.viewportSize();
  await page.mouse.move(size.width / 2, size.height / 2);
  await page.mouse.wheel(0, Math.round(size.height * 0.8));
  await page.waitForTimeout(900);
  const after = await view();
  const prevented = await page.evaluate(() => window.__antiSlopWheel.some(Boolean));
  const hijacked = prevented && before.oneScreen && !before.tool && (before.sig !== after.sig || before.hidden > 200);
  return hijacked ? { hiddenChars: before.hidden, changed: before.sig !== after.sig } : null;
}

// Tab through the first focusable elements and check that focus is visibly indicated.
async function focusAudit(page, { limit = 25, forced = false } = {}) {
  // A focus indicator counts only if the element's own look CHANGES between focused and not focused.
  // A static box-shadow, border or outline that is there in every state is decoration, not a focus style.
  const missing = [];
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press('Tab');
    const res = await page.evaluate((forced) => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      // Forced colors drop shadows and replace colors, although computed styles may still list them: only shape counts there.
      const snap = () => { const s = getComputedStyle(el); const outline = s.outlineStyle === 'none' ? 0 : parseFloat(s.outlineWidth) || 0; return (forced ? [outline, s.borderTopWidth, s.textDecorationLine] : [outline, s.outlineColor, s.boxShadow, s.borderTopColor, s.borderTopWidth, s.backgroundColor, s.color, s.textDecorationLine]).join('|'); };
      const focused = snap();
      const hadOutline = getComputedStyle(el).outlineStyle !== 'none' && parseFloat(getComputedStyle(el).outlineWidth) > 0;
      el.blur();
      const plain = snap();
      el.focus({ focusVisible: true });
      const name = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ' "' + (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30) + '"';
      const plainOutline = plain.split('|')[0] !== '0';
      return { name, visible: focused !== plain || (hadOutline && !plainOutline) };
    }, forced);
    if (!res) break;
    if (!res.visible) missing.push(res.name);
  }
  return [...new Set(missing)];
}

// Runs inside the page: elements that hide part of their own text.
function clippedText() {
  const out = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || el.clientWidth < 2 || el.clientHeight < 2) continue;
    const cut = (/hidden|clip/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1) || (/hidden|clip/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1);
    if (cut) out.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ' "' + el.textContent.trim().replace(/\s+/g, ' ').slice(0, 30) + '"');
  }
  return out;
}
const overflows = () => { const se = document.scrollingElement || document.documentElement; return se.scrollWidth > se.clientWidth + 1; };
const TEXT_SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';

// Zoom, text spacing and user preferences at one wide viewport. Each check reports "checked" or why it was not.
async function adaptAudit(browser, url, o, theme, width, add, status) {
  const open = async (viewport, scale = 1) => {
    const context = await browser.newContext({ viewport, deviceScaleFactor: scale, colorScheme: theme });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(400);
    return { context, page };
  };
  const shot = async (page, name) => { if (o.out) await page.screenshot({ path: path.join(o.out, `${name}_${width}_${theme}.png`), fullPage: true }); };
  const step = async (name, viewport, scale, run) => {
    let s;
    try { s = await open(viewport, scale); await run(s.page); status[`${name} ${theme}`] = 'checked'; }
    catch (e) { status[`${name} ${theme}`] = `not checked: ${String(e.message).split('\n')[0].slice(0, 120)}`; }
    finally { await s?.context.close(); }
  };
  // Half of a viewport narrower than 640px would be under the 320px reflow width and report false overflow.
  if (width < 640) { status[`adaptations ${theme}`] = 'not checked: needs a width of at least 640px in --widths'; return; }
  const full = { width, height: HEIGHT_FOR(width) };
  // 200% zoom is approximated by half the CSS viewport at twice the pixel density.
  await step('zoom200', { width: Math.round(width / 2), height: Math.round(full.height / 2) }, 2, async (page) => {
    const where = `200% zoom of ${width}px ${theme}`;
    if (await page.evaluate(overflows)) add('F', 'LAY-12', 'Horizontal page overflow at 200% zoom', where, '');
    const cut = await page.evaluate(clippedText);
    if (cut.length) add('T', 'A11Y-ZOOM', `Clipped text (${cut.length}); confirm it is intended`, where, cut.slice(0, 5).join('; '));
    await shot(page, 'zoom200');
  });
  await step('text-spacing', full, 1, async (page) => {
    const where = `text spacing (WCAG 1.4.12) ${width}px ${theme}`;
    const before = new Set(await page.evaluate(clippedText)), wide = await page.evaluate(overflows);
    await page.addStyleTag({ content: TEXT_SPACING });
    await page.waitForTimeout(150);
    const lost = (await page.evaluate(clippedText)).filter((x) => !before.has(x));
    if (lost.length) add('R', 'A11Y-SPACING', `Text becomes clipped (${lost.length})`, where, lost.slice(0, 5).join('; '));
    if (!wide && await page.evaluate(overflows)) add('R', 'A11Y-SPACING', 'Page starts to overflow horizontally', where, '');
    await shot(page, 'text-spacing');
  });
  await step('forced-colors', full, 1, async (page) => {
    await page.emulateMedia({ forcedColors: 'active' });
    if (o.focus) {
      const missing = await focusAudit(page, { forced: true });
      if (missing.length) add('R', 'A11Y-FORCED', `No visible focus in forced colors on ${missing.length} element(s)`, `forced colors ${width}px ${theme}`, missing.slice(0, 6).join('; '));
    }
    await shot(page, 'forced-colors');
  });
  await step('prefers-contrast', full, 1, async (page) => {
    await page.emulateMedia({ contrast: 'more' });
    if (!await page.evaluate(() => matchMedia('(prefers-contrast: more)').matches)) throw new Error('this Playwright version cannot emulate prefers-contrast');
    const r = await page.evaluate(pageAudit);
    if (r.lowContrast.length) add('R', 'A11Y-01', `Low text contrast when more contrast is requested (${r.lowContrast.length})`, `prefers-contrast ${width}px ${theme}`, r.lowContrast.slice(0, 5).map((c) => `${c.el} ${c.ratio}:1`).join('; '));
    await shot(page, 'prefers-contrast');
  });
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || !o.target) {
    console.log('Usage: node render-check.mjs <url|file.html> [--widths 320,390,768,1024,1440,1920] [--out dir] [--theme light|dark|both] [--json|--brief] [--no-focus] [--no-axe] [--no-integrity] [--no-adapt] [--no-behavior] [--integrity-limits sizes=10,colors=12,radii=4,shadows=3]');
    return o.help ? 0 : 1;
  }
  const chromium = await loadPlaywright();
  if (!chromium) {
    console.error('render-check needs Playwright: `npm i -D playwright && npx playwright install chromium` (or `npm i -D playwright-core` and set CHROME_PATH to an installed Chrome).\nDEGRADED: rendering not available; fall back to source-level review and say so in the report.');
    return 3;
  }
  const url = /^https?:|^file:/.test(o.target) ? o.target : pathToFileURL(path.resolve(o.target)).href;
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch {
    const exe = findChrome();
    if (!exe) { console.error('No Chromium available. Run `npx playwright install chromium` or set CHROME_PATH.'); return 3; }
    browser = await chromium.launch({ headless: true, executablePath: exe });
  }
  if (o.out) fs.mkdirSync(o.out, { recursive: true });
  const themes = o.theme === 'both' ? ['light', 'dark'] : [o.theme];
  const findings = [];
  const add = (tier, id, title, where, detail) => findings.push({ tier, id, title, where, detail });
  const consoleErrors = new Set();
  const integrity = [];
  const axePath = o.axe ? findAxe() : null;
  let axeRan = false;
  const adaptations = {};

  for (const theme of themes) {
    for (const w of o.widths) {
      const context = await browser.newContext({ viewport: { width: w, height: HEIGHT_FOR(w) }, colorScheme: theme, reducedMotion: 'no-preference', hasTouch: w <= 1024, isMobile: w <= 430, deviceScaleFactor: 1 });
      const page = await context.newPage();
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.add(m.text().slice(0, 200)); });
      page.on('pageerror', (e) => consoleErrors.add(String(e.message).slice(0, 200)));
      await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => page.goto(url, { waitUntil: 'load', timeout: 45000 }));
      await page.waitForTimeout(400);
      const where = `${w}px ${theme}`;
      const r = await page.evaluate(pageAudit);
      if (r.overflow) add('F', 'LAY-12', 'Horizontal page overflow', where, `scrollWidth ${r.overflow.scrollWidth} > ${r.overflow.clientWidth}; ${r.overflow.culprits.join('; ')}`);
      const hard = r.smallTargets.filter((t) => Math.min(t.w, t.h) < 24);
      const soft = r.smallTargets.filter((t) => Math.min(t.w, t.h) >= 24);
      if (hard.length) add('F', 'MOB-01', `Targets smaller than 24px (${hard.length})`, where, hard.slice(0, 6).map((t) => `${t.el} ${t.w}×${t.h}`).join('; '));
      if (soft.length && w <= 1024) add('R', 'MOB-01', `Touch targets under 44px (${soft.length})`, where, soft.slice(0, 6).map((t) => `${t.el} ${t.w}×${t.h}`).join('; '));
      const under11 = r.tinyText.filter((t) => t.size < 11);
      if (under11.length) add('F', 'TYP-10', `Text under 11px (${under11.length})`, where, under11.slice(0, 5).map((t) => `${t.el} ${t.size}px`).join('; '));
      else if (r.tinyText.length) add('T', 'TYP-10', `Text under 12px (${r.tinyText.length})`, where, r.tinyText.slice(0, 5).map((t) => `${t.el} ${t.size}px`).join('; '));
      if (r.lowContrast.length) add('F', 'A11Y-01', `Low text contrast (${r.lowContrast.length})`, where, r.lowContrast.slice(0, 6).map((c) => `${c.el} ${c.ratio}:1 (min ${c.min})`).join('; '));
      if (r.scene && !r.scene.h1 && r.scene.longest <= 20) add('R', 'PAGE-05', `A canvas covers ${r.scene.cover}% of the first screen and carries the only message`, where, `no visible h1 and no HTML text over 20 characters on the first screen (longest ${r.scene.longest}); put the headline and actions in HTML, show an image in place of the scene where it cannot run`);
      if (r.imagesNoAlt) add('F', 'A11Y-04', `Images without alt (${r.imagesNoAlt})`, where, '');
      if (r.weakAlt.length) add('T', 'IMG-16', `Alt text that is a file name or a generic word (${r.weakAlt.length})`, where, r.weakAlt.slice(0, 5).join('; ') + ' (alt="" is fine for decorative images; this does not judge meaning)');
      if (o.focus && w === Math.max(...o.widths.filter((x) => x >= 1024), o.widths[0])) {
        const missing = await focusAudit(page);
        if (missing.length) add('F', 'A11Y-02', `No visible focus on ${missing.length} element(s)`, where, missing.slice(0, 6).join('; '));
      }
      const wide = w === Math.max(...o.widths.filter((x) => x >= 1024), o.widths[0]);
      if (o.integrity && wide) {
        const g = await page.evaluate(integrityAudit);
        integrity.push({ where, ...g });
        if (g.h1 !== 1) add('R', 'PAGE-01', g.h1 ? `${g.h1} h1 elements` : 'No h1', where, 'One h1 per page');
        if (g.skippedHeadingLevels) add('R', 'PAGE-01', `Heading levels skipped ${g.skippedHeadingLevels} time(s)`, where, '');
        if (g.firstScreenButtons > 2) add('T', 'PAGE-02', `${g.firstScreenButtons} solid buttons on the first screen`, where, 'One primary action per view');
        if (g.repeatedSectionRun >= 3) add('T', 'PAGE-03', `${g.repeatedSectionRun} consecutive sections with the same structure`, where, 'Template rhythm: vary form to fit content');
        if (g.fontSizes > o.limits.sizes) add('T', 'PAGE-04', `${g.fontSizes} distinct font sizes`, where, 'Target 6-8; compare with the design system scale');
        if (g.colors > o.limits.colors) add('T', 'PAGE-04', `${g.colors} distinct text colors`, where, 'Target a handful of roles');
        if (g.radii > o.limits.radii) add('T', 'PAGE-04', `${g.radii} distinct border radii`, where, 'Target 2-3');
        if (g.shadows > o.limits.shadows) add('T', 'PAGE-04', `${g.shadows} distinct shadows`, where, 'Target at most 2');
        if (g.hairlines > 6 && (g.radii === 0 || g.textColumns >= 3)) add('T', 'LAY-21', `Newspaper devices: ${g.hairlines} rules on the first screen${g.radii === 0 ? ', no rounded corners anywhere' : ''}${g.textColumns >= 3 ? `, ${g.textColumns} narrow text columns` : ''}`, where, 'Fine for media, magazines, archives and regular publications; otherwise a plain grid with one strong type decision');
      }
      if (o.axe && axePath && wide) {
        try {
          await page.addScriptTag({ path: axePath });
          const res = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
          axeRan = true;
          for (const v of res.violations) add(v.impact === 'critical' ? 'F' : v.impact === 'serious' ? 'R' : 'T', `AXE:${v.id}`, `${v.help} (${v.nodes.length})`, where, v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('; '));
        } catch (e) { add('info', 'AXE', 'axe-core failed to run', where, String(e.message).slice(0, 120)); }
      }
      if (r.infiniteAnimations) {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.waitForTimeout(150);
        const still = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming?.().iterations === Infinity && a.playState === 'running').length);
        add(still ? 'F' : 'R', still ? 'MOT-03' : 'MOT-04', still ? `${still} infinite animation(s) keep running with reduced motion` : `${r.infiniteAnimations} infinite animation(s) (stop under reduced motion)`, where, '');
      }
      if (o.out) {
        const u = new URL(url);
        const base = (u.protocol === 'file:' ? path.basename(u.pathname).replace(/\.html?$/, '') : u.pathname.replace(/[^\w]+/g, '_').replace(/^_|_$/g, '')) || 'index';
        const name = `${base}_${w}_${theme}.png`;
        await page.screenshot({ path: path.join(o.out, name), fullPage: true });
      }
      // Scroll-driven checks run last at this width, because they scroll and change the page.
      if (o.behavior && wide) {
        const hj = await scrollAudit(page);
        if (hj) add('R', 'MOT-22', 'The wheel is taken over on a one-screen document', where, `no native scroll; content ${hj.changed ? 'changes on the wheel' : 'waits off screen'} (${hj.hiddenChars} characters hidden): page search, anchors and Page Down stop working. Use native scroll, soft snapping at most; a full-screen story needs next/skip buttons and the same text in HTML`);
      }
      if (o.behavior && w === Math.min(...o.widths)) {
        const pops = await overlayAudit(page);
        for (const p of pops) add('R', 'UX-18', `A window covering ${p.share}% of the screen appeared while scrolling, before any click`, where, `${p.name}; put the offer in the page; a legally required gate shows once and is remembered`);
      }
      if (w === o.widths[0] && theme === themes[0]) findings.push({ tier: 'info', id: 'FONTS', title: 'Loaded font families', where, detail: r.fonts.join(', ') || '(none loaded / system)' });
      await context.close();
    }
    if (o.adapt) await adaptAudit(browser, url, o, theme, Math.max(...o.widths), add, adaptations);
  }
  await browser.close();
  if (o.axe && !axePath) findings.push({ tier: 'info', id: 'AXE', title: 'axe-core not found, skipped', where: 'all', detail: 'npm i -D axe-core in the project to enable WCAG rule checks' });
  if (consoleErrors.size) add('R', 'UX-01', `Console errors (${consoleErrors.size})`, 'all', [...consoleErrors].slice(0, 5).join(' | '));

  const order = { F: 0, R: 1, T: 2, info: 3 };
  findings.sort((a, b) => order[a.tier] - order[b.tier]);
  const counts = { F: findings.filter((f) => f.tier === 'F').length, R: findings.filter((f) => f.tier === 'R').length, T: findings.filter((f) => f.tier === 'T').length };
  if (o.format === 'json') console.log(JSON.stringify({ url, widths: o.widths, themes, counts, axe: axeRan, adaptations: o.adapt ? adaptations : 'skipped', integrity, findings, screenshots: o.out || null }, null, 2));
  else {
    for (const f of findings) {
      if (o.format === 'brief') console.log(`${f.tier} ${f.id} [${f.where}] ${f.title}`);
      else console.log(`[${f.tier}] ${f.id} ${f.title} @ ${f.where}${f.detail ? `\n      ${f.detail}` : ''}`);
    }
    for (const g of integrity) if (o.format !== 'brief') console.log(`[info] PAGE integrity (heuristic; limits are defaults, not norms: change with --integrity-limits) @ ${g.where}: font sizes ${g.fontSizes}, text colors ${g.colors}, radii ${g.radii}, shadows ${g.shadows}, h1 ${g.h1}, first-screen solid buttons ${g.firstScreenButtons}, longest run of same-shaped sections ${g.repeatedSectionRun}`);
    if (!o.adapt) console.log('not checked: zoom, text spacing, forced colors, prefers-contrast (--no-adapt)');
    for (const [k, v] of Object.entries(adaptations)) if (v !== 'checked') console.log(`${k}: ${v}`);
    console.log(`-- render-check ${url} · widths ${o.widths.join('/')} · ${themes.join('+')} · Floor ${counts.F} · Reflex ${counts.R} · Taste ${counts.T}${o.out ? ` · screenshots in ${o.out}` : ''}`);
    console.log('Automated checks cover mechanics only. Look at the screenshots: hierarchy, direction and honesty need judgment.');
  }
  return counts.F ? 2 : 0;
}

main().then((c) => { process.exitCode = c; }).catch((e) => { console.error(e.stack || e.message); process.exitCode = 1; });
