'use strict';
// Тесты: Array.prototype.hasElem.

module.exports = function (QUnit) {
    QUnit.module('Array: hasElem (lib/array.js)');

    QUnit.test('Array.prototype.hasElem', function (assert) {
        assert.strictEqual([1, 2, 3].hasElem(2), true, '2 есть');
        assert.strictEqual([1, 2, 3].hasElem(5), false, '5 нет');
    });
};
