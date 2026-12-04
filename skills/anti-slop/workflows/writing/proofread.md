# Workflow: proofread

Use for "fix the mistakes", "check grammar", "proofread", final polish of text the author considers finished.

## Steps
1. **Language and variant**: detect language per paragraph; note US/UK spelling, ты/вы, the author's quote and dash style.
2. **Correct**: grammar, spelling, punctuation, syntax, agreement, wrong or inconsistent terminology, broken references, typography that the language requires (Russian «ёлочки», non-breaking spaces where the author uses them).
3. **Clarity**: fix only sentences that are ambiguous or broken. Do not restyle clear sentences.
4. **Leave alone**: voice, rhythm, word choice, deliberate fragments, dialect, intentional repetition, formulas that are merely common, the author's punctuation habits (dashes, ellipses, exclamation marks).
5. **Verify**: facts, numbers, names, quotes unchanged (for files, `slop-scan.mjs --writing --compare <source> <corrected>`). If a mistake might be a fact error (a date, a name), flag it instead of silently correcting.
6. **Deliver**: the corrected text. For substantial changes, a short list of corrections; use a tracked-change style (`~~old~~ new`) only if asked.

## Rules
- No stylistic rewrite. If you see slop patterns, mention them once at the end and offer the audit or humanize workflow.
- Do not "correct" correct Russian, such as the tire between subject and predicate, deliberate colloquialisms, or case forms.
- Lite: same procedure; skip the correction list.
