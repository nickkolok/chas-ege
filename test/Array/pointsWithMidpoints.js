'use strict';
// Тест: Array.prototype.pointsWithMidpoints.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('Array: pointsWithMidpoints (lib/array.js)');

    QUnit.test('Array.prototype.pointsWithMidpoints', function (assert) {
        assert.deepEqual([10, 20, 30].pointsWithMidpoints(),
            [[0, 10], [0.5, 15], [1, 20], [1.5, 25], [2, 30]],
            'точки с полуцелыми серединами');
        assert.deepEqual([5].pointsWithMidpoints(), [[0, 5]], 'один элемент');
        assert.deepEqual([].pointsWithMidpoints(), [], 'пустой массив');
    });
};
