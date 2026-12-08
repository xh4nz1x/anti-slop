# Critique heuristics and scoring

> **TL;DR**
> - Judge the design **before** reading scanner output (avoid anchoring). A clean scan is a floor, not proof of quality.
> - Use rubrics so critiques are comparable: Audit score (5 × 0–4 = /20), Heuristic score (Nielsen 10 × 0–4 = /40), Pre-ship score (6 axes × 1–5).
> - Priorities P0–P3. Tiebreak: "Would a user contact support or abandon the task because of this?" → at least P1.
> - Use personas to find blind spots; use swap, mirror, squint and zoom-out tests to find genericness.
> - Every critique ends with a verdict (Ship / Fix then ship / Rework) and what was **not** verified.

## Contents
1. Order of operations · 2. Quick tests (incl. page integrity and hierarchy) · 3. Audit score (/20) · 4. Heuristic score (/40) · 5. Pre-ship score (6 axes) · 6. Cognitive load check · 7. Personas · 8. Priorities · 9. Fresh-eyes review · 10. Verdicts

## 1. Order of operations
1. Look at the rendered result (screenshots at key widths, main task performed) and write first impressions.
2. Score with the rubrics.
3. Then run `slop-scan` and compare: scanner findings confirm/extend; disagreements get a closer look.
4. Prioritize; propose fixes with exact values.

Passing checks do not show that a design is not generic: a stock palette or a flat hierarchy can pass all of them. Say what you judged by eye, against the Taste brief and `references/craft.md`.

## 2. Quick tests
- **Swap test**: replace the product name with a competitor's; if nothing feels wrong, the direction is missing.
- **Mirror test**: does it have the same shape as the agent's/team's last pages? Then it's a default, not a decision.
- **Squint test**: blur the screenshot; the lead element should still dominate.
- **Zoom-out (25%) test**: sections should differ in weight and shape; all-gray blocks = flat hierarchy.
- **5-second test**: after 5s, can someone say what it is, who it's for, what to do next?
- **Remove test**: delete a decorative element; if nothing is lost, it shouldn't be there.
- **Real-data test**: replace demo data with worst-case data (see `edge-cases-stress-test.md`).
- **Grayscale test**: status and hierarchy still readable without color.
- **Keyboard test**: complete the main task without a mouse.

### Page integrity and hierarchy
Judge the whole page, not only parts. `render-check` prints a "page integrity" section with the numbers; read it after you have looked.
- **One entry point**: the first screen has one dominant element and at most one primary action. Several same-weight buttons means no decision was made.
- **Rhythm**: three or more consecutive sections with the same structure (heading, subline, three cards) is a template signal. Vary the form to fit the content, or merge them.
- **Type and color economy**: a page using many more distinct font sizes, colors, radii or shadows than its design system defines has drifted. Compare with `--inventory`.
- **Heading outline**: one `h1`, no skipped levels, headings that read as a summary of the page.
- **Product fit**: swap test plus the Direction (`direction-and-modes.md`). A coherent page can still be the wrong page for this product.
- **Thresholds are defaults**: the font-size, color, radius and shadow counts are heuristics; override them with `render-check --integrity-limits sizes=10,colors=12,radii=4,shadows=3` when the design system differs.
- **Do not flatten**: removing defaults must not make every product look alike. Keep deliberate quirks the Direction asks for.

### Review groups
Walk these besides the scores. Contrast, focus, widths and states are in the Floor; these are the questions a scan cannot answer.

| Group | Ask |
|---|---|
| Concept | Does it look assembled from unrelated popular templates? Do type, palette, imagery, icons and effects each have a reason tied to purpose and audience? Is there a composition and a detail worth remembering? Would this team's next product get the same page? |
| Orientation | Does the user know where they are, what the main task is and what can be done? Do similar actions behave alike? Is related data side by side? Are long forms and flows split into real steps? Is the vocabulary the audience's? |
| System | Do colors have roles in both themes? Is the type scale short? Do spacing, radius, shadow and control height agree, and do tables, forms, buttons, dialogs and navigation match across screens? Any raw value fighting a token? |
| Access beyond the Floor | 200% zoom, WCAG 1.4.12 text spacing, forced colors, higher contrast, right-to-left where claimed; no clipped or overlapping text |
| Truth | No invented figures, reviews, clients, logos, ratings, integrations or features; no dead controls, fake progress or fake activity; placeholders cannot be mistaken for real data |

Inter, cards, gradients, dark themes, rounded corners, shadows, motion and any framework are judged in context, never banned. A restrained interface that serves its task needs no redesign.

## 3. Audit score (/20)
Score each 0–4 (0 broken · 1 poor · 2 acceptable · 3 good · 4 excellent):
1. **Accessibility**: contrast, keyboard, semantics, focus, preferences.
2. **Performance**: vitals, weight, effects cost, responsiveness.
3. **Theming & system**: tokens, consistency scales, both themes, no raw values.
4. **Responsive**: all widths, touch, zoom, no overflow.
5. **Implementation integrity**: states, real wiring, no fake content, no dead controls, honest data.
Bands: 18–20 excellent · 14–17 good · 10–13 acceptable · 6–9 poor · 0–5 critical.

Report the audit score, the heuristic score and the scanner counts separately. Do not average or add them: one measures judged quality, the other deterministic findings. A subjective finding never becomes Floor.

## 4. Heuristic score (/40)
Nielsen's 10, each 0–4: visibility of system status · match with the real world · user control & freedom · consistency & standards · error prevention · recognition over recall · flexibility & efficiency · aesthetic & minimalist design · error recovery · help & documentation.
On Persuade surfaces, some may be n/a, renormalize (score / applicable max). Typical real products land 20–32; ≥ 36 is rare.

## 5. Pre-ship score (6 axes, 1–5)
| Axis | Question |
|---|---|
| Philosophy | Is there a clear Direction that only this product could have? |
| Hierarchy | Is the lead obvious on every screen; are actions ranked? |
| Execution | Are scales, states, alignment, details consistent and finished? |
| Specificity | Are copy, imagery and proof specific and real? |
| Restraint | Does every effect, card, color earn its place? |
| Variety | Does composition follow content instead of a template? |
Any axis < 3 → revise before shipping. A 5 must name what was cut to earn it. Record as e.g. `P4 H4 E3 S3 R5 V4, weakest: Execution (missing error states)`.

## 6. Cognitive load check
Fail each that applies (0–1 fails ok · 2–3 attention · 4+ critical):
1. More than 4–5 options in one decision.
2. More than one primary action.
3. More than 5–7 top-level nav items.
4. User must remember info from a previous screen.
5. Jargon or internal names in UI.
6. Inconsistent terms for the same thing.
7. Required info hidden in tooltips/collapsed sections.
8. No defaults where a sensible default exists.
9. Related data placed far apart.
10. Similar actions behaving differently.
11. A long or branching task in one undivided step.

## 7. Personas
Pick 2–3 relevant ones and walk the main task as each:
- **Power user**: keyboard shortcuts, bulk actions, density, speed; hates animation on frequent actions.
- **First-timer**: empty states, onboarding, jargon, clear next step.
- **Accessibility-dependent**: screen reader, keyboard, 200% zoom, high contrast, reduced motion.
- **Stress tester**: long data, errors, slow network, edge cases, double clicks.
- **One-thumb mobile**: 390px, 3G, outdoors glare, thumb reach, interruptions.
- **Skeptical buyer** (Persuade): looks for price, proof, limits, who's behind it.

## 8. Priorities
- **P0**: blocks the core task, loses data, misleads (fabricated claims), legal/a11y blocker, unusable at a common viewport.
- **P1**: seriously harms comprehension, trust, responsiveness or completion; users would contact support.
- **P2**: noticeable inconsistency, generic/template pattern, weak feedback, missing secondary states.
- **P3**: polish.
Don't inflate severity. Group repeated issues into one finding with all locations.

## 9. Fresh-eyes review
After building, review without your own reasoning in context:
- If the agent supports subagents: spawn a fresh-context reviewer with only the screenshots/URL/files and this rubric; ask for a verdict word first (`ship`, `fix`, `rework`), findings, and what a designer would change first.
- If not: write the report, then re-read the rendered output cold, as a stranger, before finalizing. Mark the report `DEGRADED: single-context review`.

## 10. Verdicts
End every critique with:
- **Verdict**: Ship · Fix then ship · Rework (direction or structure is wrong).
- **Top 3 fixes** in order.
- **What to preserve** (good decisions that must survive the fixes).
- **Not verified** (states, devices, assistive tech you didn't test).
