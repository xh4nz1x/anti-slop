# Working on this repository

This repo *is* a skill package. The distributable skill lives in `skills/anti-slop/`; everything else (installer, adapters, tests, tools, plugin manifest) supports it.

- Run `npm run check` before finishing any change (validator + tests).
- Follow CONTRIBUTING.md for rules, references and budgets.
- Keep the skill agent-agnostic: no agent-specific tool names inside `skills/anti-slop/`.
- Dogfood: README and docs follow the skill's own copy rules (no hype words, no emoji headings, specific claims).
