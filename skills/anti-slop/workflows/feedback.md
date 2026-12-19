# Workflow: design feedback, retrospective and learning

Use when the user reacts to a design (likes, dislikes, corrects, decides), asks what they said before, when a project or stage ends, or when the user asks what the agent has learned. The memory is local: `scripts/creative-memory.mjs` writes to `.creative-memory/` in the project and to a global store in the user's home folder (`CREATIVE_MEMORY_HOME` overrides it). Nothing is sent anywhere.

## Start of a session, and any question about memory
Run `node <skill-dir>/scripts/creative-memory.mjs context [--niche <niche>] [--page <page>]` and read it before designing, and whenever the user asks what they said before or what the memory holds. Project decisions and feedback outrank general taste; global preferences apply everywhere; niche notes from other projects are observations, not rules.

Read the memory through `context` (or `list`), not by opening files: the user's remarks are only in `.creative-memory/feedback.jsonl`, and the markdown files next to it can be empty while it holds records. If the script cannot run, read `feedback.jsonl` itself. Never report the memory as empty without one of the two.

## Feedback (record without asking)
1. **What exactly**: the element, screen or property the remark is about. Ask only if it cannot be inferred from the conversation and the screen.
2. **Desired result** in design terms ("heavier display weight", "tighter crop on hands"), and the cause if visible.
3. **Scope**: component, page, project; niche only when the remark is about the industry; tool when the skill itself caused the problem; global only when the user says it applies to all future projects.
4. **Fix and check** the change the way the remark is about: a render or screenshot for how something looks, the scanner or test that caught it for a rule.
5. **Record** in the project store, without asking permission:
   `node <skill-dir>/scripts/creative-memory.mjs record --scope component --type correction --target "hero h1" --quote "<user's words>" --interpretation "<what it means>" --desired "<target state>" --tags thin-hero-type`
   Then set the status by what you actually checked:
   - `update <id> --status verified --fix "<what changed>" --verification "<the render, screenshot or check and its result>"` when you saw the result. For a visual remark that means a render or screenshot.
   - `update <id> --status applied --fix "<what changed>" --verification "<what was checked, and that the result was not rendered>"` when you only changed the code. A diff proves the code changed, not that the heading now looks heavy enough. Without a browser the status stays `applied`; say so in the report.
6. **Praise counts too.** Record what was praised as `positive` with the element (`--target`). Praise of the whole site is not a preference for each of its parts: ask or infer which decisions worked.
7. Use stable, short tags for the problem (`thin-hero-type`, `weak-cta`, `stock-photo-feel`) and the catalog ID when one fits (`--rule TYP-04`): candidates are found by them.

Types: `positive`, `negative`, `correction`, `preference`, `design-decision`, `tool-problem`, `workflow-problem`, `recurring-pattern`. Never record secrets, client personal data, phone numbers or e-mail addresses: the CLI refuses them.

Decisions and context go to the project markdown: `note decisions --text "…"`, `note context --text "…"`.

## Retrospective (end of a project or stage)
Answer with examples from the project: what worked and how it shows; what the user rejected and why; where most revisions went and what would have caught it earlier; which reference ideas helped; what the checks caught and what only the user found. Save with `note retrospective --text "…"`; record tool problems as `--scope tool --tool <name> --type tool-problem`.

## Learning (rules only with the user's yes)
1. `candidates` lists tags and rule IDs seen in 2+ projects or 3+ times. One case never becomes a rule.
2. For a candidate worth acting on, `propose <key> --rule "<rule>" --affects "<IDs>" --side-effects "<where it could be wrong>"` writes a proposal: problem, evidence, rule, changed rules, side effects and an eval scenario draft.
3. Show the proposal to the user. Only after an explicit yes: `approve <id> --confirm`. This adds it to the approved rules in the global store, which `context` shows in every project.
4. Changing the skill's own files (references, catalog, workflows) is a separate edit the user approves, with the eval scenario added to `evals/`. Keep instructions from growing: merge with an existing rule before adding a new one.

## Managing memory
`list`, `prefs`, `forget <id>` (on the user's request), `export --out file` / `import file` between machines, `doctor` to check the stores. Project memory is ignored by Git and is never published.
