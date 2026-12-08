# Workflow: redesign / de-slop

Use when asked to redesign, clean up, de-slop, or improve existing UI. Preserve features, content, section order, business logic, routes, analytics and API contracts unless told otherwise.

## 1. Audit first
Run `workflows/audit.md` (lightweight in Lite). Show the findings and the proposed Direction; wait for agreement unless the user already said to proceed.

## 2. Triage
| Level | Signal | Approach |
|---|---|---|
| Heavy | many Reflex hits, no direction, template structure | full process: Direction + all passes |
| Light | coherent brand with local slop | **polish mode**: fix only findings; keep brand |
| None | already considered | 2–3 refinements max, only if the user agrees |

**Full change of visual direction**: before building, show 2–3 concepts that differ in composition, character and presentation of content, unless the user already approved one. Collect references and offer the palette choice first (`workflows/build-new.md` steps 3 and 5). Run the revision round on the lead screen (`references/craft.md` §7). After the choice, build it and update DESIGN.md to match the code.

**Targeted improvement**: no concept round. Keep the visual system, content, behaviour and everything outside the task.

## 3. Ordered passes
Passes remove defects; they do not give the result a look. For a full change of direction, work from the Taste brief and `references/craft.md` as well.

Finish each pass across the whole scope before the next (or apply all passes in one rewrite, but apply every one):
1. **Spacing**: snap to the scale; inside < between; remove arbitrary values.
2. **Color**: tinted neutral ramp; 3 text roles; one accent that is not a stock default; hairlines; remove hue gradients, glows, tinted rainbow boxes.
3. **Icons**: one set, size, stroke; emoji → icons or nothing; drop decorative icons and tiles.
4. **Copy**: hype words, AI rhetoric, generic CTAs, greetings, exclamations, invented claims out; specific nouns, numbers, outcomes in.
5. **Type**: chosen faces, 2–3 weights, scale, sentence case, no tracked caps, tabular numbers.
6. **Layout**: hierarchy and composition by content; app shell; one primary action; no nested cards.
7. **Details**: radii (concentric), elevation ladder, focus rings, browser surfaces, states.
8. **Visuals**: remove blobs/orbs/fake mockups; real screenshots/photos; one picture style.
9. **Motion**: remove loops and reflex reveals; tokens; reduced motion.

Before rewriting layout, animation or client-side behaviour, consult current platform guidance for the features involved (optional, needs network: `references/code/modern-web-guidance.md`).

## 4. Dials (named adjustments users can request)
- **Quieter**: saturation to ~70–85%, weights down a step (900→600, 700→500), accent ≤ 5%, motion distances 4–12px, remove one decoration layer.
- **Bolder**: larger scale contrast (ratio up a step), stronger type voice, one confident color moment, bigger real imagery; still no glows/gradients by reflex.
- **Distill**: 1–2 colors + neutrals, one family, 3–4 sizes, 2–3 weights, remove every element that fails the remove test.
- **Denser**: control height 32–36, row 32–40, 13–14px text, tighter group gaps; keep alignment and targets on touch.
- **Warmer / cooler**: shift neutral hue and accent family per World table.
Apply a dial on top of the passes, never instead of them.

## 5. Do not
Rename the product; invent features/claims/data; replace removed decoration with new decoration (glass → grain → neon → bento); apply one house style to every product; change information architecture silently.

## 6. Verify & report
Verification ladder for the mode; compare against the audit findings item by item (fixed / skipped with reason / no change needed). Report: Direction, per-pass summary, files touched, verification performed, remaining risks.
