'use strict';
// Тесты: Number.prototype.sgn.

module.exports = function (QUnit) {
    QUnit.module('Number: sgn (lib/number_math.js)');

    QUnit.test('Number.prototype.sgn / sign', function (assert) {
        assert.equal((5).sgn(), 1, 'sgn(5) = 1');
        assert.equal((-5).sgn(), -1, 'sgn(-5) = -1');
        assert.equal((0).sgn(), 0, 'sgn(0) = 0');
    });
};
