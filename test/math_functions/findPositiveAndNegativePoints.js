'use strict';
// Тесты: целые точки знакопостоянства: findPositiveAndNegativePoints, findPositiveIntegerPoints, findNegativeIntegerPoints.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: целые точки знакопостоянства');

    const { findPositiveAndNegativePoints, findPositiveIntegerPoints, findNegativeIntegerPoints } = loadMathFunctions(['findPositiveAndNegativePoints', 'findPositiveIntegerPoints', 'findNegativeIntegerPoints']);

    const parabola = x => (x - 1) * (x + 2);

    QUnit.test('findPositiveAndNegativePoints', function (assert) {
        const intervals = { positiveIntervals: [[-5, -2], [1, 5]], negativeIntervals: [[-2, 1]] };
        assert.deepEqual(findPositiveAndNegativePoints(intervals, -5, 5),
            { positivePoints: [-4, -3, 2, 3, 4], negativePoints: [-1, 0] }, 'концы отрезка и корни не входят');
        assert.deepEqual(findPositiveAndNegativePoints(intervals, -5, 5, true, true),
            { positivePoints: [-5, -4, -3, 2, 3, 4, 5], negativePoints: [-1, 0] }, 'концы отрезка включены');
        assert.deepEqual(findPositiveAndNegativePoints({ positiveIntervals: [], negativeIntervals: [] }, -5, 5),
            { positivePoints: [], negativePoints: [] }, 'интервалов нет');
    });

    QUnit.test('findPositiveIntegerPoints и findNegativeIntegerPoints: парабола с целыми корнями', function (assert) {
        assert.deepEqual(findPositiveIntegerPoints(parabola, -5, 5), [-4, -3, 2, 3, 4], 'положительна');
        assert.deepEqual(findNegativeIntegerPoints(parabola, -5, 5), [-1, 0], 'отрицательна');
    });

    QUnit.test('findPositiveIntegerPoints и findNegativeIntegerPoints: синус', function (assert) {
        assert.deepEqual(findPositiveIntegerPoints(Math.sin, -7, 7), [-6, -5, -4, 1, 2, 3], 'положителен; нуль не входит');
        assert.deepEqual(findNegativeIntegerPoints(Math.sin, -7, 7), [-3, -2, -1, 4, 5, 6], 'отрицателен; нуль не входит');
    });

    QUnit.test('findPositiveIntegerPoints и findNegativeIntegerPoints: разрывная функция', function (assert) {
        const hyperbola = x => 1 / (x - 0.55);
        assert.deepEqual(findPositiveIntegerPoints(hyperbola, -3, 3), [1, 2], '1 / (x - 0,55) положительна в точках 1 и 2');
        assert.deepEqual(findNegativeIntegerPoints(hyperbola, -3, 3), [-2, -1, 0], '1 / (x - 0,55) отрицательна в точках -2, -1, 0');
        assert.deepEqual(findPositiveIntegerPoints(Math.tan, -1, 4), [1], 'tg x на (-1; 4) положителен только в точке 1');
        assert.deepEqual(findNegativeIntegerPoints(Math.tan, -1, 4), [2, 3], 'tg x на (-1; 4) отрицателен в точках 2 и 3');
    });

    QUnit.test('findPositiveIntegerPoints и findNegativeIntegerPoints: функция без корней', function (assert) {
        assert.deepEqual(findPositiveIntegerPoints(x => x * x + 1, -3, 3), [-2, -1, 0, 1, 2], 'x² + 1 положительна');
        assert.deepEqual(findNegativeIntegerPoints(x => x * x + 1, -3, 3), [], 'отрицательных точек нет');
        assert.deepEqual(findNegativeIntegerPoints(x => -x * x - 1, -3, 3), [-2, -1, 0, 1, 2], '-x² - 1 отрицательна');
        assert.deepEqual(findPositiveIntegerPoints(x => -x * x - 1, -3, 3), [], 'положительных точек нет');
    });

    QUnit.test('findPositiveIntegerPoints и findNegativeIntegerPoints: касание оси в целой точке', function (assert) {
        assert.deepEqual(findPositiveIntegerPoints(x => (x - 1) * (x - 1), -3, 3), [-2, -1, 0, 2], 'точка касания 1 не входит');
        assert.deepEqual(findNegativeIntegerPoints(x => -(x - 1) * (x - 1), -3, 3), [-2, -1, 0, 2], 'точка касания 1 не входит');
    });

    QUnit.test('findPositiveIntegerPoints и findNegativeIntegerPoints: нецелые концы отрезка', function (assert) {
        assert.deepEqual(findPositiveIntegerPoints(parabola, -4.5, 3.5), [-4, -3, 2, 3], 'положительна на (-4,5; 3,5)');
        assert.deepEqual(findNegativeIntegerPoints(parabola, -4.5, 3.5), [-1, 0], 'отрицательна на (-4,5; 3,5)');
    });

    QUnit.test('целые точки: каждая точка интервала попадает ровно в одно множество', function (assert) {
        const func = x => (x + 3.5) * (x + 0.5) * (x - 2.5) * (x - 4.25);
        const positive = findPositiveIntegerPoints(func, -5, 5);
        const negative = findNegativeIntegerPoints(func, -5, 5);
        assert.deepEqual(positive.concat(negative).sort((a, b) => a - b), [-4, -3, -2, -1, 0, 1, 2, 3, 4],
            'вместе дают все целые точки интервала (-5; 5)');
        assert.ok(positive.every(x => func(x) > 0), 'в «положительных» точках функция положительна');
        assert.ok(negative.every(x => func(x) < 0), 'в «отрицательных» точках функция отрицательна');
    });
};
