(function () {
    'use strict';

    // Проверка реализуемости набора степеней графом (теорема Гавела - Хакими).
    // В библиотеке такой функции нет, поэтому она локальна для шаблона.
    function isGraphicalSequence(degrees) {
        let sequence = degrees.slice().sort((x, y) => y - x);
        while (sequence.length && sequence[0] > 0) {
            let degree = sequence.shift();
            if (degree > sequence.length) {
                return false;
            }
            for (let i = 0; i < degree; i++) {
                sequence[i]--;
                if (sequence[i] < 0) {
                    return false;
                }
            }
            sequence.sort((x, y) => y - x);
        }
        return true;
    }

    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Сумма степеней вершин графа договоров равна удвоенному числу рёбер.
        let firstCountries = sl(2, 7, 1);
        let otherCountries = 10 - firstCountries;

        let firstDegree = sl(2, 7, 1);
        let secondDegree = sl(2, 7, 1);

        let degrees = [];
        for (let i = 0; i < firstCountries; i++) {
            degrees.push(firstDegree);
        }
        for (let i = 0; i < otherCountries; i++) {
            degrees.push(secondDegree);
        }

        genAssert(firstDegree != secondDegree, 'Степени двух групп стран должны различаться');

        let sumDegrees = firstCountries * firstDegree + otherCountries * secondDegree;
        genAssert(sumDegrees.kratno(2), 'Сумма степеней должна быть чётной');
        genAssert(isGraphicalSequence(degrees), 'Набор степеней должен быть реализуем графом');

        let abbreviations = { 2: 'две', 3: 'три', 4: 'четыре', 5: 'пять', 6: 'шесть', 7: 'семь' };
        let instrumental = { 2: 'двумя', 3: 'тремя', 4: 'четырьмя', 5: 'пятью', 6: 'шестью', 7: 'семью' };
        let genitive = { 3: 'трёх', 4: 'четырёх', 5: 'пяти', 6: 'шести', 7: 'семи', 8: 'восьми' };

        NAtask.setTask({
            text: 'Из десяти стран ' + abbreviations[firstCountries] + ' подписали договор о дружбе ровно с ' +
                instrumental[firstDegree] + ' другими странами, а каждая из оставшихся ' +
                genitive[otherCountries] + ' — ровно с ' + instrumental[secondDegree] + '. ' +
                'Сколько всего было подписано договоров?',
            answers: sumDegrees / 2,
        });
    }, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226107
