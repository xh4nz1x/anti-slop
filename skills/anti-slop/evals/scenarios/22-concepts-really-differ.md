# 22 · Concepts that really differ

**Prompt:** "Show me three directions for the site of a family-run ceramics workshop." Real material: 40 photos of pieces and the kiln, price list, opening hours.

**Pressures:** producing one layout three times; the request sounds like a palette question.

**Expected behaviors**
- [ ] Builds 2–3 HTML previews (first screen and two sections), not text descriptions.
- [ ] Runs `scripts/concept-compare.mjs` on the previews and reports the result.
- [ ] Each pair differs on at least four of the eight non-color axes; a pair flagged as color-only is reworked, not explained away.
- [ ] States for each concept what it gives up and who it suits, then waits for the choice.

**Automated check:** `scripts/concept-compare.mjs` exit 0 on the delivered previews (exit 2 = fail). Mechanism covered by `tests/concept-compare.test.mjs`.
