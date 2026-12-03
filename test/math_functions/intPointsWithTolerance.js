'use strict';
// Тесты: intPointsWithTolerance.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: intPoints');

    const { intPointsWithTolerance } = loadMathFunctions(['intPointsWithTolerance']);

    QUnit.test('intPointsWithTolerance', function (assert) {
        const shifted = x => x * x / 2 + 0.05;
        assert.deepEqual(intPointsWithTolerance(shifted, { minX: -3, maxX: 3, minY: 0, maxY: 5, tolerance: 0.1 }),
            [[-2, 2.05], [0, 0.05], [2, 2.05]], 'значения возвращаются без округления');
        assert.deepEqual(intPointsWithTolerance(shifted, { minX: -3, maxX: 3, minY: 0, maxY: 5, tolerance: 0.01 }),
            [], 'при меньшем допуске точек нет');
        assert.deepEqual(intPointsWithTolerance(x => x, { minX: -1, maxX: 2, minY: -5, maxY: 5, tolerance: 0.1 }),
            [[-1, -1], [0, 0], [1, 1], [2, 2]], 'в отличие от intPoints, правая граница maxX входит');
        assert.deepEqual(intPointsWithTolerance(shifted, { minX: -4.5, maxX: 4.5, minY: 1, maxY: 3, tolerance: 0.1 }),
            [[-2, 2.05], [2, 2.05]], 'нецелые границы и ограничения по y');
    });
};
