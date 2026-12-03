'use strict';
// Тесты: Array.prototype.sortDelDubl.

module.exports = function (QUnit) {
    QUnit.module('Array: sortDelDubl (lib/array_general.js)');

    QUnit.test('Array.prototype.sortDelDubl', function (assert) {
        assert.deepEqual([3, 1, 2, 1, 3].sortDelDubl(), [1, 2, 3], 'сортировка + дедупликация');
    });
};
