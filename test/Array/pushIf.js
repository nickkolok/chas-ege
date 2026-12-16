'use strict';
// Тесты: Array.prototype.pushIf.

module.exports = function (QUnit) {
    QUnit.module('Array: pushIf (lib/array_general.js)');

    QUnit.test('Array.prototype.pushIf', function (assert) {
        var arr = [1, 2];
        arr.pushIf(3, true);
        arr.pushIf(4, false);
        assert.deepEqual(arr, [1, 2, 3], 'добавлен только 3');
    });
};
