# Workflow: copy and microcopy review

Use for landing copy, UI text, errors, empty states, emails inside the product, onboarding.

## Steps
1. **Collect** all visible strings in scope (components, i18n files, CMS content). Run `slop-scan` (copy rules cover EN + RU hype words, AI rhetoric, generic CTAs, exclamations, em-dash density, emoji bullets, invented-stat patterns).
2. **Facts** — every claim, number, quote, logo checked against PRODUCT.md or the user. Unknown → slot or removal.
3. **Swap test** on headline, subline, section headings.
4. **Rhetoric pass** — remove patterns from `copy-and-microcopy.md` §3.
5. **Function pass** — buttons verb + object; errors what/why/what to do; empty states reason + action; confirmations name the object; loading describes the work.
6. **Consistency** — glossary terms, case (sentence case), punctuation (no periods on labels), number/date formats via `Intl`, plurals.
7. **Length** — hero ≤ ~10 words headline, ≤ ~20 words subline; ~80 words/screen; labels fit translated lengths (+30–40%).
8. **Report** — table:

| Location | Current | Problem (ID) | Proposed |
|---|---|---|---|

Keep the product's voice; don't rewrite brand-approved copy without saying so.
