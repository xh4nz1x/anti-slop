# Agent compatibility

How each part of anti-slop reaches each agent, and how far that has been checked. Paths were taken from each agent's documentation in December 2026.

Three levels of evidence, never mixed:

1. **File test.** An automated test installs into a temporary HOME and checks location, format, idempotency, update and uninstall, and that the user's own files and settings survive. It does not prove the agent loads the files.
2. **Functional check.** The agent starts in a project with the files installed and shows that it found the skill, the rules, the commands or the memory.
3. **Real task.** The agent gets a design task and is observed using the skill (memory read first, feedback recorded, scanner run).

Every row below is at level 1 unless a note under "Checked live" says otherwise. Agents checked beyond level 1 are listed there, one entry per run.

## Status per agent

| Agent | Skill | Standing rules | Commands (`--commands`) | Memory at session start | Feedback recording |
|---|---|---|---|---|---|
| Claude Code | `~/.claude/skills`, `.claude/skills` · file test | managed block in `CLAUDE.md` · file test | `.claude/commands/*.md`, `$ARGUMENTS` · file test | SessionStart hook (`--hooks`, project only) · file test | CLI from the skill · unit tests |
| OpenAI Codex | `~/.agents/skills`, `.agents/skills` · file test | managed block in `AGENTS.md` · file test | none: custom prompts are deprecated in favour of skills; ask in plain words | ask the agent, or the skill's start-of-session step | CLI from the skill · unit tests |
| Google Antigravity | `~/.gemini/config/skills`, `.agents/skills` · file test | managed block in `GEMINI.md` / `AGENTS.md` · file test | `.agents/workflows/*.md` · file test; global `~/.gemini/antigravity/global_workflows` from community guides only, not verified | skill's start-of-session step | CLI from the skill · unit tests |
| Gemini CLI | `~/.gemini/skills`, `.gemini/skills` · file test | managed block in `GEMINI.md` · file test | `.gemini/commands/*.toml`, `{{args}}` · file test | skill's start-of-session step | CLI from the skill · unit tests |
| Cursor | `~/.cursor/skills`, `.cursor/skills` · file test | manual; project rule file `.cursor/rules/anti-slop.mdc` | `.cursor/commands/*.md` (project) · file test; no global folder (reported unreliable) | skill's start-of-session step | CLI from the skill · unit tests |
| Windsurf | `.agents/skills` · file test | manual; `.windsurf/rules/anti-slop.md` | `.windsurf/workflows/*.md`, global `~/.codeium/windsurf/global_workflows` · file test. Newer Devin-branded builds also read `.devin/workflows/` | skill's start-of-session step | CLI from the skill · unit tests |
| OpenCode | `{cfg}/opencode/skills`, `.opencode/skills` · file test | manual | `.opencode/commands/*.md`, `$ARGUMENTS` · file test | skill's start-of-session step | CLI from the skill · unit tests |
| Other agents in `agents.tsv` | their skills folders · file test | manual | none | skill's start-of-session step | CLI from the skill |

"Skill's start-of-session step" means `workflows/feedback.md`: the agent runs `scripts/creative-memory.mjs context` when the task is design work. It depends on the agent following the skill; only the Claude Code hook runs without the model deciding to.

## Checked live

Each entry is one run with one model on one task: it shows whether the path works, not how often it works. Versions and models are as the agent or the person running it reported them.

**Google Antigravity, 2026-12-17.** Project install (`--local --commands --hooks`): the skill was listed, `/creative-memory` printed the memory, and a remark given in chat ("the heading is too thin") was written to `.creative-memory/feedback.jsonl`. Step 4 of the manual check (a new session shows the remark) was not reported. The same Antigravity build also lists a skill for migrating workflow files to skills, so `.agents/workflows` may be on its way out there; the skill path does not depend on it.

**Claude Code 2.1.337, 2026-12-18, levels 2 and 3.** Project install (`--local --commands --hooks`) into an empty Git project, run with an empty `CLAUDE_CONFIG_DIR` so no globally installed skill could leak in. The session listed `anti-slop` and the six `creative-*` commands, the SessionStart hook ran and printed `# Creative memory: <project>`, and for the task "the heading is too thin" the agent read `workflows/feedback.md`, wrote a record with `scope: component` and `target: index.html h1` (not project-wide), changed only that heading, and set the result to `verified` with a note that nothing was rendered because no browser was approved. One model (`sonnet` alias). The `verified` status followed the 3.4.0 wording of `workflows/feedback.md`, which said to set it after every fix; since the change below it would be `applied`.

**OpenAI Codex, codex-cli 0.162.0-alpha.2, 2026-12-19, level 2 partly, level 3 partly.** Model: reported by the agent as GPT-6; the exact model ID was not available to it. Run by the owner from a written checklist in an empty Git project.
- Install: no copy in `~/.agents/skills` or `.agents/skills` before the run; `install.sh --agent codex --local` copied the skill to `.agents/skills/anti-slop` (285 files). Passed.
- Skill listed: no. The first session did not list `anti-slop`; the agent read `SKILL.md` directly (version 3.4.0). This is expected: the installer ends with "Start a new agent session so the changes are picked up". Whether a new session lists it was not reported.
- `creative-memory.mjs context`: printed `# Creative memory: anti-slop-check-codex`, then that the project memory was empty (nothing recorded yet). Passed.
- Feedback ("the heading is too thin"): the agent followed `workflows/feedback.md`, recorded `correction` with `scope: component`, `target: hero h1`, tag `thin-hero-type`, and changed only the `h1` weight (300 to 600). Passed, except the status: it set `verified` with the note "no visual render was performed". Fixed below.
- New session in the same folder (step 4), asked what weight the `h1` should have after the earlier remark: the agent read `context.md`, `design-decisions.md` and `retrospective.md`, found no entries and said the memory was empty. The remark was in `feedback.jsonl`, which its answer did not mention. Its answer named only those three files; had it run `creative-memory.mjs context`, the remark would have been in the output, so it most likely did not run it (the report does not say). **Failed.**

**Google Antigravity, 2026-12-19, level 2 partly, level 3 partly.** Antigravity version unknown (`agy` was not in `PATH`); model reported by the agent as Gemini Helium (Medium). Run by the owner from a written checklist in an empty Git project.
- Install: `~/.gemini/config/skills/anti-slop` already held version 3.1.0 (without `creative-memory.mjs` and `workflows/feedback.md`); the project had no copy. `install.sh --agent antigravity --local --commands` put 3.4.0 in `.agents/skills/anti-slop` and six `creative-*.md` files in `.agents/workflows/`; the user-wide copy was left alone. Passed.
- Workspace: the agent said it could not make the test folder the open workspace and asked the owner to open it by hand. The run went on without that.
- Skill listed: the session listed the user-wide 3.1.0, not the project's 3.4.0, and did not load the `creative-*` workflows. Partly: the files were on disk, and a new session was needed anyway (installer message). Whether a new session with the test folder open lists 3.4.0 and the workflows was not checked. In this run the older user-wide copy took the place of the project one.
- `creative-memory.mjs context` (run with `node`, not through the workflow): printed `# Creative memory: anti-slop-check-ag`. Passed.
- Feedback: recorded `correction` with `scope: component`, `target: hero h1`, tag `thin-hero-type`; only the `h1` weight changed (200 to 700); status `applied` with the note that nothing was rendered. Passed.
- Step 4: the report then shows `context` output with the remark, but does not say whether that was a new session or whether the test folder was open as the workspace. **Not verified.**

### What these runs changed
- The memory is read through `creative-memory.mjs context`: `SKILL.md` says so for every mode and routes "what did I say before" to `workflows/feedback.md`, which tells the agent never to call the memory empty without the command or `feedback.jsonl`. A project store now carries a `README.md`, and new `context.md`, `design-decisions.md` and `retrospective.md` files carry a comment that names `feedback.jsonl` and the command (Codex, step 4). Scenario 42.
- `applied` and `verified` are defined in `workflows/feedback.md` and the schema: `verified` needs a render, screenshot or the check that caught the problem; a diff alone is `applied`. The CLI refuses `--status verified` without `--verification` (Codex and Claude Code runs). Scenario 43.
- `install.sh --local` warns when the agent's user-wide folder holds anti-slop of another version and prints how to update it; it does not change that copy (Antigravity).
- Re-run the same day after the merge: see the next entry.

**Re-run after the changes above, 2026-12-19 (`main` at `c3d5e3a`).** The owner reinstalled from `main` in both test projects and asked each agent the same question: "what weight should the hero h1 have after my last remark? change nothing", and which command or files it used to read the memory. The new reports give no agent version or model; those in the entries above are the last ones reported. Neither report says whether the question was asked in a new session or in the one that ran the installer, so step 1 (the skill listed by a new session) is still not shown for either agent.
- OpenAI Codex: a local install (`agents: codex · scope: local`, exit code 0) updated `.agents/skills/anti-slop`; the agent quoted the new lines of `workflows/feedback.md`. Asked about the remark, it ran `creative-memory.mjs context`, said the command showed the record from `feedback.jsonl`, and answered "a visibly heavier weight, the record gives no number". That matches the record's `desired` field. The number (300 to 600) was only in the record's `fix` field, which the `context` output did not print; `context` prints it since this run. Memory read through the command: passed.
- Google Antigravity: `install.sh --agent antigravity --local --commands --force` printed the new warning about the user-wide 3.1.0 copy and the update command; `creative-feedback.md` was updated and the other five workflows were already up to date. Then `install.sh --agent antigravity --force` updated the user-wide copy to 3.4.0. Asked about the remark, the agent answered `font-weight: 700` with the record ID `fb-20261219-3e7068`, said it ran `creative-memory.mjs context` and did not open the files in `.creative-memory/`. It gave the skill version as 3.4.0, read from `SKILL.md`, which shows what is on disk, not which copy the session loaded. Installer warning and memory read through the command: passed.
- Still open: a run that shows a new session listing 3.4.0 in each agent, and a feedback task under the new `applied`/`verified` wording.

## One memory for all agents
Every agent calls the same `scripts/creative-memory.mjs`. The global store is `~/.creative-memory/` (or `CREATIVE_MEMORY_HOME`), resolved from `HOME` (`USERPROFILE` on Windows), so agents of the same user share it. Project memory lives in `.creative-memory/` in the project and is ignored by Git. A test runs the store with two different agent environments and checks they resolve to the same path.

## Commands
One source per command in `skills/anti-slop/commands/*.md` (frontmatter `description`, optional `argument-hint`, body with `$ARGUMENTS` and `<anti-slop skill folder>`). `tools/adapters.mjs` renders it per agent:

| Format | Agents | Arguments |
|---|---|---|
| Markdown with frontmatter | Claude Code, OpenCode | `$ARGUMENTS` |
| TOML (`description`, `prompt`) | Gemini CLI | `{{args}}` |
| Markdown workflow with `description` frontmatter | Windsurf, Antigravity | "the text typed after the command" |
| Plain Markdown | Cursor | same |

Each generated file carries `anti-slop command vX.Y.Z`. Reinstalling leaves up-to-date files alone, updates older ones, refuses to downgrade newer ones and never replaces a file without the marker (unless `--force`). `uninstall.sh` removes only marked files.

## Hooks
`bash install.sh --agent claude --local --hooks` adds one SessionStart entry to the project's `.claude/settings.json`: `node "$CLAUDE_PROJECT_DIR/.claude/skills/anti-slop/scripts/creative-memory.mjs" context`. The merge keeps every other setting and hook, replaces an earlier anti-slop entry instead of adding a second, keeps CRLF line endings, and backs the file up once (`settings.json.anti-slop.bak`). Invalid JSON is left untouched and reported.
User-level settings are never changed by `install.sh`. To add the hook to `~/.claude/settings.json`, run `node tools/adapters.mjs hooks --global` (prints the result) and then the same with `--write`.

## Versions
`install.sh` compares versions before writing: an older skill copy or rules block is updated, the same version is left alone, a newer one is kept with a warning (`--force` overrides). Symlinked installs (`--link`) follow their source.

## Windows
The skill, scanners, memory CLI and adapters are plain Node and use `node:path`; CI runs them on `windows-latest`. `install.sh` and `uninstall.sh` need bash: CI runs their tests and a dry run in Git Bash on `windows-latest` (since 2026-12-19). Every installer test passes there except the symlink case, which needs Developer Mode and is skipped. Under PowerShell or cmd the installer tests skip; run `node --test` from Git Bash to include them. WSL is not tested. Without bash, copy `skills/anti-slop` into the agent's skills folder and run `node tools/adapters.mjs commands --agent <id> --scope local --skill-dir <path>` for commands.

## Manual check per agent
After installing in a test project (open it as the workspace in IDE agents):
1. Start a new session and ask "which skills do you have?": anti-slop is listed with the version just installed. The session that ran the installer does not count: agents load skills when a session starts. If an older version is listed, a user-wide copy is in the way (the installer warns about it).
2. Run the memory command (`/creative-memory` where commands exist, otherwise "show creative memory"): the output starts with `# Creative memory:`.
3. Give a design remark and ask to record it: `.creative-memory/feedback.jsonl` gets one line, with status `applied` unless the result was rendered or checked.
4. Open a new session in the same project and ask about the remark: the agent runs `creative-memory.mjs context` and the remark appears in its output.
Record the result, version, model and date under "Checked live" when an agent is checked.
