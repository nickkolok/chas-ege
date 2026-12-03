'use strict';
// Тесты: findSignChangePoints.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: findSignChangePoints');

    const { findRoots } = loadMathFunctions(['findRoots']);

    const { findSignChangePoints } = loadMathFunctions(['findSignChangePoints']);

    const EPS = 1e-6;

    function assertSignChangePoints(assert, actual, expected, message) {
        const ok = actual.length === expected.length && actual.every((point, i) =>
            Math.abs(point.x - expected[i][0]) < EPS && point.isRoot === expected[i][1]);
        assert.ok(ok, message + ' (получено ' + JSON.stringify(actual) + ', ожидалось [x, isRoot]: ' + JSON.stringify(expected) + ')');
    }

    QUnit.test('findSignChangePoints: корни и разрывы', function (assert) {
        assertSignChangePoints(assert, findSignChangePoints(x => (x - 1) * (x + 2), -5, 5), [[-2, true], [1, true]],
            'у непрерывной функции все точки — корни');
        assertSignChangePoints(assert, findSignChangePoints(x => 1 / (x - 0.55), -3, 3), [[0.55, false]],
            '1 / (x - 0,55): одна точка, и это разрыв');
        assertSignChangePoints(assert, findSignChangePoints(Math.tan, -1, 4), [[0, true], [Math.PI / 2, false], [Math.PI, true]],
            'tg x на [-1; 4]: корни 0 и π, разрыв π/2');
        assertSignChangePoints(assert, findSignChangePoints(x => (x < 0.55 ? -1 : 2), 0, 1), [[0.55, false]], 'скачок от -1 к 2');
        assertSignChangePoints(assert, findSignChangePoints(x => x * x + 1, -5, 5), [], 'смен знака нет');
    });

    QUnit.test('findSignChangePoints: корни те же, что у findRoots', function (assert) {
        const funcs = [Math.sin, Math.tan, x => (x - 0.3) / (x - 0.55), x => (x + 3) * (x + 0.5) * (x - 2.5) * (x - 4)];
        const different = funcs.filter(func => JSON.stringify(findSignChangePoints(func, -5, 5).filter(point => point.isRoot).map(point => point.x)) !==
            JSON.stringify(findRoots(func, -5, 5)));
        assert.deepEqual(different.length, 0, 'findRoots — это точки с isRoot = true');
    });
};
