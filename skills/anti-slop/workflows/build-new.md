# Workflow: build new UI

Use for a new page, screen, feature, component or product.

## Inputs
Brief, existing code/design system, real content and material (screenshots, data, copy, photos), target platforms.

## Steps
1. **Read context**: DESIGN.md, PRODUCT.md, tokens/theme, component library, routes, conventions, nearby screens. Note what must be reused.
2. **Inventory material**: list what's real (content, data, proof, images) and what's absent. List what the visitor or user came for (landing: offer, price, trust, how to act, where and when). Each stays in the build even without data: a visible slot, or marked sample content (SKILL.md §8). Absent proof stays absent.
3. **References** (a new visual direction without a design system): ask for examples and write the Taste brief (`direction-and-modes.md` §1). Batch it with the questions of step 6.
4. **Mode + Direction** (new site or product: the full direction package, `art-direction.md` §4): pick the surface mode per screen; with no existing design system or chosen direction, roll a design seed first (`direction-and-modes.md` §6); write the 5-line Direction (Lite: one line). Persuade/Experience: also name one **memorable move** (`direction-and-modes.md` §2). Persuade/Deep: also pick the hero shape and section forms from content (`direction-and-modes.md` §6).
5. **Concepts** (a new product or site, a major page, a new visual direction): after the Direction questions, sketch 2–3 concepts that differ in composition, character and way of presenting the content, not three variants of one card grid. For each: a working HTML preview of the first screen and two key sections at desktop and phone widths (not only a text description), why it fits this product and how it helps the user. Concepts must differ on the axes in `art-direction.md` §6; run `scripts/concept-compare.mjs` on the previews and rework a concept that differs mostly in color. Let the user choose before building, unless the request already fixes the direction. Small projects where the user wants no rounds: choose one direction yourself, state it, build. Skip for a component, a screen inside an established system or a targeted change.
   **Palette choice**: show the concept palettes before building: `node <skill-dir>/scripts/design-seed.mjs --count 3 --html <temporary file>` (add `--brand` to keep a brand hue), or palettes you derived from the references, shown the same way. The user picks. Skip when the brand or DESIGN.md fixes the colors or the user asked for no questions.
6. **Ask once if needed**: only questions whose answers change the result (audience, the one action, available material, tone), batched. Otherwise state assumptions and proceed.
7. **Platform guidance**: for web UI, CSS layout or animation and client-side JavaScript, consult current guidance for the features you are about to use (optional, needs network: `references/code/modern-web-guidance.md`).
8. **Plan states**: list the states the UI needs (`states-and-feedback.md` §1).
9. **Tokens first**: reuse or define tokens (color roles, type scale, spacing, radius, elevation, motion) before components.
10. **Build the lead first**: the hero / main view / primary component. Render it, check the Floor, then run the revision round (`craft.md` §7) before building the rest.
11. **Build the rest**: content-driven sections/components; reuse components; one primary action per view.
12. **States and edge cases**: implement loading/empty/error/success/disabled; feed worst-case data.
13. **Motion last**: only what passes the frequency/purpose gate; reduced-motion path.
14. **Verify**: run the verification ladder for the active mode (SKILL.md). Fix every Floor finding. Re-render. New site or major page: run the creative review on desktop and phone screenshots (`creative-review.md`).
15. **Report**: build output contract (SKILL.md). For a new visual direction add one line on taste: what came from the references or the user's choice, and what the revision round changed.

## Exit criteria
- Floor: zero findings (scanner + manual).
- Nothing from the step 2 list is missing.
- Persuade/Experience: the memorable move is visible on the first screen at desktop and phone widths.
- Revision round done on the lead screen (Standard, Deep), or reported as not possible.
- Direction visible in the result (swap test passes). DESIGN.md, where the project keeps one, matches the code of the chosen concept.
- States implemented for what was built.
- Verified at the widths the mode requires, or limitations stated.
