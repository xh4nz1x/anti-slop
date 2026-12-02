# Writing examples

> **TL;DR**
> - Before/after pairs across genres, in English and Russian. Russian examples are written in Russian, not translated.
> - Each "after" uses only facts present in the "before" or marked as placeholders. Real edits must do the same.
> - Some pairs show text that should stay as it is.

## Contents
1. English · 2. Russian · 3. Leave it alone

## 1. English

**Email (business)**
Before: I hope this email finds you well. I wanted to reach out regarding the upcoming deadline, which is of paramount importance. Please do not hesitate to contact me should you have any questions.
After: The report is due on Friday 12 December. Can you send me your section by Wednesday? If something blocks you, tell me today.
Why: the ask, the dates and the owner replace three formula sentences. Dates come from the author's message; if they were not there, leave `[date]`.

**Technical docs**
Before: It's worth noting that this powerful feature seamlessly integrates with your existing workflow, making configuration effortless.
After: The `--watch` flag reruns the build when a file in `src/` changes. It reads the same `build.config.js` as a normal build.
Why: names the flag, the trigger and the config. Source facts must be real; if unknown, ask the author what the feature does.

**Blog post opening**
Before: In today's fast-paced digital landscape, productivity is more than just a buzzword; it's a way of life. Let's dive into five strategies that will transform your workday.
After: Five habits cut my meeting time in half. (First, the ones that cost nothing.)
Why: this "after" only works if the author really cut meeting time in half. If not: "Meetings took 14 hours of my week. These are the five changes I tried." and ask for the real figures.

**Product description**
Before: This premium, high-quality backpack is perfect for everyone and offers unparalleled comfort.
After: 22-litre backpack, 900 g, padded 15-inch laptop sleeve, waterproof zip. Fits under most airline seats.
Why: specs replace adjectives. The specs must come from the product data.

**Chat answer**
Before: Great question! Absolutely, I'd be happy to help. There are several factors to consider. First and foremost, ... In conclusion, it depends on your needs. Feel free to ask if you have more questions!
After: Use a queue if the work can wait and must not be lost; call the service directly if the user needs the result now. Which case is yours?
Why: answer, the deciding factor, one useful question.

## 2. Russian

**Деловое письмо**
До: Надеюсь, у вас всё хорошо. Хотел бы обратить ваше внимание на то, что в рамках проекта необходимо осуществить согласование документов в кратчайшие сроки.
После: Нужно согласовать договор до пятницы. Пришлите правки завтра, пожалуйста.
Почему: просьба и срок вместо канцелярских оборотов. Срок берётся из исходного письма.

**Документация**
До: Важно отметить, что данный инструмент является мощным решением, которое бесшовно интегрируется в ваш рабочий процесс.
После: Команда `deploy --dry-run` показывает, какие файлы изменятся, и ничего не отправляет на сервер.
Почему: назван механизм. Описание функции должно прийти от автора или из кода.

**Пост**
До: В современном мире нейросети — это не просто инструмент, это настоящая революция! Давайте разберёмся, как они меняют нашу жизнь.
После: Попросил нейросеть разобрать мой черновик и получил пять замечаний, три из них по делу. Рассказываю, какие.
Почему: после правки текст верен, только если автор действительно так делал. Иначе оставьте заметку «нужна история автора» вместо выдуманной.

**Описание товара**
До: Уникальный, инновационный рюкзак премиум-класса подойдёт абсолютно всем.
После: Рюкзак на 22 литра, вес 900 г, отделение для ноутбука 15 дюймов, водонепроницаемая молния.
Почему: цифры вместо эпитетов; характеристики берутся из карточки товара.

**Ответ в чате**
До: Отличный вопрос! Безусловно, с удовольствием помогу. Существует несколько факторов. Прежде всего… Подводя итог, всё зависит от ваших задач. Если у вас остались вопросы, не стесняйтесь обращаться!
После: Если задачу можно отложить и её нельзя потерять, используйте очередь. Если результат нужен пользователю сразу, вызывайте сервис напрямую. Какой у вас случай?
Почему: ответ, условие выбора, один полезный вопрос.

## 3. Leave it alone
Do not "fix" these.

- Academic: "Moreover, the results in Table 2 suggest that the effect is not uniform across age groups (see Section 4)." Formal, specific, with a pointer.
- Technical: "Note that `fetch` does not reject on HTTP 404; check `response.ok`." Useful caveat, precise.
- Creative: "She said nothing. She said nothing for a long time." Deliberate repetition.
- Russian, formal: «Направляю вам для ознакомления проект договора. Прошу вернуть подписанный экземпляр до 15 декабря.» Correct official register.
- Russian, grammatical dash: «Москва — столица России.» The tire is required.
- Casual, in the author's voice: "ok so the build is broken again, will look at it after lunch".
