'use strict';
// Тесты: isCloseToInteger.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: сравнение с допуском');

    const { isCloseToInteger } = loadMathFunctions(['isCloseToInteger']);

    QUnit.test('isCloseToInteger', function (assert) {
        assert.strictEqual(isCloseToInteger(3, 0), true, 'целое число при нулевом допуске');
        assert.strictEqual(isCloseToInteger(2.95, 0.1), true, '2,95 при допуске 0,1');
        assert.strictEqual(isCloseToInteger(3.05, 0.1), true, '3,05 при допуске 0,1');
        assert.strictEqual(isCloseToInteger(2.8, 0.1), false, '2,8 при допуске 0,1');
        assert.strictEqual(isCloseToInteger(-0.15, 0.2), true, 'отрицательное число рядом с нулём');
        assert.strictEqual(isCloseToInteger(-3.9, 0.2), true, '-3,9 при допуске 0,2');
        assert.strictEqual(isCloseToInteger(-3.5, 0.2), false, '-3,5 при допуске 0,2');
        assert.strictEqual(isCloseToInteger(2.5, 0.5), true, 'граница допуска входит');
        assert.strictEqual(isCloseToInteger(2.5, 0.49), false, 'чуть меньше границы');
        assert.strictEqual(isCloseToInteger(NaN, 1), false, 'NaN');
    });
};
