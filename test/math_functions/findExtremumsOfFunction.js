'use strict';
// Тесты: findExtremumsOfFunction.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: findExtremumsOfFunction');

    const { findExtremumsOfFunction } = loadMathFunctions(['findExtremumsOfFunction']);

    const EPS = 1e-6;

    // Сравнение списков точек [x, y] с точностью EPS
    function assertPoints(assert, actual, expected, message) {
        const ok = actual.length === expected.length && actual.every((point, i) =>
            Math.abs(point[0] - expected[i][0]) < EPS && Math.abs(point[1] - expected[i][1]) < EPS);
        assert.ok(ok, message + ' (получено ' + JSON.stringify(actual) + ', ожидалось ' + JSON.stringify(expected) + ')');
    }

    const cubic = x => x * x * x - 3 * x; // максимум в (-1; 2), минимум в (1; -2)

    QUnit.test('findExtremumsOfFunction: парабола и кубическая функция', function (assert) {
        let extremums = findExtremumsOfFunction(x => (x - 1) * (x - 1) - 4, -5, 5);
        assertPoints(assert, extremums.minP, [[1, -4]], '(x-1)² - 4: минимум в (1; -4)');
        assertPoints(assert, extremums.maxP, [], '(x-1)² - 4: максимумов нет');

        extremums = findExtremumsOfFunction(cubic, -3, 3);
        assertPoints(assert, extremums.maxP, [[-1, 2]], 'x³ - 3x: максимум в (-1; 2)');
        assertPoints(assert, extremums.minP, [[1, -2]], 'x³ - 3x: минимум в (1; -2)');
    });

    QUnit.test('findExtremumsOfFunction: тригонометрические функции', function (assert) {
        const pi = Math.PI;
        let extremums = findExtremumsOfFunction(Math.cos, -7, 7);
        assertPoints(assert, extremums.maxP, [[-2 * pi, 1], [0, 1], [2 * pi, 1]], 'cos x: максимумы');
        assertPoints(assert, extremums.minP, [[-pi, -1], [pi, -1]], 'cos x: минимумы');

        extremums = findExtremumsOfFunction(Math.sin, 0, 7);
        assertPoints(assert, extremums.maxP, [[pi / 2, 1]], 'sin x: максимум');
        assertPoints(assert, extremums.minP, [[3 * pi / 2, -1]], 'sin x: минимум');
    });

    QUnit.test('findExtremumsOfFunction: абсцисса известна точнее шага сетки', function (assert) {
        const extremums = findExtremumsOfFunction(x => -(x - Math.SQRT2) * (x - Math.SQRT2), -5, 5, 0.1);
        assert.ok(Math.abs(extremums.maxP[0][0] - Math.SQRT2) < 1e-6,
            'при шаге 0,1 максимум найден с ошибкой меньше 1e-6 (получено ' + extremums.maxP[0][0] + ')');
        const integerExtremum = findExtremumsOfFunction(x => (x - 2) * (x - 2), -5.0004, 5).minP[0][0];
        assert.ok(Math.abs(integerExtremum - 2) < 1e-6,
            'целый экстремум, не попавший в узел сетки (получено ' + integerExtremum + ')');
    });

    QUnit.test('findExtremumsOfFunction: функция без экстремумов', function (assert) {
        assert.deepEqual(findExtremumsOfFunction(x => 2 * x + 1, -5, 5), { minP: [], maxP: [] }, 'линейная');
        assert.deepEqual(findExtremumsOfFunction(x => x * x * x, -5, 5), { minP: [], maxP: [] }, 'x³: перегиб не экстремум');
        assert.deepEqual(findExtremumsOfFunction(() => 3, -5, 5), { minP: [], maxP: [] }, 'постоянная');
    });

    QUnit.test('findExtremumsOfFunction: экстремум, симметричный относительно узлов сетки', function (assert) {
        // Узлы -0,5 и 0,5 дают одинаковые значения: вершина между ними не должна потеряться
        const extremums = findExtremumsOfFunction(x => x * x, -2.5, 2.5, 1);
        assertPoints(assert, extremums.minP, [[0, 0]], 'x² с шагом 1 на [-2,5; 2,5]');
        const plateau = findExtremumsOfFunction(x => Math.min(1, 2 - Math.abs(x)), -3, 3);
        assert.equal(plateau.maxP.length, 1, 'плоская вершина считается одним максимумом');
        assert.ok(plateau.maxP[0][0] >= -1 && plateau.maxP[0][0] <= 1 && plateau.maxP[0][1] === 1,
            'максимум лежит на плоском участке');
    });

    QUnit.test('findExtremumsOfFunction: экстремумы на концах отрезка', function (assert) {
        // x² на [-2; 3]: на концах значения 4 и 9, оба конца — граничные максимумы
        let extremums = findExtremumsOfFunction(x => x * x, -2, 3);
        assertPoints(assert, extremums.maxP, [], 'по умолчанию концы не считаются экстремумами');
        assertPoints(assert, extremums.minP, [[0, 0]], 'внутренний минимум');

        extremums = findExtremumsOfFunction(x => x * x, -2, 3, 0.001, true, false);
        assertPoints(assert, extremums.maxP, [[-2, 4], [3, 9]], 'boundaryPointIsMax: оба конца');
        assertPoints(assert, extremums.minP, [[0, 0]], 'минимумы не изменились');

        extremums = findExtremumsOfFunction(x => x * x, -2, 3, 0.001, false, true);
        assertPoints(assert, extremums.minP, [[0, 0]], 'boundaryPointIsMin: концы минимумами не являются');

        extremums = findExtremumsOfFunction(cubic, -3, 3, 0.001, true, true);
        assertPoints(assert, extremums.minP, [[-3, -18], [1, -2]], 'x³ - 3x: левый конец — минимум');
        assertPoints(assert, extremums.maxP, [[-1, 2], [3, 18]], 'x³ - 3x: правый конец — максимум');
    });

    QUnit.test('findExtremumsOfFunction: экстремум вплотную к концу отрезка', function (assert) {
        let extremums = findExtremumsOfFunction(x => (x - 4.9985) * (x - 4.9985), 0, 5);
        assertPoints(assert, extremums.minP, [[4.9985, 0]], 'минимум в полутора шагах от maxX');
        extremums = findExtremumsOfFunction(x => (x - 0.0015) * (x - 0.0015), 0, 5);
        assertPoints(assert, extremums.minP, [[0.0015, 0]], 'минимум в полутора шагах от minX');
        extremums = findExtremumsOfFunction(x => x * x, 0, 5);
        assertPoints(assert, extremums.minP, [], 'минимум ровно на конце внутренним экстремумом не считается');
    });

    QUnit.test('findExtremumsOfFunction: функция не вычисляется вне отрезка', function (assert) {
        let outside = 0;
        const extremums = findExtremumsOfFunction(x => {
            if (x < -3 || x > 3) {
                outside++;
            }
            return cubic(x);
        }, -3, 3, 0.07);
        assert.equal(outside, 0, 'все вызовы внутри [-3; 3]');
        assertPoints(assert, extremums.maxP, [[-1, 2]], 'шаг не делит отрезок нацело: максимум найден');
        assertPoints(assert, extremums.minP, [[1, -2]], 'шаг не делит отрезок нацело: минимум найден');
    });

    QUnit.test('findExtremumsOfFunction: точки, где функция не определена', function (assert) {
        const extremums = findExtremumsOfFunction(x => Math.sqrt(x) - x, -2, 4);
        assertPoints(assert, extremums.maxP, [[0.25, 0.25]], '√x - x: максимум найден, участок x < 0 пропущен');
        assertPoints(assert, extremums.minP, [], 'ложных минимумов нет');
    });

    QUnit.test('findExtremumsOfFunction: точки идут по возрастанию x', function (assert) {
        const extremums = findExtremumsOfFunction(Math.cos, -10, 10, 0.001, true, true);
        const sorted = points => points.every((point, i) => i === 0 || points[i - 1][0] < point[0]);
        assert.ok(sorted(extremums.maxP), 'максимумы упорядочены');
        assert.ok(sorted(extremums.minP), 'минимумы упорядочены');
        assert.equal(extremums.maxP.length + extremums.minP.length, 7 + 2, 'семь внутренних экстремумов и два граничных максимума');
        assert.equal(extremums.maxP[0][0], -10, 'первый максимум — левый конец');
        assert.equal(extremums.maxP[extremums.maxP.length - 1][0], 10, 'последний максимум — правый конец');
    });
};
