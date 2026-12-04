# AI writing patterns (WRT catalog)

> **TL;DR**
> - Sixteen pattern families, IDs `WRT-01` to `WRT-16`. Each has Detect, Fix and OK when, like the design catalog.
> - Patterns are contextual warning signs. A single hit is a prompt to look; repetition, density and lack of function make it a finding.
> - Tiers: **F** never ship (invented facts, sources, experiences), **R** fix by default, **T** mention only.
> - Never turn uncertainty into confidence while fixing. Never replace one formula with another.
> - Scanner: `node scripts/slop-scan.mjs --writing <files>` finds the lexical and statistical signals; the rest needs reading.

## Contents
WRT-01 Formulaic openings · WRT-02 Closings and offers · WRT-03 Contrast formulas · WRT-04 Triads and parallelism · WRT-05 Empty and inflated statements · WRT-06 Promotional language · WRT-07 Politeness and filler · WRT-08 Hedging and disclaimers · WRT-09 Mechanical rhythm · WRT-10 Excess formatting · WRT-11 Repetitive transitions · WRT-12 Fake humanization · WRT-13 Unsupported authority · WRT-14 Repetition and verbosity · WRT-15 Punctuation habits · WRT-16 Unnatural register (bureaucratic, corporate, calques)

**WRT-01 · R · Formulaic openings**
Detect: the text starts by announcing itself or the era, not the content. EN: "It is important to note that…", "In today's rapidly evolving world…", "Let's dive into…", "Let's explore…". RU: «Важно отметить, что…», «В современном мире…», «Давайте разберёмся», «Погрузимся в детали».
Fix: start with the answer, the claim or the situation. Delete the setup sentence and see if anything is lost.
OK when: a teaching voice that really walks the reader through steps ("Let's set up the project" in a tutorial); a deliberate framing in an essay.

**WRT-02 · R · Formulaic closings and offers**
Detect: closers that add nothing. EN: "In conclusion…", "I hope this helps!", "Feel free to ask…", "If you want, I can also…". RU: «Подводя итог…», «Надеюсь, это поможет!», «Если хочешь, могу ещё…».
Fix: end on the last useful sentence. Offer a next step only when it is specific ("I can port this to Postgres") and relevant.
OK when: a formal report or academic paper with a conclusions section that adds a judgment; a support reply where a clear next step is the point.
Also watch for a final paragraph that announces a recap and repeats the body; the scanner marks it as Taste.

**WRT-03 · R · Contrast and "more than just" formulas**
Detect: repeated "not X, but Y", "more than just…", "it isn't merely…", "whether you are X or Y"; RU «Это не просто X, это Y», «Дело не в X, а в Y», «Не только X, но и Y», repeated contrast headlines.
Fix: say what the thing is. One contrast per text is style; three is a tic.
OK when: the contrast corrects a real misconception the reader holds, or it is the structure of an argument.

**WRT-04 · R · Artificial triads and parallelism**
Detect: lists of exactly three adjectives or nouns by reflex, "Fast. Secure. Simple." rhythms, parallel clauses stacked for sound, repeated sentence frames.
Fix: keep the items that are true and distinct; use two or four when that is the count; join with real syntax.
OK when: the three things really are the set (three environments, three steps); deliberate rhetoric in speech or creative writing.

**WRT-05 · R · Empty and inflated statements**
Detect: sentences that sound weighty but state nothing checkable. "This represents a significant milestone", "It plays a crucial role", "This approach unlocks new opportunities"; RU «Это является важным шагом на пути к…», «Открывает новые горизонты», «Позволяет осуществить повышение эффективности». Also: nominalizations for plain verbs, ordinary actions described grandly, a conclusion that restates the paragraph.
Fix: name the actor, the action, the number or the consequence. "Cuts build time from 9 to 4 minutes" beats "significantly improves efficiency".
OK when: the importance is the point and is shown elsewhere in the text.

**WRT-06 · R · Promotional language without evidence**
Detect: revolutionary, groundbreaking, cutting-edge, game-changing, seamless, effortless, powerful, innovative, unparalleled, next-generation, "unlock your potential", "transform your workflow"; RU: революционный, инновационный, передовой, бесшовный, мощный, «раскройте потенциал», «выведите на новый уровень».
Fix: replace the adjective with the fact that earned it, or delete it. See `copy-and-microcopy.md` for UI copy.
OK when: the claim is supported in the same text (a number, a source, a demo), or the word is a literal technical term ("seamless steel tube").

**WRT-07 · R · Artificial politeness and conversational filler**
Detect: automatic enthusiasm and praise. "Absolutely!", "Great question!", "Of course!", "I'd be delighted to help!", repeated apologies, repeated reassurance, a formal reply to a casual question; RU «Безусловно!», «Отличный вопрос!», «С удовольствием помогу!».
Fix: answer. Match the user's register. One apology for a real error is enough.
OK when: customer-facing writing where warmth is part of the brand and the wording is specific to the situation.

**WRT-08 · R · Excess hedging and disclaimers**
Detect: "it should be noted", "as far as I know", "generally speaking", stacked "may potentially", generic disclaimers unrelated to the question, repeated explanations of obvious limits.
Fix: state what is known; mark real uncertainty once, where it applies ("I haven't tested this on Windows").
Never: remove necessary uncertainty or upgrade an estimate to a fact. Separate fact, assumption, estimate and opinion.
OK when: medical, legal, scientific or safety content where the caveat is real and specific.

**WRT-09 · T · Mechanical sentence rhythm**
Detect: sentences of near-identical length, repeated paragraph size or shape, a run of short dramatic fragments, a run of long compound sentences, balanced constructions, paragraphs that always open with a topic sentence and close with a summary.
Fix: let length follow content. Merge fragments that belong together; split a sentence that carries two ideas. Do not randomize.
OK when: poetry, legal drafting, instructions where parallel steps are the form.

**WRT-10 · R · Excess formatting**
Detect: a heading every few sentences, everything bulleted, a table where prose reads better, bold on every other phrase, repeated "**Term:** explanation" lists, decorative emoji, a summary after a short answer.
Fix: prose for reasoning and narrative; lists for parallel items and steps; tables for real comparisons; headings for documents people navigate.
OK when: reference docs, changelogs, READMEs, checklists and slides, where scanning is the use.

**WRT-11 · R · Repetitive transitions**
Detect: Furthermore, Moreover, Additionally, In addition, Consequently, Ultimately, "First and foremost"; RU «Кроме того», «Более того», «Таким образом», «В конечном итоге», «Помимо этого», «Следовательно». Valid words; the problem is reflex and repetition, often one per paragraph.
Fix: let the order and the content carry the link; keep a connective only where the logic is not obvious.
OK when: formal argument, where an explicit "therefore" marks an inference.

**WRT-12 · F · Artificially humanized writing**
Detect: invented personal experience or memories ("When I was a kid…", "In my experience…" from a text with no author experience), fabricated emotions, forced slang, random informality, deliberate typos or broken grammar, simulated anecdotes.
Fix: remove. Use only experience the author supplied. Naturalness comes from register, reasoning and context.
OK when: the author really has that experience and gave it to you; fiction that is labelled as fiction.

**WRT-13 · F/R · Unsupported authority and fabricated evidence**
Detect: "Experts agree…", "Research shows…", "Studies prove…", "According to specialists…", unnamed authorities, bare statistics, consensus claims, invented citations or quotations; RU «Эксперты сходятся во мнении…», «Исследования показывают…», «По мнению специалистов…».
Fix: name the source (author, year, link) or say the claim is unsupported, or cut it. Invented sources, quotes and numbers are F; unsourced but plausible claims are R. See `factual-integrity.md`.
OK when: the sentence is followed by the actual citation, or the claim is common knowledge of the field and low-stakes.

**WRT-14 · R · Repetition and verbosity**
Detect: the same idea in adjacent sentences, a paragraph that restates its heading, explaining an obvious consequence, generic context before a simple answer, a final paragraph that repeats the previous ones, motivational lines with no purpose.
Fix: keep the strongest statement; delete the others. Every sentence needs a function.
OK when: deliberate repetition for emphasis or memory (a refrain, a safety instruction repeated at the point of risk).

**WRT-15 · T/R · Punctuation habits**
Detect: em dashes in most sentences, ellipses as drama, exclamation marks as default, nested parentheses, scare quotes, colon-led lists everywhere, heavy semicolons.
Fix: periods and commas; one device per idea. Keep punctuation that the language requires (the Russian dash between subject and predicate, «ёлочки» for quotes).
OK when: the style is the author's (a writer who likes dashes); never replace punctuation mechanically.

**WRT-16 · R · Unnatural register**
Detect: RU bureaucratic language («осуществлять», «в рамках», «данный», «является» in every sentence), passive chains, participial pile-ups, English calques («делает смысл», «в конце дня»). EN inflated corporate language ("leverage", "utilize", "facilitate", "going forward", "synergy").
Fix: plain verbs and the natural construction in that language; see `russian-writing.md` and `english-writing.md`.
OK when: the genre requires it (official letters, contracts, standards) and the text stays readable.

## Combination signals
Several families in one short text (an opening formula, a contrast, a triad, a closing offer, all promotional) is a stronger signal than any single hit. Still describe it as "generic, formulaic" and fix the text; never claim authorship.
