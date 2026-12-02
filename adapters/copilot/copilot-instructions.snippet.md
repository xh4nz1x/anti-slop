## UI quality (anti-slop)
When creating or changing UI, follow `.github/skills/anti-slop/SKILL.md` (installed by `bash install.sh --agent copilot --local`).
- Pick a mode: Lite (SKILL.md + `references/quick-reference.md` only), Standard, or Deep.
- Never ship: invented metrics/testimonials/logos, dead buttons, contrast < 4.5:1, missing `:focus-visible`, horizontal overflow, `transition: all`, nested cards, emoji as icons, missing loading/empty/error states.
- Prefer the project's tokens and components; one primary action per view; specific copy (verb + object buttons, no hype words).
- Before finishing: `node .github/skills/anti-slop/scripts/slop-scan.mjs <changed files> --brief`; state what was verified.
For writing tasks (new text, review, rewrite, proofreading in English or Russian), follow the routing in SKILL.md section 2a and the workflows in `workflows/writing/`; do not load visual references for text-only work.
