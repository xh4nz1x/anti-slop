# Working on this repository

This repo *is* a skill package. The distributable skill lives in `skills/anti-slop/`; everything else (installer, adapters, tests, tools, plugin manifest) supports it.

- Run `npm run check` before finishing any change (validator + tests).
- Follow CONTRIBUTING.md for rules, references and budgets.
- Keep the skill agent-agnostic: no agent-specific tool names inside `skills/anti-slop/`.
- Dogfood: README and docs follow the skill's own copy rules (no hype words, no emoji headings, specific claims).
- The skill covers writing as well as UI: `skills/anti-slop/references/writing/` and `workflows/writing/`. Writing rules must never claim to detect AI authorship or promise to evade detectors.
- Licensed under ASSAL v1.0. `LICENSE` and `skills/anti-slop/LICENSE` must stay identical (the validator checks this).
