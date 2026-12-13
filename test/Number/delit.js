'use strict';
// Тесты: Number.prototype.delit.

module.exports = function (QUnit) {
    QUnit.module('Number: delit (lib/number.js)');

    QUnit.test('Number.prototype.delit (делитель)', function (assert) {
        assert.strictEqual((3).delit(12), true, '3 — делитель 12');
        assert.strictEqual((5).delit(12), false, '5 — не делитель 12');
        assert.strictEqual((1).delit(0), true, '1 — делитель 0');
    });
};
