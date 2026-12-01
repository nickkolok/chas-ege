(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Номер первой страницы после выпавших листов - нечётное число,
        // записанное теми же цифрами, что и последняя страница перед ними.
        // Такая перестановка должна быть единственной.
        // P - номер последней страницы перед листами, всегда чётный (лист имеет
        // две стороны), Q - первой после них, нечётный.
        let lastBefore = sluchch(26, 400, 2) * 2;

        function oddPermutations(number) {
            let digits = String(number).split('');
            let result = [];
            let used = [];
            function build(prefix) {
                if (prefix.length == digits.length) {
                    if (prefix[0] == '0') {
                        return;
                    }
                    let value = Number(prefix);
                    if (value % 2 && value != number && result.indexOf(value) == -1) {
                        result.push(value);
                    }
                    return;
                }
                for (let i = 0; i < digits.length; i++) {
                    if (used[i]) {
                        continue;
                    }
                    used[i] = true;
                    build(prefix + digits[i]);
                    used[i] = false;
                }
            }
            build('');
            return result;
        }

        let permutations = oddPermutations(lastBefore);
        genAssert(permutations.length == 1, 'Перестановка цифр должна быть единственной');
        let firstAfter = permutations[0];
        genAssert(firstAfter > lastBefore + 1, 'Выпавшие листы должны идти после последней страницы перед ними');

        let sheets = (firstAfter - lastBefore - 1) / 2;
        genAssert(sheets >= 3 && sheets <= 160, 'Количество выпавших листов должно быть правдоподобным');

        NAtask.setTask({
            text: 'Из книги выпало несколько идущих подряд листов. ' +
                'Номер последней страницы перед выпавшими листами — $' + lastBefore + '$, ' +
                'номер первой страницы после выпавших листов записывается теми же цифрами, но в другом порядке. ' +
                'Сколько листов выпало?',
            answers: sheets,
        });
    }, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226618
