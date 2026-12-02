(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // По часовой стрелке от левого верхнего: P1 + P3 = P2 + P4,
        // поэтому P4 = P1 + P3 - P2.
        let leftWidth = sl(2, 12, 1);
        let rightWidth = sl(2, 12, 1);
        let topHeight = sl(1, 10, 1);
        let bottomHeight = sl(1, 10, 1);

        let p1 = 2 * (leftWidth + topHeight);
        let p2 = 2 * (rightWidth + topHeight);
        let p3 = 2 * (rightWidth + bottomHeight);
        let p4 = 2 * (leftWidth + bottomHeight);

        genAssert(![p1, p2, p3, p4].hasDubl(), 'Периметры должны различаться');

        NAtask.setTask({
            text: 'Прямоугольник разбит на четыре меньших прямоугольника двумя прямолинейными разрезами. ' +
                'Периметры трёх из них, начиная с левого верхнего и далее по часовой стрелке, равны ' +
                [p1, p2, p3].joinWithConjunction() + '. Найдите периметр четвёртого прямоугольника.',
            answers: p4,
        });
    }, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=229483
// ФИПИ 28104D A8BCFE 9BCE1D F8D8D7 EF0FD4 BAC3CE C71A0B 7A7977 F0D2BA 602A2A E3E0D0 63E7D5 8A5C3F 78B256 BB5533
// 9BC018 и 205529 (периметры «трёх из них (см. рис.)», без перечисления углов) — шаблон 229395.
