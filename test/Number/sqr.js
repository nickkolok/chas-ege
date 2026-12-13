'use strict';
// Тесты: Number.prototype.sqr.

module.exports = function (QUnit) {
    QUnit.module('Number: sqr (lib/number_math.js)');

    QUnit.test('Number.prototype.sqr', function (assert) {
        assert.equal((2).sqr(), 4, '2² = 4');
        assert.equal((3).sqr(), 9, '3² = 9');
        assert.equal((0).sqr(), 0, '0² = 0');
        assert.equal((-5).sqr(), 25, '(-5)² = 25');
    });
};
