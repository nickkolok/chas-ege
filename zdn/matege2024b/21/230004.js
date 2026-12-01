(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Все пары соседних клеток: M(N-1) + N(M-1). Каждая пара либо две
        // чёрные, либо две белые, либо разноцветные.
        let rows = sl(4, 11, 1);
        let cols = sl(4, 11, 1);

        let grid = [];
        for (let i = 0; i < rows; i++) {
            let row = [];
            for (let j = 0; j < cols; j++) {
                row.push(sl1());
            }
            grid.push(row);
        }

        let differentPairs = 0;
        let blackPairs = 0;
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                if (j + 1 < cols) {
                    if (grid[i][j] != grid[i][j + 1]) {
                        differentPairs++;
                    } else if (grid[i][j]) {
                        blackPairs++;
                    }
                }
                if (i + 1 < rows) {
                    if (grid[i][j] != grid[i + 1][j]) {
                        differentPairs++;
                    } else if (grid[i][j]) {
                        blackPairs++;
                    }
                }
            }
        }

        let totalPairs = rows * (cols - 1) + cols * (rows - 1);
        let whitePairs = totalPairs - differentPairs - blackPairs;

        genAssert(differentPairs >= 2 && blackPairs >= 2 && whitePairs >= 2, 'Все три вида пар должны присутствовать');
        genAssert(whitePairs > 0, 'Белые пары должны существовать');

        NAtask.setTask({
            text: 'Клетки таблицы $' + rows + '\\times' + cols + '$ раскрашены в чёрный и белый цвета так, ' +
                'что получилось ' + chislitlx(differentPairs, 'пара') + ' соседних клеток разного цвета и ' +
                chislitlx(blackPairs, 'пара') + ' соседних клеток чёрного цвета. ' +
                '(Клетки считаются соседними, если у них есть общая сторона.) ' +
                'Сколько пар соседних клеток белого цвета?',
            answers: whitePairs,
        });
    }, 3000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=230004
