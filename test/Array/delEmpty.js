'use strict';
// Тесты: Array.prototype.delEmpty.

module.exports = function (QUnit) {
    QUnit.module('Array: delEmpty (lib/array.js)');

    QUnit.test('Array.prototype.delEmpty', function (assert) {
        var arr = [1, '', 2, undefined, 3, ''];
        arr.delEmpty();
        assert.deepEqual(arr, [1, 2, 3], 'пустые удалены');
    });
};
