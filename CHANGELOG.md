# Changelog

## 2.0.0 — 2026-12-02
Complete rewrite as an agent-agnostic skill package.
- Lite / Standard / Deep operating modes with a Lite token budget (validated in CI).
- The Floor (12 never-ship rules), Floor/Reflex/Taste tiers, written waivers.
- 26 references, including a ~230-entry slop catalog with IDs, fixes and legitimate exceptions, plus mobile/native, dashboards, components, motion, accessibility, i18n/RTL, edge cases, stack-specific tells and critique rubrics.
- 9 workflows and templates for DESIGN.md, PRODUCT.md, direction, audit report, waivers.
- `slop-scan.mjs`: zero-dependency scanner (≈ 50 rules, EN/RU copy lint, brief/JSON/SARIF/inventory, inline and config waivers).
- `render-check.mjs`: rendered checks with Playwright or a system Chrome.
- Installer driven by `agents.tsv`: 25 agents including Claude Code, Codex, Google Antigravity, Cursor, Gemini CLI, Copilot, Kiro, ZCode, DeepSeek Harness, Qwen Code, Kimi, OpenCode, Trae, Qoder, Factory Droid, Amp, Cline, Roo Code, Grok Build, Devin, Hermes, Mistral Vibe and Windsurf; plus a Claude Code plugin manifest and adapters.
- Evals: trigger set, pressure scenarios, fixtures with expected findings; `node --test` suite.

## 1.0.0
Initial Claude Code skill: principles, 120-item catalog, short references and five workflows.
