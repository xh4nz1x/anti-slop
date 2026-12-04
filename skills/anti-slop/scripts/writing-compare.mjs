// Source-versus-edit check for protected elements (used by `slop-scan.mjs --writing --compare <source> <edited>`).
// Zero dependencies. It compares what can be extracted reliably: numbers, links, code, paths, quotations,
// names, and counts of negation, condition and hedge words. It cannot show that two texts mean the same.
import fs from 'node:fs';
import { langOf, sentencesOf, stem } from './writing-scan.mjs';

export const LIMIT = 'Protected elements only. A clean result does not show that the meaning is unchanged: read both texts.';
const ALWAYS_UNCHECKED = [
  'meaning: who does what to what, cause and effect, attribution, strength of each claim',
  'numbers written as words',
  'names that appear only at the start of a sentence',
];

const L = '(?<![\\p{L}\\p{N}_])';
const R = '(?![\\p{L}\\p{N}_])';
const markers = (list) => new RegExp(`${L}(?:${list})${R}`, 'giu');
const MARKERS = {
  negation: { en: markers("not|no|never|none|nobody|nothing|neither|nor|without|cannot|[a-z]+n['’]t"), ru: markers('не|нет|ни|без|никогда|нельзя|никто|ничего|никак') },
  condition: { en: markers('if|unless|only|except|until|provided'), ru: markers('если|только|кроме|пока|лишь|при условии|за исключением') },
  hedge: { en: markers('may|might|could|possibly|probably|perhaps|likely|approximately|roughly|about|around|often|sometimes|usually'), ru: markers('может|могут|возможно|вероятно|наверное|около|примерно|часто|иногда|обычно|как правило|по-видимому') },
};

const UNIT = '%|‰|percent|per cent|процент\\p{L}*|[$€£₽]|(?:ms|s|min|h|KB|MB|GB|TB|px|kg|km|k|M|bn|USD|EUR|RUB|мс|сек|мин|ч|КБ|МБ|ГБ|ТБ|кг|км|тыс|млн|млрд|руб)(?![\\p{L}])';
const NUMBER = new RegExp(`(?<![\\p{L}\\p{N}_.,])([$€£₽]\\s?)?(\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+(?!\\d)(?:[.,]\\d+)?|\\d+(?:[.,]\\d+)*)(?:[\\s\\u00a0]?(${UNIT}))?`, 'gu');

function normalizeNumber(prefix, digits, unit, lang) {
  let n = digits.replace(/[   ]/g, '');
  if (lang === 'en' && /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(n)) n = n.replace(/,/g, '');
  else n = n.replace(/,/g, '.');
  let u = (unit || prefix || '').trim();
  if (/^(percent|per cent|процент)/i.test(u)) u = '%';
  return n + u;
}

export function extract(text) {
  const lang = langOf(text);
  const found = { 'code block': [], code: [], link: [], path: [], quote: [], number: [] };
  let rest = text.replace(/\r\n/g, '\n');
  const take = (kind, re, value = (m) => m) => {
    rest = rest.replace(re, (...a) => { found[kind].push(value(...a)); return ' '; });
  };
  take('code block', /^[ \t]*(```|~~~)[^\n]*\n([\s\S]*?)^[ \t]*\1[ \t]*$/gm, (_m, _f, body) => body.replace(/[ \t]+$/gm, '').trim());
  take('code', /`([^`\n]+)`/g, (_m, body) => body);
  rest = rest.replace(/https?:\/\/[^\s<>()\[\]"'»«]+/g, (m) => { const u = m.replace(/[.,;:!?]+$/, ''); found.link.push(u); return ' ' + m.slice(u.length); });
  take('path', /(?<![\p{L}\p{N}_/])(?:(?:~|\.{1,2})?\/[\w.-]+(?:\/[\w.-]+)*\/?|[\w-]+(?:\/[\w.-]+)*\.(?:mjs|cjs|jsx?|tsx?|json|md|py|sh|ya?ml|toml|css|html|txt|env|lock|sql)(?![\w])|--[a-z][\w-]*)/gu, (m) => m.replace(/\.+$/, ''));
  for (const m of rest.matchAll(/«([^«»]+)»|“([^“”]+)”|"([^"\n]+)"/g)) {
    const body = (m[1] || m[2] || m[3]).replace(/\s+/g, ' ').trim();
    if (body.split(' ').length >= 2) found.quote.push(body);
  }
  const noMarkers = rest.replace(/^\s*\d+[.)]\s+/gm, '');
  for (const m of noMarkers.matchAll(NUMBER)) found.number.push(normalizeNumber(m[1], m[2], m[3], lang));
  return { lang, found, prose: rest };
}

function names(prose) {
  const out = new Map(); // key → word as written
  const all = new Set();
  const key = (w) => (/^\p{Lu}[\p{Ll}'’-]+$/u.test(w) ? stem(w) : w.toLowerCase());
  for (const line of prose.split('\n')) {
    const words = line.match(/\p{L}[\p{L}\p{N}'’-]*/gu) || [];
    for (const w of words) { all.add(w.toLowerCase()); all.add(stem(w)); }
    if (/^\s{0,3}#{1,6}\s/.test(line)) continue;
    for (const s of sentencesOf(line.replace(/^\s*(?:[-*+>|]|\d+[.)])\s*/, ''))) {
      (s.text.match(/\p{L}[\p{L}\p{N}'’-]*/gu) || []).forEach((w, i) => {
        const mixed = /\p{L}.*\p{Lu}/u.test(w); // acronyms, GitHub, iOS
        const proper = i > 0 && /^\p{Lu}\p{Ll}/u.test(w) && !/^I(?:['’]|$)/.test(w);
        if (mixed || proper) out.set(key(w), w);
      });
    }
  }
  return { out, all };
}

const count = (list) => list.reduce((m, v) => m.set(v, (m.get(v) || 0) + 1), new Map());

export function compareTexts(source, edited) {
  const a = extract(source), b = extract(edited);
  const hard = [], soft = [];
  const notChecked = [...ALWAYS_UNCHECKED];
  for (const kind of Object.keys(a.found)) {
    const x = count(a.found[kind]), y = count(b.found[kind]);
    for (const [v, n] of x) {
      if (!y.has(v)) hard.push({ kind, change: 'missing', value: v });
      else if (y.get(v) !== n) soft.push({ kind, change: 'mentions', value: v, source: n, edited: y.get(v) });
    }
    for (const v of y.keys()) if (!x.has(v)) hard.push({ kind, change: 'added', value: v });
  }
  const letters = (source + edited).match(/\p{L}/gu) || [];
  const known = letters.filter((c) => /[\p{Script=Latin}\p{Script=Cyrillic}]/u.test(c)).length;
  if (a.lang !== b.lang) notChecked.push('names, negations, conditions and hedges: the two texts are in different languages');
  else if (letters.length && known / letters.length < 0.8) notChecked.push('names, negations, conditions and hedges: language not recognised (English and Russian only)');
  else {
    const na = names(a.prose), nb = names(b.prose);
    for (const [k, w] of na.out) if (!nb.all.has(k) && !nb.all.has(w.toLowerCase())) soft.push({ kind: 'name', change: 'missing', value: w });
    for (const [k, w] of nb.out) if (!na.all.has(k) && !na.all.has(w.toLowerCase())) soft.push({ kind: 'name', change: 'added', value: w });
    for (const [kind, re] of Object.entries(MARKERS)) {
      const n = (a.prose.match(re[a.lang]) || []).length, m = (b.prose.match(re[b.lang]) || []).length;
      if (n !== m) soft.push({ kind: `${kind} words`, change: 'count', source: n, edited: m });
    }
  }
  const shape = (t) => ({ headings: (t.match(/^\s{0,3}#{1,6}\s/gm) || []).length, 'list items': (t.match(/^\s*(?:[-*+]|\d+[.)])\s+/gm) || []).length, 'table rows': (t.match(/^\s*\|.*\|\s*$/gm) || []).length });
  const sa = shape(source), sb = shape(edited);
  for (const k of Object.keys(sa)) if (sa[k] !== sb[k]) soft.push({ kind: k, change: 'count', source: sa[k], edited: sb[k] });
  return { status: hard.length || soft.length ? 'review' : 'no-differences', note: LIMIT, hard, soft, notChecked };
}

const line = (f) => (f.change === 'count' || f.change === 'mentions')
  ? `${f.kind}${f.value ? ` "${f.value}"` : ''}: ${f.source} in source, ${f.edited} in edit`
  : `${f.change} ${f.kind}: ${f.value.replace(/\s+/g, ' ').slice(0, 120)}`;

export function compareMain(opts, version) {
  if (opts.paths.length !== 2) { console.error('--compare needs exactly two inputs: <source> <edited> (one of them may be "-")'); return 1; }
  let texts;
  try { texts = opts.paths.map((p) => fs.readFileSync(p === '-' ? 0 : p, 'utf8')); } catch (e) { console.error(`error: could not read input: ${e.message}`); return 1; }
  const r = compareTexts(texts[0], texts[1]);
  const exit = opts.strict && r.hard.length ? 2 : 0;
  if (opts.format === 'json') { console.log(JSON.stringify({ version, mode: 'writing-compare', source: opts.paths[0], edited: opts.paths[1], ...r }, null, 2)); return exit; }
  for (const f of r.hard) console.log(`CHECK   ${line(f)}`);
  for (const f of r.soft) console.log(`review  ${line(f)}`);
  if (r.status === 'no-differences') console.log('No differences found in protected elements.');
  if (opts.format !== 'brief') for (const n of r.notChecked) console.log(`not checked: ${n}`);
  console.log(`-- ${r.hard.length} protected element changes · ${r.soft.length} to review · ${LIMIT}`);
  return exit;
}
