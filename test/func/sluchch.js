'use strict';
// Тест: sluchch (он же sl) из lib/func.js.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sl и sluchch — глобальные.

module.exports = function registerSluchchTests(QUnit) {
    QUnit.module('func: sluchch (lib/func.js)');

    // Режим печати «Генерировать ТОЛЬКО целые числа» (sh/pechmat.js) включает sluchch.onlyIntegers.
    // На время теста режим включается, а Math.random подменяется генератором с постоянным зерном
    function withOnlyIntegers(seed, fn) {
        var originalRandom = Math.random;
        var originalOnlyIntegers = sluchch.onlyIntegers;
        Math.random = require('seedrandom')(seed);
        sluchch.onlyIntegers = true;
        try {
            fn();
        } finally {
            Math.random = originalRandom;
            sluchch.onlyIntegers = originalOnlyIntegers;
        }
    }

    // Все значения sl(n, k, s) за 2000 вызовов, по возрастанию (крайние выпадают вдвое реже,
    // но за 2000 вызовов пропустить их практически невозможно)
    function slValues(n, k, s) {
        var seen = {};
        for (var i = 0; i < 2000; i++) {
            seen[sl(n, k, s)] = true;
        }
        return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
    }

    QUnit.test('sl в режиме «только целые»: не выходит за конец диапазона', function (assert) {
        withOnlyIntegers('sl только целые: конец', function () {
            assert.deepEqual(slValues(1.5, 3.7), [2, 3], 'sl(1.5, 3.7): начало вверх до 2, конец не дальше 3');
            var inside = slValues(0.013, 0.089, 0.001);
            assert.ok(inside.length > 2 && inside.every(function (x) { return x >= 0.013 - 1e-9 && x <= 0.089 + 1e-9; }),
                'sl(0.013, 0.089, 0.001): целых в диапазоне нет (интервал (0; 1)) — режим его не трогает, а не 0 или 1 (вне диапазона), как раньше в 320195');
            assert.ok(slValues(2.1, 2.9, 0.1).every(function (x) { return x > 2 && x < 3; }), 'sl(2.1, 2.9, 0.1): внутри (2; 3) — как обычно');
            assert.deepEqual(slValues(2, 2.9), [2], 'sl(2, 2.9): целое 2 в отрезке есть — только оно');
            assert.deepEqual(slValues(2, 5), [2, 3, 4, 5], 'sl(2, 5): целый диапазон — без изменений');
            assert.deepEqual(slValues(3.2), [0, 1, 2, 3], 'sl(3.2): от 0 до 3, а не до 4');
        });
    });

    QUnit.test('sl в режиме «только целые»: целый шаг сохраняется, дробный — заменяется на 1', function (assert) {
        withOnlyIntegers('sl только целые: шаг', function () {
            var even = [];
            for (var x = 20; x <= 160; x += 2) {
                even.push(x);
            }
            assert.deepEqual(slValues(20, 160, 2), even, 'sl(20, 160, 2): все чётные от 20 до 160 и только они');
            assert.deepEqual(slValues(1, 9, 2), [1, 3, 5, 7, 9], 'sl(1, 9, 2): нечётные');
            assert.deepEqual(slValues(6, 30, 6), [6, 12, 18, 24, 30], 'sl(6, 30, 6): кратные 6');
            assert.deepEqual(slValues(0.5, 4.5, 2), [1, 3], 'sl(0.5, 4.5, 2): начало вверх до 1, шаг 2, не дальше 4.5');
            assert.deepEqual(slValues(1, 3, 0.5), [1, 2, 3], 'sl(1, 3, 0.5): дробный шаг — 1');
        });
    });

    // Режим печати «Генерировать преимущественно натуральные числа» включает sluchch.forceIntegers
    function withForceIntegers(seed, fn) {
        var originalRandom = Math.random;
        var originalForceIntegers = sluchch.forceIntegers;
        Math.random = require('seedrandom')(seed);
        sluchch.forceIntegers = true;
        try {
            fn();
        } finally {
            Math.random = originalRandom;
            sluchch.forceIntegers = originalForceIntegers;
        }
    }

    QUnit.test('sl в режиме «преимущественно натуральные»: шаг, на который делится 1, — на 1', function (assert) {
        withForceIntegers('sl натуральные: шаг', function () {
            assert.deepEqual(slValues(0, 3, 0.5), [0, 1, 2, 3], 'sl(0, 3, 0.5): шаг 1');
            assert.deepEqual(slValues(0, 3, 0.25), [0, 1, 2, 3], 'sl(0, 3, 0.25): шаг 1');
            assert.deepEqual(slValues(0, 3, 0.2), [0, 1, 2, 3], 'sl(0, 3, 0.2): шаг 1, хотя 1 % 0.2 в двоичной арифметике не 0');
            assert.deepEqual(slValues(0, 3, 0.1), [0, 1, 2, 3], 'sl(0, 3, 0.1): шаг 1, хотя 1 % 0.1 в двоичной арифметике не 0');
            assert.deepEqual(slValues(0, 0.9, 0.3).map(function (x) { return +x.toFixed(10); }), [0, 0.3, 0.6, 0.9],
                'sl(0, 0.9, 0.3): 1 на 0,3 не делится — шаг прежний');
        });
    });

    QUnit.test('sl в режиме «преимущественно натуральные»: границы — до целых внутри диапазона', function (assert) {
        withForceIntegers('sl натуральные: границы', function () {
            // Как в mat2014/B14/15.js: без округления границ получались 0.1, 1.1 и 2.1,
            // и шаблон с циклом do…while без лимита попыток зависал
            var ones = 0;
            for (var i = 0; i < 2000; i++) {
                var x = sl(0.1, 2, 0.001);
                if (x === 1) ones++;
                else if (x !== 2) {
                    assert.ok(false, 'sl(0.1, 2, 0.001) дал ' + x + ', а не 1 или 2');
                    return;
                }
            }
            assert.ok(ones > 900 && ones < 1100, 'sl(0.1, 2, 0.001): только 1 и 2, примерно поровну (единиц ' + ones + ' из 2000)');
            assert.deepEqual(slValues(1.5, 10, 0.5), [2, 3, 4, 5, 6, 7, 8, 9, 10], 'sl(1.5, 10, 0.5): от 2 до 10, а не 1.5, 2.5, …, 10.5');
            assert.deepEqual(slValues(-2.5, 1.5, 0.5), [-2, -1, 0, 1], 'sl(-2.5, 1.5, 0.5): целые внутри диапазона');
            assert.deepEqual(slValues(0.1, 0.9, 0.1).map(function (x) { return +x.toFixed(10); }),
                [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], 'sl(0.1, 0.9, 0.1): целых в диапазоне нет — шаг прежний');
            assert.ok(slValues(1.1, 2.5, 0.1).length > 2, 'sl(1.1, 2.5, 0.1): в диапазоне одно целое — шаг прежний, а не всегда 2');
        });
    });

    QUnit.test('sl: границы в обратном порядке — те же числа, шаг от первой границы', function (assert) {
        assert.deepEqual(slValues(-1, -5), [-5, -4, -3, -2, -1], 'sl(-1, -5): как в 509707 и 512907');
        assert.deepEqual(slValues(10, 2, 4), [2, 6, 10], 'sl(10, 2, 4)');
        assert.deepEqual(slValues(390, 200, 195), [195, 390], 'sl(390, 200, 195): кратные 195, как ждёт 26892');
        assert.deepEqual(slValues(-3), [-3, -2, -1, 0], 'sl(-3): от -3 до 0');
        var negativeZero = 0;
        for (var i = 0; i < 2000; i++) {
            if (Object.is(sl(0, -4), -0)) negativeZero++;
        }
        assert.equal(negativeZero, 0, 'sl(0, -4): ноль, а не -0');
        withOnlyIntegers('sl только целые: обратный порядок', function () {
            assert.deepEqual(slValues(-1, -5), [-5, -4, -3, -2, -1], 'sl(-1, -5) в режиме «только целые» — не одно -1');
            assert.deepEqual(slValues(10, 2), [2, 3, 4, 5, 6, 7, 8, 9, 10], 'sl(10, 2) в режиме «только целые» — не одно 10');
            assert.deepEqual(slValues(3.7, 1.5), [2, 3], 'sl(3.7, 1.5): первая граница вниз до 3, вторая вверх до 2');
            assert.deepEqual(slValues(12, 3, 5), [7, 12], 'sl(12, 3, 5): шаг от 12, не дальше 3');
        });
    });

    QUnit.test('режим «преимущественно натуральные»: шаблону с дробными данными retryWhile… отдаёт дробные', function (assert) {
        withForceIntegers('sl натуральные: откат', function () {
            // Как в 27505: условию нужно дробное число, а sl(0.1, 2, 0.1) в режиме даёт 1 или 2
            var x = retryWhileUndefined(function () {
                var a = sl(0.1, 2, 0.1);
                return Number.isInteger(a) ? undefined : a;
            }, 100000);
            assert.ok(!Number.isInteger(x) && x > 0.1 && x < 2, 'retryWhileUndefined: дробное ' + x + ' вместо «Could get nothing but undefined»');
            assert.strictEqual(sluchch.forceIntegers, true, 'после retryWhileUndefined режим снова включён');

            // Как в 337301: slKrome исключает числа рядом с целыми — в режиме целых не остаётся
            var y = retryWhileError(function () {
                return slKrome(function (t) { return (t - Math.round(t)).abs() < 0.1; }, -1.5, 0.5, 0.01);
            });
            assert.ok((y - Math.round(y)).abs() >= 0.1, 'retryWhileError + slKrome: ' + y + ' не рядом с целым, а не зависание');
            assert.strictEqual(sluchch.forceIntegers, true, 'после retryWhileError режим снова включён');

            // Целые подходят — режим не выключается: retryWhile… отдаёт целое
            var z = retryWhileError(function () {
                var b = sl(1, 10, 0.5);
                genAssert(b > 3);
                return b;
            });
            assert.ok(Number.isInteger(z), 'retryWhileError: когда целые подходят, число целое (' + z + ')');
        });
    });

    QUnit.test('режим «преимущественно натуральные»: slKrome без retryWhile… отдаёт дробные, а не ошибку', function (assert) {
        withForceIntegers('slKrome натуральные', function () {
            // Как в mat2014/B11/8.js: в режиме шаг 0.1 — на 1, и все числа исключены
            var x = slKrome(isZ, 0.1, 4.9, 0.1);
            assert.ok(!Number.isInteger(x) && x > 0.1 - 1e-9 && x < 4.9 + 1e-9, 'slKrome(isZ, 0.1, 4.9, 0.1): ' + x);
            assert.strictEqual(sluchch.forceIntegers, true, 'после slKrome режим снова включён');
            var y = slKrome(5, 1, 9, 0.5);
            assert.ok(Number.isInteger(y) && y !== 5, 'slKrome(5, 1, 9, 0.5): целые подходят — целое (' + y + ')');
        });
        assert.throws(function () { slKrome(isZ, 1, 3); }, /Too hard restrictions/, 'без режима — прежняя ошибка');
    });

    QUnit.test('sl в обычном режиме: режимы печати его не меняют', function (assert) {
        var originalRandom = Math.random;
        Math.random = require('seedrandom')('обычный режим');
        try {
            var r = [];
            for (var i = 0; i < 200; i++) r.push(Math.random());
            var at = 0;
            Math.random = function () { return r[at++ % r.length]; };
            var got = [];
            for (var j = 0; j < 200; j++) got.push(sl(10, 2, 0.5), sl(-1, -5), sl(0.013, 0.089, 0.001));
            var expected = r.slice(0, 200).map(function (_, j) {
                var a = r[(3 * j) % 200], b = r[(3 * j + 1) % 200], c = r[(3 * j + 2) % 200];
                return [Math.round(a * (2 - 10) / 0.5) * 0.5 + 10, Math.round(b * (-5 + 1)) - 1, Math.round(c * (0.089 - 0.013) / 0.001) * 0.001 + 0.013];
            });
            assert.deepEqual(got, [].concat.apply([], expected), 'та же формула okrugldo(random * (k - n), s) + n, что до режимов, и в том же порядке');
        } finally {
            Math.random = originalRandom;
        }
    });

    QUnit.test('sl в обычном режиме: целый шаг', function (assert) {
        var values = slValues(20, 160, 2);
        assert.ok(values.every(function (x) { return x % 2 === 0 && x >= 20 && x <= 160; }), 'sl(20, 160, 2): только чётные от 20 до 160');
    });
};
