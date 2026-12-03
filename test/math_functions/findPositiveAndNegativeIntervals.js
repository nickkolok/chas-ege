'use strict';
// Тесты: интервалы знакопостоянства: findPositiveAndNegativeIntervals, findPositiveIntervals, findNegativeIntervals.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: интервалы знакопостоянства');

    const { findPositiveAndNegativeIntervals, findPositiveIntervals, findNegativeIntervals } = loadMathFunctions(['findPositiveAndNegativeIntervals', 'findPositiveIntervals', 'findNegativeIntervals']);

    const EPS = 1e-6;

    function assertIntervals(assert, actual, expected, message) {
        const ok = actual.length === expected.length && actual.every((interval, i) =>
            Math.abs(interval[0] - expected[i][0]) < EPS && Math.abs(interval[1] - expected[i][1]) < EPS);
        assert.ok(ok, message + ' (получено ' + JSON.stringify(actual) + ', ожидалось ' + JSON.stringify(expected) + ')');
    }

    const parabola = x => (x - 1) * (x + 2);

    QUnit.test('findPositiveAndNegativeIntervals: парабола', function (assert) {
        const intervals = findPositiveAndNegativeIntervals(parabola, -5, 5);
        assertIntervals(assert, intervals.positiveIntervals, [[-5, -2], [1, 5]], 'положительна на (-5; -2) и (1; 5)');
        assertIntervals(assert, intervals.negativeIntervals, [[-2, 1]], 'отрицательна на (-2; 1)');
    });

    QUnit.test('findPositiveAndNegativeIntervals: функция без корней', function (assert) {
        let intervals = findPositiveAndNegativeIntervals(x => x * x + 1, -5, 5);
        assertIntervals(assert, intervals.positiveIntervals, [[-5, 5]], 'x² + 1 положительна на всём отрезке');
        assertIntervals(assert, intervals.negativeIntervals, [], 'отрицательных интервалов нет');

        intervals = findPositiveAndNegativeIntervals(x => -x * x - 1, -5, 5);
        assertIntervals(assert, intervals.positiveIntervals, [], '-x² - 1: положительных интервалов нет');
        assertIntervals(assert, intervals.negativeIntervals, [[-5, 5]], '-x² - 1 отрицательна на всём отрезке');
    });

    QUnit.test('findPositiveAndNegativeIntervals: синус', function (assert) {
        const intervals = findPositiveAndNegativeIntervals(Math.sin, -7, 7);
        const pi = Math.PI;
        assertIntervals(assert, intervals.positiveIntervals, [[-2 * pi, -pi], [0, pi], [2 * pi, 7]], 'положительные');
        assertIntervals(assert, intervals.negativeIntervals, [[-7, -2 * pi], [-pi, 0], [pi, 2 * pi]], 'отрицательные');
    });

    QUnit.test('findPositiveAndNegativeIntervals: интервалы не пересекаются и покрывают отрезок', function (assert) {
        const func = x => (x + 3) * (x + 0.5) * (x - 2.5) * (x - 4);
        const intervals = findPositiveAndNegativeIntervals(func, -5, 5);
        const all = intervals.positiveIntervals.concat(intervals.negativeIntervals).sort((a, b) => a[0] - b[0]);
        assertIntervals(assert, all, [[-5, -3], [-3, -0.5], [-0.5, 2.5], [2.5, 4], [4, 5]], 'пять кусков подряд');
        assert.equal(intervals.positiveIntervals.length, 3, 'три положительных');
        assert.equal(intervals.negativeIntervals.length, 2, 'два отрицательных');
    });

    QUnit.test('findPositiveAndNegativeIntervals: касание оси без смены знака', function (assert) {
        // Точка касания, известная как корень, разделяет интервалы
        let intervals = findPositiveAndNegativeIntervals(x => x * x, -5, 5, [0]);
        assertIntervals(assert, intervals.positiveIntervals, [[-5, 0], [0, 5]], 'x²: два интервала, нуль между ними');
        assertIntervals(assert, intervals.negativeIntervals, [], 'отрицательных интервалов нет');

        // findRoots видит касание, только если оно попало в узел сетки; иначе
        // интервал остаётся цельным, но знак всё равно определяется верно,
        // даже когда середина куска совпала с точкой касания
        intervals = findPositiveAndNegativeIntervals(x => x * x, -5, 5, []);
        assertIntervals(assert, intervals.positiveIntervals, [[-5, 5]], 'x² без известных корней: один интервал');
        assertIntervals(assert, intervals.negativeIntervals, [], 'отрицательных интервалов нет');

        intervals = findPositiveAndNegativeIntervals(x => -x * x, -5, 5, []);
        assertIntervals(assert, intervals.negativeIntervals, [[-5, 5]], '-x² без известных корней: один интервал');
    });

    QUnit.test('findPositiveAndNegativeIntervals: корни на концах отрезка', function (assert) {
        const intervals = findPositiveAndNegativeIntervals(x => x * (x - 3), 0, 3);
        assertIntervals(assert, intervals.positiveIntervals, [], 'положительных интервалов нет');
        assertIntervals(assert, intervals.negativeIntervals, [[0, 3]], 'отрицательна на (0; 3)');
    });

    QUnit.test('findPositiveAndNegativeIntervals: разрыв со сменой знака разделяет интервалы', function (assert) {
        const hyperbola = x => 1 / (x - 0.55);
        let intervals = findPositiveAndNegativeIntervals(hyperbola, -3, 3);
        assertIntervals(assert, intervals.negativeIntervals, [[-3, 0.55]], '1 / (x - 0,55): минус слева от разрыва');
        assertIntervals(assert, intervals.positiveIntervals, [[0.55, 3]], '1 / (x - 0,55): плюс справа от разрыва');
        assertIntervals(assert, findNegativeIntervals(hyperbola, -3, 3), [[-3, 0.55]], 'findNegativeIntervals');
        assertIntervals(assert, findPositiveIntervals(hyperbola, -3, 3), [[0.55, 3]], 'findPositiveIntervals');

        intervals = findPositiveAndNegativeIntervals(Math.tan, -1, 4);
        assertIntervals(assert, intervals.positiveIntervals, [[0, Math.PI / 2], [Math.PI, 4]], 'tg x на [-1; 4]: плюс на (0; π/2) и (π; 4)');
        assertIntervals(assert, intervals.negativeIntervals, [[-1, 0], [Math.PI / 2, Math.PI]], 'tg x на [-1; 4]: минус на (-1; 0) и (π/2; π)');

        intervals = findPositiveAndNegativeIntervals(x => (x < 0.55 ? -1 : 2), -3, 3);
        assertIntervals(assert, intervals.negativeIntervals, [[-3, 0.55]], 'скачок от -1 к 2: минус слева');
        assertIntervals(assert, intervals.positiveIntervals, [[0.55, 3]], 'скачок от -1 к 2: плюс справа');
    });

    QUnit.test('findPositiveAndNegativeIntervals: готовые корни четвёртым аргументом', function (assert) {
        let calls = 0;
        const counted = x => {
            calls++;
            return parabola(x);
        };
        const intervals = findPositiveAndNegativeIntervals(counted, -5, 5, [1, -2]);
        assertIntervals(assert, intervals.positiveIntervals, [[-5, -2], [1, 5]], 'корни можно передать в любом порядке');
        assertIntervals(assert, intervals.negativeIntervals, [[-2, 1]], 'отрицательный интервал');
        assert.equal(calls, 3, 'функция вычислена только в серединах трёх кусков');

        const outside = findPositiveAndNegativeIntervals(parabola, -5, 5, [-7, -2, 1, 9]);
        assertIntervals(assert, outside.positiveIntervals, [[-5, -2], [1, 5]], 'корни вне отрезка отбрасываются');
    });

    QUnit.test('findPositiveIntervals и findNegativeIntervals', function (assert) {
        assertIntervals(assert, findPositiveIntervals(parabola, -5, 5), [[-5, -2], [1, 5]], 'положительные интервалы параболы');
        assertIntervals(assert, findNegativeIntervals(parabola, -5, 5), [[-2, 1]], 'отрицательный интервал параболы');
        assertIntervals(assert, findPositiveIntervals(x => -x * x - 1, -5, 5), [], 'положительных интервалов нет');
        assertIntervals(assert, findNegativeIntervals(x => x * x + 1, -5, 5), [], 'отрицательных интервалов нет');
        assertIntervals(assert, findPositiveIntervals(Math.sin, -7, 7, 0.1),
            [[-2 * Math.PI, -Math.PI], [0, Math.PI], [2 * Math.PI, 7]], 'синус с шагом 0,1');
    });
};
