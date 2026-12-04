'use strict';
// Тесты: промежутки монотонности: findIntervalsOfIncreaseAndDecrease, findIncreasingIntervals, findDecreasingIntervals.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: промежутки монотонности');

    const { findIntervalsOfIncreaseAndDecrease, findIncreasingIntervals, findDecreasingIntervals } = loadMathFunctions(['findIntervalsOfIncreaseAndDecrease', 'findIncreasingIntervals', 'findDecreasingIntervals']);

    const EPS = 1e-6;

    function assertIntervals(assert, actual, expected, message) {
        const ok = actual.length === expected.length && actual.every((interval, i) =>
            Math.abs(interval[0] - expected[i][0]) < EPS && Math.abs(interval[1] - expected[i][1]) < EPS);
        assert.ok(ok, message + ' (получено ' + JSON.stringify(actual) + ', ожидалось ' + JSON.stringify(expected) + ')');
    }

    // Экстремумы в -4 (максимум), 0 (минимум), 3 (максимум): производная равна -(x + 4)x(x - 3)
    const threeExtremums = x => -(x * x * x * x / 4 + x * x * x / 3 - 6 * x * x);

    QUnit.test('findIntervalsOfIncreaseAndDecrease: три экстремума', function (assert) {
        const intervals = findIntervalsOfIncreaseAndDecrease(threeExtremums, -7, 6);
        assertIntervals(assert, intervals.increasingIntervals, [[-7, -4], [0, 3]], 'возрастание');
        assertIntervals(assert, intervals.decreasingIntervals, [[-4, 0], [3, 6]], 'убывание');
    });

    QUnit.test('findIntervalsOfIncreaseAndDecrease: косинус', function (assert) {
        const pi = Math.PI;
        const intervals = findIntervalsOfIncreaseAndDecrease(Math.cos, -7, 7);
        assertIntervals(assert, intervals.increasingIntervals, [[-7, -2 * pi], [-pi, 0], [pi, 2 * pi]], 'возрастание');
        assertIntervals(assert, intervals.decreasingIntervals, [[-2 * pi, -pi], [0, pi], [2 * pi, 7]], 'убывание');
    });

    QUnit.test('findIntervalsOfIncreaseAndDecrease: монотонные и постоянная функции', function (assert) {
        let intervals = findIntervalsOfIncreaseAndDecrease(x => 2 * x + 1, -5, 5);
        assertIntervals(assert, intervals.increasingIntervals, [[-5, 5]], 'возрастающая: весь отрезок');
        assertIntervals(assert, intervals.decreasingIntervals, [], 'возрастающая: убывания нет');

        intervals = findIntervalsOfIncreaseAndDecrease(x => -x * x * x, -5, 5);
        assertIntervals(assert, intervals.increasingIntervals, [], 'убывающая: возрастания нет');
        assertIntervals(assert, intervals.decreasingIntervals, [[-5, 5]], 'убывающая: весь отрезок');

        intervals = findIntervalsOfIncreaseAndDecrease(() => 3, -5, 5);
        assertIntervals(assert, intervals.increasingIntervals, [], 'постоянная: возрастания нет');
        assertIntervals(assert, intervals.decreasingIntervals, [], 'постоянная: убывания нет');
    });

    QUnit.test('findIntervalsOfIncreaseAndDecrease: промежутки идут подряд и покрывают отрезок', function (assert) {
        const func = x => Math.sin(1.3 * x) + 0.2 * x;
        const intervals = findIntervalsOfIncreaseAndDecrease(func, -7, 7);
        const all = intervals.increasingIntervals.concat(intervals.decreasingIntervals).sort((a, b) => a[0] - b[0]);
        assert.equal(all[0][0], -7, 'первый промежуток начинается в minX');
        assert.equal(all[all.length - 1][1], 7, 'последний заканчивается в maxX');
        assert.ok(all.every((interval, i) => i === 0 || all[i - 1][1] === interval[0]), 'соседние промежутки стыкуются');
        const middle = interval => (interval[0] + interval[1]) / 2;
        const slope = x => func(x + 1e-4) - func(x - 1e-4);
        assert.ok(intervals.increasingIntervals.every(interval => slope(middle(interval)) > 0), 'на промежутках возрастания функция растёт');
        assert.ok(intervals.decreasingIntervals.every(interval => slope(middle(interval)) < 0), 'на промежутках убывания функция убывает');
    });

    QUnit.test('findIncreasingIntervals и findDecreasingIntervals', function (assert) {
        assertIntervals(assert, findIncreasingIntervals(threeExtremums, -7, 6), [[-7, -4], [0, 3]], 'возрастание');
        assertIntervals(assert, findDecreasingIntervals(threeExtremums, -7, 6), [[-4, 0], [3, 6]], 'убывание');
        assertIntervals(assert, findDecreasingIntervals(x => x, -5, 5), [], 'у возрастающей функции убывания нет');
        assertIntervals(assert, findIncreasingIntervals(x => -x, -5, 5), [], 'у убывающей функции возрастания нет');
    });
};
