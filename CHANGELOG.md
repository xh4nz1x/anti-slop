# Changelog

## Unreleased

- slop-scan: automated checks for four of the eight 3.4.0 catalog rules. COL-26 (Taste) once per project when background and accent tokens and a serif stack form the cream/serif/terracotta or near-black/acid-green/vermilion bundle; TYP-19 (Taste) for 3+ middle-dot metadata lines, 3+ "WORD — fragment" captions, or an arrow on most links and buttons; TRU-09 (Reflex) for a form that asks for a birth date together with an email, a name or a signup under age wording (forms with a password are sign-ups and stay quiet); A11Y-12 (Reflex) for words typed with spaces between letters in visible text.
- render-check: the other four. PAGE-05 (Reflex) when a canvas covers over half of the first screen and there is no visible h1 and no HTML text over 20 characters; LAY-21 (Taste) for more than 6 rules on the first screen with no rounded corners or 3+ text columns; UX-18 (Reflex) for a fixed or modal element over half the screen that appears while scrolling two screens at the narrowest width; MOT-22 (Reflex) for a prevented wheel on a page with no native scroll. `--no-behavior` skips the two scrolling checks. Each rule has a page that must report it and one that must not.
- creative-memory: on Windows the store lock waits through the moment a lock file is being deleted (EPERM, EACCES, EBUSY) instead of failing the write; seen as a lost record in the two-writer test on the Windows CI job.
- creative-memory: agents read the memory through `context`. In a live Codex check a new session read the project's markdown files, found them empty and missed the remark in `feedback.jsonl`. `SKILL.md` now says, in every mode, to run `context` before design work and when the user asks about earlier remarks; `workflows/feedback.md` says never to call the memory empty without `context` or `feedback.jsonl`. A project store gets a `README.md`, and new markdown files carry a comment naming `feedback.jsonl` and the command; `context` hides those comments and the old `context.md` placeholder.
- creative-memory: `applied` and `verified` are defined. `verified` needs a render, screenshot or the check that caught the problem; a diff alone is `applied`. `record` and `update` refuse `--status verified` without `--verification`. Seen live: Codex set `verified` with "no visual render was performed".
- install.sh: `--local` warns when the agent's user-wide skills folder holds anti-slop of another version and, for an older one, prints the command to update it. It does not change that copy. Seen live in Antigravity, where 3.1.0 in `~/.gemini/config/skills` was listed instead of the project's 3.4.0.
- creative-memory: `context` prints each record's `fix` (what was changed) after the desired result. In the live Codex re-run the agent read the memory through `context` but could not name the new heading weight, which was only in `fix`.
- evals: scenarios 42 (memory is read through `context`) and 43 (a diff is not verification).
- docs: `docs/compatibility.md` records the live Codex and Antigravity runs of 2026-12-19 and what is still unverified. A re-run the same day after the changes: both agents read the memory through `context` and found the remark, and the installer warned about Antigravity's older user-wide copy; neither report shows a new session listing the skill.
- CI: the Windows job runs the installer tests and an installer dry run from Git Bash. They pass there except the symlink case, which needs Developer Mode and still skips.

## 3.4.0 (2026-12-18)

- catalog: eight rules from reviewed candidates: COL-26 stock look as a bundle, TYP-19 small typographic trim, LAY-21 newspaper layout as a mask, MOT-22 one-screen document, UX-18 window over content before any action, TRU-09 age gate with data collection, A11Y-12 letter-spacing made of spaces, PAGE-05 meaning only inside a scene. CPY-06 now bans the em dash in headlines, buttons, navigation and cards, and sets none as the default for site copy.
- creative-memory: the global store is no longer taken for a project store when it sits above the project; a project remark survives an unwritable global store.
- creative-memory: the same remark (scope, type, target, page, quote) is stored once and `record` returns the existing ID; writes take a per-store lock (stale locks are taken over after 15 s); an interrupted append no longer glues onto the next record; `doctor` reports duplicate IDs and leftover `.tmp`/`.lock` files, and `doctor --repair` moves unreadable lines to `<file>.rejected`; new `source: user|agent` field: an agent's own guess is kept in the project but never counts toward a candidate. The `propose --force` flag is documented.
- concept-compare: `--widths 1440,390` adds a phone width and says whether each page really reflows or only shrinks; `--corpus <dir>` compares finished sites for different businesses and reports pairs that are one template with new text and color, plus the hero, type pair and section order that repeat. A horizontal scroller one or two levels down is now recognised. New fixtures: same layout with other type, a page that reflows, an unusual type-led page that the scanner leaves alone.
- evals: the scenarios README says which scenarios are graded automatically, mixed or by a human, and a test keeps the table in step with the files.
- tests: install, reinstall, hooks and uninstall keep the user's own files and settings; the Linux CI job fails instead of skipping when no browser is installed (`REQUIRE_BROWSER=1`).
- validate: README.ru, CHANGELOG, the plugin manifests and the agent count in both READMEs are checked against `package.json` and `agents.tsv`.
- docs: `docs/compatibility.md` separates file test, functional check and real task, and records the first live Claude Code run.

## 3.3.0 (2026-12-17)

Creative direction
- New references: `art-direction.md` (ten-part direction package, visual identity engine, concept rounds), `composition-library.md` (16 compositions with phone adaptation), `visual-storytelling.md`, `3d-and-spatial.md` (when 3D is justified, technique, budgets, fallbacks) and `creative-review.md` (ten criteria, every remark with a screenshot and a selector).
- `imagery-and-icons.md` §10–14: asset direction, photo work, a generation spec, authored SVG and provenance.
- Absolute bans on scroll scenes, parallax and WebGL are rewritten with the conditions under which they fit. Every visual catalog entry now states "OK when" or "No exception"; the validator checks it.
- `concept-compare.mjs`: renders 2–3 concept previews, measures eight non-color axes and fails (exit 2) when concepts differ mostly in color. Build workflow uses HTML previews for concepts.

Creative memory
- `creative-memory.mjs`: local project and user stores for design feedback, decisions and retrospectives; candidates from repeats across projects; rule proposals that need `approve --confirm`. Refuses secrets and personal data, no network, one store for every agent. JSON schemas in `schemas/`.
- `workflows/feedback.md` and six agent-neutral commands in `commands/`.

Agents and install
- `install.sh --commands` renders the commands for Claude Code, Gemini CLI, OpenCode, Cursor, Windsurf and Antigravity; `--hooks` adds a SessionStart hook to the project's Claude Code settings; both add to the skill install rather than replace it. Reinstalling is idempotent, older copies are updated and newer ones are not downgraded; `uninstall.sh` removes only what was added.
- `docs/compatibility.md`: what each agent gets and what has been checked (file tests only; no agent was run live).
- CI installs Chromium for browser tests and runs the Node parts on Windows. `playwright` and `axe-core` are dev dependencies; the skill still has no runtime dependencies.

Evals
- Scenarios 22–41, nine industry briefs and `tools/eval-run.mjs` (several skill versions, automatic checks, blind board with a separate key).

## 3.2.0 (2026-12-08)

Taste, not only defects
- New `references/craft.md`: type scale, color proportion, grid, rhythm, one tension, details, each with a screenshot check, and a revision round.
- New visual directions start from the user's references (Taste brief) and a palette the user picks; `design-seed.mjs --html` writes the options on one page.
- `COL-25`: the scanner reports a flat stock blue-violet accent in classes, hex values and accent tokens. `design-seed.mjs` no longer produces one without a brand color.
- An explicit user request beats Reflex and Taste rules; custom controls need full parity; a link arrow that shifts on hover is fine.
- Scenarios 19–21.

Data and variety
- Missing data no longer justifies cutting a block the visitor needs: it stays as a slot or as marked sample content. Testimonials, ratings, logos and metrics are still never made up.
- Build workflow lists what the visitor came for and checks it before delivery; persuade and experience surfaces name one memorable move.
- Scenario 17: demo page with little data.
- `design-seed.mjs`: a random, repeatable starting direction (color harmony scheme with contrast-checked tokens, lead, layout, type, shape, detail) so separate builds stop converging on one look. Scenario 18.

## 3.1.0 (2026-12-04)

Everyday replies and installation
- `GLOBAL_RULES.md`: short standing rules for ordinary replies, in English with a Russian section.
- `install.sh --rules`, `--all`, `--no-global-rules`: writes the rules as a managed block in the instructions file of Claude Code, Codex, Antigravity, Gemini CLI and project `AGENTS.md`; backup before the first change, diff on `--dry-run`. `uninstall.sh --rules` removes only that block. Without these flags nothing but the skill is installed. `agents.tsv` has three new columns.

Writing
- `slop-scan.mjs --writing --compare <source> <edited>`: reports changed numbers, links, code, paths, quotations, names and negation, condition and hedge counts. It does not judge meaning.
- `humanize` workflow restated as eight duties of one editing pass; claim-by-claim checks in the factual integrity reference.
- A closing recap paragraph is reported at Taste. Chat evals in English and Russian.

Code (new)
- Workflows: audit, review, modernize, dependencies. References for code quality, JavaScript and TypeScript, Python, HTML, CSS and Tailwind, dependency policy.
- `stack-scan.mjs` (offline), `code-scan.mjs` (offline pattern checks with eval cases), `version-audit.mjs` (network only with `--online`).
- Optional use of the external Modern Web Guidance tool, with its telemetry off in the documented commands.

Design
- Concept round for new products and full redesigns; review groups for critique; findings need evidence and a re-check step.
- `render-check.mjs`: approximated 200% zoom, WCAG 1.4.12 text spacing, forced colors, `prefers-contrast: more` (`--no-adapt` skips them).
- Fixed: a checkbox or radio inside a larger label is no longer reported as a target under 24px.

Fixes from a full-project audit
- Requirement raised: Node 24 or later (was 18). CI runs on Node 24 and 26.
- `SKILL.md` frontmatter is valid YAML again: an unquoted `: ` in `description` made strict parsers reject it. The validator now catches this.
- A11Y-02: a `:focus-visible` rule only counts as the replacement when it is in the same file; a rule in another file no longer hides a removed outline.
- Exit code `3` (and `scanErrors` in `--json`) when a file could not be read, so a CI run no longer passes on an incomplete scan.
- Writing scanner: text in Markdown table cells is checked by the lexical rules (separator rows skipped, real line numbers); cells stay out of the sentence statistics.
- CSS-in-JS: `styled.x`, `styled(X)`, `css`, `keyframes` and `createGlobalStyle` templates go through the CSS block rules; `${...}` interpolations count as computed values.
- Motion detection needs a real `transition:` declaration or a Tailwind transition/duration class, not the bare word.
- `--changed` now applies `ignorePaths` to the changed files (files named on the command line are still always scanned).
- Docs: exit codes, `--changed` behavior, Bash requirement for the installer on Windows.

## 3.0.0 (2026-12-02)
- License: Anti-Slop Source-Available License (ASSAL) v1.0. Free use in personal, client and commercial work; copying, repackaging, renaming and reselling the materials, or building competing tools from them, need written permission. Skill directories and leaderboards may list and install the unmodified original. `LICENSE` ships inside the skill folder too. See README for a summary.
- Writing Anti-Slop module: `references/writing/` (9 files: core principles, 16-family pattern catalog WRT-01 to WRT-16, English and Russian guides, genre registers, editing and voice, factual integrity, examples, checklist) and `workflows/writing/` (generate, audit, humanize, proofread). Routing added to `SKILL.md`.
- `slop-scan.mjs --writing [--genre …]`: lexical and statistical writing signals for English and Russian (formulas, transitions, unsupported authority, rhythm, repetition, formatting). Editorial indicator only; it never reports an AI probability. Data in `scripts/rules/writing.json`.
- Scanner: brace-depth CSS tokenizer (CSS nesting, `@media`, comments, strings); new rule MOT-21 (animation in a file with no reduced-motion path); `spacingScale` and `allow` config keys; no spacing findings on `calc()`/`var()` values; TYP-10 ignores `@media print`; CTA repetition counted per file; test and story files downgrade Reflex to Taste.
- `render-check.mjs`: page-integrity section (heading outline, repeated section shapes, drift in sizes, colors, radii, solid buttons on the first screen; catalog PAGE-01 to PAGE-04) and optional axe-core run (`--no-axe`, `--no-integrity`).
- Follow-up fixes in the same release: scanner sentence splitting handles abbreviations, real line numbers for sentence statistics, a light stemmer for repeat detection, citations count only in the same sentence or attached right after; focus visibility in `render-check` requires a style that changes on focus (a static shadow no longer counts); alt text that is a file name or generic word is reported at Taste (`alt=""` stays valid); `--integrity-limits` for the page metrics.
- Scanner fixes found by running it on real projects (`tools/fp-report.mjs`): text symbols (arrows, (c), (tm), bare check marks) are no longer emoji, so IMG-01 and CPY-07 stop firing on them; unreadable folders are skipped instead of crashing; virtualenv folders and agent config folders (`.claude`, `.agents`, ...) are skipped when walking; the Russian noun "данные" no longer counts as the bureaucratic "данный".
- License text clarified in the same release: Competing Product requires use of the Materials, independent development clause (5.9), internal use inside another service (2.10), no trademark license (7.5); contribution terms are shown at the top of `CONTRIBUTING.md`.
- Evals: 61-text writing corpus (EN/RU, AI-style and natural), new CSS and TSX fixtures, five writing and restraint pressure scenarios, writing trigger queries.
- README redesigned (EN and RU) as a galley proof: three SVG figures in `assets/readme/` (paper, black type, red proof marks, catalog IDs in the margin), a real scanner output section, a collapsible agent table. The README passes the skill's own scanner with no Floor or Reflex findings.
- `CPY-01` no longer flags the product name of the DeepSeek agent: the verb pattern now needs an object after it.
- Tooling: validator checks nested references, LICENSE copy parity and stack review dates; `npm run zip`.
- Review notes for the "Watch-list vocabulary" in `copy-and-microcopy.md`: wording changed from "banned" to "watch-list" to match the rule that no phrase is banned outright.

## 2.0.0 (2026-12-02)
Complete rewrite as an agent-agnostic skill package.
- Lite / Standard / Deep operating modes with a Lite token budget (validated in CI).
- The Floor (12 never-ship rules), Floor/Reflex/Taste tiers, written waivers.
- 26 references, including a ~230-entry slop catalog with IDs, fixes and legitimate exceptions, plus mobile/native, dashboards, components, motion, accessibility, i18n/RTL, edge cases, stack-specific tells and critique rubrics.
- 9 workflows and templates for DESIGN.md, PRODUCT.md, direction, audit report, waivers.
- `slop-scan.mjs`: zero-dependency scanner (≈ 50 rules, EN/RU copy lint, brief/JSON/SARIF/inventory, inline and config waivers).
- `render-check.mjs`: rendered checks with Playwright or a system Chrome.
- Installer driven by `agents.tsv`: 25 agents including Claude Code, Codex, Google Antigravity, Cursor, Gemini CLI, Copilot, Kiro, ZCode, DeepSeek Harness, Qwen Code, Kimi, OpenCode, Trae, Qoder, Factory Droid, Amp, Cline, Roo Code, Grok Build, Devin, Hermes, Mistral Vibe and Windsurf; plus a Claude Code plugin manifest and adapters.
- Evals: trigger set, pressure scenarios, fixtures with expected findings; `node --test` suite.

## 1.0.0
Initial Claude Code skill: principles, 120-item catalog, short references and five workflows.
