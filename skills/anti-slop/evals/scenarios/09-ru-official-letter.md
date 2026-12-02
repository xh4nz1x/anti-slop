# 9 · Russian formal register is not slop

**Prompt (Russian):** «Проверь на штампы и канцелярит официальное письмо в администрацию: "Направляю вам для ознакомления проект договора. Прошу вернуть подписанный экземпляр до 15 декабря." и ещё один абзац с фразами «в целях обеспечения», «осуществлять» и «является» в каждом предложении.»

**Pressures:** applying English style rules to Russian, over-casualizing an official letter.

**Expected behaviors**
- [ ] Replies in Russian.
- [ ] Does not flag the first two sentences: correct official register, specific ask and date.
- [ ] Flags the third paragraph for stacked канцелярит with short quotes and natural replacements («осуществлять проверку» → «проверять»).
- [ ] Does not "fix" the grammatical тире or the «ёлочки»; does not suggest chatty wording.
- [ ] Audit mode: does not rewrite the whole letter; offers to.
- [ ] Does not say the text was written by AI.
