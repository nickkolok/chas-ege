'use strict';
// Тесты: isDistinctByTolerance.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: сравнение с допуском');

    const { isDistinctByTolerance } = loadMathFunctions(['isDistinctByTolerance']);

    QUnit.test('isDistinctByTolerance', function (assert) {
        assert.strictEqual(isDistinctByTolerance([1, 2.5, 4], 1), true, 'все значения далеко друг от друга');
        assert.strictEqual(isDistinctByTolerance([1, 1.5, 4], 1), false, 'два значения ближе допуска');
        assert.strictEqual(isDistinctByTolerance([4, 1, 1.5], 1), false, 'близкие значения стоят не рядом в массиве');
        assert.strictEqual(isDistinctByTolerance([1, 2, 3], 1), true, 'разность, равная допуску, считается достаточной');
        assert.strictEqual(isDistinctByTolerance([2, 2], 0.1), false, 'одинаковые значения');
        assert.strictEqual(isDistinctByTolerance([-1, 1], 1.5), true, 'числа разных знаков');
        assert.strictEqual(isDistinctByTolerance([5], 1), true, 'одно значение');
        assert.strictEqual(isDistinctByTolerance([], 1), true, 'пустой массив');
    });
};
