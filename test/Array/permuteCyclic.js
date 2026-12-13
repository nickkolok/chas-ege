'use strict';
// Тесты: Array.prototype.permuteCyclic.

module.exports = function (QUnit) {
    QUnit.module('Array: permuteCyclic (lib/array_general.js)');

    QUnit.test('Array.prototype.permuteCyclic', function (assert) {
        assert.deepEqual([1, 2, 3, 4].permuteCyclic(1), [4, 1, 2, 3], 'сдвиг на 1');
        assert.deepEqual([1, 2, 3, 4].permuteCyclic(0), [1, 2, 3, 4], 'сдвиг на 0');
    });
};
