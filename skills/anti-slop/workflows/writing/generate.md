# Workflow: generate new text

Use when asked to write something: an article, email, post, documentation, product text, a story, a reply.

## Steps
1. **Brief**: reader, purpose, what the reader should know or do afterwards, genre, register, language, length, constraints. Infer what is obvious; ask only for what changes the text (missing facts, ты/вы, audience).
2. **Facts**: list the facts you were given. Anything else you would like to say is either known common knowledge, a labelled assumption, or a placeholder (`[source needed]`). Never invent numbers, sources, quotes or personal experience (`references/writing/factual-integrity.md`).
3. **Structure**: shape the text to the task: prose for reasoning, steps for procedures, a table only for real comparisons. Fewer headings than you think.
4. **Write directly**: start with the answer, claim or situation. No announcement of what the text will do. Use the language guide for the language: `references/writing/english-writing.md` or `russian-writing.md`.
5. **Specificity pass**: every claim has a noun, number, name or consequence. Replace generic adjectives with the fact that earned them or remove them.
6. **Pattern pass**: scan for WRT-01 to WRT-16 (`ai-writing-patterns.md`). For long text, run `node <skill-dir>/scripts/slop-scan.mjs --writing <file>` and read the findings. Do not swap one formula for another.
7. **Checklist**: run `references/writing/writing-checklist.md` (14 checks). If a check fails, fix the text, not the check.
8. **Deliver**: the text, then at most a few lines: assumptions made, placeholders left, facts you could not verify. No closing offer unless specific.

## Rules
- Match the genre; never default to a casual tone (`tone-and-register.md`).
- Do not add deliberate imperfections or personal stories to seem human.
- Do not claim the text is "undetectable" or "human-written".
- Lite: steps 1, 2, 4 and the checklist only.
