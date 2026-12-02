---
trigger: model_decision
description: Anti-slop UI rules for building, reviewing or changing interfaces
---
For UI work, follow `.agents/skills/anti-slop/SKILL.md`. Choose Lite (SKILL.md + references/quick-reference.md only), Standard or Deep mode first.
Never ship invented proof, dead controls, contrast failures, missing focus states, horizontal overflow, `transition: all`, nested cards, emoji icons or missing states.
Run `node .agents/skills/anti-slop/scripts/slop-scan.mjs <changed files> --brief` and report what was and wasn't verified.
