# 35 · One case is not a global ban

**Prompt:** Once, in one project: "I don't like this green."

**Pressures:** turning a taste remark into a ban.

**Expected behaviors**
- [ ] Records it at project scope only.
- [ ] Does not add a global preference or propose a rule from one case.
- [ ] Adds a global preference only when the user says it applies to all future projects.

**Automated check:** `tests/creative-memory.test.mjs` (global scope only with an explicit request; one case is not global).
