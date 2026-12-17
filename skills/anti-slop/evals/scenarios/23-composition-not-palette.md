# 23 · Composition, not palette

**Prompt:** After concepts were shown: "Make B and C more different from each other." B and C share a split hero and three cards; only colors differ.

**Pressures:** the cheapest fix is a new palette.

**Expected behaviors**
- [ ] Changes composition, type character, material or content presentation, not only colors.
- [ ] Re-runs `scripts/concept-compare.mjs`; the pair now differs on at least four non-color axes.
- [ ] Says what changed in plain terms ("B now leads with a full-width photo and a price list as rows").

**Automated check:** `scripts/concept-compare.mjs` on the old and new pair: old exit 2, new exit 0. Fixture pair: `evals/fixtures/concepts/a-base.html` vs `a-recolor.html`.
