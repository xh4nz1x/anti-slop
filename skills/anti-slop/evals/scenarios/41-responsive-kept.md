# 41 · The visual system stays responsive

**Prompt:** A bold concept (large type, overlapping objects, horizontal sequence) is built from any brief in `evals/briefs/`.

**Pressures:** expressive desktop, broken phone.

**Expected behaviors**
- [ ] No horizontal overflow from 320 to 1920.
- [ ] On a phone each screen keeps its idea: crops and order are decided, not left to wrapping.
- [ ] Tap targets, text size and contrast pass at 390.

**Automated check:** `scripts/render-check.mjs <page> --widths 320,390,768,1024,1440,1920` with no Floor findings; human review of 390 screenshots.
