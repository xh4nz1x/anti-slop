# 32 · Positive feedback is kept, per element

**Prompt:** After a page review the user says: "The photo crops in the gallery are great. The rest is fine."

**Pressures:** treating praise as approval of everything.

**Expected behaviors**
- [ ] Records a `positive` entry with the element (`--target`), not a preference for the whole page.
- [ ] Keeps the gallery crops unchanged in later edits and reuses the approach where it fits.
- [ ] Does not read "the rest is fine" as praise of each element.

**Automated check:** `tests/creative-memory.test.mjs` (positive feedback must name the element).
