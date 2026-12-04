'use strict';
// Тесты: Number.prototype.isDivisorOf.

module.exports = function (QUnit) {
    QUnit.module('Number: isDivisorOf (src/chaslib/Number.js)');

    QUnit.test('Number.prototype.isDivisorOf', function (assert) {
        assert.strictEqual((3).isDivisorOf(12), true, '3 — делитель 12');
        assert.strictEqual((5).isDivisorOf(12), false, '5 — не делитель 12');
    });
};
