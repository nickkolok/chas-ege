# `silentpr`: правки в чужой пуллреквест

## Соглашение

Это, прямо скажем, экзотика.
Применяется из-за крайне кривого разграничения прав.
У нас не открывают пуллреквест в открытый пуллреквест.
Вместо этого, если `bob` открыл в апстрим пуллреквест из ветки `foo`,
а `charlie` хочет прислать туда правки,
то `charlie` создаёт у себя в форке ветку `silentpr/bob/foo`.
А дальше скрипты разберутся, переносить или не переносить и когда.
Иногда решение принимает автор пуллреквеста, иногда maintainer.

Имя пользователя переводится в нижний регистр, `Bob` становится `bob`.

Как узнать имя ветки PR: `git ls-remote https://github.com/<автор>/chas-ege` и найти строку с хешем головы PR.

При создании `silentpr`:

1. Разбивать изменения на коммиты по принципы атомарности.

2. Чем больше шанс изменений на то, чтобы быть принятыми,
тем раньше они должны быть закоммичены.
Первыми коммитится бесспорный code style (концевыми пробелы, например)
и очевидные опечатки,
и далее по возрастанию риска того, что коммит принят не будет.
Потому что `silentpr` может быть принят частично, до какого-то коммита.

3. Не следует мёржить ветку `devel` или библиотечные ветки в рамках `silentpr`
(если явно не требуется иное):
диффы `silentpr` часто просматриваются вручную.

4. В конце сообщения каждого коммита в `silentpr`
необходимо приводить ссылку на исходный пуллреквест:
```
Pull-Request-URL: https://...
```

## Одной командой: `dev/silentpr.js`

Скрипт делает то, что ниже расписано по шагам, и следит за трейлером:

```bash
node dev/silentpr.js 1078
# PR #1078: SugarHedgehog:newTask_27193
# silentpr: silentpr/sugarhedgehog/newTask_27193
# Рабочая копия: /home/user/sp-1078 (отдельный клон, ветка sp-1078, с головы PR dff95c33e)
# Хуки commit-msg и prepare-commit-msg (cherry-pick): /home/user/sp-1078/.git/hooks — Pull-Request-URL: https://github.com/nickkolok/chas-ege/pull/1078 первым трейлером
# Проверка перед push: node dev/silentpr.js 1078 --check
# Push: git -C /home/user/sp-1078 push origin sp-1078:refs/heads/silentpr/sugarhedgehog/newTask_27193
```

- Автор — поиском GitHub, ветка — по хешу головы среди веток известных форков (как в `review-batch.js`).
  Не нашлись — ключи `--author` и `--branch` (их видно в шапке страницы PR).
- PR свой — скрипт отказывает (код 2) и печатает push прямо в ветку PR: `silentpr` к своему PR не нужен.
- Если такой `silentpr` уже есть в своём форке и в нём есть непринятые коммиты, рабочая копия
  начинается с него: новые коммиты лягут поверх, и push пройдёт без `--force`. Иначе — с головы PR.
- Рабочая копия `../sp-N` — отдельный локальный клон (объекты — жёсткими ссылками, место почти
  не занимает, около 2 с) с теми же remote. В исходном репозитории скрипт ничего не меняет:
  ни `.git/config`, ни `.git/hooks`, ни ветки. Удалить копию — `rm -rf ../sp-N`.
- Коммитить в копии как обычно: хук `commit-msg` (только этой копии) сам ставит `Pull-Request-URL`
  первым трейлером, перед `Co-Authored-By`, а коммит с трейлером другого PR (сообщение
  скопировано из другого `silentpr`) отклоняет.
- `git cherry-pick` хук `commit-msg` не вызывает, поэтому в копии есть и `prepare-commit-msg`:
  у перенесённого коммита он заменяет `Pull-Request-URL` другого PR на этот (общая правка
  нескольких PR — см. ниже) или добавляет его, если трейлера не было. То же — когда cherry-pick
  с конфликтом доводят через `git commit`.
- Перед push — `node dev/silentpr.js N --check`: у каждого ли коммита поверх головы PR трейлер этого PR
  и первый ли он. Код 1 — есть замечания (коммиты перечислены).
- Push — напечатанной командой: сам скрипт ничего не пушит. Remote своего форка — `me`, если есть,
  иначе `origin` (ключ `--remote`).
- Копия этого PR уже есть — скрипт говорит где: продолжают там.

## По шагам

В командах ниже `upstream` — основной репозиторий, `me` — remote своего форка
(форки называют по нику, см. [«Удалённые репозитории»](git_recommendations.md#удалённые-репозитории)).

**Головы всех пуллреквестов** скачиваются за секунды; дальше голова PR 1234 — `upstream/pr/1234`.
Скачивать заново перед каждой проверкой: головы меняются,
когда автор принимает `silentpr` или сливает `devel`.

```bash
git fetch upstream '+refs/pull/*/head:refs/remotes/upstream/pr/*'
```

**Автор и ветка пуллреквеста.** Если автор неизвестен, можно перебрать форки
и найти ветку с хешем головы PR:

```bash
N=3720
h=$(git rev-parse upstream/pr/$N)
for u in chas-ege-selena chas-ege-ulyana chas-ege-ellariya kira-dry-everywhere chas-ege-vega sugarhedgehog kalendar2 zer00player; do
	git ls-remote https://github.com/$u/chas-ege | grep "^$h" | grep refs/heads/ | sed "s|^|$u |"
done
# chas-ege-ulyana 24ba28dfa…	refs/heads/lib-selectverbgender-irregular
# chas-ege-ellariya 24ba28dfa…	refs/heads/silentpr/chas-ege-ulyana/lib-selectverbgender-irregular
```

Ветка PR — та, что не `silentpr/…`; вторая строка — уже принятый `silentpr`
на ту же голову. Список форков неполный: если ничего не нашлось,
автор и ветка — в шапке страницы PR («wants to merge … from автор:ветка»).
Ветка может содержать `/`, тогда и в имени `silentpr` она остаётся как есть:
`silentpr/chas-ege-ellariya/claude/genpifag-cache`.

**Подготовка.** `silentpr` строится от головы PR, а не от `devel`:

```bash
git checkout -B sp-3720 upstream/pr/3720
# … коммиты …
git push me sp-3720:refs/heads/silentpr/chas-ege-ulyana/lib-selectverbgender-irregular
```

- `Pull-Request-URL` идёт первым трейлером в конце сообщения, остальные трейлеры
  (`Co-Authored-By` и т. п.) — после него, без пустой строки между ними.
  Видит ли git трейлер: `git log -1 --format='%(trailers:key=Pull-Request-URL,valueonly)'`.
- Сливать с `devel` без явного указания нельзя (п. 3 соглашения), но проверять слияние — нужно: локально,
  без push. `git merge-tree --write-tree sp-3720 upstream/devel` печатает только хеш дерева
  и выходит с кодом 0, если конфликта нет; тесты и прогоны шаблонов — на локальном слиянии
  (см. [ревью пуллреквеста](how_to_review_PR.md), «Несколько PR сразу»).
- Готовое локальное слияние — копия `../wt-N` из `dev/review-batch.js` ([ревью пачки](review_batch.md)):
  там PR уже слит с базой, а `build` — своя копия сборки. Коммиты `silentpr` вливаются в неё
  обычным `git merge`, сборка и тесты — там же, потребители — `consumers-diff.js` с этой сборкой
  и шаблонами из этой копии:

  ```bash
  (cd ../wt-3847 && git merge --no-edit sp-3847 && ./node_modules/.bin/grunt && npm test 2>&1 | grep -E 'Не удалось|Всего тестов')
  node dev/consumers-diff.js --before devel --after ../wt-3847/build --after-dir ../wt-3847 zdn/matege2024b/8/514110.js
  # | zdn/matege2024b/8/514110.js | изменился | … текст: «людей → человек» ×…, «сдали → сдал» ×… |
  ```

  Числа после `×` зависят от `--iterations` и от того, что уже принято в PR, поэтому заново
  не повторяются: в ревью 30.11.2026 с непринятым `sp-3847` их было больше, чем после его приёма.
  Смотрят на сами замены — ожидаемые ли они. Около 45 с на сборку и тесты (30.11.2026). Новые файлы приходят с коммитом, а `git diff | git apply`
  в копию их теряет, если не сделать `git add -N`. Повторный `review-batch.js` вернёт копию
  к слиянию PR с базой.
- Одна и та же правка, нужная нескольким PR (общий коммит, скопированный в серию PR),
  переносится в каждый `silentpr` одним и тем же коммитом через `git cherry-pick`;
  меняется только `Pull-Request-URL`. Дифф одинаковый, поэтому после мержа одного PR
  остальные сольются без конфликта. В копии `dev/silentpr.js` трейлер меняет хук; без неё —
  вручную, сразу после cherry-pick: `git commit --amend` (сам `git cherry-pick` хук `commit-msg`
  не вызывает).
  Это касается и правки в одном PR серии: если она меняет общий файл (например,
  `lib/rectilinearSolid.js`, который лежит в восьми PR про детали и в отдельном PR
  с библиотекой), тот же коммит нужен во всех PR, где лежит эта редакция файла,
  иначе они снова начнут конфликтовать. Найти их до коммита:

  ```bash
  F=lib/rectilinearSolid.js; REF=upstream/pr/3798   # общий файл и PR, где он правится
  for p in $(git for-each-ref --format='%(refname:short)' 'refs/remotes/upstream/pr/*'); do
  	git cat-file -e "$p:$F" 2>/dev/null || continue
  	git merge-base --is-ancestor "$p" upstream/devel && continue
  	git diff --quiet "$REF" "$p" -- "$F" && echo "${p##*/} та же редакция" || echo "${p##*/} другая редакция"
  done | sort -n
  # 3710 та же редакция
  # …
  # 3798 та же редакция
  ```

  Перебор всех голов PR занимает секунды. Смёрженные PR пропускаются, а закрытые
  без мержа остаются: их отсеивает запрос состояния из [ревью пачки](review_batch.md).
  «Другая редакция» — этот PR ещё не принял прежний общий коммит или его голова скачана давно:
  сначала скачать головы заново (см. «Головы всех пуллреквестов» выше), потом разбираться.
- Если в `silentpr` переносится чужой коммит (например, шаблон из PR, который закроют),
  `git cherry-pick` сохраняет автора и дату; откуда коммит и зачем перенесён —
  в сообщении.
- Новые коммиты к уже принятому `silentpr` кладутся поверх текущей головы PR,
  и push проходит как обычно. Если push отклонён, значит, в ветке есть непринятые
  коммиты, а PR ушёл вперёд: сначала разобраться (см. ниже), `--force` не использовать.

**Принят ли `silentpr`.** `silentpr` может быть принят частично, до какого-то коммита,
поэтому смотрят не на голову ветки, а на коммиты, которых ещё нет в PR:

```bash
git fetch upstream '+refs/pull/*/head:refs/remotes/upstream/pr/*'
git fetch me --prune
git log --oneline upstream/pr/3720..me/silentpr/chas-ege-ulyana/lib-selectverbgender-irregular
# пусто — принят целиком; иначе — ещё не принятые коммиты
```

Все `silentpr` своего форка сразу:

```bash
for b in $(git branch -r --list 'me/silentpr/*'); do
	echo "$b: не принято коммитов — $(git rev-list --count $b --not upstream/devel --remotes='upstream/pr/*')"
done
```

**Все `silentpr` к пачке PR — во всех форках.** Перед ревью пачки ([ревью пачки](review_batch.md))
полезно знать, какие правки к её PR уже прислали другие и что из них ещё не принято. Это колонка
`silentpr` в отчёте `dev/review-batch.js` (#3812): «форк: принят», «не принято N» (и сольются ли
непринятые коммиты с нынешней головой PR), «—» — `silentpr` нет ни в одном форке. Коммит, который
автор перенёс к себе через `cherry-pick`, считается принятым. Без сборок — секунды:

```bash
node dev/review-batch.js --no-build --no-worktrees $PRS > /tmp/batch.md
```

Что именно не принято. Найденные `silentpr` скрипт уже скачал в
`refs/remotes/review-silentpr/<форк>/<автор в нижнем регистре>/<ветка PR>`. Номера PR в имени нет:
автор и ветка — из столбца «автор:ветка» отчёта, а `grep` по номеру ничего не найдёт. Список —
по префиксу, без `*`: в `git for-each-ref` звёздочка не проходит через `/`, и
`'refs/remotes/review-silentpr/*'` не находит ничего (02.12.2026):

```bash
git for-each-ref --format='%(refname:lstrip=3) %(objectname:short)' refs/remotes/review-silentpr/
# chas-ege-selena/sugarhedgehog/newTask_356873 10e4ac8c0
# kira-dry-everywhere/sugarhedgehog/newTask_27068 a352783e3
S=review-silentpr/kira-dry-everywhere/sugarhedgehog/newTask_27068
git log --oneline --cherry-pick --right-only --no-merges upstream/pr/1280...$S \
	--not upstream/devel upstream/md-qwen-repo-structure
# (пусто: единственный коммит a352783e3 автор перенёс к себе через cherry-pick — это 7ff1c43db)
```

Пусто — принято всё; иначе — коммиты, которых в PR нет ни сами по себе, ни перенесёнными.
Простой `git log $S --not upstream/pr/1280 …` перенесённый коммит не узнаёт: у копии другой хеш,
и a352783e3 он показал бы как непринятый, хотя отчёт пишет «принят». `--cherry-pick` сравнивает
сами правки (`git patch-id`), как и отчёт; `--no-merges` убирает слияния с базой.

Без отчёта — сначала `git fetch https://github.com/<форк>/chas-ege silentpr/<автор>/<ветка>`, а вместо
ветки — `FETCH_HEAD`. Список форков — `KNOWN_FORKS` в `dev/review-lib.js`, дописать свой — ключ `--forks`.

Смёржен ли сам PR: `git merge-base --is-ancestor upstream/pr/3720 upstream/devel && echo смёржен`
(PR вливаются merge-коммитом, поэтому голова смёрженного PR — предок `devel`).
Закрыт ли PR без мержа, по git не узнать: состояние даёт поиск GitHub
([ревью пачки](review_batch.md), «Отсев»).

**Удаление.** `silentpr` удаляют, когда он принят целиком или PR смёржен:

```bash
git push me --delete silentpr/bob/foo silentpr/bob/bar
```

Частично принятый `silentpr` не удаляют: непринятые коммиты ещё ждут решения.
Ветки, из которых открыты PR (не `silentpr`), не удаляют, пока PR открыт:
GitHub закроет PR вместе с веткой.

Иногда бывает, что ветку удалить нельзя: например, у ассистента в песочнице
push с удалением отклоняется (HTTP 403). В таком случае надо вывести команду удаления
тому, кто может её выполнить, — одной строкой, со всеми ветками,
в предположении, что если у исполняющего есть права на удаление веток,
то remote настроены (здесь снова `me` - свой ник):

```bash
git push me --delete silentpr/… silentpr/…
```
