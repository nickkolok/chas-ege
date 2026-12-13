#!/usr/bin/env bash
#
# dev/merge-main-test.sh — стенд для dev/merge-main.sh на локальных репозиториях:
# «upstream» и «форк» — голые репозитории во временном каталоге, PR — refs/pull/7/head.
# Ни GitHub, ни сеть не нужны; gh из PATH убирается. Нужны git, python3.
#
# Использование (из корня репозитория):
#   bash dev/merge-main-test.sh            # все сценарии
#   bash dev/merge-main-test.sh two dirty  # выбранные
# Код возврата: 0 — все сценарии прошли, 1 — нет (что не так — в выводе).
#
# Сценарии:
#   resurrect — devel удалил номер 3, PR только переформатировал его строку:
#               номер не возвращается, в форк уходит [1,2,5]
#   two       — PR добавил два номера в одну папку, devel — свой рядом:
#               слияние проходит, в форк уходит [1,2,3,4,6,8,5]
#   back      — запуск не с devel: в конце — назад на исходную ветку
#   dirty     — незакоммиченная правка: отказ, правка цела, в форк ничего
#   spaces    — строки списка в базе и в PR — с отступом из пробелов, devel перевёл их на табуляцию,
#               PR добавил номер рядом: конфликт разрешается с первого прохода, в форке — табуляция,
#               а строка с комментарием вне зоны конфликта цела: [1,2 // заметка,3,4]
set -u
SCRIPT=$(readlink -f "$(dirname "$0")/merge-main.sh")
CASES=("$@")
[ ${#CASES[@]} -eq 0 ] && CASES=(resurrect two back dirty spaces)

run_case() {
    local case=$1 t
    t=$(mktemp -d)
    (
        cd "$t" || exit 1
        export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
        git init -q --bare up.git; git init -q --bare fork.git
        git init -q -b devel w; cd w || exit 1
        mkdir -p dev zdn/set/5
        # main.js: база, PR, devel — по сценарию
        base='window.nomer=[\n\t1,\n\t2,\n\t3,\n\t5,\n].iz();\n'
        case $case in
            resurrect)
                pr='window.nomer=[\n\t1,\n\t2,\n  3,\n\t5,\n].iz();\n'
                dev='window.nomer=[\n\t1,\n\t2,\n\t5,\n].iz();\n' ;;
            spaces)
                base='window.nomer=[\n  1,\n\t2, // заметка\n  3,\n].iz();\n'
                pr='window.nomer=[\n  1,\n\t2, // заметка\n\t4,\n  3,\n].iz();\n'
                dev='window.nomer=[\n\t1,\n\t2, // заметка\n\t3,\n].iz();\n' ;;
            *)
                pr='window.nomer=[\n\t1,\n\t2,\n\t3,\n\t4,\n\t6,\n\t5,\n].iz();\n'
                dev='window.nomer=[\n\t1,\n\t2,\n\t3,\n\t8,\n\t5,\n].iz();\n' ;;
        esac
        printf "$base" > zdn/set/5/main.js
        echo base > README; git add -A; git commit -q -m base
        git remote add upstream ../up.git; git push -q upstream devel 2>/dev/null
        git checkout -q -b pr
        printf "$pr" > zdn/set/5/main.js
        echo tpl > zdn/set/5/4.js; git add -A; git commit -q -m pr
        git push -q upstream pr:refs/pull/7/head 2>/dev/null
        git checkout -q devel
        printf "$dev" > zdn/set/5/main.js
        git commit -q -am devel; git push -q upstream devel 2>/dev/null
        git remote add fork ../fork.git
        case $case in
            dirty) echo junk >> README ;;
            back)  git checkout -q -b my-work ;;
        esac
        start=$(git symbolic-ref -q --short HEAD)
        PATH="/nonexistent-gh:$(echo "$PATH" | tr ':' '\n' | grep -v -x "$(dirname "$(command -v gh 2>/dev/null || echo /nonexistent)")" | paste -sd:)" \
            bash "$SCRIPT" 7 fork > ../log 2>&1
        rc=$?
        end=$(git symbolic-ref -q --short HEAD || git rev-parse --short HEAD)
        pushed=$(git --git-dir=../fork.git show pr-7:zdn/set/5/main.js 2>/dev/null | tr -d '\n\t ')
        want_rc=0; want_pushed=''
        case $case in
            resurrect) want_pushed='window.nomer=[1,2,5,].iz();' ;;
            two|back)  want_pushed='window.nomer=[1,2,3,4,6,8,5,].iz();' ;;
            spaces)    want_pushed='window.nomer=[1,2,//заметка3,4,].iz();' ;;
            dirty)     want_rc=1 ;;
        esac
        ok=1
        [ "$rc" = "$want_rc" ] || { echo "  код $rc, ожидали $want_rc"; ok=0; }
        [ "$pushed" = "$want_pushed" ] || { echo "  в форке «$pushed», ожидали «$want_pushed»"; ok=0; }
        [ "$end" = "$start" ] || { echo "  ветка $end, ожидали $start"; ok=0; }
        if [ "$case" = dirty ] && [ "$(tail -1 README)" != junk ]; then echo "  правка README пропала"; ok=0; fi
        if [ "$case" = spaces ] && git --git-dir=../fork.git show pr-7:zdn/set/5/main.js 2>/dev/null | grep -q '^ '; then
            echo "  в форке остались строки с отступом из пробелов"; ok=0
        fi
        if [ $ok = 1 ]; then echo "✓ $case"; else echo "✗ $case (лог ниже)"; sed 's/^/    /' ../log; exit 1; fi
    )
    local r=$?
    rm -rf "$t"
    return $r
}

fail=0
for c in "${CASES[@]}"; do run_case "$c" || fail=1; done
exit $fail
