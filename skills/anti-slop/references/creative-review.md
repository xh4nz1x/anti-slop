# Creative visual review

> **TL;DR**
> - A technically clean page can still be dull, generic or incoherent. This review judges the visual result on ten criteria, each with evidence (a screenshot, a selector, a measured value) and one concrete recommendation.
> - Scores 1–5 are a note-taking aid, not a metric of beauty. The final judgment on taste belongs to a person; say so in the report.
> - Run it after objective checks pass (render-check, scanner), at desktop and phone widths, before and after significant changes.

## Contents
1. When to run · 2. Inputs · 3. Ten criteria · 4. Evidence rules · 5. Report format · 6. Before/after · 7. Limits

## 1. When to run
- After building a new page or site (Standard: lead screen; Deep: every page type).
- After a redesign or a round of visual feedback.
- When comparing concepts (`art-direction.md` §6).
Objective defects (overflow, contrast, focus, broken images) come first: fix them, then review taste.

## 2. Inputs
- The direction package or DESIGN.md: the review measures the result against the intended idea.
- Screenshots: first screen and full page at 1440 and 390, plus 768 when layout changes there; key interactive states (menu open, hover on the main element, form error).
- Measured facts when available: fonts in use, type sizes, background colors and their areas, number of section forms (render-check reports some of these).

## 3. Ten criteria
| # | Criterion | Question | Evidence to cite |
|---|---|---|---|
| 1 | Fit with the concept | Is the stated idea visible, and where? | the screens where it shows; where it disappears |
| 2 | Expressiveness | Is there one strong, memorable decision per key screen? | the decision and its size on screen |
| 3 | Distinctiveness | Would it still fit a competitor? (swap test) | elements that are specific vs. generic |
| 4 | Composition | Clear lead per screen, deliberate grid, varied forms? | 25% zoom screenshot; section forms in order |
| 5 | Typography | Scale with contrast, consistent roles, good measure, Cyrillic quality? | sizes in use; line length; problem lines |
| 6 | Color system | Roles and proportions as planned; contrast; sections differ on purpose? | colors by area; where an accent is overused |
| 7 | Visual material | Images real, consistent grading and crop, right for the business? | weak images with location; crop problems at 390 |
| 8 | Rhythm | Density alternates; transitions intentional; no monotone stretch? | the run of similar sections, if any |
| 9 | Coherence | One language across pages, states and components? | inconsistent elements with selectors |
| 10 | Usability | The main scenario is easy; expression never blocks reading or action? | steps to the main action; obstructions |

Score each 1–5 with one sentence of evidence. A 5 needs a reason as specific as a 2.

## 4. Evidence rules
- Every judgment points at something: "hero at 390 px: headline wraps to 6 lines and pushes the action below the fold (`h1`, 44 px)".
- Separate what you observed from what you infer.
- No adjectives without a location ("looks cheap" → which element, why, what to change).
- Recommendations are concrete and buildable: "drop the third card and set the remaining two as a 7/5 split with the photo on the larger side".

## 5. Report format
```
Creative review — <page>, <widths>, <date>
Direction: <one line>
1 Concept fit      4/5  <evidence> → <recommendation>
2 Expressiveness   2/5  <evidence> → <recommendation>
…
Top 3 changes: <ordered by impact>
Needs a human eye: <what only the user can judge: taste, brand feel>
Not reviewed: <states, pages or widths not seen>
```

## 6. Before/after
After changes, take the same screenshots at the same widths and compare. Report what changed per criterion. Do not report a problem as solved without looking at the new screenshot.

## 7. Limits
- This review cannot prove a design is beautiful; it can show whether decisions are deliberate, consistent and suited to the business.
- Do not average the scores into one number for the user.
- When the user disagrees with a judgment, record their view as feedback instead of arguing taste (`workflows/feedback.md`).
