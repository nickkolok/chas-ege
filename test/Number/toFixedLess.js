'use strict';
// Тесты: Number.prototype.toFixedLess.

module.exports = function (QUnit) {
    QUnit.module('Number: toFixedLess (lib/number.js)');

    QUnit.test('Number.prototype.toFixedLess', function (assert) {
        assert.equal((3.14159).toFixedLess(2), '3.14', '3.14159 → 3.14');
        assert.equal((3).toFixedLess(2), '3', '3 → 3');
    });
};
