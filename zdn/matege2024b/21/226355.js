(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Квартиры c i-й по j-ю входят в оба диапазона; пусть в них X человек.
        // Тогда S1 + S2 = V + X, где V - всего жителей. X определяется
        // однозначно по ограничениям "от одного до maxPeople человек".
        let totalFlats = sl(10, 20, 1);
        let maxPeople = sl(3, 4, 1);
        let overlapStart = sl(2, totalFlats - 3, 1);
        let overlapEnd = sl(overlapStart, totalFlats - 1, 1);

        let overlapCount = overlapEnd - overlapStart + 1;
        let beforeOverlap = overlapStart - 1;
        let afterOverlap = totalFlats - overlapEnd;

        let x = sl(overlapCount, overlapCount * maxPeople, 1);
        let beforePeople = sl(beforeOverlap, beforeOverlap * maxPeople, 1);
        let afterPeople = sl(afterOverlap, afterOverlap * maxPeople, 1);

        let firstSum = beforePeople + x;
        let secondSum = x + afterPeople;

        // проверка единственности X по трём ограничениям
        let low = Math.max(overlapCount, firstSum - beforeOverlap * maxPeople, secondSum - afterOverlap * maxPeople);
        let high = Math.min(overlapCount * maxPeople, firstSum - beforeOverlap, secondSum - afterOverlap);
        genAssert(low == high, 'Число жильцов в общих квартирах должно определяться однозначно');

        let totalPeople = firstSum + secondSum - x;

        let flatsWord = chislitlx(totalFlats, 'квартира', 'i');
        let peopleWord = { 3: 'трёх', 4: 'четырёх' };

        NAtask.setTask({
            text: 'В доме всего ' + flatsWord + ', их номера от $1$ до $' + totalFlats + '$. ' +
                'В каждой квартире живёт не меньше одного и не больше ' + peopleWord[maxPeople] + ' человек. ' +
                'В квартирах с $1$-й по $' + overlapEnd + '$-ю включительно живёт суммарно ' +
                chislitlx(firstSum, 'человек') + ', а в квартирах с $' + overlapStart + '$-й по $' + totalFlats + '$-ю включительно живёт суммарно ' +
                chislitlx(secondSum, 'человек') + '. Сколько всего человек живёт в этом доме?',
            answers: totalPeople,
        });
    }, 3000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226355
// ФИПИ 26BEB3 549A5A 05F3FF 1C9309 5A87A0 9F1269 25DEF0 910216 4B2D82 9B4FC1 C131B8 1E3E63
