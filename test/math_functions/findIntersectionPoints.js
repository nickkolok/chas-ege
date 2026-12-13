'use strict';
// Тесты: findIntersectionPoints.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions, countConsoleErrors } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: findIntersectionPoints');

    const { findRoots, findIntersectionPoints } = loadMathFunctions(['findRoots', 'findIntersectionPoints']);

    const EPS = 1e-6;

    function assertRoots(assert, actual, expected, message) {
        const ok = actual.length === expected.length &&
            actual.every((root, i) => Math.abs(root - expected[i]) < EPS);
        assert.ok(ok, message + ' (получено ' + JSON.stringify(actual) + ', ожидалось ' + JSON.stringify(expected) + ')');
    }

    QUnit.test('findIntersectionPoints: пересечения с горизонтальной прямой', function (assert) {
        assertRoots(assert, findIntersectionPoints(x => x * x, 2, -5, 5),
            [-Math.SQRT2, Math.SQRT2], 'y = x² и y = 2');
        assertRoots(assert, findIntersectionPoints(Math.sin, 0.5, 0, 7),
            [Math.PI / 6, 5 * Math.PI / 6, 13 * Math.PI / 6], 'y = sin x и y = 0,5 на [0; 7]');
        assertRoots(assert, findIntersectionPoints(x => 2 * x + 1, -3, -5, 5), [-2], 'y = 2x + 1 и y = -3');
    });

    QUnit.test('findIntersectionPoints: пересечение в узле сетки не теряется и не дублируется', function (assert) {
        let points;
        const errors = countConsoleErrors(function () {
            points = findIntersectionPoints(x => x * x, 4, 0, 4, 1);
        });
        assertRoots(assert, points, [2], 'y = x² и y = 4 на [0; 4] с шагом 1');
        assert.equal(errors, 0, 'console.error не вызывался');
        assertRoots(assert, findIntersectionPoints(x => x, 4, 0, 4, 1), [4], 'пересечение в maxX');
    });

    QUnit.test('findIntersectionPoints: пересечений нет', function (assert) {
        assert.deepEqual(findIntersectionPoints(x => x * x, -1, -5, 5), [], 'y = x² и y = -1');
    });

    QUnit.test('findIntersectionPoints: при нулевой константе совпадает с findRoots', function (assert) {
        const func = x => (x + 3) * (x - 0.37) * (x - 4);
        assert.deepEqual(findIntersectionPoints(func, 0, -5, 5), findRoots(func, -5, 5), 'те же точки');
    });
};
