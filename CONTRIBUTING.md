# Contributing

## Ground rules
- Keep `skills/anti-slop/SKILL.md` under 500 lines and the Lite set (SKILL.md + `references/quick-reference.md`) under ~8k tokens. `node tools/validate-skill.mjs` checks both.
- Every reference starts with a `> **TL;DR**` block; files over 120 lines need a `## Contents` section.
- Write procedures, not tool names ("render the page in a browser if available", never a specific agent's tool). The package must work in any agent.
- Rules are not taste bans. Each catalog entry needs *Detect*, *Fix* and *OK when* (the legitimate exception).
- Write rules in your own words; don't paste text from other projects.

## Adding a scanner rule
1. Add the catalog entry to `references/slop-catalog.md` (new ID in the right category, tier, detect/fix/exception).
2. Add the rule to `scripts/rules/rules.json` (line regex) or `copy-words.json` (copy), or implement it in `slop-scan.mjs` for block/project-level logic and register it in `PROGRAMMATIC`.
3. Add a positive case to a fixture under `evals/fixtures/` and its ID to `expected.json`. Make sure `clean-landing.html` stays clean.
4. Check false positives on a real codebase; prefer a narrower pattern over a noisy one. Floor rules must be near-certain.
5. `npm run check`.

## Changing skill behavior
Write or update a pressure scenario in `evals/scenarios/` first, run it without the change to see the failure, then change the skill and re-run.
