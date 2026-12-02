'use strict';
// Тесты: findRoots.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions, countConsoleErrors } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: findRoots');

    const { findRoots } = loadMathFunctions(['findRoots']);

    const EPS = 1e-6;

    function assertRoots(assert, actual, expected, message) {
        const ok = actual.length === expected.length &&
            actual.every((root, i) => Math.abs(root - expected[i]) < EPS);
        assert.ok(ok, message + ' (получено ' + JSON.stringify(actual) + ', ожидалось ' + JSON.stringify(expected) + ')');
    }

    QUnit.test('findRoots: корни между узлами сетки', function (assert) {
        assertRoots(assert, findRoots(x => x * x - 2, -5, 5), [-Math.SQRT2, Math.SQRT2], 'x² - 2 на [-5; 5]');
        assertRoots(assert, findRoots(Math.sin, -7, 7),
            [-2 * Math.PI, -Math.PI, 0, Math.PI, 2 * Math.PI], 'sin x на [-7; 7]');
        assertRoots(assert, findRoots(x => (x - 1) * (x + 2), -5, 5), [-2, 1], '(x-1)(x+2) на [-5; 5]');
    });

    QUnit.test('findRoots: корень ровно в узле сетки не теряется', function (assert) {
        assertRoots(assert, findRoots(x => x - 2.5, -5, 10), [2.5], 'x - 2.5 на [-5; 10]');
        assertRoots(assert, findRoots(x => x - 1, 0, 3, 1), [1], 'x - 1 на [0; 3] с шагом 1');
        assertRoots(assert, findRoots(x => (x - 1) * (x - 2), 0, 3, 1), [1, 2], 'два корня в соседних узлах');
    });

    QUnit.test('findRoots: корни на концах отрезка', function (assert) {
        assertRoots(assert, findRoots(x => x * (x - 3), 0, 3, 1), [0, 3], 'x(x-3) на [0; 3]');
        assertRoots(assert, findRoots(x => x - 3, 0, 3, 0.7), [3], 'корень в maxX, шаг не делит отрезок нацело');
    });

    QUnit.test('findRoots: корни не дублируются', function (assert) {
        const roots = findRoots(Math.sin, -7, 7);
        assert.equal(roots.length, 5, 'у sin x на [-7; 7] ровно пять корней');
        assertRoots(assert, findRoots(x => x, -1, 1, 0.25), [0], 'корень в узле найден один раз');
    });

    QUnit.test('findRoots: касание оси в узле сетки', function (assert) {
        assertRoots(assert, findRoots(x => (x - 1) * (x - 1), 0, 2), [1], '(x-1)² на [0; 2]');
        assertRoots(assert, findRoots(x => -(x - 0.3) * (x - 0.3), 0, 2), [0.3], '-(x-0,3)² на [0; 2]: узел 0,3 = 3 · 0,1');
        assertRoots(assert, findRoots(x => (x + 2) * (x + 2) * (x - 0.7) * (x - 0.7), -5, 5), [-2, 0.7], 'два касания');
        assertRoots(assert, findRoots(x => (x - 1) * (x - 1), 0, 2, 0.001), [1], 'с шагом 0,001');
    });

    QUnit.test('findRoots: узлы сетки не накапливают ошибку', function (assert) {
        const visited = [];
        findRoots(x => { visited.push(x); return 1; }, 0, 1);
        assert.deepEqual(visited, [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], 'функция вычислена ровно в узлах');
        const far = [];
        findRoots(x => { far.push(x); return 1; }, -7, 7, 0.001);
        assert.equal(far.length, 14001, 'при шаге 0,001 на [-7; 7] узлов 14001, каждый вычислен один раз');
        assert.equal(far[far.length - 1], 7, 'последний узел — maxX');
        assert.ok(far.every(x => x >= -7 && x <= 7), 'узлы не выходят за отрезок');
    });

    QUnit.test('findRoots: разрыв со сменой знака корнем не считается', function (assert) {
        assert.deepEqual(findRoots(x => 1 / (x - 0.55), 0, 1), [], '1 / (x - 0,55): в точке 0,55 разрыв, а не корень');
        assert.deepEqual(findRoots(x => Math.tan(x), 1, 2), [], 'tg x на [1; 2]: разрыв в π/2');
        assert.deepEqual(findRoots(x => (x < 0.55 ? -1 : 1), 0, 1), [], 'скачок от -1 к 1');
        assertRoots(assert, findRoots(x => Math.tan(x), -1, 4), [0, Math.PI], 'tg x на [-1; 4]: корни 0 и π найдены, разрыв пропущен');
        assertRoots(assert, findRoots(x => (x - 0.3) / (x - 0.55), 0, 1), [0.3], 'корень и разрыв рядом');
    });

    QUnit.test('findRoots: несимметричный скачок корнем не считается', function (assert) {
        assert.deepEqual(findRoots(x => (x < 0.55 ? -1 : 2), 0, 1), [], 'скачок от -1 к 2');
        assert.deepEqual(findRoots(x => (x < 0.55 ? -2 : 1), 0, 1), [], 'скачок от -2 к 1');
        assert.deepEqual(findRoots(x => (x < 0.55 ? 3 : -0.5), 0, 1), [], 'скачок от 3 к -0,5');
        assert.deepEqual(findRoots(x => x - 0.55 + (x < 0.55 ? -0.001 : 0.001), 0, 1), [], 'наклонная прямая со скачком 0,002 в точке смены знака');
        assert.deepEqual(findRoots(x => (x < 0.55 ? -1 : 2), 0, 1, 0.001), [], 'скачок от -1 к 2 при шаге сетки 0,001');
        assertRoots(assert, findRoots(x => (x < 0.55 ? x - 0.3 : 2), 0, 1), [0.3], 'корень 0,3 перед скачком найден');
    });

    QUnit.test('findRoots: крутой корень не принимается за разрыв', function (assert) {
        assertRoots(assert, findRoots(x => 1e6 * (x - 0.55), 0, 1), [0.55], 'линейная функция с наклоном 10⁶');
        assertRoots(assert, findRoots(x => Math.atan(1e4 * (x - 0.55)), 0, 1), [0.55], 'арктангенс с резким переходом');
        assertRoots(assert, findRoots(x => Math.cbrt(x - 0.55), 0, 1), [0.55], 'кубический корень: бесконечная производная в нуле');
    });

    QUnit.test('findRoots: корней нет', function (assert) {
        assert.deepEqual(findRoots(x => x * x + 1, -5, 5), [], 'x² + 1');
        assert.deepEqual(findRoots(x => x - 20, -5, 5), [], 'корень вне отрезка');
    });

    QUnit.test('findRoots: корни идут по возрастанию и без сообщений об ошибках', function (assert) {
        let roots;
        const errors = countConsoleErrors(function () {
            roots = findRoots(x => (x + 3) * (x + 0.5) * (x - 2.5) * (x - 4), -5, 5);
        });
        assertRoots(assert, roots, [-3, -0.5, 2.5, 4], 'четыре корня, часть из них в узлах сетки');
        assert.equal(errors, 0, 'console.error не вызывался');
    });
};
