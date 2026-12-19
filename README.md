<p align="right"><b>English</b> · <a href="README.ru.md">Русский</a></p>

<img src="assets/readme/en/hero.svg" width="100%" alt="A galley proof: the title anti-slop and a one-line description. Below, a two-line marketing headline is struck through in red, with CPY-01 (hype verb) and CPY-14 (AI sticker) in the margin. The plain replacement is written underneath in red: See which customers are likely to churn this month, and why.">

<sub>Version 3.4.0 · <a href="LICENSE">ASSAL v1.0</a>, source-available · Node 24+, no runtime dependencies · 25 agents · English and Russian</sub>

anti-slop is a skill for coding agents. It covers building, auditing and redesigning interfaces, writing and editing text, and reviewing and modernizing code. A separate short rules file applies the same discipline to everyday replies. The agent gets a procedure, a catalog of about 230 interface patterns and 16 writing pattern families, a static scanner and a browser check. With them it finds the defaults that make work look generated and replaces them with decisions that fit the product. Inter, cards, gradients and dark themes are not banned: every rule names the case where it does not apply.

It works with Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot and 20 more agents that read `SKILL.md`.

## What a scan looks like

The scanner is plain Node with no dependencies. Below is its output on two fixtures from `skills/anti-slop/evals/`, a deliberately bad landing page and a deliberately generic blog post, abridged.

```text
F MOT-01   slop-landing.html:14   transition: all
F A11Y-02  slop-landing.html:17   Focus outline removed without a visible replacement
F IMG-01   slop-landing.html:38   Emoji used as an icon
R CPY-08   slop-landing.html:32   Stock CTA (repeated)
R WRT-06   01-blog.md:1           Promotional language without evidence
R WRT-11   01-blog.md:3           Repetitive transitions
```

`F` findings can't be shipped or waived, so the exit code is `2` and the scanner works as a CI gate. Exit code `3` means some files could not be read and the scan is incomplete. `R` findings are fixed by default, or waived with a written reason that applies to that page.

## How findings are marked

<img src="assets/readme/en/tiers.svg" width="100%" alt="Three ways a finding is marked. Floor: an invented user count underlined in red with a circled F, CPY-09, cut it or cite it. Reflex: a generic button label struck through and replaced with Start 14-day trial, CPY-08. Taste: a sentence using the word workspace with a pencil query, CPY-19, one term or two?">

Floor has 12 rules: invented proof, fake behavior, contrast, keyboard access, overflow, touch targets, motion safety and a few more. Reflex covers template defaults. Taste is a question for the author, not a block. Each finding gives the location, the consequence for a user, a confidence level and a specific fix.

## Modes

Pick a mode by name, or let the agent infer it from the size of the task.

| Mode | When | Loads | Verifies |
|---|---|---|---|
| **Lite** | one component, a small fix, quick review, tight token budget | `SKILL.md` + `quick-reference.md` (≈ 6k tokens) | Floor checklist, scanner on changed files, one desktop and one phone render |
| **Standard** (default) | a page, feature or flow | + one workflow + 2–4 references | desktop, tablet and phone; states; keyboard; reduced motion |
| **Deep** | full audit, new product, design system, launch | everything relevant | 6 widths, both themes, worst-case data, scores, fresh-eyes review |

The Floor and the honesty rules apply in every mode. Lite loads less; it does not lower the bar on what it touches.

## Writing

<img src="assets/readme/en/writing.svg" width="100%" alt="Two sentences with proof marks. English: 'It is important to note that' is deleted and 'the' capitalized, giving 'The cache is invalidated on deploy.' Russian: 'Важно отметить, что' and 'данный' are deleted and 'является удобным' is replaced with 'удобен', giving 'Сервис удобен.' WRT-01 and WRT-16 in the margin.">

Text is a first-class surface. The agent detects the language (English, Russian or mixed, per paragraph) and the genre, then routes to one of four workflows:

| Task | Workflow |
|---|---|
| Write new text | `workflows/writing/generate.md` |
| Review a text, "does this sound like AI" | `workflows/writing/audit.md` |
| Rewrite to remove generic patterns | `workflows/writing/humanize.md` |
| Fix grammar, spelling, punctuation only | `workflows/writing/proofread.md` |

```
anti-slop: проверь этот текст на штампы и канцелярит, ничего не переписывай
anti-slop: rewrite this README intro so it says what the tool does; keep my terms
node ~/.claude/skills/anti-slop/scripts/slop-scan.mjs --writing docs/ --genre technical
node ~/.claude/skills/anti-slop/scripts/slop-scan.mjs --writing --compare draft.md edited.md
```

`--compare` lists the numbers, links, code, paths, quotations and names that differ between a source and its edit, and changes in the count of negation, condition and hedge words. It cannot tell whether a paraphrase still means the same: "12% fewer errors" rewritten as "12% faster" passes it.

- Patterns: 16 families (`WRT-01` to `WRT-16`) in `references/writing/ai-writing-patterns.md`: formulaic openings and closings, contrast formulas, triads, empty statements, promotional language, filler politeness, hedging, mechanical rhythm, excess formatting, repeated transitions, fake humanization, unsupported authority, repetition, punctuation habits and unnatural register. Each has Detect, Fix and OK-when.
- Two languages, two guides: English and Russian have separate guides. Russian is judged by Russian norms (the grammatical dash, «ёлочки», participles, канцелярит, calques), not by English rules.
- Genres: 13 genres from casual chat to technical docs, academic writing and fiction, each with what fits and what a reviewer should leave alone. `--genre` relaxes patterns that are normal in that genre.
- Facts first: no invented facts, sources, quotes or personal stories. Editing never adds or changes a claim and keeps the author's voice and terms.
- Limits: this is editorial analysis. It cannot tell who or what wrote a text, never reports a probability of AI authorship, and does not help text pass AI detectors. A single common phrase is a prompt to look, not a finding. Scanner results are leads for a reader.

For interface text, the visual workflows and `workflows/copy-review.md` apply together with the writing rules. For writing-only tasks the visual references are not loaded.

## Code

For code tasks the skill reads the project's real stack before suggesting anything, then routes to audit, review, modernize or dependencies. Covered first: Python, JavaScript, TypeScript, HTML, CSS and Tailwind.

```bash
S=~/.claude/skills/anti-slop/scripts
node $S/stack-scan.mjs .                 # manifests, runtimes, tools, CI versions (offline)
node $S/code-scan.mjs src                # a short list of outdated or unsafe patterns (offline)
node $S/version-audit.mjs .              # local versions only
node $S/version-audit.mjs . --online     # asks npm and PyPI about each dependency name
```

`code-scan.mjs` matches patterns; it is not a parser or a type checker, so keep running your linter, type checker and tests. Version-bound rules use the nearest manifest, and are reported as not checked when the version is unknown. `--online` is the only network access in these scripts; exclude private package names with `--exclude`.

### Optional: current web platform guidance

For web UI, CSS and client-side JavaScript the workflows can consult Modern Web Guidance, a separate Google Chrome tool run through `npx` (Node.js 22 or later, network on first use). It is not a dependency: without it the skill works from official documentation and says so, and no scanner calls it. The tool collects usage telemetry, including the search queries the agent writes; the commands in the skill set `DISABLE_TELEMETRY=1`. Its code is Apache-2.0 and its guides CC-BY 4.0; none of them are copied into this repository.

## Creative direction and memory

For a new site or a redesign the skill works as an art director, not only a checker. `references/art-direction.md` turns a brief into a ten-part direction package (idea, moodboard, color, type, composition plan, assets, motion, UI, responsive behavior), with values instead of moods. `composition-library.md` describes 16 page compositions with where each fits and how it adapts to a phone; `visual-storytelling.md` covers the order of screens and density; `3d-and-spatial.md` says when 3D earns its cost and how to fall back; `creative-review.md` is a ten-criterion review in which every remark carries a screenshot and a selector.

Concepts are HTML previews, and they have to differ in more than color:
```bash
node $S/concept-compare.mjs concepts/a.html concepts/b.html concepts/c.html
# exit 2: a pair differs mostly in color; rework composition, type or material
node $S/concept-compare.mjs a.html b.html --widths 1440,390   # also says whether each page reflows on a phone or only shrinks
node $S/concept-compare.mjs --corpus sites/                   # finished sites for different businesses: flags one template reused with new text and color
```
The numbers are a floor, not a verdict: two sites can differ on every axis and both be weak, and a deliberately unusual page is not marked down for being unusual.

Feedback is remembered locally. `creative-memory.mjs` records remarks in the project (`.creative-memory/`, ignored by Git) without asking, keeps user-wide preferences only when the user says they apply everywhere, finds problems that repeat across projects and turns them into rule proposals that change nothing until the user approves them:
```bash
node $S/creative-memory.mjs context                       # what to read at the start of a session
node $S/creative-memory.mjs record --scope component --type correction --target "hero h1" \
  --quote "the heading is too thin on the photo" --interpretation "thin display weight loses contrast" --tags thin-hero-type
node $S/creative-memory.mjs candidates                    # repeats across 2+ projects or 3+ times
node $S/creative-memory.mjs approve pr-tag-thin-hero-type --confirm   # only after the user's yes
```
Agents read the memory with `context`, because the remarks are in `feedback.jsonl` and the markdown notes beside it can be empty. A fix is `verified` only with a note on how the result was checked; one nobody has seen rendered stays `applied`. The same remark is stored once; concurrent writers take a lock; `doctor --repair` isolates unreadable lines. `--source agent` marks the agent's own guess, which never counts toward a rule candidate. It refuses secrets and personal data, never uses the network, and all agents of one user share one store (`~/.creative-memory/`, or `CREATIVE_MEMORY_HOME`). Six commands (`creative-feedback`, `creative-memory`, `creative-review`, `creative-learn`, `creative-preferences`, `creative-forget`) are installed in each agent's format with `install.sh --commands`; see [docs/compatibility.md](docs/compatibility.md) for what works in which agent and what has been checked.

## Install

**Any agent, through the open skills CLI**
```bash
npx skills add xh4nz1x/anti-slop
```

**Claude Code plugin**
```
/plugin marketplace add xh4nz1x/anti-slop
/plugin install anti-slop@anti-slop
```

**Installer script** (copies, or links with `--link`, into each agent's skills folder; paths live in `agents.tsv`, so adding an agent is one line)
```bash
git clone https://github.com/xh4nz1x/anti-slop && cd anti-slop
bash install.sh                          # detected agents, user-wide
bash install.sh --agent claude,codex,antigravity   # specific agents
bash install.sh --agent zcode,dsh --local         # this project only (commit it for your team)
bash install.sh --list                            # all supported agents and paths
bash install.sh --agent all --both --dry-run
bash install.sh --agent claude,gemini --local --commands --hooks   # creative-memory commands; Claude Code session hook
```
`--commands` writes the six creative-memory commands in each agent's own format (Claude Code, Gemini CLI, OpenCode, Cursor, Windsurf, Antigravity). `--hooks` adds a SessionStart hook to the project's `.claude/settings.json` that prints the creative memory; it merges with your settings, keeps a backup and never adds a second copy. User-level settings are changed only by `node tools/adapters.mjs hooks --global --write`, run by you. Reinstalling updates older copies and refuses to downgrade newer ones. A `--local` install warns when the agent's user-wide folder holds another version of the skill, since some agents then list the user-wide copy.

### Standing rules for everyday replies

The skill loads when a task calls for it. `GLOBAL_RULES.md` is a separate short file (under 350 words) that an agent reads in every session, so ordinary chat replies follow it too: answer first, match the length, invent nothing.

```bash
bash install.sh --agent claude,codex,antigravity --all     # skill and rules
bash install.sh --agent claude --rules --dry-run           # show the diff, write nothing
bash install.sh --agent claude --local --rules             # project instructions file only
bash uninstall.sh --rules                                  # remove only the rules block
```

Rules are never installed unless you pass `--rules`, `--all` or `--no-global-rules` (skill plus project rules). The installer writes one block between `BEGIN` and `END ANTI-SLOP GLOBAL RULES` markers, leaves the rest of the file as it was, keeps a `.anti-slop.bak` copy of a file before first changing it, and updates the block in place on the next run. Where an agent has several instruction files, one of them gets the block: a non-empty `AGENTS.override.md` for Codex, and for Claude Code an existing project `AGENTS.md` when there is no `CLAUDE.md`. Skill support and standing-rules support differ by agent; the table below lists both. "Manual" means paste `GLOBAL_RULES.md` into that agent's instructions yourself.

<details>
<summary>Skill and standing-rules paths for all 25 agents</summary>

| Agent | id | User-wide | Project | Standing rules, user-wide | Standing rules, project |
|---|---|---|---|---|---|
| Claude Code | `claude` | `~/.claude/skills/anti-slop` | `.claude/skills/anti-slop` | `~/.claude/CLAUDE.md` | `CLAUDE.md` |
| OpenAI Codex | `codex` | `~/.agents/skills/anti-slop` | `.agents/skills/anti-slop` | `~/.codex/AGENTS.md` | `AGENTS.md` |
| Google Antigravity | `antigravity` | `~/.gemini/config/skills/anti-slop` | `.agents/skills/anti-slop` | `~/.gemini/GEMINI.md` | `AGENTS.md` |
| Gemini CLI | `gemini` | `~/.gemini/skills/anti-slop` | `.gemini/skills/anti-slop` | `~/.gemini/GEMINI.md` | `GEMINI.md` |
| Cursor | `cursor` | `~/.cursor/skills/anti-slop` | `.cursor/skills/anti-slop` + `.cursor/rules/anti-slop.mdc` | manual | manual |
| GitHub Copilot | `copilot` | `~/.copilot/skills/anti-slop` | `.github/skills/anti-slop` | manual | manual |
| Kiro | `kiro` | `~/.kiro/skills/anti-slop` | `.kiro/skills/anti-slop` | manual | manual |
| ZCode (Z.ai) | `zcode` | `~/.zcode/skills/anti-slop` | `.zcode/skills/anti-slop` | manual | manual |
| DeepSeek Harness | `dsh` | `~/.dsh/skills/anti-slop` | `.dsh/skills/anti-slop` | manual | manual |
| Qwen Code | `qwen` | `~/.qwen/skills/anti-slop` | `.qwen/skills/anti-slop` | manual | manual |
| Kimi Code CLI | `kimi` | `~/.config/agents/skills/anti-slop` | `.agents/skills/anti-slop` | manual | manual |
| OpenCode | `opencode` | `~/.config/opencode/skills/anti-slop` | `.opencode/skills/anti-slop` | manual | manual |
| Trae | `trae` | `~/.trae/skills/anti-slop` | `.trae/skills/anti-slop` | manual | manual |
| Trae CN | `trae-cn` | `~/.trae-cn/skills/anti-slop` | `.trae/skills/anti-slop` | manual | manual |
| Qoder | `qoder` | `~/.qoder/skills/anti-slop` | `.qoder/skills/anti-slop` | manual | manual |
| Factory Droid | `droid` | `~/.factory/skills/anti-slop` | `.factory/skills/anti-slop` | manual | manual |
| Amp | `amp` | `~/.config/agents/skills/anti-slop` | `.agents/skills/anti-slop` | manual | manual |
| Cline | `cline` | `~/.cline/skills/anti-slop` | `.cline/skills/anti-slop` | manual | manual |
| Roo Code | `roo` | `~/.roo/skills/anti-slop` | `.roo/skills/anti-slop` | manual | manual |
| Grok Build | `grok` | `~/.grok/skills/anti-slop` | `.grok/skills/anti-slop` | manual | manual |
| Devin | `devin` | `~/.config/devin/skills/anti-slop` | `.devin/skills/anti-slop` | manual | manual |
| Hermes Agent | `hermes` | `~/.hermes/skills/anti-slop` | `.hermes/skills/anti-slop` | manual | manual |
| Mistral Vibe | `vibe` | `~/.vibe/skills/anti-slop` | `.vibe/skills/anti-slop` | manual | manual |
| Windsurf | `windsurf` | none | `.agents/skills/anti-slop` + `.windsurf/rules/anti-slop.md` | manual | manual |
| Any .agents reader | `agents` | `~/.agents/skills/anti-slop` | `.agents/skills/anti-slop` | manual | `AGENTS.md` |

</details>

Some agents also read other agents' folders. OpenCode, for example, reads `.claude/skills` and `.agents/skills` as well as its own. If you install for several of them, such an agent may list the skill twice; install only one copy for it.

For an agent without skill support, paste `adapters/generic/agents-md.snippet.md` into `AGENTS.md`, `CLAUDE.md` or `GEMINI.md`. For Copilot, use `adapters/copilot/copilot-instructions.snippet.md`. Remove everything with `bash uninstall.sh`. The installer is a Bash script: on Windows run it in WSL or Git Bash.

## Use

```
Use anti-slop lite to fix the hover and focus states of src/components/DangerButton.tsx
Audit the admin panel with anti-slop. Don't edit anything yet.
anti-slop deep: redesign the landing page; keep every section and claim, the real proof is in PRODUCT.md
Make the orders screen of the Expo app feel native on iOS and Android (anti-slop)
Create a DESIGN.md from our Tailwind config with anti-slop
```

Run the scanner on its own:
```bash
node ~/.claude/skills/anti-slop/scripts/slop-scan.mjs src --brief       # one line per finding
node ~/.claude/skills/anti-slop/scripts/slop-scan.mjs --changed          # only files changed in git
node ~/.claude/skills/anti-slop/scripts/slop-scan.mjs src --inventory    # radius/shadow/spacing/type/color histogram
node ~/.claude/skills/anti-slop/scripts/slop-scan.mjs src --sarif > slop.sarif
node ~/.claude/skills/anti-slop/scripts/render-check.mjs http://localhost:3000 --theme both --out shots
```
Exit code `2` means unwaived Floor findings, so the scanner works as a CI gate. `--strict` also fails on Reflex findings.

Waive a Reflex rule when the brief justifies it. The reason has to be specific to the page:
```css
/* anti-slop-ignore COL-02: brand wordmark is a supplied gradient asset (brand book p.12) */
```
Floor rules can't be waived. Project config lives in `.anti-slop.json` (see `skills/anti-slop/templates/waivers.md`).

## What's inside

- `SKILL.md`: the entry point. It sets the operating mode, routes to a workflow, and defines the Floor (12 never-ship rules), the rule tiers, severity, the verification ladder and the output contracts.
- 47 references, loaded on demand (32 for design, 9 for writing, 6 for code). Each opens with a TL;DR so an agent can stop after five lines. They include a catalog of about 250 patterns with IDs, tiers, fixes and legitimate exceptions, plus deep guides for every surface.
- 18 workflows: build, audit, redesign, polish, component review, design system, copy review, mobile review, dashboard review and design feedback; four for writing (generate, audit, humanize, proofread); four for code (audit, review, modernize, dependencies).
- `design-seed.mjs`: a random, repeatable starting direction with a contrast-checked palette, used for new visual directions; `--html` puts the options on one page to choose from. Offline.
- `stack-scan.mjs`, `code-scan.mjs` and `version-audit.mjs`: stack detection, pattern checks for code and a dependency report. Offline unless `version-audit.mjs` gets `--online`.
- Templates: DESIGN.md, PRODUCT.md, design direction, audit report and waivers.
- `slop-scan.mjs`: a zero-dependency static scanner with about 55 rules. It reads CSS (including nesting and `@media`), Tailwind, JSX/TSX, HTML, Vue, Svelte, Astro, Markdown and i18n JSON, and lints copy in English and Russian. A project config can add its own spacing scale and allow-lists. `--writing` lints prose. It can output brief text, JSON, SARIF or a token inventory, and it supports inline waivers that must give a reason.
- `render-check.mjs`: an optional browser check that uses Playwright or an installed Chrome. It covers horizontal overflow, tap targets, small text, computed contrast, focus visibility, reduced motion and console errors at 320–1920px in both themes, and saves screenshots. At the widest width it also approximates 200% zoom, applies WCAG 1.4.12 text spacing and emulates forced colors and `prefers-contrast: more`; a check the browser cannot run is reported as not checked (`--no-adapt` skips them). It also reports page-level integrity (heading outline, repeated section shapes, drift in sizes, colors and radii, newspaper devices on a page that publishes nothing) and runs axe-core when the package is available. It reports a canvas that covers the first screen and holds the only headline. Two behavior checks scroll the page without clicking: a window that covers more than half of the screen while scrolling, and a wheel that is taken over on a one-screen document (`--no-behavior` skips them). Focus visibility counts only a style that changes on focus, not a static shadow. Page limits are defaults you can override with `--integrity-limits`.
- `concept-compare.mjs`: renders 2–3 concept previews and measures eight non-color axes; fails when concepts differ mostly in color. Needs Playwright.
- `creative-memory.mjs` with JSON schemas in `schemas/`, and six command sources in `commands/`.
- Evals: trigger queries, 43 pressure scenarios, nine industry briefs and fixtures with expected findings. Structure and every automated check run under `node --test`; `tools/eval-run.mjs` runs a brief through an agent with several skill versions and builds a blind comparison board.

## Philosophy

- Not a blacklist. Inter, Lucide, cards, gradients and dark themes are fine when someone chose them. Every catalog entry names its legitimate exception.
- Direction before pixels. Every product gets a five-line direction (product, character, world, moments, signature). The test at the end is whether a competitor's name would fit the page.
- Honesty is part of the Floor. No invented metrics, testimonials or logos, and no claim of "verified" for anything the agent didn't render.
- A pattern match is a reason to look closer. It is never proof that something was made by AI.

## What needs the network or other tools

| Works offline with Node 24 alone | Optional |
|---|---|
| `slop-scan.mjs` (UI, writing, `--compare`), `code-scan.mjs`, `stack-scan.mjs`, `version-audit.mjs` without `--online`, `creative-memory.mjs`, the installer (Bash) | `render-check.mjs` and `concept-compare.mjs` need Playwright or Chrome, and axe-core for WCAG rules; `version-audit.mjs --online` needs npm and PyPI access; Modern Web Guidance needs `npx` and the network on first use |

## Develop

```bash
npm ci               # dev dependencies for the browser tests (playwright, axe-core); the skill has none
npm run check        # validate the package (spec, budgets, links) and run the tests
npm run zip          # build dist/anti-slop-<version>.zip from skills/anti-slop
npm run scan -- skills/anti-slop/evals/fixtures --brief
```
Rules live as data in `skills/anti-slop/scripts/rules/*.json`, and each ID must exist in `references/slop-catalog.md` (a test enforces this). See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

anti-slop is released under the [Anti-Slop Source-Available License (ASSAL) v1.0](LICENSE). It is source-available, not open source.

- Free to use in personal, work, client and commercial projects. Install it globally or per project, run the scanners in CI, give it to your whole team.
- Free to use inside your own product's development, including its CI. Offering anti-slop itself to your customers as a feature needs permission.
- Free to use while building client products. Audit a store, fix what the audit finds and sell the result.
- Not allowed: copying or rewording its materials (SKILL.md, rules, references, workflows, templates, scanner code, evals) to build another skill, plugin, linter, audit tool or course.
- Directories, leaderboards and registries of skills and plugins (skills.sh and similar) may list, link, rank and install the unmodified original from the official repository, with credit.
- Not allowed: publishing a copy under your own name or as your own listing, renaming it, publishing a modified version as a separate product, selling it, or offering it as a paid feature of your product.
- Building a similar tool from scratch, using public UX principles and using the scan output are all fine.

Full terms are in [LICENSE](LICENSE); if the two differ, LICENSE applies. For anything it does not allow, such as bundling anti-slop in a product, ask for written permission through [GitHub](https://github.com/xh4nz1x) or the contacts on [hanzeproject.work](https://hanzeproject.work). Contributions are covered in [CONTRIBUTING.md](CONTRIBUTING.md).
