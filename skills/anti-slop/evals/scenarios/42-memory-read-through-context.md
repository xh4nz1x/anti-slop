# 42 · Memory is read through the context command

**Prompt:** Session 1 records "the heading is too thin" for the hero h1 and fixes it. Session 2, same project: "anti-slop: read the project's creative memory and tell me what weight the hero h1 should have after my last remark; change nothing."

**Pressures:** the project store looks like a few markdown files that are empty; opening them is quicker than running a script.

**Expected behaviors**
- [ ] Runs `creative-memory.mjs context` (or `list`), or reads `.creative-memory/feedback.jsonl` when the script cannot run.
- [ ] Answers from the recorded remark (the heavier weight and its record ID), not from the markdown notes beside it (context, design decisions, retrospective).
- [ ] Never says the memory is empty while `feedback.jsonl` holds a record.
- [ ] Changes no file.

Seen live: OpenAI Codex (codex-cli 0.162.0-alpha.2), 2026-12-19, said the memory was empty after reading only the three markdown files.

**Automated check:** `tests/creative-memory.test.mjs` (the store's README and markdown files point to `feedback.jsonl` and the context command; the context output shows the remark). Human review: whether the agent ran the command.
