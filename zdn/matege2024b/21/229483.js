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

        genAssert(new Set([p1, p2, p3, p4]).size == 4, 'Периметры должны различаться');

        NAtask.setTask({
            text: 'Прямоугольник разбит на четыре меньших прямоугольника двумя прямолинейными разрезами. ' +
                'Периметры трёх из них, начиная с левого верхнего и далее по часовой стрелке, равны ' +
                p1 + ', ' + p2 + ' и ' + p3 + '. Найдите периметр четвёртого прямоугольника.',
            answers: p4,
        });
    }, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=229483
