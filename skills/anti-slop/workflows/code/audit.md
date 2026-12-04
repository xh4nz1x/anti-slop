# Workflow: code audit

Read-only. Use for "audit the code", "what is outdated here", "check quality before release". Change no files.

## Steps
1. **Stack**: `node <skill-dir>/scripts/stack-scan.mjs <dir>`. Read the manifests, lock files and CI it names. Record the target runtimes and browsers; every later judgement is made against them.
2. **Project tools**: run what the project already has (its lint, type check, test and build commands). Record the exact commands and results. Add no tool just for the audit.
3. **Patterns**: `node <skill-dir>/scripts/code-scan.mjs <paths>`. Each finding is a lead: open the line and check the exception.
4. **Read the code** against `references/code/code-quality.md` and the language reference that applies: `references/code/javascript-typescript.md`, `references/code/python.md`, `references/code/html-css-tailwind.md`.
5. **Dependencies**, if in scope: `workflows/code/dependencies.md`.
6. **Report**: findings by priority (P0–P3) with file and line, evidence, consequence, fix, how to verify, confidence (confirmed / likely / subjective). Separate defects from modernization options and from taste. List what to keep. List what was **not checked** and what **failed to run**; neither is "no problems found".

## Budget
| Mode | Scope | Checks |
|---|---|---|
| Lite | changed files | stack-scan, code-scan `--brief`, existing lint on those files |
| Standard | a module or feature | the above + type check and tests, one language reference |
| Deep | whole project | all steps, dependency report, security-relevant boundaries, dead code and duplication |
