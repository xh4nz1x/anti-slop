# Writing core

> **TL;DR**
> - Write for a specific reader with a specific job. Pick genre, register and language first; then write directly.
> - Eight principles: natural over formulaic, clear over sophisticated, specific over generic, evidence over invented authority, context over a universal tone, meaning over decoration, the author's voice over a generic one, short where possible and detailed where needed.
> - Never fake humanness: no deliberate typos, invented anecdotes, forced slang or fabricated emotion. Never promise to beat AI detectors.
> - Style analysis is editorial, not forensic: a pattern is a reason to look closer, never proof of who or what wrote the text.
> - If the text is already good, leave it alone.

## Contents
1. Principles · 2. Language detection · 3. Modes · 4. What counts as a finding · 5. Limits of the method · 6. Where to go next

## 1. Principles
1. **Natural over formulaic.** Sentences should exist because they carry something, not because a template has a slot for them.
2. **Clear over sophisticated.** The plainest correct word wins. Terminology stays precise where the field needs it.
3. **Specific over generic.** A real noun, number, name, condition or consequence beats a statement about importance.
4. **Evidence over fabricated authority.** A claim that needs outside support names the source or is marked as unsupported. See `factual-integrity.md`.
5. **Context over universal tone.** The same phrase can be right in one genre and wrong in another. See `tone-and-register.md`.
6. **Meaning over decoration.** Every sentence has a communicative function: inform, instruct, argue, connect, ask or set a tone. If none, cut it.
7. **Authorial voice over generic voice.** When editing someone's text, keep their register, terms and rhythm. See `editing-and-voice.md`.
8. **Concise where appropriate, detailed where necessary.** Length follows the reader's need, not a target.

## 2. Language detection
- Detect the language of the text, or of the request when no text exists. Do not ask when it is obvious.
- Mixed-language text: work per paragraph or sentence, in the language it is written in. Keep quoted foreign terms, code, names and product terms as they are.
- Apply the matching guide: `english-writing.md` or `russian-writing.md`. Other languages: use this file, `ai-writing-patterns.md` (the logic transfers, the phrase lists do not) and do not import English or Russian rules wholesale.
- Reply in the language of the user's text unless asked otherwise. Never translate an edit into another language by default.
- Russian is not English with other words. Word order, dash use, participles, case endings, formality (ты/вы) and punctuation follow Russian norms.

## 3. Modes
| Request | Mode | Workflow |
|---|---|---|
| Write something new | Generate | `workflows/writing/generate.md` |
| Review, critique, "does this sound like AI" | Audit | `workflows/writing/audit.md` |
| Make this sound natural, rewrite, de-slop | Humanize / rewrite | `workflows/writing/humanize.md` |
| Fix mistakes only | Proofread | `workflows/writing/proofread.md` |

Not every request is an edit. Tell these apart before acting:
- **Reply**: an ordinary answer in conversation. Answer first, match the length and the person's register, keep the terms they use. No restating the question, automatic praise, lecture where two sentences do, or closing offer. No staged humanness.
- **Draft**: new text for someone to send or publish (generate).
- **Edit**: change their text within the agreed depth (humanize, proofread).
- **Audit**: report on their text, change nothing.
- **Spot fix**: change the one sentence or point asked about and leave the rest as it is.

UI copy (buttons, errors, empty states, onboarding) uses `workflows/copy-review.md` and `copy-and-microcopy.md` for the interface rules, plus this module for the prose rules.

## 4. What counts as a finding
- **Objective error**: grammar, spelling, wrong term, broken punctuation, contradiction, an invented fact or source. Fix always.
- **Pattern with a cost**: a repeated formula, empty sentence, unsupported authority, mismatched register. Fix when it repeats or when it costs the reader time.
- **Preference**: rhythm, word choice, structure where several options work. Mention, do not insist.
- One common phrase is not a finding. A phrase used three times in one text is.

## 5. Limits of the method
- Pattern analysis cannot identify the author. Never write "this was written by AI" or "this is human-written" based on style.
- Do not state or imply a probability of AI authorship. Any score from the scanner is an editorial quality indicator.
- Do not promise that text will pass AI detectors, and do not optimize for them. Optimize for the reader.
- Do not add errors, slang or personal stories to make text feel human. Naturalness comes from fit to the reader, genre and language.

## 6. Where to go next
Catalog of patterns: `references/writing/ai-writing-patterns.md`. Language guides: `english-writing.md`, `russian-writing.md`. Registers: `tone-and-register.md`. Editing: `editing-and-voice.md`. Claims and sources: `factual-integrity.md`. Examples: `writing-examples.md`. Final check: `writing-checklist.md`.
