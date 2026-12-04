# Factual integrity

> **TL;DR**
> - Never invent facts, sources, quotations, statistics, experiences or credentials. Missing information becomes a visible gap, not a plausible sentence.
> - A claim that needs outside support names the source: author or organization, year, link or title. If you have none, say the claim is unsupported or cut it.
> - Keep fact, assumption, estimate and opinion distinct, and keep real uncertainty.
> - While editing, do not add, change or sharpen a claim.

## Contents
1. Claims that need a source · 2. Handling missing sources · 3. Uncertainty · 4. Numbers · 5. Editing without drifting · 6. First-person content

## 1. Claims that need a source
- Statistics, percentages, rankings, market sizes, dates of events.
- "Research shows", "experts agree", "studies prove", "according to specialists", consensus and "widely known" claims about contested or technical topics.
- Quotations and attributions.
- Medical, legal, financial and safety statements.
- Product facts (features, versions, prices, compatibility) that the author did not supply.

A citation next to a claim is not proof that the source says it. The scanner only checks that one is present in the same sentence or attached right after it; the reviewer still checks that the source supports the claim.

Common-knowledge, low-stakes statements ("water boils at 100 °C at sea level") do not need a citation.

## 2. Handling missing sources
When you are generating and have no verifiable source:
1. Do not write a citation from memory unless you are sure it exists and says that. Prefer the claim in general terms without a fake reference.
2. State the claim at the confidence you have: "I recall this from…, check it" or "unverified".
3. Leave a visible placeholder: `[source needed]`, `[figure to be confirmed]`, `[подтвердить цифру]`.
4. Search or ask for the source if a tool or the user can provide it.

When you are auditing: list each unsupported claim with the excerpt and what kind of evidence it needs.

## 3. Uncertainty
- Fact: verifiable and verified. State it flatly.
- Assumption: something you rely on. Say so ("assuming the API stays free").
- Estimate: a number with a basis and a range.
- Opinion: marked as the author's view.
- Do not turn "may", "often", "in some cases" into "always". Do not turn a real limitation into a vague disclaimer either. State it once where it applies.
- Remove hedges only when they are reflexive (WRT-08) and the underlying claim is solid.

## 4. Numbers
- Keep units, periods and denominators ("12% of 4,000 respondents in March 2026").
- No false precision (98.73%) unless measured.
- Do not round in a way that changes the story.
- If a rewrite changes a figure's wording, re-check it against the source.

## 5. Editing without drifting
Before returning an edit, compare it to the source:
- Every number, name, date and quotation is identical.
- No claim is new. No claim is stronger or weaker than before.
- No example, comparison or "for instance" was added that the author did not give.
- Terms and product names are unchanged.

Matching names and figures is not enough. For each claim that matters, check:

| Check | Question |
|---|---|
| Actor | Who does it? Did a passive rewrite drop or invent the actor? |
| Action | What happens? |
| Object | To what? |
| Quantity | Same value and unit? |
| Scope | Same period, sample and denominator? |
| Cause | Is cause still cause, and correlation still correlation? |
| Negation | Is every "not" still there, attached to the same thing? |
| Conditions | Are the "if", "only" and "except" intact? |
| Certainty | Same hedges and caveats? |
| Attribution | Does each quote or opinion belong to the same speaker? |
| Literals | Links, quotes, commands, paths, code and formatting unchanged? |

"Errors fell by 12%" cannot become "performance improved by 12%". The figure matches and the claim is different.

`slop-scan.mjs --writing --compare <source> <edited>` reports differences in numbers, links, code, paths, quotations, names and in the count of negation, condition and hedge words. It cannot prove that a paraphrase means the same thing; the example above passes it. Say so in the report.

If a sentence is empty and the fact behind it is not in the source, delete the sentence and tell the author what is missing.

## 6. First-person content
- Do not invent personal experience, feelings, memories, tests you ran, customers you served or places you have been.
- An AI assistant should not claim human experience in text written in its own voice.
- When writing in the user's voice, use experience the user supplied; ask for it if the genre needs it (a personal essay, a testimonial, a case study).
