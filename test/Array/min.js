'use strict';
// Тесты: Array.prototype.min и max.

module.exports = function (QUnit) {
    QUnit.module('Array: min, max (lib/array_general.js)');

    QUnit.test('Array.prototype.min / max (индексы)', function (assert) {
        assert.equal([3, 1, 2].min(), 1, 'min индекс = 1 (значение 1)');
        assert.equal([3, 1, 2].max(), 0, 'max индекс = 0 (значение 3)');
    });
};
