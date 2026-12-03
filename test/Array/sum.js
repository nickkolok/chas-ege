'use strict';
// Тесты: Array.prototype.sum.

module.exports = function (QUnit) {
    QUnit.module('Array: sum (lib/array.js)');

    QUnit.test('Array.prototype.sum', function (assert) {
        assert.equal([1, 2, 3].sum(), 6, 'sum [1,2,3] = 6');
        assert.equal([].sum(), 0, 'sum [] = 0');
        assert.equal([-1, -2, -3].sum(), -6, 'sum отрицательных');
    });
};
