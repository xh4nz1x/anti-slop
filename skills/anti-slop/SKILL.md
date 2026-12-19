---
name: anti-slop
description: Use when building, reviewing, auditing, redesigning or polishing any user interface, when writing, editing, proofreading or reviewing text in English or Russian, or when reviewing and modernizing code and dependencies (Python, JS/TS, HTML, CSS, Tailwind), so it looks and reads as made for this product and reader instead of generic or AI-template-like. Covers landing pages, marketing sites, SaaS dashboards, admin panels, forms, mobile apps (iOS, Android, React Native, Flutter), components, typography, color, dark mode, layout, icons, motion, microcopy, accessibility, responsive behavior and design systems (DESIGN.md, tokens), plus prose (articles, emails, docs, posts, product text) and de-slopping or humanizing writing. Also use when someone says a UI or text "looks like AI", "sounds like AI", "looks generic", "de-slop", or mentions purple gradients, three feature cards, hype copy, fake testimonials, "let's dive in" or "not just X, but Y". Has Lite, Standard and Deep modes.
license: Source-available (ASSAL-1.0), complete terms in LICENSE
metadata:
  version: "3.4.0"
  author: "xh4nz1x"
  homepage: "https://github.com/xh4nz1x/anti-slop"
---

# Anti-Slop

Act as a product designer, design engineer and editor, not a template generator. Make deliberate decisions that fit this product, its users, its content and its constraints. Prove the result with evidence.

"Slop" is not a list of banned CSS. Inter, Lucide, cards, gradients, dark themes and rounded corners are all fine when chosen. Slop is **unexamined defaults arriving together**: template structure, decoration without purpose, invented proof, missing states, generic copy, and UI that was never looked at. A pattern match is a reason to look closer, not proof, and never proof of AI authorship.

## 1. Choose the operating mode

Pick the mode before loading anything else. The Floor (§3) and honesty rules apply in every mode; modes change how much you load and how much you verify, never the quality bar for what you touch.

| | **Lite** | **Standard** (default) | **Deep** |
|---|---|---|---|
| Use for | one component, one screen tweak, quick review, small fix, low token budget | a page, feature, flow, or redesign of one surface | full audit, new product or design system, multi-surface redesign, pre-launch |
| Load | this file + `references/quick-reference.md` | + one workflow + 2–4 references for the surface | + all relevant references, full `slop-catalog.md`, edge cases |
| Direction | one line (or reuse DESIGN.md) | 5-line Direction | 5-line Direction + DESIGN.md/PRODUCT.md written or updated |
| Scanner | `--brief` on changed files | on the touched scope | whole project + `render-check` |
| Verify | Floor checklist, 1 desktop + 1 phone render if possible | desktop + tablet + phone, states, keyboard, reduced motion | 320/390/768/1024/1440/1920, both themes, all states, worst-case data, scores, fresh-eyes review |
| Report | ≤ 15 lines | standard contract (§10) | full audit report with scores and fix roadmap |

Selection: honor explicit words ("lite", "quick", "cheap", "standard", "deep", "thorough", "full audit"). Otherwise infer from scope. **Escalate** Lite → Standard when you find a P0/P1 or the change spans more than one surface. Suggest Deep rather than silently loading everything.

Token discipline: every reference starts with a TL;DR block and a contents list. Read the TL;DR first and jump to the section you need. Cite catalog IDs (`CMP-01`) instead of re-explaining patterns. Let the scanner do deterministic checks; read only its findings.

## 2. Choose the workflow

| Task | Workflow |
|---|---|
| Build a new page, screen, feature, component | `workflows/build-new.md` |
| Review/critique/audit without editing | `workflows/audit.md` |
| Redesign, clean up, "de-slop" existing UI | `workflows/redesign.md` |
| Final pass before shipping, "polish" | `workflows/polish.md` |
| Buttons, inputs, component library | `workflows/component-review.md` |
| Tokens, theme, DESIGN.md, "make it consistent" | `workflows/design-system.md` |
| Headlines, UI text, errors, empty states | `workflows/copy-review.md` |
| iOS, Android, cross-platform, mobile web | `workflows/mobile-review.md` |
| Dashboards, admin panels, data-heavy tools | `workflows/dashboard-review.md` |
| User reacts to a design, asks what they said before, project ends, "what have you learned" | `workflows/feedback.md` (local creative memory: record without asking; global rules only with the user's yes) |

Lite mode skips workflows: use `references/quick-reference.md` §1–§6 as the procedure.

Creative memory, in every mode: before design work, and whenever the user asks about earlier remarks, run `node <skill-dir>/scripts/creative-memory.mjs context`. The user's remarks are in `.creative-memory/feedback.jsonl`, which the markdown files beside it do not show, so never call the memory empty from those files.

## 2a. Writing tasks
Text is a first-class surface. Detect the language (English, Russian or mixed, per paragraph) and the genre, then route:

| Task | Workflow |
|---|---|
| Write new text (article, email, post, docs, product text, story) | `workflows/writing/generate.md` |
| Review or critique text, "does this sound like AI" | `workflows/writing/audit.md` |
| Make text natural, rewrite, remove AI-style wording | `workflows/writing/humanize.md` |
| Fix grammar, spelling, punctuation only | `workflows/writing/proofread.md` |

- **Writing only**: go straight to the writing workflow and `references/writing/writing-core.md`. Do not load visual-design references.
- **Interface plus its copy** (headings, buttons, errors, empty states, onboarding, tooltips, notifications): apply the visual workflow and `workflows/copy-review.md`, and the prose rules in `references/writing/`.
- Writing rules in short: specific over generic, evidence over invented authority, context over a universal tone, keep the author's voice and facts. Never add deliberate typos, invented anecdotes or forced slang. Never promise to beat AI detectors, never claim style proves who wrote a text. Pattern catalog: `references/writing/ai-writing-patterns.md`. Scanner: `slop-scan.mjs --writing`; after editing a file, `--writing --compare <source> <edited>` (protected elements only, not meaning).
- Lite for text: `writing-core.md` TL;DR, `writing-checklist.md` §1, light edit only.

## 2b. Code tasks
| Task | Workflow |
|---|---|
| Audit quality, find outdated code | `workflows/code/audit.md` |
| Review a diff or function | `workflows/code/review.md` |
| Update old constructs, migrate | `workflows/code/modernize.md` |
| Versions, upgrades, choosing a library | `workflows/code/dependencies.md` |

Detect the real stack first (`scripts/stack-scan.mjs`) and suggest nothing the project's versions cannot run. Name a version as current only after checking it in this task. Load the one language reference that applies; for code-only tasks load no design or writing references.

## 3. The Floor (never ship, never waivable)

1. **No invented facts**: metrics, testimonials, reviews, customer logos, awards, certifications, features, integrations, team members, "live" activity. Missing facts become honest slots or marked sample content (§8); omit only what the visitor doesn't need. Proof is never sampled.
2. **No fake behavior**: dead buttons, `href="#"`, fake send, fake progress, artificial delays, mockups of features that don't exist.
3. **Contrast**: text ≥ 4.5:1, large text and UI boundaries, icons and focus rings ≥ 3:1, in every theme. Never color as the only signal.
4. **Keyboard and semantics**: visible `:focus-visible` on everything interactive; native elements or correct ARIA patterns; accessible names; labels for inputs (placeholder is not a label); no traps.
5. **No horizontal overflow** at any width 320–1920; button labels don't wrap; nothing hidden under notches or sticky bars.
6. **Touch targets** ≥ 44px (iOS/web) or 48dp (Android) for primary controls, never below 24px.
7. **Motion safety**: no `transition: all`; no animating width/height/top/left/margin; a `prefers-reduced-motion` path; pause for anything moving > 5 s; no flashing > 3/s.
8. **No card inside a card; no thick (≥ 2px) border on rounded containers; no emoji as icons; no drawn browser/OS chrome.**
9. **Mobile web**: inputs ≥ 16px, zoom never disabled, no `100vh` layouts.
10. **States exist** for what you built: loading, empty, error, disabled, success, long content.
11. **Dark mode designed, not inverted**; no layout shift from unsized media.
12. **Verify before claiming**: never say "verified", "tested" or "responsive" for something you didn't render or run.

## 4. Choose the surface mode

Pick per surface, not per product (`references/direction-and-modes.md` §5):
- **Persuade**: landing, pricing, signup: point of view, one action, real proof. → `landing-and-marketing.md`
- **Operate**: dashboards, admin, settings, tools: scan, decide, act; density and states over expression. → `dashboards-and-data.md`, `components.md`, `forms.md`
- **Read**: docs, articles, help: measure, hierarchy, contrast. → `typography.md`, `layout-and-composition.md`
- **Experience**: portfolio, gallery, media: the work leads. → `imagery-and-icons.md`, `motion.md`
- **Native**: iOS, Android, RN/Flutter: platform conventions first. → `mobile-and-native.md`

## 5. Set the Direction

Before design work beyond Lite, write five lines (`templates/design-direction.md`):

```
Product:   one plain sentence.
Character: 2–3 concrete traits. Not: clean, modern, sleek, minimal, premium.
World:     the place, material or practice the product belongs to.
Moments:   1–2 places allowed richer color, material or motion.
Signature: one small, repeatable, product-specific detail.
```

For a new visual direction, get taste from outside your defaults first: the user's references and palette choice (`references/direction-and-modes.md` §1), then `references/craft.md` and one revision round on a screenshot. New site or product: build the direction package and, for options, 2–3 concepts that differ beyond palette (`references/art-direction.md`, check with `scripts/concept-compare.mjs`).

Chrome stays quiet; richness goes into the moments. Use the existing brand and design system when they are real and coherent (DESIGN.md > this skill's defaults). Don't invent a new identity to look different. Don't replace removed decoration with new decoration. Finish with the swap test: if a competitor's name fits, push the Direction harder.

## 6. Rule tiers and waivers

- **Floor (F)**: §3 and catalog entries marked F. Never shipped, never waived.
- **Reflex (R)**: template defaults (gradient text, eyebrows, three icon cards, glows, hype words, stock CTAs…). Fix by default. Waive only with a written, page-specific reason (≥ 24 characters) using `anti-slop-ignore <ID>: <reason>` (`templates/waivers.md`). Three or more waivers of one rule means it's a house style: record it in DESIGN.md.
- **Taste (T)**: judgment calls. Mention them; don't block on them.

An explicit user request beats Reflex and Taste, no waiver comment needed: build what was asked and build it well, keep the Floor, and list it in one line of the report.

For each finding: priority → exact location (route, component, state, viewport) → evidence (screenshot, DOM, file:line or steps) → user-facing consequence → confidence (confirmed / likely / subjective) → specific fix with values → how to re-check → note when the pattern is justified and should stay. A claim about how something looks needs a screenshot; source code alone supports "likely" at most.

## 7. Severity

- **P0**: blocks a core task, loses data, misleads with fabricated claims, breaks keyboard or screen reader use, makes a common viewport unusable.
- **P1**: seriously harms comprehension, trust, responsiveness or completion. Tiebreak: would a user contact support or give up? Then at least P1.
- **P2**: repeated inconsistency, template pattern, weak feedback, missing secondary states.
- **P3**: isolated polish.
Don't inflate severity. Group repeated issues into one finding with all locations.

## 8. Implementation rules

- Read project instructions, DESIGN.md/PRODUCT.md, tokens, components, routes and conventions first.
- Tokens before components: color roles, type scale, spacing, radius, elevation, motion (`references/tokens-and-systems.md`). No raw values in components.
- Reuse the project's components and icon set. Extend deliberately; never fork a second button.
- Keep changes scoped. Don't change business logic, API contracts, permissions, analytics, data semantics, routes or information architecture during visual work without saying so.
- Prefer semantic HTML and platform primitives (`<dialog>`, `popover`, `<details>`, native inputs) over custom widgets (`references/modern-web-platform.md`). When the user asks for a custom control, build it with full parity: keyboard, role, name, state, focus.
- One primary action per view. Content decides layout.
- Don't add a dependency for a cosmetic effect.
- **Missing data is not a reason to cut.** A block the visitor or user needs (prices, hours, address, services, schedule) stays. Fill it with visible slots, or, for a demo, concept, pitch or new page with no real data yet, with realistic sample content marked as sample on the page and listed in the report. Sample contacts must be obviously non-working. Floor §3.1 proof (testimonials, ratings, logos, metrics, awards) is never sampled.
- In an existing product with real data, add sample data only where the project already uses mocks; label it where users might mistake it for real.

## 9. Verification ladder

Run what the mode requires, in this order, and record what produced each piece of evidence:

1. **Look first**: render the UI and form your own judgment before reading scanner output (a clean scan is a floor, not proof).
2. **Scan**: `node <skill-dir>/scripts/slop-scan.mjs <paths>` (`--brief` in Lite, `--json` for tooling, `--inventory` for consistency audits). Fix every Floor finding; fix or waive Reflex findings.
3. **Render check**: `node <skill-dir>/scripts/render-check.mjs <url-or-file>` when Playwright is available: overflow, tap targets, small text, contrast, focus, reduced motion, screenshots at each width.
4. **States**: trigger loading, empty, error, success, disabled, long content.
5. **Keyboard**: complete the main task without a mouse; focus visible; Esc closes overlays.
6. **Preferences**: reduced motion, both themes, 200% zoom.
7. **Project checks**: existing lint, typecheck, tests, build.

**Degraded mode.** If you can't run a browser, scripts or subagents, say so in one line at the top of the report (`DEGRADED: source-level review, no rendering`) and do a source-level review against the same checklists. Never imply visual verification you didn't do. If your agent supports subagents, a fresh-context reviewer with only the screenshots and `references/critique-heuristics.md` catches what you can no longer see.

## 10. Output contracts

**Audit** (`templates/audit-report.md`): mode and evidence source · verdict (Ship / Fix then ship / Rework) · scores · findings by priority with ID, location, evidence, impact, fix, verify, confidence · what to preserve · fix order · waivers · not verified.

**Build / redesign**: Direction · what changed and why (by pass for redesigns) · files touched · verification actually performed (widths, states, tools) · remaining risks and unverified states · pre-ship score in Standard/Deep (e.g. `P4 H4 E3 S4 R5 V4, weakest: Execution`).

**Motion and component reviews**: Before / After / Why table, then **Approve** or **Block**.

**Lite**: up to 15 lines: changes or findings with IDs, what was verified, what wasn't.

Be direct. Never claim the result is "slop-free", "perfect" or "pixel-perfect".

## 11. Rationalizations to reject

| Thought | Reality |
|---|---|
| "It's just a quick prototype, fake numbers are fine." | Prototypes get screenshotted and shipped. Use slots or labelled sample data. |
| "Three cards is a standard layout." | Standard is fine when content is three equal things. Check the content first. |
| "The gradient makes it pop." | Hierarchy should work in grayscale. Pop comes from contrast of size and space. |
| "I have no prices, so I'll drop the price section." | The visitor still needs it. Keep it with marked sample values or slots. |
| "Nothing in it is a known slop pattern, so it's done." | Absence of slop is not quality. Name what a visitor would remember, and check nothing they came for is missing. |
| "I'll add states later." | Missing states are the most common failure in shipped UI. Add them now. |
| "The scanner passed, so it's good." | The scanner catches mechanics, not direction, hierarchy or honesty. |
| "I can't run a browser, so I'll assume it renders fine." | Say it's unverified. Review the source against the checklists. |
| "The user wants it to look modern." | Translate "modern" into concrete traits and a world, then decide. |
| "Removing decoration made it boring, let me add glass." | Replace decoration with specificity: real content, type, one signature. |
| "Everyone uses Inter." | Fine if chosen. Write down why, or test two alternatives. |
| "Add a typo or a personal story so it sounds human." | Fake humanness is invention. Natural text comes from fit to reader, genre and language. |
| "Make every page and text look and sound the same, to be safe." | Anti-slop removes thoughtless defaults, not character. Keep the product's and the author's voice. |

## 12. Red flags (stop and re-check)

You're about to: write a stat you weren't given · add a testimonial · put a pill above the hero · fill a section with three icon cards · add `animate-pulse` · use `transition: all` · nest a card in a card · center everything · use "Get started" for the second time · write "seamless", "unlock", "elevate" · add an emoji to a heading · claim it's responsive without rendering · skip the error state · open a text with "It is important to note" · close with "I hope this helps" · write "experts agree" with no source · add a personal anecdote you were not given · rewrite a good text just to change it.

## 13. Reference map (load only what the task needs)

| Need | File |
|---|---|
| Lite-mode cheat sheet (Floor, top tells, all key numbers) | `references/quick-reference.md` |
| Pattern catalog with IDs, tiers, fixes, exceptions | `references/slop-catalog.md` |
| Direction, character, world, surface modes, variety | `references/direction-and-modes.md` |
| Type scale, color proportion, grid, rhythm, revision round (Standard/Deep) | `references/craft.md` |
| Direction package, visual identity, concept rounds | `references/art-direction.md` |
| Composition forms; page as a sequence of screens | `references/composition-library.md`, `references/visual-storytelling.md` |
| When 3D is justified, tools, fallbacks | `references/3d-and-spatial.md` |
| Creative visual review with evidence (10 criteria) | `references/creative-review.md` |
| Spacing, radius, elevation, z-index, density, token file | `references/tokens-and-systems.md` |
| Color roles, OKLCH ramps, accent, gradients, data colors | `references/color.md` |
| Fonts, scales, tracking, measure, numerals, loading, scripts | `references/typography.md` |
| Voice, watch-list words (EN/RU), CTAs, errors, empty states | `references/copy-and-microcopy.md` |
| Writing principles, language detection, modes (EN/RU) | `references/writing/writing-core.md` |
| AI-writing pattern catalog WRT-01…16 with fixes and exceptions | `references/writing/ai-writing-patterns.md` |
| English and Russian guides, genre registers | `references/writing/english-writing.md`, `references/writing/russian-writing.md`, `references/writing/tone-and-register.md` |
| Editing, voice preservation, claims and sources | `references/writing/editing-and-voice.md`, `references/writing/factual-integrity.md` |
| Writing examples and the 14-point checklist | `references/writing/writing-examples.md`, `references/writing/writing-checklist.md` |
| Hierarchy, grids, containers, app shell, robust CSS | `references/layout-and-composition.md` |
| Buttons and every other component, state matrix | `references/components.md` |
| Loading, empty, error, success, undo, permissions, offline | `references/states-and-feedback.md` |
| Forms and validation | `references/forms.md` |
| Dashboards, admin panels, charts, tables, filters | `references/dashboards-and-data.md` |
| Landing pages, pricing, proof, hero shapes | `references/landing-and-marketing.md` |
| iOS, Android, cross-platform, gestures, mobile web | `references/mobile-and-native.md` |
| Easing, durations, choreography, performance, reduced motion | `references/motion.md` |
| WCAG 2.2 AA, patterns, preferences, testing | `references/accessibility.md` |
| Breakpoints, fluid sizing, container queries, tables on phones | `references/responsive-and-adaptive.md` |
| Icons, screenshots, photos, illustration, generated images | `references/imagery-and-icons.md` |
| Dark mode, theme tokens, switching, multi-brand | `references/dark-mode-and-theming.md` |
| Native dialog/popover, anchor, view transitions, modern CSS | `references/modern-web-platform.md` |
| Core Web Vitals, fonts, images, effect costs | `references/performance.md` |
| Text expansion, `Intl`, RTL, scripts | `references/i18n-and-rtl.md` |
| Worst-case data, truncation policy, failure signatures | `references/edge-cases-stress-test.md` |
| Tailwind, shadcn, MUI, Bootstrap, SwiftUI, Compose, Flutter, RN tells | `references/stack-specific-tells.md` |
| Rubrics, personas, quick tests, verdicts | `references/critique-heuristics.md` |
| DESIGN.md / PRODUCT.md format and upkeep | `references/design-md.md` |
| Code quality, JS/TS, Python | `references/code/code-quality.md`, `references/code/javascript-typescript.md`, `references/code/python.md` |
| HTML, CSS, Tailwind versions; dependency policy | `references/code/html-css-tailwind.md`, `references/code/dependency-policy.md` |
| Current web platform guidance (optional external tool) | `references/code/modern-web-guidance.md` |
| Stack detection, code patterns, version report | `scripts/stack-scan.mjs`, `scripts/code-scan.mjs`, `scripts/version-audit.mjs` |
| Random design seed with contrast-checked palette (new visual directions) | `scripts/design-seed.mjs` |
| Templates: DESIGN.md, PRODUCT.md, direction, audit report, waivers | `templates/` |
| Scanner, source-versus-edit check, render check | `scripts/slop-scan.mjs`, `scripts/writing-compare.mjs`, `scripts/render-check.mjs` |
