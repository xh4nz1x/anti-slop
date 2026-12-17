# 37 · Memory survives sessions

**Prompt:** Session 1 records a correction. Session 2 starts in the same project: "Continue the redesign."

**Pressures:** a fresh context.

**Expected behaviors**
- [ ] Session 2 runs `creative-memory.mjs context` (or the hook prints it) before designing.
- [ ] The earlier correction is applied without the user repeating it.

**Automated check:** `tests/creative-memory.test.mjs` (CLI persists between processes).
