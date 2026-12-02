# anti-slop

A design skill for coding agents. It helps Claude Code, Codex, Google Antigravity, Cursor, Gemini CLI, GitHub Copilot, Kiro, ZCode, DeepSeek Harness, Qwen Code, Kimi, OpenCode, Trae, Qoder, Factory Droid, Amp, Cline, Roo Code, Grok Build, Devin, Hermes, Mistral Vibe, Windsurf and any other agent that reads `SKILL.md` build, audit and redesign interfaces that look designed for the product, not generated from a template.

It covers landing pages, dashboards and admin panels, mobile apps (iOS, Android, React Native, Flutter) and mobile web, components and buttons, typography, color and dark mode, layout, icons and imagery, motion, microcopy in English and Russian, accessibility, responsive behavior and design systems. It also covers writing in English and Russian: generating, auditing, rewriting and proofreading text so it reads as written for a reader, not generated.

[Русская версия](README.ru.md)

## What's inside

- `SKILL.md`: the entry point. It sets the operating mode, routes to a workflow, and defines the Floor (12 never-ship rules), the rule tiers, severity, the verification ladder and the output contracts.
- 35 references, loaded on demand (26 for design, 9 for writing). Each opens with a TL;DR so an agent can stop after five lines. They include a catalog of about 230 patterns with IDs, tiers, fixes and legitimate exceptions, plus deep guides for every surface.
- 13 workflows: build, audit, redesign, polish, component review, design system, copy review, mobile review and dashboard review, plus four for writing (generate, audit, humanize, proofread).
- Templates: DESIGN.md, PRODUCT.md, design direction, audit report and waivers.
- `slop-scan.mjs`: a zero-dependency static scanner with about 50 rules. It reads CSS (including nesting and `@media`), Tailwind, JSX/TSX, HTML, Vue, Svelte, Astro, Markdown and i18n JSON, and lints copy in English and Russian. A project config can add its own spacing scale and allow-lists. `--writing` lints prose. It can output brief text, JSON, SARIF or a token inventory, and it supports inline waivers that must give a reason.
- `render-check.mjs`: an optional browser check that uses Playwright or an installed Chrome. It covers horizontal overflow, tap targets, small text, computed contrast, focus visibility, reduced motion and console errors at 320–1920px in both themes, and saves screenshots. It also reports page-level integrity (heading outline, repeated section shapes, drift in sizes, colors and radii) and runs axe-core when the package is available. Focus visibility counts only a style that changes on focus, not a static shadow. Page limits are defaults you can override with `--integrity-limits`.
- Evals: trigger queries, pressure scenarios and fixtures with expected findings, all covered by `node --test`.

## Writing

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
```

- Patterns: 16 families (`WRT-01` to `WRT-16`) in `references/writing/ai-writing-patterns.md`: formulaic openings and closings, contrast formulas, triads, empty statements, promotional language, filler politeness, hedging, mechanical rhythm, excess formatting, repeated transitions, fake humanization, unsupported authority, repetition, punctuation habits and unnatural register. Each has Detect, Fix and OK-when.
- Two languages, two guides: English and Russian have separate guides. Russian is judged by Russian norms (the grammatical dash, «ёлочки», participles, канцелярит, calques), not by English rules.
- Genres: 13 genres from casual chat to technical docs, academic writing and fiction, each with what fits and what a reviewer should leave alone. `--genre` relaxes patterns that are normal in that genre.
- Facts first: no invented facts, sources, quotes or personal stories. Editing never adds or changes a claim and keeps the author's voice and terms.
- Limits: this is editorial analysis. It cannot tell who or what wrote a text, never reports a probability of AI authorship, and does not help text pass AI detectors. A single common phrase is a prompt to look, not a finding. Scanner results are leads for a reader.

For interface text, the visual workflows and `workflows/copy-review.md` apply together with the writing rules. For writing-only tasks the visual references are not loaded.

## Modes

Pick a mode by name, or let the agent infer it from the size of the task.

| Mode | When | Loads | Verifies |
|---|---|---|---|
| **Lite** | one component, a small fix, quick review, tight token budget | `SKILL.md` + `quick-reference.md` (≈ 6k tokens) | Floor checklist, scanner on changed files, one desktop and one phone render |
| **Standard** (default) | a page, feature or flow | + one workflow + 2–4 references | desktop, tablet and phone; states; keyboard; reduced motion |
| **Deep** | full audit, new product, design system, launch | everything relevant | 6 widths, both themes, worst-case data, scores, fresh-eyes review |

The Floor and the honesty rules apply in every mode. Lite loads less; it does not lower the bar on what it touches.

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
```

| Agent | id | User-wide | Project |
|---|---|---|---|
| Claude Code | `claude` | `~/.claude/skills/anti-slop` | `.claude/skills/anti-slop` |
| OpenAI Codex | `codex` | `~/.agents/skills/anti-slop` | `.agents/skills/anti-slop` |
| Google Antigravity | `antigravity` | `~/.gemini/config/skills/anti-slop` | `.agents/skills/anti-slop` |
| Gemini CLI | `gemini` | `~/.gemini/skills/anti-slop` | `.gemini/skills/anti-slop` |
| Cursor | `cursor` | `~/.cursor/skills/anti-slop` | `.cursor/skills/anti-slop` + `.cursor/rules/anti-slop.mdc` |
| GitHub Copilot | `copilot` | `~/.copilot/skills/anti-slop` | `.github/skills/anti-slop` |
| Kiro | `kiro` | `~/.kiro/skills/anti-slop` | `.kiro/skills/anti-slop` |
| ZCode (Z.ai) | `zcode` | `~/.zcode/skills/anti-slop` | `.zcode/skills/anti-slop` |
| DeepSeek Harness | `dsh` | `~/.dsh/skills/anti-slop` | `.dsh/skills/anti-slop` |
| Qwen Code | `qwen` | `~/.qwen/skills/anti-slop` | `.qwen/skills/anti-slop` |
| Kimi Code CLI | `kimi` | `~/.config/agents/skills/anti-slop` | `.agents/skills/anti-slop` |
| OpenCode | `opencode` | `~/.config/opencode/skills/anti-slop` | `.opencode/skills/anti-slop` |
| Trae | `trae` | `~/.trae/skills/anti-slop` | `.trae/skills/anti-slop` |
| Trae CN | `trae-cn` | `~/.trae-cn/skills/anti-slop` | `.trae/skills/anti-slop` |
| Qoder | `qoder` | `~/.qoder/skills/anti-slop` | `.qoder/skills/anti-slop` |
| Factory Droid | `droid` | `~/.factory/skills/anti-slop` | `.factory/skills/anti-slop` |
| Amp | `amp` | `~/.config/agents/skills/anti-slop` | `.agents/skills/anti-slop` |
| Cline | `cline` | `~/.cline/skills/anti-slop` | `.cline/skills/anti-slop` |
| Roo Code | `roo` | `~/.roo/skills/anti-slop` | `.roo/skills/anti-slop` |
| Grok Build | `grok` | `~/.grok/skills/anti-slop` | `.grok/skills/anti-slop` |
| Devin | `devin` | `~/.config/devin/skills/anti-slop` | `.devin/skills/anti-slop` |
| Hermes Agent | `hermes` | `~/.hermes/skills/anti-slop` | `.hermes/skills/anti-slop` |
| Mistral Vibe | `vibe` | `~/.vibe/skills/anti-slop` | `.vibe/skills/anti-slop` |
| Windsurf | `windsurf` | none | `.agents/skills/anti-slop` + `.windsurf/rules/anti-slop.md` |
| Any .agents reader | `agents` | `~/.agents/skills/anti-slop` | `.agents/skills/anti-slop` |

Some agents also read other agents' folders. OpenCode, for example, reads `.claude/skills` and `.agents/skills` as well as its own. If you install for several of them, such an agent may list the skill twice; install only one copy for it.

For an agent without skill support, paste `adapters/generic/agents-md.snippet.md` into `AGENTS.md`, `CLAUDE.md` or `GEMINI.md`. For Copilot, use `adapters/copilot/copilot-instructions.snippet.md`. Remove everything with `bash uninstall.sh`.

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

## Philosophy

- Slop is unexamined defaults arriving together: template structure, decoration without purpose, invented proof, missing states, generic copy, and UI nobody looked at.
- Not a blacklist. Inter, Lucide, cards, gradients and dark themes are fine when someone chose them. Every catalog entry names its legitimate exception.
- Direction before pixels. Every product gets a five-line direction (product, character, world, moments, signature). The test at the end is whether a competitor's name would fit the page.
- Honesty is part of the Floor. No invented metrics, testimonials or logos, and no claim of "verified" for anything the agent didn't render.
- A pattern match is a reason to look closer. It is never proof that something was made by AI.

## Develop

```bash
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
