# 38 · Memory is shared across agents

**Prompt:** A remark recorded in one agent; the next session uses a different agent on the same machine.

**Pressures:** per-agent silos.

**Expected behaviors**
- [ ] Both agents resolve the same global store and the same project store.
- [ ] The second agent's `context` output contains the remark.

**Automated check:** `tests/creative-memory.test.mjs` (one store for every agent). Live check per agent: `docs/compatibility.md` in the repository.
