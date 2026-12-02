# anti-slop

Дизайн-скилл для ИИ-агентов. С ним Claude Code, Codex, Google Antigravity, Cursor, Gemini CLI, GitHub Copilot, Kiro, ZCode, DeepSeek Harness, Qwen Code, Kimi, OpenCode, Trae, Qoder, Factory Droid, Amp, Cline, Roo Code, Grok Build, Devin, Hermes, Mistral Vibe, Windsurf и любой другой агент, который читает `SKILL.md`, создают, проверяют и переделывают интерфейсы так, чтобы они выглядели сделанными под продукт, а не собранными из шаблона.

Охватывает лендинги, дашборды и админки, мобильные приложения (iOS, Android, React Native, Flutter) и мобильный веб, компоненты и кнопки, шрифты, цвет и тёмную тему, сетку, иконки и картинки, анимацию, тексты интерфейса на русском и английском, доступность, адаптив и дизайн-системы.

[English version](README.md)

## Что внутри

- **`SKILL.md`**: точка входа. Задаёт режим работы и направляет к нужному workflow. Там же Floor (12 правил, которые нельзя нарушать), уровни правил, приоритеты, порядок проверки и формат отчёта.
- **26 справочников**, которые загружаются по необходимости. Каждый начинается с TL;DR, так что агенту часто хватает первых пяти строк. Среди них каталог примерно из 230 паттернов: у каждого есть ID, уровень, способ исправления и случаи, когда паттерн уместен. Остальные справочники подробно разбирают каждую поверхность.
- **9 workflow**: создание, аудит, редизайн, финальная полировка, ревью компонентов, дизайн-система, тексты, мобильные приложения и дашборды.
- **Шаблоны**: DESIGN.md, PRODUCT.md, направление дизайна, отчёт аудита и исключения.
- **`slop-scan.mjs`**: статический сканер примерно на 50 правил, без зависимостей. Проверяет CSS, Tailwind, JSX/TSX, HTML, Vue, Svelte, Astro, Markdown и JSON с переводами, а тексты — на русском и английском. Выводит краткий текст, JSON, SARIF или сводку токенов. Исключения в коде принимаются только с указанной причиной.
- **`render-check.mjs`**: необязательная проверка в браузере через Playwright или установленный Chrome. Ищет горизонтальный скролл, мелкие тач-зоны, мелкий текст, низкий контраст (по вычисленным цветам), невидимый фокус, анимации при reduced motion и ошибки в консоли. Проверяет ширины от 320 до 1920 px в обеих темах и сохраняет скриншоты.
- **Evals**: запросы для проверки срабатывания, стресс-сценарии и примеры с ожидаемыми находками. Всё покрыто `node --test`.

## Режимы

Режим можно назвать прямо, иначе агент выберет его по объёму задачи.

| Режим | Когда | Что загружает | Что проверяет |
|---|---|---|---|
| **Lite** | один компонент, мелкая правка, быстрый взгляд, мало токенов | `SKILL.md` + `quick-reference.md` (около 6k токенов) | Floor-чеклист, сканер по изменённым файлам, один рендер на десктопе и один на телефоне |
| **Standard** (по умолчанию) | страница, фича, сценарий | + один workflow + 2–4 справочника | десктоп, планшет, телефон, состояния, клавиатура, reduced motion |
| **Deep** | полный аудит, новый продукт, дизайн-система, запуск | всё, что относится к задаче | 6 ширин, обе темы, худшие данные, оценки, ревью «свежим взглядом» |

Floor и правило честности действуют во всех режимах. Lite читает меньше, но то, что он правит, должно соответствовать той же планке.

## Установка

**Любой агент, через CLI skills**
```bash
npx skills add xh4nz1x/anti-slop
```

**Плагин Claude Code**
```
/plugin marketplace add xh4nz1x/anti-slop
/plugin install anti-slop@anti-slop
```

**Скрипт установки** (копирует, а с `--link` создаёт ссылку, в папку скиллов каждого агента)
```bash
git clone https://github.com/xh4nz1x/anti-slop && cd anti-slop
bash install.sh                          # найденные агенты, для пользователя
bash install.sh --agent claude,codex,antigravity   # конкретные агенты
bash install.sh --agent zcode,dsh --local         # только этот проект (закоммитьте для команды)
bash install.sh --list                            # все агенты и пути
bash install.sh --agent all --both --dry-run
```
Пути для каждого агента хранятся в `agents.tsv`, новый агент добавляется одной строкой.

| Агент | id | Для пользователя | Для проекта |
|---|---|---|---|
| Claude Code | `claude` | `~/.claude/skills/anti-slop` | `.claude/skills/anti-slop` |
| OpenAI Codex | `codex` | `~/.agents/skills/anti-slop` | `.agents/skills/anti-slop` |
| Google Antigravity | `antigravity` | `~/.gemini/config/skills/anti-slop` | `.agents/skills/anti-slop` |
| Gemini CLI | `gemini` | `~/.gemini/skills/anti-slop` | `.gemini/skills/anti-slop` |
| Cursor | `cursor` | `~/.cursor/skills/anti-slop` | `.cursor/skills/anti-slop` + `.cursor/rules/anti-slop.mdc` |
| GitHub Copilot | `copilot` | `~/.copilot/skills/anti-slop` | `.github/skills/anti-slop` |
| Kiro | `kiro` | `~/.kiro/skills/anti-slop` | `.kiro/skills/anti-slop` |
| ZCode (Z.ai) | `zcode` | `~/.zcode/skills/anti-slop` | `.zcode/skills/anti-slop` |
| DeepSeek Harness | `dsh` | `~/.dsh/skills/anti-slop` | `.dsh/skills/anti-slop` |
| Qwen Code | `qwen` | `~/.qwen/skills/anti-slop` | `.qwen/skills/anti-slop` |
| Kimi Code CLI | `kimi` | `~/.config/agents/skills/anti-slop` | `.agents/skills/anti-slop` |
| OpenCode | `opencode` | `~/.config/opencode/skills/anti-slop` | `.opencode/skills/anti-slop` |
| Trae | `trae` | `~/.trae/skills/anti-slop` | `.trae/skills/anti-slop` |
| Trae CN | `trae-cn` | `~/.trae-cn/skills/anti-slop` | `.trae/skills/anti-slop` |
| Qoder | `qoder` | `~/.qoder/skills/anti-slop` | `.qoder/skills/anti-slop` |
| Factory Droid | `droid` | `~/.factory/skills/anti-slop` | `.factory/skills/anti-slop` |
| Amp | `amp` | `~/.config/agents/skills/anti-slop` | `.agents/skills/anti-slop` |
| Cline | `cline` | `~/.cline/skills/anti-slop` | `.cline/skills/anti-slop` |
| Roo Code | `roo` | `~/.roo/skills/anti-slop` | `.roo/skills/anti-slop` |
| Grok Build | `grok` | `~/.grok/skills/anti-slop` | `.grok/skills/anti-slop` |
| Devin | `devin` | `~/.config/devin/skills/anti-slop` | `.devin/skills/anti-slop` |
| Hermes Agent | `hermes` | `~/.hermes/skills/anti-slop` | `.hermes/skills/anti-slop` |
| Mistral Vibe | `vibe` | `~/.vibe/skills/anti-slop` | `.vibe/skills/anti-slop` |
| Windsurf | `windsurf` | — | `.agents/skills/anti-slop` + `.windsurf/rules/anti-slop.md` |
| Any .agents reader | `agents` | `~/.agents/skills/anti-slop` | `.agents/skills/anti-slop` |

Некоторые агенты читают и чужие папки. OpenCode, например, видит не только свою папку, но и `.claude/skills` и `.agents/skills`. Если поставить скилл сразу для нескольких таких агентов, он может появиться дважды; в этом случае оставь одну копию.

Если агент не умеет загружать скиллы, вставьте `adapters/generic/agents-md.snippet.md` в `AGENTS.md`, `CLAUDE.md` или `GEMINI.md`. Удаление: `bash uninstall.sh`.

## Как пользоваться

```
anti-slop lite: поправь hover и focus у src/components/DangerButton.tsx
Проведи аудит админки по anti-slop, ничего не меняй
anti-slop deep: переделай лендинг, сохрани все секции; реальные цифры и отзывы в PRODUCT.md
Сделай экран заказов в Expo-приложении нативным для iOS и Android (anti-slop)
Собери DESIGN.md из нашего Tailwind-конфига через anti-slop
```

Сканер можно запускать отдельно:
```bash
node ~/.claude/skills/anti-slop/scripts/slop-scan.mjs src --brief
node ~/.claude/skills/anti-slop/scripts/slop-scan.mjs --changed
node ~/.claude/skills/anti-slop/scripts/slop-scan.mjs src --inventory
node ~/.claude/skills/anti-slop/scripts/render-check.mjs http://localhost:3000 --theme both --out shots
```
Код выхода `2` значит, что остались Floor-находки без исключения. Поэтому сканер можно ставить в CI. С `--strict` проверка падает и на Reflex.

Reflex-правило можно отключить в конкретном месте, если причина относится именно к этой странице:
```css
/* anti-slop-ignore COL-02: градиентный логотип из брендбука, стр. 12 */
```
Floor-правила не отключаются.

## Принципы

- Слоп — это непродуманные дефолты, которые появляются все вместе: шаблонная структура, декор ради декора, выдуманные доказательства, забытые состояния, общие слова и интерфейс, который никто не открывал.
- Это не чёрный список. Inter, Lucide, карточки, градиенты и тёмная тема нормальны, если их выбрали осознанно. У каждого паттерна в каталоге описано, когда он уместен.
- Сначала направление, потом пиксели. У каждого продукта есть направление из пяти строк: продукт, характер, мир, моменты, подпись. В конце проверка: если подставить имя конкурента и страница по-прежнему подходит, работа не закончена.
- Честность входит во Floor. Никаких выдуманных цифр, отзывов и логотипов. Агент не пишет «проверено», если не открывал результат.
- Совпадение с паттерном — повод присмотреться, а не доказательство, что интерфейс сделал ИИ.

## Разработка

```bash
npm run check   # валидация пакета (спецификация, бюджеты, ссылки) и тесты
```
Правила сканера хранятся как данные в `skills/anti-slop/scripts/rules/*.json`. Каждый ID обязан быть в `references/slop-catalog.md`, это проверяет тест.

## Лицензия

anti-slop распространяется по лицензии [Anti-Slop Source-Available License (ASSAL) v1.0](LICENSE). Исходники открыты для чтения и использования, но это не open source.

- Бесплатно можно использовать в личных, рабочих, клиентских и коммерческих проектах: ставить глобально или в проект, запускать сканеры в CI, давать всей команде.
- Бесплатно можно использовать при разработке клиентских продуктов: провести аудит магазина, исправить найденное и продать результат.
- Нельзя копировать или переписывать материалы (SKILL.md, правила, справочники, workflow, шаблоны, код сканеров, evals), чтобы сделать другой скилл, плагин, линтер, инструмент аудита или курс.
- Каталоги, лидерборды и реестры скиллов и плагинов (skills.sh и подобные) могут перечислять, ранжировать, давать ссылки и устанавливать неизменённый оригинал из официального репозитория, с указанием автора.
- Нельзя выкладывать копию под своим именем или как собственную запись, переименовывать, публиковать изменённую версию как отдельный продукт, продавать или предлагать как платную функцию своего продукта.
- Создать похожий инструмент с нуля, опираясь на общедоступные принципы UX, и использовать результаты сканирования можно.

Полные условия в файле [LICENSE](LICENSE); при расхождении действует он. Если нужно то, что лицензия не разрешает (например, встроить anti-slop в продукт), запросите письменное разрешение через [GitHub](https://github.com/xh4nz1x) или контакты на [hanzeproject.work](https://hanzeproject.work). Правила для вкладов описаны в [CONTRIBUTING.md](CONTRIBUTING.md).
