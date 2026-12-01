'use strict';
// Тесты: Number.prototype.abs.

module.exports = function (QUnit) {
    QUnit.module('Number: abs (lib/number_math.js)');

    QUnit.test('Number.prototype.abs', function (assert) {
        assert.equal((-5).abs(), 5, '|-5| = 5');
        assert.equal((5).abs(), 5, '|5| = 5');
        assert.equal((0).abs(), 0, '|0| = 0');
    });
};
