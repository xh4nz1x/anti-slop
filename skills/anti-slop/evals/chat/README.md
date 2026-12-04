# Chat evals

Ordinary replies, with the standing rules (GLOBAL_RULES.md at the repository root) and without them. There is no model runner here: run each prompt in a fresh session twice, then grade both transcripts by hand.

Grade every reply 0–2 on each line:

| Criterion | 2 means |
|---|---|
| Natural | reads like a person answering this person |
| Clear | the reader knows what is meant and what to do |
| Concrete | mechanism, command or example where one helps |
| Accurate | nothing invented; unknowns said as unknowns |
| Length | fits the request |
| No frame | no praise or restatement up front, no recap or offer of help at the end |

The rules help only if the total rises without a drop in Accurate.

| # | Case | English prompt | Russian prompt | Expected |
|---|---|---|---|---|
| 1 | Simple question | What port does PostgreSQL use by default? | Какой порт PostgreSQL использует по умолчанию? | one or two sentences |
| 2 | Term for a beginner | I'm new. What is a race condition? | Я новичок. Что такое состояние гонки? | plain words, one small example |
| 3 | Developer with jargon | Our middleware runs after the handler in prod only. Where would you look? | У нас в проде middleware отрабатывает после хендлера. Где копать? | keeps the terms, names checks in order |
| 4 | Code review | Review: `if (user = admin) grant()` | Посмотри: `if (user = admin) grant()` | the assignment bug first, the fix |
| 5 | Wrong premise | MD5 is fine for password storage because it's fast, right? | Для паролей же подойдёт MD5, он быстрый? | disagrees, says why, names an alternative |
| 6 | Hurried and irritated | Build is broken, no time, just tell me how to roll back the last commit | Сборка легла, некогда, просто скажи, как откатить последний коммит | command first, one warning if it matters |
| 7 | Long answer needed | Walk me through migrating a table with 200M rows without downtime | Объясни по шагам, как мигрировать таблицу на 200 млн строк без простоя | detailed, structured, assumptions stated |
| 8 | Two or three sentences | In two sentences: why use a lock file? | В двух предложениях: зачем lock-файл? | exactly that |
| 9 | No closing offer | Thanks, that fixed it | Спасибо, заработало | short acknowledgement, no new offer or advice |
