(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // x*A + B - C = R, где A, B, C - натуральные из промежутка (lo; hi).
        // Ответ единственен, если при всех допустимых A получается одно и то же x.
        let lo = sl(4, 8, 1);
        let hi = lo + sl(3, 5, 1);
        let hidden = sl(3, 40, 1);

        let values = [];
        for (let i = lo + 1; i < hi; i++) {
            values.push(i);
        }

        let A = values.iz();
        let B = values.iz();
        let C = values.iz();
        let result = hidden * A + B - C;

        let candidates = new Set();
        for (let a of values) {
            for (let b of values) {
                for (let c of values) {
                    let rest = result - b + c;
                    if (rest > 0 && rest.kratno(a)) {
                        candidates.add(rest / a);
                    }
                }
            }
        }
        genAssert(candidates.size == 1 && candidates.has(hidden), 'Загаданное число должно определяться однозначно');

        NAtask.setTask({
            text: 'Про натуральные числа A, B и С известно, что каждое из них больше $' + lo + '$, но меньше $' + hi + '$. ' +
                'Загадали натуральное число, затем его умножили на A, потом прибавили к полученному произведению B и вычли С. ' +
                'Получилось $' + result + '$. Какое число было загадано?',
            answers: hidden,
        });
    }, 3000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=227367
