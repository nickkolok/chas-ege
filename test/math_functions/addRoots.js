'use strict';
// Тесты: addRoots.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: addRoots');

    const { addRoots } = loadMathFunctions(['addRoots']);

    const integerRoots = { int: 'yes', tolerance: 0.2 };

    const nonIntegerRoots = { int: 'no', tolerance: 0.2 };

    QUnit.test('addRoots: корень ставится в целую точку между узлами', function (assert) {
        // Узлы через 2 (stepForX = 4): середина между чётными узлами — нечётное число
        assert.deepEqual(addRoots([-4, -2, 0, 2], [3, 1, -1, -3], integerRoots),
            { X: [-4, -2, -1, 0, 2], Y: [3, 1, 0, -1, -3] }, 'одна смена знака');
        assert.deepEqual(addRoots([-4, -2, 0, 2, 4], [3, -1, -2, 1, 2], integerRoots),
            { X: [-4, -3, -2, 0, 1, 2, 4], Y: [3, 0, -1, -2, 0, 1, 2] }, 'две смены знака');
        // Узлы через 1,5 (stepForX = 3): середина 0,25 округляется до 0
        assert.deepEqual(addRoots([-2, -0.5, 1, 2.5], [2, 1, -1, -2], integerRoots),
            { X: [-2, -0.5, 0, 1, 2.5], Y: [2, 1, 0, -1, -2] }, 'середина не целая');
    });

    QUnit.test('addRoots: смен знака нет', function (assert) {
        assert.deepEqual(addRoots([-4, -2, 0, 2], [3, 1, 2, 4], integerRoots),
            { X: [-4, -2, 0, 2], Y: [3, 1, 2, 4] }, 'узлы не меняются');
        assert.deepEqual(addRoots([-4, -2, 0, 2], [3, 0, -2, -4], integerRoots),
            { X: [-4, -2, 0, 2], Y: [3, 0, -2, -4] }, 'нулевой узел сам является корнем, второй рядом не добавляется');
    });

    QUnit.test('addRoots: целая точка совпала с узлом — обнуляется узел', function (assert) {
        // Узлы через 0,5 (stepForX = 1): ближайшая к середине целая точка — сам узел
        const result = addRoots([0, 0.5, 1, 1.5, 2], [2, 1, -1, -2, -3], integerRoots);
        assert.deepEqual(result, { X: [0, 0.5, 1, 1.5, 2], Y: [2, 1, 0, -2, -3] }, 'обнулён узел x = 1');
        assert.equal(new Set(result.X).size, result.X.length, 'узлов с одинаковой абсциссой нет');
        // Узлы через 1 (stepForX = 2)
        assert.deepEqual(addRoots([-2, -1, 0, 1, 2], [2, 1, -1, -2, -3], integerRoots),
            { X: [-2, -1, 0, 1, 2], Y: [2, 1, 0, -2, -3] }, 'середина -0,5 округляется до узла 0');
    });

    QUnit.test('addRoots: крайние узлы не обнуляются', function (assert) {
        // Ближайшая целая точка — крайний узел: корень ставится в середину, график не начинается с нуля
        assert.deepEqual(addRoots([1, 1.5, 2], [2, -1, -2], integerRoots),
            { X: [1, 1.25, 1.5, 2], Y: [2, 0, -1, -2] }, 'левый край');
        assert.deepEqual(addRoots([0, 0.5, 1], [2, 1, -1], integerRoots),
            { X: [0, 0.5, 0.75, 1], Y: [2, 1, 0, -1] }, 'правый край');
    });

    QUnit.test('addRoots: нецелые корни', function (assert) {
        // Корень случайный, поэтому проверяется много раз
        let positions = {};
        let problems = [];
        for (let attempt = 0; attempt < 300; attempt++) {
            const result = addRoots([-4, -2, 0, 2], [3, 1, -1, -3], nonIntegerRoots);
            const roots = result.X.filter((x, i) => result.Y[i] === 0);
            if (roots.length !== 1 || !(roots[0] > -2 && roots[0] < 0)) {
                problems.push('корень не между узлами -2 и 0: ' + JSON.stringify(roots));
            } else if (Math.abs(roots[0] - Math.round(roots[0])) <= 0.2) {
                problems.push('корень ближе 0,2 к целой точке: ' + roots[0]);
            } else {
                positions[roots[0]] = true;
            }
        }
        assert.deepEqual(problems, [], 'корень лежит между узлами и дальше допуска от целых точек');
        assert.ok(Object.keys(positions).length >= 5, 'положение корня случайно, а не всегда k + 0,5 (разных положений: ' +
            Object.keys(positions).length + ')');
    });

    QUnit.test('addRoots: нецелые корни при разных допусках и шагах узлов', function (assert) {
        let problems = [];
        for (const tolerance of [0.05, 0.1, 0.2, 0.3, 0.4]) {
            for (const step of [0.5, 1, 1.5, 2, 3]) {
                for (let attempt = 0; attempt < 30; attempt++) {
                    const X = [];
                    const Y = [];
                    for (let k = 0; k <= 12; k++) {
                        X.push(-6 + k * step);
                        Y.push(k % 2 === 0 ? 2 : -2);
                    }
                    const result = addRoots(X, Y, { int: 'no', tolerance: tolerance });
                    const roots = result.X.filter((x, i) => result.Y[i] === 0);
                    const increasing = result.X.every((x, i) => i === 0 || result.X[i - 1] < x);
                    if (roots.length !== 12 || !increasing || roots.some(x => Math.abs(x - Math.round(x)) <= tolerance)) {
                        problems.push('допуск ' + tolerance + ', шаг ' + step + ': ' + JSON.stringify(roots));
                    }
                }
            }
        }
        assert.deepEqual(problems, [], 'двенадцать смен знака — двенадцать корней, все дальше допуска от целых точек');
    });

    QUnit.test('addRoots: из двух равноудалённых целых точек выбирается та, к которой округляется середина', function (assert) {
        // Узлы через 3 (stepForX = 6): между -5 и -2 лежат -4 и -3, середина -3,5 округляется до -3
        assert.deepEqual(addRoots([-8, -5, -2, 1], [1, 2, -2, -1], integerRoots),
            { X: [-8, -5, -3, -2, 1], Y: [1, 2, 0, -2, -1] }, 'корень в -3');
        assert.deepEqual(addRoots([1, 4, 7], [1, 2, -2].map(y => -y), integerRoots).X, [1, 4, 6, 7], 'между 4 и 7 корень в 6');
    });

    QUnit.test('addRoots: из двух целых узлов обнуляется тот, где значение меньше по модулю', function (assert) {
        // Узлы через 1 (stepForX = 2): между соседними узлами целых точек нет
        assert.deepEqual(addRoots([-2, -1, 0, 1, 2], [1, 3, -1, -2, -3], integerRoots),
            { X: [-2, -1, 0, 1, 2], Y: [1, 3, 0, -2, -3] }, 'вершина 3 в точке -1 сохранена, обнулён узел 0');
        assert.deepEqual(addRoots([-2, -1, 0, 1, 2], [1, 1, -3, -2, -3], integerRoots),
            { X: [-2, -1, 0, 1, 2], Y: [1, 0, -3, -2, -3] }, 'вершина -3 в точке 0 сохранена, обнулён узел -1');
    });

    QUnit.test('addRoots: при шаге узлов 0,5 целый корень возможен только в целом узле', function (assert) {
        // Смена знака между 1,5 и 2: единственная целая точка — узел 2, обнуляется он,
        // хотя это вершина графика. Смена знака между 2,5 и 3: узел 3 крайний, корень в середине.
        assert.deepEqual(addRoots([0, 0.5, 1, 1.5, 2, 2.5, 3], [1, 2, -1, -2, 3, 1, -2], integerRoots),
            { X: [0, 0.5, 1, 1.5, 2, 2.5, 2.75, 3], Y: [1, 2, 0, -2, 0, 1, 0, -2] }, 'узлы 1 и 2 обнулены, корень 2,75 добавлен');
    });

    QUnit.test('addRoots: узлы остаются упорядоченными и различными', function (assert) {
        let checked = 0;
        let wrong = [];
        for (const step of [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4]) {
            for (const settings of [integerRoots, nonIntegerRoots, { int: 'no_matter', tolerance: 0.2 }]) {
                for (let shift = 0; shift < 4; shift++) {
                    const X = [];
                    const Y = [];
                    for (let k = 0; k <= 16; k++) {
                        X.push(-7 + shift * 0.25 + k * step);
                        Y.push(((k + shift) % 3 === 0 ? -1 : 1) * (1 + (k * 7) % 5));
                    }
                    const result = addRoots(X, Y, settings);
                    checked++;
                    const increasing = result.X.every((x, i) => i === 0 || result.X[i - 1] < x);
                    const signChanges = result.Y.filter((y, i) => i > 0 && y * result.Y[i - 1] < 0).length;
                    if (!increasing || signChanges !== 0 || result.X.length !== result.Y.length) {
                        wrong.push('шаг ' + step + ', сдвиг ' + shift + ', ' + settings.int);
                    }
                }
            }
        }
        assert.equal(checked, 96, 'проверено 96 наборов узлов');
        assert.deepEqual(wrong, [], 'узлы строго возрастают, между соседними узлами не осталось смены знака без корня');
    });

    QUnit.test('addRoots: исходные массивы не изменяются', function (assert) {
        const X = [-4, -2, 0, 2];
        const Y = [3, 1, -1, -3];
        addRoots(X, Y, integerRoots);
        assert.deepEqual(X, [-4, -2, 0, 2], 'X');
        assert.deepEqual(Y, [3, 1, -1, -3], 'Y');
    });
};
