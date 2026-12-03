'use strict';
// Тесты: Array.prototype.vecangleInDegrees.

module.exports = function (QUnit) {
    QUnit.module('Array: vecangleInDegrees (lib/array.js)');

    QUnit.test('Array.prototype.vecangleInDegrees', function (assert) {
        assert.equal([1, 0].vecangleInDegrees([0, 1]), 90, 'прямой угол');
        assert.equal([2, 0].vecangleInDegrees([3, 0]), 0, 'сонаправленные');
        assert.equal([2, 0].vecangleInDegrees([-3, 0]), 180, 'противоположные');
        assert.ok(Math.abs([1, 0].vecangleInDegrees([1, 1]) - 45) < 1e-10, '45 градусов');
    });
};
