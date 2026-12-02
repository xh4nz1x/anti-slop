# Workflow: audit text

Use when asked to review, critique or check a text, including "does this sound like AI", "what's wrong with this", "grade my writing". Do not rewrite unless asked.

## Steps
1. **Frame**: language(s), genre, audience, purpose, register. For mixed-language text, note each part. Identify the author's voice markers (`editing-and-voice.md` §1).
2. **Read once whole**: form a view of function and flow before hunting phrases.
3. **Scan**: for files, `node <skill-dir>/scripts/slop-scan.mjs --writing <paths> [--genre technical|academic|business|marketing|creative|casual]`. The scanner reports lexical patterns, repetition and rhythm metrics as an editorial indicator. Read the findings; they are leads, not verdicts.
4. **Judge**: check the 10 diagnostic categories in `writing-checklist.md` §3. Separate:
   - objective errors (grammar, wrong terms, contradictions, invented facts);
   - pattern problems (repeated formulas, empty statements, unsupported authority);
   - preferences (rhythm, word choice).
   Prioritize repeated patterns over isolated expressions. Do not flag one common phrase as a problem.
5. **Check facts and claims**: list claims that need a source (`factual-integrity.md`). Do not verify by assuming; mark unverified. A citation present is not evidence that the source supports the claim.
6. **Report**: finding format from `writing-checklist.md` §2: severity, exact short excerpt, category, explanation, suggested correction. Include "Preserve" (what works) and "Not verified".
7. **Stop**: offer a rewrite; do not perform one unless requested.

## Rules
- Never say or imply that the text was written by AI (or by a human) based on style. Say "generic", "formulaic", "repetitive", "unsupported".
- Any numeric score is an editorial quality indicator, not a detector output.
- If the text is good, say so and list at most a few light notes.
- Lite: up to 10 lines: top 3 findings with IDs, what works, what was not verified.
