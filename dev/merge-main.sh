#!/usr/bin/env bash
#
# dev/merge-main.sh — вливает devel в ветку PR, автоматически разрешая
# конфликты в zdn/*/*/main.js и zdn/*/*/fipi.js (списки номеров).
#
# Использование:
#   dev/merge-main.sh 12345678              # автоопределение форка через gh
#   dev/merge-main.sh 12345678 sugarhedgehog  # явно указать remote форка
#
set -euo pipefail

# Копируем себя во временный файл, чтобы переключение веток не сломало рекурсию
if [ -z "${SELF_COPY:-}" ]; then
    SELF_COPY=$(mktemp /tmp/merge-main.XXXXXX.sh)
    cp "$0" "$SELF_COPY"
    chmod +x "$SELF_COPY"
    trap 'rm -f "$SELF_COPY"' EXIT
    export SELF_COPY
fi

# ─── Режим «all»: прогнать по всем подходящим PR ─────────────────────
if [ "${1:-}" = "all" ]; then
    echo ">>> Режим «all»: ищу открытые PR с изменениями в zdn/*/*/{main,fipi}.js..."
    PR_NUMS=$(gh pr list --state open --limit 500 --json number,files \
        --jq '.[] | select(any(.files[].path; test("^zdn/[^/]+/[^/]+/(main|fipi)\\.js$"))) | .number')
    if [ -z "$PR_NUMS" ]; then
        echo "Подходящих PR не найдено."
        exit 0
    fi
    echo "Найдено PR: $(echo "$PR_NUMS" | wc -l)"

    for num in $PR_NUMS; do
        echo ""
        echo "════════════════════════════════════════"
        echo " PR #$num"
        echo "════════════════════════════════════════"
        bash "$SELF_COPY" "$num" "${2:-}" || echo "⚠ PR #$num: ошибка, пропускаю."
    done
    rm -f "$SELF_COPY"
    exit 0
fi

# ─── Аргументы ──────────────────────────────────────────────────────
PR="${1:?Использование: dev/merge-main.sh <NUM_PR> [REMOTE]}"
BRANCH="pr-$PR"
REMOTE="${2:-}"
HEAD_BRANCH=""
ADDED_REMOTE=""

cleanup() {
    # Удаляем временный remote, если добавляли
    [ -n "$ADDED_REMOTE" ] && git remote remove "$ADDED_REMOTE" 2>/dev/null || true
    rm -f /tmp/merge_ours_* /tmp/merge_theirs_* /tmp/merge_base_* /tmp/merge_result_*
}
trap cleanup EXIT

# ─── Рабочая копия и исходная ветка ─────────────────────────────────
# Скрипт переключает ветки и при сбое делает git reset --hard: незакоммиченные правки
# ушли бы в ветку PR и пропали. Возвращаемся туда, откуда пришли, а не на devel
# (локальной devel может и не быть)
if [ "${MERGE_RETRY:-0}" -ne 1 ]; then
    if ! git diff --quiet || ! git diff --cached --quiet; then
        echo "ОШИБКА: в рабочей копии есть незакоммиченные изменения — скрипт переключает ветки"
        echo "и при сбое делает git reset --hard, они бы пропали. Закоммитьте их или уберите."
        exit 1
    fi
    ORIG_REF=$(git symbolic-ref -q --short HEAD || git rev-parse HEAD)
    export ORIG_REF
fi

# ─── Определяем, куда пушить ───────────────────────────────────────
if [ -z "$REMOTE" ]; then
    if ! command -v gh &>/dev/null; then
        echo "ОШИБКА: gh CLI не найден. Укажи remote вторым аргументом:"
        echo "  dev/merge-main.sh $PR <remote>"
        exit 1
    fi
    HEAD_OWNER=$(gh pr view "$PR" --json headRepositoryOwner --jq '.headRepositoryOwner.login')
    HEAD_BRANCH=$(gh pr view "$PR" --json headRefName --jq '.headRefName')

    # Ищем существующий remote (регистронезависимо)
    REMOTE=$(git remote | grep -i "^${HEAD_OWNER}$" | head -1) || true

    if [ -z "$REMOTE" ]; then
        # Проверяем по URL
        REMOTE=$(git remote -v | grep -i "github.com[:/]${HEAD_OWNER}/chas-ege" | head -1 | awk '{print $1}') || true
    fi

    if [ -z "$REMOTE" ]; then
        echo "Remote для $HEAD_OWNER не найден — добавляю временный."
        REMOTE="_tmp_${HEAD_OWNER,,}"
        # Протокол — как у upstream: ssh-ключа может и не быть
        case "$(git remote get-url upstream)" in
            git@*|ssh://*) FORK_URL="git@github.com:${HEAD_OWNER}/chas-ege.git" ;;
            *)             FORK_URL="https://github.com/${HEAD_OWNER}/chas-ege.git" ;;
        esac
        git remote add "$REMOTE" "$FORK_URL"
        ADDED_REMOTE="$REMOTE"
    fi
else
    # Remote дан явно; ветку попробуем узнать через gh (не критично, если нет)
    HEAD_BRANCH=$(gh pr view "$PR" --json headRefName --jq '.headRefName' 2>/dev/null) || true
fi

echo "╔══════════════════════════════════════╗"
echo "║  PR:     #$PR"
echo "║  Remote: $REMOTE"
echo "║  Ветка:  ${HEAD_BRANCH:-$BRANCH}"
echo "╚══════════════════════════════════════╝"
echo ""

# ─── Fetch ──────────────────────────────────────────────────────────
if [ "${MERGE_RETRY:-0}" -ne 1 ]; then
    echo ">>> fetch"
    git fetch upstream devel
    git fetch upstream "pull/$PR/head:$BRANCH" --force

    # ─── Кэш ───────────────────────────────────────────────────────────
    CACHE_FILE="dev/.merge-main-not-needed.cache"
    PR_HEAD=$(git rev-parse "$BRANCH")
    DEVEL_HEAD=$(git rev-parse upstream/devel)
    export PR_HEAD DEVEL_HEAD CACHE_FILE

    if grep -q "^${PR_HEAD} ${DEVEL_HEAD}$" "$CACHE_FILE" 2>/dev/null; then
        echo "Кэш: пара коммитов уже проверена, мёрдж не требуется."
        git branch -D "$BRANCH" 2>/dev/null || true
        exit 0
    fi

    # ─── Проверка идентичности ─────────────────────────────────────────
    echo ">>> проверка: идентичны ли main.js и fipi.js"
    if git diff --quiet "$BRANCH" upstream/devel -- 'zdn/*/*/main.js' 'zdn/*/*/fipi.js'; then
        echo "Файлы main.js и fipi.js (при наличии) в обеих ветках идентичны. Нечего мёржить!"
        echo "${PR_HEAD} ${DEVEL_HEAD}" >> "$CACHE_FILE"
        git branch -D "$BRANCH" 2>/dev/null || true
        exit 0
    fi

    # ─── Проверка: уже up-to-date? ─────────────────────────────────────
    if git merge-base --is-ancestor upstream/devel "$BRANCH"; then
        echo "Ветка PR уже содержит все изменения из upstream/devel. Нечего мёржить!"
        echo "${PR_HEAD} ${DEVEL_HEAD}" >> "$CACHE_FILE"
        git branch -D "$BRANCH"
        exit 0
    fi

    # ─── Checkout ───────────────────────────────────────────────────────
    echo ">>> checkout $BRANCH"
    git checkout "$BRANCH"
else
    # При повторном запуске (после фикса отступов) просто обновляем devel
    echo ">>> fetch devel (retry mode)"
    git fetch upstream devel
    DEVEL_HEAD=$(git rev-parse upstream/devel)
    CACHE_FILE="dev/.merge-main-not-needed.cache"
    export DEVEL_HEAD CACHE_FILE
fi

# ─── Merge ──────────────────────────────────────────────────────────
echo ">>> merge upstream/devel"
# Стиль маркеров — обычный: при diff3/zdiff3 в настройках в зоне есть ещё и «|||||||»
if git -c merge.conflictStyle=merge merge --no-commit --no-ff upstream/devel; then
    git merge --abort
    echo ""
    if [ "${MERGE_RETRY:-0}" -eq 1 ]; then
        # Конфликт снят самой правкой отступов: без неё на GitHub он остался бы
        echo "После правки отступов конфликтов нет — отправляю её в PR."
        echo ">>> push → $REMOTE (${HEAD_BRANCH:-$BRANCH})"
        git push "$REMOTE" "HEAD:${HEAD_BRANCH:-$BRANCH}"
    else
        echo "Конфликтов нет — скрипт не нужен. Жмите кнопку на GitHub."
    fi
    echo "${PR_HEAD} ${DEVEL_HEAD}" >> "$CACHE_FILE"
    git checkout -q "$ORIG_REF"
    git branch -D "$BRANCH"
    exit 0
fi

# ─── Анализ конфликтов ──────────────────────────────────────────────
echo ""
echo ">>> Есть конфликты, разбираюсь..."

CONFLICTED=$(git diff --name-only --diff-filter=U)

if [ -z "$CONFLICTED" ]; then
    echo "Странно: merge вернул ошибку, но unmerged-файлов нет. Aborting."
    git merge --abort
    git checkout "$ORIG_REF"
    git branch -D "$BRANCH"
    exit 1
fi

BAD_FILES=""
GOOD_FILES=""
while IFS= read -r f; do
    if echo "$f" | grep -qE '^zdn/[^/]+/[^/]+/(main|fipi)\.js$'; then
        GOOD_FILES="$GOOD_FILES$f"$'\n'
    else
        BAD_FILES="$BAD_FILES  $f"$'\n'
    fi
done <<< "$CONFLICTED"

if [ -n "$BAD_FILES" ]; then
    echo "ОШИБКА: конфликты в файлах, которые я не умею мёржить автоматически:"
    echo "$BAD_FILES"
    echo "Aborting. Разруливай вручную."
    git merge --abort
    git checkout "$ORIG_REF"
    git branch -D "$BRANCH"
    exit 1
fi

echo "Конфликтные файлы (все — списки номеров, решаю):"
echo "$GOOD_FILES"

# ─── Разрешение конфликтов ──────────────────────────────────────────
echo ">>> Разрешаю..."

while IFS= read -r file; do
    [ -z "$file" ] && continue
    echo "  → $file"

    # Сохраняем версии для возможных логов (заменяем / на _ в пути файла)
    safe_name="${file//\//_}"
    git show ":2:$file" > "/tmp/merge_ours_${safe_name}"
    git show ":3:$file" > "/tmp/merge_theirs_${safe_name}"
    # База (общий предок): по ней видно, какие номера сторона удалила. У add/add её нет
    git show ":1:$file" > "/tmp/merge_base_${safe_name}" 2>/dev/null || : > "/tmp/merge_base_${safe_name}"

    # Обрабатываем зоны конфликта в файле через Python
    python3 -c '
import sys, re

file_path, base_path, ours_path, theirs_path = sys.argv[1:5]
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

num_regex = re.compile(r"^\s*([0-9]+)\s*,?\s*$")

def numbers(path):
    with open(path, "r", encoding="utf-8") as f:
        return {int(m.group(1)) for m in map(num_regex.search, f.read().splitlines()) if m}

# Номер, который одна из сторон удалила (был в базе, а у неё нет), не возвращается:
# иначе объединение зон воскрешало номер, нарочно убранный из devel
base = numbers(base_path)
removed = (base - numbers(ours_path)) | (base - numbers(theirs_path))

# Стороны — вместе с концом строки: у пустой стороны (devel или PR удалил строки) между
# маркерами ничего нет, и шаблон с «\n» перед маркером такую зону не находил — маркеры
# конфликта уходили в коммит
pattern = re.compile(
    r"<<<<<<<[^\n]*\n(.*?)=======\n(.*?)>>>>>>>[^\n]*\n",
    re.DOTALL
)

def resolve_conflict(match):
    ours = match.group(1)
    theirs = match.group(2)
    
    nums = set()
    for line in ours.splitlines() + theirs.splitlines():
        m = num_regex.search(line)
        if m:
            nums.add(int(m.group(1)))
    sorted_nums = sorted(nums - removed)
    
    # Пустая зона — без строки: иначе в списке оставалась пустая строка
    return "".join(f"\t{n},\n" for n in sorted_nums)

new_content = pattern.sub(resolve_conflict, content)
with open(file_path, "w", encoding="utf-8") as f:
    f.write(new_content)
' "$file" "/tmp/merge_base_${safe_name}" "/tmp/merge_ours_${safe_name}" "/tmp/merge_theirs_${safe_name}"

    git add "$file"
done <<< "$GOOD_FILES"

# ─── Коммит ─────────────────────────────────────────────────────────
echo ""
echo ">>> commit"
git commit -m '[auto] Merge task list to avoid conflicts with the devel branch'

# ─── Safeguard: результат мёржа vs devel ────────────────────────────
echo ">>> Проверяю результат мёржа..."

# Номера списка (строки «  12345,»), по одному в строке, по порядку — для comm
list_numbers() {
    { grep -oE '^[[:space:]]*[0-9]+[[:space:]]*,?[[:space:]]*$' || true; } | tr -dc '0-9\n' | sort -u
}

# Сравниваются номера, а не строки: от devel результат может отличаться только номерами,
# которые добавил (или убрал) сам PR относительно своей базы. Правило «не больше одной
# добавленной строки» отвергало PR с двумя шаблонами в одной папке и пропускало
# воскрешённый номер; отступы, которые PR поменял в своих строках, сюда не влияют
SAFEGUARD_OK=1
while IFS= read -r file; do
    [ -z "$file" ] && continue
    safe_name="${file//\//_}"
    cp "$file" "/tmp/merge_result_${safe_name}"

    if grep -qE '^(<<<<<<<|=======|>>>>>>>)' "$file"; then
        echo "  ✗ $file: остались маркеры конфликта"
        SAFEGUARD_OK=0
        continue
    fi

    DEVEL_NUMS=$(git show "upstream/devel:$file" 2>/dev/null | list_numbers)
    MERGED_NUMS=$(list_numbers < "$file")
    BASE_NUMS=$(list_numbers < "/tmp/merge_base_${safe_name}")
    PR_NUMS=$(list_numbers < "/tmp/merge_ours_${safe_name}")
    PR_ADDED=$(comm -13 <(echo "$BASE_NUMS") <(echo "$PR_NUMS"))
    PR_REMOVED=$(comm -23 <(echo "$BASE_NUMS") <(echo "$PR_NUMS"))
    EXTRA=$(comm -23 <(comm -13 <(echo "$DEVEL_NUMS") <(echo "$MERGED_NUMS")) <(echo "$PR_ADDED") | { grep . || true; } | tr '\n' ' ')
    LOST=$(comm -23 <(comm -23 <(echo "$DEVEL_NUMS") <(echo "$MERGED_NUMS")) <(echo "$PR_REMOVED") | { grep . || true; } | tr '\n' ' ')

    if [ -n "$EXTRA" ]; then
        echo "  ✗ $file: появились номера, которых PR не добавлял: $EXTRA"
        SAFEGUARD_OK=0
    fi
    if [ -n "$LOST" ]; then
        echo "  ✗ $file: пропали номера devel, которых PR не удалял: $LOST"
        SAFEGUARD_OK=0
    fi
done <<< "$GOOD_FILES"

# Отказ: ветку PR — к голове PR (без коммитов слияния и правки отступов), логи конфликтов
report_failure() {
    git reset --hard "${PR_HEAD_BEFORE_FIX:-$PR_HEAD}"

    echo ""
    echo ">>> Вывожу логи конфликтов..."
    for f in $GOOD_FILES; do
        echo "========================================"
        echo "===== LOG: $f ====="
        echo "========================================"
        safe_name="${f//\//_}"
        if [ -f "/tmp/merge_ours_${safe_name}" ]; then
            echo "--- In PR branch (ours) ---"
            cat "/tmp/merge_ours_${safe_name}"
        fi
        if [ -f "/tmp/merge_theirs_${safe_name}" ]; then
            echo "--- In devel (theirs) ---"
            cat "/tmp/merge_theirs_${safe_name}"
        fi
        echo "--- After merge ---"
        cat "/tmp/merge_result_${safe_name}"
    done

    echo ""
    echo "Ветка «$BRANCH» оставлена на голове PR — посмотри руками:"
    echo "  git merge upstream/devel"
    echo "Вернуться:"
    echo "  git checkout $ORIG_REF && git branch -D $BRANCH"
    exit 1
}

if [ "$SAFEGUARD_OK" -ne 1 ]; then
    if [ "${MERGE_RETRY:-0}" -eq 1 ]; then
        echo ""
        echo "ОШИБКА: повторный сбой safeguard после фикса отступов."
        echo "Откатываю коммит '[codestyle] Fix indent' и попытку мёржа, чтобы не засорять PR."
        report_failure
    fi

    echo ""
    echo "ОШИБКА: мёрж привёл к подозрительному результату. Пробую починить отступы (локально)..."

    git reset --hard "$PR_HEAD"

    for f in $GOOD_FILES; do
        # Только отступ строк с номерами («    12345,» → табуляция): раньше четыре пробела
        # заменялись везде, в том числе внутри комментариев
        sed -i -E 's/^[[:space:]]+([0-9]+,?)[[:space:]]*$/\t\1/' "$f"
    done

    if git diff --quiet -- $GOOD_FILES; then
        # Чинить нечего: повтор дал бы тот же результат, а git commit упал бы на «nothing to commit»
        echo "Отступы в порядке — повтор не поможет."
        report_failure
    fi

    git add $GOOD_FILES
    git commit -m '[codestyle] Fix indent'

    echo ">>> Запускаю мёрж заново (dry run)..."
    export MERGE_RETRY=1
    export PR_HEAD_BEFORE_FIX="$PR_HEAD"
    "$SELF_COPY" "$@"
    exit $?
fi

echo "  ✓ ОК: от devel результат отличается только номерами самого PR."

# ─── Пуш ────────────────────────────────────────────────────────────
echo ">>> push → $REMOTE (${HEAD_BRANCH:-$BRANCH})"
git push "$REMOTE" "HEAD:${HEAD_BRANCH:-$BRANCH}"

# ─── Кэш: успешный мёрж ────────────────────────────────────────────
echo "${PR_HEAD} ${DEVEL_HEAD}" >> "$CACHE_FILE"

# ─── Уборка ─────────────────────────────────────────────────────────
echo ">>> уборка"
git checkout "$ORIG_REF"
git branch -D "$BRANCH"

echo ""
echo "════════════════════════════════════════"
echo "  Готово! PR #$PR теперь мёржабелен."
echo "════════════════════════════════════════"
