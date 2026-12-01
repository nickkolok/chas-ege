(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Выбираем набор отметок и расстановку знаков умножения, считаем
        // произведение. Ответ - отметка, округлённая по правилам округления.
        let count = sl(4, 6, 1);
        let marks = [];
        for (let i = 0; i < count; i++) {
            marks.push(sl(2, 5, 1));
        }

        let chunks = [];
        let current = marks[0];
        for (let i = 1; i < count; i++) {
            if (sl1()) {
                chunks.push(current);
                current = marks[i];
            } else {
                current = current * 10 + marks[i];
            }
        }
        chunks.push(current);

        genAssert(chunks.length >= 2, 'Должен быть хотя бы один знак умножения');
        genAssert(chunks.every(x => x >= 2), 'Каждый множитель должен быть не меньше двух');

        let product = chunks.reduce((a, b) => a * b, 1);
        genAssert(product >= 100, 'Произведение должно быть достаточно большим');
        genAssert(product <= 5000, 'Произведение должно быть обозримым');

        let sum = marks.reduce((a, b) => a + b, 0);
        let mark = Math.round(sum / count);

        let student = sl1() ? om.maleNames.iz() : om.femaleNames.iz();

        NAtask.setTask({
            text: 'В конце четверти ' + student + ' ' + selectVerbGender('выписал', student) + ' подряд все свои отметки ' +
                'по одному из предметов, их оказалось ' + count + ', и ' + selectVerbGender('поставил', student) +
                ' между некоторыми из них знаки умножения. ' +
                'Произведение получившихся чисел оказалось равным ' + product + '. ' +
                'Какая отметка выходит у ' + sklonlxkand(student).re + ' в четверти по этому предмету, ' +
                'если учитель ставит только отметки «2», «3», «4» или «5» и итоговая отметка в четверти ' +
                'является средним арифметическим всех текущих отметок, округлённым по правилам округления? ' +
                '(Например, 3,2 округляется до 3; 4,5 — до 5; 2,8 — до 3.)',
            answers: mark,
        });
    }, 3000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226681
