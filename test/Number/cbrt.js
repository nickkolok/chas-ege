'use strict';
// Тесты: Number.prototype.cbrt.

module.exports = function (QUnit) {
    QUnit.module('Number: cbrt (lib/number_math.js)');

    QUnit.test('Number.prototype.cbrt', function (assert) {
        assert.equal((8).cbrt(), 2, '∛8 = 2');
        assert.equal((27).cbrt(), 3, '∛27 = 3');
        assert.equal((0).cbrt(), 0, '∛0 = 0');
        assert.equal((-8).cbrt(), -2, '∛(-8) = -2');
    });
};
