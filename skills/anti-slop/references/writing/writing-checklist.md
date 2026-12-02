# Writing quality checklist

> **TL;DR**
> - Run the 14 checks before delivering generated or edited text. If the text is already good, leave it alone.
> - Report findings with severity, exact excerpt, category (WRT ID), explanation and a suggested fix.
> - Scores, if used, are an editorial quality indicator, never a probability that AI wrote the text.

## Contents
1. The 14 checks · 2. Finding format · 3. Diagnostic categories · 4. Severity · 5. Report template

## 1. The 14 checks
1. Does the text answer the actual request?
2. Are there unnecessary introductions?
3. Are there generic AI-style expressions (WRT-01, 02, 05, 06, 07)?
4. Are ideas repeated (WRT-14)?
5. Are claims supported (WRT-13, `factual-integrity.md`)?
6. Does the rhythm feel mechanical (WRT-09)?
7. Are transitions repetitive (WRT-11)?
8. Is the text unnecessarily verbose?
9. Is the formatting appropriate to the task (WRT-10)?
10. Does the language sound natural in the selected language (WRT-16, language guide)?
11. Does the tone match the genre (`tone-and-register.md`)?
12. Has the author's voice been preserved?
13. Were any facts added or changed?
14. Is the conclusion actually necessary?

## 2. Finding format
```
[P2] WRT-03 · "It's not just a tool, it's a partner." (para 2)
Problem: contrast formula; the second clause says nothing checkable.
Fix: say what it does: "It drafts replies from your past tickets."
Confidence: likely (repeats in paras 4 and 6)
```
Short excerpts only (quote the shortest span that shows the problem). Do not rewrite the whole text in an audit unless asked.

## 3. Diagnostic categories
Formulaic language · Repetition · Empty statements · Promotional tone · Sentence rhythm · Structure and formatting · Factual integrity · Genre appropriateness · Language naturalness · Authorial voice preservation.

Rate each Clean / Minor / Needs work, with the evidence. A summary line such as "editorial quality: 3 categories need work" is acceptable. A number like "73% AI" is not.

## 4. Severity
- **P0**: invented facts, sources, quotes, experiences; a changed meaning in an edit; a claim that could mislead on health, money, law or safety.
- **P1**: unsupported authority, wrong register for the reader, text that does not answer the request, language errors that obscure meaning.
- **P2**: repeated formula or transition, empty paragraphs, over-formatting, promotional adjectives without evidence.
- **P3**: isolated phrase, small rhythm or punctuation issue, preference.

Do not inflate severity. Group repeated patterns into one finding with all locations. Do not flag a single common phrase as evidence of AI writing.

## 5. Report template
```
Text: <title/short ID>  Language: EN|RU|mixed  Genre: <genre>  Mode: audit|humanize|proofread|generate
Verdict: Leave as is | Light edit | Rewrite
Findings: (by severity, finding format above)
Preserve: what works and must stay
Not verified: claims or facts you could not check
Note: editorial analysis; style alone cannot show who or what wrote the text
```
