'use strict';
// Тесты: Array.prototype.veclengthSquared.

module.exports = function (QUnit) {
    QUnit.module('Array: veclengthSquared (lib/array.js)');

    QUnit.test('Array.prototype.veclengthSquared', function (assert) {
        assert.equal([3, 4].veclengthSquared(), 25, 'квадрат длины 3-4-5');
        assert.equal([0, 0].veclengthSquared(), 0, 'нулевой вектор');
        assert.equal([1, 2, 2].veclengthSquared(), 9, 'трёхмерный случай');
    });
};
