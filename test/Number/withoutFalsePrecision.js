'use strict';
// Тесты: Number.prototype.withoutFalsePrecision.

module.exports = function (QUnit) {
    QUnit.module('Number: withoutFalsePrecision (lib/number.js)');

    QUnit.test('Number.prototype.withoutFalsePrecision', function (assert) {
        assert.strictEqual((6.000000000000001).pow(2).withoutFalsePrecision(), 36, '(6.000000000000001)² → 36');
        assert.strictEqual((20 * (3).sqrt()).pow(2).withoutFalsePrecision(), 1200, '(20√3)² → 1200');
        assert.strictEqual((0.1 + 0.2).withoutFalsePrecision(), 0.3, '0.1 + 0.2 → 0.3');
        assert.strictEqual((2.5).withoutFalsePrecision(), 2.5, 'без ложной точности число не меняется');
        assert.strictEqual((-35.99999999999999).withoutFalsePrecision(), -36, 'отрицательное → -36');
    });
};
