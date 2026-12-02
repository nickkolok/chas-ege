'use strict';
// Тесты: Array.prototype.scalprod.

module.exports = function (QUnit) {
    QUnit.module('Array: scalprod (lib/array.js)');

    QUnit.test('Array.prototype.scalprod', function (assert) {
        assert.equal([1, 2].scalprod([3, 4]), 11, '(1,2)·(3,4) = 11');
        assert.equal([1, 0].scalprod([0, 1]), 0, 'ортогональные → 0');
        assert.equal([1, 2, 3].scalprod([4, 5, 6]), 32, '3D: 4+10+18 = 32');
        assert.equal([-1, 1].scalprod([-3, -3]), 0, '(-1,1)·(-3,-3) = 0');
        assert.throws(function () { [1].scalprod([3, 4]); }, 'разная размерность (первый короче) — исключение');
        assert.throws(function () { [1, 2].scalprod([3]); }, 'разная размерность (второй короче) — исключение');
    });
};
