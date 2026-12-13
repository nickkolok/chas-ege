'use strict';
// Тесты: Array.prototype.generatePairs.

module.exports = function (QUnit) {
    QUnit.module('Array: generatePairs (lib/array_general.js)');

    QUnit.test('Array.prototype.generatePairs', function (assert) {
        assert.deepEqual([1, 2, 3].generatePairs(), [[1, 2], [1, 3], [2, 3]], 'пары из 3');
        assert.deepEqual([1].generatePairs(), [], 'пары из 1');
        assert.deepEqual([].generatePairs(), [], 'пары из 0');
    });
};
