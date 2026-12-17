# Contributing

**Read this first.** If you contribute, your change may be included in commercial licenses of this project. You keep the copyright in your contribution, there is no CLA and no assignment, but you license it to the maintainer to use in current and future versions, including under other terms (LICENSE section 6.3). Don't contribute if that is not acceptable.

## Ground rules
- Keep `skills/anti-slop/SKILL.md` under 500 lines and the Lite set (SKILL.md + `references/quick-reference.md`) under ~8k tokens. `node tools/validate-skill.mjs` checks both.
- Every reference starts with a `> **TL;DR**` block; files over 120 lines need a `## Contents` section.
- Write procedures, not tool names ("render the page in a browser if available", never a specific agent's tool). The package must work in any agent.
- Rules are not taste bans. Each catalog entry needs *Detect*, *Fix* and *OK when* (the legitimate exception).
- Write rules in your own words; don't paste text from other projects.
- Contributions are accepted under the project license; see "Contributions and licensing" below.
- The skill has no runtime dependencies. `npm ci` installs the dev dependencies (`playwright`, `axe-core`) for the browser tests; run `npx playwright install chromium` once. Without a browser those tests are skipped, not failed.

## Adding a scanner rule
1. Add the catalog entry to `references/slop-catalog.md` (new ID in the right category, tier, detect/fix/exception).
2. Add the rule to `scripts/rules/rules.json` (line regex) or `copy-words.json` (copy), or implement it in `slop-scan.mjs` for block/project-level logic and register it in `PROGRAMMATIC`.
3. Add a positive case to a fixture under `evals/fixtures/` and its ID to `expected.json`. Make sure `clean-landing.html` stays clean.
4. Check false positives on a real codebase with `node tools/fp-report.mjs <dir>` (add `--writing` for prose); prefer a narrower pattern over a noisy one. Floor rules must be near-certain.
5. `npm run check`.

## Adding a code rule
Add it to `scripts/rules/code.json` with its evidence, fix and exceptions, a bad case under `evals/code/` listed in `evals/code/expected.json`, and a clean case under an `ok/` folder that must stay quiet. Rules about a version carry a source and the month it was checked. Floor rules must be near-certain.

## Changing skill behavior
Write or update a pressure scenario in `evals/scenarios/` first, run it without the change to see the failure, then change the skill and re-run.

## Contributions and licensing
- The project is licensed under ASSAL v1.0 (see `LICENSE`). By opening a pull request you confirm you wrote the change or have the right to submit it, and you license it under the same terms (LICENSE section 6.3). You keep the copyright in your contribution.
- You also allow the maintainer to include it in current and future versions of the project, including under other license terms or separate commercial licenses. There is no copyright assignment and no CLA to sign; the pull request checkbox is the whole process.
- A pull request does not give you the right to redistribute the project, list it in a marketplace or use it commercially beyond what the license already allows. A public fork is for preparing pull requests and must keep `LICENSE` unchanged.
- Don't submit third-party text, code or data unless its license allows inclusion; say where it came from in the pull request so it can be listed in a `NOTICE` file.
