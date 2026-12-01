'use strict';
// Тесты: Number.prototype.ceil.

module.exports = function (QUnit) {
    QUnit.module('Number: ceil (lib/number_math.js)');

    QUnit.test('Number.prototype.ceil', function (assert) {
        assert.equal((3.2).ceil(), 4, 'ceil(3.2) = 4');
        assert.equal((-3.7).ceil(), -3, 'ceil(-3.7) = -3');
        assert.equal((5).ceil(), 5, 'ceil(5) = 5');
    });
};
