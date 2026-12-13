'use strict';
// Тесты: Array.prototype.veccos.

module.exports = function (QUnit) {
    QUnit.module('Array: veccos (lib/array.js)');

    QUnit.test('Array.prototype.veccos', function (assert) {
        assert.equal([1, 0].veccos([0, 1]), 0, 'прямой угол');
        assert.equal([2, 0].veccos([3, 0]), 1, 'сонаправленные');
        assert.equal([2, 0].veccos([-3, 0]), -1, 'противоположные');
        assert.ok(Math.abs([1, 1].veccos([1, 0]) - Math.SQRT1_2) < 1e-10, '45 градусов');
        assert.strictEqual([6, 3].veccos([5, 10]), 0.8, '(6;3) и (5;10): ровно 0,8, без потери точности');
        assert.throws(function () { [0, 0].veccos([1, 0]); }, 'нулевой вектор — исключение');
    });
};
