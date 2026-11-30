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
- Одна и та же правка, нужная нескольким PR (общий коммит, скопированный в серию PR),
  переносится в каждый `silentpr` одним и тем же коммитом через `git cherry-pick`;
  меняется только `Pull-Request-URL`. Дифф одинаковый, поэтому после мержа одного PR
  остальные сольются без конфликта.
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
полезно знать, какие правки к её PR уже прислали другие и что из них ещё не принято.
Одной командой это делает `dev/review-batch.js` (#3812): колонка `silentpr` в его отчёте
(«принят», «не принято N», «—»), с учётом коммитов, перенесённых через `cherry-pick`.
Ниже — то же вручную, когда скрипта под рукой нет. Автор PR берётся из поиска GitHub, ветка — в его форке по хешу головы (как в «Автор и ветка
пуллреквеста» выше), а `silentpr` к ней — по точному имени `silentpr/<автор>/<ветка>` во всех форках:

```bash
PRS="3649 3650 3662 3837"
FORKS="chas-ege-selena chas-ege-ulyana chas-ege-ellariya kira-dry-everywhere chas-ege-vega sugarhedgehog kalendar2 zer00player"
git fetch -q upstream devel md-qwen-repo-structure '+refs/pull/*/head:refs/remotes/upstream/pr/*'
# автор каждого открытого PR — из поиска GitHub (одна выдача на все), в нижнем регистре
gh api -X GET search/issues --paginate -f per_page=100 -f q='repo:nickkolok/chas-ege is:pr is:open' \
	--jq '.items[] | "\(.number) \(.user.login | ascii_downcase)"' > /tmp/authors.txt
AUTHORS=$(for n in $PRS; do awk -v n=$n '$1 == n {print $2}' /tmp/authors.txt; done)
for u in $(echo $FORKS $AUTHORS | tr ' ' '\n' | sort -u); do
	git ls-remote https://github.com/$u/chas-ege | sed "s|^|$u |"
done > /tmp/forks.txt
for n in $PRS; do
	h=$(git rev-parse upstream/pr/$n)
	a=$(awk -v n=$n '$1 == n {print $2}' /tmp/authors.txt)
	# ветка PR — в форке автора, с головой PR, но не silentpr
	b=$(awk -v a="$a" -v h="$h" '$1 == a && $2 == h && $3 !~ /^refs\/heads\/silentpr\// {
		sub("refs/heads/", "", $3); print $3; exit }' /tmp/forks.txt)
	[ -n "$b" ] || { echo "$n: ветка PR не найдена (автор — ${a:-не открыт?})"; continue; }
	awk -v r="refs/heads/silentpr/$a/$b" '$3 == r' /tmp/forks.txt | while read u sha ref; do
		git fetch -q https://github.com/$u/chas-ege "$ref"
		echo "$n $u: не принято коммитов — $(git rev-list --count FETCH_HEAD --not upstream/pr/$n upstream/devel upstream/md-qwen-repo-structure)"
	done
done
# 3662 kira-dry-everywhere: не принято коммитов — 1
# 3837 chas-ege-ulyana: не принято коммитов — 0
# 3837 kira-dry-everywhere: не принято коммитов — 2
```

- Поиск (5 страниц на 479 открытых PR), восемь `ls-remote` и выборка веток — около 8 с (30.11.2026).
- Автор — из поиска, а не «первый форк, где есть ветка с головой PR»: копия ветки PR с тем же хешем
  бывает и в чужом форке (так готовят `silentpr`), и тогда автор определился бы неверно.
  Поиск видит только открытые PR: у закрытого и смёржённого — «ветка PR не найдена».
  Без `gh` автора и ветку дают «Автор и ветка пуллреквеста» выше.
- Строки нет — к PR нет ни одного `silentpr` в `FORKS`: либо его не присылали, либо он уже принят
  и ветку удалили (см. «Удаление» ниже). Поэтому два запуска с промежутком в несколько минут
  могут дать разное: у #3852 и #3845 `silentpr` был принят и удалён за 15 минут между запуском
  `dev/review-batch.js` («принят») и этого рецепта (строки нет).
- 0 — `silentpr` принят целиком, его можно удалять.
- Счёт идёт по хешам: коммит, который автор перенёс в PR через `cherry-pick` (тот же патч под другим
  хешем), здесь считается непринятым. `dev/review-batch.js` сравнивает патчи (`git rev-list --cherry-pick`)
  и считает такой коммит принятым.
- `--not … upstream/devel upstream/md-qwen-repo-structure`: в `silentpr` бывает слияние с базой PR
  (когда его попросили), и без неё в счёт попали бы все коммиты базы, которых нет в PR
  (у #3662 — 840 вместо 2). Обе ветки — потому что пачка бывает смешанной: PR в `devel`
  и PR в ветку документации.
- Имя сравнивается целиком (`$3 == r`), а не как префикс: ветки `newtask3523` и `newtask3523-v3` — разные PR.
- Что именно не принято: `git log --oneline FETCH_HEAD --not upstream/pr/N upstream/devel upstream/md-qwen-repo-structure` после
  `git fetch https://github.com/<форк>/chas-ege silentpr/<автор>/<ветка>`.
- В облачной песочнице Claude Code такой цикл с вложенными `$(…)` может отклонить проверка
  безопасности оболочки; тогда записать его в файл и запустить `bash файл.sh`
  ([песочница](claude_sandbox.md), «Shell: что отклоняется»).

Смёржен ли сам PR: `git merge-base --is-ancestor upstream/pr/3720 upstream/devel && echo смёржен`
(PR вливаются merge-коммитом, поэтому голова смёрженного PR — предок `devel`).
Закрыт ли PR без мержа, по git не узнать: это видно только на странице PR.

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
