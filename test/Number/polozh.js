'use strict';
// Тесты: Number.prototype.polozh.

module.exports = function (QUnit) {
    QUnit.module('Number: polozh (lib/number.js)');

    QUnit.test('Number.prototype.polozh (положительное или 0)', function (assert) {
        assert.equal((5).polozh(), 5, '5 → 5');
        assert.equal((-5).polozh(), 0, '-5 → 0');
        assert.equal((0).polozh(), 0, '0 → 0');
    });
};
