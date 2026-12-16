'use strict';
// Тесты: Array.prototype.pushUnique.

module.exports = function (QUnit) {
    QUnit.module('Array: pushUnique (lib/array_general.js)');

    QUnit.test('Array.prototype.pushUnique', function (assert) {
        var arr = [1, 2, 3];
        arr.pushUnique(3, 4, 5, 2);
        assert.deepEqual(arr, [1, 2, 3, 4, 5], 'дубликаты не добавлены');
    });
};
