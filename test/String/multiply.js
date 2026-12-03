'use strict';
// Тесты: String.prototype.multiply.

module.exports = function (QUnit) {
    QUnit.module('String: multiply (src/chaslib/String_generic.js)');

    QUnit.test('String.prototype.multiply', function (assert) {
        assert.equal('abc'.multiply(3), 'abcabcabc', 'abc × 3');
        assert.equal('abc'.multiply(1), 'abc', 'abc × 1');
    });
};
