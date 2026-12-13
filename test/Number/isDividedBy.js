'use strict';
// Тесты: Number.prototype.isDividedBy.

module.exports = function (QUnit) {
    QUnit.module('Number: isDividedBy (src/chaslib/Number.js)');

    QUnit.test('Number.prototype.isDividedBy', function (assert) {
        assert.strictEqual((12).isDividedBy(6), true, '12 делится на 6');
        assert.strictEqual((5).isDividedBy(3), false, '5 не делится на 3');
    });
};
