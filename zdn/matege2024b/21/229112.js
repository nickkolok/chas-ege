(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Распил по линиям одного цвета даёт (число линий + 1) кусков.
        // Линии разных цветов не совпадают, поэтому кусков всего
        // (r - 1) + (y - 1) + (g - 1) + 1, где r, y, g - куски по цветам.
        let redPieces = sl(3, 20, 1);
        let yellowPieces = sl(3, 20, 1);
        let greenPieces = sl(3, 20, 1);

        genAssert(new Set([redPieces, yellowPieces, greenPieces]).size == 3, 'Числа кусков по цветам должны различаться');

        let totalPieces = redPieces + yellowPieces + greenPieces - 2;

        NAtask.setTask({
            text: 'На палке отмечены поперечные линии красного, жёлтого и зелёного цвета. ' +
                'Если распилить палку по красным линиям, получится ' + chislitlx(redPieces, 'кусок') +
                ', если по жёлтым — ' + chislitlx(yellowPieces, 'кусок') +
                ', а если по зелёным — ' + chislitlx(greenPieces, 'кусок') + '. ' +
                'Сколько кусков получится, если распилить палку по линиям всех трёх цветов?',
            answers: totalPieces,
        });
    }, 1000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=229112
// ФИПИ 1864F9 1B15A2 203443 38B0FE 40FD01 649E20 694B19 8A8107 BB4147 BBD953 CDE1A6 CEBC69 D6FB0C D9F04E
