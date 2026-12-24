'use strict';
// Тест: paintSpline и paintMarkedPoints из lib/math_functions.js — отмеченные точки с буквами.
// Проверяются в составе build/lib/chas-lib.js: перед тестами нужен grunt.
// Имя модуля — то же, что у остальных тестов paintSpline: из него и имени теста складывается зерно Math.random.

module.exports = function (QUnit) {
    QUnit.module('Math Functions: paintSpline');

    // В браузере объект om приходит из lib/osnmas.js, который в chas-lib.js не входит
    if (typeof global.om === 'undefined') {
        global.om = { primaryBrandColors: ['#D777F2', '#F2A2D6'] };
    }

    // Холст-заглушка: методы, добавленные библиотекой в прототип контекста,
    // работают как есть, а вызовы собственных методов холста и присваивания
    // свойств записываются
    function recordingContext() {
        const calls = [];
        const ctx = new Proxy(Object.create(CanvasRenderingContext2D.prototype), {
            get(target, property, receiver) {
                if (property in target) {
                    return Reflect.get(target, property, receiver);
                }
                if (typeof property !== 'string') {
                    return undefined;
                }
                return function () {
                    calls.push([property].concat(Array.from(arguments)));
                };
            },
            set(target, property, value) {
                calls.push(['set ' + property, value]);
                target[property] = value;
                return true;
            },
        });
        return { ctx, calls };
    }

    const paintOptions = { func: x => 3 * Math.sin(x), minX: -6, maxX: 5, minY: -5, maxY: 5 };

    const textsOf = calls => calls.filter(call => call[0] === 'fillText').map(call => call[1]);

    QUnit.test('paintSpline: отмеченные точки с произвольными буквами', function (assert) {
        const { ctx, calls } = recordingContext();
        global.paintSpline(Object.assign({}, paintOptions, { points: [-4.5, 2], markedPoints: { type: 'letter', letters: ['a', 'b'] } }))(ctx);
        assert.deepEqual(textsOf(calls).slice(-2), ['a', 'b'], 'точки подписаны заданными буквами');
    });

    QUnit.test('paintMarkedPoints: буквы ставятся по другую сторону оси от графика', function (assert) {
        const { ctx, calls } = recordingContext();
        global.paintMarkedPoints(ctx, [1, 4], x => (x < 2 ? 3 : -3), { scale: 20 }, { type: 'letter', letters: ['a', 'b'] });
        const labels = calls.filter(call => call[0] === 'fillText');
        assert.deepEqual(labels.map(call => call[1]), ['a', 'b'], 'подписи — заданные буквы');
        assert.ok(labels[0][3] > 0, 'график выше оси — подпись ниже оси');
        assert.ok(labels[1][3] < 0, 'график ниже оси — подпись выше оси');
    });
};
