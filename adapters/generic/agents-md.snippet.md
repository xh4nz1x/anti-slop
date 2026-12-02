## UI quality (anti-slop)
For any UI work (web, dashboards, mobile, components, copy), read and follow `<skills-dir>/anti-slop/SKILL.md`.
Choose a mode first: **Lite** (read only SKILL.md + `references/quick-reference.md`), **Standard** (+ one workflow and the references for the surface), or **Deep** (full audit/redesign).
Floor (never ship): invented proof, fake behavior, contrast failures, missing focus states, horizontal overflow, unsafe motion, nested cards, emoji icons, missing states, unverified claims of verification.
Run `node <skills-dir>/anti-slop/scripts/slop-scan.mjs <paths> --brief` before finishing and report what was and wasn't verified.
For writing tasks (new text, review, rewrite, proofreading in English or Russian), follow the routing in SKILL.md section 2a and the workflows in `workflows/writing/`; do not load visual references for text-only work.
