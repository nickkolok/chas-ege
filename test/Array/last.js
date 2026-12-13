'use strict';
// Тесты: Array.prototype.last.

module.exports = function (QUnit) {
    QUnit.module('Array: last (lib/array_general.js)');

    QUnit.test('Array.prototype.last', function (assert) {
        assert.equal([1, 2, 3].last(), 3, 'last [1,2,3] = 3');
        assert.equal(['a', 'b', 'c'].last(), 'c', 'last строк');
        assert.strictEqual([].last(), undefined, 'last [] = undefined');
    });
};
