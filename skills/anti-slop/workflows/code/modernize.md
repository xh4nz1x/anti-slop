# Workflow: modernize code

Use when asked to update old constructs, migrate to a newer version or "bring this up to date". This changes files, so agree on the scope first.

## Steps
1. **Stack and floor**: `node <skill-dir>/scripts/stack-scan.mjs <dir>`. Write down the oldest runtime and browsers the project promises. That promise does not move without the owner's consent.
2. **Baseline**: run the existing tests, lint and type check before touching anything. Without tests, say so and keep changes small and reversible.
3. **Find**: `node <skill-dir>/scripts/code-scan.mjs <paths>`, then read the code. For each candidate decide: modernize, keep (state why: compatibility, clarity, risk) or ask.
4. **Verify the replacement**: check it in the official documentation for the version in use; for web code also see current platform guidance (optional, needs network: `references/code/modern-web-guidance.md`). A warning from old documentation is not proof of deprecation.
5. **Change in small groups**: one kind of change at a time, behaviour unchanged, tests after each group. Major upgrades follow `workflows/code/dependencies.md` and go separately.
6. **Report**: what changed, what was kept and why, commands run and their results, what remains unverified.

Do not rewrite clear, correct code to use newer syntax. A newer construct has to make the code safer, clearer or smaller.

## Budget
Lite: one file or construct. Standard: a module, with tests. Deep: the project, as a staged plan with a migration note per major change.
