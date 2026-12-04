'use strict';
// Тесты: Array.prototype.equalAr.

module.exports = function (QUnit) {
    QUnit.module('Array: equalAr (lib/array.js)');

    QUnit.test('Array.prototype.equalAr', function (assert) {
        assert.strictEqual([1, 2, 3].equalAr([1, 2, 3]), true, 'равны');
        assert.strictEqual([1, 2, 3].equalAr([1, 2, 4]), false, 'не равны');
        assert.strictEqual([1, 2, 3].equalAr([1, 2]), false, 'разная длина');
    });
};
