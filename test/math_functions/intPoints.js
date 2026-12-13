'use strict';
// Тесты: intPoints.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: intPoints');

    const { intPoints } = loadMathFunctions(['intPoints']);

    const halfSquare = x => x * x / 2;

    // Значения ниже сверены с intPoints из lib/func.js: функция должна
    // остаться для существующих шаблонов такой же
    QUnit.test('intPoints: точки графика с целыми координатами', function (assert) {
        assert.deepEqual(intPoints(halfSquare, { minX: -3, maxX: 3, minY: -5, maxY: 5 }),
            [[-2, 2], [0, 0], [2, 2]], 'x²/2 на [-3; 3)');
        assert.deepEqual(intPoints(x => 2 * x + 1, { minX: -2, maxX: 2, minY: -10, maxY: 10 }),
            [[-2, -3], [-1, -1], [0, 1], [1, 3]], 'правая граница maxX не входит');
        assert.deepEqual(intPoints(x => 2 * x + 0.5, { minX: -3, maxX: 3, minY: -10, maxY: 10 }), [], 'целых значений нет');
    });

    QUnit.test('intPoints: ограничения по y', function (assert) {
        assert.deepEqual(intPoints(halfSquare, { minX: -5, maxX: 5, minY: 0, maxY: 2 }),
            [[-2, 2], [0, 0], [2, 2]], 'точки выше maxY отброшены');
        assert.deepEqual(intPoints(halfSquare, { minX: -5, maxX: 5, minY: 1, maxY: 8 }),
            [[-4, 8], [-2, 2], [2, 2], [4, 8]], 'границы minY и maxY входят');
        assert.deepEqual(intPoints(halfSquare, { minX: -3, maxX: 3 }), [], 'без minY и maxY точек нет');
    });

    QUnit.test('intPoints: нецелые границы и шаг', function (assert) {
        const options = { minX: -3.5, maxX: 4.5, minY: 0, maxY: 5 };
        assert.deepEqual(intPoints(halfSquare, options), [[-2, 2], [0, 0], [2, 2]], 'границы округляются внутрь');
        assert.deepEqual(options, { minX: -3, maxX: 4, minY: 0, maxY: 5, step: 1 }, 'объект параметров при этом изменяется');
        assert.deepEqual(intPoints(x => 2 * x, { minX: -1, maxX: 1.5, minY: -5, maxY: 5, step: 0.5 }),
            [[-1, -2], [-0.5, -1], [0, 0], [0.5, 1], [1, 2]], 'с явным шагом абсциссы могут быть нецелыми');
    });

    QUnit.test('intPoints: значения, не являющиеся числами', function (assert) {
        assert.deepEqual(intPoints(x => 1 / x, { minX: -2, maxX: 3, minY: -5, maxY: 5 }),
            [[-1, -1], [1, 1]], '1/x: точка x = 0 пропущена');
        assert.deepEqual(intPoints(Math.sqrt, { minX: -4, maxX: 10, minY: -5, maxY: 5 }),
            [[0, 0], [1, 1], [4, 2], [9, 3]], '√x: отрицательные x пропущены');
    });

    QUnit.test('intPoints: функция вычисляется один раз на точку', function (assert) {
        let calls = 0;
        intPoints(x => {
            calls++;
            return x;
        }, { minX: 0, maxX: 5, minY: -5, maxY: 5 });
        assert.equal(calls, 5, 'пять точек — пять вызовов');
    });
};
