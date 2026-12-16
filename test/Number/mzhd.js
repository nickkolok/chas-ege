'use strict';
// Тесты: Number.prototype.mzhd.

module.exports = function (QUnit) {
    QUnit.module('Number: mzhd (lib/number.js)');

    QUnit.test('Number.prototype.mzhd (между a и b)', function (assert) {
        assert.strictEqual((5).mzhd(1, 10), true, '5 между 1 и 10');
        assert.strictEqual((5).mzhd(5, 10,  true), true, '5 между 5 и 10 (включительно)');
        assert.strictEqual((5).mzhd(5, 10, false), false, '5 не между 5 и 10 (не включительно)');
        assert.strictEqual((5).mzhd(6, 10), false, '5 не между 6 и 10');
    });
};
