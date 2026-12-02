'use strict';
// Тесты: isGraphicalSequence.

module.exports = function (QUnit) {
    QUnit.module('func: isGraphicalSequence (lib/func.js)');

    QUnit.test('isGraphicalSequence: графичные наборы', function (assert) {
        [
            [],                              // граф без вершин
            [0],
            [0, 0, 0],                       // изолированные вершины
            [1, 1],                          // одно ребро
            [2, 1, 1],                       // путь из двух рёбер
            [2, 2, 2],                       // треугольник
            [1, 1, 1, 1],                    // два несмежных ребра
            [3, 3, 3, 3],                    // K4
            [4, 1, 1, 1, 1],                 // звезда K1,4
            [6, 6, 6, 6, 3, 3, 3, 3, 3, 3],  // пример из zdn/matege2024b/21/226107.js
            [7, 7, 7, 7, 7, 7, 7, 7, 7, 7],  // дополнение цикла C10
        ].forEach(function (degrees) {
            assert.strictEqual(isGraphicalSequence(degrees), true, 'графичен: [' + degrees + ']');
        });
    });

    QUnit.test('isGraphicalSequence: неграфичные наборы', function (assert) {
        [
            [1],                // нечётная сумма
            [1, 1, 1],          // нечётная сумма
            [2],                // одна вершина степени 2 — нужна петля
            [3, 3, 1, 1],       // сумма чётная, но графа нет
            [3, 3, 3, 1],       // сумма чётная, но графа нет
            [5, 1, 1, 1, 1],    // степень больше числа остальных вершин
            [2, 2, 2, 2, 2, 1], // нечётная сумма
        ].forEach(function (degrees) {
            assert.strictEqual(isGraphicalSequence(degrees), false, 'не графичен: [' + degrees + ']');
        });
    });

    QUnit.test('isGraphicalSequence: порядок не важен, исходный массив не меняется', function (assert) {
        assert.strictEqual(isGraphicalSequence([1, 2, 1]), true, '[1, 2, 1] — путь из двух рёбер');
        assert.strictEqual(isGraphicalSequence([3, 1, 3, 1]), false, '[3, 1, 3, 1] — перестановка [3, 3, 1, 1]');
        var degrees = [6, 3, 6, 3, 6, 3, 6, 3, 3, 3];
        var before = JSON.stringify(degrees);
        isGraphicalSequence(degrees);
        assert.strictEqual(JSON.stringify(degrees), before, 'исходный массив не изменён');
    });

    QUnit.test('isGraphicalSequence: сверка с перебором всех графов на 4 вершинах', function (assert) {
        // Все 2^6 = 64 простых графа на 4 вершинах дают множество графичных наборов степеней.
        var graphical = {};
        var edges = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
        for (var mask = 0; mask < 64; mask++) {
            var deg = [0, 0, 0, 0];
            edges.forEach(function (edge, k) {
                if (mask & (1 << k)) {
                    deg[edge[0]]++;
                    deg[edge[1]]++;
                }
            });
            graphical[deg.slice().sort().join()] = true;
        }
        var checked = 0;
        for (var a = 0; a <= 3; a++)
            for (var b = 0; b <= 3; b++)
                for (var c = 0; c <= 3; c++)
                    for (var d = 0; d <= 3; d++) {
                        var seq = [a, b, c, d];
                        assert.strictEqual(
                            isGraphicalSequence(seq),
                            !!graphical[seq.slice().sort().join()],
                            'набор [' + seq + ']'
                        );
                        checked++;
                    }
        assert.strictEqual(checked, 256, 'перебраны все 256 наборов степеней 0..3');
    });

    QUnit.test('isGraphicalSequence: неверный вход — TypeError', function (assert) {
        assert.throws(function () { isGraphicalSequence('1,1'); }, TypeError, 'строка вместо массива');
        assert.throws(function () { isGraphicalSequence(null); }, TypeError, 'null вместо массива');
        assert.throws(function () { isGraphicalSequence([-1, 1]); }, TypeError, 'отрицательная степень');
        assert.throws(function () { isGraphicalSequence([1.5, 0.5]); }, TypeError, 'дробная степень');
        assert.throws(function () { isGraphicalSequence([1, '1']); }, TypeError, 'строка среди степеней');
    });
};
