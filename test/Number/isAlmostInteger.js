'use strict';
// Тесты: Number.prototype.isAlmostInteger.

module.exports = function (QUnit) {
    QUnit.module('Number: isAlmostInteger (lib/number.js)');

    QUnit.test('Number.prototype.isAlmostInteger', function (assert) {
        assert.strictEqual((5.0000001).isAlmostInteger(), true, '5.0000001 ≈ 5');
        assert.strictEqual((5.5).isAlmostInteger(), false, '5.5 ≉ целому');
        assert.strictEqual((4.9999999).isAlmostInteger(), true, '4.9999999 ≈ 5');
    });
};
