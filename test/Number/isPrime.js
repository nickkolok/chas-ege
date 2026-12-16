'use strict';
// Тесты: Number.prototype.isPrime.

module.exports = function (QUnit) {
    QUnit.module('Number: isPrime (lib/number.js)');

    QUnit.test('Number.prototype.isPrime (простое число)', function (assert) {
        assert.strictEqual((2).isPrime(), true, '2 — простое');
        assert.strictEqual((3).isPrime(), true, '3 — простое');
        assert.strictEqual((4).isPrime(), false, '4 — не простое');
    });
};
