# Workflow: humanize and rewrite

Use when asked to make text sound natural, remove AI-style wording, rewrite, tighten or "de-slop" an existing text. "Humanize" here means removing generic patterns, not adding fake human traits.

## Steps
These are duties of one editing pass, not separate runs or models. In a short message several take a sentence of thought.

1. **Frame**: language, genre, audience, purpose, format, register, person and tense, terminology, deliberate quirks (`editing-and-voice.md` §1), and how deep the edit may go (§5).
2. **Read for content**: list the claims, positions, conditions, limits, causes, dates, numbers, names, links and terms the text carries. Facts, quotes, commands and code stay byte-for-byte.
3. **Find problems**: for files, `node <skill-dir>/scripts/slop-scan.mjs --writing <file> [--genre …]`, then judge meaning and structure by hand (`workflows/writing/audit.md` steps 2–5). If the text is already good, say so and stop, or fix only real errors.
4. **Edit**, in this order: invented or unsupported claims, empty sentences, formulaic openers and closers, repeated transitions and contrasts, duplicated ideas, officialese, excess formatting, register mismatches. Restructure a sentence only when it reads better afterwards. Cut padding, not content.
5. **Check meaning**: compare claim by claim (`factual-integrity.md` §5). For files, keep the source and run `slop-scan.mjs --writing --compare <source> <edited>`, then explain or undo every reported difference. The script covers protected elements only.
6. **Copy desk**: spelling, punctuation, grammar, terminology, one consistent style.
7. **Read whole**: rhythm, paragraph logic, repeats, fit to the genre. Run `references/writing/writing-checklist.md`.
8. **Deliver**: the edited text, a short list of substantial changes, and the questions only the author can answer (missing source, unclear claim, number to confirm). Say what you could not check.

**Do not**: add facts, examples, anecdotes or emotions; add typos, slang or "imperfections"; make informal text formal or professional text casual; swap terms for synonyms; replace a removed formula with a new one; remove real hedges; change what a claim says.

## Rules
- Russian text is edited by Russian norms (`russian-writing.md`): do not impose English rhythm, do not strip the grammatical tire, keep ты/вы.
- With writing samples, match tone and rhythm, never mistakes.
- Do not promise to pass AI detectors.
- Lite: light edit only (steps 1, 4, 5, 8), report in under 10 lines.
