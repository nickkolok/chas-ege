'use strict';
// Тесты: Number.prototype.pow.

module.exports = function (QUnit) {
    QUnit.module('Number: pow (lib/number_math.js)');

    QUnit.test('Number.prototype.pow', function (assert) {
        assert.equal((2).pow(5), 32, '2^5 = 32');
        assert.equal((0).pow(5), 0,  '0^5 = 0');
        assert.equal((1).pow(100), 1, '1^100 = 1');
        assert.equal((0.5).pow(2), 0.25, '0.5^2 = 0.25');
    });
};
