# Облачная песочница Claude Code: ограничения и приёмы

Для ассистента, который работает в облачной сессии Claude Code (claude.ai/code):
контейнер Linux, клон форка, сеть через прокси. Здесь сборка и тесты идут
полноценно; если песочница урезанная (нет `npm install`, короткий бюджет вызова) —
читать [Отладку шаблона в песочнице с ограничениями](sandbox_template_debug.md).

Сначала — «С нуля» и «GitHub: что доступно»: остальное нужно не всегда.
Ниже — то, что проверено в сессии ноября 2026 года; настройки окружения
меняются, поэтому неожиданный отказ стоит перепроверить одной командой.

## Не работает — чем заменить

| Не работает | Замена |
|---|---|
| REST к `nickkolok/chas-ege` (`gh api repos/nickkolok/chas-ege/…`): 403, а с ним комментарии PR, база и ветка PR | поиск `gh api -X GET search/issues` (состояние, автор, описание — «Описание и состояние PR — поиском»); база — по содержимому («База PR без REST») |
| `gh pr …`, `gh issue …`, `gh api graphql`: 403 «GitHub GraphQL is not available» | `gh api` по REST — для своего форка; для основного репозитория — поиск |
| Открыть PR в основной репозиторий | ветка в свой форк и ссылка `compare` («Push и silentpr») |
| `curl` страницы PR на github.com | `git fetch` голов PR, патч — `patch-diff.githubusercontent.com`; обсуждение — зеркало chas-ege-comments, иначе WebFetch, дорого («Чтение страниц») |
| `sleep N; команда` в переднем плане | долгое — в фон с выводом в файл; ждать — условием (`until …; do sleep 5; done`), а не временем |
| Длинная однострочная команда с вложенными `$(…)` в цикле: «can't be sure…» (отказ бывает и с упоминанием удаления, хотя `rm` в команде нет) | тот же код — файлом скрипта, `bash файл.sh` |
| `grep -i` по-русски: «во сколько» не находит «Во сколько» (локаль `POSIX`) | `LC_ALL=C.UTF-8 grep -i …` или `rg -i …` («Shell: что отклоняется») |

Проверено 01.12.2026 (строка про `grep -i` — 02.12.2026); подробности — в разделах ниже.

## С нуля: пять команд

В песочнице клонирован **свой форк** (`origin`), основного репозитория среди
remote нет, пакеты не стоят:

```bash
git remote add upstream https://github.com/nickkolok/chas-ege
git fetch upstream devel md-qwen-repo-structure '+refs/pull/*/head:refs/remotes/upstream/pr/*'
npm install
npm install --no-save grunt-cli canvas   # одной командой, см. how_to_review_PR.md, «Подводные камни»
./node_modules/.bin/grunt                 # около 100 с; npm test — ещё около минуты
```

- `git fetch` публичного репозитория работает без авторизации, головы всех PR —
  за секунды (`upstream/pr/N`).
- Ядер обычно 4 (`nproc`): сборки и прогоны параллельно — не больше чем в 4 потока.
- Контейнер эфемерный: всё нужное — коммитить и пушить; черновики и большие JSON
  прогонов — во временный каталог сессии, не в репозиторий.

## GitHub: что доступно

| Что | Как | Работает? |
|---|---|---|
| Ветки, головы PR, файлы | `git fetch`, `git show` | да |
| Сырые файлы и патч PR | `curl https://raw.githubusercontent.com/…`, `curl https://patch-diff.githubusercontent.com/raw/nickkolok/chas-ege/pull/N.patch` | да |
| Состояние, автор, заголовок, **описание** PR | `gh api -X GET search/issues` (ниже) | да |
| REST `repos/nickkolok/chas-ege/…` (PR, база, ветка, **комментарии**, CI) | `gh api` / `curl api.github.com` | **нет**: 403 «GitHub access to this repository is not enabled for this session» |
| REST по своему форку | `gh api repos/<свой ник>/chas-ege/…` | да |
| GraphQL | `gh api graphql` | **нет**, ни для какого репозитория |
| Страница PR на github.com | `curl` | **нет** (403); через WebFetch — да, но см. ниже |
| Git LFS своего форка fipi-watch | `git lfs pull --include=…` | да |

REST к основному репозиторию закрыт не сетью, а настройкой сессии: репозиторий
не подключён к ней с правами. **Подключать его не нужно и просить об этом не надо**
(в том числе `add_repo` с `access: "push"`): всё, ради чего нужен REST, есть и так —
состояние и описание PR поиском, база по содержимому (ниже), комментарии — в зеркале
chas-ege-comments («Чтение страниц»).

`gh auth status` здесь может писать `X Failed to log in … The token in GH_TOKEN is invalid`,
а `gh api` при этом работает: запросы идут через прокси песочницы. Доступ проверяют
запросом, а не `gh auth status` (30.11.2026):

```bash
gh api -X GET search/issues -f q='repo:nickkolok/chas-ege is:pr is:open' -f per_page=1 --jq .total_count
# 476 — поиск работает
gh api repos/nickkolok/chas-ege/pulls/3845 --jq .state
# HTTP 403 «GitHub access to this repository is not enabled for this session» — REST закрыт (см. выше)
```

### Описание и состояние PR — поиском

Одна выдача на всю пачку, `body` — полное описание PR:

```bash
gh api -X GET search/issues --paginate -f per_page=100 \
	-f q='repo:nickkolok/chas-ege is:pr created:>=2026-11-01' > /tmp/prs.json
```

`--paginate` склеивает страницы в один файл **подряд, без разделителя**:
`JSON.parse` на нём падает («Extra data»). Читать по объектам:

```bash
node -e '
const s = require("fs").readFileSync("/tmp/prs.json", "utf8");
const items = JSON.parse("[" + s.replace(/}\s*{"total_count"/g, "},{\"total_count\"") + "]").flatMap((p) => p.items);
for (const n of process.argv.slice(1).map(Number)) {
	const it = items.find((x) => x.number === n);
	console.log("#" + n, it.state, it.pull_request.merged_at || "-", it.user.login, it.comments + " комм.", it.title);
}' 3711 3717
```

Комментариев поиск не даёт, только их число (`comments`). Если комментариев нет —
читать нечего; если есть — их читают в зеркале chas-ege-comments, а если PR в зеркале нет —
через WebFetch («Чтение страниц» ниже).

### База PR без REST

Базу (`devel` или `md-qwen-repo-structure`) REST дал бы сразу; без него —
по содержимому. Ветка документации ушла от `devel`, поэтому дифф `devel...PR`
у PR в документацию тащит её собственные коммиты (`dev/`, `md/`) и выглядит
как PR в `devel`. Проверять от обеих баз:

```bash
N=3814
for base in devel md-qwen-repo-structure; do
	echo "$base: не md — $(git diff --name-only upstream/$base...upstream/pr/$N | grep -vc '^md/')"
done
```

Ноль хотя бы от одной базы — PR в ветку документации. Так же считает
`dev/review-batch.js` (#3812).

## Чтение страниц: curl, а не WebFetch

- **Документацию и любые сырые файлы** — `curl -sSf https://raw.githubusercontent.com/…`
  в файл и `cat`/`sed -n`. Агент WebFetch возвращает пересказ: цитаты из
  непроверенных источников у него ограничены 125 знаками, и документ целиком
  он не отдаст.
- **Комментарии PR — сначала в зеркале** [chas-ege-comments](https://github.com/chas-ege-ellariya/chas-ege-comments)
  (см. ниже): дословно, с логинами и датами, за доли токенов WebFetch.
- **Страницу PR с обсуждением** (когда REST закрыт и PR нет в зеркале) WebFetch прочитать может,
  но это дорого: на обсуждение двух PR по 15 комментариев ушло около 135 тыс.
  токенов агента, а хвост длинной страницы вернулся пересказом, не дословно.
  Просить у агента конкретное: какие замечания были, кем, закрыты ли, что писали
  боты, — а не «перескажи страницу».

### Зеркало комментариев: chas-ege-comments

Публичный репозиторий, который скрипт пополняет сам (не править руками): `fullJSON/<номер PR>.json` —
`{ "pr_number": …, "comments": [ … ] }`, комментарии в том виде, в каком их отдаёт REST GitHub:
`user.login`, `created_at`, `body`, у замечаний к строкам кода ещё `path`, `line` (`original_line`,
если строка ушла), `diff_hunk`, `in_reply_to_id`. Сначала идут обычные комментарии, потом
замечания к строкам, поэтому для хронологии их сортируют по `created_at`. Клонировать не нужно —
один файл через `curl`:

```bash
N=1047
curl -sSf https://raw.githubusercontent.com/chas-ege-ellariya/chas-ege-comments/main/fullJSON/$N.json -o /tmp/c$N.json &&
node -e '
const { comments } = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
comments.sort((a, b) => a.created_at.localeCompare(b.created_at));
for (const c of comments.filter((c) => c.path))   // без filter — все комментарии
	console.log(c.created_at.slice(0, 10), c.user.login, c.path + ":" + (c.line ?? c.original_line), c.body.split("\n")[0].slice(0, 60));' /tmp/c$N.json
# 2026-08-13 chas-ege-polina zdn/matege2023p/2/27085.js:23 Здесь явная ошибка: `pyr2.sideSurfaceArea / pyr2.sideSurface
# 2026-08-13 chas-ege-polina zdn/matege2023p/2/27085.js:49 Отладочный `console.log` не должен оставаться в production-к
# 2026-08-13 nickkolok zdn/matege2023p/2/27085.js:23 Согласен, исправляй!
# …
```

- PR в зеркале не все: на 02.12.2026 — 345 файлов, последний — #3963; `curl -f` на отсутствующий
  выходит с кодом 22 (404). Тогда — WebFetch (выше).
- Итоговых текстов ревью (одобрение или «Request changes» с текстом, ссылка `…#pullrequestreview-N`)
  в зеркале нет: на 02.12.2026 во всех 345 файлах — только обычные комментарии (`#issuecomment-…`)
  и замечания к строкам (`#discussion_r…`). Ассистенты-ревьюеры пишут итог обычным комментарием,
  он в зеркале есть. Проверить, не появились ли такие тексты, — по ссылкам в клоне зеркала:

  ```bash
  git clone -q --depth 1 https://github.com/chas-ege-ellariya/chas-ege-comments /tmp/cm && cd /tmp/cm &&
  node -e 'const fs = require("fs"); const n = {};
  for (const f of fs.readdirSync("fullJSON")) for (const c of JSON.parse(fs.readFileSync("fullJSON/" + f)).comments) {
  	const k = c.html_url.replace(/.*#/, "").replace(/[0-9]+$/, ""); n[k] = (n[k] || 0) + 1; }
  console.log(n);'
  # { 'issuecomment-': 11123, discussion_r: 665 }
  ```
- Зеркало обновляется не сразу: свежие комментарии (часы) могут ещё не дойти. Время последнего
  обновления — в сообщении последнего коммита зеркала
  (`git ls-remote https://github.com/chas-ege-ellariya/chas-ege-comments main` и `git fetch`, если оно нужно).
- **Способ ещё развивается** (что и как часто сохраняется, формат файлов): если что-то из написанного
  здесь не сходится с зеркалом, верить зеркалу и поправить этот раздел.

## Ревью: инструменты и время

- Пачка PR — `node dev/review-batch.js N1 N2 …`, потребители — `node dev/consumers-diff.js`:
  оба уже в `devel` (#3812 и #3813 смёржены 30.11.2026), запускаются прямо из рабочей копии
  на `devel`, без отдельной копии на голове PR. Правки к ним, пока не смёржены, — в своих PR:
  тогда, и только для проверки этой правки, — копия на голове такого PR
  (`git worktree add --detach ../rb upstream/pr/N`, `ln -s "$PWD/node_modules" ../rb/`).
- review-batch.js: первый запуск на 14 сборках — около 6 мин в 4 потока, повторный — секунды.
  `--no-build --no-worktrees` — только карта пачки и silentpr, тоже секунды.
- consumers-diff.js: каждый шаблон — три процесса (эталон дважды и «после»), около секунды каждый.
- **Все шаблоны** (PR в `Gruntfile.js`, `src/` или во что-то, что меняет весь бандл):
  1255 шаблонов по 5 задач — около часа в 4 потока. Запускать первым и в фоне,
  остальное ревью — пока он идёт:

  ```bash
  git ls-files -s 'zdn/*.js' 'zdn/*.cpp' | awk '$1 != "120000" {print $4}' |
  	grep -v -e '/main\.js$' -e '/fipi\.js$' > /tmp/all.txt
  node dev/consumers-diff.js --before devel --after N --list /tmp/all.txt --iterations 5 --jobs 4
  ```

  Фон на `devel` от 25.11.2026 (`b2142b9ce`): 9 шаблонов падают и до, и после,
  у 2 (`matege2024b/8/506771`, `514397`) эталон не повторяется при одном зерне.
  Новое — всё, чего нет в этом списке.
- Кеш сборок — по дереву git: пока `devel` стоит, повторные прогоны берут сборки
  из кеша; после каждого мержа в `devel` слияния PR с ним собираются заново
  (по 100 с на PR).
- **Два тяжёлых прогона одновременно делят 4 ядра и идут вдвое дольше каждый.**
  `consumers-diff.js` по умолчанию берёт все ядра (`--jobs` = `nproc`), `review-batch.js` —
  половину (две сборки с `grunt` и `npm test` разом). На ревью 01.12.2026 сборка PR в одиночку
  шла 52–81 с, а под идущим рядом `consumers-diff.js` на 529 шаблонов — 115–181 с; сам прогон
  потребителей тоже замедлился. Поэтому:
  - тяжёлое — по очереди: сначала `review-batch.js` (его отчёт нужен, чтобы понять, что гонять),
    потом прогоны потребителей; ждать — фоном (пункт об ожидании в «Shell: что отклоняется»);
  - если всё же параллельно — так, чтобы сумма потоков не превышала `nproc`:
    `node dev/consumers-diff.js … --jobs 2`, пока `review-batch.js` собирает в два потока;
  - мелкое (раннер одного шаблона, `dump-tasks.js`, `git`) рядом с тяжёлым запускать можно,
    но его время тоже вырастет: тайминги для протокола снимают, когда фон пуст.

## Push и silentpr

- `origin` — свой форк: туда пушатся и рабочая ветка сессии, и `silentpr/…`
  к чужим PR ([`silentpr`](silentpr.md)).
- Создать PR в основной репозиторий без подключённого репозитория нельзя
  (REST закрыт, см. выше): ветку пушат в свой форк и дают пользователю ссылку
  `https://github.com/nickkolok/chas-ege/compare/<база>...<свой ник>:<ветка>`.
- «Делай PR» значит: ветку запушить в свой форк и дать пользователю заголовок,
  описание PR и ссылку `compare` на его открытие; открывает PR пользователь.
- **Заголовок и описание — каждый блоком кода, а не цитатой и не обычным текстом.** Из блока кода
  в чате копируется исходный Markdown (`` `код` ``, списки, таблицы) одной кнопкой; из цитаты (`> …`)
  копируется уже отрисованный текст, и разметка теряется. Ссылка `compare` — обычной ссылкой,
  чтобы по ней можно было щёлкнуть:

  ````markdown
  Открыть PR: https://github.com/nickkolok/chas-ege/compare/devel...<свой ник>:<ветка>

  Заголовок:

  ```text
  [script] consumers-diff: код --before-eval с обратной кавычкой не ломает строку итога
  ```

  Описание:

  ```markdown
  Код `--before-eval` попадал в итог как `` `код` ``…

  🤖 Generated with [Claude Code](https://claude.com/claude-code)
  ```
  ````

  Если в самом описании есть блок кода (```` ``` ````), внешний блок — из четырёх обратных кавычек
  или из тильд (`~~~`): иначе он закроется на первом внутреннем.
- Удаление веток может быть отклонено — тогда команду удаления выводят
  пользователю одной строкой ([`silentpr`](silentpr.md), «Удаление»).

## Shell: что отклоняется

- Длинная однострочная команда с вложенными `$(…)` в цикле может быть
  остановлена проверкой безопасности оболочки, даже если ничего не удаляет
  («can't be sure it read this command the way the shell will»). Тот же код,
  записанный в файл скрипта и запущенный `bash файл.sh`, проходит.
- Так же может быть остановлен **heredoc с программой** (`python3 - <<'EOF' … EOF`,
  `cat > правка.py <<'EOF' …` со скриптом правок: кавычки, `$`, `\` внутри), хотя ничего
  не удаляется; проходит ли он, зависит от сессии и самой команды. Поэтому на heredoc
  с программой не полагаются: правку файла делают инструментом Edit (точная замена),
  программу записывают инструментом Write в файл и запускают `python3 -I файл.py` (`node файл.js`).
  Heredoc с обычным текстом проходит: сообщение коммита в `git commit -F - <<'EOF'`,
  короткий shell-скрипт в `cat > файл.sh`.
- Фоновые долгие команды (сборки, прогоны всех шаблонов) — с выводом в файл:
  ход работы читается из него, а не ожиданием в переднем плане.
- **Ждать фоновую задачу — фоном, а не в переднем плане.** `sleep` в переднем плане отклоняется:
  `sleep 60; tail /tmp/batch.err` вернул «Blocked: sleep 60 followed by … To wait for a condition,
  use Monitor with an until-loop» (30.11.2026). Это намеренное ограничение среды, обходить его
  (циклом на `setTimeout` в `node -e` и т. п.) не нужно. И не требуется: долгое — в фон
  (`node … > /tmp/x.md 2> /tmp/x.err &` или ключ фонового запуска у инструмента Bash),
  а уведомление о его завершении приходит и посреди хода, между вызовами инструментов
  (на ревью 30.11.2026 и 01.12.2026 так приходили уведомления о `npm install`, `dev/review-batch.js`
  и `dev/consumers-diff.js`), поэтому заканчивать ход ради итога для протокола не надо: пока прогон идёт,
  делают остальное. Дождаться определённой строки — тоже фоновой командой с условием (или инструментом
  Monitor): она завершится, когда строка появится, и это ещё одно уведомление:

  ```bash
  until grep -q "^force" /tmp/cd.status; do sleep 5; done   # с ключом фонового запуска
  ```

  Строку готовности фоновый скрипт пишет сам в конце каждого шага
  (`node dev/consumers-diff.js … > /tmp/cd-force.md; echo "force $?" >> /tmp/cd.status`).
- Код возврата после конвейера — код **последней** команды: `node dev/consumers-diff.js … | tail -8; echo $?`
  печатает код `tail` (0), а не скрипта, — и чтобы узнать настоящий, прогон приходится повторять
  (так было на ревью 30.11.2026). Код самой команды — `${PIPESTATUS[0]}` сразу после конвейера,
  `set -o pipefail` или вывод в файл без конвейера:

  ```bash
  node dev/consumers-diff.js … > /tmp/cd.md 2> /tmp/cd.err; echo "код $?"; tail -8 /tmp/cd.md
  ```
- **`grep -i` не сворачивает регистр кириллицы.** Локаль песочницы — `POSIX` (`LANG` пуст),
  и `grep -i` (с `-P` тоже) различает «Во» и «во»: поиск по формулировкам задач молча ничего
  не находит. Работают `LC_ALL=C.UTF-8 grep -i` и `rg -i`; `--match` у `dev/dump-tasks.js`
  (fipi-watch) — регулярное выражение JS без учёта регистра, ему локаль не важна (02.12.2026):

  ```bash
  echo 'Во сколько раз' | grep -ci 'во сколько'                  # 0
  echo 'Во сколько раз' | LC_ALL=C.UTF-8 grep -ci 'во сколько'   # 1
  echo 'Во сколько раз' | rg -ci 'во сколько'                    # 1
  ```
