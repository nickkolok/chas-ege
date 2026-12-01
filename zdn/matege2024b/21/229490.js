(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Площади: S1 = x1*y1, S2 = x2*y1, S3 = x2*y2, S4 = x1*y2,
        // поэтому S1*S3 = S2*S4, откуда S4 = S1*S3/S2.
        let x1 = sl(2, 10, 1);
        let x2 = sl(2, 10, 1);
        let y1 = sl(2, 10, 1);
        let y2 = sl(2, 10, 1);

        let s1 = x1 * y1;
        let s2 = x2 * y1;
        let s3 = x2 * y2;
        let s4 = x1 * y2;

        genAssert(new Set([s1, s2, s3, s4]).size == 4, 'Площади должны различаться');

        NAtask.setTask({
            text: 'Прямоугольник разбит на четыре меньших прямоугольника двумя прямолинейными разрезами. ' +
                'Площади трёх из них, начиная с левого верхнего и далее по часовой стрелке, равны ' +
                s1 + ', ' + s2 + ' и ' + s3 + '. Найдите площадь четвёртого прямоугольника.',
            answers: s4,
        });
    }, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=229490
