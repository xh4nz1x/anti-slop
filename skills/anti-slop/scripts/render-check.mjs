#!/usr/bin/env node
// anti-slop render check: verifies the *rendered* UI at several widths.
// Optional dependency: playwright or playwright-core (+ a Chromium/Chrome). Nothing else.
// Usage: node render-check.mjs <url|file.html> [--widths 320,390,768,1024,1440,1920]
//        [--out dir] [--theme light|dark|both] [--json] [--brief] [--no-focus]
// Exit: 0 = no Floor findings, 2 = Floor findings, 3 = Playwright/browser unavailable, 1 = error.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const DEFAULT_WIDTHS = [320, 390, 768, 1024, 1440, 1920];
const HEIGHT_FOR = (w) => (w <= 430 ? 844 : w <= 1024 ? 1024 : w <= 1440 ? 900 : 1080);

function parseArgs(argv) {
  const o = { target: null, widths: DEFAULT_WIDTHS, out: null, theme: 'light', format: 'text', focus: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--widths') o.widths = argv[++i].split(',').map(Number).filter(Boolean);
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--theme') o.theme = argv[++i];
    else if (a === '--json') o.format = 'json';
    else if (a === '--brief') o.format = 'brief';
    else if (a === '--no-focus') o.focus = false;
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
      try { const m = await import(spec()); const c = m.chromium || m.default?.chromium; if (c) return c; } catch {}
    }
  }
  return null;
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
    const r = el.getBoundingClientRect();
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
  out.infiniteAnimations = document.getAnimations ? document.getAnimations().filter((a) => a.effect && a.effect.getTiming && a.effect.getTiming().iterations === Infinity && a.playState === 'running').length : 0;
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

// Tab through the first focusable elements and check that focus is visibly indicated.
async function focusAudit(page, limit = 25) {
  const missing = [];
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press('Tab');
    const res = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
      const shadow = cs.boxShadow && cs.boxShadow !== 'none';
      const name = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ' "' + (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30) + '"';
      return { name, visible: outline || shadow || el.matches(':focus-visible') && (outline || shadow) };
    });
    if (!res) break;
    if (!res.visible) missing.push(res.name);
  }
  return [...new Set(missing)];
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || !o.target) {
    console.log('Usage: node render-check.mjs <url|file.html> [--widths 320,390,768,1024,1440,1920] [--out dir] [--theme light|dark|both] [--json|--brief] [--no-focus]');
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
      if (r.imagesNoAlt) add('F', 'A11Y-04', `Images without alt (${r.imagesNoAlt})`, where, '');
      if (o.focus && w === Math.max(...o.widths.filter((x) => x >= 1024), o.widths[0])) {
        const missing = await focusAudit(page);
        if (missing.length) add('F', 'A11Y-02', `No visible focus on ${missing.length} element(s)`, where, missing.slice(0, 6).join('; '));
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
      if (w === o.widths[0] && theme === themes[0]) findings.push({ tier: 'info', id: 'FONTS', title: 'Loaded font families', where, detail: r.fonts.join(', ') || '(none loaded / system)' });
      await context.close();
    }
  }
  await browser.close();
  if (consoleErrors.size) add('R', 'UX-01', `Console errors (${consoleErrors.size})`, 'all', [...consoleErrors].slice(0, 5).join(' | '));

  const order = { F: 0, R: 1, T: 2, info: 3 };
  findings.sort((a, b) => order[a.tier] - order[b.tier]);
  const counts = { F: findings.filter((f) => f.tier === 'F').length, R: findings.filter((f) => f.tier === 'R').length, T: findings.filter((f) => f.tier === 'T').length };
  if (o.format === 'json') console.log(JSON.stringify({ url, widths: o.widths, themes, counts, findings, screenshots: o.out || null }, null, 2));
  else {
    for (const f of findings) {
      if (o.format === 'brief') console.log(`${f.tier} ${f.id} [${f.where}] ${f.title}`);
      else console.log(`[${f.tier}] ${f.id} ${f.title} @ ${f.where}${f.detail ? `\n      ${f.detail}` : ''}`);
    }
    console.log(`-- render-check ${url} · widths ${o.widths.join('/')} · ${themes.join('+')} · Floor ${counts.F} · Reflex ${counts.R} · Taste ${counts.T}${o.out ? ` · screenshots in ${o.out}` : ''}`);
    console.log('Automated checks cover mechanics only. Look at the screenshots: hierarchy, direction and honesty need judgment.');
  }
  return counts.F ? 2 : 0;
}

main().then((c) => { process.exitCode = c; }).catch((e) => { console.error(e.stack || e.message); process.exitCode = 1; });
