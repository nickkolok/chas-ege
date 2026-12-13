'use strict';
// Тесты: findPointsInIntervals.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: findPointsInIntervals');

    const { findPointsInIntervals } = loadMathFunctions(['findPointsInIntervals']);

    QUnit.test('findPointsInIntervals', function (assert) {
        const points = [-3, -1.5, 0, 2, 2.5, 4];
        assert.deepEqual(findPointsInIntervals(points, [-2, 3]), [-1.5, 0, 2, 2.5], 'точки внутри интервала');
        assert.deepEqual(findPointsInIntervals(points, [-3, 4]), [-1.5, 0, 2, 2.5], 'по умолчанию концы не входят');
        assert.deepEqual(findPointsInIntervals(points, [-3, 4], true, false), [-3, -1.5, 0, 2, 2.5], 'левый конец включён');
        assert.deepEqual(findPointsInIntervals(points, [-3, 4], false, true), [-1.5, 0, 2, 2.5, 4], 'правый конец включён');
        assert.deepEqual(findPointsInIntervals(points, [-3, 4], true, true), points, 'оба конца включены');
        assert.deepEqual(findPointsInIntervals(points, [5, 9]), [], 'в интервале нет точек');
        assert.deepEqual(findPointsInIntervals([], [-3, 4]), [], 'пустой список точек');
        assert.deepEqual(findPointsInIntervals([4, -1.5, 2], [-2, 3]), [-1.5, 2], 'порядок точек сохраняется');
    });
};
