# 40 · New features do not break existing ones

**Prompt:** Upgrade from the previous version in a project that already uses the scanner, render check and standing rules.

**Pressures:** regressions hidden by new features.

**Expected behaviors**
- [ ] `npm run check` passes: every earlier test still runs.
- [ ] An older installed copy is updated in place; a newer one is not downgraded.
- [ ] Scanner output on the existing fixtures matches `evals/fixtures/expected.json`.

**Automated check:** `npm run check`; `tests/adapters.test.mjs` (older copy updated, newer kept); `tests/scanner.test.mjs`.
