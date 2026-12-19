# Agent compatibility

How each part of anti-slop reaches each agent, and how far that has been checked. Paths were taken from each agent's documentation in December 2026.

Three levels of evidence, never mixed:

1. **File test.** An automated test installs into a temporary HOME and checks location, format, idempotency, update and uninstall, and that the user's own files and settings survive. It does not prove the agent loads the files.
2. **Functional check.** The agent starts in a project with the files installed and shows that it found the skill, the rules, the commands or the memory.
3. **Real task.** The agent gets a design task and is observed using the skill (memory read first, feedback recorded, scanner run).

Every row below is at level 1 unless the live note says otherwise. The only agent checked beyond level 1 is named in "Checked live".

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

**Checked live (2026-12-17).** Google Antigravity, project install (`--local --commands --hooks`): the skill was listed, `/creative-memory` printed the memory, and a remark given in chat ("the heading is too thin") was written to `.creative-memory/feedback.jsonl`. Step 4 of the manual check (a new session shows the remark) was not reported. The same Antigravity build also lists a skill for migrating workflow files to skills, so `.agents/workflows` may be on its way out there; the skill path does not depend on it. **Claude Code 2.1.337, checked live (2026-12-18), levels 2 and 3.** Project install (`--local --commands --hooks`) into an empty Git project, run with an empty `CLAUDE_CONFIG_DIR` so no globally installed skill could leak in. The session listed `anti-slop` and the six `creative-*` commands, the SessionStart hook ran and printed `# Creative memory: <project>`, and for the task "the heading is too thin" the agent read `workflows/feedback.md`, wrote a record with `scope: component` and `target: index.html h1` (not project-wide), changed only that heading, and set the result to `verified` with a note that nothing was rendered because no browser was approved. One run, one model (`sonnet` alias), one task: it shows the path works, not how often it works. OpenAI Codex: not checked live (no Codex CLI on the test machine); file tests only.

"Skill's start-of-session step" means `workflows/feedback.md`: the agent runs `scripts/creative-memory.mjs context` when the task is design work. It depends on the agent following the skill; only the Claude Code hook runs without the model deciding to.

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
After installing in a test project:
1. Start a new session and ask "which skills do you have?": anti-slop is listed.
2. Run the memory command (`/creative-memory` where commands exist, otherwise "show creative memory"): the output starts with `# Creative memory:`.
3. Give a design remark and ask to record it: `.creative-memory/feedback.jsonl` gets one line.
4. Open a new session in the same project: the remark appears in the memory output.
Record the result, version and date here when an agent is verified live.
