---
description: Find recurring feedback across projects and propose rules for the user to approve
---
Follow the "Learning" section of the anti-slop workflow `workflows/feedback.md`. Run `node <anti-slop skill folder>/scripts/creative-memory.mjs candidates`, pick the candidates worth a rule, write proposals with `propose`, and show each to the user: problem, evidence, rule, changed rules, side effects, eval scenario. Run `approve <id> --confirm` only after the user's explicit yes. Do not edit the skill's own files in this command.
