# Audit

## State on 2026-12-19 (3.4.0 plus automated checks for its eight catalog rules)

Re-checked against the repository and the GitHub CI runs, not copied from the sections below. The 2026-12-18 table and the sections after it are kept as history.

| Area | State |
|---|---|
| CI | `main` at 3.4.0 (`ab5c19c`) passed on GitHub on 2026-12-18 (Linux Node 24 and 26 with browser tests required, Windows Node 24). The branch with this work passed too: 231 tests, none skipped on Linux; on Windows the browser tests skip and the installer tests run in Git Bash |
| `npm run check` | validator + 231 `node:test` tests; without a browser 13 skip (8 browser tests from before, 5 new ones), and 2 file-permission tests skip when run as root |
| 3.4.0 catalog rules | all eight have an automated check with a positive and a negative fixture. `slop-scan`: COL-26, TYP-19 (Taste), TRU-09, A11Y-12 (Reflex). `render-check`: PAGE-05, MOT-22, UX-18 (Reflex), LAY-21 (Taste). Each check finds the mechanical signal only; the judgment the rule asks for stays manual (is the look the subject's, does the site publish, is the gate legally required). On 14 public npm packages with UI code (Bootstrap, Bulma, Tabler, daisyUI, Primer CSS, Flowbite, Preline, five Start Bootstrap templates, HTML5 Boilerplate, tailwindcss-animate) the four static checks reported nothing |
| Known limits of the new checks | UX-18 sees windows that appear within about 2 s of scrolling two screens, not ones on a longer timer or on exit intent; MOT-22 tests the mouse wheel at desktop width, not the touch gesture; COL-26 reads colors from tokens and `html`/`body` backgrounds, not from Tailwind arbitrary classes |
| Windows | Node scripts on `windows-latest`; `install.sh` and `uninstall.sh` tests now run in Git Bash there (24 of 25 pass, the symlink case skips). A lost record in the creative-memory two-writer test appeared once on the Windows job; the lock now waits through Windows delete-pending errors, and the test checks every writer's exit code. It passed on the next run; one run does not prove a race is gone |
| Agents | Claude Code checked live on 2026-12-18; OpenAI Codex and Google Antigravity checked live by the owner on 2026-12-19 (`docs/compatibility.md`): in both the first session did not list the just-installed skill, Codex's new session missed the recorded remark, and in Antigravity an older user-wide copy was listed instead of the project's. The skill, the memory store and the installer were changed for each (CHANGELOG, Unreleased); 43 scenarios now, 42 and 43 from these runs. Other agents by file tests only |
| Not closed | behavioral with/without comparison across models; in Codex and Antigravity, a run that shows a new session listing 3.4.0 and a feedback task under the new status wording (the same-day re-run showed only that both read the memory through `context`); live checks of Gemini CLI, Cursor, Windsurf, OpenCode and the rest |

## State on 2026-12-18 (3.3.0 plus the finish-and-verify work)

Kept as history.

| Area | State |
|---|---|
| `npm run check` | validator + 216 `node:test` tests, 0 skipped with Chromium installed; with `REQUIRE_BROWSER=1` a missing browser fails instead of skipping |
| CI | Linux Node 24 and 26 (browser tests required) and Windows Node 24 (Node scripts; browser and bash tests skip there). Not re-run on GitHub after the latest changes: nothing was pushed |
| Evals | 41 behavior scenarios: 11 with an automated check enough for the mechanism, 6 automated plus human, 24 human only (table in `evals/scenarios/README.md`, kept in step by a test). No test runs a scenario against an agent; graded runs are done by hand |
| Agents | 25 rows in `agents.tsv`, 5 with rules blocks. File tests for all; Antigravity checked live by the owner; Claude Code checked live once on 2026-12-18; others not run (`docs/compatibility.md`) |
| Memory | all 14 commands implemented; dedup, locking, repair and `source` added in this round (see CHANGELOG) |
| Concept check | measures the rendered page (not meta tags); `--widths` and `--corpus` added |
| Versions | `package.json`, `SKILL.md`, both READMEs, `CHANGELOG.md` and the plugin manifests are checked to agree by the validator |

Gaps from section 3 that are now closed: concepts that truly differ (`concept-compare`), feedback memory, agent commands and workflows, block version check. Not closed: a behavioral with/without comparison across models, and live checks of agents other than Antigravity and Claude Code.

---

## History: audit before the creative-system work (3.2.0 → 3.3.0)

Date: 2026-12-17. Base: `main` at `fabd9a2`. Work branch: `feat/creative-system`.

This file records the state of the repo before the creative-system changes and what happens to each part. anti-slop does not depend on any other repository.

## 1. Current state

| Area | State |
|---|---|
| Runtime | Node ≥ 24, no runtime dependencies; `playwright` and `axe-core` are dev dependencies for browser tests (added during this work) |
| `npm run check` | validator + 162 `node:test` tests; 159 pass and 3 browser tests skip without Playwright; 162/162 pass with `ANTI_SLOP_PLAYWRIGHT_DIR` pointing at a Playwright install |
| CI | `.github/workflows/ci.yml`, Node 24 and 26 on Linux: validator, tests, installer dry run. No Windows job |
| Skill | `SKILL.md` 235 lines; 27 design references, 9 writing, 6 code; 9 design workflows, 4 writing, 4 code; 5 templates |
| Catalog | `slop-catalog.md`, 248 IDs with Detect / Fix / OK when |
| Scripts | `slop-scan`, `render-check` (Playwright optional), `design-seed`, `writing-scan`, `writing-compare`, `stack-scan`, `code-scan`, `version-audit` |
| Evals | 21 behavior scenarios graded by hand; 61-text writing corpus (automated); 9 chat prompts (by hand); `triggers.json` with 28 queries (not used by any test) |
| Installer | `install.sh` + `tools/agents.sh` + `agents.tsv` (25 agents, 5 with rules blocks). Idempotent rules block with markers, one-time `.bak`, `--dry-run`, refuses unbalanced markers |
| Adapters | static snippets for Cursor, Windsurf, Copilot, generic AGENTS.md |

## 2. Budgets that constrain the work

- Lite set (`SKILL.md` + `quick-reference.md`) is about 7,670 of 8,000 estimated tokens. New routes in `SKILL.md` must replace text, not add it; most new material goes into references loaded on demand.
- References need a TL;DR in the first 4 lines and `## Contents` past 120 lines.
- `GLOBAL_RULES.md` ≤ 350 words.

## 3. Gaps against the spec

| Spec need | Today | Gap |
|---|---|---|
| Creative direction as a process with concrete outputs | `direction-and-modes.md` (5-line Direction, Taste brief, design seed), `craft.md`, concept round in `workflows/build-new.md` | No full direction package (moodboard, composition plan, asset, motion, UI, responsive direction); no visual identity method |
| Composition library | `layout-and-composition.md` §6 lists a few patterns | No library with structure, strengths, limits, mobile adaptation |
| Visual storytelling | not covered | new reference |
| 3D and spatial design | only restrictive mentions (IMG-05, `motion.md` §12, `performance.md`, `landing-and-marketing.md` §12) | no guidance on when 3D is justified, which tool, fallbacks |
| Images, generation, SVG | `imagery-and-icons.md` | needs an asset-direction method and a generation spec format |
| Creative visual review | `critique-heuristics.md` (scores, personas) | no review that ties each judgment to evidence on 10 criteria |
| Concepts that truly differ | instruction only | no mechanism checks that concepts differ beyond color |
| Feedback memory | none (waivers → DESIGN.md is the only persisted signal) | memory store, CLI, schemas, recurrence detection, approval gate |
| Agent commands and workflows | none | one source of command prompts, generated per agent |
| Block version check | any existing block is replaced | refuse silent downgrade |
| Windows | bash installer only | Node parts must be tested on Windows |

## 4. Decisions per part

| Part | Decision |
|---|---|
| Floor, catalog, scanners, writing and code modules | keep |
| `direction-and-modes.md` | extend: route to the new direction references, require concepts to differ on named axes |
| `layout-and-composition.md` | keep; the new composition library links from §6 instead of repeating it |
| `imagery-and-icons.md`, `motion.md` | extend: asset direction and generation spec; scroll scenes and scene changes with conditions |
| Absolute bans on 3D, WebGL, tilt, parallax | replace with reasoned rules: why, when unsuitable, alternatives, when acceptable |
| `critique-heuristics.md` | keep; creative review is a new reference it links to |
| `templates/design-direction.md` | extend into the full direction package; no second template |
| New references | `art-direction.md`, `composition-library.md`, `visual-storytelling.md`, `3d-and-spatial.md`, `creative-review.md` |
| New scripts | `concept-compare.mjs` (do concepts differ), `creative-memory.mjs` (memory CLI) |
| New folders | `skills/anti-slop/commands/` (one source for agent commands), `skills/anti-slop/schemas/` |
| Installer | extend: `--commands`, `--hooks` (project-level, opt-in), version check, Antigravity rules and workflows |
| Removed | nothing |

## 5. What lives here

- anti-slop holds design rules, the creative direction process, creative review, concept comparison and the memory store.
- Tools built on top of anti-slop (for example, a site-building skill) keep their own site-specific work and link here. Nothing in anti-slop reads their files.

## 6. Risks

- Lite budget is nearly full (§2).
- Behavior evals for Codex, Antigravity, Gemini CLI, Cursor, Windsurf and OpenCode cannot run on this machine: none of those CLIs is installed. File-layout tests and documented manual checks will cover them until they are.
- `render-check` and the new browser scripts need Playwright; tests skip without it and must say so.
