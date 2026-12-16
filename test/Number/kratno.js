'use strict';
// Тесты: Number.prototype.kratno.

module.exports = function (QUnit) {
    QUnit.module('Number: kratno (lib/number.js)');

    QUnit.test('Number.prototype.kratno (кратность)', function (assert) {
        assert.strictEqual((12).kratno(6), true, '12 кратно 6');
        assert.strictEqual((0).kratno(5), true, '0 кратно 5');
        assert.strictEqual((5).kratno(3), false, '5 не кратно 3');
    });
};
