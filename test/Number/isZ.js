'use strict';
// Тесты: Number.prototype.isZ.

module.exports = function (QUnit) {
    QUnit.module('Number: isZ (lib/number.js)');

    QUnit.test('Number.prototype.isZ (целое число)', function (assert) {
        assert.strictEqual((5).isZ(), true, '5 — целое');
        assert.strictEqual((0).isZ(), true, '0 — целое');
        assert.strictEqual((-3).isZ(), true, '-3 — целое');
        assert.strictEqual((3.5).isZ(), false, '3.5 — не целое');
    });
};
