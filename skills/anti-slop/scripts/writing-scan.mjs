// Writing Anti-Slop scanner (used by `slop-scan.mjs --writing`). Zero dependencies, Node >= 24.
// Finds lexical and statistical signals of generic, formulaic or unsupported writing in English and Russian prose.
// It is an editorial quality indicator. It does not detect AI and must never be used to claim who wrote a text.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const W = '[\\p{L}\\p{N}_]';
const UB = `(?:(?<!${W})(?=${W})|(?<=${W})(?!${W}))`;
export const NOTE = 'Editorial quality indicator, not an AI detector. Style alone cannot show who or what wrote a text.';
const TIER_RANK = { F: 0, R: 1, T: 2 };
const TIER_NAME = { F: 'Floor', R: 'Reflex', T: 'Taste' };
// IDs whose findings are capped at Taste in a genre where the pattern is normal.
const RELAX = {
  academic: ['WRT-02', 'WRT-08', 'WRT-11', 'WRT-16', 'WRT-15'],
  technical: ['WRT-02', 'WRT-08', 'WRT-11', 'WRT-10'],
  business: ['WRT-11', 'WRT-16'],
  creative: ['WRT-03', 'WRT-04', 'WRT-09', 'WRT-14', 'WRT-15'],
  casual: ['WRT-15', 'WRT-12'],
  marketing: [],
};
export const GENRES = Object.keys(RELAX);
const CITE = /https?:\/\/|\[\d+\]|\([^()]*\b(?:19|20)\d{2}\)|\bet al\b|doi:|\]\(|\bsource:|\bисточник:/i;

let RULES = null;
function loadRules() {
  if (RULES) return RULES;
  const raw = JSON.parse(fs.readFileSync(path.join(HERE, 'rules', 'writing.json'), 'utf8'));
  const mk = (frags) => (frags || []).map((f) => new RegExp(f.replace(/\\b/g, UB).replace(/^/, `(?<!${W})(?:`).replace(/$/, `)(?!${W})`).replace(/^\(\?<!\[[^)]*\)\(\?:\^/, '(?:^'), 'giu'));
  RULES = Object.entries(raw).filter(([k]) => !k.startsWith('$')).map(([id, d]) => ({
    id, tier: d.tier, title: d.title, fix: d.fix, evidence: !!d.evidence,
    strong: { en: mk(d.en), ru: mk(d.ru) },
    weak: { en: mk(d.weakEn), ru: mk(d.weakRu) },
  }));
  return RULES;
}

export function langOf(text) {
  const letters = text.match(/\p{L}/gu) || [];
  if (!letters.length) return 'en';
  const cyr = letters.filter((c) => /\p{Script=Cyrillic}/u.test(c)).length;
  return cyr / letters.length >= 0.5 ? 'ru' : 'en';
}
const words = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []);

// Split markdown/plain text into blocks, skipping code fences and inline code.
function blocks(text) {
  const out = [];
  const lines = text.split('\n');
  let inFence = false, cur = null;
  const flush = () => { if (cur) { out.push(cur); cur = null; } };
  lines.forEach((raw, i) => {
    if (/^\s*(```|~~~)/.test(raw)) { flush(); inFence = !inFence; return; }
    if (inFence) return;
    const line = raw.replace(/`[^`]*`/g, (m) => ' '.repeat(m.length));
    if (!line.trim()) { flush(); return; }
    let kind = 'prose';
    if (/^\s{0,3}#{1,6}\s/.test(line)) kind = 'heading';
    else if (/^\s*([-*+]|\d+[.)])\s+/.test(line)) kind = 'list';
    else if (/^\s*\|.*\|\s*$/.test(line)) kind = 'table';
    else if (/^\s*>/.test(line)) kind = 'prose';
    else if (/^\s*(---|\*\*\*|___)\s*$/.test(line) || /^\s*<!--/.test(line) || /^---\s*$/.test(line)) { flush(); return; }
    if (kind !== 'prose') { flush(); out.push({ kind, text: line.replace(/^\s*(#{1,6}|[-*+]|\d+[.)])\s+/, ''), start: i + 1, raw: line }); return; }
    if (!cur) cur = { kind: 'prose', text: '', start: i + 1 };
    cur.text += (cur.text ? '\n' : '') + line.replace(/^\s*>\s?/, '');
  });
  flush();
  return out;
}

// Abbreviations that end with a period but do not end a sentence (checked on the text before the split).
const ABBR = /(?<!\p{L})(?:т\.\s?е|т\.\s?д|т\.\s?п|т\.\s?к|т\.\s?н|и\s?др|и\s?пр|см|стр|рис|табл|им|ул|д|кв|г|гг|в|вв|руб|тыс|млн|млрд|e\.g|i\.e|etc|vs|mr|mrs|ms|dr|prof|fig|no|approx|cf|inc|ltd)\.$/iu;
const INITIAL = /(?<!\p{L})\p{Lu}\.$/u;
// Returns [{ text, offset }]: offset is the index in `par` where the sentence starts (used for real line numbers).
export function sentencesOf(par) {
  const out = [];
  const push = (from, to) => {
    const raw = par.slice(from, to);
    const lead = raw.length - raw.trimStart().length;
    const text = raw.trim().replace(/\s+/g, ' ');
    if (words(text).length >= 2) out.push({ text, offset: from + lead });
  };
  const re = /([.!?…]+)(["»”’)\]]*)(\s+)/g;
  let start = 0, m;
  while ((m = re.exec(par))) {
    const next = par[m.index + m[0].length];
    if (!next) break;
    const end = m.index + m[1].length + m[2].length;
    // A lowercase letter after a period, a closing quote or "!"/"?" continues the sentence (direct speech: «Нет!» и ушёл).
    const startsNew = /[\p{Lu}«"“'(\d—–-]/u.test(next);
    if (!startsNew) continue;
    const cand = par.slice(start, end);
    if (m[1] === '.' && m[2] === '' && (ABBR.test(cand) || INITIAL.test(cand))) continue;
    push(start, end);
    start = m.index + m[0].length;
  }
  push(start, par.length);
  return out;
}
// Light, dependency-free stemmer: strips common Russian and English endings so that related forms compare equal.
const RU_END = /(?:ость|ение|ания|ание|ыми|ими|ого|его|ому|ему|ами|ями|ает|яют|ают|ует|ать|ять|ить|еть|ов|ев|ей|ом|ем|ам|ям|ах|ях|ую|юю|ая|яя|ое|ее|ые|ие|ый|ий|ой|ых|их|ым|им|ет|ут|ют|ит|ат|ят|ла|ли|ло|ся|сь|ия|ья|ка|ки|ку|ке|а|я|ы|и|у|ю|е|о|ь)$/u;
export function stem(word) {
  const w = word.toLowerCase().replace(/ё/g, 'е');
  if (/^[a-z'’-]+$/.test(w)) { const s = w.replace(/(?:ations?|ings?|edly|ed|ly|ies|es|ion|(?<!s)s)$/, ''); return s.length >= 3 ? s : w; }
  let s = w;
  for (let i = 0; i < 2; i++) { const n = s.replace(RU_END, ''); if (n.length < 3) break; s = n; }
  return s;
}
// A citation counts only when it is in the same sentence as the claim, or attached right after it.
const ATTACHED = /^\s{0,2}(?:\[\d+(?:[,–-]\s?\d+)*\]|\[\^[^\]]+\]|\^\d+|\[[^\]]+\]\([^)]+\)|\([^()]*\b(?:19|20)\d{2}[a-z]?\))/;
function citedAround(text, idx, len) {
  let s = 0;
  const prev = [...text.slice(0, idx).matchAll(/[.!?…]["»”’)\]]*\s+/g)];
  if (prev.length) { const l = prev[prev.length - 1]; s = l.index + l[0].length; }
  const e = text.slice(idx + len).search(/[.!?…]["»”’)\]]*(?:\s|$)/);
  const end = e < 0 ? text.length : idx + len + e + 1;
  return CITE.test(text.slice(s, end)) || ATTACHED.test(text.slice(end, end + 60));
}

export function analyzeText(text, { file = '(text)', genre = null } = {}) {
  const rules = loadRules();
  const relax = new Set(genre ? RELAX[genre] || [] : []);
  const bl = blocks(text);
  const prose = bl.filter((b) => b.kind === 'prose');
  const proseText = prose.map((b) => b.text).join('\n\n');
  const nWords = words(proseText).length || 1;
  const findings = [];
  const add = (id, tier, title, line, snippet, fix) => {
    if (relax.has(id) && tier !== 'F') tier = 'T';
    findings.push({ id, tier, title, file, line, snippet: (snippet || '').replace(/\s+/g, ' ').trim().slice(0, 160), fix });
  };
  const lineIn = (b, idx) => b.start + (b.text.slice(0, idx).match(/\n/g) || []).length;
  const ctx = (s, idx, len) => s.slice(Math.max(0, idx - 30), Math.min(s.length, idx + len + 30));

  // ---- lexical rules (prose + headings + list items, i.e. everything a reader reads)
  // Table rows: every cell is scanned on its own (separator rows skipped). Cells are not sentences, so they stay out of the statistics below.
  const scanBlocks = [];
  for (const b of bl) {
    if (b.kind !== 'table') { scanBlocks.push(b); continue; }
    if (/^\s*\|?[\s:|-]+\|?\s*$/.test(b.raw)) continue;
    for (const cell of b.raw.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/)) if (words(cell).length) scanBlocks.push({ kind: 'cell', text: cell.trim(), start: b.start });
  }
  const hits = new Map(rules.map((r) => [r.id, { strong: [], weak: [] }]));
  for (const b of scanBlocks) {
    const lang = langOf(b.text);
    for (const r of rules) {
      for (const [kind, set] of [['strong', r.strong[lang]], ['weak', r.weak[lang]]]) {
        for (const re of set) {
          re.lastIndex = 0;
          let m;
          while ((m = re.exec(b.text))) {
            if (m[0].length === 0) { re.lastIndex++; continue; }
            hits.get(r.id)[kind].push({ line: lineIn(b, m.index), snippet: ctx(b.text, m.index, m[0].length), cited: r.evidence ? citedAround(b.text, m.index, m[0].length) : false });
          }
        }
      }
    }
  }
  for (const r of rules) {
    const h = hits.get(r.id);
    const total = h.strong.length + h.weak.length;
    if (!total) continue;
    const all = [...h.strong, ...h.weak];
    if (r.evidence) {
      for (const x of all) if (!x.cited) add(r.id, 'R', r.title + ' (no source nearby)', x.line, x.snippet, r.fix);
      continue;
    }
    const repeated = h.strong.length >= 2 || total >= Math.max(3, Math.round(nWords / 250));
    if (r.tier === 'T') { for (const x of all) add(r.id, 'T', r.title, x.line, x.snippet, r.fix); continue; }
    if (repeated) for (const x of all) add(r.id, 'R', `${r.title} (${total} in this text)`, x.line, x.snippet, r.fix);
    else if (h.strong.length === 1) add(r.id, 'T', `${r.title} (isolated; context decides)`, h.strong[0].line, h.strong[0].snippet, r.fix);
  }

  // ---- sentence-level statistics (prose only)
  const sents = [];
  for (const b of prose) for (const x of sentencesOf(b.text)) sents.push({ s: x.text, lang: langOf(x.text), line: lineIn(b, x.offset) });
  const lens = sents.map((x) => words(x.s).length);
  const mean = lens.reduce((a, b) => a + b, 0) / (lens.length || 1);
  const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / (lens.length || 1));
  const cv = mean ? sd / mean : 0;
  const metrics = { words: nWords, sentences: sents.length, meanSentenceLength: +mean.toFixed(1), sentenceLengthCV: +cv.toFixed(2) };
  if (sents.length >= 8) {
    if (cv < 0.28) add('WRT-09', 'T', `Uniform sentence length (CV ${cv.toFixed(2)})`, sents[0].line, '', 'Let length follow content; merge or split where ideas dictate. Do not randomize.');
    const openers = new Map();
    for (const x of sents) { const w = (words(x.s)[0] || '').toLowerCase(); if (w.length > 1) openers.set(w, (openers.get(w) || 0) + 1); }
    for (const [w, c] of openers) if (c >= 4 && c / sents.length >= 0.35) add('WRT-09', 'R', `Repeated sentence opener "${w}" (${c} of ${sents.length})`, sents[0].line, '', 'Vary how sentences begin when it improves flow; restructure the repeated frame.');
    let run = 0;
    sents.forEach((x, i) => { if (words(x.s).length <= 5) { run++; if (run === 4) add('WRT-09', 'T', 'Run of short dramatic fragments', x.line, x.s, 'Merge fragments that belong together.'); } else run = 0; });
  }
  for (let i = 1; i < sents.length; i++) {
    const a = new Set(words(sents[i - 1].s).filter((w) => w.length >= 4).map(stem));
    const b = new Set(words(sents[i].s).filter((w) => w.length >= 4).map(stem));
    if (a.size < 5 || b.size < 5) continue;
    const inter = [...a].filter((x) => b.has(x)).length;
    if (inter / (a.size + b.size - inter) >= 0.6) add('WRT-14', 'R', 'Adjacent sentences repeat the same idea', sents[i].line, sents[i].s, 'Keep the stronger sentence; delete the other.');
  }

  // A closing paragraph announced as a recap. Taste only: long reports may need a summary.
  if (prose.length >= 4) {
    const last = prose[prose.length - 1];
    if (/^\s*(?:overall|in short|in summary|to recap|all in all|итак|таким образом|в итоге|короче говоря|резюмируя)[,:\s]/iu.test(last.text)) add('WRT-02', 'T', 'Closing paragraph restates the text', last.start, last.text, 'Keep it only if it adds a decision or next step; otherwise end earlier.');
  }

  // ---- punctuation (per language; Russian dash is grammatical, so it is not counted)
  const enText = prose.filter((b) => langOf(b.text) === 'en').map((b) => b.text).join('\n');
  const enWords = words(enText).length;
  const dashes = (enText.match(/\s—\s|\w—\w|\s–\s/g) || []).length;
  if (enWords >= 120 && dashes >= 4 && (dashes / enWords) * 1000 > 6) add('WRT-15', 'R', `Em-dash density ${((dashes / enWords) * 1000).toFixed(1)} per 1000 words`, prose[0]?.start || 1, '', 'Keep dashes that mark a real aside; convert the rest to commas, colons or full stops.');
  const excl = (proseText.match(/!/g) || []).length;
  if (excl >= 3 && (excl / nWords) * 1000 > 5) add('WRT-15', 'R', `Exclamation marks: ${excl}`, prose[0]?.start || 1, '', 'Reserve exclamation marks for real exclamations.');
  const ell = (proseText.match(/…|\.\.\./g) || []).length;
  if (ell >= 4) add('WRT-15', 'T', `Ellipses: ${ell}`, prose[0]?.start || 1, '', 'Use ellipses for trailing off, not drama.');
  for (const b of prose) if (langOf(b.text) === 'ru' && (b.text.match(/"[^"\n]{2,}"/g) || []).length >= 2) add('WRT-15', 'T', 'Straight quotes in Russian text', b.start, '', 'Use «ёлочки» (and „лапки“ inside).');

  // ---- formatting (block level)
  const headings = bl.filter((b) => b.kind === 'heading');
  const listLines = bl.filter((b) => b.kind === 'list');
  const nonEmpty = bl.length;
  if (headings.length >= 5 && nWords / headings.length < 60) add('WRT-10', 'R', `${headings.length} headings for ${nWords} words`, headings[0].start, '', 'Fewer headings; let paragraphs carry the structure.');
  if (listLines.length >= 10 && listLines.length / nonEmpty >= 0.7) add('WRT-10', 'R', `${listLines.length} of ${nonEmpty} blocks are list items`, listLines[0].start, '', 'Use prose for reasoning; lists for parallel items and steps.');
  const termLines = listLines.filter((b) => /^\*\*[^*]{1,40}[:.]?\*\*[:.]?\s|^[^:]{1,30}:\s/.test(b.text.trim()) && /^\*\*/.test(b.text.trim()));
  if (termLines.length >= 5) add('WRT-10', 'R', `${termLines.length} "**Term:** explanation" items`, termLines[0].start, '', 'Write it as sentences, or drop the bold terms.');
  const bold = (text.match(/\*\*[^*\n]+\*\*/g) || []).length;
  if (bold >= 6 && bold > nWords / 40) add('WRT-10', 'R', `${bold} bold spans in ${nWords} words`, 1, '', 'Bold only what the reader must not miss.');
  const emojiHeads = headings.filter((b) => /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u.test(b.text));
  if (emojiHeads.length >= 2) add('WRT-10', 'R', 'Emoji in headings', emojiHeads[0].start, emojiHeads[0].text, 'Remove decorative emoji.');

  findings.sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier] || a.line - b.line);
  const seen = new Set();
  const uniq = findings.filter((f) => { const k = `${f.id}|${f.line}|${f.title}`; if (seen.has(k)) return false; seen.add(k); return true; });
  return { file, genre, metrics, findings: uniq, counts: { R: uniq.filter((f) => f.tier === 'R').length, T: uniq.filter((f) => f.tier === 'T').length } };
}

function collect(paths) {
  const out = [];
  const skip = new Set(['node_modules', '.git', 'dist', 'build', '.venv', 'venv', '__pycache__', 'site-packages']);
  const agentDirs = new Set(['.claude', '.agents', '.cursor', '.codex', '.gemini', '.kiro', '.windsurf', '.trae', '.qoder', '.cline', '.roo', '.opencode']);
  const visit = (p, explicit) => {
    let st; try { st = fs.statSync(p); } catch { return; }
    if (st.isDirectory()) { if (skip.has(path.basename(p)) || (!explicit && agentDirs.has(path.basename(p)))) return; let names = []; try { names = fs.readdirSync(p).sort(); } catch { return; } for (const e of names) visit(path.join(p, e), false); }
    else if (st.isFile() && (explicit || /\.(md|mdx|txt)$/i.test(p)) && st.size < 2_000_000) out.push(p);
  };
  paths.forEach((p) => visit(p, true));
  return out;
}

export function writingMain(opts, version) {
  if (opts.genre && !GENRES.includes(opts.genre)) { console.error(`--genre must be one of: ${GENRES.join(', ')}`); return 1; }
  const inputs = [];
  const targets = opts.paths.length ? opts.paths : ['.'];
  if (targets.includes('-')) inputs.push({ file: '(stdin)', text: fs.readFileSync(0, 'utf8') });
  for (const p of collect(targets.filter((t) => t !== '-'))) inputs.push({ file: path.relative(process.cwd(), p).split(path.sep).join('/') || p, text: fs.readFileSync(p, 'utf8') });
  if (!inputs.length) { console.error('No .md, .mdx or .txt files found (use "-" to read stdin).'); return 1; }
  const results = inputs.map((i) => analyzeText(i.text, { file: i.file, genre: opts.genre }));
  const all = results.flatMap((r) => r.findings).filter((f) => TIER_RANK[f.tier] <= TIER_RANK[opts.minTier]);
  const counts = { R: all.filter((f) => f.tier === 'R').length, T: all.filter((f) => f.tier === 'T').length };
  const exit = opts.strict && counts.R > 0 ? 2 : 0;
  if (opts.format === 'json') { console.log(JSON.stringify({ version, mode: 'writing', note: NOTE, genre: opts.genre || null, files: results.map((r) => ({ file: r.file, metrics: r.metrics })), counts, findings: all }, null, 2)); return exit; }
  if (opts.format === 'brief') {
    for (const f of all.slice(0, opts.max)) console.log(`${f.tier} ${f.id} ${f.file}:${f.line} ${f.title}`);
    console.log(`-- ${results.length} files · Reflex ${counts.R} · Taste ${counts.T} · ${NOTE}`);
    return exit;
  }
  let cur = null;
  for (const f of all.slice(0, opts.max)) {
    if (f.file !== cur) { cur = f.file; console.log(`\n${cur}`); }
    console.log(`  ${String(f.line).padStart(5)}  [${f.tier}] ${f.id}  ${f.title}`);
    if (f.snippet) console.log(`         "${f.snippet}"`);
    console.log(`         fix: ${f.fix}`);
  }
  console.log(`\nanti-slop ${version} writing: ${results.length} files · ${TIER_NAME.R} ${counts.R} · ${TIER_NAME.T} ${counts.T}`);
  console.log(NOTE);
  console.log('Findings are leads for an editor, not verdicts: check the genre, the author\'s voice and whether the pattern repeats.');
  return exit;
}
